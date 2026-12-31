/* ================= NEBENGESCHICHTEN (Quest-Engine, datenbasiert: data/sq.js) =================
   Zustand pro Spielstand: S.sq = {q:{ID:{ph,st,sec,log,end,t,sc}}, ws:{achse:-3..3}, npc:{id:{st,k}}, rum:[], n, foc, heat, hook}
   ph: aktiv | ende | autonom | abgebrochen. Nur der aktuelle Fokus wird ausführlich an den DM gegeben (Tokenbudget). */
const SQD=window.VSQ||{q:[],npc:{},ws:{},tal:{},sc:{}};
const SQ=Object.fromEntries(SQD.q.map(q=>[q.id,q]));
for(const[k,t]of Object.entries(SQD.tal||{}))if(!TALENTS[k])TALENTS[k]=t;
const SQNST={tot:'tot',verschwunden:'verschwunden',abwesend:'abwesend',verletzt:'verletzt',lebt:'lebt',abgesetzt:'abgesetzt',entmachtet:'entmachtet',exil:'im Exil',gefangen:'gefangen'};
function SQS(){if(!S.sq)S.sq={q:{},ws:{},npc:{},rum:[],n:0,foc:null,heat:0};return S.sq}
const sqAct=()=>inPrologue()?0:actNo();
const sqQ=id=>SQS().q[id];
const sqNpcN=id=>(SQD.npc[id]||[id])[0];
const sqStOk=(q,st)=>st&&(st.a||0)<=sqAct()&&(!st.rom||S.mature);
function sqCurSt(id){const q=SQ[id],x=sqQ(id);if(!q||!x)return null;return q.st[Math.min(x.st,q.st.length-1)]}
function sqMine(q){return q.o===H().origin||q.o==='alle'}
function sqVarInit(q){return Object.fromEntries(Object.entries(q.v||{}).map(([k,d])=>[k,d[1]==='n'?0:d[1]==='list'?[]:d[1]==='text'?'':d[1][0]]))}
function sqNextFree(q,x){const dn=x.dn||[];for(let i=1;i<q.st.length;i++){if(i===x.st||dn.includes(q.st[i].id))continue;if(q.st[i].rom&&!S.mature)continue;return i}return q.st.length}
const sqNx=(q,x)=>q.frei?sqNextFree(q,x):sqNext(q,x.st);
const SQGATE={natur:{hook:'Nach der Stunde: Im Gewächshaus verschwinden seit Tagen Mahlzeiten und Setzlinge, und Alt-Druide Hesper Moos bittet die Schüler, die Augen offen zu halten.'},sorrel:{hook:'Weil der Held die schwierige Zusatzaufgabe gelöst hat, behält Magistra Sorrel ihn nach der Stunde da und erzählt von der ewigen Flamme: einer seit 147 Jahren unlösbaren Prüfung, Rekord 19 Stunden 43 Minuten.'}};
function sqGate(q){if(!q.gate)return true;const g=SQS().gate||{};if(g[q.gate])return true;if(q.gate==='natur'&&S.study&&'natur' in S.study)return true;return false}
function sqUnlock(k,ch){const Z=SQS();Z.gate=Z.gate||{};if(Z.gate[k])return'';Z.gate[k]=S.day;const q=SQD.q.find(x=>x.gate===k&&sqMine(x));if(!q||sqQ(q.id))return'';ch&&ch.push(['Neue Nebengeschichte: '+q.n,1]);return` ${SQGATE[k].hook} (Aufhänger für die Nebengeschichte [${q.id}] „${q.n}“ – nur anbieten, der Held entscheidet, ob er ihn aufgreift.)`}
function sqAvail(q){const x=sqQ(q.id);if(x||!sqMine(q)||!sqGate(q))return false;if(H().level<(q.lv||1))return false;if((q.akt||0)>sqAct())return false;return sqStOk(q,q.st[0])}
function sqPick(q){if(!q.sec)return null;return pick(q.sec.v).id}
function sqNext(q,i){let n=i+1;while(n<q.st.length&&q.st[n].rom&&!S.mature)n++;return n}
function sqStart(id,ch){const q=SQ[id];if(!q)return null;const Z=SQS();if(Z.q[id])return Z.q[id];const x={ph:'aktiv',st:0,sec:sqPick(q),log:[],t:S.day,sc:[]};if(q.v)x.v=sqVarInit(q);if(q.frei)x.dn=[];Z.q[id]=x;Z.foc=id;Z.heat=5;if(id==='M05')geoKnowledgeSync();
 S.quests=S.quests||[];S.quests.push({id:'sq_'+id,title:q.n,goal:q.d,giver:'Nebengeschichte',notes:[],done:false});ch&&ch.push(['Nebengeschichte: '+q.n,1]);return x}
function sqQuestNote(id,t){const Q=(S.quests||[]).find(z=>z.id==='sq_'+id);if(Q){Q.notes=Q.notes||[];Q.notes.push(t);if(Q.notes.length>8)Q.notes.shift()}}
function sqWs(w){const Z=SQS();for(const[k,v]of Object.entries(w||{}))if(SQD.ws[k])Z.ws[k]=clamp((Z.ws[k]||0)+v,-3,3)}
function sqNpcSet(o){const Z=SQS();for(const[k,v]of Object.entries(o||{})){const id=SQD.npc[k]?k:Object.keys(SQD.npc).find(n=>SQD.npc[n][0]===k);if(!id)continue;Z.npc[id]=Z.npc[id]||{};if(SQNST[v])Z.npc[id].st=v}}
const SQFXN={init:'Initiative',ac:'Rüstung',hp:'LP',save:'Rettungswürfe',xpPct:'% Erfahrung',lootLuck:'Beuteglück',spellDmg:'Zauberschaden'};
function sqReward(r,ch,src){if(!r)return;const h=H();
 if(r.xp)gainXP(r.xp,ch);if(r.cu){h.cu+=r.cu;ch.push(["+"+fm(r.cu),1])}
 for(const[f,v]of Object.entries(r.rep||{})){addRep(f,v);ch.push([`Ruf ${f} ${v>0?'+':''}${v}`,v>0])}
 if(r.tal&&TALENTS[r.tal]){if(!discoverTalent(r.tal,src)){h.talents=h.talents||{};if(talRank(r.tal)<3){h.talents[r.tal]=talRank(r.tal)+1;ch.push([`${TALENTS[r.tal].n} Rang ${h.talents[r.tal]}`,1])}}else ch.push(['Talent entdeckt: '+TALENTS[r.tal].n,1])}
 if(r.sk&&SK[r.sk]&&!h.skills.includes(r.sk)){h.skills.push(r.sk);ch.push(['Geübt: '+r.sk,1])}
 if(r.prof&&PROF[r.prof]){h.profs=h.profs||{};if(!h.profs[r.prof]&&Object.keys(h.profs).length<MAXPROF){h.profs[r.prof]={lvl:1,xp:0};ch.push(['Beruf gelernt: '+r.prof,1])}else if(h.profs[r.prof])profXP(r.prof,30,ch)}
 if(r.util&&UTIL[r.util]){h.util=h.util||{};if(!h.util[r.util]){h.util[r.util]=1;ch.push(['Neu: '+UTIL[r.util][0],1])}}
 if(r.core&&!h.cores.includes(r.core)){h.cores.push(r.core);ch.push(['Neuer Zauberkern',1])}
 if(r.i&&IT[r.i[0]]){const[b,rar,t,fx,lore]=r.i;const it=makeItem(b,rar||1);it.title=t;if(fx)it.qfx=fx;if(lore)it.lore=lore;S.inv.items.push(it);autoPlace(it);ch.push(['Erhalten: „'+t+'“',1])}}
function sqFinish(id,key,ch){const q=SQ[id],x=sqQ(id);if(!q||!x||x.ph==='ende')return false;const e=q.en.find(z=>z.k===key);if(!e||(e.rom&&!S.mature))return false;
 x.ph='ende';x.end=key;x.td=S.day;if(e.v&&q.v){x.v=x.v||sqVarInit(q);Object.assign(x.v,e.v)}sqWs(e.w);sqNpcSet(e.npc);if(!x.rw){x.rw=1;sqReward(e.r&&e.r.xp?{...e.r,xp:Math.max(e.r.xp,Math.round(epTeil(EPW.neben)*e.r.xp/Math.max(...q.en.map(z=>z.r&&z.r.xp||0))))}:e.r,ch,q.n);try{rc11QuestOffer(id,key,ch)}catch(_){}}
 const Q=(S.quests||[]).find(z=>z.id==='sq_'+id);if(Q){Q.done=true;Q.goal=e.n+': '+e.f}
 ch.push([q.n+' – '+e.n,1]);S.memory.push(`Tag ${S.day}: Nebengeschichte „${q.n}“ endete: ${e.n}.`);const Z=SQS();if(Z.foc===id){Z.foc=null;Z.heat=0}return true}
