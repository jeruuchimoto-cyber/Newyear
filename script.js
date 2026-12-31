const PHOTOS=["images/photo1.jpg","images/photo2.jpg","images/photo3.jpg","images/photo4.jpg"];
const DATES=["November 2 2026","December 2 2026","December 20 2026","December 25 2026"];
const track=document.getElementById('track'),dots=document.getElementById('dots');
PHOTOS.forEach((src,i)=>{
  const f=document.createElement('figure');f.className='photo';
  const im=new Image();im.src=src;im.alt='Photo from '+DATES[i];
  const c=document.createElement('figcaption');c.textContent=DATES[i];
  f.append(im,c);track.appendChild(f);
  const d=document.createElement('i');if(!i)d.className='on';dots.appendChild(d);
});
track.addEventListener('scroll',()=>{
  const w=track.children[0].offsetWidth+14,idx=Math.min(PHOTOS.length-1,Math.round(track.scrollLeft/w));
  [...dots.children].forEach((d,i)=>d.classList.toggle('on',i===idx));
},{passive:true});

const view=document.getElementById('view'),cover=document.getElementById('cover');
const audio=new Audio("music.mp3");audio.loop=true;audio.volume=.7;
const mBtn=document.getElementById('musicBtn'),bBtn=document.getElementById('backBtn');
bBtn.addEventListener('click',()=>{view.hidden=true;bBtn.hidden=true});
document.getElementById('envBtn').addEventListener('click',()=>{
  view.hidden=false;bBtn.hidden=false;view.scrollTop=0;startFx();
  audio.play().then(()=>{mBtn.hidden=false}).catch(()=>{mBtn.hidden=false;mBtn.classList.add('off')});
});
mBtn.addEventListener('click',()=>{
  if(audio.paused){audio.play();mBtn.classList.remove('off')}else{audio.pause();mBtn.classList.add('off')}
});

let sx=null,moved=false,opened=false;
function openLetter(dir){
  if(opened)return;opened=true;
  cover.style.transform=`translateX(${dir*130}%) rotate(${dir*18}deg)`;cover.classList.add('gone');
  setTimeout(()=>{cover.style.display='none';view.classList.remove('closed');view.scrollTop=0;runFx();
    for(let i=0;i<4;i++)setTimeout(()=>rocket(),i*180);setTimeout(()=>{fast=true},1000)},550);
}
cover.addEventListener('pointerdown',e=>{sx=e.clientX;moved=false;cover.setPointerCapture(e.pointerId);cover.style.transition='none'});
cover.addEventListener('pointermove',e=>{
  if(sx===null||opened)return;const dx=e.clientX-sx;
  if(Math.abs(dx)>6)moved=true;
  cover.style.transform=`translateX(${dx}px) rotate(${dx/18}deg)`;
  if(Math.abs(dx)>90){sx=null;cover.style.transition='';openLetter(dx>0?1:-1)}
});
cover.addEventListener('pointerup',()=>{
  if(sx===null)return;const wasTap=!moved;sx=null;cover.style.transition='';
  if(wasTap)openLetter(1);else cover.style.transform='';
});
cover.addEventListener('keydown',e=>{if(e.key==='Enter'||e.key===' ')openLetter(1)});

/* Fireworks */
const cv=document.getElementById('fx'),cx=cv.getContext('2d');
let P=[],R=[],fast=false,running=false;
const COL=['#ffd98a','#ff7eb6','#7df0c8','#a78bfa','#fff','#ff9a5a'];
function size(){const d=devicePixelRatio||1;cv.width=innerWidth*d;cv.height=innerHeight*d;cx.setTransform(d,0,0,d,0,0)}size();addEventListener('resize',size);
function rocket(){R.push({x:innerWidth*(.15+Math.random()*.7),y:innerHeight,ty:innerHeight*(.12+Math.random()*.38),c:COL[Math.floor(Math.random()*COL.length)]})}
function boom(x,y,c){
  const n=60+Math.floor(Math.random()*30),sp=3+Math.random()*3;
  for(let i=0;i<n;i++){const a=Math.PI*2*i/n,s=sp*(.6+Math.random()*.6);
    P.push({x,y,vx:Math.cos(a)*s,vy:Math.sin(a)*s,l:1,c:Math.random()<.3?'#fff':c})}
}
function frame(t){
  if(!running)return;
  cx.globalCompositeOperation='destination-out';cx.fillStyle='rgba(0,0,0,.22)';cx.fillRect(0,0,innerWidth,innerHeight);
  cx.globalCompositeOperation='lighter';
  R.forEach(r=>{r.y-=16;cx.fillStyle=r.c;cx.fillRect(r.x,r.y,3,8);if(r.y<=r.ty){r.dead=1;boom(r.x,r.y,r.c)}});
  R=R.filter(r=>!r.dead);
  P.forEach(p=>{p.vy+=.05;p.vx*=.985;p.vy*=.985;p.x+=p.vx;p.y+=p.vy;p.l-=fast?.12:.02;
    cx.globalAlpha=Math.max(p.l,0);cx.fillStyle=p.c;cx.beginPath();cx.arc(p.x,p.y,2.2,0,6.3);cx.fill()});
  cx.globalAlpha=1;P=P.filter(p=>p.l>0);
  if(P.length||R.length||!fast)requestAnimationFrame(frame);
  else{running=false;cx.clearRect(0,0,innerWidth,innerHeight)}
}
function startFx(){}
function runFx(){if(running)return;running=true;requestAnimationFrame(frame)}
