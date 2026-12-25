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
const DU={casa:{plumita:['Plumita',19.95,24],mostrador:['Mostrador',29.95,24],piso:['Piso',34.95,30]},
oficina:{mostrador:['Mostrador',[[29.95,24],[34.95,24],[39.95,20],[44.95,18],[54.95,20]]],piso:['Piso',[[29.95,36],[34.95,30],[39.95,24],[44.95,24],[54.95,20]]]},
fuente:{fuente:['Fuente de agua',74.95,18]}};
const DR={casa:{plumita:['Plumita',29.95,20],mostrador:['Mostrador',39.95,36],piso:['Piso',39.95,36]},
oficina:{mostrador:['Mostrador',[[39.95,36],[44.95,36],[49.95,36],[54.95,32],[59.95,30]]],piso:['Piso',[[39.95,36],[44.95,36],[49.95,36],[54.95,32],[59.95,30]]]}};let T='uf',D=DU;
const PE=['1 a 8','9 a 15','16 a 25','26 a 35','36 a 45'];
const NOM={plumita:'Plumita cuello de cisne',mostrador:'dispensador de mostrador',piso:'dispensador de piso',fuente:'fuente de agua'};
let L='casa',EQ='mostrador',P=0;const f=n=>'$'+n.toLocaleString('en-US',{minimumFractionDigits:2,maximumFractionDigits:2});
function chips(box,items,cur,cb){box.innerHTML=items.map(([k,t])=>'<button type="button" role="radio" aria-checked="'+(k===cur)+'" data-k="'+k+'">'+t+'</button>').join('');
box.querySelectorAll('button').forEach(b=>b.onclick=()=>{cb(b.dataset.k);box.querySelectorAll('button').forEach(x=>x.setAttribute('aria-checked',x===b));calc(true)})}
function plan(){const d=D[L][EQ];if(L==='oficina'){const [c,n]=d[1][P];return [c,n]}return [d[1],d[2]]}
function setup(){if(L==='fuente'&&T==='ro'){T='uf';D=DU;document.querySelectorAll('[data-t]').forEach(x=>x.setAttribute('aria-checked',x.dataset.t==='uf'))}document.querySelector('[data-t="ro"]').hidden=L==='fuente';const ks=Object.keys(D[L]);if(!ks.includes(EQ))EQ=L==='casa'?'mostrador':ks[0];
$('a-eqf').hidden=L==='fuente';chips($('a-eq'),ks.map(k=>[k,D[L][k][0]]),EQ,k=>EQ=k);
$('a-pf').hidden=L!=='oficina';chips($('a-pe'),PE.map((t,i)=>[String(i),t]),String(P),k=>P=+k);calc(true)}
function calc(reset){const [c,n]=plan(),r=$('a-mes');if(reset){r.max=n;r.value=Math.round(n/2)}const m=Math.min(+r.value,n);
$('a-cuota').textContent=f(c);$('a-plazo').textContent='+ ITBMS al mes · '+n+' meses';$('a-mes-max').textContent='Mes '+n;
$('a-mes-v').textContent='Mes '+m+' de '+n;const falta=n-m;$('a-falta').textContent=falta?'Faltan '+falta+(falta>1?' meses':' mes'):'¡Listo!';
$('a-bar').style.width=(m/n*100)+'%';$('a-pag').textContent=f(c*m);$('a-pag-l').textContent='llevas pagado en '+m+(m>1?' cuotas':' cuota');$('a-abo').textContent=f(c*m/2);
$('a-res').innerHTML=falta?'¿Lo quieres tuyo ya? Pagas las <b>'+falta+(falta>1?' cuotas':' cuota')+' que faltan: '+f(c*falta)+' + ITBMS</b>, y sigues con mantenimiento y garantía hasta el mes '+n+'.':
'<b>¡El equipo es tuyo!</b> Con tu última cuota pasa a ser 100% tuyo.';
const msg='Hola, usé la calculadora de alquiler: me interesa el '+NOM[EQ]+(T==='ro'?' de ósmosis inversa':' de ultrafiltración')+(L==='oficina'?' para '+PE[P]+' personas':'')+' en alquiler con opción a compra, '+f(c)+' + ITBMS al mes por '+n+' meses. (calculadora-alquiler)';
$('a-cta').href='https://wa.me/50767765020?text='+encodeURIComponent(msg)}
document.querySelectorAll('[data-l]').forEach(b=>b.addEventListener('click',()=>{L=b.dataset.l;document.querySelectorAll('[data-l]').forEach(x=>x.setAttribute('aria-checked',x===b));setup()}));
document.querySelectorAll('[data-t]').forEach(b=>b.addEventListener('click',()=>{T=b.dataset.t;D=T==='ro'?DR:DU;document.querySelectorAll('[data-t]').forEach(x=>x.setAttribute('aria-checked',x===b));setup()}));
if(/[?&]l=fuente/.test(location.search)){L='fuente';document.querySelectorAll('[data-l]').forEach(x=>x.setAttribute('aria-checked',x.dataset.l==='fuente'))}
if(/[?&]p=ro/.test(location.search)){T='ro';D=DR;document.querySelectorAll('[data-t]').forEach(x=>x.setAttribute('aria-checked',x.dataset.t==='ro'))}
$('a-mes').addEventListener('input',()=>calc(false));setup()})();
}catch(e){console.error(e)}