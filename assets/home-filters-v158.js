/* V1.5.8 — Personal filters share the original catalog and local data. */
(()=>{'use strict';
 function init(){
  const tools=document.getElementById('tools'), search=document.getElementById('search');
  const nav=tools?.querySelector('.category-jumps');
  if(!tools||!search||!nav||!nav.querySelector('button[data-category="all"]')||nav.dataset.novaPersonalFilters)return;
  nav.dataset.novaPersonalFilters='true'; document.body.classList.add('home-v158');
  const legacyPanels=[...document.querySelectorAll('.home-saved-panel')];
  legacyPanels.forEach(panel=>panel.setAttribute('aria-hidden','true'));
  const items=[...tools.querySelectorAll('.catalog-item')];
  const groups=[...tools.querySelectorAll('.tool-group')];
  const originalTabs=[...nav.querySelectorAll('button[data-category]')];
  const bySlug=new Map(items.map(item=>[item.querySelector('.tool-card')?.getAttribute('href')?.split('/')[0],item]));
  const keys=['favorites','recent']; let mode=null;
  const tabs=new Map();
  for(const [key,label] of [['favorites','Favorites'],['recent','Recent']]){
   const button=document.createElement('button');button.type='button';button.dataset.personalFilter=key;button.textContent=label;button.setAttribute('aria-pressed','false');tabs.set(key,button);
   button.addEventListener('click',()=>select(key));
  }
  nav.prepend(...tabs.values());
  const info=document.createElement('div');info.className='nova-personal-info';info.hidden=true;
  const status=document.createElement('span');status.setAttribute('role','status');status.setAttribute('aria-live','polite');
  const clear=document.createElement('button');clear.type='button';clear.className='nova-personal-clear';clear.textContent='Clear';
  info.append(status,clear);(tools.querySelector('.nova-catalog-head')||nav).after(info);
  function records(key){try{const raw=JSON.parse(localStorage.getItem('novatime360.discovery.v1')||'{}');return [...new Set((Array.isArray(raw[key])?raw[key]:[]).filter(slug=>bySlug.has(slug)))].slice(0,key==='recent'?8:50)}catch{return []}}
  function reset(){mode=null;delete tools.dataset.personalFilter;for(const button of tabs.values())button.setAttribute('aria-pressed','false');for(const item of items)item.style.removeProperty('order');info.hidden=true;}
  function render(){
   if(!mode)return;
   const ids=records(mode),rank=new Map(ids.map((slug,index)=>[slug,index]));
   for(const [slug,item] of bySlug){const visible=rank.has(slug);item.hidden=!visible;const link=item.querySelector('.tool-card');if(link)link.hidden=!visible;if(mode==='recent'&&visible)item.style.order=String(rank.get(slug));else item.style.removeProperty('order');}
   for(const group of groups)group.hidden=!group.querySelector('.catalog-item:not([hidden])');
   for(const b of originalTabs)b.setAttribute('aria-pressed','false');
   for(const [key,b] of tabs)b.setAttribute('aria-pressed',String(mode===key));
   tools.dataset.personalFilter=mode;info.hidden=false;
   status.textContent=ids.length?`${ids.length} ${mode==='favorites'?'favorite':'recently used'} tool${ids.length===1?'':'s'}`:mode==='favorites'?'No favorite tools yet. Select a star to save a tool.':'No recently used tools yet.';
   clear.hidden=!ids.length;clear.setAttribute('aria-label',mode==='favorites'?'Clear all favorite tools':'Clear recently used tools');
  }
  function select(key){
   // Let the original input pipeline reset categories and restore the whole catalog.
   search.value='';search.dispatchEvent(new Event('input',{bubbles:true}));
   mode=key;render();
  }
  // Register after the existing catalog scripts. Native controls retain their own handlers.
  search.addEventListener('input',reset,true);
  nav.addEventListener('click',event=>{if(event.target.closest('button[data-category]'))reset();},true);
  window.addEventListener('nova:catalog-filter',render);
  window.addEventListener('hashchange',()=>{if(mode&&originalTabs.some(b=>b.dataset.category===location.hash.slice(1))){reset();window.dispatchEvent(new Event('nova:catalog-filter'));}});
  tools.addEventListener('click',event=>{
   const star=event.target.closest('.favorite-toggle');if(!mode||!star)return;
   const wasFocused=document.activeElement===star;render();
   if(wasFocused&&star.closest('.catalog-item')?.hidden)(tools.querySelector('.catalog-item:not([hidden]) .favorite-toggle')||tabs.get(mode))?.focus();
  });
  clear.addEventListener('click',()=>{if(!mode)return;document.getElementById(mode==='favorites'?'clear-favorites':'clear-recent')?.click();render();if(clear.hidden)tabs.get(mode)?.focus();});
  window.addEventListener('storage',e=>{if(e.key==='novatime360.discovery.v1'||e.key===null)render();});
 }
 if(document.readyState==='loading'||document.readyState==='interactive')document.addEventListener('DOMContentLoaded',init,{once:true});else init();
})();
