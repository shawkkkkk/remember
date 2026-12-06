// Regenerate the bundled fictional sample narration with FFmpeg's local Flite filter.
const fs=require('node:fs'), os=require('node:os'),path=require('node:path'),{execFileSync}=require('node:child_process');
const C=require('../dist/core.js'), sample=C.seed();
const lines={'green-bowl':sample.thing.answer,'blue-bag':sample.thing.second,together:'Ask someone with you to look together.',maya:sample.person.title+'. '+sample.person.answer,'no-plan':'No more plans are listed for today.','not-recorded':'There is no voice recording for these words yet. You can ask someone to read them with you.'};
sample.plans.forEach((p,i)=>lines['plan-'+i]=p.title+' at '+C.timeLabel(p.time)+'.');
const reasons=require('../dist/save-check.js').reasons;
const recovery={space:'Keep this page open and ask someone you trust for help.',blocked:'Keep this page open and ask someone you trust for help.',check:'Keep this page open. You can try saving again.',changed:'Ask for help before closing this page.',unreadable:'Ask for help before closing this page.',notesFull:'Remove an old note before saving another one.',plansFull:'Remove an old plan before saving another one.',denied:'You can write a note instead.',noMic:'You can write a note instead.',mic:'You can write a note instead.',empty:'You can try recording again.',file:'Try again, or choose another file.',unknown:'Keep this page open and try again.'};
if(process.argv.includes('--save-only'))for(const key of Object.keys(lines))delete lines[key];
for(const [key,line] of Object.entries(reasons))lines['save-'+key]=(key==='check'?'':'Remember could not save. ')+line+' '+(recovery[key]||'Keep this page open. You can try saving again.');
const dir=path.resolve(__dirname,'../dist/voice'),tmp=fs.mkdtempSync(path.join(os.tmpdir(),'remember-voice-')),input=path.join(tmp,'sample.txt');
fs.mkdirSync(dir,{recursive:true});
try{for(const [key,line] of Object.entries(lines)){fs.writeFileSync(input,line);execFileSync('ffmpeg',['-v','error','-y','-f','lavfi','-i','flite=textfile='+input+':voice=slt','-af','apad=pad_dur=0.12','-codec:a','libmp3lame','-b:a','48k',path.join(dir,key+'.mp3')]);}}finally{if(fs.existsSync(input))fs.unlinkSync(input);fs.rmdirSync(tmp);}
