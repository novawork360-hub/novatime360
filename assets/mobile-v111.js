'use strict';
(()=>{const root=document.querySelector('[data-income-v5]');if(!root)return;const $=id=>document.getElementById(id),mq=matchMedia('(max-width:640px)'),advanced=document.createElement('details'),summary=document.createElement('summary'),body=document.createElement('div');advanced.className='income-mobile-advanced';summary.textContent='Advanced settings';body.className='income-mobile-advanced-body';advanced.append(summary,body);let nodes=[$('income-precision')?.closest('label'),$('income-compact')?.closest('label'),$('keep-awake')?.closest('label')].filter(Boolean),install=[$('income-install'),$('install-help')].filter(Boolean),all=[...nodes,...install],markers=all.map(n=>{let m=document.createComment('original position');n.before(m);return m;});let installed=false;function layout(){if(mq.matches&&!installed){let anchor=$('offline-status');anchor.before(advanced);nodes.forEach(n=>body.append(n));anchor.before(...install);installed=true;}else if(!mq.matches&&installed){all.forEach((n,i)=>markers[i].after(n));advanced.remove();installed=false;}}layout();mq.addEventListener?.('change',layout);})();

/* V1.3.6 — short Income Clock choices: one tap, no native popup on phones.
   Native selects remain the source of truth and retain desktop behaviour. */
(()=>{
  if(!document.querySelector('[data-income-v5]'))return;
  const mq=matchMedia('(max-width:640px)'), menus=[];
  let opened=null;
  for(const id of ['income-mode','income-period','goal-period','shift-type','initial-estimate','income-precision']){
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
