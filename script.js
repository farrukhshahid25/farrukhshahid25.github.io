// Farrukh Shahid - Portfolio scripts
// Small vanilla JS effects: scroll progress bar,
// typing roles in the hero, reveal on scroll and
// the skills marquee. Everything respects the
// reduced motion setting.

(function(){
  var reduceMotion = window.matchMedia('(prefers-reduced-motion: reduce)').matches;
  var bar = document.getElementById('progress');
  var header = document.querySelector('header.site');
  function onScroll(){
    var h=document.documentElement;
    var max=h.scrollHeight-h.clientHeight;
    var pct=max>0?(h.scrollTop/max)*100:0;
    if(bar) bar.style.width=pct+'%';
    if(header) header.classList.toggle('scrolled',h.scrollTop>8);
  }
  window.addEventListener('scroll',onScroll,{passive:true});
  onScroll();

  var links=document.querySelectorAll('.nav a.link[href^="#"]');
  var map={};
  links.forEach(function(a){map[a.getAttribute('href').slice(1)]=a;});
  var navObs=new IntersectionObserver(function(entries){
    entries.forEach(function(e){
      if(e.isIntersecting && map[e.target.id]){
        links.forEach(function(a){a.classList.remove('active');});
        map[e.target.id].classList.add('active');
      }
    });
  },{rootMargin:'-40% 0px -55% 0px'});
  ['about','experience','projects','skills','contact'].forEach(function(id){
    var el=document.getElementById(id);
    if(el) navObs.observe(el);
  });

  if(reduceMotion) return;

  var typedEl=document.getElementById('typedRole');
  if(typedEl){
    var roles=['software developer','backend developer','java developer','node.js developer'];
    var ri=0,ci=roles[0].length,mode='hold';
    function typeTick(){
      var word=roles[ri];
      if(mode==='hold'){mode='erase';setTimeout(typeTick,2100);return;}
      if(mode==='erase'){
        ci--;
        typedEl.textContent=word.slice(0,Math.max(ci,0));
        if(ci<=0){mode='type';ri=(ri+1)%roles.length;setTimeout(typeTick,400);}
        else setTimeout(typeTick,32);
        return;
      }
      var next=roles[ri];
      ci++;
      typedEl.textContent=next.slice(0,ci);
      if(ci>=next.length){mode='hold';setTimeout(typeTick,80);}
      else setTimeout(typeTick,68);
    }
    setTimeout(typeTick,1400);
  }

  document.documentElement.classList.add('anim');
  document.querySelectorAll('.sec-head,.sec-sub,.contact-big,.contact-intro').forEach(function(el){el.classList.add('reveal');});
  document.querySelectorAll('.contact-row').forEach(function(el,i){
    el.classList.add('reveal');el.style.setProperty('--d',(i*80)+'ms');
  });
  document.querySelectorAll('.chips').forEach(function(group){
    group.querySelectorAll('.chip').forEach(function(chip,i){
      chip.classList.add('reveal');
      chip.style.setProperty('--d',Math.min(i*45,400)+'ms');
    });
  });
  document.querySelectorAll('.skill-list li').forEach(function(li,i){
    li.classList.add('reveal');
    li.style.setProperty('--d',Math.min(i*40,320)+'ms');
  });

  var revealObs=new IntersectionObserver(function(entries){
    entries.forEach(function(e){
      if(e.isIntersecting){e.target.classList.add('in');revealObs.unobserve(e.target);}
    });
  },{threshold:0.12,rootMargin:'0px 0px -40px 0px'});
  document.querySelectorAll('.reveal').forEach(function(el){revealObs.observe(el);});

  var counted=false;
  var targetsEl=document.getElementById('targets');
  if(targetsEl){
    var countObs=new IntersectionObserver(function(entries){
      entries.forEach(function(e){
        if(!e.isIntersecting||counted) return;
        counted=true;
        targetsEl.querySelectorAll('.count').forEach(function(span){
          var end=parseInt(span.getAttribute('data-count'),10)||0;
          var start=null;
          function step(ts){
            if(!start) start=ts;
            var p=Math.min((ts-start)/1100,1);
            var eased=1-Math.pow(1-p,3);
            span.textContent=Math.round(eased*end);
            if(p<1) requestAnimationFrame(step);
          }
          requestAnimationFrame(step);
        });
        countObs.disconnect();
      });
    },{threshold:0.4});
    countObs.observe(targetsEl);
  }
})();
