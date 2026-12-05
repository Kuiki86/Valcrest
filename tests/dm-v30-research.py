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
    """Compare actual rendered quest lines with lossless row encoding.
    Never substitute database records absent from the host prompt.
    """
    result=[]
    for f in fixtures:
        prompt=f["v22_conservative"]
        marker="\n\nMISSIONEN\n"
        if prompt.count(marker)!=1: continue
        rows=[]
        lines=[]
        for q in f.get("quest_context",[]):
            line="- ["+q["id"]+"] "+q["title"]+": "+q["goal"]+(" ("+q["notes"][-1]+")" if q.get("notes") else "")
            if "\n" in line or "\r" in line: break
            lines.append(line)
            rows.append([q["id"],q["title"],q["goal"],q["notes"][-1] if q.get("notes") else None])
        if not rows or len(rows)!=len(f.get("quest_context",[])): continue
        old=marker+"\n".join(lines)
        if prompt.count(old)!=1: continue
        # Require a full line boundary; never replace a partial quest block.
        end=prompt.index(old)+len(old)
        if end<len(prompt) and prompt[end]!="\n": continue
        payload=compact({"fields":["id","title","goal","lastNote"],"rows":rows})
        decoded=json.loads(payload)
        restored=["- ["+r[0]+"] "+r[1]+": "+r[2]+(" ("+r[3]+")" if r[3] else "") for r in decoded["rows"]]
        assert restored==lines
        replacement=marker+"Missionsdaten (Spalten gemäß fields; lastNote ist die letzte Notiz):\n"+payload
        candidate=prompt.replace(old,replacement,1)
        assert candidate.replace(replacement,old,1)==prompt
        before=len(enc.encode_ordinary(prompt));after=len(enc.encode_ordinary(candidate))
        result.append({"id":f["id"],"quests":len(rows),"before":before,"after":after,"saved":before-after})
    return {"eligible_cases":len(result),"improved_cases":sum(r["saved"]>0 for r in result),
            "total_saved":sum(r["saved"] for r in result),"cases":result}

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
            "cache":cache,"tables":tables,"stable_prefix_trials":stable_prefix_trials(enc,fixtures),"quest_wire_trials":quest_wire_trials(enc,fixtures)}
