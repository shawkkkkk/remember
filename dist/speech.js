'use strict';
// Reading is one-way. This module never opens a microphone or requests a remote voice.
function readPref(){return model.speechPrefs?.[language]||{};}
function tabletEnabled(){return readPref().allowTablet===true;}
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
function greetingSetup(){return '<details id="greeting-settings"><summary>'+esc(T('greetingClip'))+'</summary><p>'+esc(T('greetingTip'))+'</p>'+btn(T('record'),'record-greeting','mic')+'<label>'+esc(T('voiceClip'))+'<input id="greeting-file" type="file" accept="audio/*"></label><p role="status" id="greetingclip">'+(pending.greeting?esc(T('saveGreeting')):'')+'</p><div class="row">'+btn(T('play'),'preview-greeting','sound')+btn(T('stop'),'stop','stop')+btn(T('saveGreeting'),'apply-greeting',null,'primary')+(model.greetingAudio?btn(T('remove'),'remove-greeting'):'')+'</div></details>';}
async function handleGreeting(action){
 const field=$('#greeting-file'),f=field?.files[0];if(!field||rec)return;
 if(action==='remove-greeting'){if(confirm(T('confirmRemove'))&&attempt(m=>{delete m.greetingAudio;},'greeting')){stopSound();delete pending.greeting;keepOpen();notice(T('saved'));}return;}
 if(f&&(!f.type.startsWith('audio/')||!f.size||f.size>850000)){report('greeting','file',{next:language==='en'?'Choose a short audio file under 850 KB.':T('voiceClip')});return;}
 let audio;try{audio=f?await toURL(f):pending.greeting;}catch{report('greeting','file');return;}
 if(!field.isConnected)return;
 if(action==='preview-greeting'){stopSound();if(audio||model.greetingAudio)playClip(audio||model.greetingAudio);else $('#greetingclip').textContent=T('missingClip');return;}
 if(!audio){$('#greetingclip').textContent=T('missingClip');return;}
 pending.greeting=audio;if(attempt(m=>m.greetingAudio=audio,'greeting')){delete pending.greeting;keepOpen();notice(T('saved'));}
}
function speechSetup(){return greetingSetup()+'<details id="speech-settings"><summary>'+esc(T('speechSettings'))+'</summary><label><input type="checkbox" id="allow-tablet" '+(tabletEnabled()?'checked':'')+'> '+esc(T('useTablet'))+'</label><label>'+esc(T('speechSettings'))+'<select id="read-voice"></select></label><label>'+esc(T('pace'))+'<select id="read-pace"><option value="usual">'+esc(T('usualPace'))+'</option><option value="slow" '+(readPref().pace==='slow'?'selected':'')+'>'+esc(T('slowerPace'))+'</option></select></label><p id="voice-availability" role="status"></p><div class="row">'+btn(T('tryVoice'),'preview-voice','sound')+btn(T('stop'),'stop','stop')+btn(T('useVoice'),'apply-voice',null,'primary')+'</div></details>';}
function fillVoices(){
 const field=$('#read-voice');if(!field)return;const all=L.localVoices(language,readVoices()),id=field.dataset.ready?field.value:readPref().id;
 field.innerHTML=voiceOptions(all);field.value=all.some(v=>L.voiceKey(v)===id)?id:'';
 if(all.length)field.dataset.ready='1';field.disabled=!all.length;
 $('#voice-availability').textContent=all.length?'':T('audioMissing');
 $('#speech-settings [data-do="preview-voice"]').disabled=!all.length;
}
function voiceAction(action){const pref={allowTablet:$('#allow-tablet').checked===true,id:$('#read-voice').value,pace:$('#read-pace').value==='slow'?'slow':'usual'};
 if(action==='preview-voice'){stopSound();readAloud(T('samplePhrase'),pref);return;}
 if(attempt(m=>{m.speechPrefs={...m.speechPrefs,[language]:pref};},'speechPrefs')){stopSound();window.dispatchEvent(new CustomEvent('remember-locale',{detail:tabletEnabled()}));notice(T('saved'));}
}
window.speechSynthesis?.addEventListener?.('voiceschanged',fillVoices);
