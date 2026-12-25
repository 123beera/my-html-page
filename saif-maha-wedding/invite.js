(()=>{ // The invitation: lift the veil, watch the story, open the envelope, then scroll.
const $=i=>document.getElementById(i),root=document.documentElement,calm=matchMedia('(prefers-reduced-motion:reduce)').matches,story=$('story'),env=$('env'),wait=s=>new Promise(r=>setTimeout(r,s*1000));
const guest=(new URLSearchParams(location.search).get('to')||'').replace(/\s+/g,' ').trim().slice(0,40);
root.classList.add('lock');history.scrollRestoration='manual';scrollTo(0,0);
/* ---------- music: the story score, then a quiet loop */
const AC=window.AudioContext||window.webkitAudioContext;let ac,gain,bufs=[];
/* the first picture comes before the heavy files */
const ready=new Promise(r=>{document.readyState==='complete'?r():addEventListener('load',r);setTimeout(r,4000)});
const raw=['m/story.mp3','m/loop.mp3'].map(u=>ready.then(()=>fetch(u)).then(r=>r.arrayBuffer()).catch(()=>null));
const sound=async()=>{if(!AC||ac)return;ac=new AC();ac.resume();gain=ac.createGain();gain.connect(ac.destination);gain.gain.value=.85;$('snd').hidden=false;
 const t0=performance.now();try{bufs=await Promise.all((await Promise.all(raw)).map(b=>b&&ac.decodeAudioData(b)))}catch{return}
 const el=(performance.now()-t0)/1000,play=(b,at,off,loop)=>{if(!b)return null;const s=ac.createBufferSource(),g=ac.createGain();s.buffer=b;s.loop=loop;s.connect(g).connect(gain);s.start(ac.currentTime+at,off);return g};
 sound.story=play(bufs[0],0,Math.min(el,20),false);sound.loop=play(bufs[1],Math.max(18.5-el,0),0,true)};
const quick=()=>{if(sound.story)sound.story.gain.linearRampToValueAtTime(0,ac.currentTime+1)};
$('snd').onclick=()=>{const on=ac.state==='running';on?ac.suspend():ac.resume();$('snd').classList.toggle('off',on)};
document.addEventListener('visibilitychange',()=>{if(ac&&!$('snd').classList.contains('off'))document.hidden?ac.suspend():ac.resume()});
/* the film is loaded whole, so iPhones play it even where the host skips byte ranges */
const film=calm?Promise.resolve():ready.then(()=>fetch('m/story.mp4')).then(r=>{if(!r.ok)throw 0;return r.blob()}).then(b=>{story.src=URL.createObjectURL(new Blob([b],{type:'video/mp4'}));story.load()});film.catch(()=>{});
/* ---------- envelope */
let shown=false,opened=false;
const showEnv=()=>{if(shown)return;shown=true;env.hidden=false;env.offsetWidth;env.classList.add('up');$('skip').hidden=true;setTimeout(()=>{story.style.opacity=0},1600)};
const lines=[...env.querySelectorAll('article > *')];lines.forEach((e,i)=>{e.classList.add('w');e.style.setProperty('--d',i*.55+'s')});
const openEnv=async()=>{if(opened)return;opened=true;env.classList.add('open');await wait(calm?0:.86);env.classList.add('half');await wait(calm?0:.55);env.classList.add('rise');await wait(calm?0:1.5);lines.forEach(e=>e.classList.add('in'));await wait(calm?0:2.6);root.classList.remove('lock');$('down').classList.add('on')};
$('openEnv').onclick=openEnv;$('skip').onclick=()=>{quick();story.pause();showEnv()};
story.addEventListener('timeupdate',()=>{if(story.currentTime>17.300)showEnv()});story.addEventListener('ended',showEnv);
let lifted=false;const begin=()=>{if(lifted)return;lifted=true;$('hint').style.opacity=0;$('lift').hidden=true;sound();if(calm){showEnv();return}
 Promise.race([film,wait(12).then(()=>{throw 0})]).then(()=>story.play()).catch(()=>{if(!story.currentTime)showEnv()});setTimeout(()=>{if(!shown)$('skip').hidden=false},3500);let last=-1;const guard=setInterval(()=>{if(shown)return clearInterval(guard);if(story.src&&story.currentTime===last&&!document.hidden){clearInterval(guard);showEnv()}last=story.currentTime},6000)};
/* ---------- the lace veil: a small cloth simulation the guest can grab */
const veil=async()=>{
 const cv=$('veil'),gl=cv.getContext('webgl',{alpha:true,premultipliedAlpha:true,antialias:true}),btn=$('lift');
 const simple=()=>{cv.style.display='none';btn.onclick=begin};if(!gl||calm)return simple();
 const W=1080;let H=1920,U=1;const VS='attribute vec3 p;attribute vec3 n;attribute vec2 q;uniform float H;varying vec3 N;varying vec2 Q;void main(){N=n;Q=q;float w=1.-p.z/5200.;gl_Position=vec4((p.x-540.)/540./w,(H*.5-p.y)/(H*.5)/w,0,1);}';
 const FS=`precision highp float;uniform sampler2D X,Y;uniform float T,E,H;varying vec3 N;varying vec2 Q;
float h(vec2 p){return fract(sin(dot(p,vec2(12.98,78.23)))*43758.5);}
void main(){vec3 n=normalize(N);n*=n.z<0.?-1.:1.;float nv=max(n.z,.09),a=1.-pow(1.-.34,1./nv);
 vec3 L=normalize(vec3(-.35,-.55,.75));float d=smoothstep(-.35,1.,dot(n,L)),rim=pow(1.-n.z,1.6);
 vec3 c=mix(vec3(.50,.36,.25),vec3(1.,.945,.86),d)+vec3(1.,.86,.66)*rim*.22;
 if(Q.y<232.){vec3 l=texture2D(Y,vec2(fract(Q.x/810.),clamp(1.-Q.y/232.,.004,.996))).rgb;float hb=smoothstep(.20,.55,l.r);a*=smoothstep(.3,.7,l.g);c=mix(c,vec3(1.,.955,.885)*(.30+.80*l.r)*(.62+.45*d),hb);a=max(a,hb*.97);}
 vec2 g=Q/vec2(118.,104.);g.x+=.5*mod(floor(g.y),2.);vec2 id=floor(g),f=(fract(g)-.5)*vec2(118.,104.);float r=length(f-(vec2(h(id),h(id+7.))-.5)*50.),tw=.35+.65*pow(max(0.,sin(T*1.7+h(id+3.)*40.)),6.),cr=(smoothstep(3.6,1.8,r)+exp(-r*r/70.)*tw*.55)*step(232.,Q.y);
 c+=vec3(1.,.80,.50)*cr*tw*.7;a=max(a,min(cr*tw,1.)*.95);
 vec2 uv=vec2(Q.x/1080.,(E-Q.y)/H);if(uv.x>0.&&uv.x<1.&&uv.y>0.&&uv.y<1.){float m=texture2D(X,uv).a,s=.5+.5*sin((uv.x*972.+uv.y*800.)*1.7);c=mix(c,mix(vec3(.24,.125,.055),vec3(.46,.27,.12),s*.5+.25),m);a=max(a,m*.97);}
 gl_FragColor=vec4(min(c,1.)*a,a);}`;
 const P=gl.createProgram();for(const[t,s]of[[gl.VERTEX_SHADER,VS],[gl.FRAGMENT_SHADER,FS]]){const o=gl.createShader(t);gl.shaderSource(o,s);gl.compileShader(o);if(!gl.getShaderParameter(o,gl.COMPILE_STATUS))return simple();gl.attachShader(P,o)}gl.linkProgram(P);gl.useProgram(P);
 const u={};for(const n of['X','Y','T','E','H'])u[n]=gl.getUniformLocation(P,n);
 const tex=(k,src)=>{const t=gl.createTexture();gl.activeTexture(gl.TEXTURE0+k);gl.bindTexture(gl.TEXTURE_2D,t);gl.texImage2D(gl.TEXTURE_2D,0,gl.RGBA,gl.RGBA,gl.UNSIGNED_BYTE,src);for(const a of[gl.TEXTURE_WRAP_S,gl.TEXTURE_WRAP_T])gl.texParameteri(gl.TEXTURE_2D,a,gl.CLAMP_TO_EDGE);for(const a of[gl.TEXTURE_MIN_FILTER,gl.TEXTURE_MAG_FILTER])gl.texParameteri(gl.TEXTURE_2D,a,gl.LINEAR)};
 const NC=96,NR=50,NN=NC*NR,ps=new Float32Array(NN*3),pv=new Float32Array(NN*3),nr=new Float32Array(NN*3),vs=new Float32Array(NN*3),tmp=new Float32Array(NN*3),qs=new Float32Array(NN*2),pin=new Float32Array(NC*3),rx=new Float32Array(NN),ry=new Float32Array(NN),idx=[];
 for(let r=0;r<NR-1;r++)for(let c=0;c<NC-1;c++){const a=r*NC+c;idx.push(a,a+1,a+NC,a+1,a+NC+1,a+NC)}
 gl.bindBuffer(gl.ELEMENT_ARRAY_BUFFER,gl.createBuffer());gl.bufferData(gl.ELEMENT_ARRAY_BUFFER,new Uint16Array(idx),gl.STATIC_DRAW);const B=[0,1,2].map(()=>gl.createBuffer()),loc=['p','n','q'].map(n=>gl.getAttribLocation(P,n));
 let hem,time=0,up=-1,grab=null,asp;const S=(a,b,x)=>{x=Math.min(Math.max((x-a)/(b-a),0),1);return x*x*(3-2*x)};
 // on a wide screen the veil still covers everything: gown units follow the narrower side
 const size=()=>{const w=innerWidth,hh=$('stage').clientHeight,d=Math.min(devicePixelRatio||1,2);cv.width=w*d;cv.height=hh*d;U=W/w;H=hh*U;gl.viewport(0,0,cv.width,cv.height)};
 let XS=1;const drape=()=>{hem=H*.84;const n=8.2;for(let r=0;r<NR;r++)for(let c=0;c<NC;c++){const k=r*NC+c,i=k*3,a=c/(NC-1),v=r/(NR-1),ph=a*n*6.283,am=40*(1+.5*Math.sin(a*9.1+1))*(.6+.4*v);
  ps[i]=-90+1260*a+Math.sin(ph*2)*am*.12;ps[i+1]=-80+(hem+80)*v+Math.sin(a*8)*9*v;ps[i+2]=Math.sin(ph+.6*Math.sin(v*3+a*4)+1.3*Math.sin(a*8.3))*am;qs[k*2]=-90+1260*a;qs[k*2+1]=(hem+80)*(1-v);if(!r)pin.set([ps[i],ps[i+1],ps[i+2]],c*3)}
  pv.set(ps);const D=(a,b)=>Math.hypot(ps[a*3]-ps[b*3],ps[a*3+1]-ps[b*3+1],ps[a*3+2]-ps[b*3+2]);for(let r=0;r<NR;r++)for(let c=0;c<NC;c++){const k=r*NC+c;if(c<NC-1)rx[k]=D(k,k+1);if(r<NR-1)ry[k]=D(k,k+NC)}};
 const link=(a,b,l,s)=>{a*=3;b*=3;const x=ps[b]-ps[a],y=ps[b+1]-ps[a+1],z=ps[b+2]-ps[a+2],d=Math.sqrt(x*x+y*y+z*z)||1,k=(d-l)/d*.5*s;ps[a]+=x*k;ps[a+1]+=y*k;ps[a+2]+=z*k;ps[b]-=x*k;ps[b+1]-=y*k;ps[b+2]-=z*k};
 const take=(x,y,R)=>{const w=new Float32Array(NN);let any=0;for(let k=0;k<NN;k++){w[k]=Math.max(0,1-Math.hypot(ps[k*3]-x,ps[k*3+1]-y)/R);if(w[k])any=1}return any?{w,o:ps.slice(),x0:x,y0:y,x,y}:null};
 const step=()=>{time+=1/60;if(up>=0){up+=1/60;const e=S(0,2.5,up);grab.y=grab.sy-(grab.sy+H*.5)*e;grab.x=grab.sx+(540-grab.sx)*e*.4-Math.sin(e*3.1)*130}
  const on=up>=0;for(let k=0;k<NN;k++){const i=k*3,a=(k%NC)/NC,v=(k/NC|0)/NR,wz=(Math.sin(time*.95+a*6+v*3)*.026+Math.sin(time*1.6+a*13-v*4)*.012)*v*(on?3.4:1.1);for(let j=0;j<3;j++){const q=ps[i+j],d=(q-pv[i+j])*.982;pv[i+j]=q;ps[i+j]=q+d+(j==1?on?.10-(up>1.2?Math.min(up-1.2,1.6)*.2:0):.32:j==2?wz:Math.sin(time*.6+v*4)*.010*v)}}
  if(grab)for(let k=0;k<NN;k++){const w=grab.w[k];if(!w)continue;const i=k*3,s=Math.min(1,w*1.6);ps[i]+=(grab.o[i]+grab.x-grab.x0-ps[i])*s*.5;ps[i+1]+=(grab.o[i+1]+grab.y-grab.y0-ps[i+1])*s*.5;ps[i+2]+=(grab.o[i+2]+80*s-ps[i+2])*s*.2}
  const off=up>1.3?-Math.pow(up-1.3,2.2)*H*.66:0;for(let it=0;it<5;it++){for(let r=0;r<NR;r++)for(let c=0;c<NC;c++){const k=r*NC+c;if(c<NC-1)link(k,k+1,rx[k],1);if(r<NR-1)link(k,k+NC,ry[k],1)}for(let k=0;k<NN-NC*2;k++)if((k+it)%3==0)link(k,k+NC*2,ry[k]*2,.35);for(let c=0;c<NC;c++){const i=c*3;ps[i]=pin[i];ps[i+1]=pin[i+1]+off;ps[i+2]=pin[i+2]}}};
 const draw=()=>{vs.set(ps);for(let p=0;p<2;p++){tmp.set(vs);for(let r=0;r<NR;r++)for(let c=0;c<NC;c++){const k=r*NC+c,l=c?k-1:k,R=c<NC-1?k+1:k,a=r?k-NC:k,d=r<NR-1?k+NC:k;for(let j=0;j<3;j++)vs[k*3+j]=tmp[k*3+j]*.4+(tmp[l*3+j]+tmp[R*3+j]+tmp[a*3+j]+tmp[d*3+j])*.15}}
  for(let r=0;r<NR;r++)for(let c=0;c<NC;c++){const k=r*NC+c,l=(c?k-1:k)*3,R=(c<NC-1?k+1:k)*3,a=(r?k-NC:k)*3,d=(r<NR-1?k+NC:k)*3,ax=vs[R]-vs[l],ay=vs[R+1]-vs[l+1],az=vs[R+2]-vs[l+2],bx=vs[d]-vs[a],by=vs[d+1]-vs[a+1],bz=vs[d+2]-vs[a+2],x=ay*bz-az*by,y=az*bx-ax*bz,z=ax*by-ay*bx,m=Math.hypot(x,y,z)||1,i=k*3;nr[i]=x/m;nr[i+1]=y/m;nr[i+2]=z/m}
  [[vs,3],[nr,3],[qs,2]].forEach(([d,s],i)=>{gl.bindBuffer(gl.ARRAY_BUFFER,B[i]);gl.bufferData(gl.ARRAY_BUFFER,d,gl.DYNAMIC_DRAW);gl.enableVertexAttribArray(loc[i]);gl.vertexAttribPointer(loc[i],s,gl.FLOAT,false,0,0)});
  gl.clearColor(0,0,0,0);gl.clear(gl.COLOR_BUFFER_BIT);gl.enable(gl.BLEND);gl.blendFunc(gl.ONE,gl.ONE_MINUS_SRC_ALPHA);gl.uniform1i(u.X,0);gl.uniform1i(u.Y,1);gl.uniform1f(u.T,time);gl.uniform1f(u.E,hem);gl.uniform1f(u.H,H);gl.drawElements(gl.TRIANGLES,idx.length,gl.UNSIGNED_SHORT,0)};
 const words=()=>{const c=document.createElement('canvas');c.width=1080;c.height=Math.round(H);const x=c.getContext('2d'),wide=innerWidth>innerHeight*.75,k=wide?.5:1;x.textAlign='center';x.direction='rtl';x.font=150*k+'px Nas';x.fillText('دعوة زفاف',540,H*.35);if(guest){x.font=74*k+'px Ruq';x.fillText('إلى '+guest,540,H*.35+125*k)}tex(0,c)};
 const im=new Image();im.src='m/lace.jpg';try{await Promise.all([im.decode(),document.fonts.load('40px Nas','دعوة'),document.fonts.load('40px Ruq','إلى')])}catch{return simple()}
 tex(1,im);size();drape();words();for(let i=0;i<30;i++)step();
 let run=true,last=performance.now(),acc=0;const loop=n=>{if(!run)return;acc+=Math.min((n-last)/1000,.05);last=n;let k=0;while(acc>=1/60&&k<3){step();acc-=1/60;k++}draw();if(up>3.600){run=false;cv.style.display='none';return}requestAnimationFrame(loop)};requestAnimationFrame(loop);
 const go=()=>{if(up>=0)return;if(!grab)grab=take(560,hem-10,470);grab.sx=grab.x;grab.sy=grab.y;up=0;begin()},at=e=>[e.clientX*U,e.clientY*U];
 addEventListener('resize',()=>{if(up<0){size();drape();words()}});
 btn.onpointerdown=e=>{btn.setPointerCapture(e.pointerId);const[x,y]=at(e);grab=take(x,Math.min(y,hem),350)};
 btn.onpointermove=e=>{if(!grab||up>=0||!e.buttons)return;[grab.x,grab.y]=at(e);if(grab.y0-grab.y>H*.17)go()};
 btn.onpointerup=btn.onpointercancel=()=>{if(up>=0)return;const m=grab&&Math.hypot(grab.x-grab.x0,grab.y-grab.y0);if(m<25){grab=null;go()}else grab=null};
 btn.onclick=e=>{if(!e.detail)go()};
};veil().catch(()=>{$('veil').style.display='none';$('lift').onclick=begin});
/* ---------- date page */
const days=['الأحد','الاثنين','الثلاثاء','الأربعاء','الخميس','الجمعة','السبت'],first=new Date(2027,3,1).getDay();
$('cal').innerHTML=days.map(d=>`<span>${d}</span>`).join('')+'<i></i>'.repeat(first)+Array.from({length:30},(_,i)=>`<i>${i+1}${i==1?'<svg viewBox="0 0 48 48"><path pathLength="1" d="M24 15C20 6 5 7 6 20c1 10 11 17 18 23 7-6 17-13 18-23C43 7 28 6 24 15"/></svg>':''}</i>`).join('');
const when=Date.UTC(2027,3,2,16),tick=()=>{let s=Math.max(0,Math.floor((when-Date.now())/1000));const v={d:s/86400|0,h:s/3600%24|0,m:s/60%60|0,s:s%60};document.querySelectorAll('[data-c]').forEach(e=>{const n=String(v[e.dataset.c]);if(e.textContent!==n)e.textContent=n})};tick();setInterval(tick,1000);
const seen=[...document.querySelectorAll('.paper>h2,.paper>.big,.paper>.two,.paper>.soft,#end>p')];seen.forEach(e=>e.classList.add('w'));
const io=new IntersectionObserver(l=>l.forEach(e=>{if(e.isIntersecting){e.target.classList.add('in');io.unobserve(e.target)}}),{threshold:.35});[...seen,$('cal')].forEach(e=>io.observe(e));
/* ---------- the guest turns the bride */
const N=48,cs=$('spin'),cx=cs.getContext('2d'),fr=[];let pos=0,target=0,drag=null,used=false,vis=false,dir=1;
const paint=()=>{const f=fr[Math.round(pos)];if(f&&f.complete&&f.naturalWidth)cx.drawImage(f,0,0,720,800)};
new IntersectionObserver(l=>{vis=l[0].isIntersecting;if(vis&&!fr.length)for(let i=0;i<N;i++){const m=new Image();m.src=`m/turn/${String(i).padStart(2,'0')}.webp`;if(!i)m.onload=paint;fr.push(m)}},{rootMargin:'900px'}).observe(cs);
const turn=$('turn');turn.onpointerdown=e=>{drag={x:e.clientX,p:target};used=true;$('tip').style.opacity=0};
addEventListener('pointermove',e=>{if(drag)target=Math.min(N-1,Math.max(0,drag.p+(e.clientX-drag.x)/turn.clientWidth*N*1.150))},{passive:true});addEventListener('pointerup',()=>drag=null);addEventListener('pointercancel',()=>drag=null);
let shownAt=-1;const spin=()=>{if(vis){if(!used&&!calm){target+=dir*.13;if(target>=N-1||target<=0){dir*=-1;target=Math.min(N-1,Math.max(0,target))}}pos+=(target-pos)*.16;const r=Math.round(pos);if(r!==shownAt&&fr[r]?.complete){shownAt=r;paint()}}requestAnimationFrame(spin)};requestAnimationFrame(spin);
if(calm){showEnv();$('lift').hidden=true;$('hint').hidden=true}
})();
