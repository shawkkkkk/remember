'use strict';
const test=require('node:test'),assert=require('node:assert/strict'),fs=require('node:fs'),vm=require('node:vm'),path=require('node:path');
const C=require('../dist/core.js'),L=require('../dist/languages.js');
const read=f=>fs.readFileSync(path.join(__dirname,'../dist',f),'utf8');
const regular={name:'Local',lang:'en-US',voiceURI:'basic',localService:true,default:true};
const enhanced={name:'Alex (Enhanced)',lang:'en-GB',voiceURI:'high',localService:true};
const remote={name:'Cloud Premium',lang:'en-US',voiceURI:'remote',localService:false};
function setup(){
 const fields={},calls=[],notes=[];const win={dispatchEvent(){},addEventListener(){},speechSynthesis:{getVoices:()=>[regular,remote,enhanced],speak:u=>calls.push(u)},SpeechSynthesisUtterance:class{constructor(text){this.text=text;}}};
 const ctx=vm.createContext({window:win,CustomEvent:class{},C,L,document:{},language:'en',model:{person:{photo:'person-img'},plans:[]},T:k=>k,esc:String,analog:()=>'',art:k=>k,fmtTime:()=>'',dayName:()=>'',sampleText:String,fmtMinute:String,boardHome:()=>'<nav>four tiles</nav>',notice:k=>notes.push(k),stopSound(){},go(){},keepOpen(){},btn:()=>'',current:()=>new Date(2026,1,1,12,0),route:'home',photoData:async f=>f.src,$:id=>fields[id]||(fields[id]={files:[],isConnected:true}),attempt(fn){const next=structuredClone(ctx.model);fn(next);ctx.model=next;return true;}});
 const run=s=>vm.runInContext(s,ctx);run(read('speech.js'));run(read('support.js'));return {ctx,run,fields,win,calls,notes};
}
test('automatic voice favors matching, explicitly enhanced local speech; user choice wins',()=>{
 assert.equal(L.voice('en',[remote,regular,enhanced]),enhanced);
 assert.equal(L.voice('en',[enhanced,regular],L.voiceKey(regular)),regular);
 assert.equal(L.voice('en',[remote]),undefined);assert.equal(L.voice('bn',[enhanced]),undefined);
 assert.equal(L.voice('en',[enhanced],L.voiceKey(remote)),enhanced);
});
test('reading uses selected voice and pace; never opens a mic or falls through to cloud',()=>{
 const {run,ctx,win,calls,notes}=setup();ctx.model.speechPrefs={en:{id:L.voiceKey(regular),pace:'slow'}};run("readAloud('a fictional note')");assert.equal(calls[0].voice,regular);assert.equal(calls[0].rate,.86);
 run("readAloud('hello',{id:'',pace:'usual'})");assert.equal(calls[1].rate,1);assert.equal(calls[1].voice,enhanced);calls[1].onerror({error:'interrupted'});assert.equal(notes.length,0);
 win.speechSynthesis.getVoices=()=>[remote];run("readAloud('unavailable')");assert.equal(calls.length,2);assert.deepEqual(notes,['audioMissing']);
});
test('voice preview is fictional, does not save; preference save preserves other languages',()=>{
 const {ctx,run,calls,notes}=setup();ctx.model.speechPrefs={bn:{id:'prior'}};
 run("$('#read-voice').value=L.voiceKey(readVoices()[0]);$('#read-pace').value='slow';voiceAction('preview-voice')");assert.equal(calls[0].text,'samplePhrase');assert.equal(ctx.model.speechPrefs.en,undefined);
 run("voiceAction('apply-voice')");assert.equal(ctx.model.speechPrefs.en.pace,'slow');assert.equal(ctx.model.speechPrefs.bn.id,'prior');assert.deepEqual(notes,['saved']);
 ctx.attempt=()=>false;run("$('#read-pace').value='usual';voiceAction('apply-voice')");assert.equal(ctx.model.speechPrefs.en.pace,'slow');assert.equal(notes.length,1);
});
test('chosen photo is visible without an action; one-photo home falls back when empty',()=>{
 const {ctx,run}=setup();ctx.model.homeMode='photo';assert.match(run('supportHome()'),/src="person-img"/);
 ctx.model.album=['A','B'];ctx.model.photoIndex=1;const h=run('supportHome()');assert.match(h,/src="B"/);assert.doesNotMatch(h,/data-do|autoplay/);
 ctx.model.album=[];ctx.model.person.photo='';assert.match(run('supportHome()'),/four tiles/);
});
test('gallery is optional, choice visible; wallpaper source is independent',()=>{
 const {ctx,run}=setup();Object.assign(ctx.model,{album:['first','second'],photoIndex:1,paperType:'photo',paperImage:'wall'});assert.doesNotMatch(run('supportHome()'),/widget-picks/);
 ctx.model.photoWidget=true;assert.match(run('supportHome()'),/pick-photo:1[^>]*aria-pressed="true"/);assert.equal(run('wallpaperSource(model)'),'wall');
 assert.equal(run("validColor('invalid')"),'#c7d9cf');
});
test('gallery writes are atomic with wallpaper; rejected or oversized input does not claim success',async()=>{
 const {ctx,run,fields,notes}=setup();run("$('#album-upload').files=[{src:'A'},{src:'B'}];$('#paper-type').value='photo';$('#paper-upload').files=[{src:'w'}];$('#show-widget').checked=true");
 await run("supportAction('apply-photos')");assert.equal(ctx.model.paperImage,'w');assert.deepEqual([...ctx.model.album],['A','B']);assert.deepEqual(notes,['saved']);
 fields['#album-upload'].files=[{src:'C'}];ctx.attempt=()=>false;await run("supportAction('apply-photos')");assert.deepEqual([...ctx.model.album],['A','B']);assert.equal(notes.length,1);
 fields['#album-upload'].files=Array(5).fill({src:'D'});await run("supportAction('apply-photos')");assert.match(fields['#photo-msg'].textContent,/7\/6/);assert.equal(notes.length,1);
});
test('next plan is for today only, not an assertion of completion; paper choices contain no personal data',()=>{
 const {ctx,run}=setup();ctx.model.homeMode='next';ctx.model.plans=[{date:'2026-02-01',time:'11:59',title:'past'},{date:'2026-02-01',time:'12:01',title:'upcoming'},{date:'2026-02-02',time:'08:00',title:'tomorrow'}];
 const h=run('supportHome()');assert.match(h,/upcoming/);assert.doesNotMatch(h,/past|tomorrow|completed/);ctx.model.plans.shift();ctx.model.plans.shift();assert.match(run('supportHome()'),/none/);
 ctx.model.homeMode='talk';assert.equal((run('supportHome()').match(/data-do="answer:/g)||[]).length,3);assert.doesNotMatch(run('choices(true)'),/button|data-do|tomorrow|person-img/);
});
