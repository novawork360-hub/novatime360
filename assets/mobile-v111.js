'use strict';
/* V1.3.6 — short Income Clock choices: one tap, no native popup on phones.
   Native selects remain the source of truth and retain desktop behaviour. */
(()=>{
  if(!document.querySelector('[data-income-v5]'))return;
  const mq=matchMedia('(max-width:640px)'), menus=[];
  let opened=null;
  for(const id of ['income-mode','goal-period','shift-type','initial-estimate','income-precision']){
    const select=document.getElementById(id), label=select?.closest('label');
    if(!select||!label||select.multiple||select.options.length>8)continue;
    const name=Array.from(label.childNodes).filter(n=>n.nodeType===3).map(n=>n.textContent.trim()).filter(Boolean).join(' ')||id;
    const wrap=document.createElement('div');wrap.className='nova-short-picker';
    const trigger=document.createElement('button');trigger.type='button';trigger.className='nova-short-trigger';trigger.setAttribute('aria-haspopup','listbox');trigger.setAttribute('aria-expanded','false');trigger.setAttribute('aria-controls',id+'-short-list');
    const value=document.createElement('span');value.className='nova-short-value';
    const arrow=document.createElement('span');arrow.className='nova-short-arrow';arrow.setAttribute('aria-hidden','true');arrow.textContent='⌄';trigger.append(value,arrow);
    const list=document.createElement('div');list.id=id+'-short-list';list.className='nova-short-list';list.setAttribute('role','listbox');list.setAttribute('aria-label',name);list.hidden=true;
    const options=[];
    function sync(){value.textContent=select.selectedOptions[0]?.textContent||'Choose';trigger.setAttribute('aria-label',name+': '+value.textContent);trigger.disabled=select.disabled;for(const b of options){const selected=select.value===b.dataset.value;b.setAttribute('aria-selected',String(selected));b.disabled=!!Array.from(select.options).find(o=>o.value===b.dataset.value)?.disabled;b.tabIndex=selected?0:-1;}if(select.disabled)close(false);}
    function close(returnFocus=false){list.hidden=true;trigger.setAttribute('aria-expanded','false');if(opened===menu)opened=null;if(returnFocus&&mq.matches&&!trigger.disabled)trigger.focus({preventScroll:true});}
    function open(keyboard=false){if(select.disabled||!mq.matches)return;if(opened&&opened!==menu)opened.close(false);sync();list.hidden=false;trigger.setAttribute('aria-expanded','true');opened=menu;if(keyboard)(options.find(b=>b.getAttribute('aria-selected')==='true'&&!b.disabled)||options.find(b=>!b.disabled))?.focus({preventScroll:true});}
    const menu={wrap,close,sync,trigger,select};
    for(const option of select.options){const b=document.createElement('button');b.type='button';b.dataset.value=option.value;b.className='nova-short-option';b.setAttribute('role','option');b.textContent=option.textContent;b.addEventListener('click',e=>{e.preventDefault();e.stopPropagation();if(select.disabled||b.disabled)return;const changed=select.value!==b.dataset.value;select.value=b.dataset.value;close(true);if(changed)select.dispatchEvent(new Event('change',{bubbles:true}));sync();});options.push(b);list.append(b);}
    trigger.addEventListener('click',e=>{e.preventDefault();e.stopPropagation();list.hidden?open(e.detail===0):close(false);});
    trigger.addEventListener('keydown',e=>{if(e.key==='ArrowDown'||e.key==='ArrowUp'){e.preventDefault();open(true)}else if(e.key==='Escape'){e.preventDefault();close(false)}});
    list.addEventListener('keydown',e=>{if(e.key==='Escape'){e.preventDefault();e.stopPropagation();close(true);return;}if(e.key==='Tab'){close(true);return;}if(['ArrowUp','ArrowDown','Home','End'].includes(e.key)){e.preventDefault();const arr=options.filter(b=>!b.disabled);const i=arr.indexOf(document.activeElement);const n=e.key==='Home'?0:e.key==='End'?arr.length-1:Math.max(0,Math.min(arr.length-1,i+(e.key==='ArrowDown'?1:-1)));arr[n]?.focus({preventScroll:true});}});
    wrap.append(trigger,list);select.after(wrap);select.classList.add('nova-short-native');select.addEventListener('change',sync);new MutationObserver(sync).observe(select,{attributes:true,attributeFilter:['disabled','selected'],subtree:true});menus.push(menu);sync();
  }
  const syncAll=()=>menus.forEach(m=>m.sync());
  const scheduleSync=()=>queueMicrotask(syncAll);
  document.addEventListener('pointerdown',e=>{if(opened&&!opened.wrap.contains(e.target))opened.close(false)},true);
  document.addEventListener('focusin',e=>{if(opened&&!opened.wrap.contains(e.target))opened.close(false)});
  document.addEventListener('click',scheduleSync,true);document.addEventListener('change',scheduleSync,true);document.addEventListener('input',scheduleSync,true);
  window.addEventListener('pageshow',syncAll);window.addEventListener('storage',scheduleSync);
  mq.addEventListener?.('change',()=>{if(opened)opened.close(false);syncAll()});
})();

