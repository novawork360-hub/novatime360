'use strict';
// V1.7: account snapshots are isolated from the original guest profile.
window.NovaAccountCache=(()=>{
 const key='novatime360.account.session.v1';
 function get(){try{const x=JSON.parse(sessionStorage.getItem(key)||'null');return x&&typeof x.uid==='string'&&x.uid.length>0&&Number.isInteger(x.revision)&&x.revision>=0&&typeof x.preferences==='object'&&x.preferences!==null?x:null}catch{return null}}
 function put(x){sessionStorage.setItem(key,JSON.stringify(x));}
 function clear(){sessionStorage.removeItem(key)}
 function edit(profile,preferences){const x=get();if(!x)throw Error('Account session unavailable.');put({...x,profile,preferences,dirty:true,editId:crypto.randomUUID()});}
 return Object.freeze({get,put,clear,edit});
})();
(()=>{
const DATA=window.NovaLocaleData, K='novatime360.preferences.v1',REC='novatime360.picker.recent.v1';
const codes=DATA.currencies.map(r=>r[0]);const local=()=>Intl.DateTimeFormat().resolvedOptions().timeZone||'UTC';
const validZone=z=>{try{new Intl.DateTimeFormat('en',{timeZone:z});return !!z}catch{return false}};
const defaults={currency:'USD',zone:'auto',time:'24',date:'iso',week:'mon'};
function read(){try{let x=window.NovaAccountCache.get()?.preferences||JSON.parse(localStorage.getItem(K)||'null')||{};return {currency:codes.includes(x.currency)?x.currency:defaults.currency,zone:x.zone==='auto'||validZone(x.zone)?x.zone:'auto',time:x.time==='12'?'12':'24',date:['iso','dmy','mdy'].includes(x.date)?x.date:'iso',week:x.week==='sun'?'sun':'mon'}}catch{return {...defaults}}}
let prefs=read(); const get=()=>({...prefs}),zone=()=>prefs.zone==='auto'?local():prefs.zone;
function formatDate(s){let [y,m,d]=s.split('-');return prefs.date==='dmy'?`${d}/${m}/${y}`:prefs.date==='mdy'?`${m}/${d}/${y}`:s}
function dateTime(t,z){let d=new Intl.DateTimeFormat('en-CA',{timeZone:z,year:'numeric',month:'2-digit',day:'2-digit'}),p=Object.fromEntries(d.formatToParts(t).map(x=>[x.type,x.value]));return formatDate(`${p.year}-${p.month}-${p.day}`)+' '+time(t,z)}
function time(t,z){return new Intl.DateTimeFormat('en-GB',{timeZone:z,hour:'2-digit',minute:'2-digit',second:'2-digit',hour12:prefs.time==='12'}).format(t)}
function money(n,c,withCode=true){let opt={minimumFractionDigits:2,maximumFractionDigits:2};try{if(c!=='Other'){let f=new Intl.NumberFormat('en',{style:'currency',currency:c});let r=f.resolvedOptions();opt={minimumFractionDigits:r.minimumFractionDigits,maximumFractionDigits:r.maximumFractionDigits}}}catch{}return (withCode?c+' ':'')+new Intl.NumberFormat('en-US',opt).format(n)}
function populate(el){for(let [code] of DATA.currencies)if(![...el.options].some(o=>o.value===code))el.add(new Option(code,code));}
function setCurrency(el,c){if(el.tagName==='SELECT'&&![...el.options].some(o=>o.value===c))el.add(new Option(c,c));el.value=c;}
window.NovaPreferences={get,zone,time,dateTime,formatDate,money,codes,populate,setCurrency,
 refresh(){prefs=read();return get();},
 setProfileDefaults(currency,newZone){if(!codes.includes(currency)||newZone!=='auto'&&!validZone(newZone))throw Error('Invalid profile defaults.');const next={...prefs,currency,zone:newZone};if(!window.NovaAccountCache.get())localStorage.setItem(K,JSON.stringify(next));prefs=next;return get();},
 saveGuest(next){if(!codes.includes(next.currency)||next.zone!=='auto'&&!validZone(next.zone)||!['12','24'].includes(next.time)||!['iso','dmy','mdy'].includes(next.date)||!['mon','sun'].includes(next.week))throw Error('Invalid preferences.');localStorage.setItem(K,JSON.stringify(next));prefs=next;return get();}

};
const norm=s=>String(s).normalize('NFD').replace(/[\u0300-\u036f]/g,'').replace(/_/g,' ').toLowerCase().replace(/utc([+-])0(?=\d)/g,'utc$1').replace(/(utc[+-]\d+):00\b/g,'$1').trim();
const offsets=new Map();function offset(z){if(!offsets.has(z)){let s='';try{s=new Intl.DateTimeFormat('en',{timeZone:z,timeZoneName:'longOffset'}).formatToParts(Date.now()).find(x=>x.type==='timeZoneName').value.replace('GMT','UTC');if(s==='UTC')s='UTC+00:00'}catch{}offsets.set(z,s)}return offsets.get(z)}
const zrows=DATA.zones.filter(r=>validZone(r[0])).map(([value,country,city,aliases])=>({value,label:country+' — '+city,sub:value+' · '+offset(value),search:country+' '+city+' '+value+' '+aliases+' '+offset(value)}));
let known=new Set(zrows.map(r=>r.value));for(let z of (Intl.supportedValuesOf?Intl.supportedValuesOf('timeZone'):[])){if(!known.has(z)){zrows.push({value:z,label:z.replaceAll('_',' ').replace('/',' — '),sub:z+' · '+offset(z),search:z+' '+offset(z)});known.add(z)}}zrows.sort((a,b)=>a.label.localeCompare(b.label,'en'));
const crows=DATA.currencies.map(([value,name,territory,display])=>({value,label:value+' — '+name,sub:display||territory,search:value+' '+name+' '+territory}));
function recent(kind){try{return (JSON.parse(localStorage.getItem(REC)||'{}')[kind]||[]).filter(x=>typeof x==='string').slice(0,5)}catch{return []}}
function record(kind,v){if(v==='auto')return;try{let all=JSON.parse(localStorage.getItem(REC)||'{}');all[kind]=[v,...recent(kind).filter(x=>x!==v)].slice(0,5);localStorage.setItem(REC,JSON.stringify(all))}catch{}}
let openPicker=null,seq=0;const instances=[];
function attach(el,kind,allowAuto=false){if(!el||el.dataset.novaPicker)return;el.dataset.novaPicker=kind;el.removeAttribute('list');el.classList.add('nova-original');el.tabIndex=-1;el.setAttribute('aria-hidden','true');if(kind==='currency'&&el.tagName==='SELECT')populate(el);
const base=kind==='zone'?zrows:crows, rows=allowAuto?[{value:'auto',label:'Use device time zone',sub:local(),search:'auto local device '+local()},...base]:base;const id='nova-picker-'+(++seq);
let wrap=document.createElement('div');wrap.className='nova-picker';let trigger=document.createElement('button');trigger.type='button';trigger.className='nova-picker-trigger';trigger.setAttribute('aria-haspopup','listbox');trigger.setAttribute('aria-expanded','false');trigger.setAttribute('aria-controls',id);let selected=document.createElement('span');selected.className='nova-picker-value';let arrow=document.createElement('span');arrow.textContent='▾';arrow.setAttribute('aria-hidden','true');trigger.append(selected,arrow);let panel=document.createElement('div');panel.className='nova-picker-panel';panel.hidden=true;let search=document.createElement('input');search.type='search';search.className='nova-picker-search';search.placeholder=kind==='zone'?'Search country, city, time zone…':'Search currency, country, code…';search.setAttribute('aria-label',search.placeholder);search.autocomplete='off';search.setAttribute('role','combobox');search.setAttribute('aria-autocomplete','list');search.setAttribute('aria-expanded','true');search.setAttribute('aria-controls',id);let hint=document.createElement('small');hint.className='nova-picker-hint';let list=document.createElement('div');list.id=id;list.className='nova-picker-list';list.setAttribute('role','listbox');list.setAttribute('aria-label',kind==='zone'?'Time zones':'Currencies');panel.append(search,hint,list);wrap.append(trigger,panel);el.after(wrap);
let active=0,filtered=[],lastVal=null,lastDisabled=null;
const lookup=v=>rows.find(r=>r.value===v)||{value:v,label:v||'Choose…',sub:'',search:v};
function sync(){if(lastVal!==el.value){let r=lookup(el.value);selected.textContent=r.label;trigger.title=r.sub||r.label;let label=[...(el.labels?.[0]?.childNodes||[])].filter(n=>n.nodeType===3).map(n=>n.textContent.trim()).join(' ').trim()||el.getAttribute('aria-label')||kind;trigger.setAttribute('aria-label',label+': '+r.label);lastVal=el.value}if(lastDisabled!==el.disabled){trigger.disabled=el.disabled;lastDisabled=el.disabled;if(el.disabled)close(false)}}
function highlight(scroll=false){let nodes=[...list.querySelectorAll('[role=option]')];nodes.forEach((n,i)=>n.classList.toggle('active',i===active));let n=nodes[active];if(n){search.setAttribute('aria-activedescendant',n.id);if(scroll)n.scrollIntoView({block:'nearest'})}else search.removeAttribute('aria-activedescendant')}
function draw(){let q=norm(search.value),tokens=q.split(/\s+/).filter(Boolean);filtered=rows.filter(r=>tokens.every(t=>norm(r.search).includes(t)));if(q){const rank=r=>norm(r.label).startsWith(q)?0:norm(r.label).split(' — ').some(x=>x.startsWith(q))?1:2;filtered.sort((a,b)=>rank(a)-rank(b)||a.label.localeCompare(b.label,'en'));}else{let rec=recent(kind),pref=kind==='zone'?zone():prefs.currency,order=[...(allowAuto?['auto']:[]),el.value,pref,...rec];let rank=r=>{let i=order.indexOf(r.value);return i<0?999:i};filtered.sort((a,b)=>rank(a)-rank(b)||a.label.localeCompare(b.label,'en'));}hint.textContent=(q?filtered.length+' matches':filtered.length+' options · current and recent first')+(kind==='zone'?' · offsets now':'');list.replaceChildren();active=0;for(let [i,r] of filtered.entries()){let opt=document.createElement('button');opt.type='button';opt.id=id+'-'+i;opt.className='nova-picker-option';opt.setAttribute('role','option');opt.setAttribute('aria-selected',String(el.value===r.value));let a=document.createElement('strong');a.textContent=r.label;let b=document.createElement('small');b.textContent=r.sub;opt.append(a,b);if(r.value===el.value)opt.classList.add('chosen');opt.addEventListener('click',e=>{e.preventDefault();choose(r)});list.append(opt)}if(!filtered.length){let n=document.createElement('p');n.className='nova-picker-hint';n.textContent='No matching options.';list.append(n)}highlight();list.scrollTop=0;}
function choose(r){if(el.disabled)return;if(kind==='currency')setCurrency(el,r.value);else el.value=r.value;record(kind,r.value);sync();close(true);el.dispatchEvent(new Event('change',{bubbles:true}));}
function close(focus){if(panel.hidden)return;panel.hidden=true;trigger.setAttribute('aria-expanded','false');if(openPicker?.wrap===wrap)openPicker=null;if(focus)trigger.focus()}
function open(){if(el.disabled)return;if(openPicker)openPicker.close(false);panel.hidden=false;trigger.setAttribute('aria-expanded','true');openPicker={wrap,close};search.value='';draw();trigger.focus({preventScroll:true})}
trigger.addEventListener('click',e=>{e.preventDefault();panel.hidden?open():close(true)});trigger.addEventListener('keydown',e=>{if(['ArrowDown','ArrowUp','Escape','Enter'].includes(e.key)){if(panel.hidden){if(e.key==='ArrowDown'||e.key==='ArrowUp'){e.preventDefault();open();}}else{e.preventDefault();if(e.key==='Escape')close(true);else if(e.key==='Enter'&&filtered[active])choose(filtered[active]);else{active=Math.max(0,Math.min(filtered.length-1,active+(e.key==='ArrowDown'?1:-1)));highlight(true);}}}});search.addEventListener('input',e=>{e.stopPropagation();draw()});search.addEventListener('change',e=>e.stopPropagation());search.addEventListener('keydown',e=>{if(['ArrowDown','ArrowUp','Enter','Escape'].includes(e.key)){e.preventDefault();e.stopPropagation();if(e.key==='Escape')close(true);else if(e.key==='Enter'&&filtered[active])choose(filtered[active]);else{active=Math.max(0,Math.min(filtered.length-1,active+(e.key==='ArrowDown'?1:-1)));highlight(true)}}});wrap.addEventListener('focusout',e=>{if(e.relatedTarget&&!wrap.contains(e.relatedTarget)&&!panel.contains(e.relatedTarget))close(false)});el.addEventListener('change',sync);instances.push({el,sync});sync();
}
window.NovaZoneSearch=el=>attach(el,'zone');window.NovaCurrencySearch=el=>attach(el,'currency');window.NovaZones=zrows.map(r=>r.value);
document.addEventListener('pointerdown',e=>{if(openPicker&&!openPicker.wrap.contains(e.target))openPicker.close(false)});
function init(){for(let id of ['income-zone','track-zone','edit-zone','pay-zone','global-from','global-to','meeting-anchor','deadline-from','deadline-to','world-zone'])attach(document.getElementById(id),'zone');for(let id of ['currency','track-currency','edit-currency','shift-currency','check-currency','tool-currency'])attach(document.getElementById(id),'currency');let nav=document.querySelector('.top-inner');if(!nav)return;let b=document.createElement('button');b.type='button';b.className='nova-settings-trigger';b.innerHTML='<svg aria-hidden="true" width="19" height="19" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.8" stroke-linecap="round" stroke-linejoin="round"><circle cx="12" cy="8" r="3.4"/><path d="M5 20v-2a7 7 0 0 1 14 0v2"/></svg><span>Profile</span>';b.title='Profile';b.setAttribute('aria-label','Personal profile');nav.append(b);b.onclick=()=>window.NovaProfile?.open?.();
}
if(document.readyState==='loading')document.addEventListener('DOMContentLoaded',init);else init();setInterval(()=>{for(let i=instances.length-1;i>=0;i--){let x=instances[i];if(!x.el.isConnected)instances.splice(i,1);else x.sync()}},250);window.addEventListener('storage',e=>{if(e.key===K)prefs=read()});
})();

