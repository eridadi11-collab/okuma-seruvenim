export function dateKey(d){return [d.getFullYear(),String(d.getMonth()+1).padStart(2,'0'),String(d.getDate()).padStart(2,'0')].join('-')}
export function dailyActivity(events){
 const days=new Map();
 for(const e of events){if(!['digital','observation'].includes(e.kind))continue;const date=new Date(e.at);if(!Number.isFinite(date.getTime()))continue;const key=dateKey(date);const day=days.get(key)||{digital:0,correct:0,observations:0,modules:new Set()};if(e.kind==='digital'){day.digital++;if(e.correct)day.correct++}else day.observations++;day.modules.add(e.module);days.set(key,day)}
 return days;
}
export function monthCalendar(events,year,month){
 const days=dailyActivity(events),count=new Date(year,month+1,0).getDate(),offset=(new Date(year,month,1).getDay()+6)%7;
 const dates=Array.from({length:count},(_,i)=>{const key=dateKey(new Date(year,month,i+1));return {date:i+1,key,activity:days.get(key)||null}});
 return {offset,dates,activeDays:dates.filter(x=>x.activity).length,digital:dates.reduce((n,x)=>n+(x.activity?.digital||0),0),observations:dates.reduce((n,x)=>n+(x.activity?.observations||0),0)};
}
export function recentCalendar(events,now=new Date(),length=7){
 const days=dailyActivity(events);return Array.from({length},(_,i)=>{const d=new Date(now.getFullYear(),now.getMonth(),now.getDate()-length+1+i);return {key:dateKey(d),date:d,activity:days.get(dateKey(d))||null}})
}
