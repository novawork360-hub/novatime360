'use strict';
/* Pure timestamp and calendar math shared by the income clock and work tracker. */
(function(g){
const DAY=86400000, HOUR=3600000, formats=new Map(), boundaries=new Map();
const zoneOk=z=>{try{new Intl.DateTimeFormat('en',{timeZone:z});return typeof z==='string'&&!!z}catch{return false}};
const localZone=()=>g.NovaPreferences?.zone()||Intl.DateTimeFormat().resolvedOptions().timeZone||'UTC';
function parts(t,z){if(!formats.has(z))formats.set(z,new Intl.DateTimeFormat('en-CA',{timeZone:z,year:'numeric',month:'2-digit',day:'2-digit'}));let p=Object.fromEntries(formats.get(z).formatToParts(t).map(x=>[x.type,x.value]));return [+p.year,+p.month,+p.day];}
const ordinal=p=>Date.UTC(p[0],p[1]-1,p[2]);
const dateParts=t=>{let d=new Date(t);return [d.getUTCFullYear(),d.getUTCMonth()+1,d.getUTCDate()]};
const dayKey=(t,z)=>parts(t,z).join('-');
function boundary(p,z){let target=ordinal(p),key=z+'|'+target;if(boundaries.has(key))return boundaries.get(key);let lo=target-2*DAY,hi=target+2*DAY;while(hi-lo>1){let mid=Math.floor((lo+hi)/2);if(ordinal(parts(mid,z))<target)lo=mid;else hi=mid;}if(boundaries.size>3000)boundaries.clear();boundaries.set(key,hi);return hi;}
function calendar(t,z){let p=parts(t,z),[y,m,d]=p,a=boundary(p,z),b=boundary(dateParts(ordinal(p)+DAY),z),days=new Date(Date.UTC(y,m,0)).getUTCDate();return {y,m,d,days,a,b,month:boundary([y,m,1],z),year:boundary([y,1,1],z),fraction:Math.max(0,Math.min(1,(t-a)/(b-a)))};}
// A monthly salary allocates equal shares to each local calendar day, including 23/25 hour DST days.
function coordinate(t,z){let c=calendar(t,z);return c.y*12+c.m-1+(c.d-1+c.fraction)/c.days;}
function allocation(history,from,to,z){if(to<=from)return 0;let sum=0;for(let i=0;i<history.length;i++){let h=history[i],a=Math.max(from,h.at??-Infinity),b=Math.min(to,history[i+1]?.at??Infinity);if(b>a)sum+=h.sources.reduce((s,x)=>s+x.amount,0)*(coordinate(b,z)-coordinate(a,z));}return Math.max(0,sum);}
function active(history,now){return history.filter(h=>h.at===null||h.at<=now).at(-1)?.sources||[];}
function elapsed(s,now){return s.elapsed+(s.started===null?0:Math.max(0,now-s.started));}
function pause(s,now){return {...s,elapsed:elapsed(s,now),started:null};}
function duration(ms){let s=Math.max(0,Math.floor(ms/1000));return [Math.floor(s/3600),Math.floor(s/60)%60,s%60].map(x=>String(x).padStart(2,'0')).join(':');}
function dateOrdinal(s){if(!/^\d{4}-\d\d-\d\d$/.test(s))throw Error('Choose a valid date.');let t=Date.parse(s+'T00:00:00Z');if(!Number.isFinite(t)||new Date(t).toISOString().slice(0,10)!==s||s<'1900-01-01'||s>'2199-12-31')throw Error('Use dates from 1900 to 2199.');return t;}
const iso=t=>new Date(t).toISOString().slice(0,10), mod=(n,d)=>((n%d)+d)%d;
function pattern(s){let p=s.toUpperCase().split(/[\s,]+/).filter(Boolean);if(!p.length||p.length>60||p.some(x=>!['D','N','O'].includes(x)))throw Error('Use 1–60 symbols D, N or O, separated by spaces or commas.');return p;}
const shift=(t,anchor,p)=>p[mod(Math.round((t-anchor)/DAY),p.length)];
function pto(balance,rate,periods,used,cap){let accrued=rate*periods,available=cap===null?balance+accrued:Math.min(cap,balance+accrued);return {accrued,available,remaining:available-used};}
const api={DAY,HOUR,zoneOk,localZone,calendar,coordinate,allocation,active,elapsed,pause,duration,dateOrdinal,iso,mod,pattern,shift,pto};if(typeof module!=='undefined')module.exports=api;else g.NovaTimeCore=api;
})(typeof globalThis!=='undefined'?globalThis:this);
