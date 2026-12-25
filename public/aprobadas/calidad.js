try{
const $=s=>document.querySelector(s),all=s=>document.querySelectorAll(s);
all('[data-tab]').forEach(b=>b.onclick=()=>{all('[data-tab]').forEach(x=>x.setAttribute('aria-selected',x===b));all('[data-plan]').forEach(p=>p.hidden=p.dataset.plan!==b.dataset.tab)});
all('[data-ficha]').forEach(b=>b.onclick=()=>{$('#fc').replaceChildren($('#t-'+b.dataset.ficha).content.cloneNode(true));$('#dlg').showModal();$('#dlg').scrollTop=0});
$('#cl').onclick=()=>$('#dlg').close();
}catch(e){console.error(e)}
;
try{
(()=>{document.querySelectorAll('[data-qt]').forEach(b=>b.addEventListener('click',()=>{document.querySelectorAll('[data-qt]').forEach(x=>x.setAttribute('aria-selected',x===b));document.querySelectorAll('[data-qp]').forEach(p=>p.hidden=p.dataset.qp!==b.dataset.qt)}));
const lb=document.getElementById('q-lb'),li=document.getElementById('q-lbi');document.querySelectorAll('[data-big]').forEach(b=>b.addEventListener('click',()=>{li.src=b.dataset.big;lb.hidden=false}));
document.querySelectorAll('#fichas .md-card').forEach(c=>{const img=c.querySelector('img'),first=img.src,dots=[...c.querySelectorAll('button.md-dot')],pus=[...c.querySelectorAll('.q-pu')],a=c.querySelector('.q-dlb'),F=JSON.parse(c.dataset.files||'{}');let col=dots[0]?dots[0].getAttribute('aria-label'):'',t=pus[0].dataset.t;
const up=()=>{const cur=dots.find(d=>d.getAttribute('aria-pressed')==='true');const pur=cur?cur.dataset.pur:'';pus.forEach(p=>{p.hidden=!!pur&&!/ósmosis/i.test(pur)&&p.dataset.t==='ro'});const sel=pus.find(p=>p.dataset.t===t);if(!sel||sel.hidden){t=pus[0].dataset.t};pus.forEach(p=>p.setAttribute('aria-pressed',p.dataset.t===t));
let f=c.dataset.base;if(F.c&&F.c[col])f=F.c[col];if(F.t&&F.t[t])f=F.t[t];if (!a.hidden) a.href='/calidad/fichas/'+f+'.pdf'};
dots.forEach(d=>d.addEventListener('click',()=>{img.src=d.dataset.src||first;c.querySelector('.md-pur').textContent=d.dataset.pur;dots.forEach(x=>x.setAttribute('aria-pressed',x===d));col=d.getAttribute('aria-label');up()}));
pus.forEach(p=>p.addEventListener('click',()=>{t=p.dataset.t;if(F.img)img.src=(F.img[t]||first);up()}));up()});
document.querySelectorAll('[data-ft]').forEach(b=>b.addEventListener('click',()=>{document.querySelectorAll('[data-ft]').forEach(x=>x.setAttribute('aria-selected',x===b));document.querySelectorAll('[data-fp]').forEach(p=>p.hidden=p.dataset.fp!==b.dataset.ft)}));
const h=location.hash&&document.querySelector(location.hash);if(h&&h.classList.contains('md-card')){const k=h.parentElement.dataset.fp;document.querySelector('[data-ft="'+k+'"]').click();h.classList.add('q-hi');setTimeout(()=>h.scrollIntoView({block:'center'}),50)}
lb.addEventListener('click',e=>{if(e.target!==li)lb.hidden=true});document.addEventListener('keydown',e=>{if(e.key==='Escape')lb.hidden=true})})();
}catch(e){console.error(e)}