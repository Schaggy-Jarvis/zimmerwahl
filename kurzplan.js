/* Kurzplan im Planer: baut den Plan im Browser, gleiche Bedienung wie «Dein Wochenende». Die Datei enthält alle Städte, die Wahl der Stadt wird beim Laden nicht übertragen. */
(function(){
var W=["so","mo","di","mi","do","fr","sa"];
function F(s,a){return s.replace(/\{(\w+)\}/g,function(m,k){return k in a?a[k]:m})}
/* Tage auf die Reisedaten zuschneiden, geschlossene Ziele ersetzen */
function plane(c,o,t,q){var X=o.X,S={},hin=[];
function dat(i){var d=new Date(o.d.getTime());d.setDate(d.getDate()+i);return d}
/* z.a: offen, aber nur einen Teil des Tages, das Ziel bleibt im Plan (3 = nur vormittags, nicht am Anreisetag). 0 = offen oder unbekannt, 1 = Ruhetag, sonst Text für dieses Datum */
function zu(id,i){var s=S[id],r=s.ruhetag,d=dat(i),k=X.iso(d),a=0;(s.zu||[]).forEach(function(z){if(k>=z.von&&k<=z.bis)a=z.a&&(i||z.a!==3)?0:z.text});return a||(r&&r.tage.indexOf(W[d.getDay()])>=0&&!(r.bis&&k>r.bis)&&(r.offen||[]).indexOf(k)<0?1:0)}
c.s.forEach(function(s){S[s.id]=s});
var nd=Math.min(3,o.N+1),tage=c.d.slice(0,nd).map(function(x){return{v:x.v.slice(),o:x.o.slice(),t:x.t,b:x.b,bi:x.bi}}),da={};
tage.forEach(function(x){x.v.forEach(function(id){da[id]=1})});
/* geschlossenes Ziel durch eine offene Idee ersetzen, zuerst vom selben Tag */
tage.forEach(function(x,i){x.v.slice().forEach(function(id){var z=zu(id,i),d=dat(i);if(!z)return;
 var n=x.o.concat(c.s.map(function(y){return y.id})).filter(function(y){return!da[y]&&!zu(y,i)&&!S[y].np&&S[y].dauer!=="ganz"})[0],m=function(s){hin.push(F(s,{x:S[id].n,tag:t.tage[W[d.getDay()]],text:z,datum:F(t.datum,{t:d.getDate()===1&&t.erster||d.getDate(),m:d.getMonth()+1,mn:t.monate[d.getMonth()]}),y:n?S[n].n:""}).replace(" il domenica"," la domenica"))};
 /* einziges Ziel des Tages zu und keine freie Idee: ein offenes Ziel von einem anderen Tag holen */
 if(!n&&x.v.length<2)tage.some(function(y,j){if(j===i||y.v.length<2)return false;return y.v.some(function(a,p){if(zu(a,i)||S[a].dauer==="ganz"||!y.v.some(function(b){return b!==a&&!zu(b,j)}))return false;y.v.splice(p,1);y.o.push(a);y.t=y.v.map(function(b){return S[b].n}).join(" · ");delete da[a];n=a;return true})});
 if(!n){if(x.v.length>1){x.v.splice(x.v.indexOf(id),1);x.o.push(id);delete da[id];x.neu=1;m(z===1?q.weg:q.weg_datum)}return}
 x.v[x.v.indexOf(id)]=n;if(x.o.indexOf(n)>=0)x.o[x.o.indexOf(n)]=id;else x.o.push(id);da[n]=1;delete da[id];x.neu=1;
 m(z===1?q.ersatz:q.ersatz_datum)});
 if(x.neu)x.t=x.v.map(function(id){return S[id].n}).join(" · ")});
/* Foto weg, wenn das gezeigte Ziel an diesem Tag ersetzt ist */
tage.forEach(function(x){if(x.bi&&x.v.indexOf(x.bi)<0)x.b=""});
return{tage:tage,hin:hin,nd:nd}}
function start(C,o){var s=document.createElement("script");s.src=C.js;s.onload=function(){var i=document.querySelector("#tp input[type=date]");i.value=o.X.iso(o.d);i.dispatchEvent(new Event("change"))};document.getElementById("plan").appendChild(s)}
function daten(J){var j=document.createElement("script");j.type="application/json";j.id="tpdat";j.textContent=JSON.stringify(J);document.getElementById("plan").appendChild(j)}
function hinweise(l,E){return l.map(function(x){return'<p class="pl-note kp-e"><b>'+E(x)+"</b></p>"}).join("")}
function kasten(C,E,t,q,p,extra){return'<div id="tp"><div class="tp-c"><button type="button" data-modus="v" aria-pressed="true">'+E(C.c_vorschlag)+'</button><button type="button" data-modus="r" aria-pressed="false">'+E(C.c_regen)+'</button><button type="button" data-modus="e" aria-pressed="false" hidden>'+E(C.c_eigen)+'</button><input type="date" hidden></div><p class="tp-s" role="status"></p><div class="tp-d kp'+p.nd+'">'+
p.tage.map(function(x,i){return'<article class="tpd">'+(x.b||"")+'<div class="tp-i"><h3>'+E(F(t.tag,{n:i+1}))+"<small>"+E(x.t)+'</small></h3><div class="tp-v"></div><button type="button" class="tp-e" aria-expanded="false">'+E(t.anpassen)+'</button></div></article><div class="tp-p" hidden></div>'}).join("")+
'</div><div class="tp-y"><button type="button" data-kopie="1">'+E(C.kopieren)+"</button>"+(extra||"")+'</div><p class="tp-u">'+E(q.fuss)+"</p></div>"}
window.zwKurzplan=function(C,o){
var c=C.staedte[o.slug],E=o.esc,t=C.t,q=C.k,p=plane(c,o,t,q),tage=p.tage,X=o.X;
var J={t:t,s:c.s,d:tage.map(function(x){return{v:x.v,o:x.o}}),f:c.f,bis:"2027-12-31",url:c.url};J.t.titel=F(q.titel,{o:c.n});J.t.passt=q.passt;
var A=X.anr(o.slug,c.n,1),T=A.t,P=c.partner,Z=function(p){return P[p]||{}};
function paar(p){var z=Z(p),r={};if(z.gyg)r.gyg=[z.gyg,T.eg];if(z.via)r.via=[z.via,T.ev];return r}
function satz(r){return r.gyg&&r.via?T.rank:T.one}
var K='<article class="rk bk"><h3>'+E(q.unterkunft)+"</h3><p>"+o.unterkunft+'</p><p class="rn">'+T.one+" "+E(q.daten)+"</p></article>",e=paar("erlebnisse"),f=paar("kulinarik");
if(e.gyg||e.via)K+=A.kt("",T.ehs,A.r(e,"erlebnis"),satz(e));
if(f.gyg||f.via)K+=A.kt("",E(q.essen),A.r(f,"kulinarik"),satz(f));
if(c.flug)K+=A.kt(" bk",T.fh.replace("{n}",E(c.n)),A.b(A.bu("flights","","flug"),T.fb,"bk-flug"),T.one,T.ang);
if(Z("flughafentransfer").gyg)K+=A.kt("",T.th,A.r({gyg:[Z("flughafentransfer").gyg,T.tg]},"taxi"),T.one);
var h='<div class="pl-card">'+o.kopf+'<p class="pl-note" style="margin:.8rem 0 0"><b>'+E(c.seite?C.hinweis_s:C.hinweis)+"</b></p>"+(c.seite?'<p style="margin:.6rem 0 0"><a class="inl" href="'+E(c.seite)+'">'+E(F(C.seite_l,{n:c.n}))+" ›</a></p>":"")+(C.hw?'<p style="margin:.8rem 0 0" id="kp-hw">'+E(F(c.hw?C.hw.wert:C.hw.kein,{w:c.hw,n:c.n}))+(c.hw?' <a class="inl" href="/hotel-index/" hreflang="de">'+E(C.hw.mehr)+"</a>":"")+"</p>":"")+(o.fest||"")+"</div>";
h+='<div id="plan"><div class="kicker" style="color:var(--terra)">'+E(q.kicker)+'</div><h2 class="sec-h">'+E(J.t.titel)+'</h2><p class="sub">'+E(t.sub)+'</p><p class="pl-note">'+E(C.kurz)+"</p>"+hinweise(p.hin,E)+kasten(C,E,t,q,p)+"</div>";
if(c.viertel.length)h+='<div class="pl-card"><h3>'+E(q.viertel)+"</h3><ul>"+c.viertel.map(function(v){return"<li><b>"+E(v.n)+":</b> "+E(v.x)+"</li>"}).join("")+'</ul><p class="pl-note">'+c.vq+"</p></div>";
h+='<div class="pl-card"><h3>'+E(q.anreise)+"</h3><p>"+E(c.an)+"</p>"+(c.anq?'<p class="pl-note">'+c.anq+"</p>":"")+"</div>";
h+='<div class="pl-card" id="kp-w"><p style="margin:0 0 .8rem"><b>'+E(e.gyg||e.via||f.gyg||f.via||Z("flughafentransfer").gyg?q.partner:q.partner0)+'</b> <span class="wb">'+T.wb+'</span></p><div class="rg r4">'+K+'</div><p class="rlaw">'+T.law+"</p></div>";
h+='<p class="pl-note">'+o.disc+"</p>";
o.out.innerHTML=h;
daten(J);start(C,o)};
/* Eigene Städte: gleicher Plan wie auf der Stadtseite, auf die Reisedaten zugeschnitten */
window.zwStadtplan=function(C,o){
var c=C.staedte[o.slug],E=o.esc,t=C.t,q=C.k,p=plane(c,o,t,q),J={t:t,s:c.s,d:p.tage.map(function(x){return{v:x.v,o:x.o}}),f:c.f,bis:C.bis,url:c.url};
o.ziel.innerHTML='<div id="plan"><h2 class="sec-h">'+E(c.titel)+'</h2><p class="sub">'+E(t.sub)+"</p>"+hinweise(p.hin,E)+kasten(C,E,t,q,p,'<a href="'+E(c.pfad)+'#restaurants">'+E(C.rest)+"</a>")+"</div>";
J.t.titel=c.titel;daten(J);start(C,o)};
})();
