const {ipcRenderer}=require('electron')
if(process.isMainFrame&&location.protocol==='file:'){
 require('electron').contextBridge.exposeInMainWorld('ghostDownloads',{
 reveal:n=>ipcRenderer.invoke('downloads-reveal',n),list:()=>ipcRenderer.invoke('downloads-list'),
 show:()=>ipcRenderer.invoke('downloads-show'),
 changed:fn=>ipcRenderer.on('downloads-change',(_,msg)=>fn(msg))
})
 require('electron').contextBridge.exposeInMainWorld('ghostUpdates',{
  request:(cmd,val)=>ipcRenderer.invoke('ghost:update',cmd,val),
  onChange:fn=>ipcRenderer.on('update:state',(_,state)=>fn(state))
 })
 ipcRenderer.on('ghost-browser-key',(_,key)=>window.dispatchEvent(new CustomEvent('ghost-browser-key',{detail:key})))
 ipcRenderer.on('ghost-hidden',()=>window.dispatchEvent(new Event('ghost-hidden')))
 require('electron').contextBridge.exposeInMainWorld('ghostVPN',{
  status:()=>ipcRenderer.invoke('ghost:vpn','status'),
  settings:()=>ipcRenderer.invoke('ghost:vpn','settings')
 })
 let count=0
 const update=()=>document.querySelectorAll('.shield6').forEach(el=>{
 el.textContent='Shield · '+count+' blocked'
 el.title='EasyList + EasyPrivacy • Requests blocked across Ghost Desktop since launch'
 })
 ipcRenderer.on('ghost:blocked',(_event,value)=>{count=value;update()})
 document.addEventListener('DOMContentLoaded',()=>{update();new MutationObserver(items=>{if(items.some(i=>Array.from(i.addedNodes).some(n=>n.nodeType===1&&(n.matches('.shield6')||n.querySelector('.shield6')))))update()}).observe(document.body,{childList:true,subtree:true})})
}
