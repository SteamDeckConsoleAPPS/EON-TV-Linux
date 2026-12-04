'use strict';
const fs=require('node:fs'),path=require('node:path'),os=require('node:os');
const {readEntry,viewport,navigationAllowed}=require('./entry.cjs');
const {installGamepadInput}=require('./gamepad-input.cjs');
const {installLinuxPlatform}=require('./linux-platform.cjs');
const {preparePlaybackRuntime}=require('./playback-runtime.cjs');
const project=require('../../package.json'),spec=require('../../scripts/runtime.json');
function privateDirectory(dir){fs.mkdirSync(dir,{recursive:true,mode:0o700});const st=fs.lstatSync(dir);if(!st.isDirectory()||st.isSymbolicLink()||st.uid!==process.getuid())throw Error('PRIVATE_PATH_INVALID');fs.chmodSync(dir,0o700);return dir;}
function writePrivate(file,data){fs.writeFileSync(file,data,{mode:0o600});fs.chmodSync(file,0o600);}
function check(){const entry=readEntry(path.resolve(__dirname,'../../build/runtime-entry.json'));return{frontend:entry.frontend,assetIntegrity:'verified',runtimeRequired:spec.version,scope:'original-tv-ui-prototype',playbackVerified:false};}
async function launch(){
 process.umask(0o077);
 const {app,BrowserWindow,WebContentsView,session,components}=require('electron');app.enableSandbox();
 const entry=readEntry(path.resolve(__dirname,'../../build/runtime-entry.json'));
 const state=privateDirectory(path.join(process.env.XDG_CONFIG_HOME||path.join(os.homedir(),'.config'),project.name));
 app.setName(project.description.replace(' original-TV compatibility prototype',''));app.setPath('userData',privateDirectory(path.join(state,'chromium')));app.setPath('crashDumps',privateDirectory(path.join(state,'crash-dumps')));
 app.commandLine.appendSwitch('disable-logging');app.commandLine.appendSwitch('log-level','3');app.commandLine.appendSwitch('disable-crash-reporter');
 if(!app.requestSingleInstanceLock()){app.quit();return;}
 let window,view;app.on('second-instance',()=>{if(window&&!window.isDestroyed()){window.show();window.focus();}});app.on('window-all-closed',()=>app.quit());
 await app.whenReady();
 if(process.versions.electron!==spec.electronVersion||!components)throw Error('CONTENT_RUNTIME_REQUIRED');
 const drm=await preparePlaybackRuntime({components,configDir:app.getPath('userData'),runtimeVersion:process.versions.electron});
 if(drm.status==='restart-required'){app.exit(75);return;}if(drm.status!=='ready')throw Error('PLAYBACK_RUNTIME_UNAVAILABLE');
 const preload=path.join(state,'controller-preload.cjs');writePrivate(preload,"const{contextBridge}=require('electron');contextBridge.executeInMainWorld({func:"+installLinuxPlatform.toString()+",args:["+JSON.stringify({kernel:os.release()})+"]});contextBridge.executeInMainWorld({func:"+installGamepadInput.toString()+"});\n");
 const diagnostics={navigation:[],networkErrors:[],console:[],rendererGone:null};
 function record(){writePrivate(path.join(state,'runtime-diagnostics.json'),JSON.stringify(diagnostics,null,2));}
 function safeLocation(value){try{const u=new URL(value);return{origin:u.origin,path:u.pathname};}catch{return null;}}
 const profile=session.fromPartition('persist:'+project.name);profile.setPermissionRequestHandler((_wc,name,callback)=>callback(['fullscreen','mediaKeySystem'].includes(name)));profile.setPermissionCheckHandler((_wc,name)=>['fullscreen','mediaKeySystem'].includes(name));profile.on('will-download',event=>event.preventDefault());
 profile.webRequest.onErrorOccurred({urls:['<all_urls>']},details=>{if(diagnostics.networkErrors.length<32){diagnostics.networkErrors.push({location:safeLocation(details.url),code:details.error,type:details.resourceType});record();}});
 window=new BrowserWindow({width:1280,height:752,minWidth:640,minHeight:360,title:app.getName(),backgroundColor:'#000',autoHideMenuBar:true,fullscreen:process.argv.includes('--fullscreen'),webPreferences:{sandbox:true,contextIsolation:true,nodeIntegration:false,webviewTag:false,devTools:false}});window.setMenu(null);
 view=new WebContentsView({webPreferences:{preload,session:profile,sandbox:true,contextIsolation:true,nodeIntegration:false,webviewTag:false,webSecurity:true,allowRunningInsecureContent:false,devTools:false,autoplayPolicy:'user-gesture-required'}});window.contentView.addChildView(view);
 const wc=view.webContents;wc.setWindowOpenHandler(()=>({action:'deny'}));wc.on('will-attach-webview',event=>event.preventDefault());
 wc.on('console-message',(event,_level,message)=>{event.preventDefault();const text=typeof event.message==='string'?event.message:typeof message==='string'?message:'';if(diagnostics.console.length<32){const missing=text.match(/(?:ReferenceError:\s*)?([A-Za-z_$][\w$]{0,80}) is not defined/);diagnostics.console.push({level:event.level||null,errorTypes:['ReferenceError','TypeError','SyntaxError','SecurityError'].filter(x=>text.includes(x)),missingGlobal:missing?missing[1]:null,apis:['PalmSystem','PalmServiceBridge','webOS','webOSSystem','luna','indexedDB'].filter(x=>text.includes(x))});record();}});
 for(const name of ['will-navigate','will-redirect'])wc.on(name,(event,url)=>{const target=typeof url==='string'?url:event.url,allowed=navigationAllowed(target,entry);if(diagnostics.navigation.length<32){diagnostics.navigation.push({name,location:safeLocation(target),allowed});record();}if(!allowed)event.preventDefault();});
 wc.on('did-navigate',(_event,url)=>{if(diagnostics.navigation.length<32){diagnostics.navigation.push({name:'did-navigate',location:safeLocation(url),allowed:true});record();}});
 wc.on('render-process-gone',(_event,details)=>{diagnostics.rendererGone={reason:details.reason,exitCode:details.exitCode};record();});
 function layout(){if(window.isDestroyed()||wc.isDestroyed())return;const[w,h]=window.getContentSize(),v=viewport(w,h);view.setBounds(v.bounds);wc.setZoomFactor(v.zoomFactor);}
 function keyboard(event,input){if(input.type==='keyDown'&&input.key==='F11'){event.preventDefault();window.setFullScreen(!window.isFullScreen());}}
 wc.on('before-input-event',keyboard);window.webContents.on('before-input-event',keyboard);for(const name of ['resize','enter-full-screen','leave-full-screen'])window.on(name,layout);wc.on('did-finish-load',layout);
 window.on('closed',()=>{if(!wc.isDestroyed())wc.close();});layout();await wc.loadURL(entry.url);layout();wc.focus();
 const delayArg=process.argv.find(arg=>arg.startsWith('--capture-after-ms='));
 if(delayArg){const delay=Number(delayArg.split('=')[1]);if(!Number.isInteger(delay)||delay<1000||delay>120000)throw Error('CAPTURE_ARGUMENT_INVALID');setTimeout(async()=>{if(wc.isDestroyed())return;try{writePrivate(path.join(state,'visual-proof.png'),(await wc.capturePage()).toPNG());const status=await wc.executeJavaScript("({location:{origin:location.origin,path:location.pathname},services:window.__eonLinuxBridgeCalls||[],body:!!document.body,elements:document.querySelectorAll('*').length,video:[...document.querySelectorAll('video')].map(v=>({ready:v.readyState,width:v.videoWidth,height:v.videoHeight,error:v.error?.code??null})),viewport:[innerWidth,innerHeight],buttons:document.querySelectorAll('[role=button],button').length})");writePrivate(path.join(state,'ui-status.json'),JSON.stringify(status,null,2));}catch{writePrivate(path.join(state,'capture-failed.txt'),'CAPTURE_FAILED\n');}},delay).unref();}
}
module.exports={check};
if(process.argv.includes('--check')){try{console.log(JSON.stringify(check()));}catch{console.error('ENTRY_CHECK_FAILED');process.exitCode=78;}}else if(process.type==='browser')launch().catch(()=>{process.stderr.write('TV_HOST_START_FAILED\n');require('electron').app.exit(78);});
