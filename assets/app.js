/* RPP IZOLACJA (układ jak Strong-Instal): ruch i drobiazgi strony. Menu, chowany pasek, paralaksa, liczniki, taśma opinii,
   powiększenie i osadzenia po kliknięciu robi rdzeń (assets/rdzen.js) - tu ich nie dublujemy. */
(function(){
  'use strict';
  var d=document, html=d.documentElement;
  var reduce=matchMedia('(prefers-reduced-motion: reduce)').matches;
  function all(s,r){return Array.prototype.slice.call((r||d).querySelectorAll(s))}

  /* hero na Start: przenikanie kadrów + kropki (WDS) */
  var sl=all('.hero-slajd'), kr=all('.kropki button'), cur=0, timer;
  if(sl.length){
    var idz=function(n){sl[cur].classList.remove('on');kr[cur].removeAttribute('aria-current');cur=n;sl[cur].classList.add('on');kr[cur].setAttribute('aria-current','true')};
    var start=function(){clearInterval(timer);if(!reduce)timer=setInterval(function(){idz((cur+1)%sl.length)},6000)};
    kr.forEach(function(b,i){b.addEventListener('click',function(){idz(i);start()})});
    start();
  }

  /* realizacje: filtr folderów */
  var filtry=all('.filtry button');
  var filtruj=function(b){
    var f=b.getAttribute('data-filtr');
    filtry.forEach(function(x){x.setAttribute('aria-pressed',x===b?'true':'false')});
    all('.folder').forEach(function(k){k.hidden=!(f==='wszystkie'||(' '+k.getAttribute('data-rodzaj')+' ').indexOf(' '+f+' ')>-1)});
  };
  filtry.forEach(function(b){b.addEventListener('click',function(){
    filtruj(b);
    /* adres z kategorią da się wysłać dalej; bez przewijania i bez wpisu w historii */
    try{history.replaceState(null,'',b.getAttribute('data-filtr')==='wszystkie'?location.pathname:'#'+b.getAttribute('data-filtr'))}catch(e){}
  })});
  /* wejście z podmenu „Realizacje” (realizacje.html#kotly|#pompy|#gaz, K. 13.10): włącz filtr i pokaż wyniki */
  var zKotwicy=function(){
    if(!filtry.length)return;
    var h=location.hash.slice(1), b=filtry.filter(function(x){return x.getAttribute('data-filtr')===h})[0];
    if(!b)return;
    filtruj(b);
    var pas=d.querySelector('.filtry'); if(pas)pas.scrollIntoView({behavior:reduce?'auto':'smooth',block:'start'});
  };
  zKotwicy(); window.addEventListener('hashchange',zKotwicy);

  /* formularz kontaktowy → gotowa wiadomość e-mail do RPP IZOLACJA (zdjęcia klient dołącza w poczcie) */
  var fm=d.querySelector('form[data-mail]');
  if(fm){fm.addEventListener('submit',function(e){
    e.preventDefault();
    var v=function(n){var el=fm.elements[n];return el?el.value.trim():''};
    var t=['Dzień dobry,',''];
    if(v('temat'))t.push('Temat: '+v('temat'));
    if(v('miejscowosc'))t.push('Miejscowość / zakład: '+v('miejscowosc'));
    if(v('text'))t.push('',v('text'));
    if(v('imie'))t.push('','Pozdrawiam, '+v('imie'));
    location.href='mailto:rppizolacja@gmail.com?subject='+encodeURIComponent('Zapytanie: '+(v('temat')||'izolacja'))+'&body='+encodeURIComponent(t.join('\n'));
  })}

  if(reduce||!('IntersectionObserver' in window)){html.classList.add('no-mt');return}

  /* KURTYNA (tylko Start): raz na wizytę, ?intro odtwarza */
  function kurtyna(gotowe){
    var znak=d.querySelector('.kurtyna .znak');
    if(!znak){gotowe();return}
    var byla=false;try{byla=sessionStorage.getItem('rpp-intro')==='1'}catch(e){}
    if(byla&&!/[?&]intro/.test(location.search)){gotowe();return}
    try{sessionStorage.setItem('rpp-intro','1')}catch(e){}
    html.classList.add('intro-on');
    var cel=d.querySelector('.top .brand img');
    requestAnimationFrame(function(){requestAnimationFrame(function(){html.classList.add('intro-gra')})});
    setTimeout(function(){
      var a=znak.getBoundingClientRect(), b=cel.getBoundingClientRect();
      znak.style.setProperty('--dx',(b.left+b.width/2-(a.left+a.width/2))+'px');
      znak.style.setProperty('--dy',(b.top+b.height/2-(a.top+a.height/2))+'px');
      znak.style.setProperty('--sk',(b.width/a.width).toFixed(4));
      html.classList.add('intro-out');
      gotowe();
      setTimeout(function(){html.classList.add('intro-done');html.classList.remove('intro-on','intro-gra','intro-out')},760);
    },1050);
  }

  /* nagłówki: realne linie zza maski */
  function linie(el){
    if(!el||el.dataset.mt)return;
    var txt=el.textContent.replace(/[ \t\r\n]+/g,' ').trim(), w=txt.split(' ');
    el.setAttribute('aria-label',txt);
    el.textContent='';
    w.forEach(function(s,i){var x=d.createElement('i');x.className='mt-w';x.style.display='inline-block';x.style.fontStyle='inherit';x.textContent=s;el.appendChild(x);if(i<w.length-1)el.appendChild(d.createTextNode(' '))});
    var rows=[],last=null;
    all('.mt-w',el).forEach(function(x){var t=x.offsetTop;if(last===null||Math.abs(t-last)>4){rows.push([]);last=t}rows[rows.length-1].push(x.textContent)});
    el.textContent='';
    rows.forEach(function(r,i){var l=d.createElement('span');l.className='mt-line';l.setAttribute('aria-hidden','true');var x=d.createElement('i');x.textContent=r.join(' ').replace(/(\w)-(\w)/g,'$1\u2011$2');x.style.setProperty('--mt-d',(i*.09).toFixed(2)+'s');l.appendChild(x);el.appendChild(l)});
    el.classList.add('mt-lines');el.dataset.mt='1';
  }

  /* kierunek kurtyny zdjęcia wynika z układu */
  function kierunek(h){
    var r=h.getBoundingClientRect();if(r.height/r.width>1.45)return 'up';
    var p=h.parentElement.getBoundingClientRect();
    if(h.closest('.dl-siatka,.zasieg-siatka,.usluga'))return (r.left+r.width/2)>=(p.left+p.width/2)?'right':'left';
    return 'up';
  }

  function init(){
    try{
      var h1=d.querySelector('.hero h1,.naglowek h1');linie(h1);
      all('.glowa').forEach(linie);
      all('.mt-ph').forEach(function(h){h.setAttribute('data-dir',kierunek(h))});
      /* kolejne bloki w jednym rodzicu wchodzą po sobie */
      all('.wj,[data-wej]').forEach(function(el){var bracia=all(':scope > .wj,:scope > [data-wej]',el.parentElement);var i=bracia.indexOf(el);if(bracia.length>1)el.style.setProperty('--i',Math.min(i,7))});
      html.classList.add('mt-on');
      var io=new IntersectionObserver(function(es){es.forEach(function(e){if(!e.isIntersecting)return;var t=e.target;
        t.classList.add('in','mt-in');
        var k=t.nextElementSibling;if(k&&k.classList.contains('kreska'))k.classList.add('in');
        io.unobserve(t)})},{threshold:.15,rootMargin:(window.matchMedia&&matchMedia('(max-width:820px)').matches)?'0px 0px 12% 0px':'0px 0px -6% 0px'});
      all('.wj,.mt-ph,.glowa,[data-wej]').forEach(function(el){if(!el.closest('.hero,.naglowek'))io.observe(el)});
      all('.kreska').forEach(function(k){io.observe(k)});
      /* nagłówek strony: tytuł i reszta od razu */
      requestAnimationFrame(function(){if(h1)h1.classList.add('mt-in');all('.hero .wj,.naglowek .wj').forEach(function(x){x.classList.add('in')})});
      /* bezpiecznik: nic nie zostaje niewidoczne */
      var odslon=function(){all('.wj,.mt-ph,.glowa,.kreska,[data-wej]').forEach(function(el){var r=el.getBoundingClientRect();if(r.top<innerHeight&&r.bottom>0)el.classList.add('in','mt-in')})};
      setTimeout(odslon,2500);
      d.addEventListener('visibilitychange',odslon);
    }catch(e){html.classList.remove('mt-on');html.classList.add('no-mt')}
  }

  var fonty=(d.fonts&&d.fonts.ready)?d.fonts.ready:Promise.resolve();
  kurtyna(function(){fonty.then(init)});
})();

