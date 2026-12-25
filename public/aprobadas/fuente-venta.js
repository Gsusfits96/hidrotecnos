try{
document.querySelectorAll('[data-tab]').forEach(function(btn){btn.onclick=function(){var k=btn.dataset.tab;
document.querySelectorAll('[data-tab]').forEach(function(b){b.setAttribute('aria-selected',b===btn)});
document.querySelectorAll('[data-plan]').forEach(function(p){p.hidden=p.dataset.plan!==k});
document.querySelectorAll('[data-for]').forEach(function(s){s.hidden=s.dataset.for.split(' ').indexOf(k)<0});}});
}catch(e){console.error(e)}