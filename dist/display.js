'use strict';
(() => {
  const root=document.documentElement, dialog=document.getElementById('display-panel'), open=document.getElementById('display-open'), done=document.getElementById('display-done'), status=document.getElementById('display-status');
  const key='remember-display-v1', sizes=['standard','large','extra'], finishes=['glass','solid'];
  const preferSolid=matchMedia('(prefers-reduced-transparency: reduce), (prefers-contrast: more), (forced-colors: active)');
  const ch=RememberSave.channel(()=>window.localStorage,key), hear=document.getElementById('display-hear');
  let pref={size:'standard',finish:'glass',speakErrors:false},failure='',allowAuto=false;
  try{const raw=JSON.parse(ch.read()||'{}');if(sizes.includes(raw.size))pref.size=raw.size;if(finishes.includes(raw.finish))pref.finish=raw.finish;pref.speakErrors=raw.speakErrors===true;}catch{}
  function apply(){root.dataset.text=pref.size;const effective=preferSolid.matches?'solid':pref.finish;root.dataset.finish=effective;
    for(const r of dialog.querySelectorAll('input')){r.checked=r.name==='speak-errors'?(allowAuto&&pref.speakErrors):r.value===(r.name==='text-size'?pref.size:effective);r.disabled=(r.name==='speak-errors'&&!allowAuto)||r.name==='finish'&&r.value==='glass'&&preferSolid.matches;}
    status.textContent=failure?('Your display choice '+(failure==='check'?'could not be confirmed.':'was not saved.')+' '+RememberSave.reasons[failure]+' It works for now.'):preferSolid.matches?'Your device settings use a solid appearance.':'';if(language!=='en')status.textContent=failure?T(failure==='check'?'maybe':'unsaved')+'. '+T(failure):preferSolid.matches?T('solid'):'';hear.hidden=!failure;}
  apply();window.addEventListener('remember-locale',e=>{allowAuto=e.detail===true;apply();});
  if(preferSolid.addEventListener)preferSolid.addEventListener('change',apply);else if(preferSolid.addListener)preferSolid.addListener(apply);
  dialog.addEventListener('change',e=>{const r=e.target;if(r.name==='text-size'&&sizes.includes(r.value))pref.size=r.value;else if(r.name==='finish'&&finishes.includes(r.value))pref.finish=r.value;else if(r.name==='speak-errors')pref.speakErrors=r.checked;else return;try{ch.write(JSON.stringify(pref));failure='';}catch(err){failure=RememberSave.code(err);}apply();window.dispatchEvent(new CustomEvent('remember-display-save',{detail:failure}));});
  hear.onclick=()=>window.dispatchEvent(new Event('remember-display-hear'));
  open.addEventListener('click',()=>{if(!dialog.open)dialog.showModal();});
  done.addEventListener('click',()=>dialog.close());dialog.addEventListener('close',()=>open.focus());
  document.getElementById('skip').addEventListener('click',e=>{e.preventDefault();document.getElementById('main').focus();});
})();
