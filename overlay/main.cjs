const {app,BrowserWindow,session,shell,Menu,dialog}=require('electron')
const path=require('node:path')
const fs=require('node:fs')
const profile=app.commandLine.getSwitchValue('user-data-dir')||path.join(app.getPath('appData'),'Ghost Desktop Explorer Preview')
fs.mkdirSync(profile,{recursive:true});app.setPath('userData',profile)
if(!app.requestSingleInstanceLock()){app.quit()}else{
let win
app.on('second-instance',()=>{if(win){win.restore();win.focus()}})
app.whenReady().then(()=>{
 Menu.setApplicationMenu(null)
 session.defaultSession.setPermissionRequestHandler((_,__,cb)=>cb(false))
 session.defaultSession.setPermissionCheckHandler(()=>false)
 win=new BrowserWindow({title:'Ghost Desktop 7',width:1500,height:945,minWidth:850,minHeight:580,show:false,backgroundColor:'#111935',icon:path.join(__dirname,'ghost.png'),webPreferences:{preload:path.join(__dirname,'preload.cjs'),nodeIntegration:false,contextIsolation:true,sandbox:true,webviewTag:true,webSecurity:true}})
 const browser=session.fromPartition('persist:ghostweb')
 browser.setPermissionRequestHandler((_,__,cb)=>cb(false))
 browser.setPermissionCheckHandler(()=>false)
 const root=win,host=win.webContents
 const {folder,reserve}=require('./downloads')
 const {ipcMain}=require('electron')
 const dir=folder(app.getPath('home'))
 const active=new Set()
 function downloadItem(event,item,source){
  if(!source||source.isDestroyed()){event.preventDefault();return}
  if(source!==host && dialog.showMessageBoxSync(root,{type:'question',buttons:['Cancel','Download'],defaultId:0,cancelId:0,message:'Save '+item.getFilename()+'?',detail:dir})!==1){event.preventDefault();return}
  let file
  try{file=reserve(dir,item.getFilename());item.setSavePath(file)}catch{event.preventDefault();dialog.showErrorBox('Download failed','Cannot save to '+dir);return}
  active.add(file)
  item.once('done',(_,state)=>{
   active.delete(file)
   if(state!=='completed')try{fs.unlinkSync(file)}catch{}
   if(!host.isDestroyed())host.send('downloads-change',state==='completed'?'Saved to Downloads':'Download '+state)
  })
 }
 session.defaultSession.on('will-download',downloadItem)
 browser.on('will-download',downloadItem)
 function trusted(e){return e.sender===host&&e.senderFrame===host.mainFrame}
 ipcMain.handle('downloads-list',async e=>{
  if(!trusted(e))return []
  return (await fs.promises.readdir(dir,{withFileTypes:true})).filter(x=>x.isFile()&&!active.has(path.join(dir,x.name))&&!x.name.endsWith('.crdownload')).map(x=>x.name).sort()
 })
 ipcMain.handle('downloads-show',e=>trusted(e)&&shell.openPath(dir))

 ipcMain.handle('downloads-reveal',(e,n)=>{
  if(!trusted(e)||typeof n!=='string'||!n||path.basename(n)!==n||n.includes(':'))return
  const file=path.join(dir,n)
  if(fs.lstatSync(file,{throwIfNoEntry:false})?.isFile())shell.showItemInFolder(file)
 })
 function allowed(url){
  try{const u=new URL(url);return u.protocol==='https:'&&!u.username&&!u.password}catch{return false}
 }
 win.webContents.on('will-attach-webview',(event,prefs,params)=>{
  if(params.partition!=='persist:ghostweb'||!allowed(params.src)||params.preload||params.allowpopups){
   event.preventDefault();return
  }
  delete prefs.preload
  Object.assign(prefs,{sandbox:true,contextIsolation:true,nodeIntegration:false,nodeIntegrationInWorker:false,
   nodeIntegrationInSubFrames:false,webSecurity:true,webviewTag:false,allowRunningInsecureContent:false,plugins:false})
 })
 win.webContents.on('did-attach-webview',(_,guest)=>{
  guest.on('before-input-event',(e,i)=>{
   const k=i.key.toLowerCase()
   if(i.type==='keyDown'&&i.control&&!i.alt&&['l','t','w','r','f'].includes(k)){
    e.preventDefault();if(!i.isAutoRepeat)win.webContents.send('ghost-browser-key',i.shift&&k==='t'?'restore':k)
   }
  })
  guest.setWindowOpenHandler(()=>({action:'deny'}))
  for(const type of ['will-navigate','will-redirect'])guest.on(type,(event,url)=>{
   if(event.isMainFrame!==false&&!allowed(event.url||url))event.preventDefault()
  })
 })
 require('./shield.cjs').install(win,browser,allowed)
 win.webContents.on('will-navigate',e=>e.preventDefault())
 win.webContents.setWindowOpenHandler(({url})=>{
 try{let u=new URL(url)
 if(u.protocol==='https:'&&!u.username&&!u.password)dialog.showMessageBox(win,{message:'Open in your default browser?',detail:u.href,buttons:['Cancel','Open'],defaultId:0,cancelId:0}).then(({response})=>{if(response===1)shell.openExternal(u.href)})}catch{}
 return {action:'deny'}
 })
 win.webContents.on('before-input-event',(e,i)=>{if(i.type==='keyDown'&&i.key==='F11'&&!i.isAutoRepeat){e.preventDefault();win.setFullScreen(!win.isFullScreen())}})
 win.webContents.on('will-prevent-unload',e=>{if(dialog.showMessageBoxSync(win,{message:'Close Ghost Desktop and discard unsaved edits?',buttons:['Stay','Discard'],cancelId:0})===1)e.preventDefault()})
 win.once('ready-to-show',()=>{win.maximize();win.show()})
 require('./vpn.cjs')(win)
 require('./update.cjs')(win)
 for(const event of ['minimize','hide'])win.on(event,()=>{if(!win.webContents.isDestroyed())win.webContents.send('ghost-hidden')})
 win.loadFile(path.join(__dirname,'index.html'))
})
app.on('window-all-closed',()=>app.quit())
}

