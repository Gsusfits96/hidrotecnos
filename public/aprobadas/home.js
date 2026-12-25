try{
document.querySelectorAll('.tabs button').forEach(function(b){b.addEventListener('click',function(){document.querySelectorAll('.tabs button').forEach(function(x){x.classList.toggle('on',x===b)});document.querySelectorAll('.panel').forEach(function(p){p.classList.toggle('on',p.id==='p-'+b.dataset.t)})})});
document.addEventListener('click',function(e){var a=e.target.closest('a');if(a&&a.getAttribute('href')==='#')e.preventDefault()});
}catch(e){console.error(e)}