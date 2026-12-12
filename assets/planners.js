'use strict';
(() => {
 const root=document.querySelector('[data-planner]'); if(!root)return;
 const $=id=>document.getElementById(id), num=(id,min=0,max=1e9)=>{let e=$(id),v=Number(e.value);if(!e.value.trim()||!Number.isFinite(v)||v<min||v>max||!e.validity.valid)throw Error('Check '+e.labels[0].textContent.trim()+'.');return v;};
 const fmt=n=>n.toLocaleString('en-US',{minimumFractionDigits:2,maximumFractionDigits:2});
 const time=s=>{s=Math.max(0,Math.floor(s));return [Math.floor(s/3600),Math.floor(s/60)%60,s%60].map(x=>String(x).padStart(2,'0')).join(':');};
 const currency=()=> $('currency').value;
 const cash=n=>currency()+' '+fmt(n);
 const msg=s=>{$('planner-status').textContent=s;};
 const bind=(id,fn)=>$(id).addEventListener('click',fn);
 const output=(label,value,rows)=>{let r=$('planner-result');r.classList.remove('error');r.replaceChildren();let small=document.createElement('small');small.textContent=label;let big=document.createElement('div');big.className='main-number';big.textContent=value;r.append(small,big);let grid=document.createElement('div');grid.className='result-grid';for(let [k,v] of rows){let d=document.createElement('div'),a=document.createElement('small'),b=document.createElement('strong');a.textContent=k;b.textContent=v;d.append(a,b);grid.append(d);}r.append(grid);};
 const err=e=>{let r=$('planner-result');r.classList.add('error');r.textContent=e.message;};
 async function copy(s){try{await navigator.clipboard.writeText(s);msg('Copied.');}catch{msg('Clipboard unavailable. Select and copy the result manually.');}}
 if(root.dataset.planner!=='live-pay-calculator'){
  let current='';
  function calc(){try{let rows,label,value;if(root.dataset.planner==='clock-out-calculator'){
   let s=$('clock-in').value;if(!/^\d\d:\d\d$/.test(s))throw Error('Enter a clock-in time.');let [h,m]=s.split(':').map(Number),paid=num('paid-hours',0,24)*60+num('paid-minutes',0,59),br=num('break-minutes',0,1440),all=paid+br;if(all>1440)throw Error('Paid time plus breaks must be at most 24 hours.');let end=h*60+m+all,day=Math.floor(end/1440),t=end%1440;label='Your clock-out time';value=String(Math.floor(t/60)).padStart(2,'0')+':'+String(t%60).padStart(2,'0')+(day?' (next day)':'');rows=[['Paid working time',time(paid*60)],['Unpaid breaks',br+' min'],['Total shift length',time(all*60)]];
  }else{let salary=num('monthly-pay'),days=num('work-days',1,31),hours=num('paid-hours',0.01,24),extra=num('extra-hours',0,24),cost=num('cost');if(hours+extra>24)throw Error('Total daily time must be at most 24 hours.');let paid=days*hours,total=days*(hours+extra);label='Effective hourly return';value=cash((salary-cost)/total);rows=[['Nominal hourly pay',cash(salary/paid)],['Pay minus work costs',cash(salary-cost)],['Total hours committed',fmt(total)],['Additional unpaid hours',fmt(days*extra)]];}
  output(label,value,rows);current=[label+': '+value,...rows.map(([k,v])=>k+': '+v)].join('\n');$('copy-result').disabled=false;msg('');}catch(e){err(e);current='';$('copy-result').disabled=true;}}
  root.addEventListener('input',calc);root.addEventListener('change',calc);root.addEventListener('submit',e=>{e.preventDefault();calc();});bind('copy-result',()=>copy(current));root.addEventListener('reset',()=>setTimeout(calc,0));calc();return;
 }
 // Timestamp-based session math, independent of background timer throttling.
 const KEY='novatime360.live.v1';let session={elapsed:0,started:null,rate:null}, lastResult='', saving=false;
 const elapsed=now=>session.elapsed+(session.started===null?0:Math.max(0,now-session.started));
 const pause=now=>{session.elapsed=elapsed(now);session.started=null;};
 const inputs=['income-mode','currency','hourly-rate','monthly-salary','daily-goal'];
 function save(){if(!saving)return;try{localStorage.setItem(KEY,JSON.stringify({version:1,values:Object.fromEntries(inputs.map(id=>[id,$(id).value])),session}));msg('Saved on this device.');}catch{msg('Browser storage unavailable. Keep this page open.');}}
 function clear(){try{localStorage.removeItem(KEY);}catch{msg('Unable to clear browser storage.');return false;}return true;}
 function restore(){try{let v=JSON.parse(localStorage.getItem(KEY)||'null');if(!v||v.version!==1)return;for(let id of inputs)if(typeof v.values?.[id]==='string')$(id).value=v.values[id];let s=v.session;if(s&&Number.isFinite(s.elapsed)&&s.elapsed>=0&&(s.started===null||Number.isFinite(s.started))&&(s.rate===null||Number.isFinite(s.rate)&&s.rate>=0&&s.rate<=1e9))session=s;saving=true;$('remember-live').checked=true;}catch{msg('Saved settings could not be loaded.');}}
 function render(){let work=$('income-mode').value==='work';$('work-fields').hidden=!work;$('salary-fields').hidden=work;$('work-actions').hidden=!work;$('hourly-rate').disabled=session.rate!==null;$('start-live').disabled=session.started!==null;$('start-live').textContent=session.elapsed>0?'Resume':'Start';$('pause-live').disabled=session.started===null;
 try{let now=Date.now(),amount,totalDay,monthToDate,perSecond,caption,clock,goal=num('daily-goal');if(work){let rate=session.rate??num('hourly-rate');let seconds=elapsed(now)/1000;perSecond=rate/3600;amount=seconds*perSecond;clock=time(seconds);caption=session.started!==null?'Running · estimated gross session pay':session.elapsed>0?'Paused · estimated gross session pay':'Ready · estimated gross session pay';$('live-extra').textContent='Session total; a session can cross midnight. Reset to begin a new shift.';}
 else{let salary=num('monthly-salary'),d=new Date(now),start=new Date(d.getFullYear(),d.getMonth(),d.getDate()),end=new Date(d.getFullYear(),d.getMonth(),d.getDate()+1),days=new Date(d.getFullYear(),d.getMonth()+1,0).getDate(),fraction=Math.max(0,Math.min(1,(now-start)/(end-start)));totalDay=salary/days;amount=totalDay*fraction;monthToDate=totalDay*(d.getDate()-1+fraction);perSecond=totalDay/((end-start)/1000);clock=d.toLocaleTimeString();caption='Today · estimated calendar-day allocation';$('live-extra').textContent='Daily allocation: '+cash(totalDay)+' · Month to date: '+cash(monthToDate)+' · Not actual payments.';}
 $('live-caption').textContent=caption;$('live-amount').textContent=cash(amount);$('live-clock').textContent=clock;$('live-minute').textContent=cash(perSecond*60);$('live-hour').textContent=cash(perSecond*3600);$('goal-wrap').hidden=goal===0;$('goal-progress').value=goal?Math.min(100,amount/goal*100):0;$('goal-text').textContent=goal?Math.round(amount/goal*100)+'% of '+cash(goal)+' target':'';$('live-error').textContent='';$('copy-result').disabled=false;lastResult=[caption,cash(amount),clock,$('live-extra').textContent].join('\n');}catch(e){$('live-error').textContent=e.message;$('live-amount').textContent='—';$('live-clock').textContent='—';$('live-minute').textContent='—';$('live-hour').textContent='—';$('live-extra').textContent='';$('goal-wrap').hidden=true;$('copy-result').disabled=true;lastResult='';}}
 bind('start-live',()=>{try{if(session.started!==null)return;session.rate=session.rate??num('hourly-rate');session.started=Date.now();save();render();}catch(e){msg(e.message);}});
 bind('pause-live',()=>{pause(Date.now());save();render();});
 bind('reset-live',()=>{if((session.elapsed||session.started!==null)&&!confirm('Reset this session and its estimated earnings?'))return;session={elapsed:0,started:null,rate:null};save();render();});
 bind('copy-result',()=>copy(lastResult));
 bind('clear-live',()=>{if(!confirm('Clear saved live income settings and reset the current session?'))return;if(!clear())return;saving=false;$('remember-live').checked=false;session={elapsed:0,started:null,rate:null};$('income-mode').value='work';$('currency').value='USD';$('hourly-rate').value='25';$('monthly-salary').value='5000';$('daily-goal').value='200';render();msg('Local data cleared.');});
 $('remember-live').addEventListener('change',()=>{saving=$('remember-live').checked;if(saving)save();else if(clear())msg('Saved data removed.');});
 for(let id of inputs)$(id).addEventListener('change',()=>{if(id==='income-mode'&&$('income-mode').value!=='work'&&session.started!==null)pause(Date.now());save();render();});
 for(let id of ['hourly-rate','monthly-salary','daily-goal'])$(id).addEventListener('input',render);
 bind('focus-live',async()=>{let panel=$('live-display');try{if(document.fullscreenElement)await document.exitFullscreen();else if(panel.requestFullscreen)await panel.requestFullscreen();else msg('Fullscreen is not supported by this browser.');}catch{msg('Fullscreen is not available.');}});
 window.addEventListener('pagehide',save);document.addEventListener('visibilitychange',render);window.addEventListener('storage',e=>{if(e.key===KEY)msg('Settings changed in another tab. Reload before saving again.');});restore();render();setInterval(render,250);
})();