function sqAbort(id,ch){const q=SQ[id],x=sqQ(id);if(!q||!x||x.ph!=='aktiv')return;x.ph='abgebrochen';x.td=S.day;if(q.x&&q.x.f){sqWs(q.x.w);sqNpcSet(q.x.npc)}const Q=(S.quests||[]).find(z=>z.id==='sq_'+id);if(Q){Q.done=true;Q.goal='Abgebrochen. '+(q.x&&q.x.f||'')}ch.push([q.n+': abgebrochen',0]);const Z=SQS();if(Z.foc===id){Z.foc=null;Z.heat=0}}
/* NPC-Autonomie: Nicht begonnene Geschichten schreiten mit dem Akt eigenständig fort (nie im Prolog) */
/* Vor der Korrektur liefen Geschichten zu früh ohne den Spieler weiter: Wessen Akt noch gar nicht begonnen hat, der steht wieder offen. */
function sqZurueck(){if(!S?.hero||inPrologue())return;const Z=SQS(),a=actNo();for(const [id,x] of Object.entries(Z.q))if(x?.ph==='autonom'&&(SQ[id]?.x?.a||0)>a)delete Z.q[id];for(const i of Object.keys(Z.ad||{}))if(+i>a)delete Z.ad[i]}
function sqAuto(ch){if(inPrologue())return;sqZurueck();if(typeof lampeRuf==='function')lampeRuf(ch);if(typeof vertragRufe==='function')vertragRufe(ch);const Z=SQS(),a=actNo();Z.ad=Z.ad||{};for(let i=1;i<=a;i++)if(!Z.ad[i])Z.ad[i]=S.day;for(const q of SQD.q){if(Z.q[q.id]||!q.x||!q.x.f||(q.x.a||9)>a||!sqGate(q))continue;if(q.host)(Z.hs=Z.hs||{})[q.id]??=S.day;/* a story added later still waits for older heroes */if(q.x.tage&&S.day<Math.max(Z.ad[q.x.a]||S.day,Z.hs?.[q.id]||0)+q.x.tage)continue;Z.q[q.id]={ph:'autonom',st:0,log:[],t:S.day,td:S.day};sqWs(q.x.w);sqNpcSet(q.x.npc);if(sqMine(q))ch&&ch.push(['Die Welt dreht sich weiter: '+q.n,0])}}
function sqApply(j,ch){const Z=SQS();Z.n=(Z.n||0)+1;if(Z.heat>0)Z.heat--;if(!Z.heat)Z.foc=null;
 let L=j.neben;if(L&&!Array.isArray(L))L=[L];
 for(const o of(L||[]).slice(0,3)){if(!o||typeof o!=='object')continue;const id=String(o.id||'').toUpperCase(),q=SQ[id];if(!q||!sqMine(q))continue;if(q.host){if(sqQ(id)?.ph==='aktiv'&&o.notiz){const y=sqQ(id);y.log.push(String(o.notiz).slice(0,100));if(y.log.length>6)y.log.shift()}continue}/* led by the game itself: the narrator neither starts nor moves it */
  let x=sqQ(id);if(!x){if((!sqAvail(q)&&!o.start)||!sqGate(q))continue;x=sqStart(id,ch)}if(x.ph!=='aktiv')continue;
  Z.foc=id;Z.heat=5;const cur=sqCurSt(id);if(cur&&U.sqScene===cur.id&&!x.sc.includes(cur.id))x.sc.push(cur.id);
  if(o.stufe){let ni=-1;if(o.stufe==='weiter')ni=sqNx(q,x);else ni=q.st.findIndex(t=>t.id===String(o.stufe));const okF=q.frei&&ni>0&&ni!==x.st&&!(x.dn||[]).includes((q.st[ni]||{}).id);if((okF||ni>x.st)&&ni<q.st.length){if(q.frei){x.dn=x.dn||[];if(!x.dn.includes(q.st[x.st].id))x.dn.push(q.st[x.st].id)}const nst=q.st[ni];gainXP(epTeil(EPW.etappe),ch);if((nst.a||0)<=sqAct()){x.st=ni;ch.push([q.n+': '+nst.n,1]);sqQuestNote(id,nst.n)}else{x.st=ni;ch.push([q.n+': ruht bis Akt '+nst.a,0])}}}
  if(o.notiz){x.log.push(String(o.notiz).slice(0,100));if(x.log.length>6)x.log.shift()}
  if(o.npc&&typeof o.npc==='object')sqNpcSet(o.npc);
  if(o.weiss&&typeof o.weiss==='object')for(const[k,v]of Object.entries(o.weiss)){const nid=SQD.npc[k]?k:null;if(!nid)continue;Z.npc[nid]=Z.npc[nid]||{};Z.npc[nid].k=[...(Z.npc[nid].k||[]),String(v).slice(0,80)].slice(-3)}
  if(o.zust&&typeof o.zust==='object'&&q.v){x.v=x.v||sqVarInit(q);for(const[k,val]of Object.entries(o.zust)){const d=q.v[k];if(!d)continue;const t=d[1];
   if(t==='n'){const n=Math.round(num(val));if(isFinite(n))x.v[k]=clamp((x.v[k]||0)+clamp(n,-2,2),-3,3)}
   else if(t==='list'){for(const a of(Array.isArray(val)?val:[val])){const m=(d[2]||[]).find(z=>pzNorm(z)===pzNorm(a));if(m&&!x.v[k].includes(m))x.v[k].push(m)}}
   else if(t==='text')x.v[k]=String(val).slice(0,60);
   else{const m=t.find(z=>pzNorm(z)===pzNorm(val));if(m)x.v[k]=m}}}
  if(o.vertrauen&&typeof o.vertrauen==='object')for(const[k,v]of Object.entries(o.vertrauen)){if(!SQD.npc[k])continue;Z.npc[k]=Z.npc[k]||{};Z.npc[k].tr=clamp((Z.npc[k].tr||0)+clamp(Math.round(num(v)),-2,2),-3,3)}
  if(o.besitz&&typeof o.besitz==='object'){Z.bes=Z.bes||{};for(const[k,v]of Object.entries(o.besitz))Z.bes[String(k).slice(0,40)]=String(v).slice(0,30);const ks=Object.keys(Z.bes);while(ks.length>10)delete Z.bes[ks.shift()]}
  if(o.geruecht){Z.rum.push(String(o.geruecht).slice(0,90));if(Z.rum.length>5)Z.rum.shift()}
  if(o.ende){if(o.ende==='abgebrochen')sqAbort(id,ch);else sqFinish(id,String(o.ende),ch)}}
 sqAuto(ch)}
/* Kompakter Prompt-Baustein */
function sqFact(id){const q=SQ[id],x=sqQ(id);if(!q||!x)return'';if(x.ph==='ende'){const e=q.en.find(z=>z.k===x.end);if(!e)return'';const a=sqAct();let t=e.f;for(let i=1;i<=a;i++)if(e.s&&e.s[i])t=e.s[i];return t}if(x.ph==='autonom'||x.ph==='abgebrochen')return q.x&&q.x.f||'';return''}
function sqPrompt(){if(!S||!S.hero)return'';const Z=SQS(),a=sqAct(),out=[];
 const ws=Object.entries(Z.ws).filter(([k,v])=>v&&SQD.ws[k]).map(([k,v])=>`${SQD.ws[k][0]} ${v<0?SQD.ws[k][1]:SQD.ws[k][2]} (${v>0?'+':''}${v})`);if(ws.length)out.push('Weltlage: '+ws.join('; '));
 const done=Object.entries(Z.q).filter(([id,x])=>x.ph!=='aktiv'&&SQ[id]&&sqMine(SQ[id])).sort((p,q)=>(q[1].td||0)-(p[1].td||0)).slice(0,6).map(([id])=>`[${id}] ${sqFact(id)}`).filter(t=>t.length>7);if(done.length)out.push('Feststehende Folgen (wahr, wirken weiter):\n'+done.join('\n'));
 const gone=Object.entries(Z.npc).filter(([k,v])=>v.st&&v.st!=='lebt'&&v.st!=='verletzt').map(([k,v])=>`${sqNpcN(k)} (${SQNST[v.st]})`);if(gone.length)out.push('Nicht verfügbar, NIE als anwesend schildern: '+gone.join(', '));
 if(Z.rum.length)out.push('Gerüchte (nicht bewiesen): '+Z.rum.join(' | '));
 let foc=Z.foc&&sqQ(Z.foc)&&sqQ(Z.foc).ph==='aktiv'?Z.foc:null;
 if(!foc){const c=Object.entries(Z.q).find(([id,x])=>x.ph==='aktiv'&&SQ[id]&&(SQ[id].loc||[]).includes(S.loc)&&sqStOk(SQ[id],sqCurSt(id)));if(c)foc=c[0]}
 U.sqScene=null;
 if(foc){const q=SQ[foc],x=sqQ(foc),st=sqCurSt(foc),ok=sqStOk(q,st);
  if(ok){const sv=q.sec&&x.sec?q.sec.v.find(v=>v.id===x.sec):null;const ens=q.en.filter(e=>!e.rom||S.mature).map(e=>e.k+'='+e.n).join(', ');
   let t=`AKTIVE NEBENGESCHICHTE [${foc}] „${q.n}“ – Stufe ${x.st+1}/${q.st.length} „${st.n}“${st.z?': '+st.z:''}${st.w?' (Wege: '+st.w+')':''}.
Wahrheit (nur DM, nicht vorwegnehmen): ${q.kern}
Regeln: ${q.regel}${sv?`\n${q.sec.t} (fest, nie ändern): ${sv.n} – ${sv.t} Hinweise: ${sv.h.join(' | ')}${sv.x?'; falsche Fährte: '+sv.x:''}`:''}${x.log.length?'\nBisher: '+x.log.join(' · '):''}
Mögliche Enden: ${ens}${S.mature?'':' (keine Romanze, Jugendmodus)'}${q.host?lampeDM():sqPlus(foc,q,x,st)}${!q.host&&sqNx(q,x)>=q.st.length?'\nLetzte Stufe: Wenn sie erzählt ist, beende die Geschichte mit dem passenden Ende.':''}`;
   const sc=(SQD.sc[st.id]||[])[0];if(sc&&!x.sc.includes(st.id)){t+=`\nSCHLÜSSELSZENE „${sc.t}“ (Autorenvorlage; Wortlaut möglichst übernehmen, an Perspektive, Anwesende und bisherige Entscheidungen anpassen, keine Gefühle des Spielers festlegen):\n${sc.x.slice(0,1400)}`;U.sqScene=st.id}
   out.push(t)}
  else out.push(`[${foc}] „${q.n}“ ruht bis ${st.a?'Akt '+st.a:'später'}.`)}
 const oth=Object.entries(Z.q).filter(([id,x])=>x.ph==='aktiv'&&id!==foc&&SQ[id]).slice(0,3).map(([id,x])=>{const st=sqCurSt(id);return`[${id}] ${SQ[id].n}: ${sqStOk(SQ[id],st)?'Stufe '+(x.st+1)+' „'+st.n+'“':'ruht bis Akt '+st.a}`});if(oth.length)out.push('Weitere laufende Nebengeschichten: '+oth.join('; '));
 let hook=null;if(!foc&&Z.n%3===0){const c=SQD.q.filter(q=>!q.host&&sqAvail(q)).sort((p,q)=>((q.loc||[]).includes(S.loc))-((p.loc||[]).includes(S.loc))||(p.akt||0)-(q.akt||0));hook=c[0]||null;if(hook)out.push(`Möglicher Aufhänger (nur wenn es natürlich passt, nie drängen): [${hook.id}] „${hook.n}“ – ${hook.trig}`)}
 if(!out.length)return'';
 if(foc||hook)out.push('Melde Nebengeschichten im JSON als "neben":{"id":"K01","start":true,"stufe":"weiter","notiz":"≤80 Zeichen, was geschah","ende":"<Ende-Schlüssel>|abgebrochen","npc":{"<npc-id>":"tot|verschwunden|abwesend|verletzt|lebt"},"weiss":{"<npc-id>":"Fakt, den nur diese Figur kennt"},"geruecht":"…"'+(foc&&SQ[foc].v?',"zust":{"<Zustand>":"<Wert>"}':'')+(foc&&SQ[foc].exp?',"vertrauen":{"kaspar":1},"besitz":{"<Gegenstand>":"held|<npc-id>"}':'')+'} – nur bei tatsächlichem Fortschritt; Stufen nur nacheinander'+(foc&&SQ[foc].frei?' (hier: Quellen-Stufen in beliebiger Reihenfolge per Stufen-ID)':'')+'. NPC-IDs: '+[...new Set([...(foc?SQ[foc].npc:[]),...(hook?hook.npc:[])])].join(', '));
 return'\nNEBENGESCHICHTEN (eigenständig; lösen keine Hauptstory-Geheimnisse auf, keine Andeutung des Drahtziehers)\n'+out.join('\n')}
