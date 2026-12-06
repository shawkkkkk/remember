'use strict';
const RememberLanguages=(()=>{
const names={en:'English',zh:'普通话',hi:'हिन्दी',es:'Español',ar:'العربية الفصحى',fr:'Français',bn:'বাংলা',pt:'Português',id:'Bahasa Indonesia',ur:'اردو',ru:'Русский',de:'Deutsch',ja:'日本語',pcm:'Naijá (Nigerian Pidgin)',arz:'مصري',mr:'मराठी',vi:'Tiếng Việt',te:'తెలుగు',sw:'Kiswahili',ha:'Hausa'};
const strings=Object.fromEntries(Object.keys(names).map(k=>[k,{}]));
function group(keys,rows){const fields=keys.split(' ');for(const k of Object.keys(names)){const values=rows[k]?.split('|');if(!values||values.length!==fields.length||values.some(s=>!s))throw Error('Invalid language pack: '+k+' '+fields[0]);fields.forEach((f,i)=>strings[k][f]=values[i]);}}
const locale=k=>({zh:'zh-CN',ar:'ar',arz:'ar-EG',pcm:'en-NG'}[k]||k);
const rtl=k=>['ar','arz','ur'].includes(k);
function voice(k,voices){const matches=v=>{const tag=v.lang.toLowerCase().replaceAll('_','-');if(k==='arz')return ['ar-eg','arz'].some(s=>tag===s||tag.startsWith(s+'-'));if(k==='pcm')return tag==='pcm'||tag.startsWith('pcm-');if(k==='zh')return /^(cmn|zh)(-|$)/.test(tag)&&!/yue|hk|mo/.test(tag);return tag.split('-')[0]===k;};return voices.find(v=>v.localService&&matches(v));}
return {names,strings,group,locale,rtl,voice,t:(k,key)=>strings[k]?.[key]||strings.en[key]||key};
})();if(typeof module!=='undefined')module.exports=RememberLanguages;
