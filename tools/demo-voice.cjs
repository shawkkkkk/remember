// Regenerate the bundled fictional sample narration with FFmpeg's local Flite filter.
const fs=require('node:fs'), os=require('node:os'),path=require('node:path'),{execFileSync}=require('node:child_process');
const C=require('../dist/core.js'), sample=C.seed();
const lines={'green-bowl':sample.thing.answer,'blue-bag':sample.thing.second,together:'Ask someone with you to look together.',maya:sample.person.title+'. '+sample.person.answer,'no-plan':'No more plans are listed for today.','not-recorded':'There is no voice recording for these words yet. You can ask someone to read them with you.'};
sample.plans.forEach((p,i)=>lines['plan-'+i]=p.title+' at '+C.timeLabel(p.time)+'.');
const dir=path.resolve(__dirname,'../dist/voice'),tmp=fs.mkdtempSync(path.join(os.tmpdir(),'remember-voice-')),input=path.join(tmp,'sample.txt');
fs.mkdirSync(dir,{recursive:true});
try{for(const [key,line] of Object.entries(lines)){fs.writeFileSync(input,line);execFileSync('ffmpeg',['-v','error','-y','-f','lavfi','-i','flite=textfile='+input+':voice=slt','-af','apad=pad_dur=0.12','-codec:a','libmp3lame','-b:a','48k',path.join(dir,key+'.mp3')]);}}finally{if(fs.existsSync(input))fs.unlinkSync(input);fs.rmdirSync(tmp);}