function sqVarTxt(q,x){if(!q.v)return'';x.v=x.v||sqVarInit(q);return Object.entries(q.v).map(([k,d])=>{const v=x.v[k];return`${d[0]} [${k}]: ${d[1]==='n'?(v>0?'+':'')+v:Array.isArray(v)?(v.length?v.join(', '):'keine')+' von '+d[2].length:v||'–'}${Array.isArray(d[1])?' ('+d[1].join('|')+')':''}`}).join('; ')}
function sqExpTxt(){const Z=SQS();return['kaspar','vivian','pergament'].map(k=>{const n=Z.npc[k]||{},st=n.st&&n.st!=='lebt'?SQNST[n.st]:'';const gone=n.st&&!['lebt','verletzt'].includes(n.st);return`${sqNpcN(k)}${n.tr?` (Vertrauen ${n.tr>0?'+':''}${n.tr})`:''}${st?' – '+st:''}${gone?' → ein lokaler Fachkundiger liefert das nötige Wissen, nicht die Persönlichkeit':''}${n.k&&n.k.length?' – weiß: '+n.k.join('; '):''}`}).join(' · ')}
function sqPlus(id,q,x,st){const out=[];const o=H().origin;
 if(st.ov&&st.ov[o])out.push(`Route für diese Herkunft: ${st.ov[o]} (andere Herkünfte haben eigene Wege zum selben Ergebnis).`);
 if(q.v)out.push('Zustände (getrennt führen): '+sqVarTxt(q,x)+'. Zahlenwerte als Änderung melden (+1/−1).');
 if(q.frei){const dn=x.dn||[];const op=q.st.slice(1,-2).filter(t=>!dn.includes(t.id)&&t.id!==st.id).map(t=>t.id+' '+t.n);if(op.length)out.push('Offene Quellen (beliebige Reihenfolge, Lücken bleiben sichtbar): '+op.join(', '))}
 if(q.exp){out.push('Expedition: '+sqExpTxt());const b=Object.entries(SQS().bes||{});if(b.length)out.push('Besitz: '+b.map(([k,v])=>k+' → '+(v==='held'?H().name:sqNpcN(v))).join('; '))}
 const pl=pzStLine(id,st);if(pl)out.push(pl);
 return out.length?'\n'+out.join('\n'):''}
/* Angebote & Übersicht */
function sqOffers(){if(S.combat||!S.hero)return[];const c=SQD.q.filter(sqAvail).filter(q=>!q.host&&(q.loc||[]).includes(S.loc)).sort((a,b)=>(b.gate?1:0)-(a.gate?1:0)).slice(0,2);
 return c.map(q=>`<button class="opt" data-a="sqGo" data-v="${q.id}"><span><b>◆ ${esc(q.n)}</b><br><span class="small mute">${esc(q.trig)}</span></span></button>`)}
function sqCard(){if(!S.sq&&!SQD.q.some(sqMine))return'';/* inkl. gemeinsamer Abenteuer */const Z=SQS();const mine=Object.entries(Z.q).filter(([id])=>SQ[id]&&sqMine(SQ[id]));
 const ws=Object.entries(Z.ws).filter(([k,v])=>v&&SQD.ws[k]).map(([k,v])=>`<span class="chip ${v>0?'good':'bad'}">${SQD.ws[k][0]}: ${v<0?SQD.ws[k][1]:SQD.ws[k][2]}</span>`).join(' ');
 const rows=mine.map(([id,x])=>{const q=SQ[id];if(x.ph==='aktiv'){const st=sqCurSt(id);return`<p class="small" style="margin:0 0 6px"><b>◆ ${esc(q.n)}</b> · Stufe ${x.st+1}/${q.st.length}<br>${sqStOk(q,st)?esc(st.n)+(st.z?' – '+esc(st.z):''):'ruht bis Akt '+st.a}</p>`}
  const e=x.end&&q.en.find(z=>z.k===x.end);return`<p class="small" style="margin:0 0 6px;opacity:.75"><b>${esc(q.n)}</b> · ${x.ph==='ende'&&e?esc(e.n):x.ph==='autonom'?'ohne dich weitergegangen':'abgebrochen'}<br><span class="mute">${esc(sqFact(id))}</span></p>`}).join('');
 const avail=SQD.q.filter(sqAvail).length;
 return`<div class="card"><h3>Nebengeschichten</h3>${ws?`<p style="margin:0 0 8px">${ws}</p>`:''}${rows||'<p class="small mute">Noch keine begonnen.</p>'}${avail?`<p class="small mute" style="margin:6px 0 0">${avail} weitere Geschichte(n) warten in der Stadt.</p>`:''}</div>`}

/* ============ Zentrales Rätselsystem (Valcrest Puzzle Library V1.1) ============ */
const PZD=window.VPZ||{x:[],c:[],k:{},b:{},cat:[],q:{}};
const PZX={},PZBY={};for(const v of PZD.x){PZX[v.i]=v;const b=v.i.split('-')[0];(PZBY[b]=PZBY[b]||[]).push(v.i)}for(const c of PZD.c){PZX[c.i]=c;(PZBY[c.b]=PZBY[c.b]||[]).push(c.i)}
const PZDIFF={auto:'automatisch',leicht:'leicht',normal:'normal',schwer:'schwer'};
const pzDiffMode=()=>(S.settings||{}).pzDiff||'auto';
const PZSK=['Nachforschung','Nachforschung','Arkanes Wissen','Arkanes Wissen','Arkanes Wissen','Überleben','Geschichte','Wahrnehmung','Wahrnehmung','Natur','Arkanes Wissen','Nachforschung','Einblick','Wahrnehmung','Einblick'];
const PZIC=['⚖','⚙','ᚱ','⚗','✶','⌖','✎','☀','♪','❦','⚡','⌕','☍','⬚','⚭'];
const PZAS=['EVIDENCE_BOARD','GEAR_PANEL','RUNE_RING','BALANCE','TIMELINE','MAP_OVERLAY','EVIDENCE_BOARD','MIRROR_GRID','TONE_SEQUENCE','ENERGY_NETWORK','ENERGY_NETWORK','EVIDENCE_BOARD','EVIDENCE_BOARD','ROOM_GRID','TIMELINE'];
/* Runentest: Zeichen und Muster, dann Naturgesetze, zuletzt eine selbst gelegte Runenfolge. */
const TUTPZ=[['P017','P019','P024','P050','P021'],['P010','P009','P012','P015','P016','P057','P059','P062'],['P017','P020']];
function PZS(){if(!S.pz)S.pz={i:{},h:[],c:[],u:{},n:0,ok:0,um:0};return S.pz}
function pzNorm(s){s=String(s??'').toLowerCase().replace(/ä/g,'ae').replace(/ö/g,'oe').replace(/ü/g,'ue').replace(/ß/g,'ss').replace(/[–—]/g,'-');return s.replace(/[^a-z0-9,+|\- ]/g,' ').replace(/\s+/g,' ').trim().replace(/ ?([,+|]) ?/g,'$1')}
function pzKey(st){return a=>{if(a==null)return'';a=String(a);if(st.u==='subset')return a.split('+').map(pzNorm).sort().join('+');if(st.u==='text'||st.u==='coord')return pzNorm(a).replace(/ /g,'');return pzNorm(a)}}
/* Löser – spiegeln die Generatoren (Validierung zur Laufzeit) */
function pzSolve(f,p){
 if(f==='subset'){const w=p.w,n=w.length,lo=p.lo??p.z,hi=p.hi??p.z;let r=[];if(n>12)return[];for(let m=1;m<(1<<n);m++){let s=0;const k=[];for(let i=0;i<n;i++)if(m>>i&1){s+=w[i];k.push(p.n[i])}if(s>=lo&&s<=hi)r.push(k)}if(p.min&&r.length){const mm=Math.min(...r.map(x=>x.length));r=r.filter(x=>x.length===mm)}return r.map(x=>x.join('+'))}
 if(f==='lcm'){const g=(a,b)=>b?g(b,a%b):a;return[String(p.c.reduce((l,x)=>l*x/g(l,x),1))]}
 if(f==='shift')return[[...p.c].map(ch=>String.fromCharCode(((ch.charCodeAt(0)-65-p.k)%26+26)%26+65)).join('')];
 if(f==='acro')return[p.w.map(w=>w[0]).join('').toUpperCase()];
 if(f==='path'){let[x,y]=p.s;const D={N:[0,1],S:[0,-1],O:[1,0],W:[-1,0]};for(const[d,n]of p.m){x+=D[d][0]*n;y+=D[d][1]*n}return[x+','+y]}
 if(f==='tank'){let lv=p.s||0,t=0;while(lv<p.c){lv+=p.i-p.o;t++;if(t>99)return[]}return[String(t)]}
 if(f==='overlay'){const[a1,a2]=p.A,[b1,b2]=p.B,tg=p.T;const sx=(b2[0]-b1[0])/(a2[0]-a1[0]);const sy=a2[1]!==a1[1]?(b2[1]-b1[1])/(a2[1]-a1[1]):sx;const ox=b1[0]-sx*a1[0],oy=b1[1]-sy*a1[1];const x=(tg[0]-ox)/sx,y=(tg[1]-oy)/sy;if(Math.abs(x-Math.round(x))>1e-9||Math.abs(y-Math.round(y))>1e-9)return[];return[Math.round(x)+','+Math.round(y)]}
 return null}
function pzValidStage(s){try{if(!s||!s.t||!Array.isArray(s.a)||!s.a.length||!s.h||s.h.length<2)return false;const o=s.o||[];
 if(['choice','order','seq','subset','sort'].includes(s.u)&&(o.length<2||new Set(o.map(pzNorm)).size!==o.length))return false;
 if(s.u==='choice'&&!s.a.every(a=>o.some(x=>pzNorm(x)===pzNorm(a))))return false;
 if(s.u==='order'&&!s.a.every(a=>a.split('|').sort().join('|')===o.slice().sort().join('|')))return false;
 if(s.u==='subset'&&!s.a.every(a=>a.split('+').every(x=>o.includes(x))))return false;
 if(s.u==='seq'&&!s.a.every(a=>a.split('|').every(x=>o.includes(x))))return false;
 if(s.u==='sort'&&!s.a.every(a=>a.split('|').length===o.length&&a.split('|').every(x=>(s.cs||[]).includes(x))))return false;
 if(s.u==='number'&&!s.a.every(a=>/^-?\d+$/.test(a)))return false;
 if(s.u==='coord'&&!s.a.every(a=>/^-?\d+,-?\d+$/.test(a)))return false;
 if(s.u==='text'&&!s.a.every(a=>/^[A-ZÄÖÜ]+$/.test(a)))return false;
 if(s.f){const r=pzSolve(s.f,s.p);if(!r||!r.length)return false;const K=pzKey(s),A=new Set(s.a.map(K));if(new Set(r.map(K)).size!==A.size||!r.every(x=>A.has(K(x))))return false}
 return true}catch(e){return false}}
