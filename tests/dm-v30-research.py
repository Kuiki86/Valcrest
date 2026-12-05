"""Offline research; no provider calls, no production changes."""
import csv, io, json, statistics, itertools
def compact(v):
    return json.dumps(v,ensure_ascii=False,separators=(",",":"))
def formats(records,keys):
    matrix=[[r[k] for k in keys] for r in records]
    # JSON values in each CSV cell preserve types, delimiters and embedded newlines.
    stream=io.StringIO(newline="")
    writer=csv.writer(stream,lineterminator="\n")
    writer.writerow(keys)
    writer.writerows([[compact(v) for v in row] for row in matrix])
    csv_text=stream.getvalue()
    reader=csv.reader(io.StringIO(csv_text,newline=""))
    assert next(reader)==keys
    assert [dict(zip(keys,map(json.loads,row))) for row in reader]==records
    columnar=compact({"fields":keys,"rows":matrix})
    obj=json.loads(columnar)
    assert [dict(zip(obj["fields"],row)) for row in obj["rows"]]==records
    # TOON-inspired table with JSON-valued cells; not a claim of TOON conformance.
    table="records["+str(len(records))+"]{"+",".join(keys)+"}:\n"+csv_text.split("\n",1)[1]
    return {"json_pretty":json.dumps(records,ensure_ascii=False,indent=2),
            "json_compact":compact(records),"json_rows":columnar,
            "typed_csv":csv_text,"toon_like":table}
def prefix(a,b):
    return sum(1 for _ in itertools.takewhile(lambda p:p[0]==p[1],zip(a,b)))
def stable_prefix_trials(enc,fixtures):
    """Leave-one-out discovery of identical instruction lines, not live routing.
    Only exact lines from the rules section; preserve all remaining text.
    """
    def split(prompt):
        a="\n\nREGELN FÜR DICH\n"; b="\n\nHELD\n"
        if prompt.count(a)!=1 or prompt.count(b)!=1: raise ValueError("ambiguous rules")
        head,rest=prompt.split(a)
        rules,tail=rest.split(b)
        return head,a,rules.split("\n"),b,tail
    parts=[split(f["v22_conservative"]) for f in fixtures]
    # Training excludes the test origin; avoids fitting the stable list to test prompts.
    result={}
    for origin in sorted({f["id"].split("-",1)[0] for f in fixtures}):
        test=[i for i,f in enumerate(fixtures) if f["id"].split("-",1)[0]==origin]
        train=[i for i in range(len(fixtures)) if i not in test]
        if not train: continue
        def eligible(line):
            return line.startswith("- ") and not any(k in line for k in ("Aktuelles Kapitel","Neues Kapitel","Talente sind","MODUS"))
        shared=set(parts[train[0]][2])
        for i in train[1:]: shared.intersection_update(parts[i][2])
        stable=[l for l in parts[train[0]][2] if l in shared and eligible(l) and parts[train[0]][2].count(l)==1]
        variants=[]; baseline=[]; accepted=0
        for i in test:
            head,a,lines,b,tail=parts[i]
            original=fixtures[i]["v22_conservative"]
            baseline.append(enc.encode_ordinary(original))
            if not all(lines.count(l)==1 for l in stable):
                variants.append(enc.encode_ordinary(original));continue
            remaining=[l for l in lines if l not in stable]
            assert sorted(remaining+stable)==sorted(lines)
            candidate="ALLGEMEINE SPIELLEITUNGSREGELN (gelten auch für den folgenden Kontext)\n"+"\n".join(stable)+"\n\n"+head+a+"\n".join(remaining)+b+tail
            variants.append(enc.encode_ordinary(candidate));accepted+=1
        pairs=list(itertools.combinations(range(len(test)),2))
        def stats(items):
            v=[prefix(items[i],items[j]) for i,j in pairs]
            return {"mean_prefix":round(statistics.mean(v),3),"pairs_ge_1024":sum(x>=1024 for x in v),"mean_tokens":round(statistics.mean(map(len,items)),3)}
        result[origin]={"accepted":accepted,"cases":len(test),"stable_lines":len(stable),"baseline":stats(baseline),"candidate":stats(variants)}
    return result

