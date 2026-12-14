/* V1.5.5 — brand title and functional search button; preserve original live search. */
(()=>{'use strict';
 function init(){
  const hero=document.querySelector('.home-hero'),input=document.getElementById('search'),tools=document.getElementById('tools');
  const heading=hero?.querySelector('#home-title');if(heading){const accent=document.createElement('span');accent.textContent='count.';heading.replaceChildren('Make time ',accent);}
  const eyebrow=hero?.querySelector('.eyebrow');if(eyebrow)eyebrow.textContent='EVERY SECOND HAS VALUE.';
  const box=hero?.querySelector('.home-search-box');if(!box||!input||!tools||box.querySelector('.nova-hero-search-submit'))return;
  const p=hero.querySelector('.home-hero-copy>p');if(p)p.textContent='Free tools for time, income and work.';
  for(const mark of hero.querySelectorAll('.home-trust span svg')){mark.setAttribute('viewBox','0 0 24 24');mark.innerHTML='<path d="m5 12 4 4L19 6"/>';}
  const button=document.createElement('button');button.type='button';button.className='nova-hero-search-submit';button.textContent='Search';button.setAttribute('aria-controls','tools');box.append(button);
  const submit=()=>{input.dispatchEvent(new Event('input',{bubbles:true}));tools.scrollIntoView({behavior:matchMedia('(prefers-reduced-motion: reduce)').matches?'instant':'smooth',block:'start'});};
  button.addEventListener('click',submit);input.addEventListener('keydown',e=>{if(e.key==='Enter'&&!e.isComposing){e.preventDefault();submit();}});
 }
 if(document.readyState!=='complete')document.addEventListener('DOMContentLoaded',init,{once:true});else init();
})();
