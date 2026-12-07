'use strict';
const RememberLanguages=(()=>{
const names={en:'English',zh:'普通话',hi:'हिन्दी',es:'Español',ar:'العربية الفصحى',fr:'Français',bn:'বাংলা',pt:'Português',id:'Bahasa Indonesia',ur:'اردو',ru:'Русский',de:'Deutsch',ja:'日本語',pcm:'Naijá (Nigerian Pidgin)',arz:'مصري',mr:'मराठी',vi:'Tiếng Việt',te:'తెలుగు',sw:'Kiswahili',ha:'Hausa'};
const strings=Object.fromEntries(Object.keys(names).map(k=>[k,{}]));
function group(keys,rows){const fields=keys.split(' ');for(const k of Object.keys(names)){const values=rows[k]?.split('|');if(!values||values.length!==fields.length||values.some(s=>!s))throw Error('Invalid language pack: '+k+' '+fields[0]);fields.forEach((f,i)=>strings[k][f]=values[i]);}}
const locale=k=>({zh:'zh-CN',ar:'ar',arz:'ar-EG',pcm:'en-NG'}[k]||k);
const rtl=k=>['ar','arz','ur'].includes(k);
function localVoices(k,voices){const matches=v=>{const tag=String(v.lang||'').toLowerCase().replaceAll('_','-');if(k==='arz')return ['ar-eg','arz'].some(s=>tag===s||tag.startsWith(s+'-'));if(k==='pcm')return tag==='pcm'||tag.startsWith('pcm-');if(k==='zh')return /^(cmn|zh)(-|$)/.test(tag)&&!/yue|hk|mo/.test(tag);return tag.split('-')[0]===k;};// There is no standardized quality field. Prefer explicit vendor quality labels, not a guessed age or gender.
 const score=v=>(/premium|enhanced|natural|neural/i.test(v.name||'')?4:0)+(v.default?1:0);
 return voices.filter(v=>v.localService===true&&matches(v)).sort((a,b)=>score(b)-score(a));}
function voiceKey(v){return v?JSON.stringify([v.voiceURI||v.name||'',v.lang]):'';}
function voice(k,voices,id){const list=localVoices(k,voices);return list.find(v=>voiceKey(v)===id)||list[0];}
return {names,strings,group,locale,rtl,voice,voiceKey,localVoices,t:(k,key)=>strings[k]?.[key]||strings.en[key]||key};
})();if(typeof module!=='undefined')module.exports=RememberLanguages;
