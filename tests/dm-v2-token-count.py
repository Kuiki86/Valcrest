#!/usr/bin/env python3
"""Offline token counts of UTF-8 prompt text; never calls a model API.
Install tiktoken==0.9.0 and cache encodings once before offline execution.
Input: JSON array of {id,baseline,candidate}, each prompt a string or list
of strings (separate attempts, including DRR and retries).
"""
import argparse,json,statistics,re
import importlib.util
from collections import defaultdict
from pathlib import Path
import tiktoken

def count(enc,value):
    parts=[value] if isinstance(value,str) else value
    if not isinstance(parts,list) or not parts or not all(isinstance(x,str) for x in parts):
        raise ValueError("Expected prompt string or nonempty array of strings")
    return sum(len(enc.encode_ordinary(x)) for x in parts)

def profile(enc,value):
    parts=[value] if isinstance(value,str) else value
    totals=defaultdict(int)
    for part in parts:
        section="Einleitung"
        lines=[]
        def flush():
            if lines: totals[section]+=len(enc.encode_ordinary("".join(lines)))
        for line in part.splitlines(keepends=True):
            heading=line.strip()
            if re.fullmatch(r"[A-ZÄÖÜ][A-ZÄÖÜ 0-9_–()/-]{3,}(?::)?",heading) or heading.startswith("ANTWORTFORMAT (JSON)"):
                flush()
                lines=[]
                section="ANTWORTFORMAT (JSON)" if heading.startswith("ANTWORTFORMAT (JSON)") else heading
            lines.append(line)
        flush()
    return dict(totals)

def v23_profile(enc,fixtures):
    """Compare identical diagnostic sections; reconcile token boundary effects."""
    variants=("baseline","combined","v22_conservative")
    if not all(all(v in f for v in variants) for f in fixtures):
        return None
    groups=defaultdict(list)
    for f in fixtures:
        groups["all"].append(f)
        groups["cohort:"+f.get("cohort","unspecified")].append(f)
    result={}
    for group,items in groups.items():
        totals={v:defaultdict(int) for v in variants}
        exact={v:0 for v in variants}
        cases=[]
        for f in items:
            profiles={v:profile(enc,f[v]) for v in variants}
            counts={v:count(enc,f[v]) for v in variants}
            for v in variants:
                exact[v]+=counts[v]
                for k,n in profiles[v].items(): totals[v][k]+=n
            cases.append({"id":f["id"],"sections":profiles,"exact":counts,
                          "boundary_delta":{v:counts[v]-sum(profiles[v].values()) for v in variants}})
        names=set().union(*(set(t) for t in totals.values()))
        sections=[]
        for name in sorted(names):
            a,b,c=(totals[v][name] for v in variants)
            sections.append({"section":name,"baseline":a,"combined":b,"v22":c,
                             "saved":a-c,"saved_vs_combined":b-c,
                             "reduction_pct":round(100*(a-c)/a,3) if a else None,
                             "share_pct":round(100*c/exact["v22_conservative"],3) if exact["v22_conservative"] else None,
                             "mean_v22":round(c/len(items),3)})
        result[group]={"case_count":len(items),"exact":exact,
                       "boundary_delta":{v:exact[v]-sum(totals[v].values()) for v in variants},
                       "sections":sorted(sections,key=lambda s:(-s["v22"],s["section"])),
                       "cases":cases}
    return result

def v23_raw_modules(enc,fixtures):
    """Raw module costs before slimPrompt; never additive to final prompt."""
    if not all("raw_core_sections" in f for f in fixtures):
        return None
    groups=defaultdict(list)
    for f in fixtures:
        groups["all"].append(f)
        groups["cohort:"+f.get("cohort","unspecified")].append(f)
    result={}
    for group,items in groups.items():
        modules=defaultdict(list)
        for f in items:
            for name,value in f["raw_core_sections"].items():
                modules[name].append(count(enc,value))
        rows=[]
        for name,values in modules.items():
            if len(values)!=len(items): raise ValueError("Incomplete raw module "+name)
            rows.append({"module":name,"mean":round(statistics.mean(values),3),"max":max(values),
                         "total":sum(values),"active_cases":sum(v>0 for v in values)})
        result[group]={"cases":len(items),"modules":sorted(rows,key=lambda x:(-x["mean"],x["module"]))}
    return result

