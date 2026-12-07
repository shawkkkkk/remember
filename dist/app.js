'use strict';
const $=s=>document.querySelector(s), main=$('#main'), C=DayCore, KEY='remember-board-v1';
const esc=x=>String(x??'').replace(/[&<>"']/g,k=>({'&':'&amp;','<':'&lt;','>':'&gt;','"':'&quot;',"'":'&#39;'}[k]));
const paths={home:'M3 10l9-7 9 7v11h-6v-7H9v7H3z',sound:'M3 10h4l5-5v14l-5-5H3z M16 8q4 4 0 8m3-11q7 7 0 14',people:'M15 20H2v-2c0-5 13-5 13 0z M12 8a3.5 3.5 0 1 1-7 0 3.5 3.5 0 1 1 7 0z M16 5q6 2 2 7m-1 2q5 0 5 5',things:'M2 14l2-8h3m15 8-2-8h-3M2 14q1-4 8-1l1 1q1-2 2 0l1-1q6-3 8 1-1 8-7 4l-2-4m-2 0-1 4q-7 4-8-4z',note:'M5 3h14v18H5z M9 3v18m3-12h4m-4 4h4',calendar:'M4 5h16v16H4z M4 10h16M8 3v5m8-5v5m-9 6h3m3 0h3',clock:'M21 12a9 9 0 1 1-18 0 9 9 0 1 1 18 0z M12 7v6l4 2',settings:'M3 7h7m4 0h7M3 17h11m4 0h3 M14 7a2 2 0 1 1-4 0 2 2 0 1 1 4 0zm4 10a2 2 0 1 1-4 0 2 2 0 1 1 4 0z',stop:'M6 6h12v12H6z',mic:'M9 6a3 3 0 0 1 6 0v7a3 3 0 0 1-6 0z M5 12a7 7 0 0 0 14 0m-7 7v3m-3 0h6',leaf:'M4 19C1 9 8 4 21 3c0 13-5 18-14 15m-4 3L15 9',sun:'M16 12a4 4 0 1 1-8 0 4 4 0 1 1 8 0z M12 1v3m0 16v3M1 12h3m16 0h3M4 4l2 2m12 12 2 2M4 20l2-2M18 6l2-2'};
const icon=k=>'<svg class="icon" viewBox="0 0 24 24" aria-hidden="true"><path d="'+paths[k]+'"/></svg>';
const btn=(label,action,k,cls='')=>'<button type="button" class="'+cls+'" data-do="'+action+'">'+(k?icon(k):'')+esc(label)+'</button>';
const field=(label,id,v='',extra='')=>'<label>'+esc(label)+'<input id="'+id+'" value="'+esc(v)+'" '+extra+'></label>';
let model,timer,voiceAudio=null,rec=null,recordReq=0,route='home',level=0,lastMinute='',initialIssue='',writtenDraft='';
const S=RememberSave,board=S.channel(()=>window.localStorage,KEY),issues=new Map();
function blankBoard(){return {demo:false,name:'',weather:'',weatherDay:'',plans:[],notes:[],person:{title:'',answer:'',audio:'',photo:''},thing:{title:'',answer:'',second:'',audio:'',photo:''}};}
try{const raw=board.read();if(raw!==null){try{model=JSON.parse(raw);if(!model?.person||!model.thing||!Array.isArray(model.notes)||!Array.isArray(model.plans))throw Error();}catch{board.protect();throw S.error('unreadable');}}else{model=C.seed();board.write(JSON.stringify(model));}}
catch(e){model=blankBoard();initialIssue=S.code(e);}
function notice(t){const n=$('#notice');n.textContent=localNotice(t);if(t===T('audioMissing'))n.insertAdjacentHTML('afterbegin',art('mute')+' ');clearTimeout(timer);timer=setTimeout(()=>$('#notice').textContent='',6500);}
function writeBoard(fn){const next=JSON.parse(JSON.stringify(model));fn(next);board.write(JSON.stringify(next));model=next;clearIssue('startup');}
const subjects={written:'Your written note',voice:'Your voice note',profile:'Your greeting update',plan:'Your plan',person:'Your person card',thing:'Your object card',edit:'Your change',display:'Your display choice',view:'Your language or picture choice',homeStyle:'Your home screen choice',photos:'Your photo change',speechPrefs:'Your reading voice choice'};
function footer(){const f=$('#sample');if(f)f.textContent=issues.size?(language==='en'?'Check the message above':T('message')):model.demo?T('sample'):T('boardLabel');}
function paintIssue(){const issue=[...issues.values()].at(-1),box=$('#save-warning');box.hidden=!issue;footer();syncWrittenCopy();if(!issue)return;
 const c=issueCopy(issue);$('#save-title').innerHTML=art('bad')+' '+esc(c[0]);$('#save-reason').textContent=c[1];$('#save-next').textContent=c[2];
 const a=$('#save-action'),dl=issue.label?.startsWith('Download');a.hidden=!issue.action;a.innerHTML=art(dl?'download':'again')+' '+esc(language==='en'?(issue.label||''):T(dl?'download':'retry'));a.onclick=issue.action||null;
 $('#save-hear').innerHTML=art('hear')+' '+esc(T('volume'));$('#save-hear').setAttribute('aria-label',T('volume'));$('#save-hear').onclick=()=>hearIssue(issue);}
function clearIssue(scope){if(issues.delete(scope))paintIssue();}
function report(scope,code,options={}){if(!Object.hasOwn(S.reasons,code))code='unknown';const subject=subjects[scope]||subjects.edit;
 const title=scope==='startup'?'Remember could not open your board for saving.':code==='check'?subject+' may not have been saved.':subject+' was not saved.';
 const next=options.next||((code==='changed'||code==='unreadable')?'Ask someone you trust for help before closing this page.':'Please try again, or ask someone you trust for help.');
 const previous=issues.get(scope),issue={scope,code,title,next,...options};issue.spoken=previous?.code===code&&previous?.title===title&&previous?.spoken;issues.delete(scope);issues.set(scope,issue);clearTimeout(timer);$('#notice').textContent='';paintIssue();
 if(!document.hidden&&!$('#display-panel').open)$('#save-warning').scrollIntoView({block:'nearest'});maybeSpeak();}
function maybeSpeak(){const i=[...issues.values()].at(-1);if(!i||i.spoken||document.hidden||!$('#speak-errors').checked||rec||['requesting','recording','finishing'].includes(voice.view().state))return;i.spoken=true;hearIssue(i);}
document.addEventListener('visibilitychange',()=>{if(!document.hidden)maybeSpeak();});
function hearIssue(i){stopSound();const fallback=()=>language==='en'?playClip('voice/save-'+i.code+'.mp3'):notice(T('audioMissing'));readAloud(issueCopy(i).join(' '),readPref(),fallback);}
function attempt(fn,scope){try{writeBoard(fn);clearIssue(scope);return true;}catch(e){if(scope==='written')writtenFailure(S.code(e));else report(scope,S.code(e));return false;}}
function syncWrittenCopy(){const button=$('#download-written');if(button)button.hidden=!issues.has('written')||!writtenDraft.trim();}
function downloadWords(){if(!writtenDraft.trim())return;const u=URL.createObjectURL(new Blob([writtenDraft],{type:'text/plain;charset=utf-8'})),a=document.createElement('a');a.href=u;a.download='remember-note.txt';document.body.append(a);a.click();a.remove();setTimeout(()=>URL.revokeObjectURL(u),60000);}
function writtenFailure(code){const limit=code==='notesFull'||code==='changed'||code==='unreadable';report('written',code,{next:'Your words are still in My notepad. Keep this page open.',label:limit?'Download my words':'Try saving my note',action:limit?downloadWords:saveWritten});}
function saveWritten(){const t=writtenDraft.trim();if(!t){clearIssue('written');notice('Write something first.');return;}if(model.notes.length>=12){writtenFailure('notesFull');return;}
 if(attempt(m=>m.notes.unshift({text:t,date:C.dateKey(current()),audio:''}),'written')){writtenDraft='';if(route==='notes')render();notice('Note saved.');}}
function stopSound(){window.speechSynthesis?.cancel();if(voiceAudio){voiceAudio.pause();voiceAudio=null;}document.querySelectorAll('audio').forEach(a=>a.pause());}
const example=C.seed(),audioNames=new Map([[example.thing.answer,'green-bowl'],[example.thing.second,'blue-bag'],['Ask someone with you to look together.','together'],[example.person.title+'. '+example.person.answer,'maya'],['No more plans are listed for today.','no-plan'],...example.plans.map((p,i)=>[p.title+' at '+C.timeLabel(p.time)+'.','plan-'+i])]);
function playClip(src){voiceAudio=new Audio(src);voiceAudio.play().catch(e=>{if(e.name!=='AbortError')notice('Tap the speaker to play the sound again.');});}
function speak(msg,clip,fallback=msg){stopSound();if(clip){playClip(clip);return;}
 const backup=()=>{if(language!=='en'){notice(T('audioMissing'));return;}const file=audioNames.get(fallback)||'not-recorded';playClip('voice/'+file+'.mp3');if(file==='not-recorded')notice(T('audioMissing'));};
 readAloud(msg,readPref(),backup);}
window.speechSynthesis?.getVoices();
const current=()=>new Date(),dayName=d=>new Intl.DateTimeFormat(locale(),{weekday:'long',month:'long',day:'numeric'}).format(d),greet=d=>T(d.getHours()<12?'morning':d.getHours()<18?'afternoon':'evening');
const intro=d=>greet(d)+(model.name?' · '+model.name:'');
function planText(d){const p=C.nextPlan(model.plans,d);return p?fmtMinute(p.time)+' · '+sampleText(p.title):T('none');}
const localWeather=d=>model.weatherDay===C.dateKey(d)?model.weather:'';
function go(r){if(location.hash!=='#'+r)location.hash=r;else render(true);}


function home(){return supportHome();}
const helpText='Ask someone with you to look together.';
function clue(){return level===2?T('help'):sampleText(level===1?model.thing.second:model.thing.answer)||T('missing');}
function cuePage(which){return cueBoard(which);}
function plan(){return planBoard();}
function savedNotes(){return noteList();}
function notes(){return notesBoard();}

function setup(){return careBoard();}
let pending={};
function render(focus=false){const r=location.hash.slice(1);route=['thing','person','plan','notes','setup'].includes(r)?r:'home';main.innerHTML=route==='home'?home():route==='plan'?plan():route==='notes'?notes():route==='setup'?setup():cuePage(route);if(route==='notes'){$('#note').value=writtenDraft;syncVoice();syncWrittenCopy();}chromeBoard();if(route==='setup')fillVoices();paintWallpaper();footer();if(focus){main.focus();window.scrollTo(0,0);}}
function keepOpen(){const open=[...main.querySelectorAll('details')].map(x=>x.open);render();main.querySelectorAll('details').forEach((x,i)=>x.open=open[i]);}
const val=id=>document.getElementById(id).value.trim();
const toURL=file=>new Promise((ok,no)=>{const reader=new FileReader;reader.onload=()=>ok(reader.result);reader.onerror=no;reader.readAsDataURL(file);});
let draftURL='',draftBlob=null;
const voice=RememberVoiceNote.create({
 getStream:()=>{if(!window.MediaRecorder||!navigator.mediaDevices?.getUserMedia)throw Error('unavailable');return navigator.mediaDevices.getUserMedia({audio:true});},
 makeRecorder:stream=>new MediaRecorder(stream,{audioBitsPerSecond:32000}),
 write:async({blob,created})=>{if(model.notes.length>=12)throw S.error('notesFull');let audio;try{audio=await toURL(blob);}catch{throw S.error('file');}const d=new Date(created);
   if(model.notes.length>=12)throw S.error('notesFull');try{writeBoard(m=>m.notes.unshift({text:'',date:C.dateKey(d),time:C.minuteKey(d),audio}));}catch(e){throw S.error(S.code(e));}},
 notify:s=>{if(!s.draft&&draftURL){URL.revokeObjectURL(draftURL);draftURL='';draftBlob=null;}syncVoice();if(s.state==='unsaved')report('voice',s.failure,{next:'Your recording is still here. Keep this page open.',label:'Try saving my recording',action:()=>voice.save()});
   else if(s.state==='unavailable')report('voice',s.failure,{next:'You can try recording again or write a note instead.'});
   else if(s.state==='saved'||s.state==='idle'||s.state==='recording')clearIssue('voice');
   if(s.state==='saved'&&$('#saved-list')){const list=$('#saved-list');list.innerHTML=savedNotes();if(!main.querySelector('[data-do="stop"]'))list.insertAdjacentHTML('afterend',picButton('stop','stop','stop'));}}
});
function syncVoice(){
 if(route!=='notes'||!$('#voice-state'))return;
 const s=voice.view(), b=main.querySelector('[data-do="voice-main"]'),more=main.querySelector('[data-do="voice-extend"]'),recover=$('#voice-recovery');
 const label=T(({requesting:'cancel',recording:'stopSave',finishing:'saving',saving:'saving',unsaved:'retry'})[s.state]||'record');
 if(b.dataset.label!==label){b.dataset.label=label;b.setAttribute('aria-label',label);b.innerHTML=art(({recording:'stop',requesting:'cross',unsaved:'again',saving:'clock',finishing:'clock'})[s.state]||'notes')+'<span class="p-label">'+esc(label)+'</span>';}
 b.disabled=s.state==='finishing'||s.state==='saving';more.hidden=s.state!=='recording';$('#voice-state').innerHTML=stateMessage(s);
 recover.hidden=s.state!=='unsaved';if(!recover.hidden&&s.draft){if(draftBlob!==s.draft.blob){if(draftURL)URL.revokeObjectURL(draftURL);draftBlob=s.draft.blob;draftURL=URL.createObjectURL(draftBlob);}
   const player=recover.querySelector('audio');if(player.getAttribute('src')!==draftURL)player.src=draftURL;const a=$('#voice-download');a.href=draftURL;a.download='remember-voice-note.'+(/mp4/.test(draftBlob.type)?'m4a':/ogg/.test(draftBlob.type)?'ogg':'webm');}
 voiceClock();
}
function voiceClock(){const e=$('#voice-clock');if(!e)return;const s=voice.view();e.hidden=s.state!=='recording';if(!e.hidden){const sec=Math.floor(s.elapsed/1000),mins=Math.round((s.elapsed+s.remaining)/60000);e.textContent=Math.floor(sec/60)+':'+String(sec%60).padStart(2,'0')+' / '+mins+':00';}}
setInterval(voiceClock,1000);
async function photoData(f){if(!['image/jpeg','image/png','image/webp'].includes(f.type)||f.size>12e6)throw Error('Choose a JPEG, PNG or WebP photo under 12 MB.');const url=URL.createObjectURL(f);try{const img=new Image;img.src=url;await img.decode();const scale=Math.min(1,720/Math.max(img.width,img.height)),c=document.createElement('canvas');c.width=Math.max(1,img.width*scale);c.height=Math.max(1,img.height*scale);c.getContext('2d').drawImage(img,0,0,c.width,c.height);return c.toDataURL('image/jpeg',.78);}finally{URL.revokeObjectURL(url);}}
async function record(k,button){if(rec){if(rec.k===k){rec.finish=true;rec.r.stop();}else notice('Finish the current recording first.');return;}
 if(!window.MediaRecorder||!navigator.mediaDevices?.getUserMedia){notice('Recording is unavailable in this browser. In setup you can choose a saved voice clip.');return;}const req=++recordReq;let stream;
try{stream=await navigator.mediaDevices.getUserMedia({audio:true});if(req!==recordReq){stream.getTracks().forEach(t=>t.stop());return;}const r=new MediaRecorder(stream),chunks=[],run={r,k,finish:true};rec=run;const prev=button.innerHTML;button.textContent=T('stop');button.setAttribute('aria-pressed','true');let bounded=setTimeout(()=>{if(r.state!=='inactive')r.stop();},20000);
 r.ondataavailable=e=>chunks.push(e.data);r.onstop=async()=>{clearTimeout(bounded);stream.getTracks().forEach(t=>t.stop());if(rec===run)rec=null;button.innerHTML=prev;button.setAttribute('aria-pressed','false');if(!run.finish||req!==recordReq)return;try{const blob=new Blob(chunks,{type:r.mimeType||'audio/webm'});if(!blob.size||blob.size>850000)throw Error('Recording too large or empty. Try a shorter message.');const audio=await toURL(blob);if(req!==recordReq)return;{pending[k]=audio;document.getElementById(k+'clip').textContent=T('saveCard');}}catch(err){notice(err.message);}};r.start();}catch{stream?.getTracks().forEach(t=>t.stop());rec=null;notice('Microphone unavailable. Check browser permission or use a saved voice clip.');}}
function cancelRecording(){recordReq++;if(rec){rec.finish=false;if(rec.r.state!=='inactive')rec.r.stop();}}
window.onhashchange=()=>{stopSound();voice.stop('interrupted');cancelRecording();pending={};level=0;render(true);if(route==='thing'||route==='person')replay();};
function replay(){if(route==='thing')speak(clue(),level===0?model.thing.audio:'',level===2?helpText:level===1?model.thing.second:model.thing.answer);else if(route==='person')speak([model.person.title,sampleText(model.person.answer)].filter(Boolean).join('. '),model.person.audio,[model.person.title,model.person.answer].filter(Boolean).join('. '));}
async function act(a,b){if(a==='stop'){stopSound();return;}if(a==='apply-voice'||a==='preview-voice'){if(rec){notice('Finish the recording first.');return;}voiceAction(a);return;}if(a==='listenDay'){const d=current(),p=C.nextPlan(model.plans,d);speak([intro(d),dayName(d),fmtTime(d),planText(d),localWeather(d)].filter(Boolean).join('. '),'',p?p.title+' at '+C.timeLabel(p.time)+'.':'No more plans are listed for today.');return;}if(a.startsWith('playnote:')){const n=model.notes[+a.split(':')[1]];if(n)speak(n.text,n.audio);return;}if(a.startsWith('speakplan:')){const p=C.todayPlans(model.plans,current())[+a.split(':')[1]];if(p)speak(fmtMinute(p.time)+'. '+sampleText(p.title),p.audio||'',p.title+' at '+C.timeLabel(p.time)+'.');return;}
 if(/^(apply-home|apply-photos|print-talk|photo-prev|photo-next|remove-pic|pick-photo:\d+|answer:(yes|no|unsure))$/.test(a)){if(rec){notice('Finish the recording first.');return;}if(b.disabled)return;b.disabled=true;try{await supportAction(a);}finally{b.disabled=false;}return;}
 const scope=a==='profile'?'profile':a==='addplan'?'plan':a.startsWith('save-')?a.slice(5):a;const save=fn=>attempt(fn,scope);
 if(a==='voice-main'){const s=voice.view().state;if(s==='unsaved')await voice.save();else if(s==='recording'||s==='requesting')voice.stop();else if(model.notes.length>=12)report('voice','notesFull',{next:'Recording has not started. Remove an old note first.'});else{stopSound();await voice.start();}return;}
 if(a==='voice-extend'){voice.extend();return;}if(a==='voice-discard'){if(confirm(language==='en'?'Discard the unsaved recording?':T('confirmDiscard')))voice.discard();return;}
 if(a==='blank'&&!['idle','saved','unavailable'].includes(voice.view().state)){notice('Return to My notepad and finish or discard your recording first.');return;}
 if(a==='another'){level=C.nextClue(level,Boolean(model.thing.second));render(true);replay();return;}if(a==='replay'){replay();return;}
 if(a.startsWith('record-')){await record(a.slice(7),b);return;}if(rec){notice('Finish the recording first.');return;}
 if(['home','plan','thing','person','notes','setup'].includes(a)){go(a);return;}
 if(a==='profile'){if(save(m=>{m.name=val('who');m.weather=val('weather');m.weatherDay=C.dateKey(current());}))notice('Greeting and weather saved.');}
 if(a==='addplan'){const date=val('when'),time=val('at'),title=val('what');if(!date||!time||!title){notice('Choose a date, time and plan.');return;}if(model.plans.length>=40){report('plan','plansFull',{next:'Remove an old plan before adding another one.'});return;}const form=$('#plan-audio'),file=$('#plan-photo').files[0],sound=form.files[0];if(sound&&(!sound.type.startsWith('audio/')||sound.size>850000)){report('plan','file',{next:language==='en'?'Choose an audio file smaller than 850 KB, then try again.':T('voiceClip')});return;}const photo=file?await photoData(file):'',audio=sound?await toURL(sound):'';if(!form.isConnected)return;if(save(m=>m.plans.push({date,time,title,...(photo?{photo}:{}),...(audio?{audio}:{})}))){keepOpen();notice('Plan saved.');}}
 if(a.startsWith('rmplan:')&&confirm(language==='en'?'Remove this plan?':T('confirmRemove'))){if(save(m=>m.plans.splice(+a.split(':')[1],1)))keepOpen();}
 if(a==='newnote'){writtenDraft=$('#note').value;saveWritten();}if(a==='download-written')downloadWords();
 if(a.startsWith('rmnote:')&&confirm(language==='en'?'Remove this note?':T('confirmRemove'))){if(save(m=>m.notes.splice(+a.split(':')[1],1)))render();}
 if(a.startsWith('saynote:'))speak(model.notes[+a.split(':')[1]].text);
 if(a.startsWith('save-')){const k=a.slice(5),t={...model[k],title:val(k+'title'),answer:val(k+'answer')};if(!t.title||!t.answer){notice('Add a name and a short answer first.');return;}if(k==='thing')t.second=val('thingsecond');const im=document.getElementById(k+'photo').files[0],au=document.getElementById(k+'audio').files[0];if(au&&(!au.type.startsWith('audio/')||au.size>850000))throw Error('Choose a short audio file under 850 KB.');if(im)t.photo=await photoData(im);if(au)t.audio=await toURL(au);else if(pending[k])t.audio=pending[k];if(save(m=>m[k]=t)){delete pending[k];keepOpen();notice('Card saved.');}}
 if(a.startsWith('clear-')&&confirm(language==='en'?'Remove the photo and voice clip from this card?':T('confirmRemove'))){const k=a.slice(6);if(save(m=>{m[k].audio='';m[k].photo='';})){delete pending[k];keepOpen();}}
 if(a==='blank'&&confirm(language==='en'?'Erase the current board, photos and recordings on this tablet? This cannot be undone.':T('eraseConfirm'))){if(save(m=>Object.assign(m,{album:[],photoIndex:0,homeMode:'tiles',photoWidget:false,paperType:'plain',paperImage:'',paperColor:'',speechPrefs:{},demo:false,name:'',weather:'',weatherDay:'',plans:[],notes:[],person:{title:'',answer:'',audio:'',photo:''},thing:{title:'',answer:'',second:'',audio:'',photo:''}}))){pending={};render(true);notice('Blank board ready.');}}}
main.addEventListener('change',setupChange);
main.addEventListener('input',e=>{if(e.target.id==='note'){writtenDraft=e.target.value;if(!writtenDraft.trim())clearIssue('written');}});
main.onclick=e=>{const b=e.target.closest('[data-do]');if(b)act(b.dataset.do,b).catch(err=>{if(b.dataset.do.startsWith('save-'))report(b.dataset.do.slice(5),'file',{next:err.message?.startsWith('Choose')?err.message:'Choose the file again, then save the card.'});else if(b.dataset.do==='apply-home'||b.dataset.do==='apply-photos'){report(b.dataset.do==='apply-home'?'homeStyle':'photos','file',{next:language==='en'?'Choose a JPEG, PNG, or WebP photo under 12 MB, then try again.':T('choosePhoto')});}else if(b.dataset.do==='addplan')report('plan','file');else notice('Could not complete that action.');});};$('#setup').onclick=()=>go('setup');
window.addEventListener('remember-display-save',e=>{if(e.detail)report('display',e.detail,{next:'Your choice works for now. It may change when you close this page.'});else clearIssue('display');});
window.addEventListener('remember-display-hear',()=>{const i=issues.get('display');if(i)hearIssue(i);});
function tick(){const d=current(),key=C.dateKey(d)+C.minuteKey(d);if(key!==lastMinute){lastMinute=key;if(route==='home'){if(['photo','talk'].includes(modeOf(model)))return;const previous=document.activeElement?.dataset?.do;render();if(previous)main.querySelector('[data-do="'+previous+'"]')?.focus({preventScroll:true});}else if(route==='plan')render();}}
window.addEventListener('pagehide',()=>{voice.stop('interrupted');cancelRecording();stopSound();});document.addEventListener('visibilitychange',()=>{if(document.hidden){voice.stop('interrupted');cancelRecording();stopSound();}else tick();});initViewPicker();render();lastMinute=C.dateKey(current())+C.minuteKey(current());setInterval(tick,4000);
if(initialIssue)report('startup',initialIssue,{next:'Saved details are not shown. Ask someone you trust for help.'});
