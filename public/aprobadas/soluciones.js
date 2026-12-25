try{
const all=s=>document.querySelectorAll(s);
all('[data-tab]').forEach(b=>b.onclick=()=>{all('[data-tab]').forEach(x=>x.setAttribute('aria-selected',x===b));all('[data-panel]').forEach(p=>p.hidden=p.dataset.panel!==b.dataset.tab)});
all('[data-ptab]').forEach(b=>b.onclick=()=>{const k=b.dataset.ptab;all('[data-ptab]').forEach(x=>x.setAttribute('aria-selected',x===b));all('[data-plan]').forEach(p=>p.hidden=p.dataset.plan!==k);all('[data-for]').forEach(s=>s.hidden=!s.dataset.for.split(' ').includes(k))});
all('[data-ir]').forEach(a=>a.onclick=e=>{e.preventDefault();const b=document.querySelector('[data-tab="'+a.dataset.ir+'"]');b.click();b.scrollIntoView({block:'start'})});
}catch(e){console.error(e)}
;
try{
(()=>{const q=document.getElementById('cuestionario');if(!q)return;
const $=x=>q.querySelector(x),nav=$('.z-nav'),hist=[],CHECK="<svg aria-hidden=\"true\" viewbox=\"0 0 24 24\"><path d=\"M20 6 9 17l-5-5\"></path></svg>";
let cur='donde',r=0,plan='aoc';
const rangos=['1 a 8','9 a 15','16 a 25','26 a 35','36 a 45'];
/* Precios y plazos: Catalogo de Productos y Lista de Precios 2026 (UF, Ciudad de Panama) */
const base=[29.95,34.95,39.95,44.95,54.95];
const E={
'r-plumita':{n:'Plumita cuello de cisne',d:'Agua purificada ambiente en tu fregadero. El purificador de 5 etapas va debajo.',aoc:19.95,sus:19.95,m:24,et:5,de:'de la Plumita',l:'mi casa',desde:1},
'r-casa-m':{n:'Dispensador de mostrador',d:'Agua purificada fría, caliente o al tiempo.',aoc:29.95,sus:29.95,m:24,et:4,de:'del dispensador de mostrador',l:'mi casa',desde:1,reg:1},
'r-casa-p':{n:'Dispensador de piso',d:'Agua purificada fría, caliente o al tiempo.',aoc:34.95,sus:29.95,m:30,et:5,de:'del dispensador de piso',l:'mi casa',reg:1},
'r-ofi-m':{n:'Dispensador de mostrador',d:'Agua purificada fría, caliente o al tiempo.',aoc:base,sus:[29.95,34.95,39.95,44.95,59.95],m:[24,24,20,18,20],et:4,de:'del dispensador de mostrador',l:'mi oficina',desde:1,reg:1},
'r-ofi-p':{n:'Dispensador de piso',d:'Agua purificada fría, caliente o al tiempo.',aoc:base,sus:base,m:[36,30,24,24,20],et:5,de:'del dispensador de piso',l:'mi oficina',desde:1,reg:1},
'r-fuente':{n:'Fuente de agua con llenador',d:'Agua fría para muchas personas.',aoc:74.95,sus:74.95,m:18,et:5,de:'de la fuente de agua',l:'',desde:1,fuente:1}};
const val=(v)=>Array.isArray(v)?v[r]:v;
function pinta(id){const e=E[id],ofi=Array.isArray(e.m),p={aoc:val(e.aoc),sus:val(e.sus)},m=val(e.m),mant=ofi&&r===4?4:6;
q.querySelectorAll('[data-pic]').forEach(x=>x.hidden=x.dataset.pic!==id);
$('#e-nom').textContent=e.n;$('#e-desc').textContent=e.d;
const pers=ofi?'Para '+rangos[r]+' personas':e.fuente?'De 1 a 20 personas':'';$('#e-pers').textContent=pers;$('#e-pers').hidden=!pers;
const desde=e.desde&&!(ofi&&p.aoc!==p.sus);
q.querySelectorAll('[data-p]').forEach(b=>{const k=b.dataset.p;b.setAttribute('aria-checked',k===plan);b.querySelector('.e-pr').innerHTML=(desde?'<small>Desde</small>':'')+'$'+p[k].toFixed(2);if(k==='aoc')b.querySelector('.e-px').textContent='Es tuyo en '+m+' meses'});
const inc=[e.fuente?'Instalación básica*':'Instalación sin costo*',
e.fuente?'Mantenimiento y reparaciones':'Mantenimiento cada '+mant+' meses',
'Purificador de '+e.et+' etapas'];
if(e.reg)inc.push('Regulador de presión');
if(e.fuente)inc.push('Protector de voltaje','Llenador automático de botellas');else inc.push('Sin garrafones que cargar ni almacenar');
inc.push('Sin pago inicial ni depósito');
if(plan==='aoc'){if(e.fuente)inc.push('Garantía de 3 años');else inc.push('50% de cada pago se abona a la compra');inc.push('A los '+m+' meses el equipo es tuyo')}
else inc.push('100% garantizado mientras estés afiliado','Precio fijo por 24 meses','Cancelas cuando quieras');
$('#e-inc').innerHTML=inc.map(t=>'<li>'+CHECK+'<span>'+t+'</span></li>').join('');
$('#e-nota').textContent=e.fuente?'*Requiere toma de agua, desagüe y enchufe en el sitio.':id==='r-plumita'?'*Instalación básica incluida en Ciudad de Panamá y Zona Oeste.':'*Instalación básica incluida. Puntos de agua y enchufe cercanos hasta 3 metros. Precios en Ciudad de Panamá.';
const msg='Hola, quiero la prueba de 10 días '+e.de+(e.l?' para '+e.l:'')+(ofi?' ('+rangos[r]+' personas)':'')+', en '+(plan==='aoc'?'alquiler con opción a compra':'suscripción')+': $'+p[plan].toFixed(2)+' + ITBMS al mes. (soluciones)';
$('#e-cta').href='https://wa.me/50767765020?text='+encodeURIComponent(msg)}
function show(id,focus){cur=id;const isR=!!E[id];q.querySelectorAll('[data-step]').forEach(e=>e.hidden=e.dataset.step!==(isR?'res':id));nav.hidden=id==='donde';
if(isR)pinta(id);
if(focus){const h=$('[data-step="'+(isR?'res':id)+'"] h3');h.focus({preventScroll:true});const box=$('.z-box');if(box.getBoundingClientRect().top<0)box.scrollIntoView({behavior:'smooth',block:'start'})}}
q.addEventListener('click',ev=>{const b=ev.target.closest('button');if(!b)return;
if(b.dataset.p){plan=b.dataset.p;pinta(cur)}
else if(b.dataset.go){if(b.dataset.r!==undefined)r=+b.dataset.r;hist.push(cur);plan='aoc';show(b.dataset.go,true)}
else if(b.classList.contains('z-back'))show(hist.pop()||'donde',true);
else if(b.classList.contains('z-reset')){hist.length=0;show('donde',true)}});
const tabs=document.querySelectorAll('[data-cf]');tabs.forEach(t=>t.onclick=()=>{tabs.forEach(x=>x.setAttribute('aria-selected',x===t));document.querySelectorAll('[data-cfp]').forEach(p=>p.hidden=p.dataset.cfp!==t.dataset.cf)});
})();
}catch(e){console.error(e)}