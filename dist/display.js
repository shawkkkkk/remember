'use strict';
(() => {
  const root=document.documentElement, dialog=document.getElementById('display-panel'), open=document.getElementById('display-open'), done=document.getElementById('display-done'), status=document.getElementById('display-status');
  const key='remember-display-v1', sizes=['standard','large','extra'], finishes=['glass','solid'];
  const preferSolid=matchMedia('(prefers-reduced-transparency: reduce), (prefers-contrast: more), (forced-colors: active)');
  let pref={size:'standard',finish:'glass'};
  try{const raw=JSON.parse(localStorage.getItem(key)||'{}');if(sizes.includes(raw.size))pref.size=raw.size;if(finishes.includes(raw.finish))pref.finish=raw.finish;}catch{}
  function apply(){root.dataset.text=pref.size;const effective=preferSolid.matches?'solid':pref.finish;root.dataset.finish=effective;
    for(const r of dialog.querySelectorAll('input')){r.checked=r.value===(r.name==='text-size'?pref.size:effective);r.disabled=r.name==='finish'&&r.value==='glass'&&preferSolid.matches;}
    status.textContent=preferSolid.matches?'Your device settings use a solid appearance.':'';}
  apply();
  if(preferSolid.addEventListener)preferSolid.addEventListener('change',apply);else if(preferSolid.addListener)preferSolid.addListener(apply);
  dialog.addEventListener('change',e=>{const r=e.target;if(r.name==='text-size'&&sizes.includes(r.value))pref.size=r.value;else if(r.name==='finish'&&finishes.includes(r.value))pref.finish=r.value;else return;apply();try{localStorage.setItem(key,JSON.stringify(pref));}catch{status.textContent='These settings apply until this page is closed.';}});
  open.addEventListener('click',()=>{if(!dialog.open)dialog.showModal();});
  done.addEventListener('click',()=>dialog.close());dialog.addEventListener('close',()=>open.focus());
  document.getElementById('skip').addEventListener('click',e=>{e.preventDefault();document.getElementById('main').focus();});
})();
