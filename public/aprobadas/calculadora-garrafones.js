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
let cur='que',r=0,plan='aoc';
const rangos=['1 a 8','9 a 15','16 a 25','26 a 35','36 a 45'];
/* Precios y plazos: Catalogo de Productos y Lista de Precios 2026 (UF, Ciudad de Panama) */
const base=[29.95,34.95,39.95,44.95,54.95];
const E={
'r-plumita':{ven:199,n:'Plumita cuello de cisne',d:'Agua purificada ambiente en tu fregadero. El purificador de 5 etapas va debajo.',aoc:19.95,sus:19.95,m:24,et:5,de:'de la Plumita',l:'mi casa',desde:1},
'r-casa-m':{ven:349.95,n:'Dispensador de mostrador',d:'Agua purificada fría, caliente o al tiempo.',aoc:29.95,sus:29.95,m:24,et:4,de:'del dispensador de mostrador',l:'mi casa',desde:1,reg:1},
'r-casa-p':{ven:449.95,n:'Dispensador de piso',d:'Agua purificada fría, caliente o al tiempo.',aoc:34.95,sus:29.95,m:30,et:5,de:'del dispensador de piso',l:'mi casa',reg:1},
'r-ofi-m':{ven:349.95,n:'Dispensador de mostrador',d:'Agua purificada fría, caliente o al tiempo.',aoc:base,sus:[29.95,34.95,39.95,44.95,59.95],m:[24,24,20,18,20],et:4,de:'del dispensador de mostrador',l:'mi oficina',desde:1,reg:1},
'r-ofi-p':{ven:499.95,n:'Dispensador de piso',d:'Agua purificada fría, caliente o al tiempo.',aoc:base,sus:base,m:[36,30,24,24,20],et:5,de:'del dispensador de piso',l:'mi oficina',desde:1,reg:1},
'r-fuente':{ven:849.95,n:'Fuente de agua con llenador',d:'Agua fría para muchas personas.',aoc:74.95,sus:74.95,m:18,et:5,de:'de la fuente de agua',l:'',desde:1,fuente:1}};
const val=(v)=>Array.isArray(v)?v[r]:v;
function pinta(id){const e=E[id],ofi=Array.isArray(e.m),p={aoc:val(e.aoc),sus:val(e.sus),ven:e.ven},m=val(e.m),mant=ofi&&r===4?4:6;
q.querySelectorAll('[data-pic]').forEach(x=>x.hidden=x.dataset.pic!==id);
$('#e-nom').textContent=e.n;$('#e-desc').textContent=e.d;
const pers=ofi?'Para '+rangos[r]+' personas':e.fuente?'De 1 a 20 personas':'';$('#e-pers').textContent=pers;$('#e-pers').hidden=!pers;
const desde=e.desde&&!(ofi&&p.aoc!==p.sus);
q.querySelectorAll('[data-p]').forEach(b=>{const k=b.dataset.p;b.setAttribute('aria-checked',k===plan);b.querySelector('.e-pr').innerHTML=(desde?(k==='ven'?'<small class="e-ghost">Desde</small>':'<small>Desde</small>'):'')+'$'+p[k].toFixed(2);if(k==='aoc')b.querySelector('.e-px').textContent='Es tuyo en '+m+' meses'});
const inc=plan==='ven'?['Purificador de '+e.et+' etapas']:[e.fuente?'Instalación básica*':'Instalación sin costo*',
e.fuente?'Mantenimiento y reparaciones':'Mantenimiento cada '+mant+' meses',
'Purificador de '+e.et+' etapas'];
if(e.reg)inc.push('Regulador de presión');
if(e.fuente)inc.push('Protector de voltaje','Llenador automático de botellas');else inc.push('Sin garrafones que cargar');
if(plan!=='ven')inc.push('Sin pago inicial ni depósito');
if(plan==='ven')inc.push('El equipo es tuyo desde el primer día');
else if(plan==='aoc'){if(e.fuente)inc.push('Garantía de 3 años');else inc.push('50% de cada pago va a la compra');inc.push('A los '+m+' meses el equipo es tuyo')}
else inc.push('100% garantizado','Precio fijo por 24 meses','Cancelas cuando quieras');
if(plan==='ven')inc.splice(0,inc.length,'Purificador de '+e.et+' etapas','Prueba de 10 días*','Instalación disponible*','Mantenimiento disponible*','Suministros garantizados','Sin garrafones que cargar','Agua de calidad certificada',e.fuente?'Garantía de 3 años':'Garantía de 12 meses');
q.querySelectorAll('.e-ball').forEach(x=>x.hidden=plan==='ven');
$('#e-inc').innerHTML=inc.map(t=>'<li>'+CHECK+'<span>'+t+'</span></li>').join('');
$('#e-nota').textContent=plan==='ven'?'*Aplica a Ciudad de Panamá y Zona Oeste únicamente.':e.fuente?'*Requiere toma de agua, desagüe y enchufe en el sitio.':id==='r-plumita'?'*Instalación básica incluida en Ciudad de Panamá y Zona Oeste.':'*Instalación básica incluida. Puntos de agua y enchufe cercanos hasta 3 metros. Precios en Ciudad de Panamá.';
$('#e-cta span').textContent=plan==='ven'?'Quiero comprar mi equipo':'Quiero la prueba de 10 días';
const msg=(plan==='ven'?'Hola, quiero comprar el equipo ':'Hola, quiero la prueba de 10 días ')+e.de+(e.l?' para '+e.l:'')+(ofi?' ('+rangos[r]+' personas)':'')+', en '+({aoc:'alquiler con opción a compra',sus:'suscripción',ven:'venta'})[plan]+': $'+p[plan].toFixed(2)+' + ITBMS'+(plan==='ven'?'':' al mes')+'. (planes)';
$('#e-cta').href='https://wa.me/50767765020?text='+encodeURIComponent(msg)}
function show(id,focus){cur=id;const isR=!!E[id];q.querySelectorAll('[data-step]').forEach(e=>e.hidden=e.dataset.step!==(isR?'res':id));nav.hidden=id==='que';
if(isR)pinta(id);
if(focus){const h=$('[data-step="'+(isR?'res':id)+'"] h3');h.focus({preventScroll:true});const box=$('.z-box');if(box.getBoundingClientRect().top<0)box.scrollIntoView({behavior:'smooth',block:'start'})}}
q.addEventListener('click',ev=>{const b=ev.target.closest('button');if(!b)return;
if(b.dataset.p){plan=b.dataset.p;pinta(cur)}
else if(b.dataset.go){if(b.dataset.r!==undefined)r=+b.dataset.r;if(b.dataset.plan)plan=b.dataset.plan;hist.push(cur);show(b.dataset.go,true)}
else if(b.classList.contains('z-back'))show(hist.pop()||'que',true);
else if(b.classList.contains('z-reset')){hist.length=0;plan='aoc';show('que',true)}});
const tabs=document.querySelectorAll('[data-cf]');tabs.forEach(t=>t.onclick=()=>{tabs.forEach(x=>x.setAttribute('aria-selected',x===t));document.querySelectorAll('[data-cfp]').forEach(p=>p.hidden=p.dataset.cfp!==t.dataset.cf)});
})();
}catch(e){console.error(e)}
;
try{
document.querySelectorAll('[data-qtab]').forEach(b=>b.addEventListener('click',()=>{document.querySelectorAll('[data-qtab]').forEach(x=>x.setAttribute('aria-selected',x===b));document.querySelectorAll('[data-qpl]').forEach(p=>p.hidden=p.dataset.qpl!==b.dataset.qtab)}));
}catch(e){console.error(e)}
;
try{
(()=>{document.querySelectorAll("[data-pick]").forEach(a=>a.addEventListener("click",ev=>{const q=document.getElementById("cuestionario");if(!q)return;const r=q.querySelector(".z-reset");if(r&&!q.querySelector(".z-nav").hidden)r.click();const b=q.querySelector('[data-plan="'+a.dataset.pick+'"]');if(b){b.click()}}))})();
}catch(e){console.error(e)}
;
try{
(()=>{const $=id=>document.getElementById(id);
const OFI=[[8,29.95],[15,34.95],[25,39.95],[35,44.95],[45,59.95]],CASA=29.95,PLU=19.95,IT=1.07,L=18.9,KG=19.7;
let lugar='casa';const f=n=>'$'+n.toLocaleString('en-US',{minimumFractionDigits:2,maximumFractionDigits:2});
const f0=n=>'$'+Math.round(n).toLocaleString('en-US');
function cuota(p){if(lugar==='casa')return p<=2?PLU:CASA;for(const[m,c]of OFI)if(p<=m)return c;return OFI[OFI.length-1][1]}
function calc(){const p=+$('g-pers').value,pr=+$('g-precio').value,lt=+$('g-litros').value,dias=lugar==='casa'?30:22;
$('g-pers-v').textContent=p;$('g-precio-v').textContent=f(pr);$('g-litros-v').textContent=lt.toFixed(lt%0.5?2:1)+' L';
const gm=p*lt*dias/L,gastoM=gm*pr,gastoA=gastoM*12,q=cuota(p),qM=q*IT,qA=qM*12;
$('g-anual').textContent=f0(gastoA);$('g-mes').textContent=f(gastoM)+' al mes · '+gm.toFixed(1)+' garrafones';
$('g-b1v').textContent=f0(gastoA)+' al año';$('g-b2v').textContent=f0(qA)+' al año';
const mx=Math.max(gastoA,qA);$('g-b1').style.width=(gastoA/mx*100)+'%';$('g-b2').style.width=(qA/mx*100)+'%';
$('g-eq').textContent=(lugar==='casa'&&p<=2?'Plumita en suscripción, agua ambiente':'Dispensador de mostrador en suscripción, fría, caliente y al tiempo')+' ('+f(q)+' + ITBMS al mes)';
const d=gastoA-qA;
$('g-res').innerHTML=d>0?'Con un purificador te ahorras <b>'+f0(d)+' al año</b>, sin pedir ni esperar garrafones.':
 'En dinero, para '+p+(p>1?' personas':' persona')+' el garrafón sale <b>'+f0(-d)+' más barato al año</b>. Lo que ganas con el purificador es agua sin límite, sin pedir ni esperar garrafones.';
if(d>0){$('g-2a').textContent=f0(d*2);$('g-2a-l').textContent='de ahorro en 2 años, con tu cuota fija'}else{$('g-2a').textContent=Math.round(gm*12*L).toLocaleString('en-US')+' L';$('g-2a-l').textContent='de agua pura al año, sin pedir garrafones'}
$('g-gar').textContent=Math.round(gm*12).toLocaleString('en-US');
const msg='Hola, usé la calculadora de garrafones: somos '+p+(p>1?' personas':' persona')+' en '+(lugar==='casa'?'casa':'oficina')+' y gastamos unos '+f(gastoM)+' al mes en garrafones. Quiero dejar los garrafones. (calculadora-garrafones)';
$('g-cta').href='https://wa.me/50767765020?text='+encodeURIComponent(msg)}
document.querySelectorAll('[data-lugar]').forEach(b=>b.addEventListener('click',()=>{lugar=b.dataset.lugar;
document.querySelectorAll('[data-lugar]').forEach(x=>x.setAttribute('aria-checked',x===b));
const r=$('g-pers');if(lugar==='casa'){r.max=10;r.value=Math.min(+r.value,10)||4;$('g-pers-l').textContent='¿Cuántas personas viven ahí?';$('g-litros').value=2;$('g-litros-l').textContent='Litros por persona al día'}
else{r.max=45;r.value=Math.max(+r.value,10);$('g-pers-l').textContent='¿Cuántas personas trabajan ahí?';$('g-litros').value=1.25;$('g-litros-l').textContent='Litros por persona en la jornada'}
$('g-pers-max').textContent=r.max;calc()}));
['g-pers','g-precio','g-litros'].forEach(i=>$(i).addEventListener('input',calc));calc()})();
}catch(e){console.error(e)}