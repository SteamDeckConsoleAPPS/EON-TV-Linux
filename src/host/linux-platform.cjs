'use strict';
// EON's original platform startup requires asynchronous metadata callbacks.
// Values describe this Linux compatibility host; no LG identity or TV DRM
// service is supplied. Unknown/privileged service methods fail explicitly.
function installLinuxPlatform(metadata){
 const calls=[];Object.defineProperty(window,'__eonLinuxBridgeCalls',{value:calls,configurable:true});
 class LinuxServiceBridge{
  constructor(){this.onservicecallback=null;this.timer=null;}
  cancel(){if(this.timer!==null)clearTimeout(this.timer);this.timer=null;}
  call(uri,parameters){
   this.cancel();let value={returnValue:false,errorCode:-1,errorText:'LINUX_SERVICE_UNSUPPORTED'};
   if(typeof uri==='string'&&calls.length<32)calls.push(uri.split('?')[0]);
   if(uri==='luna://com.webos.service.tv.systemproperty/getSystemInfo')value={returnValue:true,modelName:'Linux compatibility host',firmwareVersion:metadata.kernel,sdkVersion:'0.0.0',UHD:'false'};
   else if(uri==='luna://com.webos.service.connectionmanager/getStatus')value={returnValue:true,isInternetConnectionAvailable:navigator.onLine,wired:{state:navigator.onLine?'connected':'disconnected',ipAddress:'',method:'unknown',netmask:'',dns1:'',dns2:'',gateway:''},wifi:{state:'disconnected'}};
   this.timer=setTimeout(()=>{this.timer=null;if(typeof this.onservicecallback==='function')this.onservicecallback(JSON.stringify(value));},0);
  }
 }
 Object.defineProperty(window,'PalmServiceBridge',{value:LinuxServiceBridge,configurable:true});
 // Empty launch arguments preserve the original no-deep-link path.
 Object.defineProperty(window,'PalmSystem',{value:Object.freeze({identifier:'eon linux-host',launchParams:'{}',deviceInfo:JSON.stringify({modelName:'Linux compatibility host',modelNameAscii:'Linux compatibility host',platformVersion:'0.0.0',platformVersionMajor:'0',platformVersionMinor:'0',platformVersionDot:'0',screenWidth:1920,screenHeight:1080}),stageReady(){},platformBack(){window.history.back();}}),configurable:true});
 return{installed:true,identity:'linux',drmBridge:false};
}
module.exports={installLinuxPlatform};