def quest_wire_trials(enc,fixtures):
    """Match complete rendered mission lines, preserving their exact order and bytes."""
    result=[]; skipped={}
    for f in fixtures:
        prompt=f["v22_conservative"]
        lines=prompt.split("\n")
        if lines.count("MISSIONEN")!=1:
            skipped[f["id"]]="ambiguous heading";continue
        start=lines.index("MISSIONEN")+1
        by_line={}
        for q in f.get("quest_context",[]):
            note=q["notes"][-1] if q.get("notes") else None
            line="- ["+q["id"]+"] "+q["title"]+": "+q["goal"]+(" ("+note+")" if note is not None else "")
            if "\n" not in line and "\r" not in line:
                by_line[line]=[q["id"],q["title"],q["goal"],note]
        end=start
        while end<len(lines) and lines[end] in by_line: end+=1
        if end==start:
            skipped[f["id"]]={"reason":"no matching visible quest prefix","known_records":len(by_line),"first_rendered_line":lines[start][:250] if start<len(lines) else ""}
            continue
        old_lines=lines[start:end]
        rows=[by_line[l] for l in old_lines]
        assert len({r[0] for r in rows})==len(rows)
        payload=compact({"fields":["id","title","goal","lastNote"],"rows":rows})
        decoded=json.loads(payload)
        restored=["- ["+r[0]+"] "+r[1]+": "+r[2]+(" ("+r[3]+")" if r[3] is not None else "") for r in decoded["rows"]]
        assert restored==old_lines
        replacement=["Missionsdaten (Spalten gemäß fields; lastNote ist die letzte Notiz):",payload]
        candidate_lines=lines[:start]+replacement+lines[end:]
        assert candidate_lines[:start]+restored+candidate_lines[start+len(replacement):]==lines
        candidate="\n".join(candidate_lines)
        before=len(enc.encode_ordinary(prompt));after=len(enc.encode_ordinary(candidate))
        result.append({"id":f["id"],"quests":len(rows),"before":before,"after":after,"saved":before-after})
    if not result:
        raise ValueError("Quest wire benchmark exercised zero cases: "+compact(skipped))
    return {"eligible_cases":len(result),"improved_cases":sum(r["saved"]>0 for r in result),
            "total_saved":sum(r["saved"] for r in result),"cases":result,"skipped":skipped}

def npc_wire_trials(enc,fixtures):
    """Preserve each rendered NPC descriptor verbatim; compare alternate framing.
    No parsing of secrets, relationships or natural-language attributes.
    """
    result=[]
    for f in fixtures:
        p=f["v22_conservative"]; lines=p.split("\n")
        if lines.count("FIGUREN")!=1 or lines.count("BISHERIGE EREIGNISSE")!=1: continue
        a=lines.index("FIGUREN")+1;b=lines.index("BISHERIGE EREIGNISSE")
        if b<=a: continue
        end=a
        while end<b and lines[end].startswith("- ") and lines[end]!="- noch keine":end+=1
        if end==a:continue
        original=lines[a:end];records=[l[2:] for l in original]
        candidates={"json_strings":compact(records),"indexed_text":"\n".join(str(i+1)+" "+v for i,v in enumerate(records))}
        assert ["- "+v for v in json.loads(candidates["json_strings"])]==original
        assert ["- "+l.split(" ",1)[1] for l in candidates["indexed_text"].split("\n")]==original
        before=len(enc.encode_ordinary(p))
        counts={k:len(enc.encode_ordinary("\n".join(lines[:a]+[v]+lines[end:]))) for k,v in candidates.items()}
        result.append({"id":f["id"],"records":len(records),"baseline":before,"saved":{k:before-n for k,n in counts.items()}})
    if not result:raise ValueError("NPC wire benchmark exercised zero cases")
    return {"cases":len(result),"total_saved":{k:sum(r["saved"][k] for r in result) for k in result[0]["saved"]},
            "improved_cases":{k:sum(r["saved"][k]>0 for r in result) for k in result[0]["saved"]},"details":result}

