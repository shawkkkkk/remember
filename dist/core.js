'use strict';
const DayCore=(()=>{
  const dateKey=d=>[d.getFullYear(),String(d.getMonth()+1).padStart(2,'0'),String(d.getDate()).padStart(2,'0')].join('-');
  const minuteKey=d=>String(d.getHours()).padStart(2,'0')+':'+String(d.getMinutes()).padStart(2,'0');
  const todayPlans=(plans,d)=>plans.filter(p=>p.date===dateKey(d)).sort((a,b)=>a.time.localeCompare(b.time));
  const nextPlan=(plans,d)=>todayPlans(plans,d).find(p=>p.time>=minuteKey(d))||null;
  const nextClue=(n,hasSecond)=>n===0&&hasSecond?1:2;
  const clock=d=>d.toLocaleTimeString('en-US',{hour:'numeric',minute:'2-digit'});
  const timeLabel=s=>{const [h,m]=s.split(':').map(Number);return (h%12||12)+':'+String(m).padStart(2,'0')+(h<12?' AM':' PM')};
  const seed=(d=new Date())=>({demo:true,name:'Rose',weather:'',weatherDay:'',person:{title:'Maya',answer:'Maya is your daughter. You both love spending time in the garden.',photo:'',audio:''},thing:{title:'My glasses',answer:'Try the green bowl beside the reading chair.',second:'Another place to look is the side pocket of your blue bag.',photo:'',audio:''},plans:[['09:00','Tea in the kitchen'],['14:00','A visit from Maya'],['18:00','Dinner at the table']].map(([time,title])=>({time,title,date:dateKey(d)})),notes:[]});
  return {dateKey,minuteKey,todayPlans,nextPlan,nextClue,clock,timeLabel,seed};
})();if(typeof module!=='undefined')module.exports=DayCore;
