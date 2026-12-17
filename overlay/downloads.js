const fs=require('node:fs'), path=require('node:path')
function folder(home){
 const dir=path.join(home,'GhostDesktop','Downloads')
 fs.mkdirSync(dir,{recursive:true})
 return dir
}
function reserve(dir,name){
 const clean=path.win32.basename(name).replace(/[<>:"/\\|?*\x00-\x1f\u202a-\u202e]/g,'_').replace(/[ .]+$/,'')||'download'
 const {name:base,ext}=path.parse(clean)
 const stem=(/^(con|prn|aux|nul|com\d|lpt\d)(\.|$)/i.test(clean)?'_':'')+base.slice(0,120)
 for(let i=0;i<10000;i++){
  const target=path.join(dir,stem+(i?' ('+i+')':'')+ext.slice(0,32))
  try{fs.closeSync(fs.openSync(target,'wx'));return target}catch(e){if(e.code!=='EEXIST')throw e}
 }
 throw Error('Too many copies')
}
module.exports={folder,reserve}
