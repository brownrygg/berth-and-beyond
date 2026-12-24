// Builds blog/ from content/*.md, and updates sitemap.xml and llms.txt. Run: node build.js
const fs = require('fs'), path = require('path'), crypto = require('crypto');
process.chdir(__dirname);
const SITE = 'https://berthandbeyond.com/', DATE = '2026-12-22', EDITED = '2026-12-24';
const read = f => fs.readFileSync(f,'utf8');
const esc = s => s.replace(/&(?!\w+;)/g,'&amp;').replace(/</g,'&lt;').replace(/>/g,'&gt;').replace(/"/g,'&quot;');
const nice = d => new Date(d+'T12:00Z').toLocaleDateString('en-GB',{day:'numeric',month:'long',year:'numeric',timeZone:'UTC'});
const SIZE = {'hvar-cove':[1600,900],korcula:[1400,933],catamaran:[2200,933],'line-ashore':[1400,934],stiniva:[1600,900],cove:[1400,933],plocica:[1600,900],'lighthouse-1600':[1600,695],'islets-1600':[1600,900],paddleboard:[1100,825]};

// Route maps come from the same data as the chart on the home page
const src = read('app.js'), {NAMES,COAST} = new Function(src.slice(src.indexOf('const NAMES'),src.indexOf('const ORDER'))+'return {NAMES,COAST}')();
const window = {}; new Function('window',read('chart-data.js'))(window);
function map(region, labels = true){
  const c = window.CHARTS[region], days = [...COAST[region].days,...COAST[region].calm];
  const legs = days.map(d=>`<path class="leg" d="M${c.legs[d[1]+'-'+d[2]].p.map(p=>p.join(' ')).join('L')}"/>`).join('');
  const pins = labels ? [...new Set(days.map(d=>d[2]))].map(p=>{const [x,y]=c.places[p],[n,s]=NAMES[p];return `<div class="pin ${s}" style="left:${(x/10).toFixed(2)}%;top:${(y/c.h*100).toFixed(2)}%"><span>${n}</span></div>`}).join('') : '';
  const svg = `<svg viewBox="0 0 1000 ${c.h}" ${labels ? `role="img" aria-label="Map of the 7-day route: ${COAST[region].name}"` : 'aria-hidden="true"'}><path class="land" d="${c.land}"/>${legs}</svg>`;
  return `<div class="map">${svg}${pins}</div>`;
}

const inline = s => esc(s).replace(/(\d) (nm|metres|miles)\b/g,'$1\u00a0$2')
  .replace(/\[([^\]]+)\]\(([^)\s]+)\)/g,(m,t,u)=>{ if (!/^(https?:|\.\.\/#)/.test(u)) { if (!slugs.has(u)) throw Error('Unknown post: '+u); u = '../'+u+'/'; } else if (u.startsWith('../#')) u = '../../'+u.slice(3); return `<a href="${u}">${t}</a>`; })
  .replace(/\*\*(.+?)\*\*/g,'<strong>$1</strong>').replace(/\*(.+?)\*/g,'<em>$1</em>');
const id = s => s.toLowerCase().normalize('NFD').replace(/[\u0300-\u036f]/g,'').replace(/[^a-z0-9]+/g,'-').replace(/^-|-$/g,'');
const plain = s => s.replace(/\[([^\]]+)\]\([^)]+\)/g,'$1').replace(/\*+/g,'');
function markdown(text){
  return text.trim().split(/\n{2,}/).map(b=>{
    let m;
    if (m = b.match(/^\[map:(\w+)\]$/)) return `<figure class="route">${map(m[1])}<figcaption>Sample route, not for navigation. Coastline © <a href="https://www.openstreetmap.org/copyright">OpenStreetMap contributors</a></figcaption></figure>`;
    if (m = b.match(/^(##+) (.+)$/)) return `<h${m[1].length} id="${id(m[2])}">${inline(m[2])}</h${m[1].length}>`;
    if (b.startsWith('|')) { const r = b.split('\n').map(l=>l.replace(/^\||\|$/g,'').split('|').map(c=>inline(c.trim()))); return `<div class="table" tabindex="0" role="region" aria-label="Table"><table><thead><tr>${r[0].map(c=>`<th scope="col">${c}</th>`).join('')}</tr></thead><tbody>${r.slice(2).map(x=>`<tr>${x.map((c,i)=>i?`<td>${c}</td>`:`<th scope="row">${c}</th>`).join('')}</tr>`).join('')}</tbody></table></div>`; }
    if (/^- /.test(b)) return `<ul>${b.split(/\n(?=- )/).map(l=>`<li>${inline(l.slice(2))}</li>`).join('')}</ul>`;
    if (/^\d+\. /.test(b)) return `<ol>${b.split(/\n(?=\d+\. )/).map(l=>`<li>${inline(l.replace(/^\d+\. /,''))}</li>`).join('')}</ol>`;
    return `<p>${inline(b)}</p>`;
  }).join('\n');
}

const posts = fs.readdirSync('content').filter(f=>f.endsWith('.md')).sort().map(f=>{
  const t = read('content/'+f), cut = t.indexOf('\n\n'), p = {slug:f.replace(/^\d+-|\.md$/g,''),date:EDITED};
  for (const l of t.slice(0,cut).split('\n')) { const i = l.indexOf(':'); p[l.slice(0,i)] = l.slice(i+1).trim(); }
  const [body,faq=''] = t.slice(cut).split('\n## FAQ\n');
  return {...p,body,region:(body.match(/\[map:(\w+)\]/)||[])[1],faq:faq.split(/^### /m).slice(1).map(q=>{const i=q.indexOf('\n');return [q.slice(0,i).trim(),q.slice(i).trim()]}),related:p.related.split(',').map(s=>s.trim())};
});
const slugs = new Set(posts.map(p=>p.slug)), by = Object.fromEntries(posts.map(p=>[p.slug,p]));
const hash = f => crypto.createHash('sha1').update(read(f)).digest('hex').slice(0,8);
const LEGAL = read('index.html').match(/<address>[\s\S]*?<\/address>/)[0].replace(/ & /g,' &amp; ');
const WA = read('index.html').match(/https:\/\/wa\.me\/[^"]+/)[0];

function page({title,desc,url,up,image,head='',ld,main}){
  return `<!DOCTYPE html>
<html lang="en">
<head>
<meta charset="utf-8">
<meta name="viewport" content="width=device-width,initial-scale=1">
<title>${esc(title)}</title>
<meta name="description" content="${esc(desc)}">
<link rel="canonical" href="${SITE}${url}">
<meta name="robots" content="index,follow,max-image-preview:large,max-snippet:-1">
<meta property="og:type" content="${url==='blog/'?'website':'article'}">
<meta property="og:url" content="${SITE}${url}">
<meta property="og:title" content="${esc(title)}">
<meta property="og:description" content="${esc(desc)}">
<meta property="og:image" content="${SITE}assets/${image}">
<meta name="twitter:card" content="summary_large_image">
<meta name="theme-color" content="#0c2a52">
<link rel="icon" href="${up}assets/icon.png">
<link rel="preload" href="${up}assets/afacad-latin-wght-normal.woff2" as="font" type="font/woff2" crossorigin>
<link rel="stylesheet" href="${up}style.css?v=${hash('style.css')}">
<link rel="stylesheet" href="${up}blog.css?v=${hash('blog.css')}">
<script type="application/ld+json">${JSON.stringify({'@context':'https://schema.org','@graph':ld}).replace(/</g,'\\u003c')}</script>
</head>
<body>
<a class="skip" href="#main">Skip to content</a>
<header class="bar"><nav class="wrap" aria-label="Main"><a class="brand" href="${up}"><img src="${up}assets/mark.svg" width="40" height="35" alt="">Berth &amp; Beyond</a><div class="links"><a href="${up}#packages">Packages</a><a href="${up}#reviews">Reviews</a><a href="${up}blog/">Guides</a></div><a class="btn small" href="${up}#quote">Get a quote</a></nav></header>
<main id="main">
${main}
</main>
<footer class="foot plain"><div class="wrap"><p class="big">Sail solo, not alone.</p><div><a href="${up}#quote">Get a quote</a><a href="${up}blog/">All guides</a><a href="${WA}" target="_blank" rel="noopener">WhatsApp</a><a href="mailto:berthandbeyond@gmail.com">berthandbeyond@gmail.com</a></div>${LEGAL}</div></footer>
</body>
</html>
`;
}
const crumbs = (...x) => ({'@type':'BreadcrumbList',itemListElement:x.map(([name,url],i)=>({'@type':'ListItem',position:i+1,name,item:SITE+url}))});
const org = {'@type':'Organization','@id':SITE+'#business',name:'Berth & Beyond Croatia',url:SITE,logo:{'@type':'ImageObject',url:SITE+'assets/icon.png'}};

fs.rmSync('blog',{recursive:true,force:true});
for (const p of posts) {
  const [w,h] = SIZE[p.image], url = `blog/${p.slug}/`, up = '../../';
  const words = plain(p.body+p.faq.flat().join(' ')).split(/\s+/).length;
  const main = `<article class="post">
<header class="wrap"><p class="crumb"><a href="../">Sailing guides</a></p><h1>${esc(p.h1)}</h1><p class="lead">${esc(p.desc)}</p><p class="meta">By Berth &amp; Beyond, Split. Updated <time datetime="${p.date}">${nice(p.date)}</time>. ${Math.max(1,Math.round(words/220))} minute read.</p></header>
${p.region ? '' : `<div class="wrap"><img class="cover" src="${up}assets/${p.image}.webp" width="${w}" height="${h}" alt="${esc(p.alt)}" fetchpriority="high"></div>`}
<div class="text">
${markdown(p.body)}
<h2 id="faq">Common questions</h2>
${p.faq.map(([q,a])=>`<h3>${inline(q)}</h3>\n${markdown(a)}`).join('\n')}
</div>
<aside class="ask"><div class="wrap"><h2>Sail it yourself, with a local behind you.</h2><p>Tell us your dates and your boat. We'll plan the route, watch the weather and call the people we know. From €400 a week, per boat.</p><div class="acts"><a class="btn" href="${up}#quote">Get a quote</a><a class="btn ghost" href="${WA}" target="_blank" rel="noopener">Ask on WhatsApp</a></div></div></aside>
<nav class="wrap more" aria-label="Related guides"><h2>Read next</h2><ul>${p.related.map(s=>{const r=by[s]; if(!r) throw Error(p.slug+' related '+s); return `<li><a href="../${s}/">${esc(r.h1)}</a><p>${esc(r.desc)}</p></li>`}).join('')}</ul></nav>
</article>`;
  const ld = [{'@type':'BlogPosting',headline:p.h1,description:p.desc,image:`${SITE}assets/${p.image}.webp`,datePublished:DATE,dateModified:p.date,inLanguage:'en',wordCount:words,mainEntityOfPage:SITE+url,author:{'@id':SITE+'#business'},publisher:{'@id':SITE+'#business'}},org,crumbs(['Home',''],['Sailing guides','blog/'],[p.h1,url]),
    {'@type':'FAQPage',mainEntity:p.faq.map(([q,a])=>({'@type':'Question',name:q,acceptedAnswer:{'@type':'Answer',text:plain(a)}}))}];
  fs.mkdirSync(url,{recursive:true});
  fs.writeFileSync(url+'index.html',page({title:p.title,desc:p.desc,url,up,image:p.image+'.webp',ld,main}));
}

const routes = posts.filter(p=>p.region), order = ['istria','kvarner','zadar','split','dubrovnik'], know = posts.filter(p=>!p.region);
routes.sort((a,b)=>order.indexOf(a.region)-order.indexOf(b.region));
const main = `<div class="post"><header class="wrap"><h1>Sailing guides to the Croatian coast</h1><p class="lead">Routes, winds, berths and tables, written for crews who sail their own boat.</p></header>
<section class="wrap routes"><h2>Week-long routes, north to south</h2><ul>${routes.map(p=>`<li><a href="${p.slug}/">${map(p.region,false)}<b>${esc(p.h1)}</b></a></li>`).join('')}</ul></section>
<section class="wrap more"><h2>Before you go, and once you're there</h2><ul>${know.map(p=>`<li><a href="${p.slug}/">${esc(p.h1)}</a><p>${esc(p.desc)}</p></li>`).join('')}</ul></section></div>`;
const intro = 'Free sailing guides to Croatia from Berth & Beyond in Split: 7-day routes, winds, berths, konobas with moorings, quiet anchorages and charter licences.';
fs.writeFileSync('blog/index.html',page({title:'Croatia Sailing Guides: Routes, Winds and Berths',desc:intro,url:'blog/',up:'../',image:'islets-1600.webp',main,
  ld:[{'@type':'Blog','@id':SITE+'blog/',name:'Sailing guides to the Croatian coast',url:SITE+'blog/',publisher:{'@id':SITE+'#business'},blogPost:posts.map(p=>({'@type':'BlogPosting',headline:p.h1,url:`${SITE}blog/${p.slug}/`,datePublished:DATE}))},org,crumbs(['Home',''],['Sailing guides','blog/'])]}));

fs.writeFileSync('sitemap.xml',`<?xml version="1.0" encoding="UTF-8"?>\n<urlset xmlns="http://www.sitemaps.org/schemas/sitemap/0.9">\n${['','blog/',...posts.map(p=>`blog/${p.slug}/`)].map(u=>`  <url><loc>${SITE}${u}</loc><lastmod>${by[u.slice(5,-1)]?.date||EDITED}</lastmod></url>`).join('\n')}\n</urlset>\n`);
const llms = read('llms.txt').replace(/\n## Sailing guides\n[\s\S]*?(?=\n## )/,'');
fs.writeFileSync('llms.txt',llms.replace('\n## Reviews\n',`\n## Sailing guides\n\n${posts.map(p=>`- [${p.h1}](${SITE}blog/${p.slug}/): ${p.desc}`).join('\n')}\n\n## Reviews\n`).replace(/\n{3,}/g,'\n\n'));
for (const p of posts) { if (p.title.length>60) console.log('long title',p.title.length,p.slug); if (p.desc.length>160||p.desc.length<110) console.log('description length',p.desc.length,p.slug); }
console.log(posts.length+' posts built');