const pzStages=v=>v.st||[v];
function pzValid(v){return!!v&&pzStages(v).every(pzValidStage)}
const pzBase=v=>v.b||v.i.split('-')[0];
const pzCatOf=v=>{const b=pzBase(v);if(PZD.b[b])return PZD.b[b][1];if(v.m&&PZD.b[v.m[0]])return PZD.b[v.m[0]][1];return 0};
function pzTarget(tut){if(tut)return 1;const m=pzDiffMode();let t=inPrologue()?1:clamp(actNo()+(H().level>=12?1:0),1,4);if(m==='leicht')t=Math.max(1,t-1);if(m==='schwer')t=Math.min(5,t+1);if(m==='normal')t=2;return t}
/* Kontextabhängige Auswahl mit Wiederholungsvermeidung */
function pzPick(ctx){const Z=PZS();let bases=[...(ctx.mech||[])].filter(b=>PZBY[b]);
 if(ctx.kat!=null){const ci=typeof ctx.kat==='number'?ctx.kat:PZD.cat.findIndex(c=>pzNorm(c)===pzNorm(ctx.kat));if(ci>=0)bases.push(...Object.keys(PZD.b).filter(b=>PZD.b[b][1]===ci))}
 if(!bases.length){const q=(SQS().foc&&PZD.q[SQS().foc])||[];bases=q.length?q:Object.keys(PZD.b)}
 const tg=ctx.d||pzTarget(ctx.tut);
 let pool=[];for(const b of bases)for(const id of PZBY[b]||[])pool.push(PZX[id]);
 if(tg>=3&&!ctx.tut)for(const c of PZD.c)if(c.m.some(m=>bases.includes(m))&&!pool.includes(c))pool.push(c);
 const recentB=Z.h.slice(-12),recentC=Z.c.slice(-3);
 const tiers=[v=>!Z.u[v.i]&&!recentB.includes(pzBase(v))&&!recentC.includes(pzCatOf(v)),v=>!Z.u[v.i]&&!recentB.includes(pzBase(v)),v=>!Z.u[v.i],v=>true];
 for(const ok of tiers){const c=pool.filter(ok);if(!c.length)continue;const best=Math.min(...c.map(v=>Math.abs(v.d-tg)));const top=c.filter(v=>Math.abs(v.d-tg)===best);for(const v of shuffle(top))if(pzValid(v))return v}
 return null}
function shuffle(a){a=a.slice();for(let i=a.length-1;i>0;i--){const j=Math.floor(Math.random()*(i+1));[a[i],a[j]]=[a[j],a[i]]}return a}
/* Vom Erzähler parametrisierte Rätsel – nur für prüfbare Familien, sonst verworfen */
function pzFromPar(mech,p){try{if(!p||typeof p!=='object')return null;let st=null;
 if(mech==='P009'){const w=(p.w||[]).map(x=>Math.round(num(x))).filter(x=>x>0&&x<=30);const z=Math.round(num(p.z));if(w.length<3||w.length>6||new Set(w).size!==w.length||!(z>0))return null;const n=w.map(String);const a=pzSolve('subset',{w,n,z});if(!a.length||a.length>3)return null;st={t:`Die Waage öffnet bei genau ${z} Gewichtseinheiten. Verfügbare Einzelgewichte: ${n.join(', ')} (jedes höchstens einmal).`,u:'subset',o:n,a,s:a.join(' oder '),h:['Suche eine Auswahl, deren Summe genau das Ziel trifft.',`Beginne mit dem schwersten Gewicht unter ${z+1}.`],f:'subset',p:{w,n,z}}}
 if(mech==='P036'||mech==='P037'){const c=(p.c||[]).map(x=>Math.round(num(x))).filter(x=>x>=2&&x<=12);if(c.length<2||c.length>3)return null;const a=pzSolve('lcm',{c});if(+a[0]>120)return null;st={t:`Drei Zeichen kehren in festen Abständen wieder: alle ${c.join(', ')} Takte. Eben fielen alle zusammen. Nach wie vielen Takten erneut?`.replace('Drei',c.length===2?'Zwei':'Drei'),u:'number',a,s:a[0],h:['Gesucht ist das kleinste gemeinsame Vielfache.',`Prüfe Vielfache von ${Math.max(...c)}.`],f:'lcm',p:{c}}}
 if(mech==='P044'){const s=(p.s||[0,0]).map(x=>Math.round(num(x)));const m=(p.m||[]).map(z=>[String(z[0]).toUpperCase()[0],Math.round(num(z[1]))]).filter(z=>'NOSW'.includes(z[0])&&z[1]>=1&&z[1]<=6);if(m.length<2||m.length>6||s.length!==2)return null;const a=pzSolve('path',{s,m});const W={N:'Nord',O:'Ost',S:'Süd',W:'West'};st={t:`Start bei (${s[0]},${s[1]}). Die Zeichen weisen: ${m.map(([d,n])=>n+' nach '+W[d]).join(', ')}. (Ost erhöht x, Nord erhöht y.) Wo endet der Weg?`,u:'coord',a,s:a[0],h:['Zähle Ost/West und Nord/Süd getrennt.','Rechne Schritt für Schritt.'],f:'path',p:{s,m}}}
 if(mech==='P051'){const w=String(p.wort||'').toUpperCase().replace(/[^A-Z]/g,'');const k=Math.round(num(p.k));if(w.length<3||w.length>12||!(k>=1&&k<=5))return null;const c=[...w].map(ch=>String.fromCharCode((ch.charCodeAt(0)-65+k)%26+65)).join('');st={t:`Jeder Buchstabe wurde im Alphabet um ${k} Stelle${k>1?'n':''} vorwärts verschoben (nach Z folgt A). Entschlüssle: ${c}.`,u:'text',a:[w],s:w,h:['Schiebe jeden Buchstaben zurück.',`${c[0]} wird zu ${w[0]}.`],f:'shift',p:{c,k}}}
 if(mech==='P049'){const ws=(p.woerter||[]).map(String).filter(x=>/^[A-Za-zÄÖÜäöüß]{3,14}$/.test(x));if(ws.length<3||ws.length>10)return null;const a=pzSolve('acro',{w:ws}).map(x=>x.replace(/[^A-ZÄÖÜ]/g,''));st={t:`Die Inschrift: „Lies, was am Anfang steht.“ Darunter: ${ws.join(', ')}.`,u:'text',a,s:a[0],h:['Nimm von jedem Wort den ersten Buchstaben.',`Es beginnt mit ${a[0][0]}.`],f:'acro',p:{w:ws}}}
 return st&&pzValidStage(st)?{i:mech+'-E'+(PZS().n+1),b:mech,d:PZD.b[mech]?PZD.b[mech][2]:1,st:[st],dm:1}:null}catch(e){return null}}
function pzCompact(){const Z=PZS();const ids=Object.keys(Z.i);if(ids.length<=24)return;for(const id of ids.slice(0,ids.length-24)){const x=Z.i[id];if(x.st==='offen')continue;delete x.S;delete x.tr}}
function pzNew(ctx,ch){const Z=PZS();let v=null,kan=null;
 if(ctx.kan&&PZD.k[ctx.kan]){kan=PZD.k[ctx.kan];const old=Object.values(Z.i).find(x=>x.v===kan.i);if(old)return old;v=kan}
 if(!v&&ctx.par&&ctx.mech&&ctx.mech[0])v=pzFromPar(ctx.mech[0],ctx.par);
 if(!v)v=pzPick(ctx);if(!v||!pzValid(v))return null;
 Z.n++;const id='pz'+Z.n,stg=pzStages(v).map(s=>({t:s.t,u:s.u,o:s.o,a:s.a,s:s.s,h:s.h,cs:s.cs}));
 const cat=pzCatOf(v);const x={id,v:v.i,b:pzBase(v),cat,d:v.d||1,n:kan?kan.n:(PZD.b[pzBase(v)]||[v.n||'Kombinationsrätsel'])[0],kan:kan&&!kan.bk?1:0,...(kan?.bk?{bk:kan.bk,fa:kan.falsch}:{}),q:ctx.q||null,tut:ctx.tut?1:0,an:ctx.anlass?String(ctx.anlass).slice(0,140):'',intro:v.n&&!kan?v.n:'',S:stg,k:0,h:0,hf:0,el:[],tr:[],st:'offen',t:S.day,sol:stg.map(s=>s.s).join(' / '),x:kan&&kan.x||''};
 if(v.m)x.n='Kombination: '+v.m.map(m=>(PZD.b[m]||[m])[0]).join(' + ');
 Z.i[id]=x;Z.act=id;if(!kan){Z.u[v.i]=1}Z.h.push(x.b);if(v.m)Z.h.push(...v.m);Z.h=Z.h.slice(-30);Z.c.push(cat);Z.c=Z.c.slice(-10);pzCompact();
 ch&&ch.push(['Rätsel: '+x.n,1]);return x}
const pzOpenList=()=>Object.values(PZS().i).filter(x=>x.st==='offen');
const pzCur=()=>{const Z=PZS();const x=Z.act&&Z.i[Z.act];return x&&x.st==='offen'?x:pzOpenList().slice(-1)[0]||null};
/* Antwortprüfung: Widget-Antwort oder Freitext */
function pzParse(st,txt){const t=String(txt||'').trim();if(!t)return null;const o=st.o||[];
 const map=w=>{const n=pzNorm(w);if(!n)return null;return o.find(x=>pzNorm(x)===n)||o.find(x=>pzNorm(x).startsWith(n)&&n.length>=2)||null};
 const sp=r=>t.split(r).map(x=>x.trim()).filter(Boolean);let tok=sp(/\s*(?:,|;|\+|\||\bdann\b|\bund\b|\n)\s*/i);if(!tok.every(map))tok=sp(/\s*(?:,|;|→|->|\+|\||\bdann\b|\bund\b|\n)\s*/i);
 if(st.u==='choice'){const n=pzNorm(t);const ex=o.find(x=>pzNorm(x)===n);if(ex)return ex;const inc=o.filter(x=>n.includes(pzNorm(x)));if(inc.length===1)return inc[0];const pre=o.filter(x=>pzNorm(x).startsWith(n)&&n.length>=2);return pre.length===1?pre[0]:null}
 if(st.u==='order'||st.u==='seq'){const m=tok.map(map);return m.every(Boolean)?m.join('|'):null}
 if(st.u==='subset'){const m=tok.map(map);return m.every(Boolean)?m.join('+'):null}
 if(st.u==='sort'){const m=tok.map(w=>(st.cs||[]).find(c=>pzNorm(c).startsWith(pzNorm(w))));return m.every(Boolean)&&m.length===o.length?m.join('|'):null}
 if(st.u==='number'){const m=t.match(/-?\d+/);return m?m[0]:null}
 if(st.u==='coord'){const m=t.match(/-?\d+/g);return m&&m.length>=2?m[0]+','+m[1]:null}
 if(st.u==='text')return t.toUpperCase().replace(/[^A-ZÄÖÜ]/g,'')||null;return null}
function pzIsRight(st,ans){if(ans==null)return false;const K=pzKey(st);return st.a.map(K).includes(K(ans))}
function pzXP(x){const pen=Math.max(0,x.h-x.hf);if(x.h>=3&&x.hf<3)return 0;return Math.max(0,Math.round((8+6*x.d)*(1-.3*pen)))}
function pzSolved(x,how,ch){const Z=PZS(),h=H();x.st=how;x.td=S.day;Z.act=null;
 if(how==='geloest'){Z.ok=(Z.ok||0)+1;const xp=pzXP(x);if(xp)gainXP(xp,ch);ch.push(['Rätsel gelöst: '+x.n,1]);
  if(Z.ok>=5)discoverTalent('raetselgeist','fünf Rätsel gelöst');if(talRank('raetselgeist')>=1){h.talents=h.talents||{};const want=Z.ok>=30?3:Z.ok>=15?2:1;if(talRank('raetselgeist')<want){h.talents.raetselgeist=want;ch.push(['Rätselgeist Rang '+want,1])}}}
 else{Z.um=(Z.um||0)+1;ch.push(['Rätsel umgangen: '+x.n,0])}
 if(x.q){const id=x.q.split('.')[0],qx=sqQ(id);if(qx){qx.pz=qx.pz||{};qx.pz[x.q]=how;if(x.x){qx.log.push((how==='geloest'?'Gelöst: ':'Per Umweg: ')+x.x.slice(0,90));if(qx.log.length>6)qx.log.shift()}sqQuestNote(id,(how==='geloest'?'Rätsel gelöst: ':'Rätsel umgangen: ')+x.n)}}
 if(x.bk&&how==='geloest')libRaetselGeloest(x);
 if(x.x)S.memory.push(`Tag ${S.day}: ${x.n} – ${x.x}`)}
