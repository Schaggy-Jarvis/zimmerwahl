(function(){var d=document,m=d.querySelector(".mehr"),n=d.querySelector(".nav");
if(m){var u=m.querySelector("summary");
m.addEventListener("toggle",function(){m.style.setProperty("--mt",n.getBoundingClientRect().bottom+"px");var b=m.lastElementChild.offsetWidth||220;m.style.setProperty("--ml",Math.max(8,Math.min(m.getBoundingClientRect().left-12,d.documentElement.clientWidth-b-12))+"px")});
d.addEventListener("click",function(e){if(m.open&&(!m.contains(e.target)||e.target.closest(".mehr div a")))m.open=false});
d.addEventListener("keydown",function(e){if(e.key=="Escape"&&m.open){m.open=false;u.focus()}});
m.addEventListener("focusout",function(e){if(m.open&&e.relatedTarget&&!m.contains(e.relatedTarget))m.open=false})}
function h(){var e=location.hash.length>1&&d.getElementById(decodeURIComponent(location.hash.slice(1)));if(e&&e.matches("details")){e.open=true;e.scrollIntoView()}}
addEventListener("hashchange",h);h();
var p=d.getElementById("plan"),s=d.querySelector(".sticky");
if(p&&s&&"IntersectionObserver"in window)new IntersectionObserver(function(x){s.style.display=x[0].isIntersecting?"none":""},{rootMargin:"-30% 0px -30% 0px"}).observe(p)})();