/* Opinie na telefonie (K. 13.10): co 6 s przeskok do następnej karty, dotyk wstrzymuje na 12 s,
   poza ekranem stoi. Kopie z taśmy rdzenia (aria-hidden) są na telefonie schowane w CSS. */
(function(){
  var tasma=document.querySelector('.opinie-tasma');
  if(!tasma||!window.matchMedia||matchMedia('(prefers-reduced-motion: reduce)').matches)return;
  var tel=matchMedia('(max-width:820px)'),stoj=0,widac=false;
  ['pointerdown','touchstart','wheel'].forEach(function(n){tasma.addEventListener(n,function(){stoj=Date.now()+12000},{passive:true})});
  if('IntersectionObserver' in window)new IntersectionObserver(function(w){widac=w[0].isIntersecting},{threshold:.5}).observe(tasma);
  setInterval(function(){
    if(!tel.matches||!widac||Date.now()<stoj||document.hidden)return;
    var k=[].slice.call(tasma.querySelectorAll('.opinia:not([aria-hidden="true"])'));
    if(k.length<2)return;
    var r=tasma.getBoundingClientRect(),sr=r.left+r.width/2,i=0,naj=1e9;
    k.forEach(function(el,j){var b=el.getBoundingClientRect(),o=Math.abs(b.left+b.width/2-sr);if(o<naj){naj=o;i=j}});
    var b=k[(i+1)%k.length].getBoundingClientRect();
    tasma.scrollBy({left:b.left+b.width/2-sr,behavior:'smooth'});
  },6000);
})();