function pzResultText(x,how){if(x.bk)return`[Vom Spiel bestätigt] Der Held hat das Rätsel der Buchbeilage „${x.n}“ gelöst (Lösung: ${x.sol}). Was er dadurch findet, steht in der Beilage selbst; erfinde keinen Fund, keine Belohnung und keinen Zutritt zu verschlossenen Orten.`;const st=x.S||[];const tut=x.tut?' Wenn die Prüfungsstufe damit geschafft ist, setze "tutorial":"weiter" (bei der letzten Stufe "bestanden").':'';const q=x.q?` Gehört zur Nebengeschichte ${x.q.split('.')[0]}, Stufe ${x.q}: Wenn die Stufe damit erzählt ist, melde "neben":{"id":"${x.q.split('.')[0]}","stufe":"weiter"}.`:'';
 if(how==='geloest')return`[Vom Spiel bestätigt] Der Held hat das Rätsel „${x.n}“ selbst gelöst (Lösung: ${x.sol}; ${x.h?x.h+' Hinweis(e) genutzt':'ohne Hinweis'}).${x.x?' Kanonische Erkenntnis: '+x.x:''} Erzähle, wie sich die Lösung in der Szene auswirkt (Mechanik bewegt sich, Inschrift ergibt Sinn, Figuren reagieren), und biete Optionen.${tut}${q}`;
 return`[Vom Spiel bestätigt] Der Held hat das Rätsel „${x.n}“ nicht gelöst, sondern einen Umweg genommen (Fachkundige, Ersatzaufgabe oder mühsamer Weg). Erzähle den Umweg mit einer kleinen Folge (Zeit, Aufwand, Teilergebnis), aber ohne Blockade: Die Geschichte geht weiter.${x.x?' Die kanonische Erkenntnis wird trotzdem erlangt, nur umständlicher: '+x.x:''}${tut}${q}`}
function pzFree(a){const x=pzCur();if(!x||!x.S)return a;const st=x.S[x.k];const ans=pzParse(st,a.text);if(!pzIsRight(st,ans))return a;const ch=[];x.tr.push(String(a.text).slice(0,40));
 if(x.k<x.S.length-1){x.k++;ch.push(['Teil '+x.k+' gelöst: '+x.n,1]);return{...a,_pzch:ch,text:a.text+` [Vom Spiel bestätigt: Teil ${x.k} von ${x.S.length} des Rätsels „${x.n}“ ist richtig gelöst. Verrate den nächsten Teil nicht; das Spiel stellt ihn.]`}}
 pzSolved(x,'geloest',ch);return{...a,_pzch:ch,text:a.text+' '+pzResultText(x,'geloest')}}
/* DM-Feld "raetsel" */
function pzApply(j,ch){const r=j.raetsel;if(!r||typeof r!=='object'||S.combat)return;const ctx={anlass:r.anlass};const P=PRO();
 if(r.tut&&P.phase==='tutorial'&&H().origin==='novize'){const cur=pzOpenList().find(x=>x.tut);if(cur){setTimeout(()=>pzOpen(cur.id),400);return}ctx.tut=1;ctx.mech=TUTPZ[Math.min(P.step||0,2)];ctx.d=(P.step||0)>=2?3:1}
 else if(r.quest){const sid=String(r.quest);const qid=sid.split('.')[0],q=SQ[qid],xq=sqQ(qid);const st=q&&q.st.find(t=>t.id===sid);if(st&&xq&&xq.ph==='aktiv'){const ex=pzOpenList().find(x=>x.q===sid)||Object.values(PZS().i).find(x=>x.q===sid&&x.kan);if(ex){if(ex.st==='offen')setTimeout(()=>pzOpen(ex.id),400);return}ctx.q=sid;ctx.kan=st.kan;ctx.mech=st.pz||PZD.q[qid]}}
 if(!ctx.q&&!ctx.tut){if(r.mech)ctx.mech=[].concat(r.mech).map(x=>String(x).toUpperCase()).slice(0,4);if(r.kat)ctx.kat=r.kat;if(r.par)ctx.par=r.par;const f=SQS().foc;if(f&&!r.quest&&sqQ(f)&&sqQ(f).ph==='aktiv'&&!ctx.mech&&!ctx.kat)ctx.mech=(sqCurSt(f)||{}).pz||PZD.q[f]}
 const x=pzNew(ctx,ch);if(x){save();setTimeout(()=>pzOpen(x.id),400)}}
function pzStLine(qid,st){if(!st)return'';const xq=sqQ(qid)||{};const done=xq.pz&&xq.pz[st.id];
 if(done)return`Rätsel dieser Stufe: ${done==='geloest'?'gelöst':'per Umweg erledigt'} – nicht erneut stellen.`;
 if(st.kan&&PZD.k[st.kan])return`Rätsel dieser Stufe (kanonisch, fester Wortlaut und Beweis): „${PZD.k[st.kan].n}“. Sobald der Held davorsteht, setze "raetsel":{"quest":"${st.id}","anlass":"…"}; das Spiel stellt es. Nenne weder Lösung noch Ergebnis vorher.`;
 if(st.pz&&st.pz.length)return`Rätsel dieser Stufe (Mechanik ${st.pz.join('/')}): bei Bedarf "raetsel":{"quest":"${st.id}"} – das Spiel wählt eine geprüfte Variante.`;
 const m=PZD.q[qid];return m?`Optionale Rätselmechaniken: ${m.map(b=>b+' '+PZD.b[b][0]).join(', ')} – anfordern mit "raetsel":{"mech":"${m[0]}"}.`:''}
function pzPrompt(){if(!S||!S.hero||S.combat)return'';const x=pzCur();const out=[];
 if(x&&x.S){const st=x.S[x.k];out.push(`OFFENES RÄTSEL „${x.n}“ (${PZD.cat[x.cat]||''}${x.S.length>1?', Teil '+(x.k+1)+'/'+x.S.length:''}): ${st.t}\nDer Spieler löst es im Rätselfenster oder schreibt dir die Antwort; das Spiel prüft sie. Verrate weder Lösung noch Zwischenschritt, gib keine eigenen Hinweise – beschreibe Umgebung und Reaktionen. Ohne Bestätigung durch das Spiel gilt das Rätsel als ungelöst.`)}
 out.push('Rätsel: Erfinde keine Rätsel mit eigener Lösung. Fordere geprüfte an: "raetsel":{"kat":"<'+PZD.cat.slice(0,15).join('|')+'>"} oder {"mech":"P0xx"}, optional "anlass":"ein Satz". Eigene Werte nur als {"mech":"P009","par":{"w":[3,5,8],"z":13}}, P036 {"c":[3,4]}, P044 {"s":[0,0],"m":[["N",2],["O",1]]}, P051 {"wort":"TOR","k":2}, P049 {"woerter":["…"]} – das Spiel prüft sie.');
 return'\nRÄTSEL\n'+out.join('\n')}
function pzOffers(){if(S.combat||!S.hero)return[];return pzOpenList().slice(-2).map(x=>`<button class="opt" data-a="pzOpen" data-v="${x.id}" style="border-color:var(--gold)"><span><b>${PZIC[x.cat]||'✦'} Offenes Rätsel: ${esc(x.n)}</b><br><span class="small mute">${x.bk?'Aus einer Buchbeilage. Öffnen, lösen oder Hinweise holen.':'Öffnen, lösen, Hinweise holen oder einen Umweg nehmen.'}</span></span></button>`)}
function pzCard(){const Z=S.pz;if(!Z||!Object.keys(Z.i).length)return'';const L=Object.values(Z.i).slice(-6).reverse();
 return`<div class="card"><h3>Rätselbuch</h3><p class="small mute" style="margin:0 0 6px">${Z.ok||0} gelöst · ${Z.um||0} umgangen · ${pzOpenList().length} offen</p>${L.map(x=>`<p class="small" style="margin:0 0 6px;${x.st==='offen'?'':'opacity:.75'}">${PZIC[x.cat]||'✦'} <b>${esc(x.n)}</b>${x.kan?' · kanonisch':''} · ${x.st==='offen'?`<button class="sm" data-a="pzOpen" data-v="${x.id}">öffnen</button>`:x.st==='geloest'?'gelöst':'umgangen'}${x.st!=='offen'&&x.sol?`<br><span class="mute">Lösung: ${esc(x.sol)}</span>`:''}</p>`).join('')}</div>`}
/* Wiederverwendbare Oberfläche */
function pzOpen(id){const x=PZS().i[id];if(!x||x.st!=='offen'||!x.S)return;PZS().act=id;U.pz={id,sel:[],msg:'',ok:0,help:0,txt:!!(S.settings||{}).pzText};panOpen(pzModal(),'pzT');$('#modal').classList.add('pz')}
function pzRe(){const b=$('#mbox');if(!b||!U.pz)return;const y=(b.querySelector('.tut-body')||{}).scrollTop||0;b.innerHTML=pzModal();const bd=b.querySelector('.tut-body');if(bd)bd.scrollTop=y;const f=b.querySelector('[data-focus]');f&&f.focus({preventScroll:true})}
function pzWidget(st,u){const o=st.o||[],sel=u.sel;if(u.txt)return`<div class="pz-in"><input id="pzIn" aria-label="Antwort als Text" placeholder="${st.u==='order'||st.u==='seq'?'z. B. erstes, zweites, drittes':st.u==='subset'?'z. B. A und C':st.u==='coord'?'z. B. 3,4':st.u==='sort'?'Kategorie je Aussage, mit Komma':'Deine Antwort'}" autocomplete="off" data-focus></div>${o.length?`<p class="small mute" style="margin:-6px 0 10px">Möglich: ${o.map(esc).join(' · ')}${st.cs?' — Kategorien: '+st.cs.join(', '):''}</p>`:''}`;
 if(st.u==='choice')return`<div class="pz-w col" role="radiogroup" aria-label="Antwortmöglichkeiten">${o.map((t,i)=>`<button class="pz-o${(U.pz.el||[]).includes(i)?' x':''}" role="radio" aria-pressed="${sel[0]===i}" aria-checked="${sel[0]===i}" data-a="pzSel" data-v="${i}">${esc(t)}</button>`).join('')}</div>`;
 if(st.u==='subset')return`<div class="pz-w" aria-label="Mehrfachauswahl">${o.map((t,i)=>`<button class="pz-o" aria-pressed="${sel.includes(i)}" data-a="pzSel" data-v="${i}">${esc(t)}</button>`).join('')}</div>`;
 if(st.u==='order'||st.u==='seq')return`<div class="pz-seq" aria-live="polite" aria-label="Deine Reihenfolge">${sel.length?sel.map((i,k)=>`<span>${k+1}. ${esc(o[i])}</span>`).join(' <i>›</i> '):'<i>Tippe die Teile in der gewünschten Reihenfolge an.</i>'}</div><div class="pz-w">${o.map((t,i)=>`<button class="pz-o" ${st.u==='order'&&sel.includes(i)?'disabled aria-disabled="true"':''} data-a="pzSel" data-v="${i}">${esc(t)}</button>`).join('')}</div><div class="pz-w"><button class="sm" data-a="pzUndo">Letztes entfernen</button><button class="sm" data-a="pzClear">Neu beginnen</button></div>`;
 if(st.u==='sort')return`<div class="pz-w col">${o.map((t,i)=>`<button class="pz-o" data-a="pzSel" data-v="${i}" aria-label="${esc(t)} – Kategorie ${sel[i]!=null?st.cs[sel[i]]:'noch keine'}"><b>${sel[i]!=null?esc(st.cs[sel[i]]):'?'}</b> · ${esc(t)}</button>`).join('')}</div><p class="small mute" style="margin:-4px 0 10px">Tippen wechselt die Kategorie: ${st.cs.join(' → ')}.</p>`;
 if(st.u==='number')return`<div class="pz-in"><input id="pzIn" class="n" type="number" inputmode="numeric" aria-label="Zahl" data-focus></div>`;
 if(st.u==='coord')return`<div class="pz-in"><label class="small">x <input id="pzX" class="n" type="number" inputmode="numeric" aria-label="x-Koordinate" data-focus></label><label class="small">y <input id="pzY" class="n" type="number" inputmode="numeric" aria-label="y-Koordinate"></label></div>`;
 return`<div class="pz-in"><input id="pzIn" aria-label="Wort" autocapitalize="characters" autocomplete="off" data-focus></div>`}
