'use strict';
const RememberSave=(()=>{
  const reasons={
    space:'There is not enough room for this in Remember.',
    blocked:'The browser is not letting Remember save on this tablet.',
    check:'The tablet did not confirm the save.',
    unchanged:'Remember checked again. The change was not there.',
    unknown:'Remember could not tell why.',
    changed:'The saved board changed while this page was open.',
    unreadable:'Remember could not read the board already on this tablet.',
    notesFull:'Your notepad already has 12 notes.',
    plansFull:'Your plan list already has 40 plans.',
    denied:'Remember does not have permission to use the microphone.',
    noMic:'Remember could not find a microphone.',
    mic:'The microphone could not start.',
    empty:'The microphone did not record any sound.',
    file:'Remember could not read that file.'
  };
  const error=code=>Object.assign(new Error(code),{saveCode:code});
  function code(e){if(Object.hasOwn(reasons,e?.saveCode))return e.saveCode;
    if(['QuotaExceededError','NS_ERROR_DOM_QUOTA_REACHED'].includes(e?.name))return 'space';
    if(['SecurityError','NotAllowedError'].includes(e?.name))return 'blocked';
    return 'unknown';}
  // Read back the exact payload. A non-throwing setItem is not proof of a save.
  function channel(getStore,key){
    let previous,attempt,locked=false;
    return {read(){const raw=getStore().getItem(key);previous=raw;return raw;},
      protect(){locked=true;},
      write(text){if(locked)throw error('unreadable');const store=getStore(),before=store.getItem(key);
        if(before!==previous&&!(previous===undefined&&before===null)){
          if(attempt===text&&before===text){previous=text;attempt=undefined;return;}
          throw error('changed');
        }
        attempt=text;store.setItem(key,text);
        let after;try{after=store.getItem(key);}catch{throw error('check');}
        if(after!==text)throw error(after===before?'unchanged':'check');
        previous=text;attempt=undefined;
      }};
  }
  return {channel,code,error,reasons};
})();if(typeof module!=='undefined')module.exports=RememberSave;