// LICZNIK WAŻNOŚCI DEMA (K. 09.08: pełne odliczanie dni/godzin/minut/sekund).
// Element wstrzykuje multipage TYLKO w dema. Nie wita klienta przy wejściu - wjeżdża
// po zejściu z pierwszego ekranu i chowa się po powrocie na górę.
(function () {
  var el = document.querySelector('.demo-wazne');
  if (!el || !el.getAttribute('data-do')) return;
  var koniec = new Date(el.getAttribute('data-do') + 'T23:59:59');
  if (isNaN(koniec)) return;
  var txt = el.querySelector('.dw-txt') || el;
  var dwa = function (n) { return (n < 10 ? '0' : '') + n; };

  var cykl = parseInt(el.getAttribute('data-cykl') || '0', 10);   // dni; 0 = brak wznowienia
  function tyka() {
    var teraz = new Date(), ms = koniec - teraz;
    // po wygaśnięciu licznik rusza od nowa (K. 10.08) - dema i tak zostają, a odliczanie
    // ma dawać klientowi realne poczucie, że sprawa ma termin.
    while (ms <= 0 && cykl > 0) {
      koniec = new Date(koniec.getTime() + cykl * 86400000);
      ms = koniec - teraz;
    }
    if (ms <= 0) { txt.innerHTML = 'Wersja pokazowa wygasła'; el.classList.add('is-koniec'); return false; }
    var s = Math.floor(ms / 1000), d = Math.floor(s / 86400);
    var g = Math.floor((s % 86400) / 3600), m = Math.floor((s % 3600) / 60), sek = s % 60;
    var zegar = dwa(g) + ':' + dwa(m) + ':' + dwa(sek);
    txt.innerHTML = d > 0
      ? 'Wersja pokazowa · <b>' + d + ' dni</b> <span class="dw-zeg">' + zegar + '</span>'
      : 'Wersja pokazowa · <b class="dw-pilne">' + zegar + '</b>';
    el.classList.toggle('is-pilne', d === 0);
    return true;
  }
  if (tyka() !== false) setInterval(tyka, 1000);
  el.hidden = false;

  var tick = false;
  function stan() {
    el.classList.toggle('is-on', (window.scrollY || 0) > window.innerHeight * 0.55);
    tick = false;
  }
  window.addEventListener('scroll', function () {
    if (tick) return; tick = true; requestAnimationFrame(stan);
  }, { passive: true });
  stan();
})();

// LICZNIK OTWARĆ DEMA (beacon do demo_views)
(function(){try{if(String(location.protocol).indexOf('http')!==0)return;try{if(/[?&#]team=1/.test(location.search+location.hash)){localStorage.setItem('nb_team','1');}}catch(e){}try{if(localStorage.getItem('nb_team')==='1')return;}catch(e){}if(/crm-newbeginning|crm\.impulseo\.pl/.test(document.referrer||''))return;try{if(navigator.webdriver)return;}catch(e){}try{if(/^https?:\/\/(kris20032|impulseo-pl)\.github\.io\/?$/i.test(document.referrer||''))return;}catch(e){}if(sessionStorage.getItem('_dv'))return;sessionStorage.setItem('_dv','1');var seg=(location.pathname.split('/').filter(Boolean)[0])||'';var base=location.origin+(seg?('/'+seg):'');var ua='';try{ua=(navigator.userAgent||'').slice(0,300);}catch(e){}var EP='https://zngfubfinbojfgaxdrbf.supabase.co/functions/v1/demo-view';try{fetch(EP,{method:'POST',keepalive:true,headers:{'Content-Type':'text/plain'},body:JSON.stringify({demo_url:base,page:location.pathname,referrer:(document.referrer||null),user_agent:(ua||null)})}).catch(function(){});}catch(e){}}catch(e){}})();
