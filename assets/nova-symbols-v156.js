/* Nova Symbol System V1.5.6. Original SVGs; no icon library, no external requests. */
(()=>{'use strict';
 const S={
 'live-pay-calculator':`<g fill="currentColor" stroke="none"><rect x="5" y="29" width="9" height="13" rx="2" opacity=".45"/><rect x="19" y="21" width="9" height="21" rx="2" opacity=".75"/><rect x="33" y="13" width="9" height="29" rx="2"/></g><path d="m5 21 13-9 9 3L41 4m-10 0h10v10"/>`,
 'hourly-pay-calculator':`<rect x="9" y="3" width="30" height="42" rx="7" fill="currentColor" stroke="none"/><rect x="14" y="9" width="20" height="10" rx="2" class="nova-symbol-cut" stroke="none"/>${[25,32,39].map(y=>[17,24,31].map(x=>`<circle cx="${x}" cy="${y}" r="2" class="nova-symbol-cut" stroke="none"/>`).join('')).join('')}`,
 'overtime-calculator':`<g>${[30,23,16,9].map(y=>`<path d="M9 ${y}v6c0 9 30 9 30 0v-6" fill="currentColor" fill-opacity=".60"/><ellipse cx="24" cy="${y}" rx="15" ry="6" class="nova-symbol-soft"/>`).join('')}</g>`,
 'effective-hourly-rate-calculator':`<g fill="currentColor" stroke="none"><rect x="5" y="27" width="9" height="15" rx="3" opacity=".45"/><rect x="19" y="16" width="9" height="26" rx="3" opacity=".75"/><rect x="33" y="5" width="9" height="37" rx="3"/></g>`,
 'payday-countdown':`<rect x="4" y="8" width="33" height="32" rx="5"/><path d="M13 3v10m15-10v10M4 18h33"/><circle cx="34" cy="33" r="12" class="nova-symbol-cut" stroke="none"/><circle cx="34" cy="33" r="10" fill="currentColor" stroke="none"/><path d="M34 27v6l4 2" class="nova-symbol-cut-stroke"/>`,
 'paycheck-checker':`<path d="M9 4h19l11 11v27H9Z"/><path d="M28 4v12h11M15 21h12m-12 7h8"/><circle cx="33" cy="34" r="10" fill="currentColor" stroke="none"/><path d="m28 34 3 3 6-7" class="nova-symbol-cut-stroke"/>`,
 'work-hours-calculator':`<circle cx="24" cy="24" r="19" fill="currentColor" stroke="none"/><path d="M24 12v12l9 5" class="nova-symbol-cut-stroke"/><circle cx="24" cy="24" r="2.2" class="nova-symbol-cut" stroke="none"/>`,
 'time-card-calculator':`<rect x="3" y="8" width="42" height="32" rx="6"/><circle cx="15" cy="19" r="5" fill="currentColor" stroke="none"/><path d="M7 33v-2a8 8 0 0 1 16 0v2Z" fill="currentColor" stroke="none" opacity=".7"/><path d="M28 17h11m-11 7h11m-11 7h7"/>`,
 'night-shift-calculator':`<path d="M30 5A19 19 0 1 0 43 32 20 20 0 0 1 30 5Z" fill="currentColor" stroke="none"/><path d="m36 4 2 6 6 2-6 2-2 6-2-6-6-2 6-2Z" fill="currentColor" stroke="none" opacity=".60"/>`,
 'timesheet-generator':`<rect x="8" y="8" width="32" height="36" rx="5"/><rect x="17" y="3" width="14" height="10" rx="3" class="nova-symbol-soft"/><path d="M18 21h15m-15 8h15m-15 8h11"/><g fill="currentColor" stroke="none"><circle cx="13" cy="21" r="1.8"/><circle cx="13" cy="29" r="1.8"/><circle cx="13" cy="37" r="1.8"/></g>`,
 'clock-out-calculator':`<path d="M22 5H9a4 4 0 0 0-4 4v30a4 4 0 0 0 4 4h13M27 14l12 10-12 10M13 24h26"/>`,
 'time-clock-tracker':`<circle cx="24" cy="27" r="16"/><path d="M18 3h12M24 3v8M36 12l4-5M24 17v10l7 4"/><circle cx="24" cy="27" r="2.5" fill="currentColor" stroke="none"/>`,
 'rotating-shift-calendar':`<rect x="4" y="8" width="40" height="35" rx="5"/><path d="M14 3v10m20-10v10M4 18h40M13 30a11 11 0 0 1 20-4m0-6v6h-6M35 32a11 11 0 0 1-20 4m0 6v-6h6"/>`,
 'pto-calculator':`<path d="M4 23a20 20 0 0 1 40 0Z" fill="currentColor" stroke="none"/><path d="M24 23v16a5 5 0 0 0 10 0M24 3v4"/><path d="M24 3c-6 6-8 12-8 20h16c0-8-2-14-8-20" class="nova-symbol-soft" stroke="none"/>`,
 'smart-leave-planner':`<path d="M42 4C13 4 2 20 12 36 34 44 44 24 42 4Z" fill="currentColor" stroke="none"/><path d="M5 43 33 14" class="nova-symbol-cut-stroke"/><path d="m12 3 2 5 5 2-5 2-2 5-2-5-5-2 5-2Z" fill="currentColor" stroke="none" opacity=".55"/>`,
 'working-days-calculator':`<rect x="4" y="14" width="40" height="29" rx="6" fill="currentColor" stroke="none"/><path d="M16 14V7h16v7"/><path d="M4 25h40" class="nova-symbol-cut-stroke" opacity=".5"/><rect x="20" y="22" width="8" height="7" rx="2" class="nova-symbol-cut" stroke="none"/>`,
 'time-zone-converter':`<circle cx="22" cy="21" r="17"/><ellipse cx="22" cy="21" rx="8" ry="17"/><path d="M5 21h34M9 11h26M9 31h26"/><path d="M21 42h22m-5-5 5 5-5 5" stroke-width="3"/>`,
 'meeting-planner':`<g fill="currentColor" stroke="none"><circle cx="17" cy="13" r="8"/><circle cx="34" cy="16" r="6.5" opacity=".45"/><path d="M25 24c12-2 20 5 20 16H25Z" opacity=".45"/><path d="M3 41v-5a14 14 0 0 1 28 0v5Z"/></g>`,
 'deadline-converter':`<rect x="4" y="8" width="33" height="34" rx="5"/><path d="M13 3v10m15-10v10M4 18h33M12 25h10M12 32h8"/><path d="M35 22v19m-8-8 8 8 8-8" stroke-width="3.5"/>`,
 'world-clock':`<circle cx="21" cy="21" r="18" fill="currentColor" fill-opacity=".55" stroke="none"/><path d="m9 9 8-4 4 8-7 8 2 8-6-2-5-9Zm17-4 10 5 2 10-9-2-7-7Z" fill="currentColor" stroke="none"/><circle cx="34" cy="34" r="12" class="nova-symbol-cut" stroke="none"/><circle cx="34" cy="34" r="10.5" fill="currentColor" stroke="none"/><path d="M34 27v7l5 3" class="nova-symbol-cut-stroke"/>`,
 'decimal-hours-converter':`<rect x="3" y="7" width="42" height="25" rx="5" fill="currentColor" stroke="none"/><path d="M14 15l4-2v12m-4 0h8m7-12h8l-1 6h-6l-1 6h8" class="nova-symbol-cut-stroke" stroke-width="2.2"/><circle cx="25" cy="25" r="1.5" class="nova-symbol-cut" stroke="none"/><path d="M9 39h30m-5-5 5 5-5 5"/>`,
 'time-duration-calculator':`<path d="M10 4h28M10 44h28M14 4v7c0 8 10 10 10 13S14 29 14 37v7M34 4v7c0 8-10 10-10 13s10 5 10 13v7"/><path d="M16 11h16c-1 5-8 9-8 9s-7-4-8-9M16 39l8-8 8 8v3H16Z" fill="currentColor" opacity=".65" stroke="none"/>`,
 'time-addition-calculator':`<circle cx="21" cy="21" r="17"/><path d="M21 11v10l7 4"/><circle cx="35" cy="35" r="12" class="nova-symbol-cut" stroke="none"/><circle cx="35" cy="35" r="10.5" fill="currentColor" stroke="none"/><path d="M35 29v12m-6-6h12" class="nova-symbol-cut-stroke"/>`,
 'date-calculator':`<rect x="4" y="7" width="40" height="37" rx="7" fill="currentColor" stroke="none"/><path d="M14 3v9m20-9v9"/><path d="M4 18h40" class="nova-symbol-cut-stroke" opacity=".55"/>${[25,34].map(y=>[13,24,35].map(x=>`<rect x="${x-2.5}" y="${y-2.5}" width="5" height="5" rx="1" class="nova-symbol-cut" stroke="none"/>`).join('')).join('')}`,
 'time-price-calculator':`<path d="M6 4h24M6 42h24M10 4v7c0 7 8 10 8 12s-8 5-8 12v7M26 4v7c0 7-8 10-8 12s8 5 8 12v7"/><circle cx="34" cy="33" r="12" class="nova-symbol-cut" stroke="none"/><circle cx="34" cy="33" r="10.5" fill="currentColor" stroke="none"/><path d="M34 26v14m4-11c-1-3-8-3-8 1s8 2 8 6-7 4-8 1" class="nova-symbol-cut-stroke" stroke-width="1.9"/>`,
 'job-offer-comparison-calculator':`<path d="M24 4v38M13 43h22M6 12h36M12 12 3 30h18Zm24 0-9 18h18Z"/><path d="M3 30h18c0 10-18 10-18 0" fill="currentColor" fill-opacity=".55" stroke="none"/><path d="M27 30h18c0 10-18 10-18 0" fill="currentColor" stroke="none"/>`,
 'meeting-cost-calculator':`<g fill="currentColor" stroke="none"><circle cx="13" cy="13" r="7"/><circle cx="29" cy="14" r="6" opacity=".55"/><path d="M2 36v-5a11 11 0 0 1 22 0v5Z"/><path d="M24 23c10-3 17 4 17 12H24Z" opacity=".55"/></g><circle cx="35" cy="34" r="12" class="nova-symbol-cut" stroke="none"/><circle cx="35" cy="34" r="10.5" fill="currentColor" stroke="none"/><path d="M35 27v14m4-11c-1-3-8-3-8 1s8 2 8 6-7 4-8 1" class="nova-symbol-cut-stroke" stroke-width="1.9"/>`,
 'time-savings-calculator':`<circle cx="23" cy="27" r="17"/><path d="M18 3h10M23 3v7M36 12l4-5"/><path d="m25 14-12 16h10l-3 12 15-20H24Z" fill="currentColor" stroke="none"/>`
 };
 const svg=(slug)=>S[slug]?`<svg class="nova-symbol-v156" viewBox="0 0 48 48" width="28" height="28" fill="none" stroke="currentColor" stroke-width="2.7" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true" focusable="false">${S[slug]}</svg>`:'';
 function apply(){
  if(!document.querySelector('.home-hero'))return;
  for(const a of document.querySelectorAll('#tools .tool-card')){
   const slug=(a.getAttribute('href')||'').replace(/^\.?\//,'').split('/')[0];
   const markup=svg(slug);if(!markup)continue;
   let icon=a.querySelector('.nova-tool-glyph');
   if(!icon){icon=document.createElement('span');icon.className='nova-tool-glyph';a.prepend(icon);}
   if(icon.dataset.novaSymbol===slug)continue;
   icon.setAttribute('aria-hidden','true');icon.innerHTML=markup;icon.dataset.novaSymbol=slug;
  }
 }
 window.NovaSymbols=Object.freeze({svg,slugs:Object.freeze(Object.keys(S))});
 if(document.readyState==='loading')document.addEventListener('DOMContentLoaded',apply,{once:true});else apply();
})();
