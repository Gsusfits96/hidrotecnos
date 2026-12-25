try{
const all=s=>document.querySelectorAll(s);
all('[data-tab]').forEach(b=>b.onclick=()=>{all('[data-tab]').forEach(x=>x.setAttribute('aria-selected',x===b));all('[data-panel]').forEach(p=>p.hidden=p.dataset.panel!==b.dataset.tab)});
all('[data-ptab]').forEach(b=>b.onclick=()=>{const k=b.dataset.ptab;all('[data-ptab]').forEach(x=>x.setAttribute('aria-selected',x===b));all('[data-plan]').forEach(p=>p.hidden=p.dataset.plan!==k);all('[data-for]').forEach(s=>s.hidden=!s.dataset.for.split(' ').includes(k))});
all('[data-ir]').forEach(a=>a.onclick=e=>{e.preventDefault();const b=document.querySelector('[data-tab="'+a.dataset.ir+'"]');b.click();b.scrollIntoView({block:'start'})});
}catch(e){console.error(e)}