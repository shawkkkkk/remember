// Test page only; it never opens or modifies the real board's localStorage.
(()=>{
 const data=new Map();let available=false;
 Object.defineProperty(window,'localStorage',{value:{getItem:k=>data.get(k)??null,setItem:(k,v)=>{if(available)data.set(k,v);}}});
 document.addEventListener('DOMContentLoaded',()=>{const b=document.createElement('button');b.textContent='Restore simulated storage';b.onclick=()=>{available=true;b.textContent='Simulated storage restored';};document.body.append(b);});
})();