def output_schema_trials(enc,fixtures):
    """Count both the prompt and the serialized schema, not just text savings.
    Provider-specific framing, output tokens and retries are not measured here.
    """
    rows=[]
    for f in fixtures:
        if not f.get("v33_schema"):continue
        original=len(enc.encode_ordinary(f["v22_conservative"]))
        prompt=len(enc.encode_ordinary(f["v33_prompt"]))
        schema=len(enc.encode_ordinary(compact(f["v33_schema"])))
        rows.append({"id":f["id"],"original":original,"prompt":prompt,"schema":schema,"total":prompt+schema,"saved":original-prompt-schema})
    if not rows: raise ValueError("No structured output candidates measured")
    return {"cases":len(rows),"mean_prompt_saved":round(statistics.mean(r["original"]-r["prompt"] for r in rows),3),
            "mean_schema_overhead":round(statistics.mean(r["schema"] for r in rows),3),
            "mean_net_saved":round(statistics.mean(r["saved"] for r in rows),3),
            "improved_cases":sum(r["saved"]>0 for r in rows),"details":rows}

def mechanical_contract_trials(enc,fixtures):
    """Measure incremental savings against the V2.6 candidate."""
    rows=[]
    for f in fixtures:
        if "v34_prompt" not in f:continue
        before=len(enc.encode_ordinary(f["v34_base"]))
        after=len(enc.encode_ordinary(f["v34_prompt"]))
        rows.append({"id":f["id"],"before":before,"after":after,"saved":before-after,"hits":f["v34_hits"]})
    if len(rows)!=len(fixtures) or not any(r["hits"] for r in rows):
        raise ValueError("Incomplete mechanical contract coverage")
    return {"cases":len(rows),"mean_before":round(statistics.mean(r["before"] for r in rows),3),
            "mean_after":round(statistics.mean(r["after"] for r in rows),3),
            "mean_saved":round(statistics.mean(r["saved"] for r in rows),3),
            "worse_cases":sum(r["saved"]<0 for r in rows),"improved_cases":sum(r["saved"]>0 for r in rows),
            "details":rows}

def routing_cost_trials(enc,fixtures):
    """Illustrative input-token weighted cost, excluding output, retries and cache."""
    rows=[]
    for f in fixtures:
        if "routing_v354" not in f:continue
        rows.append({"id":f["id"],"host":f["routing_host"],"candidate":f["routing_v354"]["tier"],
                     "host_tokens":len(enc.encode_ordinary(f["baseline"])),
                     "candidate_tokens":len(enc.encode_ordinary(f["v34_prompt"]))})
    if len(rows)!=len(fixtures) or not rows:raise ValueError("Incomplete routing cost fixtures")
    prices=[{"quick":.25,"default":1,"complex":2},{"quick":.1,"default":1,"complex":5},{"quick":.5,"default":1,"complex":1.5}]
    result=[]
    for p in prices:
        host=sum(r["host_tokens"]*p[r["host"]] for r in rows)
        routing_only=sum(r["host_tokens"]*p[r["candidate"]] for r in rows)
        compression_only=sum(r["candidate_tokens"]*p[r["host"]] for r in rows)
        combined=sum(r["candidate_tokens"]*p[r["candidate"]] for r in rows)
        result.append({"relative_prices":p,"host":round(host,3),"routing_only":round(routing_only,3),
                       "compression_only":round(compression_only,3),"combined":round(combined,3),
                       "combined_change_pct":round((combined/host-1)*100,3)})
    # Release decision is deliberately independent of a single favorable price ratio.
    # This gate measures costs only; passing it cannot establish narrative quality.
    for scenario in result:
        scenario["compression_change_pct"]=round((scenario["compression_only"]/scenario["host"]-1)*100,3)
        scenario["routing_change_pct"]=round((scenario["routing_only"]/scenario["host"]-1)*100,3)
        scenario["extra_routing_cost_pct"]=round((scenario["combined"]/scenario["compression_only"]-1)*100,3)
    passes=all(s["combined"]<=s["compression_only"] for s in result)
    return {"cases":len(rows),"scope":"relative input token units, not actual provider billing","scenarios":result,
            "release_gate":{"routing_cost_pass":passes,"quality_verified":False,"production_eligible":False,
                            "recommended_route":"shadow-only" if passes else "retain-host-routing"}}