/* V1.4 — result-first layout, preserve the native controls and calculation engine. */
(()=>{
 const root=document.querySelector('[data-income-v5]');if(!root)return;
 const $=id=>document.getElementById(id),mode=$('income-mode'),period=$('income-period'),editor=$('income-editor'),live=$('live-display'),cost=$('income-time-cost');
 if(!mode||!period||!editor||!live||!cost)return;
 root.classList.add('income-v14');
 const heading=document.querySelector('.tool-heading h1');const headingText=heading&&[...heading.childNodes].find(n=>n.nodeType===3&&n.textContent.trim());if(headingText)headingText.textContent='Income Clock ';const intro=document.querySelector('.tool-heading p');if(intro)intro.textContent='See your estimated earnings in real time.';
 const labelText=(label,text)=>{if(!label)return;const n=[...label.childNodes].find(n=>n.nodeType===3&&n.textContent.trim());if(n)n.textContent=text;};
 const modeLabel=mode.closest('label'),fields=modeLabel.parentElement;
 const top=document.createElement('div');top.className='income-mode-v14';fields.before(top);top.append(modeLabel);
 const privacy=$('income-private')?.closest('label');if(privacy){labelText(privacy,' Privacy mode');privacy.title='Hide amounts on display and editor';$('income-private').setAttribute('aria-label','Privacy mode — hide amounts on display and editor');top.append(privacy);}
 labelText($('income-zone')?.closest('label'),'Time zone');labelText($('income-precision')?.closest('label'),'Decimal places');
 const details=document.createElement('details');details.className='income-settings-v14';const summary=document.createElement('summary');summary.textContent='Settings';const body=document.createElement('div');body.className='income-settings-body-v14';details.append(summary,body);cost.after(details);body.append(fields);
 const remember=$('remember-live')?.closest('label');labelText(remember,' Remember settings');if(remember)body.append(remember);
 for(const id of ['income-compact','keep-awake']){const x=$(id)?.closest('label');if(x)body.append(x);}
 const actions=$('backup-income')?.closest('.actions');if(actions)body.append(actions);const restore=$('restore-income')?.closest('label');if(restore)body.append(restore);
 for(const id of ['income-install','install-help','offline-status']){const x=$(id);if(x)body.append(x);}
 const cs=cost.querySelector('summary');if(cs)cs.textContent='Time Cost';
 // Keep the real period select and its existing onchange handler; visible buttons are mutually exclusive.
 const periodLabel=period.closest('label');periodLabel.classList.add('income-period-label-v14');period.classList.add('income-period-native-v14');
 const group=document.createElement('div');group.className='income-period-v14';group.setAttribute('role','group');group.setAttribute('aria-label','Display period');
 const labels={day:'Today',month:'Month',year:'Year'};
 const segments=[...period.options].map(o=>{const b=document.createElement('button');b.type='button';b.dataset.value=o.value;b.textContent=labels[o.value]||o.textContent;b.setAttribute('aria-label',o.textContent);b.onclick=e=>{e.preventDefault();e.stopPropagation();if(period.disabled)return;if(period.value!==o.value){period.value=o.value;period.dispatchEvent(new Event('change',{bubbles:true}));}syncPeriod();};group.append(b);return b;});
 periodLabel.after(group);periodLabel.hidden=true;
 function syncPeriod(){for(const b of segments){b.setAttribute('aria-pressed',String(b.dataset.value===period.value));b.disabled=period.disabled;}}
 group.addEventListener('keydown',e=>{if(!['ArrowLeft','ArrowRight','Home','End'].includes(e.key))return;const i=segments.indexOf(document.activeElement);if(i<0)return;e.preventDefault();let j=e.key==='Home'?0:e.key==='End'?segments.length-1:(i+(e.key==='ArrowLeft'?-1:1)+segments.length)%segments.length;segments[j].focus();segments[j].click();});
 // The engine moves #income-editor for each mode. Keep its own element intact and follow it.
 const toggle=document.createElement('button');toggle.type='button';toggle.className='income-editor-toggle-v14';toggle.setAttribute('aria-controls','income-editor');const text=document.createElement('span'),chev=document.createElement('span');chev.setAttribute('aria-hidden','true');chev.textContent='⌄';toggle.append(text,chev);editor.before(toggle);
 let open=true,lastMode=null;
 function isConfigured(){if(mode.value==='work'){try{const snap=window.NovaIncomeSnapshot?.();return !!snap&&(snap.active||snap.main.value>0);}catch{return false;}}try{let snap=window.NovaIncomeSnapshot?.();if(!snap)return false;if(mode.value==='shift')return true;return snap.rows.some(r=>r.id==='second'&&Number(r.value)>0)||snap.main.value>0;}catch{return false;}}
 function update(){if(toggle.nextElementSibling!==editor)editor.before(toggle);if(lastMode!==mode.value){lastMode=mode.value;open=!isConfigured();}if($('income-private')?.checked){toggle.hidden=true;root.classList.remove('income-editor-collapsed-v14');}else{toggle.hidden=false;root.classList.toggle('income-editor-collapsed-v14',!open);}text.textContent=mode.value==='salary'?(isConfigured()?'Income':'Set income'):mode.value==='shift'?(isConfigured()?'Shift':'Set shift'):'Work settings';toggle.setAttribute('aria-expanded',String(open));syncPeriod();}
 toggle.onclick=()=>{open=!open;update();};
 root.addEventListener('change',()=>queueMicrotask(update));root.addEventListener('click',()=>queueMicrotask(update));window.addEventListener('pageshow',update);
 // Restore/clear can change properties without firing change. Observe only engine visibility/disabled state, not ticking text.
 const observer=new MutationObserver(()=>update());observer.observe(root,{childList:true,subtree:false});observer.observe(editor,{attributes:true,attributeFilter:['hidden']});observer.observe(period,{attributes:true,attributeFilter:['disabled']});
 update();
})();
