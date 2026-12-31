{
const $=id=>document.getElementById(id), still=matchMedia('(prefers-reduced-motion:reduce)').matches;
const clamp=(v,a=0,b=1)=>Math.min(b,Math.max(a,v)), mix=(a,b,t)=>a+(b-a)*t;
const seen=new Map(), vis=new IntersectionObserver(es=>es.forEach(e=>seen.set(e.target,e.isIntersecting)));
const fit=c=>{const r=Math.min(devicePixelRatio||1,2),w=c.clientWidth,h=c.clientHeight;if(c.width!==Math.round(w*r)||c.height!==Math.round(h*r)){c.width=Math.round(w*r);c.height=Math.round(h*r)}const x=c.getContext('2d');x.setTransform(r,0,0,r,0,0);x.clearRect(0,0,w,h);return[x,w,h]};

/* Apparition au défilement : seuls les blocs encore sous l'écran sont masqués */
if(!still){
  const io=new IntersectionObserver(es=>{let i=0;for(const e of es)if(e.isIntersecting){e.target.style.transitionDelay=i++*70+'ms';e.target.classList.remove('wait');io.unobserve(e.target);if(e.target.classList.contains('score'))count()}},{rootMargin:'0px 0px 40px 0px'});
  for(const el of document.querySelectorAll('.up'))if(el.getBoundingClientRect().top>innerHeight){el.classList.add('wait');io.observe(el)}
  addEventListener('beforeprint',()=>document.querySelectorAll('.wait').forEach(e=>e.classList.remove('wait')));
}
function count(){const t0=performance.now(),f=t=>{const k=clamp((t-t0)/1300);$('num').textContent=Math.round(70*(1-(1-k)**4));if(k<1)requestAnimationFrame(f)};requestAnimationFrame(f)}

/* Surface d'erreur et descente de gradient */
const sf=$('surface'), RG=17, SP=60, R=1.25;
const F=(x,z)=>.42*(x*x+z*z)+.2*Math.sin(3.1*x+.5)*Math.cos(2.7*z-.3)+.07*Math.cos(5*x-2*z);
const G=(x,z)=>{const e=.002;return[(F(x+e,z)-F(x-e,z))/(2*e),(F(x,z+e)-F(x,z-e))/(2*e)]};
let yaw=.6,tYaw=.6,pitch=.62,tPitch=.62,balls=[],nextBall=0;
const drop=(x,z)=>{balls.push({x,z,vx:0,vz:0,tr:[],age:0,done:0});if(balls.length>5)balls.shift()};
const proj=(w,h)=>{const wide=innerWidth>860,s=wide?Math.min(w*.17,h*.31):Math.min(w*.32,h*.32),ox=wide?w*.745:w*.5,oy=wide?h*.63:h*.66,cy=Math.cos(yaw),sy=Math.sin(yaw),cp=Math.cos(pitch),sp=Math.sin(pitch);
  return(x,z,y=F(x,z))=>{const a=x*cy-z*sy,b=x*sy+z*cy,Y=(y-.35)*1.05,d=3.6/(3.6+b*cp-Y*sp);return[ox+a*s*d,oy+(b*sp-Y*cp)*s*d,d]}};
const pal=['#7f92ff','#93a0ff','#ada9fb','#c9b2f0','#e4bbe2','#ffc4d3'];
function surface(t){
  const [c,w,h]=fit(sf);if(!w)return;
  yaw=mix(yaw,tYaw+(still?0:Math.sin(t/5200)*.22),.05);pitch=mix(pitch,tPitch,.05);
  const P=proj(w,h),g=[];
  for(let i=0;i<=RG;i++){g[i]=[];const q=.03+(R-.03)*i/RG;for(let j=0;j<=SP;j++){const an=j/SP*Math.PI*2,x=Math.cos(an)*q,z=Math.sin(an)*q,y=F(x,z);g[i][j]=[...P(x,z,y),y]}}
  const paths=pal.map(()=>new Path2D());
  const seg=(a,b)=>{const p=paths[Math.floor(clamp(((a[3]+b[3])/2+.2)/1.05,0,.999)*6)];p.moveTo(a[0],a[1]);p.lineTo(b[0],b[1])};
  for(let i=0;i<=RG;i++)for(let j=0;j<SP;j++){if(i<RG&&(i>4||j%2===0))seg(g[i][j],g[i+1][j]);seg(g[i][j],g[i][j+1])}
  c.lineWidth=1.15;paths.forEach((p,i)=>{c.strokeStyle=pal[i];c.globalAlpha=.5+i*.07;c.stroke(p)});
  c.lineCap=c.lineJoin='round';
  for(const b of balls){
    if(!b.done)for(let k=0;k<2;k++){const[gx,gz]=G(b.x,b.z);b.vx=b.vx*.94-gx*.00115;b.vz=b.vz*.94-gz*.00115;b.x+=b.vx;b.z+=b.vz;if(++b.age%3===0)b.tr.push([b.x,b.z]);if(b.age>60&&Math.hypot(b.vx,b.vz)<.00022){b.done=t;nextBall=t+2600}}
    const a=b.done?clamp(1-(t-b.done-2400)/1200):1;if(a<=0&&!still)continue;
    c.globalAlpha=still?1:a;c.strokeStyle='#e6ff55';c.lineWidth=3.5;c.beginPath();b.tr.forEach((p,i)=>{const q=P(p[0],p[1]);i?c.lineTo(q[0],q[1]):c.moveTo(q[0],q[1])});c.stroke();
    const q=P(b.x,b.z),r=9*q[2];
    if(b.done&&!still){const k=clamp((t-b.done)/900);c.globalAlpha=a*(1-k);c.lineWidth=3;c.beginPath();c.ellipse(q[0],q[1],r+k*46,(r+k*46)*.6,0,0,7);c.stroke()}
    c.globalAlpha=still?1:a;c.fillStyle='#e6ff55';c.beginPath();c.arc(q[0],q[1]-r*.8,r,0,7);c.fill();c.fillStyle='#fff';c.beginPath();c.arc(q[0]-r*.3,q[1]-r*1.1,r*.3,0,7);c.fill();
  }
  balls=balls.filter(b=>still||!b.done||t-b.done<3700);c.globalAlpha=1;
  if(!still&&!balls.length&&t>nextBall){const a=Math.random()*6.28;drop(Math.cos(a)*1.12,Math.sin(a)*1.12)}
}
sf.addEventListener('click',e=>{const b=sf.getBoundingClientRect(),mx=e.clientX-b.left,my=e.clientY-b.top,P=proj(b.width,b.height);let m=1e9,o;
  for(let i=0;i<=40;i++)for(let j=0;j<=40;j++){const x=(i/20-1)*R,z=(j/20-1)*R;if(x*x+z*z>R*R)continue;const q=P(x,z),d=(q[0]-mx)**2+(q[1]-my)**2;if(d<m){m=d;o=[x,z]}}
  if(m<3600){drop(...o);if(still)settle()}});
document.querySelector('.hero').addEventListener('pointermove',e=>{if(e.pointerType==='touch')return;tYaw=.6+(e.clientX/innerWidth-.5)*.9;tPitch=.62+(e.clientY/innerHeight-.5)*.3});
const settle=()=>{for(let i=0;i<900;i++)surface(1)};
drop(-.85,.8);

/* Visage, émotions et musique */
const E={joie:{o:176,i:176,a:14,e:13,w:58,c:288,u:300,l:360,t:1,m:1},tristesse:{o:188,i:164,a:3,e:11,w:38,c:324,u:294,l:294,t:0,m:1},surprise:{o:156,i:156,a:18,e:18,w:22,c:312,u:274,l:352,t:0,m:1},neutre:{o:180,i:180,a:7,e:12,w:40,c:310,u:310,l:310,t:0,m:0},colère:{o:166,i:192,a:0,e:10,w:44,c:322,u:300,l:324,t:1,m:0},dégoût:{o:176,i:188,a:4,e:7,w:40,c:316,u:292,l:300,t:0,m:0},peur:{o:174,i:158,a:3,e:18,w:44,c:320,u:300,l:334,t:1,m:0}};
const names=Object.keys(E);let emo='joie',cur={...E.joie},look=[0,0],tLook=[0,0],auto=0,run=0,touched=false,blink=0;
$('emos').innerHTML=names.map(n=>`<button type="button" id="emo-${names.indexOf(n)}" data-e="${n}">${n}</button>`).join('');
$('dots').innerHTML='<circle r="6"/>'.repeat(6);
const steps=[...$('steps').children], setStep=n=>steps.forEach((s,i)=>{s.classList.toggle('on',i<=n);s.classList.toggle('now',i===n)});
const hit=el=>{el.classList.remove('hit');void el.getBoundingClientRect();el.classList.add('hit')};
let timers=[];
function choose(n){
  emo=n;run=performance.now();
  for(const b of $('emos').children)b.setAttribute('aria-pressed',b.dataset.e===n);
  const show=()=>{$('tagt').textContent=n;hit($('tag'))},tune=()=>{$('mood').textContent=E[n].m?'Musique entraînante':'Musique calme';playing=E[n].m};
  timers.forEach(clearTimeout);
  if(still){cur={...E[n]};face(0);show();tune();setStep(3);return}
  setStep(0);timers=[setTimeout(()=>{setStep(1);hit($('frame'))},280),setTimeout(()=>{setStep(2);show()},640),setTimeout(()=>{setStep(3);tune()},1050)];
}
$('emos').addEventListener('click',e=>{const b=e.target.closest('button');if(b){touched=true;choose(b.dataset.e)}});
addEventListener('pointermove',e=>{if(!seen.get($('face')))return;const r=$('face').getBoundingClientRect();tLook=[clamp((e.clientX-r.left-r.width/2)/r.width*2,-1,1),clamp((e.clientY-r.top-r.height*.45)/r.height*2,-1,1)]});
function face(t){
  const g=E[emo];for(const k in cur)cur[k]=still?g[k]:mix(cur[k],g[k],.13);
  look=look.map((v,i)=>mix(v,tLook[i],.1));const s=cur,[lx,ly]=look,x=300;
  const brow=(o,i,d)=>`M${x+d*82} ${o}Q${x+d*58} ${(o+i)/2-s.a} ${x+d*34} ${i}`;
  $('bl').setAttribute('d',brow(s.o,s.i,-1));$('br').setAttribute('d',brow(s.o,s.i,1));
  if(t>blink+3600)blink=t+Math.random()*1500;const b=Math.abs(t-blink)<90&&!still?.12:1;
  [['el',243],['er',358]].forEach(([id,cx])=>{const n=$(id);n.setAttribute('cx',cx+lx*5);n.setAttribute('cy',208+ly*4);n.setAttribute('ry',s.e*b)});
  const k=s.w*.75,d=`M${x-s.w} ${s.c}C${x-k} ${s.u} ${x+k} ${s.u} ${x+s.w} ${s.c}C${x+k} ${s.l} ${x-k} ${s.l} ${x-s.w} ${s.c}Z`,top=s.c+.75*(s.u-s.c),low=s.c+.75*(s.l-s.c);
  $('mouth').setAttribute('d',d);$('mclip').setAttribute('d',d);$('teeth').setAttribute('y',top-8);$('teeth').setAttribute('height',8+Math.min(15,(low-top)*.55));$('teeth').setAttribute('opacity',s.t);
  const p=[[194,208],[406,208],[300,258],[x-s.w,s.c],[x+s.w,s.c],[x,low]],L=(a,b)=>`M${a[0]} ${a[1]}L${b[0]} ${b[1]}`,l=[243+lx*5,208+ly*4],r=[358+lx*5,208+ly*4];
  $('mesh').setAttribute('d',L(p[0],l)+L(l,p[2])+L(p[2],r)+L(r,p[1])+L(l,p[3])+L(r,p[4])+L(p[3],p[2])+L(p[2],p[4])+L(p[3],p[5])+L(p[5],p[4])+L(p[0],p[3])+L(p[1],p[4]));
  [...$('dots').children].forEach((c,i)=>{c.setAttribute('cx',p[i][0]);c.setAttribute('cy',p[i][1])});
  $('head').setAttribute('transform',`translate(${lx*3} ${ly*2})`);
}
let playing=1,amp=1,phase=0;
function wave(){
  const [c,w,h]=fit($('wave'));amp=mix(amp,playing?1:.42,.06);phase+=playing?.085:.03;c.fillStyle='#2137c9';
  const n=Math.floor(w/11);for(let i=0;i<n;i++){const v=Math.abs(Math.sin(i*.75+phase)*Math.cos(i*.21-phase*.6)),H=5+(h-9)*amp*v;c.beginPath();c.roundRect(i*11+2,h/2-H/2,6,H,3);c.fill()}
}
/* Son généré : arpège rapide ou nappe lente */
let ac,gain,loop=0,beat=0;
const note=(f,at,len,v,type)=>{const o=ac.createOscillator(),g=ac.createGain();o.type=type;o.frequency.value=f;g.gain.setValueAtTime(0,at);g.gain.linearRampToValueAtTime(v,at+Math.min(.4,len*.2));g.gain.exponentialRampToValueAtTime(.0008,at+len);o.connect(g).connect(gain);o.start(at);o.stop(at+len+.05)};
const hz=n=>440*2**((n-69)/12), up=[60,64,67,72,76,72,67,64,65,69,72,77,81,77,72,69], calm=[[57,60,64],[53,57,60],[55,59,62],[52,55,59]];
let due=0;
function sched(){while(due<ac.currentTime+.25){if(playing){note(hz(up[beat%16]),due,.32,.16,'triangle');if(beat%4===0)note(hz(up[beat%16]-24),due,.5,.2,'sine');due+=.19}else{calm[(beat>>1)%4].forEach(n=>note(hz(n),due,2.6,.09,'sine'));due+=1.5}beat++}}
$('snd').addEventListener('click',()=>{const on=!loop;
  if(on){ac??=new(window.AudioContext||window.webkitAudioContext)();if(!gain){gain=ac.createGain();gain.connect(ac.destination)}gain.gain.setValueAtTime(.7,ac.currentTime);ac.resume();due=ac.currentTime+.06;beat=0;sched();loop=setInterval(sched,90)}
  else{clearInterval(loop);loop=0;gain.gain.linearRampToValueAtTime(0,ac.currentTime+.25)}
  $('snd').textContent=on?'Couper':'Écouter';$('snd').setAttribute('aria-pressed',on)});
document.addEventListener('visibilitychange',()=>{if(document.hidden&&loop)$('snd').click()});

/* Nuage de points : collecte, nettoyage, modèle */
let sd=7;const rnd=()=>(sd=sd*16807%2147483647)/2147483647, curve=x=>340-250*((x-60)/470)**.8, pts=[];
for(let i=0;i<84;i++){const x=64+rnd()*462,out=i%6===0;pts.push({x,y:out?(rnd()<.5?40+rnd()*60:300+rnd()*66):clamp(curve(x)+(rnd()-.5)*78,24,370),sx:40+rnd()*500,sy:20+rnd()*350,out,r:5+rnd()*4,d:rnd()*.35})}
$('pts').innerHTML=pts.map(p=>`<circle r="${p.r.toFixed(1)}" fill="${p.out?'#e0406b':'#11163d'}"/>`).join('');
{let d='';for(let x=66;x<=530;x+=8)d+=(d?'L':'M')+x+' '+curve(x).toFixed(1);$('fit').setAttribute('d',d);$('fit').setAttribute('stroke-dasharray','1 1.1')}
const circ=[...$('pts').children], phases=[...$('phases').children];
function plot(p){
  const a=clamp(p/.3),b=clamp((p-.36)/.22),m=clamp((p-.62)/.24);
  pts.forEach((q,i)=>{const k=clamp((a-q.d)/.65),e=1-(1-k)**3,n=circ[i];n.setAttribute('cx',mix(q.sx,q.x,e).toFixed(1));n.setAttribute('cy',(mix(q.sy,q.y,e)-(q.out?b*60:0)).toFixed(1));n.setAttribute('opacity',(q.out?1-b:mix(.35,.85,e)-m*.4).toFixed(2))});
  $('fit').setAttribute('stroke-dashoffset',1.05*(1-m));$('fit').setAttribute('opacity',m>0?1:0);
  const n=p<.36?0:p<.62?1:2;phases.forEach((l,i)=>l.classList.toggle('on',still||i===n));
}

/* Compétences reliées aux projets */
const S=[['Data Science et IA',['Deep Learning (CNN)|e','PyTorch|e','OpenCV|e','pandas|m','NumPy','scikit-learn|m','Matplotlib','notions de Big Data']],['Langages',['Python|em','C','C++','Java','SQL|h','JavaScript','TypeScript|h']],['Web et back-end',['HTML','CSS','Next.js|h','PHP','PrestaShop','Supabase|h','API REST|h']],['Bases de données',['PostgreSQL|h','notions de NoSQL']],['Outils et systèmes',['Git','GitHub','VS Code','Linux (Unix)']],['Langues',['Arabe (langue maternelle)','Français (courant)','Anglais (courant)','Espagnol (débutant)']]];
$('skills').innerHTML=S.map(([k,v])=>`<dt>${k}</dt><dd>${v.map(s=>{const[n,p='']=s.split('|');return`<span data-p="${p}">${n}</span>`}).join('')}</dd>`).join('');
$('filters').innerHTML=[['','Toutes'],['e','Emotion Music System'],['h','HORTIS'],['m','Marché immobilier']].map(([k,n],i)=>`<button type="button" id="fil-${i}" data-k="${k}" aria-pressed="${!k}">${n}</button>`).join('');
$('filters').addEventListener('click',e=>{const b=e.target.closest('button');if(!b)return;const k=b.dataset.k;for(const x of $('filters').children)x.setAttribute('aria-pressed',x===b);$('skills').classList.toggle('pick',!!k);for(const s of $('skills').querySelectorAll('span'))s.classList.toggle('hit',!!k&&s.dataset.p.includes(k))});

$('copy').addEventListener('click',async()=>{let ok=true;try{await navigator.clipboard.writeText('youssef2004driouiche@gmail.com')}catch{ok=false}$('copy').textContent=ok?'Adresse copiée':'Copie impossible';setTimeout(()=>$('copy').textContent="Copier l'adresse",2000)});

/* Défilement */
const nav=[...document.querySelectorAll('nav a')], secs=nav.map(a=>document.querySelector(a.hash)), img=document.querySelector('.view img'), story=$('story'), line=$('line');let sm=0,last=-1;
function scrolls(){
  const H=innerHeight,max=document.documentElement.scrollHeight-H;$('bar').style.transform=`scaleX(${max>0?clamp(scrollY/max):0})`;
  let on=-1;secs.forEach((s,i)=>{if(s.getBoundingClientRect().top<H*.45)on=i});if(max-scrollY<4)on=secs.length-1;nav.forEach((a,i)=>a.classList.toggle('on',i===on));
  if(still)return;
  const v=img.parentElement.getBoundingClientRect(),goal=clamp((H*.62-v.top)/(H*.8));sm=mix(sm,goal,.08);img.style.transform=`translateY(${-(img.offsetHeight-v.height)*sm}px)`;
  const r=story.getBoundingClientRect(),p=clamp((54-r.top)/(r.height-H+54)+.06);if(p!==last&&r.top<H&&r.bottom>0)plot(last=p);
  const l=line.getBoundingClientRect();line.style.setProperty('--p',clamp((H*.72-l.top)/l.height));
}
[sf,$('face')].forEach(e=>vis.observe(e));
choose('joie');plot(still?1:0);
if(still){face(0);wave();settle();scrolls();addEventListener('scroll',scrolls,{passive:true});addEventListener('resize',()=>{surface(1);wave()})}
else{auto=performance.now();const tick=t=>{scrolls();if(seen.get(sf))surface(t);if(seen.get($('face'))){face(t);wave();if(!touched&&t-run>3400)choose(names[(names.indexOf(emo)+1)%names.length])}requestAnimationFrame(tick)};requestAnimationFrame(tick)}
}
