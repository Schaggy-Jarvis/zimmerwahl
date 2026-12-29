/* Wochenende Tag für Tag: Auswahl nur im Speicher der Seite, nichts wird gespeichert oder gesendet. */
(function(){
var R=document.getElementById("tp"),J=document.getElementById("tpdat");if(!R||!J)return;
var D=JSON.parse(J.textContent),T=D.t,S={},P=[],V,modus="v",eigen=null,nass=null,offen=-1,datum=null;
D.s.forEach(function(s){S[s.id]=s});
var SL=["morgen","nachmittag","abend"],W=["so","mo","di","mi","do","fr","sa"],G={kurz:1,halb:2,ganz:6};
function E(s){return String(s).replace(/[&<>"]/g,function(c){return{"&":"&amp;","<":"&lt;",">":"&gt;",'"':"&quot;"}[c]})}
function F(s,a){return s.replace(/\{(\w+)\}/g,function(m,k){return a[k]})}
function iso(d){return d.getFullYear()+"-"+("0"+(d.getMonth()+1)).slice(-2)+"-"+("0"+d.getDate()).slice(-2)}
function tagDatum(i){if(!datum)return null;var d=new Date(datum.getTime());d.setDate(d.getDate()+i);return d}
/* gleiche Regel wie einteilen() in tagesplan.py; im Regenplan zuerst in den leeren Halbtag */
function teile(ids,d){var o=[d===0?3:0,0,0],r=[[],[],[]],g=[];
 ids.forEach(function(id){var s=S[id],w=G[s.dauer],z=s.zeit.map(function(x){return SL.indexOf(x)}),k=-1,t=tagDatum(d);if(t&&((s.sp||[]).indexOf(W[t.getDay()])>=0||auf(id,d)===2))z=z.filter(function(x){return x>0});if(d&&t&&auf(id,d)===3)z=[0];
  if(s.dauer==="ganz"){g.push(id);o[0]+=3;o[1]+=3;return}
  if(modus==="r")z.forEach(function(x){if(k<0&&x<2&&!r[x].length&&o[x]+w<=3)k=x});
  if(k<0)for(var i=0;i<z.length;i++)if(o[z[i]]+w<=3){k=z[i];break}
  if(k<0)k=z.reduce(function(a,b){return o[b]<o[a]?b:a});
  o[k]+=w;r[k].push(id)});
 return{r:r,g:g,viel:o[0]>3&&d>0||o[0]>6||o[1]>3||o[2]>3||(g.length&&d===0)}}
function zu(id,i){var s=S[id],d=tagDatum(i),r=s.ruhetag||{};if(!d)return"";var t=iso(d),a="";
 (s.zu||[]).forEach(function(z){if(t>=z.von&&t<=z.bis)a=z.text});
 if(!a&&r.tage&&r.tage.indexOf(W[d.getDay()])>=0&&!(r.bis&&t>r.bis)&&(r.offen||[]).indexOf(t)<0)a=F(T.zuam,{tag:T.tage[W[d.getDay()]]});
 return a}
function wo(id){for(var i=0;i<P.length;i++)if(P[i].indexOf(id)>=0)return i;return-1}
function kopie(p){return p.map(function(x){return x.slice()})}
/* 1 = öffnet nur später, 2 = erst gegen Mittag, 3 = nur am Vormittag, 0 = keine solche Ausnahme */
function auf(id,i){var d=tagDatum(i),t=d&&iso(d),a=0;(d&&S[id].zu||[]).forEach(function(z){if(t>=z.von&&t<=z.bis)a=z.a||0});return a}
function trocken(id,i){var r=S[id].ro,d=tagDatum(i);return r&&d&&(r.indexOf(W[d.getDay()])>=0||r.indexOf(iso(d))>=0)}
/* zuerst die Ziele des Tages, dann Lücken füllen: freie Ziele anderer Tage, sonst eines verschieben */
function geht(id,i){return S[id].drinnen&&!S[id].np&&(!zu(id,i)||auf(id,i)&&(i||auf(id,i)!==3))&&!trocken(id,i)}
function luecke(l,i){var x=teile(l,i);return x.viel?99:x.g.length?0:(i&&!x.r[0].length?1:0)+(x.r[1].length?0:1)+(l.length?0:3)}
function regen(){var b={},p=D.d.map(function(t,i){var l=[];t.v.concat(t.o).forEach(function(id){if(b[id]||!geht(id,i))return;var n=l.concat(id);if(teile(n,i).viel)return;l=n;b[id]=1});return l});
 function besser(){var i,j,k,id,f=D.s.map(function(s){return s.id}).filter(function(id){return!b[id]});
  for(i=0;i<p.length;i++){var g=luecke(p[i],i);if(!g)continue;
   for(k=0;k<f.length;k++)if(geht(f[k],i)&&luecke(p[i].concat(f[k]),i)<g){p[i].push(f[k]);b[f[k]]=1;return true}
   for(j=0;j<p.length;j++)if(j!==i)for(k=p[j].length-1;k>=0;k--){id=p[j][k];if(!geht(id,i))continue;var r=p[j].filter(function(x){return x!==id});if(luecke(p[i].concat(id),i)+luecke(r,j)<g+luecke(p[j],j)){p[i].push(id);p[j]=r;return true}}}
  return false}
 for(var n=0;n<20&&besser();n++);return p}
function name(i){var d=tagDatum(i);return F(T.tag,{n:i+1})+(d?", "+T.tage[W[d.getDay()]]+", "+F(T.datum,{t:d.getDate()===1&&T.erster||d.getDate(),m:d.getMonth()+1,mn:T.monate[d.getMonth()]}):"")}
function zeile(id,i){var z=zu(id,i);return"<li>"+E(S[id].n)+(z?'<span class="tp-w">'+E(z)+"</span>":"")+(S[id].np?'<span class="tp-np">'+E(T.programm)+"</span>":"")+"</li>"}
function vorschau(i){var x=teile(P[i],i),h="",frei=function(k){return k===2&&T.abend?'<p class="tp-l"><a href="#restaurants">'+E(T.abend)+"</a></p>":'<p class="tp-l">'+E(k===0&&i===0?T.anreise:T.frei)+"</p>"};
 if(x.g.length)h+="<dt>"+E(T.ganz)+"</dt><dd><ul>"+x.g.map(function(a){return zeile(a,i)}).join("")+"</ul></dd>";
 [0,1,2].forEach(function(k){if(x.g.length&&k<2&&!x.r[k].length)return;h+="<dt>"+E(T.zeit[SL[k]])+"</dt><dd>"+(x.r[k].length?(k===0&&i===0?'<p class="tp-l">'+E(T.anreise)+"</p>":"")+"<ul>"+x.r[k].map(function(a){return zeile(a,i)}).join("")+"</ul>":frei(k))+"</dd>"});
 return"<dl>"+h+"</dl>"+(T.regenleer&&modus==="r"&&!P[i].length&&!D.s.some(function(s){return wo(s.id)<0&&geht(s.id,i)})?'<p class="tp-l">'+E(T.regenleer)+"</p>":"")+(x.viel?'<p class="tp-w tp-v2">'+E(T.viel)+"</p>":"")}
function wahl(id,i){var s=S[id],w=wo(id),an=w===i,z=zu(id,i),r=s.ruhetag||{},b=[T.dauer[s.dauer]];
 if(s.drinnen)b.push(T.drinnen);
 var t=an?T.drin:w>=0?F(T.holen,{n:w+1}):T.dazu;
 return'<li class="tp-o'+(an?" an":"")+'"><button type="button" class="tp-b" data-id="'+id+'" aria-pressed="'+an+'"><span class="tp-n">'+E(s.n)+'</span><span class="tp-x">'+E(s.x)+'</span><span class="tp-m">'+b.map(function(x){return"<span>"+E(x)+"</span>"}).join("")+'</span>'+(z?'<span class="tp-w">'+E(z)+"</span>":"")+'<span class="tp-t">'+E(t)+"</span></button>"+D.f[id]+"</li>"}
function auswahl(i){var t=D.d[i],eigen=t.v.concat(t.o),h='<div class="tp-k"><div><h4>'+E(F(T.waehle,{n:i+1}))+'</h4><p class="tp-kv">'+E(P[i].length?P[i].map(function(x){return S[x].n}).join(" · "):T.leer)+'</p></div><button type="button" class="tp-z" data-zu="1">'+E(T.fertig)+"</button></div>";
 SL.forEach(function(z){var l=eigen.filter(function(id){return S[id].zeit[0]===z});if(l.length)h+="<h5>"+E(T.zeit[z])+'</h5><ul class="tp-g">'+l.map(function(id){return wahl(id,i)}).join("")+"</ul>"});
 var a=D.s.map(function(s){return s.id}).filter(function(id){return eigen.indexOf(id)<0});
 if(a.length)h+='<details class="tp-a"'+(mehr?" open":"")+"><summary>"+E(T.andere)+'</summary><ul class="tp-g">'+a.map(function(id){return wahl(id,i)}).join("")+"</ul></details>";
 return h}
var mehr=false,K=[].slice.call(R.querySelectorAll(".tpd")),Q=[].slice.call(R.querySelectorAll(".tp-p")),ST=R.querySelector(".tp-s"),titel=K.map(function(k){return k.querySelector("small").textContent}),C=[].slice.call(R.querySelectorAll("[data-modus]")),DI=R.querySelector("input[type=date]");
function zeig(fokus){K.forEach(function(k,i){k.querySelector("h3").firstChild.data=name(i);k.querySelector("small").textContent=JSON.stringify(P[i])===JSON.stringify(V[i])?titel[i]:modus==="r"?T.t_regen:T.t_eigen;k.querySelector(".tp-v").innerHTML=vorschau(i);var b=k.querySelector(".tp-e");b.setAttribute("aria-expanded",offen===i);b.textContent=offen===i?T.fertig:T.anpassen;b.setAttribute("aria-label",F(T.tag,{n:i+1})+": "+b.textContent);k.classList.toggle("offen",offen===i);
  var d=Q[i].querySelector("details");if(d&&offen===i)mehr=d.open;Q[i].hidden=offen!==i;Q[i].innerHTML=offen===i?auswahl(i):""});
 C.forEach(function(c){if(c.getAttribute("data-modus")==="e")c.hidden=!eigen;c.setAttribute("aria-pressed",c.getAttribute("data-modus")===modus)});
 if(fokus&&offen>=0){var f=Q[offen].querySelector('[data-id="'+fokus+'"]');if(f)f.focus({preventScroll:true})}}
function sag(t,w){ST.textContent=t;ST.classList.toggle("tp-ac",!!w)}
/* Änderungen am Regenplan bleiben beim Regenplan; nochmals antippen stellt ihn zurück. Die eigene Auswahl bleibt unberührt. */
function setze(m){if(m==="r"&&modus==="r")nass=null;modus=m;P=m==="r"?(nass?kopie(nass):regen()):kopie(m==="e"?eigen:V);sag(m==="e"?T.eigenda:(m==="r"?(nass?"":T.regenda):T.vorschlagda)+(eigen?" "+T.gemerkt:""));zeig()}
R.addEventListener("click",function(e){var b=e.target.closest("button");if(!b&&!e.target.closest("a")&&e.target.closest(".tpd"))b=e.target.closest(".tpd").querySelector(".tp-e");if(!b||!R.contains(b))return;var i,id=b.getAttribute("data-id");
 if(b.hasAttribute("data-modus")){setze(b.getAttribute("data-modus"));return}
 if(b.classList.contains("tp-e")){i=K.indexOf(b.closest(".tpd"));offen=offen===i?-1:i;mehr=false;zeig();if(offen>=0&&window.innerWidth<900)Q[i].scrollIntoView({block:"start",behavior:matchMedia("(prefers-reduced-motion:reduce)").matches?"auto":"smooth"});return}
 if(b.hasAttribute("data-zu")){i=offen;offen=-1;zeig();var x=K[i].querySelector(".tp-e");x.focus({preventScroll:true});K[i].scrollIntoView({block:"nearest"});return}
 if(b.hasAttribute("data-kopie")){kopiere();return}
 if(id){var w=wo(id);if(w>=0)P[w].splice(P[w].indexOf(id),1);if(w!==offen)P[offen].push(id);if(modus==="r")nass=kopie(P);else{modus=JSON.stringify(P)===JSON.stringify(V)?"v":"e";if(modus==="e")eigen=kopie(P)}
  sag(F(w===offen?T.weg:w>=0?T.verschoben:T.neu,{x:S[id].n,n:offen+1}));zeig(id)}});
function kopiere(){var t=F(T.titel,{})+"\n\n"+P.map(function(p,i){var x=teile(p,i),l=[name(i)];if(x.g.length)l.push("- "+T.ganz+": "+x.g.map(function(a){return S[a].n}).join(", "));x.r.forEach(function(r,k){if(r.length)l.push("- "+T.zeit[SL[k]]+": "+r.map(function(a){var z=zu(a,i);return S[a].n+(z?" ("+z+")":S[a].np?" ("+T.programm+")":"")}).join(", "))});return l.join("\n")}).join("\n\n")+"\n\n"+T.pruefen+"\n"+D.url;
 function alt(){var a=document.createElement("textarea");a.value=t;a.style.cssText="position:fixed;opacity:0";document.body.appendChild(a);a.select();var ok=false;try{ok=document.execCommand("copy")}catch(e){}a.remove();sag(ok?T.kopiert:T.kopiernicht)}
 if(navigator.clipboard&&navigator.clipboard.writeText)navigator.clipboard.writeText(t).then(function(){sag(T.kopiert)},alt);else alt()}
if(DI)DI.addEventListener("change",function(){var a=DI.value.split("-");datum=DI.value?new Date(+a[0],+a[1]-1,+a[2],12):null;
 if(modus==="r"&&!nass)P=regen();zeig();
 if(datum&&iso(tagDatum(D.d.length-1))>D.bis){sag(T.zuweit);return}
 var n=0;P.forEach(function(p,i){p.forEach(function(id){if(zu(id,i))n++})});sag(!datum?"":n?F(n===1?T.problem:T.probleme,{n:n}):T.passt+(P.some(function(p){return p.some(function(id){return S[id].np})})?" "+T.programmsatz:""),datum&&n)});
V=D.d.map(function(t){return t.v});P=kopie(V);R.classList.add("js");var su=document.querySelector("#plan .sub");if(su)su.textContent=T.sub;zeig();
})();