function pzModal(){const u=U.pz,x=PZS().i[u.id];if(!x)return'';const st=x.S[x.k],h=x.h,cat=PZD.cat[x.cat]||'',ban=imgUrl('pz_'+(PZAS[x.cat]||'').toLowerCase());
 const hints=[];if(h>=1)hints.push('<b>Regel:</b> '+esc(st.h[0]));if(h>=2)hints.push('<b>Schritt:</b> '+esc(st.h[1]));if(h>=3)hints.push('<b>Lösung:</b> '+esc(st.s));
 const sk=PZSK[x.cat]||'Nachforschung',dc=10+2*x.d-(talRank('raetselgeist')>=3?5:0);
 return`<div class="tut-top"><span class="tut-ico" aria-hidden="true" style="display:grid;place-items:center;font-size:1.6rem;color:#e8c46a">${PZIC[x.cat]||'✦'}</span><span class="tut-prog">Rätsel · Stufe ${x.d}${x.bk?' · Beilage':x.kan?' · kanonisch':''}</span><button class="tut-x" data-a="pzLater" aria-label="Schließen, später weiter"><img src="assets/ui_v2/close.webp" alt=""></button></div>
 <div class="tut-body">${ban?`<img class="pz-ban" src="${ban}" alt="">`:''}<h2 class="tut-h" id="tutH">${esc(x.n)}</h2><div class="tut-tr vc-modular-divider" aria-hidden="true"></div><p class="pz-meta">${esc(cat)}${x.an?' · '+esc(x.an):''}</p>${x.S.length>1?`<div class="pz-st" aria-label="Teil ${x.k+1} von ${x.S.length}">${x.S.map((_,i)=>`<span class="${i<=x.k?'on':''}"></span>`).join('')}</div>`:''}${x.intro&&x.k===0?`<p class="pz-meta">${esc(x.intro)}</p>`:''}<p class="pz-task" id="pzT">${esc(st.t)}</p>
 ${pzWidget(st,u)}${hints.map(t=>`<div class="pz-h">${t}</div>`).join('')}<p class="pz-msg ${u.ok?'ok':'bad'}" role="status" aria-live="polite">${esc(u.msg||'')}</p>
 ${u.help?`<div class="pz-help"><button class="sm" data-a="pzAlt" data-v="npc" ${x.nh===x.k?'disabled':''}>Fachkundige fragen (kostet Zeit)</button><button class="sm" data-a="pzAlt" data-v="probe" ${x.pr===x.k?'disabled':''}>Probe: ${sk} (SG ${dc})</button>${x.bk?'':'<button class="sm" data-a="pzAlt" data-v="umweg">Umweg nehmen</button>'}</div>`:''}
 <p class="small mute" style="margin:0 0 6px">${x.tr.length?x.tr.length+' Versuch(e) · ':''}${h}/3 Hinweise${x.hf?' ('+x.hf+' frei)':''} · <button class="sm" data-a="pzTxt">${u.txt?'Bedienfeld':'Als Text antworten'}</button></p></div>
 <div class="tut-act"><button class="tut-b gold" data-a="pzCheck">Prüfen</button><button class="tut-b dark" data-a="pzHint" ${h>=3?'disabled':''}>Hinweis</button><button class="tut-b dark" data-a="pzHelp" aria-expanded="${!!u.help}">Hilfe</button></div>`}
function pzAnswer(st,u){if(u.txt){const v=($('#pzIn')||{}).value||'';return pzParse(st,v)}const o=st.o||[];
 if(st.u==='choice')return u.sel.length?o[u.sel[0]]:null;if(st.u==='subset')return u.sel.length?u.sel.map(i=>o[i]).join('+'):null;
 if(st.u==='order'||st.u==='seq')return u.sel.length?u.sel.map(i=>o[i]).join('|'):null;
 if(st.u==='sort')return o.every((_,i)=>u.sel[i]!=null)?o.map((_,i)=>st.cs[u.sel[i]]).join('|'):null;
 if(st.u==='coord'){const a=($('#pzX')||{}).value,b=($('#pzY')||{}).value;return a!==''&&b!==''&&a!=null&&b!=null?Math.round(+a)+','+Math.round(+b):null}
 const v=(($('#pzIn')||{}).value||'').trim();return v?(st.u==='number'?String(Math.round(+v)):v.toUpperCase().replace(/[^A-ZÄÖÜ]/g,'')):null}
function pzFinish(x,how){const ch=[];
 if(x.bk){if(how!=='geloest')return;pzSolved(x,how,ch);S.log.push({who:'sys',text:'Die Beilage „'+x.n+'“ gibt ihr Geheimnis preis.',chips:ch});const q=U.book;closeModal();U.pz=null;save();if(U.view==='book'&&q?.id===x.bk)void libOpen(x.bk,'loesung');else render();return}
 pzSolved(x,how,ch);closeModal();U.pz=null;save();render();dm({kind:'pz',say:how==='geloest'?`Ich löse das Rätsel „${x.n}“.`:`Ich suche einen anderen Weg an „${x.n}“ vorbei.`,text:pzResultText(x,how),_pzch:ch})}
function pzAct(a,v){const u=U.pz;if(!u)return;const x=PZS().i[u.id];if(!x||x.st!=='offen'){closeModal();return}const st=x.S[x.k];u.msg='';u.ok=0;
 if(a==='pzSel'){const i=+v;if(st.u==='choice')u.sel=[i];else if(st.u==='subset')u.sel=u.sel.includes(i)?u.sel.filter(z=>z!==i):[...u.sel,i];else if(st.u==='order'){if(!u.sel.includes(i))u.sel.push(i)}else if(st.u==='seq'){if(u.sel.length<12)u.sel.push(i)}else if(st.u==='sort'){u.sel[i]=u.sel[i]==null?0:(u.sel[i]+1)%st.cs.length}}
 else if(a==='pzUndo')u.sel.pop();else if(a==='pzClear')u.sel=[];
 else if(a==='pzTxt')u.txt=!u.txt;
 else if(a==='pzHelp')u.help=!u.help;
 else if(a==='pzLater'){closeModal();U.pz=null;render();return}
 else if(a==='pzHint'){if(x.h<3){x.h++;const free=(talRank('raetselgeist')>=1||pzDiffMode()==='leicht')&&x.h===1&&!x.hfirst;if(free){x.hf++;x.hfirst=1}u.msg=x.h===3?'Die Lösung steht oben. Übernimm sie, um weiterzukommen.':free?'Ein freier Hinweis.':'Hinweis genutzt – das mindert die Erfahrung ein wenig.'}save()}
 else if(a==='pzAlt'){if(v==='npc'&&x.nh!==x.k){x.nh=x.k;advMin(30);if(x.h<2){x.h++;x.hf++}u.ok=1;u.msg='Eine fachkundige Person erklärt dir die Regel geduldig (eine halbe Stunde vergeht).';save()}
  else if(v==='probe'&&x.pr!==x.k){x.pr=x.k;const sk=PZSK[x.cat]||'Nachforschung',dc=10+2*x.d-(talRank('raetselgeist')>=3?5:0);const r=check(sk,null,dc);S.log.push({who:'roll',text:'Rätselprobe '+sk+': '+r.txt,ok:r.ok});if(r.ok){if(x.h<2){x.h++;x.hf++}if(st.u==='choice'){const wrong=(st.o||[]).map((t,i)=>i).filter(i=>!pzIsRight(st,st.o[i])&&!(u.el||[]).includes(i));if(wrong.length>1){u.el=[...(u.el||[]),wrong[Math.floor(Math.random()*wrong.length)]]}}u.ok=1;u.msg='Probe gelungen ('+r.txt+'): ein Hinweis ohne Abzug'+(st.u==='choice'?', eine falsche Möglichkeit fällt weg.':'.')}else u.msg='Probe misslungen ('+r.txt+'). Kein Schaden – versuch es anders.';save()}
  else if(v==='umweg'){pzFinish(x,'umgangen');return}}
 else if(a==='pzCheck'){const ans=pzAnswer(st,u);if(ans==null){u.msg='Wähle oder schreibe zuerst eine Antwort.';pzRe();return}
  x.tr.push(String(ans).slice(0,40));if(x.tr.length>12)x.tr.shift();
  if(pzIsRight(st,ans)){if(x.k<x.S.length-1){x.k++;u.sel=[];u.el=[];u.ok=1;u.msg='Richtig! Weiter mit Teil '+(x.k+1)+'.';sfx&&sfx('level');save();pzRe();return}pzFinish(x,'geloest');return}
  const n=x.tr.length;u.msg=x.fa&&n<2?x.fa:x.bk&&n>=4?'Nicht ganz. Unter „Hilfe“ findest du Fachkundige und eine Probe, und der dritte Hinweis nennt die Lösung.':n>=4?'Nicht ganz. Unter „Hilfe“ findest du Fachkundige, eine Probe oder einen Umweg – die Geschichte geht so oder so weiter.':n>=2&&x.h<1?'Nicht ganz. Ein Hinweis könnte helfen.':'Nicht ganz – prüfe die Bedingungen noch einmal.';if(n>=4)u.help=1;save()}
 pzRe()}