def combined_trials(enc,fixtures):
    """Compare exact prompt tokens; retrieval quality needs labeled judgments."""
    rows=[]
    for f in fixtures:
        if "v39_prompt" not in f:continue
        sizes={k:len(enc.encode_ordinary(f[k])) for k in ("baseline","v39_prompt","v39_recall")}
        old={r["id"] for r in f["v36_old"]}
        new={r["id"] for r in f["v36_hybrid"]}
        rows.append({"id":f["id"],**sizes,"old_recall":len(old),"hybrid_recall":len(new),
                     "shared":len(old&new),"same_selection":old==new})
    if len(rows)!=len(fixtures) or not rows:raise ValueError("Incomplete final regression")
    totals={k:sum(r[k] for r in rows) for k in ("baseline","v39_prompt","v39_recall")}
    return {"cases":len(rows),"total_tokens":totals,
            "mean_tokens":{k:round(v/len(rows),3) for k,v in totals.items()},
            "compressed_improved":sum(r["v39_prompt"]<r["baseline"] for r in rows),
            "compressed_worse":sum(r["v39_prompt"]>r["baseline"] for r in rows),
            "recall_improved":sum(r["v39_recall"]<r["baseline"] for r in rows),
            "same_retrieval_selection":sum(r["same_selection"] for r in rows),
            "hybrid_nonempty":sum(r["hybrid_recall"]>0 for r in rows),
            "scope":"offline tokens and retrieval overlap; no narrative quality assessment",
            "details":rows}

def research(enc,fixtures):
    variants=("combined","cache_ordered","cache_partitioned","v22_conservative")
    cache={}
    for variant in variants:
        if not all(variant in f for f in fixtures): continue
        encoded=[enc.encode_ordinary(f[variant]) for f in fixtures]
        pairs=[(i,j) for i in range(len(fixtures)) for j in range(i+1,len(fixtures))
               if fixtures[i]["id"].split("-",1)[0]==fixtures[j]["id"].split("-",1)[0]]
        values=[prefix(encoded[i],encoded[j]) for i,j in pairs]
        cache[variant]={"pairs":len(values),"mean_common_prefix":round(statistics.mean(values),3) if values else 0,
                        "min":min(values,default=0),"max":max(values,default=0),
                        "pairs_ge_1024":sum(v>=1024 for v in values),
                        "mean_total":round(statistics.mean(map(len,encoded)),3)}
    tables={}
    for kind,keys in (("quest_context",["id","title","goal","notes"]),):
        samples=[list(f[kind]) for f in fixtures if f.get(kind)]
        if not samples: continue
        counts={}
        for rows in samples:
            for name,value in formats(rows,keys).items():
                counts.setdefault(name,[]).append(len(enc.encode_ordinary(value)))
        tables[kind]={"samples":len(samples),"mean_tokens":{k:round(statistics.mean(v),3) for k,v in counts.items()}}
    # Edge cases for lossless table conversion.
    formats([{"id":"x","title":"Ä, \"Zitat\"","goal":"Zeile 1\nZeile 2","notes":["a;b", ""]}],["id","title","goal","notes"])
    return {"scope":"offline text only; prefix pairs are not real cache hits; table samples are not production prompts",
            "cache":cache,"tables":tables,"stable_prefix_trials":stable_prefix_trials(enc,fixtures),"quest_wire_trials":quest_wire_trials(enc,fixtures),"npc_wire_trials":npc_wire_trials(enc,fixtures),"output_schema_trials":output_schema_trials(enc,fixtures),"mechanical_contract_trials":mechanical_contract_trials(enc,fixtures),"routing_cost_trials":routing_cost_trials(enc,fixtures),"combined_trials":combined_trials(enc,fixtures)}