def measure(fixtures,encoding):
    enc=tiktoken.get_encoding(encoding)
    rows=[]
    sections=defaultdict(int)
    host_sections=defaultdict(int)
    core_sections=defaultdict(int)
    mission_sections=defaultdict(int)
    mission_active=defaultdict(int)
    experimental_rule_hits=defaultdict(int)
    cohorts=defaultdict(list)
    cohort_missions=defaultdict(lambda:defaultdict(int))
    cohort_active=defaultdict(lambda:defaultdict(int))
    cohort_combined_sections=defaultdict(lambda:defaultdict(int))
    for f in fixtures:
        a=count(enc,f["baseline"]); b=count(enc,f["candidate"])
        cohort=f.get("cohort","unspecified")
        row={"id":f["id"],"cohort":cohort,"baseline":a,"candidate":b,"saved":a-b,
             "reduction_pct":round(100*(a-b)/a,3) if a else None}
        if "original" in f: row["original"]=count(enc,f["original"])
        for section,tokens in profile(enc,f["candidate"]).items(): sections[section]+=tokens
        if "host_sections" in f:
            parts=f["host_sections"]
            base="".join(parts.values())
            expected=base+("\n"+f["sbr"] if f.get("sbr") else "")+("\n"+f["ncl"] if f.get("ncl") else "")
            if expected!=f["baseline"]: raise ValueError("Host section trace does not reconstruct baseline: "+f["id"])
            for name,part in parts.items(): host_sections[name]+=count(enc,part)
            for name in ("sbr","ncl"): host_sections[name]+=count(enc,f.get(name,""))
            for name,tokens in profile(enc,parts["core_after_slim"]).items(): core_sections[name]+=tokens
        if "mission_sections" in f:
            for name,part in f["mission_sections"].items():
                mission_sections[name]+=count(enc,part)
                mission_active[name]+=int(bool(part))
                cohort_missions[cohort][name]+=count(enc,part)
                cohort_active[cohort][name]+=int(bool(part))
        if "experimental" in f:
            e=count(enc,f["experimental"])
            row.update(experimental=e,experimental_saved_vs_v2=b-e,
                       experimental_reduction_vs_v2_pct=round(100*(b-e)/b,3) if b else None)
            for rule in f.get("experimental_rules",[]): experimental_rule_hits[rule]+=1
        if "contextual" in f:
            if "experimental" not in row: raise ValueError("Missing experimental reference")
            v=count(enc,f["contextual"])
            row.update(contextual=v,context_saved=row["experimental"]-v,
                       context_mode=f["context_mode"],context_removed=f["context_removed"],
                       context_counterfactual_removed=f["context_counterfactual_removed"])
        if "schema" in f:
            if "contextual" not in row: raise ValueError("Missing context reference")
            v=count(enc,f["schema"])
            row.update(schema=v,schema_saved=row["contextual"]-v,
                       schema_optional_fields=len(f["schema_fields"]))
        if "memory_packed" in f:
            if "schema" not in row: raise ValueError("Missing schema reference")
            p=count(enc,f["memory_packed"]); d=count(enc,f["memory_deduped"])
            row.update(memory_packed=p,memory_deduped=d,
                       memory_packed_saved=row["schema"]-p,
                       memory_deduped_saved=row["schema"]-d,
                       memory_runs_saved=f["memory_runs_saved"],
                       memory_duplicates_removed=f["memory_duplicates_removed"])
        if "consequence_refs" in f:
            if "schema" not in row: raise ValueError("Missing schema reference")
            v=count(enc,f["consequence_refs"])
            row.update(consequence_refs=v,consequence_saved=row["schema"]-v,
                       consequence_reference_count=f["consequence_reference_count"])
        if "id_enum_full" in f:
            full=count(enc,f["id_enum_full"]); raw=count(enc,f["id_enum_without_legend"])
            row.update(id_enum_full=full,id_enum_without_legend=raw,
                       id_enum_net_saved=row["schema"]-full,
                       id_enum_raw_saved=row["schema"]-raw,
                       id_enum_legend_overhead=full-raw)
        if f.get("drr_probe"):
            p=f["drr_probe"]
            row["drr_costs"]={k:count(enc,v) for k,v in p.items()}
            row["drr_calls"]={k:len(v) if isinstance(v,list) else 1 for k,v in p.items()}
        if "combined" in f:
            v=count(enc,f["combined"]); recall=count(enc,f["combined_recall"])
            for name,tokens in profile(enc,f["combined"]).items(): cohort_combined_sections[cohort][name]+=tokens
            row.update(combined=v,combined_recall=recall,
                       combined_saved=a-v,combined_saved_vs_candidate=b-v,
                       combined_recall_overhead=recall-v,
                       combined_diagnostics=f["combined_diagnostics"])
        if "story_projected" in f:
            v=count(enc,f["story_projected"])
            row.update(story_projected=v,story_projection_saved=row["schema"]-v,
                       story_projection_removed=f["story_projection_removed"])
        if "cache_ordered" in f:
            v=count(enc,f["cache_ordered"])
            row.update(cache_ordered=v,cache_ordered_delta=v-row["combined"])
        if "cache_partitioned" in f:
            v=count(enc,f["cache_partitioned"])
            row.update(cache_partitioned=v,cache_partitioned_delta=v-row["combined"],
                       cache_dynamic_rules=f["cache_dynamic_rules"])
        if "quest_projected" in f:
            v=count(enc,f["quest_projected"])
            row.update(quest_projected=v,quest_projected_saved=row["combined"]-v,quest_compact_count=f["quest_compact_count"])
        if "scene_packed" in f:
            v=count(enc,f["scene_packed"])
            row.update(scene_packed=v,scene_packed_saved=row["combined"]-v,scene_packed_lines=f["scene_packed_lines"])
        for variant, diagnostic in (("canon_referenced","canon_references"),("contract_compact","contract_rules")):
            if variant in f:
                v=count(enc,f[variant])
                row.update({variant:v,variant+"_saved":row["combined"]-v,diagnostic:len(f[diagnostic]) if isinstance(f[diagnostic],list) else f[diagnostic]})
        for variant in ("npc_projected","hero_compact","v22_conservative","v22_extended"):
            if variant in f:
                v=count(enc,f[variant])
                row.update({variant:v,variant+"_saved":row["combined"]-v})
        for diagnostic in ("npc_added","npc_removed","hero_groups","v22_diagnostics"):
            if diagnostic in f: row[diagnostic]=f[diagnostic]
        if "v24_contracts" in f:
            v=count(enc,f["v24_contracts"])
            row.update(v24_contracts=v,v24_contracts_saved=row["v22_conservative"]-v,
                       v24_contract_rules=f["v24_contract_rules"])
        if "v26_candidate" in f:
            v=count(enc,f["v26_candidate"]); recall=count(enc,f["v26_recall"])
            row.update(v26_candidate=v,v26_recall=recall,v26_saved=row["v22_conservative"]-v,
                       v26_projected=f["v26_projected"],v26_recalled=f["v26_recalled"])
        rows.append(row)
        cohorts[cohort].append(row)
    if not rows: raise ValueError("No fixtures")
    a=sum(r["baseline"] for r in rows); b=sum(r["candidate"] for r in rows)
    report={"encoding":encoding,"scope":"prompt text only; excludes provider message framing and output",
            "cases":rows,"host_sections_baseline":dict(sorted(host_sections.items(),key=lambda x:-x[1])),
            "core_sections_baseline":dict(sorted(core_sections.items(),key=lambda x:-x[1])),
            "candidate_sections":dict(sorted(sections.items(),key=lambda x:-x[1])),
            "mission_sections_before_slim":dict(sorted(mission_sections.items(),key=lambda x:-x[1])),
            "mission_active_cases":dict(mission_active),
            "mission_note":"Raw module strings before slimPrompt; not additive to final prompt.",
            "section_note":"Independent section token counts are diagnostic and need not sum to exact prompt tokens",
            "baseline_total":a,"candidate_total":b,
            "weighted_reduction_pct":round(100*(a-b)/a,3) if a else None,
            "candidate_median":statistics.median(r["candidate"] for r in rows),
            "candidate_max":max(r["candidate"] for r in rows)}
    exp=[r for r in rows if "experimental" in r]
    if exp:
        if len(exp)!=len(rows): raise ValueError("Incomplete experimental comparison")
        e=sum(r["experimental"] for r in exp)
        report.update(experimental_total=e,experimental_mean=round(e/len(exp),3),
                      experimental_median=statistics.median(r["experimental"] for r in exp),
                      experimental_max=max(r["experimental"] for r in exp),
                      experimental_reduction_vs_v2_pct=round(100*(b-e)/b,3) if b else None,
                      experimental_reduction_vs_baseline_pct=round(100*(a-e)/a,3) if a else None,
                      experimental_rule_hits=dict(experimental_rule_hits))
    ctx=[r for r in rows if "contextual" in r]
    if ctx:
        if len(ctx)!=len(rows): raise ValueError("Incomplete context comparison")
        report.update(contextual_total=sum(r["contextual"] for r in ctx),
                      contextual_mean=round(statistics.mean(r["contextual"] for r in ctx),3),
                      context_saved_total=sum(r["context_saved"] for r in ctx),
                      context_eligible=sum(r["context_mode"]!="full" for r in ctx),
                      context_removed_total=sum(r["context_removed"] for r in ctx),
                      context_counterfactual_removed_total=sum(r["context_counterfactual_removed"] for r in ctx))
    schema=[r for r in rows if "schema" in r]
    if schema:
        if len(schema)!=len(rows): raise ValueError("Incomplete schema comparison")
        v=sum(r["schema"] for r in schema)
        report.update(schema_total=v,schema_mean=round(v/len(schema),3),
                      schema_median=statistics.median(r["schema"] for r in schema),
                      schema_max=max(r["schema"] for r in schema),
                      schema_saved_total=sum(r["schema_saved"] for r in schema),
                      schema_reduction_vs_baseline_pct=round(100*(a-v)/a,3) if a else None)
    mem=[r for r in rows if "memory_packed" in r]
    if mem:
        if len(mem)!=len(rows): raise ValueError("Incomplete memory comparison")
        for variant in ("memory_packed","memory_deduped"):
            report[variant+"_mean"]=round(statistics.mean(r[variant] for r in mem),3)
            report[variant+"_saved_total"]=sum(r[variant+"_saved"] for r in mem)
        report["memory_packed_cases"]=sum(r["memory_runs_saved"]>0 for r in mem)
        report["memory_deduped_cases"]=sum(r["memory_duplicates_removed"]>0 for r in mem)
    refs=[r for r in rows if "consequence_refs" in r]
    if refs:
        if len(refs)!=len(rows): raise ValueError("Incomplete consequence comparison")
        report.update(consequence_mean=round(statistics.mean(r["consequence_refs"] for r in refs),3),
                      consequence_saved_total=sum(r["consequence_saved"] for r in refs),
                      consequence_reference_count=sum(r["consequence_reference_count"] for r in refs),
                      consequence_active_cases=sum(r["consequence_reference_count"]>0 for r in refs))
    ids=[r for r in rows if "id_enum_full" in r]
    if ids:
        if len(ids)!=len(rows): raise ValueError("Incomplete ID comparison")
        for key in ("id_enum_full","id_enum_without_legend","id_enum_net_saved","id_enum_raw_saved","id_enum_legend_overhead"):
            report[key+"_mean"]=round(statistics.mean(r[key] for r in ids),3)
        report["id_enum_without_legend_note"]="Diagnostic only: not a self-contained prompt."
    drr=[r for r in rows if "drr_costs" in r]
    if drr:
        report["drr_probe"]={"cases":len(drr),"scope":"Simulated requests only; excludes outputs, API framing, and provider cache discounts.",
            "mean_tokens":{k:round(statistics.mean(r["drr_costs"][k] for r in drr),3) for k in drr[0]["drr_costs"]},
            "calls":drr[0]["drr_calls"]}
        d=report["drr_probe"]["mean_tokens"]
        extra=d["retrieval"]-d["offered"]
        report["drr_probe"]["break_even_retrieval_rate_vs_eager"]=(round((d["eager"]-d["offered"])/extra,6) if extra>0 else None)
    combined=[r for r in rows if "combined" in r]
    if combined:
        if len(combined)!=len(rows): raise ValueError("Incomplete combined comparison")
        v=sum(r["combined"] for r in combined); recall=sum(r["combined_recall"] for r in combined)
        report.update(combined_mean=round(v/len(combined),3),
                      combined_recall_mean=round(recall/len(combined),3),
                      combined_reduction_vs_baseline_pct=round(100*(a-v)/a,3),
                      combined_recall_reduction_vs_baseline_pct=round(100*(a-recall)/a,3),
                      combined_reduction_vs_candidate_pct=round(100*(b-v)/b,3),
                      combined_worse_cases=sum(r["combined"]>r["candidate"] for r in combined),
                      combined_max=max(r["combined"] for r in combined),
                      combined_diagnostics={k:sum(r["combined_diagnostics"][k] for r in combined) for k in ("rules","references","runsSaved","recalled")})
    story=[r for r in rows if "story_projected" in r]
    if story:
        if len(story)!=len(rows): raise ValueError("Incomplete story comparison")
        report.update(story_projection_saved_total=sum(r["story_projection_saved"] for r in story),
                      story_projection_active_cases=sum(r["story_projection_removed"]>0 for r in story))
    # Exact shared token prefixes, diagnostic only (no claim of provider cache hits).
    def shared_prefix(x,y):
        n=0
        for left,right in zip(x,y):
            if left!=right: break
            n+=1
        return n
    prefix_groups={}
    for f in fixtures:
        if "combined" not in f: continue
        origin=f["id"].split("-",1)[0]
        prefix_groups.setdefault(origin,[]).append(f)
    prefix_report={}
    for origin,group in prefix_groups.items():
        if len(group)<2: continue
        result={}
        for variant in ("baseline","candidate","combined","cache_ordered","cache_partitioned"):
            if not all(variant in f for f in group): continue
            tokens=[enc.encode_ordinary(f[variant]) for f in group]
            values=[shared_prefix(x,y) for i,x in enumerate(tokens) for y in tokens[i+1:]]
            result[variant]={"pairs":len(values),"mean":round(statistics.mean(values),3),"min":min(values),"max":max(values),"at_least_1024":sum(v>=1024 for v in values)}
        prefix_report[origin]=result
    ordered=[r for r in rows if "cache_ordered" in r]
    if ordered:
        if len(ordered)!=len(rows): raise ValueError("Incomplete cache ordering comparison")
        report["cache_ordered_mean"]=round(statistics.mean(r["cache_ordered"] for r in ordered),3)
        report["cache_ordered_delta_mean"]=round(statistics.mean(r["cache_ordered_delta"] for r in ordered),3)
        report["cache_ordered_worse_cases"]=sum(r["cache_ordered_delta"]>0 for r in ordered)
    partitioned=[r for r in rows if "cache_partitioned" in r]
    if partitioned:
        if len(partitioned)!=len(rows): raise ValueError("Incomplete partition comparison")
        report.update(cache_partitioned_mean=round(statistics.mean(r["cache_partitioned"] for r in partitioned),3),
                      cache_partitioned_delta_mean=round(statistics.mean(r["cache_partitioned_delta"] for r in partitioned),3),
                      cache_partitioned_worse_cases=sum(r["cache_partitioned_delta"]>0 for r in partitioned),
                      cache_dynamic_rules_total=sum(r["cache_dynamic_rules"] for r in partitioned))
    quests=[r for r in rows if "quest_projected" in r]
    if quests:
        if len(quests)!=len(rows): raise ValueError("Incomplete quest comparison")
        report.update(quest_projected_mean=round(statistics.mean(r["quest_projected"] for r in quests),3),
                      quest_projected_saved_total=sum(r["quest_projected_saved"] for r in quests),
                      quest_projected_active_cases=sum(r["quest_compact_count"]>0 for r in quests),
                      quest_compact_count_total=sum(r["quest_compact_count"] for r in quests),
                      quest_projected_worse_cases=sum(r["quest_projected_saved"]<0 for r in quests))
    scenes=[r for r in rows if "scene_packed" in r]
    if scenes:
        if len(scenes)!=len(rows): raise ValueError("Incomplete scene comparison")
        report.update(scene_packed_mean=round(statistics.mean(r["scene_packed"] for r in scenes),3),
                      scene_packed_saved_total=sum(r["scene_packed_saved"] for r in scenes),
                      scene_packed_active_cases=sum(r["scene_packed_lines"]>0 for r in scenes),
                      scene_packed_lines_total=sum(r["scene_packed_lines"] for r in scenes),
                      scene_packed_worse_cases=sum(r["scene_packed_saved"]<0 for r in scenes))
    for variant, diagnostic in (("canon_referenced","canon_references"),("contract_compact","contract_rules")):
        subset=[r for r in rows if variant in r]
        if subset:
            if len(subset)!=len(rows): raise ValueError("Incomplete "+variant+" comparison")
            report.update({variant+"_mean":round(statistics.mean(r[variant] for r in subset),3),
                           variant+"_saved_total":sum(r[variant+"_saved"] for r in subset),
                           variant+"_active_cases":sum(r[diagnostic]>0 for r in subset),
                           variant+"_changes_total":sum(r[diagnostic] for r in subset),
                           variant+"_worse_cases":sum(r[variant+"_saved"]<0 for r in subset)})
    for variant in ("npc_projected","hero_compact","v22_conservative","v22_extended"):
        subset=[r for r in rows if variant in r]
        if subset:
            if len(subset)!=len(rows): raise ValueError("Incomplete "+variant+" comparison")
            total=sum(r[variant] for r in subset)
            report.update({variant+"_mean":round(total/len(subset),3),
                           variant+"_saved_total":sum(r[variant+"_saved"] for r in subset),
                           variant+"_reduction_vs_baseline_pct":round(100*(a-total)/a,3),
                           variant+"_worse_cases":sum(r[variant+"_saved"]<0 for r in subset),
                           variant+"_changed_cases":sum(r[variant+"_saved"]!=0 for r in subset)})
    if all("v22_diagnostics" in r for r in rows):
        report["v22_diagnostics"]={k:sum(r["v22_diagnostics"][k] for r in rows) for k in rows[0]["v22_diagnostics"]}
        report["npc_added_total"]=sum(r["npc_added"] for r in rows)
        report["npc_removed_total"]=sum(r["npc_removed"] for r in rows)
        report["hero_groups_total"]=sum(r["hero_groups"] for r in rows)
    report["cache_prefix_probe"]=prefix_report
    report["cache_prefix_note"]="Exact shared token prefixes across synthetic same-origin prompts; diagnostic only, not actual cache hits."
    report["cohorts"]={}
    for name,group in cohorts.items():
        stats={"cases":len(group)}
        for variant in ("baseline","candidate","experimental","contextual","schema","memory_packed","memory_deduped","consequence_refs","id_enum_full","id_enum_without_legend","combined","combined_recall","story_projected","quest_projected","scene_packed","canon_referenced","contract_compact","npc_projected","hero_compact","v22_conservative","v22_extended"):
            if all(variant in r for r in group):
                values=[r[variant] for r in group]
                stats[variant+"_mean"]=round(statistics.mean(values),3)
                stats[variant+"_max"]=max(values)
        stats["combined_sections_mean"]={name:round(total/len(group),3) for name,total in sorted(cohort_combined_sections[name].items(),key=lambda x:-x[1])}
        stats["mission_sections_before_slim"]=dict(sorted(cohort_missions[name].items(),key=lambda x:-x[1]))
        stats["mission_active_cases"]=dict(cohort_active[name])
        report["cohorts"][name]=stats
    v24=[r for r in rows if "v24_contracts" in r]
    if v24:
        if len(v24)!=len(rows): raise ValueError("Incomplete V2.4 comparison")
        hits=defaultdict(int)
        for r in v24:
            for rule in r["v24_contract_rules"]: hits[rule]+=1
        report["v24_contracts"]={"mean":round(statistics.mean(r["v24_contracts"] for r in v24),3),
            "saved_mean":round(statistics.mean(r["v24_contracts_saved"] for r in v24),3),
            "saved_total":sum(r["v24_contracts_saved"] for r in v24),
            "worse_cases":sum(r["v24_contracts_saved"]<0 for r in v24),
            "changed_cases":sum(r["v24_contracts_saved"]!=0 for r in v24),"rule_hits":dict(hits)}
    v26=[r for r in rows if "v26_candidate" in r]
    if v26:
        if len(v26)!=len(rows): raise ValueError("Incomplete V2.6 comparison")
        report["v26_pipeline"]={"mean":round(statistics.mean(r["v26_candidate"] for r in v26),3),
            "recall_mean":round(statistics.mean(r["v26_recall"] for r in v26),3),
            "saved_mean":round(statistics.mean(r["v26_saved"] for r in v26),3),
            "worse_cases":sum(r["v26_saved"]<0 for r in v26),
            "projected_cases":sum(r["v26_projected"]>0 for r in v26),
            "recalled_cases":sum(r["v26_recalled"]>0 for r in v26)}
    research_path=Path(__file__).with_name("dm-v30-research.py")
    spec=importlib.util.spec_from_file_location("dm_v30_research",research_path)
    research=importlib.util.module_from_spec(spec)
    spec.loader.exec_module(research)
    report["v30_research"]=research.research(enc,fixtures)
    report['v23_section_profile']=v23_profile(enc,fixtures)
    report['v23_raw_modules']=v23_raw_modules(enc,fixtures)
    return report
if __name__=="__main__":
    p=argparse.ArgumentParser()
    p.add_argument("fixtures",type=Path)
    p.add_argument("--out",type=Path)
    a=p.parse_args()
    f=json.loads(a.fixtures.read_text(encoding="utf-8"))
    report=[measure(f,e) for e in ("cl100k_base","o200k_base")]
    result=json.dumps(report,ensure_ascii=False,indent=2)
    if a.out:a.out.write_text(result+"\n",encoding="utf-8")
    print(result)
