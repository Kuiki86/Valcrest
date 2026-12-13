// Call after the host has rendered spellView or heroView. No raw saves or credentials here.
export function attachInventorum(root,view,{mountDiscoveryPanel,readScreen,execute,newId,openResearch}){
 if(!['spellView','heroView'].includes(view)||typeof mountDiscoveryPanel!=='function')throw Error('INVALID_VIEW');
 const existing=root.querySelector('[data-spellcraft-inventorum]');
 if(existing)return existing;
 const doc=root.ownerDocument,section=doc.createElement('section'),button=doc.createElement('button');
 section.dataset.spellcraftInventorum=view;
 button.type='button';button.textContent='Meine Entdeckungen';
 button.setAttribute('aria-expanded','false');
 const panel=doc.createElement('div');panel.hidden=true;
 section.append(button,panel);root.append(section);
 let instance;
 function close(){
  instance?.close();instance=null;panel.hidden=true;
  button.setAttribute('aria-expanded','false');button.focus();
 }
 button.addEventListener('click',()=>{
  if(instance)return close();
  panel.hidden=false;
  instance=mountDiscoveryPanel(panel,{readScreen,execute,newId,openResearch,onClose:close});
  button.setAttribute('aria-expanded','true');
  instance.ready.then(()=>{if(!panel.hidden&&section.isConnected)panel.querySelector('h2')?.focus();});
 });
 // Discovery redraws the list when selecting a record. Restore focus if it removed the active button.
 panel.addEventListener('click',()=>{
  if(instance&&doc.activeElement===doc.body)panel.querySelector('h2')?.focus();
 });
 section.addEventListener('keydown',e=>{if(instance&&e.key==='Escape'){e.preventDefault();close();}});
 return section;
}
