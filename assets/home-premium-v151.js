/* NovaTime360 V1.5.1: visual-only enhancement. V1.5 owns time, flip and catalog logic. */
(() => {
  'use strict';
  const boot = () => {
    const body = document.body;
    if (!body.classList.contains('home-v15')) return;
    body.classList.add('home-v151');
    const svg = document.querySelector('.nova-hourglass-svg');
    const turn = svg?.querySelector('.nova-glass-turn');
    if (!turn) return;
    const upper = turn.querySelector('.nova-sand-top');
    const lower = turn.querySelector('.nova-sand-bottom');
    const stream = turn.querySelector('.nova-sand-stream');
    if (!upper || !lower || !stream) return;
    const base = new URL('assets/', document.baseURI);
    const urls = ['hourglass-back.webp', 'hourglass-front.webp'].map(x => new URL(x, base).href);
    const load = src => new Promise((resolve, reject) => {
      const img = new Image(); img.onload = resolve; img.onerror = reject; img.src = src;
    });
    // Do not replace any working art until BOTH local materials have loaded.
    Promise.all(urls.map(load)).then(() => {
      if (!turn.isConnected || turn.dataset.premium) return;
      const ns = 'http://www.w3.org/2000/svg';
      const createImage = url => {
        const image = document.createElementNS(ns, 'image');
        image.setAttribute('href', url);
        image.setAttribute('x', '0'); image.setAttribute('y', '0');
        image.setAttribute('width', '240'); image.setAttribute('height', '294');
        image.setAttribute('pointer-events', 'none');
        return image;
      };
      const back = createImage(urls[0]), front = createImage(urls[1]);
      // Keep original animated sand groups, stream and SVG turn group in place.
      [...turn.children].forEach(el => {
        if (![upper,lower,stream].includes(el)) el.setAttribute('display','none');
      });
      turn.prepend(back); turn.append(front);
      const gradient = [...svg.querySelectorAll('linearGradient')].find(el => el.id.endsWith('-sand'));
      if (gradient) {
        gradient.setAttribute('x1', '0%'); gradient.setAttribute('y1','0%');
        gradient.setAttribute('x2', '100%'); gradient.setAttribute('y2','76%');
        const colors = ['#f6dfbd','#cfa97f','#775282'];
        [...gradient.querySelectorAll('stop')].forEach((s,i) => s.setAttribute('stop-color',colors[i] || colors[2]));
      }
      const grain = [...svg.querySelectorAll('pattern')].find(el => el.id.endsWith('-grain'));
      if (grain) {
        grain.setAttribute('width','4'); grain.setAttribute('height','4');
        const dots = [[.55,.75,.30,'#fff5db',.50],[2.85,2.5,.25,'#ffdfb4',.48],[3.5,.5,.32,'#73506b',.38],[1.8,3.8,.22,'#f5d8a5',.5]];
        grain.replaceChildren(...dots.map(([x,y,r,c,o])=>{
          const dot=document.createElementNS(ns,'circle');
          Object.entries({cx:x,cy:y,r,fill:c,opacity:o}).forEach(([k,v])=>dot.setAttribute(k,String(v)));
          return dot;
        }));
      }
      const surface=lower.querySelector('.nova-sand-surface');
      surface?.setAttribute('stroke','#ffe0b7');
      surface?.setAttribute('stroke-opacity','.48');
      stream.setAttribute('stroke','#f6d3a2'); stream.setAttribute('stroke-width','1.15');
      stream.setAttribute('stroke-dasharray','.9 2.9');
      // Replace the original neon ring with a soft contact shadow and a low-key halo.
      [...svg.children].filter(el=>el.tagName.toLowerCase()==='ellipse').forEach(el=>el.setAttribute('display','none'));
      turn.dataset.premium='true';
      svg.classList.add('nova-hourglass-premium');
    }).catch(() => { /* original V1.5 visual remains fully usable */ });
  };
  if (document.readyState === 'loading') document.addEventListener('DOMContentLoaded',boot,{once:true});
  else boot();
})();
