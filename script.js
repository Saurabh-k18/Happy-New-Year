const $=s=>document.querySelector(s), rnd=(a,b)=>a+Math.random()*(b-a);
const el=(tag,text,parent)=>{const e=document.createElement(tag);e.textContent=text;parent.append(e);return e};

/* ---------- stars and fireworks ---------- */
const sky=$('#stars'), sc=sky.getContext('2d'), fx=$('#fx'), c=fx.getContext('2d');
let W,H,parts=[],rockets=[],stars=[];
function size(){W=sky.width=fx.width=innerWidth;H=sky.height=fx.height=innerHeight;
  stars=Array.from({length:W<700?90:180},()=>({x:rnd(0,W),y:rnd(0,H),r:rnd(.3,1.6),p:rnd(0,7),gold:Math.random()<.3}))}
addEventListener('resize',size);size();
const colors=['#ffd27a','#ff7eb3','#b98cff','#6fb7ff','#f7e7c1'];
function launch(x=rnd(W*.1,W*.9),y=rnd(H*.12,H*.5),heart=Math.random()<.18){
  rockets.push({x,y:H,ty:y,color:colors[Math.random()*5|0],heart})}
function explode(r){
  const n=W<700?70:130, power=rnd(2.5,6);
  for(let i=0;i<n;i++){
    const a=i/n*Math.PI*2; let vx,vy;
    if(r.heart){vx=16*Math.sin(a)**3*power/17;vy=-(13*Math.cos(a)-5*Math.cos(2*a)-2*Math.cos(3*a)-Math.cos(4*a))*power/17}
    else{const s=power*Math.sqrt(Math.random());vx=Math.cos(a)*s;vy=Math.sin(a)*s}
    parts.push({x:r.x,y:r.ty,vx,vy,life:1,d:rnd(.008,.016),color:r.color})}
}
function show(n=30,gap=180){for(let i=0;i<n;i++)setTimeout(()=>launch(undefined,undefined,i%6==0),i*gap)}
function line(p,x,y,w){c.strokeStyle=p.color;c.lineWidth=w;c.beginPath();c.moveTo(x,y);c.lineTo(p.x,p.y);c.stroke()}
function frame(t){
  sc.clearRect(0,0,W,H);
  for(const s of stars){sc.globalAlpha=.4+.6*Math.abs(Math.sin(t/900+s.p));sc.fillStyle=s.gold?'#ffd27a':'#fff';
    sc.beginPath();sc.arc(s.x,s.y,s.r,0,7);sc.fill();if(s.gold){s.y-=.2;if(s.y<0)s.y=H}}
  c.globalCompositeOperation='destination-out';c.fillStyle='rgba(0,0,0,.22)';c.fillRect(0,0,W,H);
  c.globalCompositeOperation='lighter';c.lineCap='round';
  rockets=rockets.filter(r=>{const y=r.y;r.y-=Math.max(4,(r.y-r.ty)*.05);line(r,r.x,y,3);
    if(r.y<=r.ty+4){explode(r);return false}return true});
  parts=parts.filter(p=>{const x=p.x,y=p.y;p.vx*=.975;p.vy=p.vy*.975+.04;p.x+=p.vx;p.y+=p.vy;p.life-=p.d;
    if(p.life<=0)return false;c.globalAlpha=p.life;line(p,x,y,2.4);
    if(Math.random()<.02){c.fillStyle='#fff';c.fillRect(p.x,p.y,2,2)}return true});
  c.globalAlpha=1;requestAnimationFrame(frame)}
requestAnimationFrame(frame);

/* ---------- intro, music, countdown ---------- */
$('#enter').onclick=()=>{$('#intro').classList.add('gone');document.body.classList.remove('locked');scrollTo(0,0);show(8,300)};
const song=$('#song'), mb=$('#music');
mb.onclick=()=>{
  if(!song.paused){song.pause();mb.textContent='♪ Unmute music';return}
  song.play().then(()=>mb.textContent='♪ Mute music').catch(()=>mb.textContent='Add assets/music.mp3')};
