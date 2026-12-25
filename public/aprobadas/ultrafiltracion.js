try{
const $=s=>document.querySelector(s),all=s=>document.querySelectorAll(s);
all('[data-tab]').forEach(b=>b.onclick=()=>{all('[data-tab]').forEach(x=>x.setAttribute('aria-selected',x===b));all('[data-plan]').forEach(p=>p.hidden=p.dataset.plan!==b.dataset.tab)});
all('[data-ficha]').forEach(b=>b.onclick=()=>{$('#fc').replaceChildren($('#t-'+b.dataset.ficha).content.cloneNode(true));$('#dlg').showModal();$('#dlg').scrollTop=0});
$('#cl').onclick=()=>$('#dlg').close();
}catch(e){console.error(e)}