/* V1.5.7 — Homepage hierarchy. Reuse approved V1.5.6 symbols. */
(()=>{'use strict';
 function apply(){
  const home=document.querySelector('.home-hero');
  const featured=document.getElementById('home-featured');
  const tools=document.getElementById('tools');
  if(!home||!featured||!tools)return;
  if(featured.nextElementSibling!==tools)tools.before(featured);
  const symbols=window.NovaSymbols;
  if(!symbols||typeof symbols.svg!=='function')return;
  for(const slug of ['live-pay-calculator','time-price-calculator']){
   const link=featured.querySelector('a[href="'+slug+'/index.html"]');
   const host=link?.querySelector('.home-feature-icon');
   const markup=symbols.svg(slug);
   if(!host||!markup)continue;
   host.setAttribute('aria-hidden','true');
   host.innerHTML=markup;
   host.dataset.novaSymbol=slug;
   link.classList.add('nova-feature-symbol-v157');
  }
 }
 // This listener is registered after the older homepage and symbol scripts.
 // Existing search logic continues to control featured.hidden.
 if(document.readyState==='complete')apply();
 else document.addEventListener('DOMContentLoaded',apply,{once:true});
})();