/* NovaTime360 V1.6 — local-first shared profile and explicit tool adapters. */
(()=>{'use strict';
if(window.NovaProfile)return;
const KEY='novatime360.profile.v1',SETUP='novatime360.profile.setup.v1',PREF='novatime360.preferences.v1',V=1;
const profileCssURL=new URL('nova-profile-v16.css',document.currentScript?.src||new URL('/assets/preferences-v71.js',location.origin)).href;
const P=window.NovaPreferences,$=id=>document.getElementById(id),own=(o,k)=>Object.prototype.hasOwnProperty.call(o,k);
const readRaw=k=>{try{return localStorage.getItem(k)}catch{return null}};
const localZone=()=>Intl.DateTimeFormat().resolvedOptions().timeZone||'UTC';
const zoneOK=z=>{try{return typeof z==='string'&&!!new Intl.DateTimeFormat('en',{timeZone:z})}catch{return false}};
const number=(x,min,max,integer=false)=>typeof x==='number'&&Number.isFinite(x)&&x>=min&&x<=max&&(!integer||Number.isInteger(x));
const isoDate=s=>typeof s==='string'&&/^\d{4}-\d{2}-\d{2}$/.test(s)&&!isNaN(Date.parse(s))&&new Date(s).toISOString().slice(0,10)===s;
const timeOK=s=>typeof s==='string'&&/^([01]\d|2[0-3]):[0-5]\d$/.test(s);
const mins=s=>Number(s.slice(0,2))*60+Number(s.slice(3,5));
const clone=x=>JSON.parse(JSON.stringify(x));
const currencies=()=>P?.codes||[];
const schema={amount:[0,1e9],paidHours:[.01,24],paidWeeks:[.01,52],breakMinutes:[0,1439,true],netMonthly:[0,1e9],livingCosts:[0,1e9],workCosts:[0,1e9],extraHours:[0,24],commuteHours:[0,24],overtimeMultiplier:[1,10],overtimeThreshold:[0,168],payDay:[1,31,true],leaveBalance:[0,366],leaveAccrual:[0,366],leaveUsed:[0,366],annualLeave:[0,366]};
const choices={period:['monthly','hourly','weekly','annual','irregular'],payFrequency:['monthly','weekly','biweekly','last'],payRule:['none','previous','next'],leavePeriod:['month','week','year','pay']};
function validate(raw){
 if(!raw||typeof raw!=='object'||Array.isArray(raw)||raw.version!==V)throw Error('Unsupported profile version.');
 const p={version:V};
 if(!currencies().includes(raw.currency))throw Error('Choose a valid currency.');p.currency=raw.currency;
 if(raw.zone!=='auto'&&!zoneOK(raw.zone))throw Error('Choose a valid time zone.');p.zone=raw.zone;
 for(const [k,range] of Object.entries(schema)){if(raw[k]===undefined||raw[k]===null||raw[k]==='')continue;if(!number(raw[k],...range))throw Error('Check '+k+'.');p[k]=raw[k];}
 for(const [k,opts] of Object.entries(choices)){if(raw[k]===undefined||raw[k]===null||raw[k]==='')continue;if(!opts.includes(raw[k]))throw Error('Check '+k+'.');p[k]=raw[k];}
 if(own(raw,'workdays')){if(!Array.isArray(raw.workdays)||raw.workdays.length>7||raw.workdays.some(x=>!number(x,0,6,true))||new Set(raw.workdays).size!==raw.workdays.length)throw Error('Choose valid workdays.');if(raw.workdays.length)p.workdays=[...raw.workdays].sort((a,b)=>a-b);}
 for(const k of ['start','end'])if(raw[k]){if(!timeOK(raw[k]))throw Error('Choose a valid '+k+' time.');p[k]=raw[k];}
 for(const k of ['payAnchor','shiftAnchor'])if(raw[k]){if(!isoDate(raw[k]))throw Error('Choose a valid '+k+' date.');p[k]=raw[k];}
 if(raw.shiftPattern){if(typeof raw.shiftPattern!=='string'||raw.shiftPattern.length>180||!/^([DNO](\s+[DNO])*)$/.test(raw.shiftPattern.trim()))throw Error('Shift pattern must contain D, N or O separated by spaces.');p.shiftPattern=raw.shiftPattern.trim().replace(/\s+/g,' ');}
 if(own(p,'amount')&&!p.period)throw Error('Choose a pay type before entering pay.');
 if(p.period==='irregular')delete p.amount;
 if(p.leaveAccrual!==undefined&&!p.leavePeriod)throw Error('Choose the leave accrual period.');
 if(p.start&&p.end&&own(p,'breakMinutes')){let span=(mins(p.end)-mins(p.start)+1440)%1440;if(span===0||p.breakMinutes>=span)throw Error('Break must be shorter than the scheduled shift.');if(p.paidHours===undefined)p.paidHours=(span-p.breakMinutes)/60;}
 if(p.paidHours!==undefined&&p.breakMinutes!==undefined&&p.paidHours*60+p.breakMinutes>1440.000001)throw Error('Paid hours and breaks cannot exceed 24 hours.');
 if(own(p,'paidHours')&&own(p,'extraHours')&&p.paidHours+p.extraHours>24)throw Error('Paid and extra work hours cannot exceed 24 hours a day.');
 if(p.payFrequency!=='monthly')delete p.payDay;
 if(!['weekly','biweekly'].includes(p.payFrequency))delete p.payAnchor;
 p.updatedAt=typeof raw.updatedAt==='string'&&Number.isFinite(Date.parse(raw.updatedAt))?raw.updatedAt:new Date().toISOString();
 return p;
}
function get(){try{const a=window.NovaAccountCache.get();if(a)return a.profile?validate(a.profile):null;const raw=readRaw(KEY);return raw?validate(JSON.parse(raw)):null}catch{return null}}
function derive(p=get()){
 if(!p)return {};
 const days=p.workdays?.length, weeks=p.paidWeeks, hours=p.paidHours;
 const weekly=days&&hours?days*hours:undefined;
 const annualHours=weekly&&weeks?weekly*weeks:undefined;
 const monthDays=days&&weeks?days*weeks/12:undefined;
 let annual,rate;
 if(own(p,'amount')){
  if(p.period==='hourly'){rate=p.amount;if(annualHours)annual=rate*annualHours;}
  if(p.period==='weekly'&&weeks)annual=p.amount*weeks;
  if(p.period==='monthly')annual=p.amount*12;
  if(p.period==='annual')annual=p.amount;
  if(rate===undefined&&annual!==undefined&&annualHours)rate=annual/annualHours;
 }
 const monthly=annual===undefined?undefined:annual/12;
 const netRate=p.netMonthly!==undefined&&annualHours?p.netMonthly*12/annualHours:undefined;
 const daily=rate!==undefined&&hours?rate*hours:undefined;
 const surplus=p.netMonthly!==undefined&&p.livingCosts!==undefined?p.netMonthly-p.livingCosts:undefined;
 return {weekly,annualHours,monthDays,monthly,annual,rate,netRate,daily,surplus,zone:p.zone==='auto'?localZone():p.zone};
}
const listeners=new Set();function notify(){const p=get();for(const fn of listeners)try{fn(p)}catch(e){console.warn('Profile listener failed',e)}window.dispatchEvent(new Event('nova:profile-change'));}
// Separate persistence adapter: later account/sync can replace this implementation without changing tool mappings.
const storage={get,save(raw,options){const p=validate({...raw,version:V,updatedAt:new Date().toISOString()});const next={...P.get(),...options,currency:p.currency,zone:p.zone};if(window.NovaAccountCache.get()){window.NovaAccountCache.edit(p,next);P.refresh();}else{P.saveGuest(next);localStorage.setItem(KEY,JSON.stringify(p));try{localStorage.setItem(SETUP,'saved')}catch{}}notify();return clone(p)},skip(){try{localStorage.setItem(SETUP,'skipped')}catch{}},remove(){if(window.NovaAccountCache.get()){window.NovaAccountCache.edit(null,P.get());}else{localStorage.removeItem(KEY);localStorage.setItem(SETUP,'skipped');}notify()}};
const adapters=new Map();function registerAdapter(slug,adapter){if(typeof slug!=='string'||!adapter||typeof adapter.fields!=='function')throw Error('Invalid profile adapter.');adapters.set(slug,{keys:[],note:'Review any remaining inputs.',extra:null,...adapter})}
window.NovaProfile=Object.freeze({version:V,key:KEY,get,derive,validate,open:()=>openProfile(),refill:()=>{if(dialog?.open)fill(get())},refresh:()=>{P.refresh();notify()},save:storage.save,remove:storage.remove,subscribe(fn){listeners.add(fn);return()=>listeners.delete(fn)},registerAdapter,defaultsFor(slug,p=get()){return p&&adapters.has(slug)?adapters.get(slug).fields(p,derive(p)):{}},registeredTools:()=>[...adapters.keys()]});
window.addEventListener('storage',e=>{if(e.key===KEY)notify()});
const adapter=(slug,fields,keys=[],note='',extra=null)=>registerAdapter(slug,{fields,keys,note,extra});
const cur=p=>p.currency;
const monthDays=d=>d.monthDays===undefined?undefined:Math.round(d.monthDays);
const gross=(p,d)=>d.rate;
const payPeriod=p=>({monthly:'month',weekly:'week',annual:'year',hourly:'hour'}[p.period]);
const weekend=(p,prefix)=>p.workdays?Object.fromEntries(Array.from({length:7},(_,i)=>[prefix+i,!p.workdays.includes(i)])):{};
const baseKey=s=>'novatime360:v1:'+s;
const regular=(s,f,n='',extra=null)=>adapter(s,f,[baseKey(s)],n,extra);
const incomeKeys=['novatime360.live.v2','novatime360.live.v1'];
adapter('live-pay-calculator',(p,d)=>({currency:cur(p),'income-zone':d.zone,'hourly-rate':d.rate}),incomeKeys,'Calendar-income mode starts an estimate from this opening; earlier pay is not reconstructed. Work sessions only start when you press Start.', 'income');
regular('hourly-pay-calculator',(p,d)=>({'tool-currency':cur(p),period:payPeriod(p),amount:p.amount,hours:d.weekly,weeks:p.paidWeeks}),'Gross pay; review schedule and paid weeks.');
regular('overtime-calculator',(p,d)=>({'tool-currency':cur(p),rate:gross(p,d),threshold:p.overtimeThreshold,mult:p.overtimeMultiplier}),'Enter actual total hours; overtime rules depend on your agreement.');
adapter('effective-hourly-rate-calculator',(p,d)=>({currency:cur(p),'monthly-pay':d.monthly,'work-days':monthDays(d),'paid-hours':p.paidHours,'extra-hours':p.extraHours,cost:p.workCosts}),[],'Average monthly workdays are rounded for this tool. Review any example cost or unpaid hours.');
adapter('payday-countdown',(p,d)=>({'pay-zone':d.zone,'pay-frequency':({monthly:'month',weekly:'week',biweekly:'biweek',last:'last'}[p.payFrequency]),'pay-day':p.payDay,'pay-anchor':p.payAnchor,'pay-rule':p.payRule,...weekend(p,'pay-week-')}),['novatime360.smart.payday.v1'],'Confirm payday and the employer’s non-working-day rule.');
adapter('paycheck-checker',(p,d)=>({'check-currency':cur(p),'check-rate':d.rate,'check-threshold':p.overtimeThreshold,'check-mult':p.overtimeMultiplier}),['novatime360.smart.paycheck.v1'],'Enter actual hours and pay received; no paycheck has been recorded.');
regular('work-hours-calculator',(p,d)=>({'tool-currency':cur(p),start:p.start,end:p.end,break:p.breakMinutes,rate:d.rate}),'Scheduled hours only; not a clock-in record.');
regular('time-card-calculator',(p,d)=>({'tool-currency':cur(p),rate:d.rate,threshold:p.overtimeThreshold,mult:p.overtimeMultiplier}),'Review the sample shifts or enter actual completed shifts; no shift records were created.');
regular('night-shift-calculator',(p,d)=>({'tool-currency':cur(p),rate:d.rate,...(p.start&&p.end&&mins(p.end)<mins(p.start)?{start:p.start,end:p.end,break:p.breakMinutes,next:true}:{})}),'Confirm night hours and any night premium.');
regular('timesheet-generator',(p,d)=>({'tool-currency':cur(p),rate:d.rate}),'Enter actual projects and hours; sample rows are not recorded work.');
adapter('clock-out-calculator',(p,d)=>{let m=p.paidHours===undefined?undefined:Math.round(p.paidHours*60);return {'clock-in':p.start,'paid-hours':m===undefined?undefined:Math.floor(m/60),'paid-minutes':m===undefined?undefined:m%60,'break-minutes':p.breakMinutes}},[],'Scheduled finish estimate, not an actual clock-out.');
adapter('time-clock-tracker',(p,d)=>({'track-currency':cur(p),'track-rate':d.rate,'track-zone':d.zone}),['novatime360.clock.v1'],'Nothing is recorded until you clock in.');
adapter('rotating-shift-calendar',(p,d)=>({'shift-currency':cur(p),'day-rate':d.rate,'day-hours':p.paidHours,pattern:p.shiftAnchor?p.shiftPattern:undefined,anchor:p.shiftPattern?p.shiftAnchor:undefined}),['novatime360.shift.v1'],'Confirm your shift pattern, anchor date and night premium.');
adapter('pto-calculator',(p,d)=>({unit:p.leaveBalance!==undefined||p.leaveAccrual!==undefined?'days':undefined,balance:p.leaveBalance,accrual:p.leaveAccrual,'accrual-period':p.leavePeriod,used:p.leaveBalance!==undefined?0:undefined}),['novatime360.pto.v1'],'Current balance is not employer-verified. Enter future accrual and planned leave; avoid subtracting used leave twice.');
adapter('smart-leave-planner',(p,d)=>({'leave-budget':p.leaveBalance===undefined?undefined:Math.floor(p.leaveBalance),...weekend(p,'leave-week-'),...(p.shiftPattern&&p.shiftAnchor?{'leave-schedule':'shift','leave-pattern':p.shiftPattern,'leave-anchor':p.shiftAnchor}:{})}),['novatime360.smart.leave.v1'],'Confirm holidays, available leave and planning dates.');
regular('working-days-calculator',(p,d)=>weekend(p,'day'),'Choose the actual dates and public holidays.');
adapter('time-zone-converter',(p,d)=>({'global-from':d.zone}),[],'Choose the destination zone and date/time.','zoneconvert');
adapter('meeting-planner',(p,d)=>({'meeting-anchor':d.zone}),[],'Review participants’ zones and availability.','meeting');
adapter('deadline-converter',(p,d)=>({'deadline-from':d.zone}),[],'Enter the actual deadline and destination zone.','deadline');
adapter('world-clock',(p,d)=>({'world-zone':d.zone}),['novatime360.world.v1'],'Your profile time zone is the default city picker. Existing saved cities stay unchanged.');
for(const slug of ['decimal-hours-converter','time-duration-calculator','time-addition-calculator','date-calculator'])regular(slug,()=>({}),'This calculation needs its own inputs; there is no personal field to fill.');
adapter('time-price-calculator',(p,d)=>({currency:cur(p),'actual-rate':d.netRate??d.rate,'daily-hours':p.paidHours,'net-month':p.netMonthly,'monthly-expenses':p.livingCosts}),['novatime360.life.price.v1'],'Uses take-home hourly income if supplied, otherwise gross hourly estimate. Review item price, net income and expenses.');
adapter('job-offer-comparison-calculator',(p,d)=>({currency:cur(p),'a-salary':d.monthly,'a-days':monthDays(d),'a-hours':p.paidHours,'a-commute':p.commuteHours,'a-cost':p.workCosts,'a-leave':p.annualLeave,'a-extra':p.extraHours}),['novatime360.life.job.v1'],'Offer A can use your current pay. Enter Offer B and any actual benefits.');
adapter('meeting-cost-calculator',(p,d)=>({currency:cur(p),rate:d.rate}),[],'Your hourly pay is an estimate for one person; set the actual participant count and average rate.');
adapter('time-savings-calculator',(p,d)=>({currency:cur(p),rate:d.rate,weeks:p.paidWeeks}),[],'Enter the actual task times and frequency.');
const pathSlug=()=>{try{return new URL(document.querySelector('link[rel=canonical]')?.href||location.href).pathname.split('/').filter(Boolean)[0]||''}catch{return ''}};
function hasSaved(a){return a.keys.some(k=>readRaw(k)!==null)}
function setField(e,v){if(!e||v===undefined||v===null||e.disabled||e.readOnly)return false;const prev=e.type==='checkbox'?e.checked:e.value;if(e.type==='checkbox'){if(typeof v!=='boolean')return false;e.checked=v;}else{if(typeof v==='number'){if(!Number.isFinite(v))return false;v=String(Math.round(v*1e8)/1e8);}else v=String(v);if(e.tagName==='SELECT'&&![...e.options].some(o=>o.value===v))return false;e.value=v;if(e.value!==v||(e.validity&&!e.validity.valid)){e.value=prev;return false;}}return true;}
function apply(slug,p,initial=false,explicit=false){const a=adapters.get(slug);if(['live-pay-calculator','time-clock-tracker'].includes(slug))return {count:0,saved:false};if(!a||!p||(!explicit&&hasSaved(a)))return {count:0,saved:!!a&&hasSaved(a)};const d=derive(p),fields=a.fields(p,d),changed=[];
 for(const [id,value] of Object.entries(fields)){const e=$(id);if(value!==undefined&&setField(e,value)){changed.push(e);if(['rate','actual-rate','check-rate','track-rate','day-rate','hourly-rate'].includes(id)&&typeof value==='number'){e.title='Estimated hourly rate: '+money(p,value)+' (calculation retains input precision)';}}}
 if(a.extra==='meeting'){
  const row=$('meeting-people')?.firstElementChild;
  if(row){let zone=row.querySelector('input:not([type=time]):not([type=search])'),times=row.querySelectorAll('input[type=time]');if(setField(zone,d.zone))changed.push(zone);if(p.start&&p.end&&mins(p.end)>mins(p.start)){if(setField(times[0],p.start))changed.push(times[0]);if(setField(times[1],p.end))changed.push(times[1]);}}
 }
 if(initial&&(a.extra==='zoneconvert'||a.extra==='deadline')){
  const id=a.extra==='zoneconvert'?'global-datetime':'deadline-datetime';let e=$(id);
  if(e&&window.NovaGlobalTime?.stamp){let t=Date.now()+(a.extra==='deadline'?86400000:0);if(setField(e,NovaGlobalTime.stamp(t,d.zone).replace(' ','T').slice(0,16)))changed.push(e);}
 }
 // On a new personalized page, remove sample transaction values when the profile provides a personal rate or salary.
 // Missing scenario values must be supplied by the user; never create actual history.
 if(initial){
  const clear=(id)=>{const e=$(id);if(e&&!e.disabled&&!e.readOnly&&e.type!=='checkbox'){e.value='';changed.push(e);}};
  if(slug==='time-price-calculator'&&(d.rate!==undefined||d.netRate!==undefined||p.netMonthly!==undefined||p.livingCosts!==undefined)){
   clear('item-price');clear('item-name');if(p.netMonthly===undefined)clear('net-month');if(p.livingCosts===undefined)clear('monthly-expenses');if((d.netRate??d.rate??0)<=0)clear('actual-rate');if(p.paidHours===undefined)clear('daily-hours');
  }
  if(slug==='paycheck-checker'&&d.rate!==undefined){clear('check-hours');clear('check-actual');if(p.overtimeThreshold===undefined)clear('check-threshold');if(p.overtimeMultiplier===undefined)clear('check-mult');}
  if(slug==='overtime-calculator'&&d.rate!==undefined){clear('hours');if(p.overtimeThreshold===undefined)clear('threshold');if(p.overtimeMultiplier===undefined)clear('mult');}
  if(slug==='hourly-pay-calculator'&&p.amount!==undefined){if(d.weekly===undefined)clear('hours');if(p.paidWeeks===undefined)clear('weeks');}
  if(slug==='effective-hourly-rate-calculator'&&d.monthly!==undefined){if(d.monthDays===undefined)clear('work-days');if(p.paidHours===undefined)clear('paid-hours');if(p.extraHours===undefined)clear('extra-hours');if(p.workCosts===undefined)clear('cost');}
  if(slug==='job-offer-comparison-calculator'&&d.monthly!==undefined){const aName=$('a-name'),bName=$('b-name');if(aName){aName.value='Current job';changed.push(aName)}if(bName){bName.value='New offer';changed.push(bName)}clear('b-salary');if(d.monthDays===undefined)clear('a-days');if(p.paidHours===undefined)clear('a-hours');if(p.workCosts===undefined)clear('a-cost');if(p.commuteHours===undefined)clear('a-commute');}
  if(slug==='meeting-cost-calculator'&&d.rate!==undefined){clear('people');clear('minutes');clear('repeat');}
  if(slug==='time-savings-calculator'&&d.rate!==undefined){clear('before');clear('after');clear('repeat');if(p.paidWeeks===undefined)clear('weeks');}
  if(slug==='time-card-calculator'&&d.rate!==undefined){for(const e of document.querySelectorAll('#time-rows input')){e.value=e.type==='number'?'0':'';changed.push(e)}}
  if(slug==='timesheet-generator'&&d.rate!==undefined){for(const e of document.querySelectorAll('#rows input')){e.value=e.type==='number'?'0':'';changed.push(e)}}
  if(slug==='pto-calculator'&&p.leaveBalance!==undefined&&p.leaveAccrual===undefined)clear('accrual');
  if(slug==='payday-countdown'&&p.payFrequency){if(p.payFrequency==='monthly'&&p.payDay===undefined)clear('pay-day');if(['weekly','biweekly'].includes(p.payFrequency)&&!p.payAnchor)clear('pay-anchor');}
  if(slug==='work-hours-calculator'&&(p.start||p.end)){if(!p.start)clear('start');if(!p.end)clear('end');if(p.breakMinutes===undefined)clear('break');}
  if(slug==='clock-out-calculator'&&(p.start||p.paidHours!==undefined||p.breakMinutes!==undefined)){if(!p.start)clear('clock-in');if(p.paidHours===undefined){clear('paid-hours');clear('paid-minutes')}if(p.breakMinutes===undefined)clear('break-minutes');}
 }
 // All assignments happen before events; existing calculators own validation and rendering.
 if(a.extra==='income'){
  for(const e of changed)e.dispatchEvent(new Event('change',{bubbles:true}));
  // For a new, unsaved Income Clock, start an estimated calendar-income timeline from now.
  // Never synthesize earlier earnings, alter saved history or start a work timer.
  if(p.period!=='hourly'&&d.monthly!==undefined&&d.monthly>0&&$('income-sources')&&$('apply-sources')){
   const row=$('income-sources').firstElementChild;const amount=row?.querySelector('input[type=number]');const name=row?.querySelector('input[type=text]');
   if(amount&&name&&setField(amount,d.monthly)){name.value='Profile income';amount.dispatchEvent(new Event('input',{bubbles:true}));if($('initial-estimate'))$('initial-estimate').value='now';if(!$('apply-sources').disabled){$('apply-sources').click();const mode=$('income-mode');if(setField(mode,'salary'))mode.dispatchEvent(new Event('change',{bubbles:true}));changed.push(amount);}}
  }
 }else if(changed.length){
  // Existing listeners are attached to input/change; no Calculate/Save/Clock In click is synthesized.
  const e=changed[changed.length-1];e.dispatchEvent(new Event('input',{bubbles:true}));e.dispatchEvent(new Event('change',{bubbles:true}));
 }
 return {count:changed.length,saved:false};
}
const node=(tag,cls,txt)=>{const e=document.createElement(tag);if(cls)e.className=cls;if(txt!==undefined)e.textContent=txt;return e};
const button=(label,fn,cls='nova-profile-button')=>{let b=node('button',cls,label);b.type='button';b.addEventListener('click',fn);return b};
const money=(p,n)=>n===undefined?'—':P.money(n,p.currency);
let dialog,form,status,preview,first=false;
const nums=[['amount','Gross pay amount',0,1e9,'any'],['paidHours','Paid hours per workday',.01,24,'any'],['paidWeeks','Paid weeks per year (52 if paid all year)',.01,52,'any'],['breakMinutes','Unpaid break (minutes)',0,1439,1],['netMonthly','Monthly take-home income',0,1e9,'any'],['livingCosts','Monthly living expenses',0,1e9,'any'],['workCosts','Monthly work-related costs',0,1e9,'any'],['extraHours','Extra unpaid hours per day',0,24,'any'],['commuteHours','Daily commute hours',0,24,'any'],['overtimeThreshold','Regular-hours threshold per period',0,168,'any'],['overtimeMultiplier','Overtime pay multiplier',1,10,'any'],['payDay','Monthly payday (1–31)',1,31,1],['leaveBalance','Current available leave (days)',0,366,'any'],['leaveAccrual','Leave earned per period (days)',0,366,'any'],['annualLeave','Annual leave entitlement (days)',0,366,'any']];
const spec=Object.fromEntries(nums.map(x=>[x[0],x]));
function field(parent,k,label,type='text',options=null){const l=node('label','nova-profile-field',label);let e=node(options?'select':'input');e.id='nova-profile-'+k;e.name=k;if(options){e.add(new Option('Not specified',''));for(const [value,text] of options)e.add(new Option(text,value));}else{e.type=type;if(type==='number'){let s=spec[k];e.min=s[2];e.max=s[3];e.step=s[4];e.inputMode='decimal';e.placeholder='Optional';}if(type==='text')e.maxLength=180;}l.append(e);parent.append(l);return e;}
function numField(parent,k){return field(parent,k,spec[k][1],'number')}
function grid(parent){let g=node('div','nova-profile-grid');parent.append(g);return g}
function details(parent,title){let d=node('details','nova-profile-details');d.append(node('summary','',title));let g=grid(d);parent.append(d);return g}
function value(k){return form.elements.namedItem(k)?.value||''}
function collect(){let p={version:V,currency:value('currency'),zone:value('zone')};for(const k of Object.keys(choices))if(value(k))p[k]=value(k);for(const k of Object.keys(schema))if(value(k)!=='')p[k]=Number(value(k));for(const k of ['start','end','payAnchor','shiftAnchor','shiftPattern'])if(value(k))p[k]=value(k);let workdays=[...form.querySelectorAll('[name=workday]:checked')].map(e=>+e.value);if(workdays.length)p.workdays=workdays;return validate(p)}
function refreshPreview(){const income=pathSlug()==='live-pay-calculator';const period=form.elements.namedItem('period'),amount=form.elements.namedItem('amount');if(income){period.required=true;amount.required=period.value!=='irregular';amount.placeholder=amount.required?'Required':'Optional';}try{let p=collect(),d=derive(p);preview.textContent=d.rate===undefined?'Add pay and a work schedule to estimate hourly income.':`Estimated gross hourly pay: ${money(p,d.rate)}`;if(!status.dataset.cloudPending)status.textContent='';}catch{preview.textContent='Review your optional settings.'}}
function fill(p){form.reset();if(!status.dataset.cloudPending)status.textContent='';let pref=P.get();let defaults={currency:pref.currency,zone:pref.zone||'auto',...(p?{}:{paidWeeks:52})};for(const [k,v] of Object.entries({...defaults,...p})){let e=form.elements.namedItem(k);if(e&&typeof v!=='object'){if(k==='zone'&&e.tagName==='SELECT'&&![...e.options].some(o=>o.value===v))e.add(new Option(v,v));e.value=String(v);}}for(const e of form.querySelectorAll('[name=workday]'))e.checked=!!p?.workdays?.includes(+e.value);for(const k of ['time','date','week'])form.elements.namedItem('app-'+k).value=pref[k];form.elements.namedItem('app-theme').value=window.NovaTheme?.effective()==='dark'?'dark':'purple';refreshPreview();}
const trackingTool=()=>['live-pay-calculator','time-clock-tracker'].includes(pathSlug());
function openProfile(onboard=false){if(dialog?.open)return;first=onboard;dialog.dataset.novaOnboarding=onboard?'1':'0';fill(get());dialog.querySelector('[data-skip]').hidden=!onboard||trackingTool();dialog.querySelector('[data-remove]').hidden=!get();dialog.querySelector('[data-export]').hidden=!get();dialog.querySelector('[data-manage-profile]').hidden=!get();dialog.querySelector('[data-profile-intro]').textContent=trackingTool()?'Sign in and complete your required details to start tracking.':'Set up once. Use everywhere. Only currency and time zone are required.';dialog.showModal();window.dispatchEvent(new Event('nova:profile-open'));}
function exportProfile(){let p=get();if(!p)return;const url=URL.createObjectURL(new Blob([JSON.stringify(p,null,2)],{type:'application/json'})),a=node('a');a.href=url;a.download='novatime360-personal-profile.json';a.click();setTimeout(()=>URL.revokeObjectURL(url),1000);}
function makeDialog(){
 dialog=node('dialog','nova-profile-dialog');dialog.setAttribute('aria-labelledby','nova-profile-title');
 let head=node('div','nova-profile-head');let title=node('h2','','Personal Profile');title.id='nova-profile-title';head.append(title,button('×',()=>{if(first){try{storage.skip()}catch{}}dialog.close()},'nova-profile-close'));const intro=node('p','nova-profile-muted','Set up once. Use everywhere.');intro.dataset.profileIntro='';dialog.append(head,intro);const accountHost=node('section','nova-account-panel');accountHost.id='nova-account-panel';accountHost.setAttribute('aria-label','Nova Account');accountHost.append(node('p','nova-profile-muted','Sign in to use your profile on any device.'));dialog.append(accountHost);
 form=node('form','nova-profile-form');form.autocomplete='off';let g=grid(form);
 const currency=field(g,'currency','Preferred currency','text',currencies().map(c=>[c,c]));currency.remove(0);currency.required=true;
 const zone=field(g,'zone','Time zone','text',[['auto','Use device time zone'],...(window.NovaZones||[localZone()]).map(z=>[z,z.replaceAll('_',' ')])]);zone.remove(0);zone.required=true;
 field(g,'period','How are you paid?','text',[['monthly','Monthly salary'],['hourly','Hourly pay'],['weekly','Weekly pay'],['annual','Annual salary'],['irregular','Irregular / no fixed income']]);numField(g,'amount');numField(g,'paidHours');numField(g,'paidWeeks');
 const weekdays=node('fieldset','nova-profile-weekdays');weekdays.append(node('legend','','Usual working days (optional)'));const dayNames=['Sun','Mon','Tue','Wed','Thu','Fri','Sat'];for(let i=0;i<7;i++){const l=node('label');const e=node('input');e.type='checkbox';e.name='workday';e.value=String(i);l.append(e,document.createTextNode(dayNames[i]));weekdays.append(l);}form.append(weekdays);
 preview=node('p','nova-profile-estimate');preview.setAttribute('aria-live','polite');form.append(preview);
 let w=details(form,'Work schedule & overtime');field(w,'start','Usual start time','time');field(w,'end','Usual finish time','time');for(const k of ['breakMinutes','extraHours','commuteHours','workCosts','overtimeThreshold','overtimeMultiplier'])numField(w,k);field(w,'shiftPattern','Rotating pattern (D N O)','text');field(w,'shiftAnchor','Pattern start date','date');
 let m=details(form,'Take-home income & expenses');numField(m,'netMonthly');numField(m,'livingCosts');
 let pay=details(form,'Payday & leave');field(pay,'payFrequency','Payday frequency','text',[['monthly','Monthly'],['weekly','Weekly'],['biweekly','Every two weeks'],['last','Last working day of month']]);numField(pay,'payDay');field(pay,'payAnchor','Known scheduled payday','date');field(pay,'payRule','If payday is a non-working day','text',[['none','No adjustment'],['previous','Previous working day'],['next','Next working day']]);numField(pay,'leaveBalance');numField(pay,'leaveAccrual');field(pay,'leavePeriod','Leave accrual period','text',[['month','Monthly'],['week','Weekly'],['year','Yearly'],['pay','Per pay period']]);numField(pay,'annualLeave');
 let ap=details(form,'App Preferences');field(ap,'app-theme','Appearance','text',[['purple','Nova Purple'],['dark','Dark']]).remove(0);field(ap,'app-time','Time display','text',[['24','24-hour'],['12','12-hour (AM/PM)']]).remove(0);field(ap,'app-date','Date display','text',[['iso','YYYY-MM-DD'],['dmy','DD/MM/YYYY'],['mdy','MM/DD/YYYY']]).remove(0);field(ap,'app-week','Calendar first day','text',[['mon','Monday'],['sun','Sunday']]).remove(0);
 form.append(node('p','nova-profile-muted','Real data. Real insights. Use realistic values. Leave unknown amounts blank.'));
 status=node('p','nova-profile-status');status.setAttribute('role','status');form.append(status);
 let actions=node('div','nova-profile-actions');let save=node('button','primary','Save & personalize');save.type='submit';let skip=button('Skip for now',()=>{if(first){try{storage.skip()}catch{}}dialog.close()});skip.dataset.skip='';actions.append(save,skip);form.append(actions);
 let manage=node('details','nova-profile-details');manage.dataset.manageProfile='';manage.append(node('summary','','Manage profile'));let more=node('div','nova-profile-actions');let ex=button('Download profile',exportProfile);ex.dataset.export='';let rm=button('Delete profile',()=>{if(confirm('Delete only your shared profile? Previously saved tool records will not be changed.')){try{storage.remove();dialog.close()}catch{status.textContent='Could not delete profile.'}}});rm.dataset.remove='';more.append(ex,rm);manage.append(more);form.insertBefore(manage,status);dialog.append(form);document.body.append(dialog);
 form.addEventListener('input',refreshPreview);form.addEventListener('change',refreshPreview);form.addEventListener('submit',e=>{e.preventDefault();try{const p=storage.save(collect(),Object.fromEntries(['time','date','week'].map(k=>[k,value('app-'+k)])));window.NovaTheme?.change(value('app-theme'));if(window.NovaAccountCache.get()){status.dataset.cloudPending='1';status.textContent='Saving…';}else{delete status.dataset.cloudPending;status.textContent='Saved.';}const slug=pathSlug();if(adapters.has(slug)){const b=$('nova-profile-tool-note');if(first&&!hasSaved(adapters.get(slug))){const r=apply(slug,p,true);if(b)b.textContent=r.count?'Personal defaults applied · '+adapters.get(slug).note:'Profile saved · '+adapters.get(slug).note;}else if(b)b.textContent='Profile updated. Existing records are unchanged.';} }catch(err){status.textContent=err.message||'Unable to save on this device.'}});
 dialog.addEventListener('cancel',()=>{if(first){try{storage.skip()}catch{}}});dialog.addEventListener('close',()=>window.dispatchEvent(new Event('nova:profile-close')));
 return dialog;
}
function toolBanner(slug){let a=adapters.get(slug);if(!a||['live-pay-calculator','time-clock-tracker'].includes(slug)||['decimal-hours-converter','time-duration-calculator','time-addition-calculator','date-calculator'].includes(slug))return;let host=document.querySelector('.tool-heading')||document.querySelector('main h1');if(!host)return;const banner=node('div','nova-profile-tool-banner');banner.id='nova-profile-tool-banner';let note=node('p','');note.id='nova-profile-tool-note';let actions=node('div','nova-profile-tool-actions');let detail=node('details','nova-profile-tool-detail');detail.append(node('summary','','Calculation notes'),node('p','',a.note+' Review remaining fields; example values are not actual records.'));let applyButton=button('Reapply defaults',()=>{const p=get();if(!p){openProfile();return}if(!confirm('Apply your profile to compatible fields in this tool? Current unsaved inputs may change.'))return;const r=apply(slug,p,false,true);note.textContent=r.count?'Personal profile applied. Review remaining inputs.':'Review the calculation notes.';});actions.append(applyButton,button('Edit profile',()=>openProfile()));banner.append(note,actions,detail);host.after(banner);
 function update(initial=false){const p=get();banner.hidden=!p;if(!p)return;const keys=Object.values(a.fields(p,derive(p))).filter(x=>x!==undefined);if(!keys.length&&a.extra===null){banner.hidden=true;return;}if(hasSaved(a)){note.textContent='Using your saved settings. Apply your profile if needed.';applyButton.hidden=false;return;}applyButton.hidden=(!keys.length&&a.extra===null)||['live-pay-calculator','time-clock-tracker'].includes(slug);if(initial){let r=apply(slug,p,true);note.textContent=r.count?'Personal profile applied. Review remaining inputs.':'Personal profile available.';}else note.textContent='Profile updated. Apply it if needed.';}
 update(true);listeners.add(()=>update(false));
 // Keep the original exact numeric input for calculators and exports; show a rounded view when not editing.
 for(const id of (slug==='time-price-calculator'?['actual-rate']:[])){const e=$(id);if(!e||e.type!=='number')continue;const wrap=document.createElement('span');wrap.className='nova-rate-wrap';e.before(wrap);wrap.append(e);const view=node('span','nova-rate-view');view.setAttribute('aria-hidden','true');wrap.append(view);function paint(){const v=Number(e.value),visible=!!e.value.trim()&&Number.isFinite(v)&&e.validity.valid&&!e.disabled&&!e.readOnly&&document.activeElement!==e;view.hidden=!visible;wrap.classList.toggle('nova-rate-rounded',visible);view.textContent=visible?v.toLocaleString('en-US',{minimumFractionDigits:2,maximumFractionDigits:2}):'';}e.addEventListener('focus',paint);e.addEventListener('blur',paint);e.addEventListener('input',paint);e.addEventListener('change',paint);banner.addEventListener('click',()=>queueMicrotask(paint));listeners.add(paint);new MutationObserver(paint).observe(e,{attributes:true,attributeFilter:['disabled','readonly']});paint();}

}
function dashboard(){const host=$('workspace-grid');if(!host)return;const panel=node('section','nova-profile-dashboard');panel.setAttribute('aria-label','Shared personal profile');let top=node('div','nova-profile-dashboard-head');top.append(node('h2','','Your personal profile'),button('Edit profile',()=>openProfile()));let body=node('div','nova-profile-dashboard-body');panel.append(top,body);host.before(panel);let revealed=false;function draw(){body.replaceChildren();const p=get();if(!p){body.append(node('p','nova-profile-muted','Set up your profile to personalize compatible tools.'),button('Set up profile',()=>openProfile()));return;}const d=derive(p);body.append(button(revealed?'Hide private values':'Show private values',()=>{revealed=!revealed;draw()}));let g=grid(body);const items=[['Monthly gross income',money(p,d.monthly)],['Estimated gross hourly pay',money(p,d.rate)],['Paid hours / week',d.weekly===undefined?'—':d.weekly.toFixed(2)+' h'],['Monthly surplus (estimated)',money(p,d.surplus)]];for(let [label,v] of items){let x=node('div','nova-profile-metric');x.append(node('small','',label),node('strong','',revealed?v:'••••'));g.append(x);}body.append(node('p','nova-profile-muted','Profile estimates only. Saved tool and work history below remain separate.'));}draw();listeners.add(()=>{revealed=false;draw()});}
function init(){if(!P||!document.body||document.querySelector('.nova-profile-dialog'))return;const style=node('link');style.rel='stylesheet';style.href=profileCssURL;document.head.append(style);makeDialog();
 const accountScript=node('script');accountScript.src=new URL('nova-account-v17.js',profileCssURL).href;accountScript.defer=true;accountScript.onerror=()=>{const h=$('nova-account-panel');if(h)h.textContent='Unable to sign in. You can still use calculators.'};document.head.append(accountScript);
 const slug=pathSlug(),home=!!document.querySelector('.home-hero');
 if(!adapters.has(slug)&&slug){const fields=[...document.querySelectorAll('[data-nova-profile][id]')];if(fields.length){registerAdapter(slug,{keys:[...(document.body.dataset.novaProfileStorage||'').split(',').map(x=>x.trim()).filter(Boolean)],fields:(p,d)=>Object.fromEntries(fields.map(e=>[e.id,own(d,e.dataset.novaProfile)?d[e.dataset.novaProfile]:p[e.dataset.novaProfile]])),note:'Review any remaining inputs.',extra:null});}}
 if(slug==='privacy'){const m=document.querySelector('main');if(m&&!$('nova-profile-privacy')){const section=node('section','info');section.id='nova-profile-privacy';section.append(node('h2','','Optional personal profile'),node('p','','Guest profiles stay in local browser storage. If you sign in with Google and choose to use cloud sync, Firebase Authentication handles your account (sign-in may persist on this browser until you sign out), Google Fraud Defense / reCAPTCHA Enterprise evaluates requests for abuse prevention, and Cloud Firestore stores your profile (including optional income, schedule, leave and expense fields), display preferences, revision and update timestamp. The account copy is held in this tab session, not merged with the guest profile without consent. Account tracking records (income settings, start dates, income changes, sessions and shift records) are stored in Firestore when you use a signed-in tracking tool. Calculator drafts, old device records and theme remain local; signing out does not erase these old records. Do not save private tool records on shared devices. You may export or delete your profile, sign out, or delete your cloud profile and Firebase account from Profile. Pending changes are not guaranteed to survive closing the tab. Data is not used for advertising by this feature. Google processes authentication and cloud data under its applicable privacy terms. Contact novawork360@gmail.com for questions. Profile exports are unencrypted; keep them private. This is not a bank account or payment service.'));m.append(section);for(const q of m.querySelectorAll('p')){if(q===section.querySelector('p'))continue;if(q.textContent.includes('No account is required'))q.textContent=q.textContent.replace('No account is required','No account is required to use calculators; optional Google sign-in and cloud profile sync are described below');}}}
 toolBanner(slug);dashboard();
 // Show the optional onboarding at most once per browser, on a relevant calculator only.
 const independent=['decimal-hours-converter','time-duration-calculator','time-addition-calculator','date-calculator'];
 if(adapters.has(slug)&&!independent.includes(slug)&&!['live-pay-calculator','time-clock-tracker'].includes(slug)&&!get()&&!readRaw(SETUP)&&!readRaw('novatime360.account.auth.v1')&&!window.NovaAccountCache.get()){
  try{localStorage.setItem(SETUP,'seen-v171')}catch{}openProfile(true);
 }
}
// Window load is intentionally not required: all deferred tool scripts and document-level ready handlers have run at this point.
if(document.readyState==='loading')window.addEventListener('DOMContentLoaded',()=>setTimeout(init,0),{once:true});else setTimeout(init,0);
})();
