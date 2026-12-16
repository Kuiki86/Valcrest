// Discovery W0: read-only registry adapter, no host write access.
export function createRegistry(snapshot) {
  const validId = x => typeof x === "string" && /^[A-Za-z0-9][A-Za-z0-9:_.-]{0,127}$/.test(x);
  if (!snapshot || !validId(snapshot.version) || !validId(snapshot.sourceRevision) || typeof snapshot.complete !== "boolean" || !Array.isArray(snapshot.schools) || !Array.isArray(snapshot.capabilities)) throw new TypeError("Invalid snapshot");
  const schools=new Map(), caps=new Map();
  for(const s of snapshot.schools){
    if (!s || !validId(s.id) || schools.has(s.id) || !["magic","combat","craft"].includes(s.kind) || !(s.assetId===null || validId(s.assetId)) || !Array.isArray(s.mentorIds) || !s.mentorIds.every(validId)) throw new TypeError("Invalid school");
    schools.set(s.id,{id:s.id,kind:s.kind,assetId:s.assetId,mentorIds:[...new Set(s.mentorIds)]});
  }
  for(const c of snapshot.capabilities){
    if(!c || !validId(c.id)||caps.has(c.id)||!["implemented","prototype","planned"].includes(c.status)) throw new TypeError("Invalid capability");
    caps.set(c.id,c.status);
  }
  const {version,sourceRevision,complete}=snapshot;
  return Object.freeze({
    version,sourceRevision,complete,
    resolveSchool(id,kind){
      const s=schools.get(id);
      if(!s) return {status:complete?"unknown-school":"catalog-incomplete",assetId:null,mentorIds:[]};
      if(s.kind!==kind) return {status:"wrong-school-kind",assetId:null,mentorIds:[]};
      return {status:s.assetId?"resolved":"missing-asset",schoolId:s.id,assetId:s.assetId,mentorIds:[...s.mentorIds]};
    },
    capability(id){ return caps.get(id)??(complete?"unregistered":"unknown"); },
    checkCapabilities(ids){
      if(!Array.isArray(ids)||!ids.every(validId)) throw new TypeError("Invalid capability IDs");
      const results=[...new Set(ids)].map(id=>({id,status:caps.get(id)??(complete?"unregistered":"unknown")}));
      return {ready:complete&&results.every(r=>r.status==="implemented"),results,sourceRevision};
    }
  });
}
