{
// The number inquiries go to on WhatsApp: country code first, digits only. It also appears in the links in index.html.
const WHATSAPP = '385976185700';
// "Send by email" opens a ready-written email in the visitor's own mail app.
// Set this to a form service URL such as Formspree to send that email directly instead.
const FORM_ENDPOINT = '';
const EMAIL = 'berthandbeyond@gmail.com';
const $ = id => document.getElementById(id);
const still = !document.documentElement.classList.contains('motion'); // set in index.html

/* ---- Coast slider and weather chart ----
   Each region is a sample week. A day is [day, from, to, note]; the last two days change in the `turn` week.
   A day that starts and ends in the same place is a day in port. Every from-to pair needs a route in chart-data.js. */
const NAMES = {
  pula:['Pula','r'],brijuni:['Brijuni','r'],rovinj:['Rovinj','r'],porec:['Poreč','r'],novigrad:['Novigrad','r'],vrsar:['Vrsar','r'],soline:['Soline bay','l'],
  punat:['Punat','r'],krk:['Krk town','l'],rovenska:['Rovenska','r'],losinj:['Mali Lošinj','l'],ilovik:['Ilovik','r'],rab:['Rab town','r'],baska:['Baška','r'],
  biograd:['Biograd','r'],vrgada:['Vrgada','b'],levrnaka:['Levrnaka','b'],telascica:['Telašćica','l'],sakarun:['Sakarun','b'],bozava:['Božava','r'],zut:['Žut','r'],sali:['Sali','l'],
  split:['Split','r'],maslinica:['Maslinica','r'],komiza:['Komiža','b'],vis:['Vis town','r'],palmizana:['Palmižana','b'],starigrad:['Stari Grad','r'],bol:['Bol','t'],milna:['Milna','r'],
  dubrovnik:['Dubrovnik','bl'],lopud:['Lopud','t'],polace:['Polače','t'],korcula:['Korčula','t'],zaklopatica:['Zaklopatica','b'],pomena:['Pomena','l'],saplunara:['Saplunara','bl'],okuklje:['Okuklje','t']};
const COAST = {
  istria:{name:'Istria',wind:'Jugo',days:[
    ['Sat','pula','brijuni','A short first sail to the islands'],
    ['Sun','brijuni','rovinj','Old town streets above the harbour'],
    ['Mon','rovinj','porec','A sixth-century basilica near the quay'],
    ['Tue','porec','novigrad','A short hop, so sleep in'],
    ['Wed','novigrad','vrsar','Beside the mouth of the Lim inlet']],
    calm:[['Thu','vrsar','soline','Swim in a wooded bay south of Pula'],['Fri','soline','pula','Back to base']],
    turn:[['Thu','vrsar','rovinj','A short leg, then tied up for the day'],['Fri','rovinj','pula','The rest of the way home']],
    say:['Settled forecast, so Thursday is the long run south to swim at Soline bay.',"Jugo is a southeasterly, right on the nose for the long run south. Thursday stops at Rovinj after five miles, and the rest waits for Friday."]},
  kvarner:{name:'Kvarner',wind:'Bura',days:[
    ['Sat','punat','krk','Barely a hop, for a late start'],
    ['Sun','krk','rovenska','The longest leg, down to Lošinj'],
    ['Mon','rovenska','losinj','Round the foot of the island'],
    ['Tue','losinj','ilovik','A small island facing its own channel'],
    ['Wed','ilovik','rab','Four bell towers over the harbour']],
    calm:[['Thu','rab','baska','A long pebble beach under bare hills'],['Fri','baska','punat','Back to base']],
    turn:[['Thu','rab','rab','A day ashore in the old town'],['Fri','rab','punat','Straight home once it eases']],
    say:['Settled forecast, so Thursday goes to the beach at Baška as planned.',"Bura is a hard northeasterly off the mountains, and Baška lies close under them. Thursday stays in Rab, and Friday sails straight home once it eases."]},
  zadar:{name:'Zadar & Kornati',wind:'Jugo',days:[
    ['Sat','biograd','vrgada','An easy first evening'],
    ['Sun','vrgada','levrnaka','The longest leg, outside the Kornati'],
    ['Mon','levrnaka','telascica','Under the sea cliffs of Dugi Otok'],
    ['Tue','telascica','sakarun','White pebbles and turquoise shallows'],
    ['Wed','sakarun','bozava','Round the top of Dugi Otok']],
    calm:[['Thu','bozava','zut','Down the inside to the quiet side of the Kornati'],['Fri','zut','biograd','Back to base']],
    turn:[['Thu','bozava','sali','A fishing town, six miles sooner'],['Fri','sali','biograd','A longer run home']],
    say:['Settled forecast, so Thursday goes all the way down to Žut.',"Jugo is a southeasterly, on the nose all the way down the channel. Thursday stops at Sali, so you tie up sooner and do the remaining miles on Friday."]},
  split:{name:'Split',wind:'Jugo',days:[
    ['Sat','split','maslinica','An easy first hop to Šolta'],
    ['Sun','maslinica','komiza','The longest leg, in settled weather'],
    ['Mon','komiza','vis','Round the top of Vis'],
    ['Tue','vis','palmizana','Into the Pakleni islands'],
    ['Wed','palmizana','starigrad','Deep inlet on the north side of Hvar']],
    calm:[['Thu','starigrad','bol','Swim at Zlatni Rat, the beach pictured further down this page'],['Fri','bol','split','Back to base']],
    turn:[['Thu','starigrad','milna','Tucked into the west end of Brač'],['Fri','milna','split','A shorter run home']],
    say:['Settled forecast, so Thursday goes to Bol and Zlatni Rat as planned.',"Jugo is a southeasterly, and Bol faces south. Thursday moves to Milna's sheltered inlet, which also cuts Friday's sail home by more than half. The rest of the week stays as it was."]},
  dubrovnik:{name:'Dubrovnik',wind:'Jugo',days:[
    ['Sat','dubrovnik','lopud','First night on a car-free island'],
    ['Sun','lopud','polace','The longest leg, to the Mljet national park'],
    ['Mon','polace','korcula','A walled town on the water'],
    ['Tue','korcula','zaklopatica','Out to Lastovo'],
    ['Wed','zaklopatica','pomena','Back to Mljet, near the salt lakes']],
    calm:[['Thu','pomena','saplunara','Sandy beach at the far end of Mljet'],['Fri','saplunara','dubrovnik','Back to base']],
    turn:[['Thu','pomena','okuklje','A tucked-in bay on the north shore'],['Fri','okuklje','dubrovnik','Back to base']],
    say:['Settled forecast, so Thursday goes to the sandy beach at Saplunara.',"Jugo is a southeasterly, and Saplunara is open to it. Thursday moves to Okuklje, a tucked-in bay on the other side of the same island."]}};
const ORDER = Object.keys(COAST);
const map = $('map');
let region = 'split', picked = -1, weather = 'calm';
let trip = 0;
function draw(){
  cancelAnimationFrame(trip);
  const chart = CHARTS[region], here = COAST[region], turned = weather === 'turn';
  const days = [...here.days,...here[weather]], leg = d => chart.legs[d[1]+'-'+d[2]], fresh = i => turned && i > 4;
  const pins = new Map(days.map(d=>[d[2],false]));
  if (turned) pins.set(days[5][2],true);
  map.className = 'map' + (picked < 0 ? '' : ' pick');
  map.innerHTML = `<div class="sheet"><svg viewBox="0 0 1000 ${chart.h}" role="img" aria-label="Chart of a sample sailing week: ${here.name}"><path class="land" d="${chart.land}"/>` +
    days.map((d,i)=>leg(d) ? `<path class="leg${fresh(i)?' new':''}${i===picked?' on':''}" data-day="${i}" d="M${leg(d).p.map(p=>p.join(' ')).join('L')}"/>` : '').join('') + '</svg>' +
    [...pins].map(([p,isNew])=>{const [x,y]=chart.places[p],[n,s]=NAMES[p];return `<div class="pin ${s}${isNew?' new':''}" style="left:${x/10}%;top:${y/chart.h*100}%"><span>${n}</span></div>`}).join('') + '</div>';
  $('days').innerHTML = days.map((d,i)=>`<li${fresh(i)?' class="new"':''}><button type="button" data-i="${i}" aria-pressed="${i===picked}"><span>${d[0]}</span><b>${NAMES[d[2]][0]}</b><i>${leg(d) ? Math.round(leg(d).nm)+' nm' : 'In port'}</i><small>${d[3]}</small></button></li>`).join('');
}
// Sail a small boat along the week, laying the dotted line behind it, starting at day `from`
function sail(from){
  if (still) return;
  const svg = map.querySelector('svg'), legs = [...svg.querySelectorAll('.leg')].filter(l => l.dataset.day >= from), rows = $('days').children;
  const NS = 'http://www.w3.org/2000/svg', make = (n,a) => { const e = document.createElementNS(NS,n); for (const k in a) e.setAttribute(k,a[k]); return e; };
  const parts = legs.map((leg,i) => {
    const len = leg.getTotalLength(), mask = make('mask',{id:'m'+i,maskUnits:'userSpaceOnUse',x:0,y:0,width:1000,height:CHARTS[region].h});
    const line = make('path',{d:leg.getAttribute('d'),fill:'none',stroke:'#fff','stroke-width':24,'stroke-dasharray':`${len} ${len+30}`,'stroke-dashoffset':len});
    mask.append(line); svg.append(mask); leg.setAttribute('mask',`url(#m${i})`);
    return {leg,len,line,row:rows[leg.dataset.day]};
  });
  const boat = make('g',{class:'boat'}); boat.append(make('path',{d:'M-2-30V4H-20ZM3-22V4H18ZM-22 9H22L14 19H-14Z'})); svg.append(boat);
  const total = parts.reduce((n,p)=>n+p.len,0), time = Math.max(1800, total*2.1); let begin;
  const step = now => {
    begin ??= now;
    const t = Math.min(1,(now-begin)/time), eased = t<.5 ? 2*t*t : 1-2*(1-t)*(1-t); let left = eased*total;
    for (const p of parts) {
      const done = Math.max(0,Math.min(p.len,left)), here = left>=0 && left<=p.len && t<1;
      p.line.setAttribute('stroke-dashoffset',p.len-done); p.row.classList.toggle('now',here);
      if (here || (t===1 && p===parts.at(-1))) { const q = p.leg.getPointAtLength(done); boat.setAttribute('transform',`translate(${q.x} ${q.y})`); }
      left -= p.len; if (here) left = -1;
    }
    if (t<1) trip = requestAnimationFrame(step);
    else { parts.forEach(p=>{p.leg.removeAttribute('mask');p.line.parentNode.remove()}); boat.classList.add('gone'); }
  };
  trip = requestAnimationFrame(step);
}
function setWeather(w){
  weather = w; picked = -1; draw(); $('call').textContent = COAST[region].say[w==='turn' ? 1 : 0];
  document.querySelectorAll('[data-w]').forEach(b=>b.setAttribute('aria-pressed', b.dataset.w===w));
}
document.querySelectorAll('[data-w]').forEach(b=>b.addEventListener('click',()=>{ sailed = true; setWeather(b.dataset.w); sail(5); }));

// Slide along the coast: tabs, arrows, or a swipe on the chart
const tabs = $('coast');
tabs.innerHTML = ORDER.map(r=>`<button type="button" data-r="${r}">${COAST[r].name}</button>`).join('');
function setRegion(r, first){
  const way = Math.sign(ORDER.indexOf(r)-ORDER.indexOf(region)), old = map.querySelector('.sheet');
  region = r; $('turn').textContent = `${COAST[r].wind} on Thursday`; setWeather('calm');
  const at = ORDER.indexOf(r); $('north').disabled = !at; $('south').disabled = at === ORDER.length-1;
  for (const b of tabs.children) b.setAttribute('aria-pressed', b.dataset.r===r);
  const tab = tabs.children[at]; tabs.scrollTo({left:tab.offsetLeft-(tabs.clientWidth-tab.offsetWidth)/2,behavior:first||still?'instant':'smooth'});
  if (first) return;
  sailed = true;
  if (still || !old || !way) return;
  const o = {duration:480,easing:'cubic-bezier(.3,.7,.2,1)'};
  old.classList.add('leaving'); old.inert = true; map.append(old);
  old.animate({transform:['none',`translateX(${-100*way}%)`]},{...o,fill:'forwards'}).onfinish = () => old.remove();
  map.firstChild.animate({transform:[`translateX(${100*way}%)`,'none']},o);
  sail(0);
}
const slide = n => { const r = ORDER[ORDER.indexOf(region)+n]; if (r) setRegion(r); };
tabs.addEventListener('click',e=>{ const b = e.target.closest('button'); if (b && b.dataset.r!==region) setRegion(b.dataset.r); });
$('north').addEventListener('click',()=>slide(-1)); $('south').addEventListener('click',()=>slide(1));
let touch = null;
map.addEventListener('pointerdown',e=>{ touch = [e.clientX,e.clientY]; });
addEventListener('pointerup',e=>{ if (!touch) return; const dx = e.clientX-touch[0], dy = e.clientY-touch[1]; touch = null; if (Math.abs(dx)>45 && Math.abs(dx)>2*Math.abs(dy)) slide(dx<0 ? 1 : -1); });
addEventListener('pointercancel',()=>{ touch = null; });
$('days').addEventListener('click',e=>{
  const b = e.target.closest('button'); if(!b) return;
  const i = +b.dataset.i; picked = picked===i ? -1 : i; draw();
  document.querySelector(`#days [data-i="${i}"]`).focus({preventScroll:true});
});
let sailed = false;
setRegion('split', true);
new IntersectionObserver((seen,watch)=>{
  if (!seen[0].isIntersecting) return;
  watch.disconnect(); if (!sailed && picked<0) sail(0); sailed = true;
},{threshold:.45}).observe(map);

/* ---- Photos and cards settle in as they are reached ---- */
if (!still) {
  const arrive = new IntersectionObserver(seen=>seen.forEach(e=>{ if (e.isIntersecting || e.boundingClientRect.top<0) { e.target.classList.add('in'); arrive.unobserve(e.target); } }),{threshold:.12});
  document.querySelectorAll('.asks img,.band,.tiers article,.cards blockquote,.sum img,.us img').forEach(e=>{ e.classList.add('wait'); arrive.observe(e); });
}

/* ---- Phone price button: shown between the hero and the inquiry form ---- */
{
  const hero = document.querySelector('.hero'), stop = $('quote');
  const dock = () => $('dock').classList.toggle('show', hero.getBoundingClientRect().bottom < 0 && stop.getBoundingClientRect().top > innerHeight);
  // WhatsApp bubble: hidden wherever the page already shows its own WhatsApp link
  const foot = document.querySelector('.foot'), chat = () => { const q = stop.getBoundingClientRect(); $('chat').classList.toggle('show', hero.getBoundingClientRect().bottom < 0 && (q.top > innerHeight || q.bottom < 0) && foot.getBoundingClientRect().top > innerHeight); };
  const both = () => { dock(); chat(); };
  addEventListener('scroll', both, {passive:true}); addEventListener('resize', both); both();
}

/* ---- Price and inquiry ---- */
const RATES = {custom:['Custom Itinerary',400],voyage:['Voyage Support',900],full:['Full Service',1500]};
const form = $('form'), eur = n => '€' + n.toLocaleString('en-GB',{maximumFractionDigits:0});
const today = new Date();
$('date').min = [today.getFullYear(),String(today.getMonth()+1).padStart(2,'0'),String(today.getDate()).padStart(2,'0')].join('-');
const whole = (id,max) => Math.min(max, Math.max(1, Math.floor(+$(id).value) || 1));
function quote(){
  const key = form.elements.package.value, [label,rate] = RATES[key], weeks = whole('weeks',12), crew = whole('crew',30);
  return {label, weeks, crew, from: key==='full' ? 'from ' : '', total: rate*weeks};
}
let shown = 0, count = 0;
function showTotal(to){
  cancelAnimationFrame(count);
  if (still || !shown) { shown = to; $('total').textContent = eur(to); return; }
  const from = shown; let begin;
  const step = now => { begin ??= now; const t = Math.min(1,(now-begin)/350); shown = Math.round(from+(to-from)*(1-(1-t)**3)); $('total').textContent = eur(shown); if (t<1) count = requestAnimationFrame(step); };
  count = requestAnimationFrame(step);
}
function price(){
  const q = quote();
  showTotal(q.total);
  $('each').textContent = `${q.label}, ${q.weeks} week${q.weeks>1?'s':''}${q.from?', starting price':''}.` + (q.crew>1 ? ` Shared by ${q.crew}, that's ${q.from||'about '}${eur(q.total/q.crew)} each.` : '');
}
form.addEventListener('input', price);
document.querySelectorAll('[data-pick]').forEach(a=>a.addEventListener('click',()=>{ $('p-'+a.dataset.pick).checked = true; price(); }));
price();
// Inline errors, one under each field that needs attention
const RULES = {date:'Pick a start date from today onwards.',weeks:'Enter 1 to 12 weeks.',crew:'Enter 1 to 30 people.',name:'Enter your name.',email:'Enter an email address like name@example.com.'};
function check(id){
  const el = $(id), bad = !el.validity.valid; let p = $(id+'-error');
  if (bad && !p) { p = document.createElement('span'); p.id = id+'-error'; p.className = 'error'; p.textContent = RULES[id]; el.after(p); el.setAttribute('aria-describedby', p.id); }
  if (!bad && p) { p.remove(); el.removeAttribute('aria-describedby'); }
  el.setAttribute('aria-invalid', bad);
  return !bad;
}
form.addEventListener('input', e => { if (e.target.getAttribute('aria-invalid')==='true') check(e.target.id); });
form.addEventListener('submit', async e => {
  e.preventDefault();
  const mail = e.submitter?.value === 'mail';
  $('email').required = mail && !!FORM_ENDPOINT; // a form service needs an address to reply to
  const bad = Object.keys(RULES).filter(id => !check(id));
  if (bad.length) { $(bad[0]).focus(); return; }
  const q = quote(), f = form.elements, estimate = q.from + eur(q.total);
  const text = ['Hello Berth & Beyond,', `Package: ${q.label}\nStart date: ${f.date.value}\nWeeks: ${q.weeks}\nPeople on board: ${q.crew}\nEstimate: ${estimate}`, f.message.value.trim(), [f.name.value,f.email.value].filter(Boolean).join('\n')].filter(Boolean).join('\n\n');
  if (!mail) {
    open(`https://wa.me/${WHATSAPP}?text=${encodeURIComponent(text)}`,'_blank','noopener');
    $('status').textContent = `WhatsApp should open with your message written. Press send there to reach us. If it didn't open, use "Send by email" instead.`;
    return;
  }
  if (!FORM_ENDPOINT) {
    location.href = `mailto:${EMAIL}?subject=${encodeURIComponent('Sailing inquiry: '+q.label+', '+f.date.value)}&body=${encodeURIComponent(text)}`;
    $('status').textContent = `Your email app should open with everything filled in. Press send there to reach us. If it didn't open, write to ${EMAIL}.`;
    return;
  }
  $('send-mail').disabled = true; $('status').textContent = 'Sending…';
  try {
    const data = new FormData(form); data.append('estimate', estimate);
    const r = await fetch(FORM_ENDPOINT,{method:'POST',body:data,headers:{Accept:'application/json'}});
    if (!r.ok) throw 0;
    form.reset(); price(); $('status').textContent = "Inquiry sent. We'll reply by email.";
  } catch { $('status').textContent = `Your inquiry wasn't sent. Try again, or write to ${EMAIL}.`; }
  $('send-mail').disabled = false;
});
}