/* ============ Prolog: Alltag → Tutorialquest → Haupthandlung ============ */
const PRO=()=>S.prolog||(S.prolog={phase:'main'});
const inPrologue=()=>PRO().phase!=='main';
const TUTQ={
 novize:{n:'Der Runentest',loc:'arkanum',kurz:'Die Prüfung der Runenkammer: drei Säle voller Rätsel. Wer besteht, wird vollwertiger Schüler der Runenkunde.',st:['Die Kammer der Zeichen: ein Runenrätsel aus Mustern, Reihenfolgen und Logik','Der Saal der Kräfte: ein Rätsel nach echten Naturgesetzen (Hebel, Licht, Wasser, Magnetismus, Wärme)','Das Siegel des Prüfers: eine eigene Runenfolge legen und ihre Wirkung begründen'],
  how:'Jede Stufe hat ein ECHTES, geprüftes Rätsel aus der Rätselbibliothek. Beschreibe die Kammer; sobald der Held bereit ist, fordere es im JSON mit "raetsel":{"tut":true,"anlass":"ein Satz"} an. Das Spiel stellt das Rätsel, gibt gestufte Hinweise und meldet dir das Ergebnis. Verrate nie Lösung oder Zwischenschritt. Nach der Ergebnismeldung setze "tutorial":"weiter" (letzte Stufe: "bestanden"). Ein Umweg (Ersatzaufgabe des Prüfers) zählt ebenfalls als bestanden, nur ohne Glanz. Fehlversuche kosten Zeit oder Würde, nie das Leben.'},
 knappe:{n:'Das Knappenturnier',loc:'kronhuegel',kurz:'Das Turnier der Knappen auf dem Kronhügel: drei Disziplinen vor Publikum, Rittern und Ausbildern.',st:['Ringen und Hindernisbahn (Athletik, Akrobatik)','Lanzengang zu Pferd gegen einen anderen Knappen (Tierkunde, Athletik; Haltung und Ehre zählen)','Finale im Schwertkampf gegen den stärksten Knappen: starte einen Kampf mit "combat" (ein Gegner, tier "normal", stumpfe Klingen, endet mit Aufgabe)'],
  how:'Jede Disziplin ist eine eigene Szene mit Publikum, Rivalen und Ausbildern. Fairness und Ehre zählen; Tricks sind möglich, haben aber Folgen. Eine verlorene Disziplin beendet das Turnier nicht, nur das Finale entscheidet.'},
 gosse:{n:'Der Dächerlauf',loc:'gosse',kurz:'Die Mutprobe der Kupferratten: ein Parkourlauf über die Dächer, ein Diebstahl und ein geknacktes Schloss.',st:['Parkourlauf über die Dächer von Gosse und Hafen (Akrobatik, Athletik; Stürze verletzen, töten aber nicht)','Ein Taschendiebstahl auf dem Markt im Steinbezirk (Fingerfertigkeit, Heimlichkeit, Täuschung)','Ein Schloss knacken: ein Lagerhaus am Hafen, ein bestimmter Gegenstand als Beweis (Fingerfertigkeit; ein Dietrich hilft)'],
  how:'Die Bande schaut zu und wettet. Misslingt eine Probe, wird es brenzlig (Verfolgung, Wache, Umweg), aber die Mutprobe geht weiter. Nur bei völligem Scheitern muss sie an einem anderen Tag wiederholt werden.'}};
const tutQ=()=>TUTQ[H().origin]||TUTQ.novize;
function prologPrompt(){const P=PRO(),q=tutQ();
 if(P.phase==='alltag')return`VOR DER HAUPTHANDLUNG – ALLTAG (Sandbox): Die Haupthandlung hat noch NICHT begonnen. Erzähle Alltag, Ausbildung, Freundschaften, Rivalität, kleine Aufträge und Zufallsbegegnungen, die in sich abgeschlossen sind. KEINE Verschwörungen, keine fremdgesteuerten Menschen, keine Graumäntel, keine Drahtzieher, keine Spuren eines großen Geheimnisses, keine Verfolger. Setze kein "wendepunkt" und keinen "hinweis". Der Held lernt die Stadt und seine Welt kennen; Folgen bleiben klein und persönlich. Bevorstehend ist die Prüfung „${q.n}“ (${q.kurz}). Sie darf als normaler Teil des Lebens vorkommen (Aushang, Gerede, Übung), aber dränge nie: Der Spieler startet sie selbst, wenn er bereit ist.`;
 return`TUTORIALQUEST „${q.n}“ – Stufe ${P.step+1}/${q.st.length}: ${q.st[P.step]}.
Ablauf: ${q.st.map((x,i)=>(i+1)+'. '+x).join(' ')}
Regie: ${q.how}
Die Haupthandlung hat noch nicht begonnen: keine Verschwörung, keine Graumäntel, keine Drahtzieher. Ist die aktuelle Stufe geschafft, setze "tutorial":"weiter" (bei der letzten Stufe stattdessen "tutorial":"bestanden"). Scheitert der Held endgültig, setze "tutorial":"abgebrochen".`}
function tutModal(){const q=tutQ();return`<div class="tut-top">${tutImg('tut_stern','tut-ico','')}<span class="tut-prog">Tutorialquest</span><button class="tut-x" data-a="close" aria-label="Schließen"><img src="assets/ui_v2/close.webp" alt=""></button></div>
 <div class="tut-body"><h2 class="tut-h" id="tutH">${q.n}</h2><div class="tut-tr vc-modular-divider" aria-hidden="true"></div><p class="tut-p" id="tutD">${q.kurz}</p><h3 class="rc-sub">Drei Stufen</h3><ul class="rc-list">${q.st.map(x=>`<li>${esc(x.replace(/: starte einen Kampf.*$/,''))}</li>`).join('')}</ul><p class="tut-p tut-more">Bis dahin kannst du den Alltag so lange erleben, wie du möchtest. Mit bestandener Prüfung beginnt die Haupthandlung.</p></div>
 <div class="tut-act"><button class="tut-b gold" data-a="tutGo">Bereit</button><button class="tut-b dark" data-a="close">Noch nicht</button></div>`}
function prologOffers(){const P=PRO();if(S.combat||!S.hero)return[];const q=tutQ();
 if(P.phase==='alltag'&&(P.retry||0)<=S.day)return[`<button class="opt" data-a="tutQ" style="border-color:var(--gold)"><span><b>★ Tutorialquest: ${q.n}</b><br><span class="small mute">Startet erst, wenn du bereit bist. Danach beginnt die Haupthandlung.</span></span></button>`];
 if(P.phase==='tutorial')return[`<div class="opt" style="border-color:var(--gold);cursor:default"><span><b>★ ${q.n}</b><br><span class="small mute">Stufe ${P.step+1} von ${q.st.length}: ${esc(q.st[P.step].split(' (')[0].split(':')[0])}</span></span></div>`];return[]}
function prologApply(j,ch){const P=PRO();if(P.phase!=='tutorial'||!j.tutorial)return;const q=tutQ(),v=String(j.tutorial);const Q=S.quests.find(x=>x.id==='tutq');
 if(v==='weiter'&&P.step<q.st.length-1){P.step++;ch.push([q.n+': Stufe '+(P.step+1)+'/'+q.st.length,1]);Q&&Q.notes.push('Stufe '+P.step+' geschafft')}
 else if(v==='bestanden'||(v==='weiter'&&P.step>=q.st.length-1)){P.phase='main';P.fresh=1;P.done=S.day;STY().arc.since=0;STY().heat=4;if(Q)Q.done=true;gainXP(60);ch.push([q.n+' bestanden',1],['Die Haupthandlung beginnt',1]);S.memory.push(`Tag ${S.day}: ${H().name} hat „${q.n}“ bestanden.`)}
 else if(v==='abgebrochen'){P.phase='alltag';P.step=0;P.retry=S.day+1;if(Q){S.quests=S.quests.filter(x=>x!==Q)}ch.push([q.n+': gescheitert – ab morgen neuer Versuch',0])}}
/* Der erste Band sind die Akte 1 bis 4; das Portal ist Akt 4 und hat zwei Teile (Autor 31.12.2026). */
const aktName=(a,i)=>a?.id==='portal'?`Akt 4, Teil ${i+1}`:`Akt ${i+1}`;
function arcNow(){const st=STY().arc;const a=arcList()[st.n||0]||arcList()[arcList().length-1];const act=a.acts[st.act];const next=act?act.beats.find(b=>!st.done.includes(b[0])):null;return{a,act,next,st}}
function arcPrompt(){if(inPrologue())return prologPrompt();const {a,act,next,st}=arcNow();const fresh=PRO().fresh?`DIE HAUPTHANDLUNG BEGINNT JETZT, nach „${tutQ().n}“. Öffne behutsam eine erste Tür: ein ungewöhnliches Detail, eine Bitte oder eine Begegnung, die der Held aufgreifen KANN. Kein Zwang, keine Hast.
`:'';if(act&&H().level<act.lvl)return`HAUPTHANDLUNG „${a.t}“: ${aktName(a,st.act)} „${act.n}“ beginnt erst ab Stufe ${act.lvl} (Held: Stufe ${H().level}). Bis dahin Nebengeschichten, Alltag, Beziehungen und Folgen des bisherigen Akts; nur ab und zu eine leise Vorahnung auf das Kommende. Setze kein "wendepunkt".`;if(!act)return`HAUPTHANDLUNG „${a.t}“: abgeschlossen. Der Held lebt frei in der Stadt weiter (Sandbox): erzähle Nebengeschichten, Aufträge, Beziehungen und Folgen der Hauptgeschichte. Neue große Bögen kommen später.`;
 const urgent=st.since>=12;return`${fresh}HAUPTHANDLUNG „${a.t}“ – ${a.id==='portal'?aktName(a,st.act)+' von 2':`Akt ${st.act+1}/${a.acts.length}`} „${act.n}“: ${act.goal}
Erreichte Wendepunkte: ${act.beats.filter(b=>st.done.includes(b[0])).map(b=>typeof beatName==='function'?beatName(b):b[1]).join('; ')||'noch keiner'}.
Nächster Wendepunkt [${next?next[0]:'-'}]: ${next?next[1]:'-'}.${typeof beatReise==='function'?beatReise(next):''}${typeof beatWarten==='function'?beatWarten(next):''} ${urgent?'Biete in dieser Szene eine klare Gelegenheit an, die zu diesem Wendepunkt führt – ob der Held sie ergreift, entscheidet er.':'Lass die Haupthandlung höchstens als Angebot am Rand mitlaufen – etwa jede 8.–12. Szene ein Schritt, dazwischen gehören Nebengeschichten und Alltag.'} Die Haupthandlung ist ein Angebot, kein Zwang: Folgt der Spieler etwas anderem, folge ihm vollständig. Biege seine Handlungen, Einkäufe, Gespräche und Pläne nie in die Haupthandlung um, lass Figuren der Haupthandlung nicht ständig auftauchen und mache aus Alltäglichem kein Indiz. Tritt er in dieser Szene ein, setze "wendepunkt":"${next?next[0]:''}".`}
function frontPrompt(){const f=STY().fronts;return Object.entries(FRONTS).map(([k,[n,steps]])=>{const v=f[k]||0;return`- [${k}] ${n}: ${v}/6${v?' – zuletzt: '+steps[v-1]:''}${v>=6?' → DIE KRISE IST DA: inszeniere sie, sobald der Held in der Stadt unterwegs ist.':''}`}).join('\n')}
function storyDay(){jobsDay();if(S.home&&S.home.upg.garten)addMat('kraeuter',2);const st=STY();st.news=[];deepDay();for(const k in FRONTS){const v=st.fronts[k]||0;if(v>=6)continue;const p=k==='kult'?(st.arc.act>=1?.4:.25):.3;if(Math.random()<p){st.fronts[k]=v+1;st.news.push(FRONTS[k][1][v])}}
 st.conseq=st.conseq.filter(c=>!c.done&&S.day-c.due<4);
 const cand=Object.entries(S.npcs).filter(([n,v])=>(Math.abs(v.rel)>=15||v.rom)&&n!==st.lastInit);st.initiative=cand.length&&Math.random()<.6?pick(cand)[0]:null;if(st.initiative)st.lastInit=st.initiative}
