// Bergfried als eigenes Programm. Das Spiel liegt bei und aktualisiert sich selbst; ohne Netz läuft die letzte Fassung.
const {app,BrowserWindow,protocol,net,session,shell,ipcMain}=require('electron'),fs=require('fs'),path=require('path'),{pathToFileURL}=require('url');
const QUELLE=process.env.BERGFRIED_QUELLE||'https://klartexturologie.github.io/bergfried/';
const DATEIEN=['index.html','titel.mp4','musik-sieg.mp3','musik-barde.mp3','musik-turm.mp3','musik-fest.mp3','LIZENZ-Musik.txt','LIZENZ-Schriften.txt'];
app.commandLine.appendSwitch('autoplay-policy','no-user-gesture-required');
protocol.registerSchemesAsPrivileged([{scheme:'spiel',privileges:{standard:true,secure:true,supportFetchAPI:true,stream:true}}]);
if(!app.requestSingleInstanceLock())app.quit();
const nr=t=>{const m=/Version (\d+) vom/.exec(t);return m?+m[1]:0},lies=f=>{try{return fs.readFileSync(f,'utf8')}catch{return''}};
const DABEI=path.join(__dirname,'spiel'),NEU=()=>path.join(app.getPath('userData'),'spiel');
let ort=DABEI,fenster=null;
function waehle(){const a=nr(lies(path.join(DABEI,'index.html'))),b=DATEIEN.every(f=>fs.existsSync(path.join(NEU(),f)))?nr(lies(path.join(NEU(),'index.html'))):0;ort=b>a?NEU():DABEI;return Math.max(a,b)}
// Neue Fassung im Hintergrund holen, vollständig oder gar nicht. Sie gilt ab dem nächsten Start
async function nachschauen(jetzt){try{
  const hol=async f=>{const r=await net.fetch(QUELLE+f,{cache:'no-cache'});if(!r.ok)throw Error(f+' '+r.status);return Buffer.from(await r.arrayBuffer())};
  const seite=await hol('index.html'),n=nr(seite.toString('utf8'));if(n<=jetzt||!seite.toString('utf8').trimEnd().endsWith('>'))return;
  const tmp=NEU()+'-lädt';fs.rmSync(tmp,{recursive:true,force:true});fs.mkdirSync(tmp,{recursive:true});
  for(const f of DATEIEN.slice(1))fs.writeFileSync(path.join(tmp,f),await hol(f));fs.writeFileSync(path.join(tmp,'index.html'),seite);
  if(ort===NEU()){fs.writeFileSync(tmp+'.fertig','1');return} // wird beim nächsten Start getauscht
  tausch()}catch(e){console.log('Keine neue Fassung:',e.message)}}
function tausch(){const tmp=NEU()+'-lädt';fs.rmSync(NEU(),{recursive:true,force:true});fs.renameSync(tmp,NEU());fs.rmSync(tmp+'.fertig',{force:true})}
// Fragt Windows nach dem echten Desktop-Ordner, auch wenn er in OneDrive liegt
ipcMain.handle('verknuepfung',e=>{if(!e.senderFrame.url.startsWith('spiel://bergfried/')||process.platform!=='win32')return false;const z=path.join(app.getPath('desktop'),'Bergfried.lnk');
  return shell.writeShortcutLink(z,fs.existsSync(z)?'replace':'create',{target:process.execPath,cwd:path.dirname(process.execPath),icon:process.execPath,iconIndex:0,description:'Bergfried'})&&fs.existsSync(z)});
app.whenReady().then(()=>{
  try{if(fs.existsSync(NEU()+'-lädt.fertig'))tausch()}catch(e){console.log(e.message)}
  const v=waehle();
  protocol.handle('spiel',r=>{let p=decodeURIComponent(new URL(r.url).pathname).replace(/^\/+/,'')||'index.html';const f=path.join(ort,p);
    if(path.relative(ort,f).startsWith('..')||!fs.existsSync(f))return new Response('',{status:404});return net.fetch(pathToFileURL(f).toString())});
  session.defaultSession.setPermissionRequestHandler((w,p,ja)=>ja(['fullscreen','clipboard-read','clipboard-sanitized-write'].includes(p)));
  fenster=new BrowserWindow({width:1280,height:800,minWidth:420,minHeight:560,backgroundColor:'#0b0805',title:'Bergfried',icon:path.join(__dirname,'icon.png'),autoHideMenuBar:true,show:false,webPreferences:{preload:path.join(__dirname,'preload.js'),sandbox:true,contextIsolation:true,nodeIntegration:false}});
  fenster.removeMenu();fenster.once('ready-to-show',()=>{fenster.maximize();fenster.show()});
  const W=fenster.webContents;W.setWindowOpenHandler(()=>({action:'deny'}));W.on('will-navigate',(e,u)=>{if(!u.startsWith('spiel://bergfried/'))e.preventDefault()});
  W.on('before-input-event',(e,i)=>{if(i.type==='keyDown'&&i.key==='F11'){fenster.setFullScreen(!fenster.isFullScreen());e.preventDefault()}});
  fenster.on('page-title-updated',e=>e.preventDefault());
  fenster.loadURL('spiel://bergfried/index.html');
  setTimeout(()=>nachschauen(v),process.env.BERGFRIED_TEST?1500:15000)});
app.on('second-instance',()=>{if(fenster){if(fenster.isMinimized())fenster.restore();fenster.focus()}});app.on('window-all-closed',()=>app.quit());
