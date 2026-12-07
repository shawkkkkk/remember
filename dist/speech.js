'use strict';
// Reading is one-way. This module never opens a microphone or requests a remote voice.
function readPref(){return model.speechPrefs?.[language]||{};}
function readVoices(){return window.speechSynthesis?.getVoices()||[];}
function readRate(p){return p==='slow' ? 0.86 : 1;}
function readAloud(message,pref=readPref(),fallback=()=>notice(T('audioMissing'))){
 const synth=window.speechSynthesis,v=L.voice(language,readVoices(),pref.id);if(!v||!window.SpeechSynthesisUtterance){fallback();return;}
 const utterance=new window.SpeechSynthesisUtterance(message);
 utterance.voice=v;utterance.lang=v.lang;utterance.rate=readRate(pref.pace);
 utterance.onerror=e=>{if(!['canceled','interrupted'].includes(e.error))fallback();};
 try{synth.speak(utterance);}catch{fallback();}
}
function voiceOptions(all){return '<option value="">'+esc(T('automaticVoice'))+'</option>'+all.map(v=>'<option value="'+esc(L.voiceKey(v))+'">'+esc(v.name+' · '+v.lang)+'</option>').join('');}
function speechSetup(){return '<details id="speech-settings"><summary>'+esc(T('speechSettings'))+'</summary><label>'+esc(T('speechSettings'))+'<select id="read-voice"></select></label><label>'+esc(T('pace'))+'<select id="read-pace"><option value="usual">'+esc(T('usualPace'))+'</option><option value="slow" '+(readPref().pace==='slow'?'selected':'')+'>'+esc(T('slowerPace'))+'</option></select></label><p id="voice-availability" role="status"></p><div class="row">'+btn(T('tryVoice'),'preview-voice','sound')+btn(T('stop'),'stop','stop')+btn(T('useVoice'),'apply-voice',null,'primary')+'</div></details>';}
function fillVoices(){
 const field=$('#read-voice');if(!field)return;const all=L.localVoices(language,readVoices()),id=field.dataset.ready?field.value:readPref().id;
 field.innerHTML=voiceOptions(all);field.value=all.some(v=>L.voiceKey(v)===id)?id:'';
 if(all.length)field.dataset.ready='1';field.disabled=!all.length;
 $('#voice-availability').textContent=all.length?'':T('audioMissing');
 $('#speech-settings [data-do="preview-voice"]').disabled=!all.length;
}
function voiceAction(action){const pref={id:$('#read-voice').value,pace:$('#read-pace').value==='slow'?'slow':'usual'};
 if(action==='preview-voice'){stopSound();readAloud(T('samplePhrase'),pref);return;}
 if(attempt(m=>{m.speechPrefs={...m.speechPrefs,[language]:pref};},'speechPrefs'))notice(T('saved'));
}
window.speechSynthesis?.addEventListener?.('voiceschanged',fillVoices);
