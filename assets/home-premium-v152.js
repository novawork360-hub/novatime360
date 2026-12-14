/* V1.5.2: homepage visual only. Disable decorative hourglass before V1.5 mounts it. */
(()=>{'use strict';
 if(!document.querySelector('.home-hero'))return;
 const disable=api=>{if(api&&typeof api.mount==='function')api.mount=()=>null;return api;};
 if(window.NovaHourglass)disable(window.NovaHourglass);
 else Object.defineProperty(window,'NovaHourglass',{configurable:true,set(api){Object.defineProperty(window,'NovaHourglass',{value:disable(api),writable:true,configurable:true,enumerable:true});}});
 const apply=()=>{
  document.body.classList.add('home-v152');
  const hero=document.querySelector('.home-hero');hero.querySelector('.nova-hourglass')?.remove();hero.querySelector('.nova-hero-art')?.remove();
  const p=hero.querySelector('.home-hero-copy>p');if(p)p.textContent='Powerful tools for time, income and work.';
  const tools=document.getElementById('tools'),featured=document.getElementById('home-featured');
  if(tools&&featured)tools.after(featured);
  const title=tools?.querySelector('.nova-catalog-head h2');if(title)title.textContent='All Tools';
 };
 if(document.readyState==='complete')apply();else document.addEventListener('DOMContentLoaded',apply,{once:true});
})();
