// Explicit activation of a fully installed PWA update. Never reload a working session automatically.
export function createUpdateCoordinator(container,{onChange=()=>{},reload=()=>{}}={}){
 let registration=null,waiting=null,requested=false,changed=false,checking=false,timer=null,hadController=!!container.controller;
 const watched=new WeakSet();
 const snapshot=()=>({ready:!!waiting||changed,checking,applying:requested});
 const emit=()=>onChange(snapshot());
 function watch(worker){if(!worker||watched.has(worker))return;watched.add(worker);const state=()=>{if(worker.state==='installed'&&container.controller){waiting=registration?.waiting||worker;emit()}else if(worker.state==='redundant'&&waiting===worker){waiting=null;emit()}};worker.addEventListener('statechange',state);state()}
 function inspect(){if(registration?.waiting&&container.controller){waiting=registration.waiting;emit()}watch(registration?.installing)}
 container.addEventListener('controllerchange',()=>{clearTimeout(timer);waiting=null;if(requested){reload();return}if(hadController&&container.controller)changed=true;hadController=!!container.controller;emit()});
 async function start(){registration=await container.register('./sw.js',{updateViaCache:'none'});registration.addEventListener('updatefound',inspect);inspect();return snapshot()}
 async function check(){if(!registration||checking||requested)return snapshot();checking=true;emit();try{await registration.update();inspect();return snapshot()}finally{checking=false;emit()}}
 function apply(){if(requested||(!waiting&&!changed))return false;requested=true;emit();if(changed&&!waiting){reload();return true}try{waiting.postMessage({type:'OS_ACTIVATE_UPDATE'});timer=setTimeout(()=>{requested=false;emit()},15000);return true}catch{requested=false;emit();return false}}
 return {start,check,apply,snapshot};
}
