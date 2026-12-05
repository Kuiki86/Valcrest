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
            "cache":cache,"tables":tables}
