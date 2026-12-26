/* ============ Die Schneiderin im Samtenen Schleier (Autor 26.12.2026, Entscheidung 177) ============
   Eine Magierrobe bekommt ein zweites Aussehen. Es ist nur ein Merkmal am Gegenstand: schnitt 1 = sichtbar, 0 = verborgen,
   fehlt = nie umgenäht. Werte, Sockel, Zauber, Name und Preis der Robe bleiben unberührt. Nur im reifen Modus (18+) sichtbar.
   Bilder: img/char_schleier_<Robe>_<Figur>.webp. Gibt es eines für die Schule (robe_blut_m), geht es dem allgemeinen (robe_m) vor. */
const SCHNITT_PREIS=500,SCHNITT_FRAU='Odile Nachtsaum';
const schnittRobe=def=>def==='robe'||def==='novizengewand'||/^robe_[a-z]+_[nam]$/.test(def)||/^erzmagier_/.test(def);
function schnittBild(def,figur){if(!schnittRobe(def))return null;for(const k of[def,armorKey(def)])if(IMGS.has('char_schleier_'+k+'_'+figur))return'schleier_'+k;return null}
const schnittFigur=()=>bodyG()+(lookOf()>1?lookOf():'');
const schnittHat=it=>!!it&&(it.schnitt===0||it.schnitt===1)&&schnittRobe(it.def);
const schnittAn=it=>schnittHat(it)&&it.schnitt===1&&!!S.mature&&!!schnittBild(it.def,schnittFigur());
const schnittRoben=()=>S.inv.items.filter(i=>IT[i.def]&&schnittRobe(i.def)&&!schnittHat(i)&&schnittBild(i.def,schnittFigur()));
const schnittDa=()=>!!S.mature&&!S.combat&&S.loc==='tempel'&&nightOpen()&&!!PERM().schleier;
function schnittOffers(){return schnittDa()?[`<button class="opt" data-a="schnitt"><span><b>${SCHNITT_FRAU}, Schneiderin im Schleier</b><br><span class="small mute">Gibt einer Magierrobe ein zweites Aussehen · ${fm(SCHNITT_PREIS)}</span></span></button>`]:[]}
const schnittSeite=(it,an)=>armorImage({def:it.def,schnitt:an},bodyG());
function schnittModal(uid){if(!schnittDa()){toast('Die Schneiderin empfängt nur nachts im Samtenen Schleier.');return}
 const l=schnittRoben(),it=l.find(i=>i.uid===uid)||(l.length===1?l[0]:null),arm=H().cu<SCHNITT_PREIS;let t=`<div class="schnitt"><h2>${SCHNITT_FRAU}</h2>`;
 if(!l.length)t+=`<p>„Bring mir eine Magierrobe, die ich noch nicht kenne. Aus Kettenhemden mache ich keinen Samt.“</p>`;
 else if(!it)t+=`<p>Die Kammer hinter dem Maskensaal riecht nach Kerzenwachs und Bügeleisen. „Welche soll es sein?“</p><div class="opts">${l.map(i=>`<button class="opt" data-a="schnittWahl" data-u="${esc(i.uid)}"><span><b>${esc(itemName(i))}</b><br><span class="small mute">${RAR[i.rar][0]}</span></span></button>`).join('')}</div>`;
 else t+=`<p>„Die Runen lasse ich, wo sie sind. Ich ändere nur, was man sieht.“</p><div class="schnitt-paar">${[[0,'Jetzt'],[1,'Schleier-Schnitt']].map(([an,n])=>`<figure><img src="${esc(schnittSeite(it,an)||'')}" alt="${esc(itemName(it))}, ${n}"><figcaption>${n}</figcaption></figure>`).join('')}</div>
  <p class="small"><b>${esc(itemName(it))}</b>: Werte, Sockel und Zauber bleiben genau gleich. Danach wechselst du im Inventar jederzeit kostenlos zwischen beiden Aussehen.</p>
  <button class="pri" data-a="schnittNaehen" data-u="${esc(it.uid)}" ${arm?'disabled':''}>Umnähen lassen · ${fm(SCHNITT_PREIS)} · 1 Stunde</button>${arm?`<p class="small mute">Dafür reicht dein Geld nicht.</p>`:''}`;
 modal(t+`<div class="row" style="margin-top:10px">${it&&l.length>1?'<button class="ghost" data-a="schnittWahl" data-u="">Andere Robe</button>':''}<button class="ghost" data-a="close">Schließen</button></div></div>`)}
function schnittNaehen(uid){if(!schnittDa()||U.busy)return;const it=schnittRoben().find(i=>i.uid===uid);if(!it||H().cu<SCHNITT_PREIS)return;closeModal();
 const r=tx('schnitt:'+uid,{uid,def:it.def},()=>{H().cu-=SCHNITT_PREIS;S.inv.items.find(i=>i.uid===uid).schnitt=1;advMin(60);return 1});
 if(r.status!=='ok'){toast('Das Umnähen hat nicht geklappt. Du hast nichts bezahlt.');return}
 U.mc=null;save();render();toast(`${itemName(it)}: Schleier-Schnitt fertig. Umschalten im Inventar.`)}
function schnittWechsel(uid){const it=S.inv.items.find(i=>i.uid===uid);if(!schnittHat(it)||!S.mature)return;it.schnitt=it.schnitt?0:1;save();
 const offen=$('#modal').classList.contains('on')&&$('#mbox .vc-owned-item');render();if(offen)modal(vcOwnedItemModal(it));toast(it.schnitt?'Aussehen: Schleier-Schnitt':'Aussehen: Original')}
function schnittPanel(it){return S.mature&&schnittHat(it)&&S.inv.items.includes(it)?`<div class="schnitt-wahl"><span class="small">Aussehen: <b>${it.schnitt?'Schleier-Schnitt':'Original'}</b></span><button class="sm" data-a="schnittWechsel" data-u="${esc(it.uid)}">${it.schnitt?'Original zeigen':'Schleier-Schnitt zeigen'}</button></div>`:''}
function schnittDM(){const a=wornArmor();return schnittAn(a)?`\n\nAUSSEHEN DER ROBE: ${itemName(a)} ist im „Schleier-Schnitt“ umgenäht: weinroter und schwarzer Samt, Goldstickerei, langer Schleier, Halbmaske. Rein äußerlich, keine Regelwirkung, kein Bonus, kein Zutritt. Erwachsene Figuren dürfen es knapp bemerken; Minderjährige kommentieren es nie. Der Name und Ort des Hauses, aus dem der Schnitt stammt, bleibt ungesagt.`:''}
function devSchnitt(){if(!devIsHero()||U.busy||S.combat||!S.mature)return;devFund();PERM().schleier=1;if(S.loc!=='tempel'){npcChangeDistrict('tempel');S.safe=false;S.scene=null;S.veil=null}if(!nightOpen()){S.min=21*60;S.time=PH(21)}
 for(const def of['robe_blut_m','erzmagier_sterne'])if(!S.inv.items.some(i=>i.def===def))S.inv.items.push(makeItem(def,2));U.mc=null;U.view='story';save();render();schnittModal()}
