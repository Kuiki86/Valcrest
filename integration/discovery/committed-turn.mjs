import {discoveryPrompt,prepareDiscoveryHint} from './dm-intake.mjs';
const id=x=>typeof x==='string'&&/^[A-Za-z0-9][A-Za-z0-9:_.-]{0,127}$/.test(x);
const rev=x=>Number.isSafeInteger(x)&&x>=0;
const check=(x,c)=>{if(!x)throw Error(c);};
const copy=x=>JSON.parse(JSON.stringify(x));
const same=(a,b)=>JSON.stringify(a)===JSON.stringify(b);
// The authoritative DM host, not a browser receipt, supplies the confirmed turn,
// original player input, current epoch and visible schools. No new turn database.
// A missing/trimmed/unverified turn is never recovered from client assertions.
export function createCommittedTurnIntake({authenticate,loadCommittedTurn,classify}){
 check([authenticate,loadCommittedTurn,classify].every(f=>typeof f==='function'),'COMMITTED_TURN_PORTS');
 async function observe(session,input){
  const q=copy(input??null);
  check(q&&Object.keys(q).length===3&&Object.keys(q).every(k=>['runId','turnId','saveRevision'].includes(k))&&id(q.runId)&&id(q.turnId)&&q.turnId.startsWith('dm:')&&rev(q.saveRevision),'TURN_REFERENCE');
  const actor=await authenticate(session);check(id(actor?.actorId),'AUTH');
  const read=async()=>{
   const v=await loadCommittedTurn(actor,q);
   const t=v?.turn,c=v?.current,l=v?.ledger;
   check(v?.verified===true&&t?.verified===true&&t.committed===true&&t.playerInitiated===true&&t.mode==='world'&&
    t.ownerId===actor.actorId&&t.runId===q.runId&&t.turnId===q.turnId&&t.saveRevision===q.saveRevision&&
    c?.verified===true&&c.ownerId===actor.actorId&&c.runId===q.runId&&c.saveRevision===q.saveRevision&&c.epoch===t.epoch&&c.catalogRevision===t.catalogRevision&&c.mode==='world'&&
    l?.verified===true&&l.id===q.turnId&&l.rev===q.saveRevision&&v.registry?.sourceRevision===t.catalogRevision,'TURN_NOT_AUTHORITATIVE');
   const prompt=discoveryPrompt({turn:t,visibleSchools:v.visibleSchools,playerText:v.playerText});
   return {v,prompt};
  };
  const first=await read();
  // Only data from the authenticated turn; no raw save, hidden NPCs or system tokens.
  const response=await classify(copy(first.prompt));
  const last=await read();
  check(same(first.prompt,last.prompt),'TURN_CHANGED');
  return prepareDiscoveryHint({turn:last.v.turn,visibleSchools:last.v.visibleSchools,registry:last.v.registry,response});
 }
 return Object.freeze({observe});
}
