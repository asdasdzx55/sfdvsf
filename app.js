import dayjs from "dayjs";

/* Spotlight follow */
const spotlight = document.getElementById('spotlight');
const setSpot = (x, y) => {
  document.documentElement.style.setProperty('--x', `${x}px`);
  document.documentElement.style.setProperty('--y', `${y}px`);
};
window.addEventListener('pointermove', (e)=> setSpot(e.clientX, e.clientY));
window.addEventListener('touchmove', (e)=> {
  const t = e.touches[0]; if(!t) return; setSpot(t.clientX, t.clientY);
}, {passive:true});

/* Smooth scroll for internal links */
document.querySelectorAll('a[href^="#"]').forEach(a=>{
  a.addEventListener('click', (e)=>{
    const id = a.getAttribute('href').slice(1);
    const el = document.getElementById(id);
    if(el){ e.preventDefault(); el.scrollIntoView({behavior:'smooth', block:'start'}); }
  });
});

/* Reveal on view */
const io = new IntersectionObserver((entries)=>{
  entries.forEach(en=>{ if(en.isIntersecting){ en.target.classList.add('visible'); io.unobserve(en.target);} });
},{threshold:0.12});
document.querySelectorAll('.reveal').forEach(el=>io.observe(el));

/* Booking -> WhatsApp */
const bookingForm = document.getElementById('bookingForm');
bookingForm.addEventListener('submit', (e)=>{
  e.preventDefault();
  const data = new FormData(bookingForm);
  const fullName = data.get('fullName')?.toString().trim();
  const phone = data.get('phone')?.toString().trim();
  const eventType = data.get('eventType');
  const location = data.get('location')?.toString().trim();
  const dtRaw = data.get('datetime')?.toString();

  if(!fullName || !phone || !eventType || !location || !dtRaw){
    alert('يرجى ملء جميع الحقول المطلوبة.');
    return;
  }

  const dt = dayjs(dtRaw);
  const dtNice = dt.isValid() ? dt.format('DD/MM/YYYY HH:mm') : dtRaw;

  const msg =
`السلام عليكم،
أرغب بحجز المنشد شادي عودة.

الاسم: ${fullName}
الهاتف: ${phone}
نوع المناسبة: ${eventType}
مكان الحفل: ${location}
التاريخ والوقت: ${dtNice}

أرجو تواصلكم لتأكيد الحجز.`;
  const encoded = encodeURIComponent(msg);
  const phoneWa = '201551833733'; // WhatsApp number (Egypt format with country code)
  const url = `https://wa.me/${phoneWa}?text=${encoded}`;

  window.open(url, '_blank');
});

const media = document.querySelector('.hero-media');
const imgTilt = media?.querySelector('.portrait');
if(media && imgTilt){
  const tilt=(x,y)=>{const r=media.getBoundingClientRect();const dx=(x-(r.left+r.width/2))/r.width;const dy=(y-(r.top+r.height/2))/r.height;imgTilt.style.transform=`rotateX(${(-dy*6).toFixed(2)}deg) rotateY(${(dx*6).toFixed(2)}deg)`};
  media.addEventListener('pointermove',e=>tilt(e.clientX,e.clientY));
  media.addEventListener('touchmove',e=>{const t=e.touches[0];if(t) tilt(t.clientX,t.clientY)},{passive:true});
  media.addEventListener('pointerleave',()=>imgTilt.style.transform='');
}

const header = document.querySelector('.site-header');
window.addEventListener('scroll', ()=>{ header.classList.toggle('scrolled', window.scrollY>8); });

const canvas = document.getElementById('dust');
const ctx = canvas.getContext('2d', { alpha:true });
const rm = window.matchMedia('(prefers-reduced-motion: reduce)').matches;
let particles=[], w=0, h=0, rafId;
function resize(){ w=canvas.width=innerWidth; h=canvas.height=innerHeight; const n=Math.max(18, Math.min(42, Math.floor((w*h)/90000))); particles=Array.from({length: rm?12:n},()=>spawn()); }
function spawn(){ return { x:Math.random()*w, y:Math.random()*h, r:Math.random()*1.6+0.4, vx:(Math.random()-.5)*0.06, vy:(Math.random()-.2)*0.04, a:Math.random()*0.5+0.2, ap:(Math.random()*0.004)+0.001 }; }
function step(){ ctx.clearRect(0,0,w,h); ctx.globalCompositeOperation='lighter'; for(const p of particles){ p.x+=p.vx; p.y+=p.vy; p.a+=p.ap; const tw=0.35+Math.sin(p.a)*0.25; const grd=ctx.createRadialGradient(p.x,p.y,0,p.x,p.y,p.r*6); grd.addColorStop(0,`rgba(212,175,55,${0.18*tw})`); grd.addColorStop(1,'rgba(212,175,55,0)'); ctx.fillStyle=grd; ctx.beginPath(); ctx.arc(p.x,p.y,p.r*6,0,Math.PI*2); ctx.fill(); if(p.x<-10||p.x>w+10||p.y<-10||p.y>h+10){ Object.assign(p, spawn()); } } rafId=requestAnimationFrame(step); }
addEventListener('resize', resize, {passive:true});
if(!rm){ resize(); step(); }