const newYear=new Date(2027,0,1).getTime();
let target=newYear,done=false;
function celebrate(){done=true;$('#count').hidden=$('#preview').hidden=true;$('#hny').hidden=false;show(40)}
function tick(){
  if(done)return;
  const s=Math.max(0,Math.ceil((target-Date.now())/1000));
  $('#count').textContent=[s/3600|0,(s/60|0)%60,s%60].map(v=>String(v).padStart(2,'0')).join(' : ');
  if(!s)celebrate()}
setInterval(tick,200);
$('#preview').onclick=()=>{target=Math.min(newYear,Date.now()+10000)};
$('#celebrate').onclick=()=>{show(60,120);$('#celebrateMsg').textContent="Every light up there is me saying I'm right beside you, Bayko."};

/* ---------- gallery, wishes, timeline ---------- */
['The beginning of our story ♡','My favourite person, always.','A moment I want to keep forever.','Just you and me ♡'].forEach((cap,i)=>{
  const f=el('figure','',$('#gallery')), img=el('img','',f);f.tabIndex=0;
  img.alt=cap;img.onerror=()=>{const d=document.createElement('div');d.className='ph';d.textContent=`Our photo ${i+1} ♡`;img.replaceWith(d)};
  img.src=`assets/photo${i+1}.jpg`;el('figcaption',cap,f);
  f.onclick=()=>{if(!f.contains(img))return;$('#viewer img').src=img.src;$('#viewer p').textContent=cap;$('#viewer').showModal()};
  f.onkeydown=e=>{if(e.key=='Enter')f.click()}});
['midnight conversations','adventures together','laughter and silly moments','memories and photographs','understanding and patience','courage to face difficult situations together','dreams becoming reality','celebrations together','reasons to smile'].forEach(w=>el('li',`More ${w}.`,$('#wishes')));
el('li',"A future where we don't have to celebrate through a screen.",$('#wishes'));
['The day I first noticed her at the gym','The first time she complimented my outfits','Our first conversations','The time we spent together','Our first FaceTime conversations','The beautiful everyday moments we started sharing','Our first anniversary','Our first New Year together'].forEach(m=>el('li',m,$('#timeline')));
const seen=new IntersectionObserver(es=>es.forEach(e=>{if(e.isIntersecting)e.target.classList.add('in')}));
document.querySelectorAll('#timeline li,#wishes li').forEach(x=>{x.classList.add('reveal');seen.observe(x)});

/* ---------- surprises and finale ---------- */
function floaters(ch){for(let i=0;i<18;i++){const s=el('span',ch,document.body);s.className='float';s.style.left=rnd(2,92)+'vw';s.style.animationDelay=rnd(0,1.5)+'s';setTimeout(()=>s.remove(),5500)}}
$('#kiss').onclick=()=>{floaters('💋');$('#loveMsg').textContent='One kiss delivered from Laddoo to his Bayko. 💋'};
$('#hug').onclick=()=>{const h=$('#embrace');h.classList.remove('on');h.getBoundingClientRect();h.classList.add('on');$('#loveMsg').textContent="Imagine my arms around you. You're not alone, my love."};
$('#wishBtn').onclick=()=>{const v=$('#wishInput').value.trim();$('#wishOut').textContent=v?`✨ “${v}” ✨`:'Write your wish first, my love.';if(v)show(5,250)};
$('#secret').onclick=()=>{$('#secretMsg').textContent='Even if the whole world changes, my favourite notification will always be your name.';floaters('♥')};
new IntersectionObserver((es,o)=>{if(es[0].isIntersecting){show(45,160);setTimeout(()=>$('#finale').classList.add('fade'),14000);o.disconnect()}},{threshold:.6}).observe($('#finale'));

