/* V1.5.9 — one-row navigation with measured, below-catalog fallback. */
(()=>{'use strict';
 function init(){
  const tools=document.getElementById('tools'), head=tools?.querySelector('.nova-catalog-head'),nav=head?.querySelector('.category-jumps'),title=head?.querySelector('h2');
  const buttons=['favorites','recent'].map(key=>nav?.querySelector(`button[data-personal-filter="${key}"]`));
  if(!head||!nav||!title||buttons.some(b=>!b)||tools.dataset.novaNavigation)return;
  tools.dataset.novaNavigation='v159';document.body.classList.add('home-v159');
  const personal=document.createElement('div');personal.className='nova-personal-nav';personal.setAttribute('role','group');personal.setAttribute('aria-label','Personal tool filters');
  const glyphs=['<path d="m12 3 2.8 5.7 6.2.9-4.5 4.4 1 6.2L12 17.3l-5.5 2.9 1-6.2L3 9.6l6.2-.9Z"/>','<circle cx="12" cy="12" r="9"/><path d="M12 7v5l3 2"/>'];
  buttons.forEach((button,i)=>{const icon=document.createElementNS('http://www.w3.org/2000/svg','svg');icon.setAttribute('viewBox','0 0 24 24');icon.setAttribute('aria-hidden','true');icon.setAttribute('focusable','false');icon.innerHTML=glyphs[i];button.prepend(icon);personal.append(button);});
  const bottom=document.createElement('div');bottom.className='nova-personal-bottom';bottom.hidden=true;tools.append(bottom);nav.append(personal);
  const categoryButtons=[...nav.querySelectorAll('button[data-category]')];
  function layout(){
   const headerStyle=getComputedStyle(head), navStyle=getComputedStyle(nav), personalStyle=getComputedStyle(personal);
   const wrap=headerStyle.flexWrap!=='nowrap';
   const available=head.clientWidth-(wrap?0:title.getBoundingClientRect().width+(parseFloat(headerStyle.columnGap)||0));
   const gap=parseFloat(navStyle.columnGap)||0;
   const categoriesWidth=categoryButtons.reduce((sum,b)=>sum+b.getBoundingClientRect().width,0)+Math.max(0,categoryButtons.length-1)*gap;
   const personalWidth=buttons.reduce((sum,b)=>sum+b.getBoundingClientRect().width,0)+(parseFloat(personalStyle.columnGap)||0)+11;
   const required=categoriesWidth+gap+personalWidth+(parseFloat(navStyle.paddingLeft)||0)+(parseFloat(navStyle.paddingRight)||0)+16;
   // Keep a little breathing room; never shrink type or wrap the filter row.
   const inline=available>=required+(personal.parentNode===bottom?8:0);
   const destination=inline?nav:bottom;
   if(personal.parentNode!==destination){const focused=personal.contains(document.activeElement)?document.activeElement:null;destination.append(personal);bottom.hidden=inline;tools.dataset.personalPlacement=inline?'inline':'bottom';focused?.focus({preventScroll:true});}
   else{bottom.hidden=inline;tools.dataset.personalPlacement=inline?'inline':'bottom';}
  }
  layout();
  if(typeof ResizeObserver==='function'){const observer=new ResizeObserver(layout);observer.observe(head);}else window.addEventListener('resize',layout);
  document.fonts?.ready.then(layout);
 }
 if(document.readyState==='complete')init();else document.addEventListener('DOMContentLoaded',init,{once:true});
})();
