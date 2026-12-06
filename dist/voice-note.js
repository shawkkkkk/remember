'use strict';
// Foreground only. There is no speech detection and silence is never an event.
const RememberVoiceNote=(()=>{
  const minute=60000;
  function create({getStream,makeRecorder,write,notify=()=>{},clock=()=>Date.now(),later=setTimeout,clear=clearTimeout}){
    let state='idle',reason='',due=0,startTime=0,elapsed=0,serial=0,timer,active=null,draft=null,message='';
    const view=()=>({state,reason,message,elapsed:state==='recording'?Math.max(0,clock()-startTime):elapsed,remaining:state==='recording'?Math.max(0,due-clock()):0,draft});
    const emit=()=>notify(view());
    const release=s=>{for(const t of s?.getTracks()||[])try{t.stop()}catch{}};
    function arm(){clear(timer);timer=later(()=>{if(state==='recording')stop('limit');},Math.max(0,due-clock()));}
    function extend(){if(state!=='recording')return;due+=minute;arm();message='One more minute added.';emit();}
    async function save(){
      if(!draft||state==='saving')return;
      state='saving';message='Saving your note…';emit();
      try{await write(draft);draft=null;state='saved';message=reason==='limit'?'Time is up. Your note was saved.':reason==='interrupted'?'Recording stopped. Your note was saved.':'Your voice note was saved.';}
      catch{state='unsaved';message='Not saved. Your recording is here while this page stays open. Try saving again or download a copy.';}emit();
    }
    function discard(){if(state!=='unsaved')return;draft=null;state='idle';message='Unsaved recording removed.';emit();}
    function stop(why='manual'){
      if(state==='requesting'){serial++;state='idle';message='Microphone request canceled.';emit();return;}
      if(state!=='recording')return;
      elapsed=Math.max(0,clock()-startTime);clear(timer);state='finishing';reason=why;message='Finishing recording…';emit();
      const a=active;
      try{if(a.r.state!=='inactive')a.r.stop();}catch{a.finish();}
      release(a.stream);
    }
    async function start(){
      if(!['idle','saved','unavailable'].includes(state))return;
      const turn=++serial;elapsed=0;reason='';state='requesting';message='Waiting for microphone permission…';emit();let stream;
      try{
        stream=await getStream();if(turn!==serial){release(stream);return;}
        const r=makeRecorder(stream),parts=[];let ended=false;
        const finish=()=>{
          if(ended)return;ended=true;clear(timer);release(stream);active=null;
          if(state==='recording'){elapsed=Math.max(0,clock()-startTime);reason='interrupted';}
          const blob=new Blob(parts,{type:r.mimeType||parts[0]?.type||'audio/webm'});
          if(!blob.size){state='unavailable';message='No audio was captured. Try again or write a note below.';emit();return;}
          draft={blob,ms:elapsed,created:startTime};state='ready';void save();
        };
        active={r,stream,finish};r.ondataavailable=e=>{if(e.data?.size)parts.push(e.data);};r.onstop=finish;
        r.onerror=()=>stop('interrupted');for(const t of stream.getTracks())t.addEventListener?.('ended',()=>stop('interrupted'),{once:true});
        r.start(1000);startTime=clock();due=startTime+minute;state='recording';message='Recording. Take your time.';arm();emit();
      }catch{release(stream);if(turn===serial){clear(timer);active=null;state='unavailable';message='Microphone unavailable. Allow microphone access, try again, or write a note below.';emit();}}
    }
    return {start,stop,extend,save,discard,view};
  }
  return {create,minute};
})();if(typeof module!=='undefined')module.exports=RememberVoiceNote;