/* ---------- the Earth made of love ---------- */
const love=['I love you so much|Darshika, mahji baykooo','माझं तुझ्यावर खूप प्रेम आहे|दर्शिका, माझी बायकोऽऽ','मैं तुमसे बहुत प्यार करता हूँ|दर्शिका, मेरी पत्नी','अहं त्वयि भृशं स्निह्यामि|दर्शिके, मम भार्ये','Je t’aime tellement|Darshika, ma femme','Te amo muchísimo|Darshika, esposa mía','Ich liebe dich so sehr|Darshika, meine Frau','Ti amo tantissimo|Darshika, moglie mia','Eu te amo muito|Darshika, minha esposa','心から愛してるよ|ダルシカ、僕の奥さん','정말 많이 사랑해|다르시카, 내 아내','我好爱你|达尔希卡，我的老婆','أحبكِ كثيرًا|يا دارشيكا، يا زوجتي','Я очень тебя люблю|Даршика, жена моя','Seni çok seviyorum|Darshika, karım','আমি তোমাকে খুব ভালোবাসি|দর্শিকা, আমার বউ','હું તને ખૂબ પ્રેમ કરું છું|દર્શિકા, મારી પત્ની','நான் உன்னை மிகவும் காதலிக்கிறேன்|தர்ஷிகா, என் மனைவியே','నేను నిన్ను చాలా ప్రేమిస్తున్నాను|దర్శిక, నా భార్య','ನಾನು ನಿನ್ನನ್ನು ತುಂಬಾ ಪ್ರೀತಿಸುತ್ತೇನೆ|ದರ್ಶಿಕಾ, ನನ್ನ ಹೆಂಡತಿ','ഞാൻ നിന്നെ ഒരുപാട് പ്രണയിക്കുന്നു|ദർശിക, എൻ്റെ ഭാര്യേ','ਮੈਂ ਤੈਨੂੰ ਬਹੁਤ ਪਿਆਰ ਕਰਦਾ ਹਾਂ|ਦਰਸ਼ਿਕਾ, ਮੇਰੀ ਵਹੁਟੀ','म तिमीलाई धेरै माया गर्छु|दर्शिका, मेरी श्रीमती','مجھے تم سے بہت محبت ہے|درشیکا، میری بیگم','Ik hou zoveel van je|Darshika, mijn vrouw','Σ’ αγαπώ πολύ|Darshika, γυναίκα μου','Jag älskar dig så mycket|Darshika, min fru','Jeg elsker deg så høyt|Darshika, min kone','Bardzo cię kocham|Darshika, moja żono','Anh yêu em rất nhiều|Darshika, vợ của anh','Aku sangat mencintaimu|Darshika, istriku','Nakupenda sana|Darshika, mke wangu','אני אוהב אותך מאוד|דרשיקה, אשתי','خیلی دوستت دارم|دارشیکا، همسرم','Rakastan sinua niin paljon|Darshika, vaimoni','Moc tě miluji|Darshika, moje ženo','Nagyon szeretlek|Darshika, feleségem','Te iubesc mult|Darshika, soția mea','Mahal na mahal kita|Darshika, asawa ko','Tá an-ghrá agam duit|a Darshika, a bhean chéile','Rwy’n dy garu di gymaint|Darshika, fy ngwraig','ผมรักคุณมาก|ดาร์ชิกา ภรรยาของผม'];
function globe(){
  const box=$('#globe'), R=5;
  const renderer=new THREE.WebGLRenderer({antialias:true,alpha:true});
  renderer.setPixelRatio(Math.min(devicePixelRatio,2));box.append(renderer.domElement);
  const scene=new THREE.Scene(), cam=new THREE.PerspectiveCamera(45,1,.1,100), world=new THREE.Group();scene.add(world);
  world.add(new THREE.Mesh(new THREE.SphereGeometry(R*.97,48,48),new THREE.MeshPhongMaterial({color:0x1b0b3a,emissive:0x12051f,specular:0xe9cf96,shininess:18,transparent:true,opacity:.93})));
  const sun=new THREE.DirectionalLight(0xffe3c0,1.2);sun.position.set(-5,4,6);scene.add(sun,new THREE.AmbientLight(0x6655aa,.6));
  const tex=love.map((text,i)=>{const cv=document.createElement('canvas');cv.width=512;cv.height=64;const g=cv.getContext('2d');
    g.font='600 38px Cormorant Garamond, serif';g.textAlign='center';g.textBaseline='middle';
    g.fillStyle=g.shadowColor=['#f3d590','#ffffff','#ff9ec4'][i%3];g.shadowBlur=8;g.fillText(text,256,32,496);return new THREE.CanvasTexture(cv)});
  const N=330, geo=new THREE.PlaneGeometry(2,.25);
  for(let i=0;i<N;i++){
    const y=1-2*(i+.5)/N, r=Math.sqrt(1-y*y), a=i*2.39996;
    const m=new THREE.Mesh(geo,new THREE.MeshBasicMaterial({map:tex[i%tex.length],transparent:true,depthWrite:false}));
    m.position.set(Math.cos(a)*r*R,y*R,Math.sin(a)*r*R);m.lookAt(m.position.clone().multiplyScalar(2));world.add(m)}
  for(const [rad,tilt] of [[6.3,1.25],[7,1.8]]){const o=new THREE.Mesh(new THREE.TorusGeometry(rad,.012,8,160),new THREE.MeshBasicMaterial({color:0xe9cf96,transparent:true,opacity:.4}));o.rotation.x=tilt;scene.add(o)}
  const pos=[];for(let i=0;i<1200;i++){const v=new THREE.Vector3(rnd(-1,1),rnd(-.25,.25),rnd(-1,1)).setLength(rnd(14,35));v.applyAxisAngle(new THREE.Vector3(0,0,1),.5);pos.push(v)}
  const galaxy=new THREE.Points(new THREE.BufferGeometry().setFromPoints(pos),new THREE.PointsMaterial({color:0xcbb4ff,size:.09}));scene.add(galaxy);
  let dist=16,goal=16,last=null,pinch=0;const touches=new Map();
  const zoom=d=>goal=Math.min(24,Math.max(9,goal+d));
  document.querySelectorAll('[data-zoom]').forEach(b=>b.onclick=()=>zoom(+b.dataset.zoom));
  box.addEventListener('wheel',e=>{if(e.ctrlKey){e.preventDefault();zoom(e.deltaY*.05)}},{passive:false});
  box.onpointerdown=e=>{box.setPointerCapture(e.pointerId);touches.set(e.pointerId,e);last=e};
  box.onpointermove=e=>{if(!touches.has(e.pointerId))return;touches.set(e.pointerId,e);
    if(touches.size==2){const [p,q]=[...touches.values()],d=Math.hypot(p.clientX-q.clientX,p.clientY-q.clientY);if(pinch)zoom((pinch-d)*.04);pinch=d;return}
    world.rotation.y+=(e.clientX-last.clientX)*.006;
    world.rotation.x=Math.max(-1,Math.min(1,world.rotation.x+(e.clientY-last.clientY)*.006));last=e};
  box.onpointerup=box.onpointercancel=e=>{touches.delete(e.pointerId);pinch=0;last=[...touches.values()][0]};
  function fit(){const w=box.clientWidth,h=box.clientHeight;renderer.setSize(w,h);cam.aspect=w/h;cam.updateProjectionMatrix()}
  addEventListener('resize',fit);fit();
  (function spin(){requestAnimationFrame(spin);if(!touches.size)world.rotation.y+=.0022;galaxy.rotation.y+=.0003;
    dist+=(goal-dist)*.08;cam.position.z=dist*Math.max(1,1/cam.aspect);renderer.render(scene,cam)})();
}
function fallback(){const b=$('#globe');b.textContent='';b.classList.add('cloud');love.forEach(t=>el('span',t,b))}
document.fonts.ready.then(()=>{try{globe()}catch(e){fallback()}});