function threadPick(){if(globalThis.ValcrestKOG)return globalThis.ValcrestKOG.pick(STY().threads);const open=STY().threads.filter(t=>!t.done);open.sort((a,b)=>(a.last||0)-(b.last||0));return open.slice(0,2)}
function storyPrompt(a){const st=STY(),h=H(),pro=inPrologue();const open=st.threads.filter(t=>!t.done);const pickT=threadPick();for(const t of pickT)t.last=S.day*1000+(S.min||0);
 const due=st.conseq.filter(c=>!c.done&&c.due<=S.day);
 const clues=storyClueIds(st);
 const clueHere=Object.entries(CLUES).find(([id,c])=>c[0]===S.loc&&!clues.includes(id));
 const ms=storyClueReveals(clues).map(m=>m[1]).join(' ');
 const pace=st.pace.slice(-4);const avg3=pace.slice(-3).reduce((x,y)=>x+y,0)/Math.max(1,pace.slice(-3).length);
 let scene='frei wählbar';if(pace.length>=3&&avg3>=2.3)scene='RUHE – eine Atempause: Gespräch, Alltag, Verarbeitung, kleine Freude';else if(pace.length>=4&&pace.every(x=>x<=1))scene='SPANNUNG – bring Bedrohung, Zeitdruck oder eine Überraschung hinein';else if(st.arc.since>=12&&!pro)scene='HANDLUNG – ein Angebot zur Haupthandlung';
 const last=S.log.filter(e=>e.who==='dm'&&e.text).slice(-2).map(e=>'„'+e.text.split(/\s+/).slice(0,8).join(' ')+' …“').join(', ');
 return `${arcPrompt()}${sqPrompt()}${pzPrompt()}

${pro?'':`LAGE DER STADT (Fronten laufen auch ohne den Helden weiter)
${frontPrompt()}
`}${!pro&&st.news.length&&a.kind==='wake'?'Neuigkeiten seit gestern (lass sie als Gerücht, Aushang oder Gespräch auftauchen): '+st.news.join('; ')+'\n':''}${pro?'':'Greift der Held in eine Front ein, melde "front":{"id":"kult|gilden|senat|messing","d":-1} (bremst) oder "d":1 (beschleunigt); eine überstandene Krise: "d":-2.'}

OFFENE FÄDEN (Story-Bibel)
${(globalThis.ValcrestKOG?globalThis.ValcrestKOG.visible(open):open.slice(-12)).map(t=>`- [${t.id}] (${t.art}) ${t.t}`).join('\n')||'- keine'}
${pickT.length?'Greife in dieser oder der nächsten Szene auf: '+pickT.map(t=>t.id).join(', ')+'. Was angedeutet wurde, kehrt zurück.':''}
${due.length?'FÄLLIGE FOLGEN (lass sie jetzt eintreten): '+due.map(c=>`[${c.id}] ${c.t}`).join('; '):''}
${st.initiative&&a.kind==='wake'?`INITIATIVE HEUTE: ${st.initiative} handelt von sich aus (Besuch, Brief, Bitte, Drohung, Geschenk oder Verrat – passend zu Beziehung, Wunsch und Geheimnis).`:''}

${pro?'':`DAS GEHEIMNIS DER TIEFE (${clues.length}/8 Hinweise)${ms?' Der Held weiß: '+ms:''}
`}${pro?'':clueHere?`VERBORGENER HINWEIS HIER [${clueHere[0]}]: ${clueHere[1][1]} Untersucht, sucht, fragt oder liest der Held hier, findet er ihn garantiert (keine Probe nötig; eine Probe darf Zusatzwissen geben). Lass sonst nur feine Spuren davon in der Szene. Gefunden: "hinweis":"${clueHere[0]}".`:'Hier liegt kein fester Hinweis.'}

REGIE
Szenentyp jetzt: ${scene}. Melde im Feld "spannung" 0–3, wie angespannt die Szene war.
Stimme dieses Ortes: ${VOICE[S.loc]||'lebendig'}.
Stil: zeigen statt erklären; eine treffende Einzelheit aus der Handlung statt einer Aufzählung von Stimmung; Satzlängen variieren; Figuren wollen etwas; ende mit einem Haken, der zum Handeln einlädt. Beginne NICHT wie die letzten Szenen ${last||''}.
${(()=>{const r=repeatWatch();return(r.phrases.length?'Diese Wendungen hast du zuletzt zu oft benutzt – vermeide sie ganz: '+r.phrases.map(p=>'„'+p+'“').join(', ')+'.\n':'')+(STY().redund?'Deine letzte Szene wiederholte zu viel aus der vorherigen. Diesmal nur Neues.\n':'')})()}KEINE WIEDERHOLUNG: Fasse nie zusammen, was der Spieler gerade getan oder gesagt hat, und erzähle die letzte Szene nicht nach – setze direkt danach ein. Beschreibe bekannte Orte und Figuren nicht erneut, nur was sich verändert hat. Jeder Absatz bringt etwas Neues: eine Handlung, eine Information, eine Wendung oder eine Entscheidung. Lieber kürzer als wiederholend.`}
function recapModal(){const st=STY(),{a,act}=arcNow();const ch=(S.chapters||[]).slice(-1)[0];const lastDm=S.log.filter(e=>e.who==='dm'&&e.text).slice(-1)[0];const open=st.threads.filter(t=>!t.done).slice(-3);
 const q=lastDm?lastDm.text.split(/\n\n/).slice(-1)[0]:'';
 return`<div class="tut-top">${tutImg('ui_ico_chronik','tut-ico','')}<span class="tut-prog">${ch?'Kapitel '+ch.n:'Rückblick'}</span><button class="tut-x" data-a="close" aria-label="Rückblick schließen"><img src="assets/ui_v2/close.webp" alt=""></button></div>
 <div class="tut-body"><h2 class="tut-h" id="tutH">Was bisher geschah</h2><div class="tut-tr vc-modular-divider" aria-hidden="true"></div>
 ${ch?`<p class="rc-ch">${esc(ch.t)}</p>`:''}<p class="tut-p" id="tutD"><b class="rc-arc">${esc(a.t)}</b>${act?`<br><span class="rc-act">${aktName(a,st.arc.act)}: ${esc(act.n)}</span> <span class="rc-goal">· ${esc(act.goal)}</span>`:''}</p>
 ${S.memory.length?`<ul class="rc-list">${S.memory.slice(-4).map(m=>`<li>${esc(m)}</li>`).join('')}</ul>`:''}
 ${S.srt&&S.srt.on&&U.srt&&U.srt.sc[S.srt.cur]?`<p class="small">Aktuelles Kapitel: ${esc(U.srt.sc[S.srt.cur].q)} – ${esc(U.srt.qt[U.srt.sc[S.srt.cur].q]||'')}${(S.srt.ev||[]).length?` · ${S.srt.ev.length} gesicherte Befunde`:''}</p>`:''}
 ${open.length?`<h3 class="rc-sub">Offen</h3><ul class="rc-list">${open.map(t=>`<li>${esc(t.t)}</li>`).join('')}</ul>`:''}
 ${q?`<figure class="rc-q"><figcaption>Zuletzt</figcaption><blockquote>„${esc(q.slice(0,260))}${q.length>260?' …':''}“</blockquote></figure>`:''}</div>
 <div class="tut-act"><button class="tut-b gold" data-a="close">Weiterlesen</button><button class="tut-b dark" data-a="book">Zur Chronik</button></div>`}
function storyChronik(){const st=STY(),clues=storyClueIds(st),{a,act}=arcNow();const W=st.werte;
 return`<h3>Hauptgeschichte</h3><p class="small"><b>${esc(a.t)}</b>${act?` · ${a.id==='portal'?aktName(a,st.arc.act):`Akt ${st.arc.act+1}/${a.acts.length}`} „${esc(act.n)}“<br><span class="mute">${esc(act.goal)}</span>`:' · abgeschlossen'}</p>${act?`<ul class="small" style="padding-left:18px;margin:4px 0 8px">${act.beats.map(b=>`<li style="${st.arc.done.includes(b[0])?'':'opacity:.5'}">${st.arc.done.includes(b[0])?'✔ '+esc(b[1]):'…'}</li>`).join('')}</ul>${typeof beatOffenHtml==='function'?beatOffenHtml():''}`:''}${typeof schlussChronik==='function'?schlussChronik():''}
 ${unl('stadt')?'':'<!--'}<h3>Lage der Stadt</h3>${Object.entries(FRONTS).map(([k,[n,steps]])=>{const v=st.fronts[k]||0;return`<p class="small" style="margin:0 0 6px"><b>${n}</b> <span class="clock">${'●'.repeat(v)}${'○'.repeat(6-v)}</span>${v?`<br><span class="mute">${esc(steps[v-1])}</span>`:''}</p>`}).join('')}
 <h3>Das Geheimnis der Tiefe (${clues.length}/8)</h3>${clues.length?`<ul class="small" style="padding-left:18px;margin:4px 0">${clues.map(id=>`<li>${esc(CLUES[id][1])} <span class="mute">(${DIST[CLUES[id][0]].n})</span></li>`).join('')}</ul>`:'<p class="small mute">Noch keine Hinweise. Etwas stimmt nicht mit dieser Stadt …</p>'}${storyClueReveals(clues).map(m=>`<p class="small" style="color:var(--gold)">${esc(m[1])}</p>`).join('')}
${unl('stadt')?'':'-->'} <h3>Offene Fäden</h3>${st.threads.filter(t=>!t.done).length?`<ul class="small" style="padding-left:18px;margin:4px 0">${st.threads.filter(t=>!t.done).map(t=>`<li><span class="mute">${esc(t.art)}:</span> ${esc(t.t)}</li>`).join('')}</ul>`:'<p class="small mute">Keine.</p>'}
 <h3>Werte des Helden</h3>${Object.entries(VALUES).map(([k,[n,d]])=>`<p class="small" style="margin:0 0 4px"><b>${n}</b> ${sg(W[k]||0)} <span class="mute">· ${d}</span></p><div class="bar" style="margin:0 0 8px"><i style="margin-left:${(W[k]||0)<0?50+(W[k]||0)*5:50}%;width:${Math.abs(W[k]||0)*5}%;background:${(W[k]||0)<0?'var(--blood)':'var(--gold)'}"></i></div>`).join('')}`}
