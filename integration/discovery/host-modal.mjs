import {mountDiscoveryPanel} from './native-ui.mjs';
// Uses the existing Valcrest modal lifecycle; no second navigation or save.
// The caller supplies an explicit feature switch and authenticated services.
// The switch only controls presentation, never authorization.
export function openDiscoveryHostModal({enabled=false,document,openModal,closeModal,readScreen,execute,newId,newDiscoveryId,openResearch,completeResearch,nativeResearch=false,openNativeWorkshop}={}){
 if(enabled!==true)return {status:'disabled'};
 if(!document||![openModal,closeModal,readScreen,execute,newId].every(f=>typeof f==='function'))throw Error('HOST_MODAL_PORTS');
 const markup='<h2 id="vc-discovery-title">Liber Inventorum</h2><div id="vc-discovery-panel" style="min-width:0;overflow-wrap:anywhere"></div>';
 openModal(markup);
 const shell=document.getElementById('modal'),box=document.getElementById('mbox'),root=document.getElementById('vc-discovery-panel');
 if(!shell||!box||!root||!shell.classList.contains('on')||!box.contains(root)){closeModal();throw Error('HOST_MODAL_UNAVAILABLE');}
 let panel,observer,closed=false;
 function dispose(closeHost=false){
  if(closed)return;
  closed=true;observer?.disconnect();panel?.close();
  if(closeHost&&shell.classList.contains('on')&&box.contains(root))closeModal();
 }
 panel=mountDiscoveryPanel(root,{readScreen,execute,newId,newDiscoveryId,openResearch,completeResearch,nativeResearch,
  openNativeWorkshop:typeof openNativeWorkshop==='function'?()=>{if(closed)return;dispose(true);return openNativeWorkshop();}:undefined,showHeading:false,nativeCloseAction:true,onClose:()=>dispose(true)});
 const Observer=document.defaultView?.MutationObserver;
 if(Observer){
  observer=new Observer(()=>{if(!shell.classList.contains('on')||!box.contains(root))dispose();});
  observer.observe(shell,{attributes:true,attributeFilter:['class']});
  observer.observe(box,{childList:true});
 }
 return Object.freeze({status:'mounted',ready:panel.ready,close:()=>dispose(true)});
}
