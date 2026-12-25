// 효과음 — 음원 파일 없이 브라우저에서 바로 합성한다. SFX.play(이름), 연출은 SFX.scene(사건, 배속)
const SFX=(()=>{
 let ac=null,out,rev,dry,bus,noiseBuf,mode='ui',last={},lastAny=0;
 const R=Math.random;
 function init(c){
  ac=c||new(window.AudioContext||window.webkitAudioContext)();
  const cp=ac.createDynamicsCompressor();cp.threshold.value=-14;cp.ratio.value=5;cp.attack.value=.003;cp.release.value=.18;out=ac.createGain();out.gain.value=.85;out.connect(cp).connect(ac.destination);
  const n=ac.sampleRate*2.2|0,b=ac.createBuffer(2,n,ac.sampleRate);for(let c=0;c<2;c++){const d=b.getChannelData(c);for(let i=0;i<n;i++)d[i]=(R()*2-1)*Math.pow(1-i/n,3.2)*(i<400?i/400:1)}
  const cv=ac.createConvolver();cv.buffer=b;rev=ac.createGain();rev.gain.value=.5;rev.connect(cv).connect(out);
  noiseBuf=ac.createBuffer(1,ac.sampleRate*2,ac.sampleRate);const d=noiseBuf.getChannelData(0);for(let i=0;i<d.length;i++)d[i]=R()*2-1;newBus()
 }
 function newBus(){bus=ac.createGain();bus.connect(out);const s=ac.createGain();s.gain.value=1;bus.connect(s).connect(rev)}
 // ── 소리 재료 ──
 const env=(t,a,d,v)=>{const g=ac.createGain();g.gain.value=.0001;g.gain.setValueAtTime(.0001,t);g.gain.exponentialRampToValueAtTime(Math.max(.0002,v),t+a);g.gain.exponentialRampToValueAtTime(.0001,t+a+d);g.connect(bus);return g};
 const osc=(t,f,d,v,o={})=>{const s=ac.createOscillator();s.type=o.type||'sine';s.frequency.value=f;s.frequency.setValueAtTime(f,t);if(o.to)s.frequency.exponentialRampToValueAtTime(o.to,t+(o.glide||d));if(o.det)s.detune.value=o.det;const g=env(t,o.a||.004,d,v);if(o.lp){const l=ac.createBiquadFilter();l.type='lowpass';l.frequency.value=o.lp;l.frequency.setValueAtTime(o.lp,t);if(o.lp2)l.frequency.exponentialRampToValueAtTime(o.lp2,t+(o.a||.004)+d*.6);l.Q.value=o.q||.8;s.connect(l).connect(g)}else s.connect(g);s.start(t);s.stop(t+(o.a||.004)+d+.03)};
 const noi=(t,d,v,type,f,o={})=>{const s=ac.createBufferSource();s.buffer=noiseBuf;s.loop=true;const l=ac.createBiquadFilter();l.type=type;l.frequency.value=f;l.frequency.setValueAtTime(f,t);if(o.to)l.frequency.exponentialRampToValueAtTime(o.to,t+(o.a||.004)+d);l.Q.value=o.q||1;const g=env(t,o.a||.004,d,v);s.connect(l).connect(g);s.start(t,R()*1.5);s.stop(t+(o.a||.004)+d+.03)};
 const bell=(t,f,v=.16,d=1.4,p=[[1,1],[2.01,.55],[2.76,.4],[5.4,.22],[8.93,.1]])=>p.forEach(([m,g])=>f*m<16000&&osc(t,f*m,d/Math.sqrt(m),v*g));
 const coin=(t,v=.1,p=1)=>{const f=(2500+R()*900)*p;bell(t,f,v,.32,[[1,1],[1.48,.7],[2.31,.35]]);noi(t,.02,v*.7,'highpass',6000)};
 const thud=(t,v=.5,f=130)=>{osc(t,f,.28,v,{to:f*.32,glide:.16});noi(t,.05,v*.35,'lowpass',900)};
 const wood=(t,v=.3,f=520)=>{osc(t,f,.07,v,{type:'triangle',to:f*.7});noi(t,.03,v*.5,'bandpass',1900,{q:2})};
 const stone=(t,v=.35)=>{noi(t,.09,v,'bandpass',700+R()*500,{q:1.6});osc(t,190+R()*50,.08,v*.6,{to:90});noi(t+.012,.03,v*.4,'highpass',3500)};
 const paper=(t,v=.16)=>{noi(t,.09,v,'bandpass',3800,{to:1900,q:.8,a:.012});noi(t+.05,.03,v*.6,'highpass',5000)};
 const whoosh=(t,d,v,f1=300,f2=2400)=>{noi(t,d*.45,v,'bandpass',f1,{to:f2,q:1.1,a:d*.55})};
 const tick=(t,v=.16,hi=1)=>{noi(t,.012,v,'bandpass',hi?4200:2900,{q:5});osc(t,hi?2100:1500,.02,v*.5,{type:'square'})};
 const brass=(t,f,d,v=.12)=>{for(const x of[-7,6])osc(t,f,d,v,{type:'sawtooth',det:x,a:.03,lp:500,lp2:2600,q:1});osc(t,f/2,d,v*.6,{a:.03})};
 const pad=(t,fs,d,v=.05)=>fs.forEach(f=>{for(const x of[-8,7])osc(t,f,d*.65,v,{type:'sawtooth',det:x,a:d*.35,lp:900,lp2:2200})});
 const metal=(t,v=.3,f=310)=>{bell(t,f,v,.7,[[1,.7],[1.51,.8],[2.37,.7],[3.17,.5],[4.6,.35],[6.1,.2]]);noi(t,.04,v*.8,'bandpass',3200,{q:1.5})};
 const link=(t,v=.14)=>{bell(t,1300+R()*900,v,.09,[[1,1],[1.7,.7],[2.9,.5]]);noi(t,.02,v,'highpass',4500)};
 const zap=(t,d=.3,v=.3)=>{for(let i=0;i<7;i++)noi(t+i*d/7*(.7+R()*.5),.03,v*(1-i/9),'bandpass',1500+R()*4500,{q:2});osc(t,1800,d,v*.35,{type:'sawtooth',to:90,lp:5000});noi(t,d*1.6,v*.8,'lowpass',2200,{to:120})};
 const boom=(t,v=.7)=>{osc(t,95,1.1,v,{to:26,glide:.7});noi(t,.9,v*.8,'lowpass',1400,{to:70});noi(t,.12,v*.5,'highpass',2500)};
 const bub=(t,v=.12,f=500)=>osc(t,f,.07,v,{to:f*2.3,glide:.07});
 const ice=(t,v=.12)=>{bell(t,3200+R()*2600,v,.35,[[1,1],[1.34,.6],[2.1,.3]]);noi(t,.03,v,'highpass',7000)};
 const glass=(t,v=.2)=>{noi(t,.18,v*1.2,'highpass',3800);for(let i=0;i<11;i++)bell(t+R()*.4,2200+R()*5200,v*.35*(1-i/14),.22,[[1,1],[1.57,.5]])};
 const run=(t,fs,gap,f)=>fs.forEach((x,i)=>f(t+i*gap,x,i));
 const N={C3:130.8,D3:146.8,E3:164.8,G3:196,A3:220,C4:261.6,D4:293.7,E4:329.6,F4:349.2,G4:392,A4:440,B4:493.9,C5:523.3,D5:587.3,E5:659.3,F5:698.5,G5:784,A5:880,B5:987.8,C6:1046.5,E6:1318.5,G6:1568};
 // ── 상황별 효과음. t는 시작 시각, k는 배속에 맞춘 시간 배율, e는 사건 ──
 const S={
  twinkle:t=>{run(t,[N.E6,N.G6,N.C6*2,N.E6*2],.07,(x,f)=>bell(x,f,.035,.7))},roll:t=>{noi(t,.42,.12,'bandpass',420,{to:260,a:.06,q:.9});for(let i=0;i<5;i++)noi(t+i*.075,.02,.08,'highpass',2600)},
  turnTube:t=>{metal(t,.13,560);tick(t+.05,.08)},step:t=>{stone(t,.3);wood(t+.05,.14,260)},
  ...Object.fromEntries(['C5','D5','E5','G5','A5'].map((n,i)=>['bell'+i,t=>bell(t,N[n],.2,1.6)])),
  // 화면 조작
  tap:t=>{wood(t,.11,900)},
  open:t=>{paper(t,.12);osc(t+.03,N.E5,.12,.035,{type:'triangle'})},
  close:t=>{paper(t,.09);osc(t,N.C5,.1,.025,{type:'triangle',to:N.G4})},
  peek:t=>{paper(t,.07)},
  roar:t=>{osc(t,150,1.0,.34,{type:'sawtooth',to:52,glide:.85,a:.07,lp:620});osc(t+.02,97,1.1,.3,{type:'square',to:38,glide:.9,a:.09,lp:420});noi(t,1.0,.3,'bandpass',520,{to:170,q:1.2,a:.08})},
  deny:t=>{osc(t,185,.11,.13,{type:'square',lp:900});osc(t+.13,147,.17,.13,{type:'square',lp:800})},
  select:t=>{tick(t,.09);osc(t,N.A5,.09,.05,{type:'triangle'})},
  // 내 차례와 알림
  start:t=>{run(t,[N.C4,N.G4,N.C5,N.E5],.12,(x,f)=>bell(x,f,.09,1.1));tick(t,.12);tick(t+.24,.12,0)},
  turn:t=>{bell(t,N.G5,.1,1);bell(t+.13,N.C6,.12,1.4)},
  alert:t=>{for(const x of[0,.17,.34])brass(t+x,N.D4,.09,.09);thud(t,.3,110)},
  award:t=>{run(t,[N.E5,N.G5,N.B5],.08,(x,f)=>bell(x,f,.08,.8))},
  // 기본 행동
  move:t=>{wood(t,.3,430);wood(t+.17,.24,380)},
  coins:t=>{coin(t,.11);coin(t+.08,.1);coin(t+.17,.12);noi(t,.25,.03,'highpass',6500)},
  draw:t=>{paper(t,.2);paper(t+.14,.2)},
  clean:t=>{for(let i=0;i<6;i++)bub(t+i*.05,.09,420+R()*500);whoosh(t,.5,.05,900,5000);bell(t+.3,N.E6,.05,.9)},
  bid:t=>{coin(t,.09,.8);stone(t+.1,.42);thud(t+.1,.35,150)},
  end:t=>{tick(t,.2);tick(t+.2,.2,0);osc(t+.2,N.G4,.3,.05,{type:'triangle',to:N.D4})},
  // 연출: 카드
  cast:(t,k,e)=>{whoosh(t,.5*k,.13,500,2600);paper(t+.38*k,.2);const y=e?.ty;if(y==='방해'){brass(t+.45*k,N.D3,.5,.09);osc(t+.45*k,N.D3*1.414,.5,.06,{type:'sawtooth',lp:700})}else if(y?.includes('방어')){metal(t+.45*k,.1,420)}else run(t+.45*k,[N.C5,N.E5,N.A5],.07,(x,f)=>bell(x,f,.07,.9))},
  round:(t,k,e)=>{for(let i=0;i<4;i++)tick(t+i*.16*k,.13,i%2);bell(t+.1,N.C4,.15,2.4);if(e?.e!=null)S.open_(t+.62*k,k);else bell(t+.6*k,N.G4,.12,2)},
  open_:(t,k)=>{for(let i=0;i<9;i++)link(t+i*.055*k,.09);noi(t,.55*k,.16,'lowpass',500,{a:.05});thud(t+.58*k,.35,100);run(t+.6*k,[N.G4,N.C5,N.E5],.06,(x,f)=>bell(x,f,.07,1.2))},
  hit:(t,k)=>{whoosh(t+.36*k,.3*k,.12,400,3000);zap(t+.66*k,.26,.34);stone(t+.82*k,.5);thud(t+.8*k,.6,120);for(let i=0;i<5;i++)stone(t+(.95+i*.07)*k,.16)},
  lock:(t,k)=>{for(let j=0;j<2;j++)for(let i=0;i<8;i++)link(t+(.32+j*.17+i*.025)*k,.13);metal(t+.88*k,.38,230);thud(t+.88*k,.45,110)},
  jail:(t,k)=>{noi(t+.36*k,.26*k,.12,'bandpass',900,{to:300,a:.03});metal(t+.64*k,.46,170);boom(t+.64*k,.34);for(const x of[.75,.85])metal(t+x*k,.09,430)},
  freeze:(t,k)=>{whoosh(t+.3*k,.6*k,.09,6000,1500);for(let i=0;i<13;i++)ice(t+(.36+i*.05+R()*.03)*k,.09);noi(t+.4*k,.5,.09,'highpass',5500);osc(t+.5*k,1400,.8,.04,{to:350})},
  rob:(t,k)=>{for(let i=0;i<8;i++)tick(t+(.35+i*.07-i*i*.002)*k,.17,i%2);whoosh(t+.6*k,.6*k,.2,2600,300);osc(t+.95*k,N.A4,.4,.1,{type:'triangle',to:N.A3})},
  plunder:(t,k)=>{for(let i=0;i<5;i++){coin(t+(.58+i*.11)*k,.12,1-i*.05)}whoosh(t+.6*k,.7*k,.12,1800,500);osc(t+1.1*k,N.E4,.3,.07,{type:'square',lp:900,to:N.C4})},
  forget:(t,k)=>{paper(t+.32*k,.16);noi(t+.7*k,.9*k,.17,'bandpass',900,{q:.6,a:.12});for(let i=0;i<16;i++)noi(t+(.74+R()*.8)*k,.012,.18*R()+.05,'highpass',2600)},
  trans:(t,k)=>{for(let i=0;i<14;i++)bub(t+(.4+i*.07)*k,.13,150+R()*260);osc(t+.4*k,110,1.1,.12,{type:'sawtooth',lp:380,to:70});noi(t+.4*k,1,.07,'lowpass',600,{a:.2})},
  bomb:(t,k)=>{noi(t,.5*k,.13,'highpass',4000);for(let i=0;i<5;i++)tick(t+i*.1*k,.16,1);boom(t+.58*k,.8);for(let i=0;i<8;i++)stone(t+(.75+R()*.7)*k,.14)},
  push:(t,k)=>{whoosh(t+.3*k,.35*k,.2,300,1500);thud(t+.68*k,.6,140);wood(t+.85*k,.3,330);wood(t+.98*k,.22,300)},
  block:(t,k)=>{for(let i=0;i<14;i++)link(t+(.26+i*.024)*k,.12);metal(t+.8*k,.4,260);stone(t+.8*k,.3)},
  guard:(t,k)=>{whoosh(t+.4*k,.28*k,.12,500,2200);metal(t+.67*k,.42,392);bell(t+.68*k,N.G4,.13,2);bell(t+.68*k,N.D5,.09,1.8)},
  fort:(t,k)=>{for(let i=0;i<4;i++)stone(t+(.3+i*.11)*k,.34);thud(t+.72*k,.5,120);metal(t+.74*k,.2,330);bell(t+.76*k,N.C5,.09,1.3)},
  seize:(t,k,e)=>{const a=e?.v>=0?1.11:.69;whoosh(t+(a-.38)*k,.38*k,.2,700,2600);thud(t+a*k,.65,115);stone(t+a*k,.35);for(let i=0;i<4;i++)noi(t+(a+.1+i*.08)*k,.05,.08,'bandpass',1200,{q:.7});brass(t+(a+.1)*k,N.G4,.12,.1);brass(t+(a+.26)*k,N.C5,.4,.12)},
  // 연출: 시간
  warp:(t,k)=>{osc(t+.2*k,70,1.3*k,.22,{to:300,a:.3});whoosh(t+.25*k,1.25*k,.26,180,4200);for(let i=0;i<22;i++)tick(t+(1.5+1.9*Math.pow(i/22,.62))*k,.10+.06*i/22,i%2);noi(t+1.45*k,1.95*k,.13,'bandpass',500,{to:2800,a:.5*k,q:.7});pad(t+1.5*k,[N.D3,N.A3,N.E4],2*k,.022);osc(t+1.5*k,220,1.9*k,.05,{to:880,a:.8*k,type:'triangle'});noi(t+3.45*k,.3,.24,'highpass',2000,{to:500});thud(t+4.85*k,.6,120);wood(t+4.86*k,.3,300);run(t+4.95*k,[N.A4,N.D5,N.A5],.08,(x,f)=>bell(x,f,.09,1.5))},
  exile:(t,k)=>{brass(t,N.D3,.3,.13);S.warp(t+.05,k);osc(t+.2*k,900,1,.09,{type:'sawtooth',to:120,lp:1600})},
  rule:(t,k)=>{thud(t+.3*k,.3,140);whoosh(t+.35*k,.3*k,.16,600,2000);thud(t+.64*k,.65,100);run(t+.95*k,[N.C4,N.G4,N.C5],.12,(x,f)=>brass(x,f,.14,.12));for(const f of[N.C5,N.E5,N.G5])brass(t+1.34*k,f,.75,.075);for(let i=0;i<9;i++)bell(t+(1.1+R()*.8)*k,1800+R()*2600,.035,.6);bell(t+1.34*k,N.C6,.1,2)},
  revise:(t,k)=>{pad(t,[N.C3,N.G3,N.D4],3.6*k,.026);thud(t+.75*k,.45,110);for(let i=0;i<9;i++){bell(t+(.8+i*.19)*k,[N.D4,N.E4,N.G4,N.A4,N.C5,N.D5,N.E5,N.G5,N.A5][i],.075,1.1);noi(t+(.8+i*.19)*k,.16,.06,'bandpass',1200+i*420,{q:2,a:.05})}for(let i=0;i<10;i++)tick(t+(.8+i*.17)*k,.08,i%2)},
  protect:(t,k)=>{S.guard(t,k);run(t+.7*k,[N.C5,N.G5,N.C6],.1,(x,f)=>bell(x,f,.08,1.8))},
  stasis:(t,k)=>{S.freeze(t,k);for(let i=0;i<8;i++)tick(t+(.2+i*.1+i*i*.022)*k,.18-.015*i,i%2)},
  restore:(t,k)=>{for(let i=0;i<20;i++)tick(t+(1.35-1.3*Math.pow(i/20,.6))*k,.12,i%2);whoosh(t,1.4*k,.2,3200,500);run(t+.1*k,[N.A5,N.E5,N.C5,N.A4,N.E4],.2*k,(x,f)=>osc(x,f,.18,.08,{a:.14,type:'triangle'}));bell(t+1.45*k,N.A4,.14,1.8)},
  retile:(t,k,e)=>{const n=e?.ks?.length||6;for(let i=0;i<n;i++){whoosh(t+(.2+i*.09)*k,.16,.07,900,2200);stone(t+(.56+i*.09)*k,.42)}bell(t+(.7+n*.09)*k,N.E5,.08,1)},
  neutral:(t,k,e)=>{const n=Math.max(1,e?.ks?.length||1);for(let i=0;i<n;i++){osc(t+(.3+i*.3)*k,N.G4,.42,.13,{type:'sawtooth',to:N.G3*.7,lp:1100});noi(t+(.3+i*.3)*k,.3,.1,'lowpass',1600,{to:200});stone(t+(.36+i*.3)*k,.24)}},
  butterfly:(t,k)=>{for(let i=0;i<20;i++)noi(t+i*.075*k,.03,.06+.04*(i%2),'bandpass',1500,{q:.8,a:.012});run(t+.2*k,[N.E6,N.C6,N.G5,N.B5,N.E6,N.G6],.21*k,(x,f)=>bell(x,f,.05,.9))},
  gift:(t,k)=>{osc(t,900,.42*k,.05,{to:260});thud(t+.48*k,.42,150);run(t+.55*k,[N.C5,N.E5,N.G5,N.C6,N.E6],.075,(x,f)=>bell(x,f,.085,1.1));for(let i=0;i<4;i++)coin(t+(.7+i*.08)*k,.06)},
  flow:(t,k)=>{noi(t+.3*k,1.1*k,.3,'lowpass',400,{to:1800,a:.5*k});noi(t+.7*k,.9*k,.16,'bandpass',2600,{to:700,a:.2});for(let i=0;i<10;i++)bub(t+(.6+R()*1.1)*k,.09,260+R()*500);osc(t+.4*k,330,1.2*k,.06,{to:110,type:'triangle'})},
  split:(t,k)=>{zap(t+.24*k,.2,.24);glass(t+.27*k,.15);boom(t+.27*k,.35);run(t+.35*k,[N.C5,N.E5,N.G5],.1,(x,f)=>bell(x,f,.09,1.6));run(t+.4*k,[N.D4+8,N.F5-6,N.A5],.1,(x,f)=>bell(x,f*1.003,.06,1.6))},
  cataclysm:(t,k)=>{noi(t,2*k,.3,'lowpass',140,{a:.4*k});osc(t,48,2*k,.32,{a:.3,to:36});boom(t+.62*k,.55);for(let i=0;i<5;i++){thud(t+(.75+i*.2)*k,.4,90+i*14);stone(t+(.78+i*.2)*k,.32);whoosh(t+(.62+i*.2)*k,.16,.08,700,1900)}brass(t+1.75*k,N.D3,.9,.12);brass(t+1.75*k,N.D3*1.2,.9,.08)},
  collapse:(t,k)=>{noi(t,1.6*k,.16,'lowpass',170,{a:.5});for(const[i,x]of[.88,1.22,1.56].entries()){noi(t+x*k,.06,.35+.1*i,'highpass',1800);for(let j=0;j<5;j++)noi(t+(x+.03+R()*.14)*k,.014,.2,'bandpass',2200+R()*2500,{q:3});stone(t+x*k,.3)}glass(t+1.92*k,.34);boom(t+1.92*k,.7);noi(t+2.4*k,1*k,.2,'bandpass',3000,{to:120,a:.12,q:1.2});osc(t+2.4*k,520,1*k,.11,{to:38});thud(t+3.45*k,.6,70)},
  boost:(t,k)=>{for(let i=0;i<14;i++)tick(t+Math.pow(i/14,.65)*.75*k,.14,i%2);osc(t+.05,N.C4,.7*k,.07,{to:N.C6,type:'triangle',a:.1});bell(t+.72*k,N.C6,.12,1);bell(t+.82*k,N.E6,.1,1)},
  pure:(t,k)=>{for(let i=0;i<15;i++)bub(t+(.2+i*.055)*k,.08,380+R()*800);noi(t+.2*k,.9*k,.07,'bandpass',1800,{to:5200,a:.3,q:.7});run(t+.5*k,[N.G5,N.C6,N.E6,N.G6],.11,(x,f)=>bell(x,f,.06,1.4))},
  gain:(t,k,e)=>{const n=Math.min(12,e?.n||5);for(let i=0;i<n;i++)coin(t+(.42+i*.07)*k,.12);noi(t+.4*k,.5,.04,'highpass',6500);bell(t+(.5+n*.07)*k,N.G5,.08,.8)},
  lost:(t,k)=>{osc(t,420,1.9*k,.16,{to:46,type:'triangle'});pad(t,[N.D3*.5,N.A3*.5,N.D3*1.06],2.4*k,.045);noi(t,1.9*k,.12,'bandpass',900,{to:160,a:.3,q:.8});for(const x of[.5,1,1.5])bell(t+x*k,N.D4*.94,.05,1.4)},
  rest:(t,k)=>{for(let i=0;i<4;i++)tick(t+i*.35*k,.13,i%2);pad(t,[N.D3,N.A3*.94],1.5*k,.024)},
  return:(t,k)=>{whoosh(t,.9*k,.22,250,3600);osc(t+.1*k,180,.8*k,.09,{to:720,type:'triangle',a:.3});thud(t+1.35*k,.55,125);run(t+1.4*k,[N.C5,N.G5,N.C6],.09,(x,f)=>bell(x,f,.1,1.6))},
  // 연출: 업적과 마무리
  feat:(t,k)=>{whoosh(t+.2*k,.36*k,.12,500,1800);metal(t+.56*k,.2,520);run(t+.62*k,[N.G4,N.C5,N.E5],.13,(x,f)=>brass(x,f,.15,.12));for(const f of[N.C5,N.E5,N.G5])brass(t+1.05*k,f,1,.08);for(let i=0;i<12;i++)bell(t+(1+R()*1.2)*k,1700+R()*3000,.03,.7)},
  mission:(t,k)=>{metal(t+.56*k,.16,470);run(t+.6*k,[N.F4,N.A4,N.C5,N.F5],.12,(x,f)=>brass(x,f,.16,.11));bell(t+1.08*k,N.F5,.13,2.4);bell(t+1.08*k,N.C6,.09,2.2)},
  family:(t,k)=>{run(t+.5*k,[N.C5,N.D5,N.E5,N.G5,N.A5,N.C6],.09,(x,f)=>bell(x,f,.1,1.5));pad(t+.5*k,[N.C4,N.E4,N.G4],1.5*k,.03)},
  goal:(t,k)=>{paper(t+.1*k,.2);stone(t+.98*k,.32);paper(t+1.1*k,.24);run(t+1.3*k,[N.C5,N.E5,N.G5,N.C6],.11,(x,f)=>bell(x,f,.11,1.8));for(const f of[N.C4,N.G4,N.E5])brass(t+1.75*k,f,1,.075)},
  honor:(t,k)=>{whoosh(t+.2*k,.36*k,.14,420,2200);metal(t+.56*k,.24,430);thud(t+.56*k,.3,110);run(t+.66*k,[N.C4,N.G4,N.C5,N.E5,N.G5],.12,(x,f)=>brass(x,f,.18,.11));for(const f of[N.C4,N.E4,N.G4,N.C5])brass(t+1.34*k,f,1.3,.07);for(let i=0;i<18;i++)bell(t+(1.3+R()*1.4)*k,1500+R()*3400,.03,.8)},
  // 상자 뚜껑이 미끄러져 열리고 빛이 새어 나온다
  box:(t,k)=>{noi(t+.72,.62,.2,'bandpass',900,{to:2100,q:.7,a:.12});noi(t+.75,.5,.1,'highpass',3200,{a:.1});thud(t+1.36,.24,150);whoosh(t+1.3,1.2,.2,260,1800);run(t+1.55,[N.C5,N.E5,N.G5,N.C6,N.E6,N.G6],.24,(x,f)=>bell(x,f,.07,1.8));pad(t+1.5,[N.C4,N.E4,N.G4,N.C5],2.2,.035);whoosh(t+2.9,.9,.26,300,3600);bell(t+3.55,N.C4,.2,2.6)},
  finale:(t,k)=>{bell(t,N.C3*.75,.3,3.4,[[1,1],[1.49,.7],[2.01,.6],[2.7,.45],[3.9,.3],[5.2,.2]]);boom(t,.35);bell(t+1.1*k,N.C3*.75,.24,3,[[1,1],[1.49,.7],[2.01,.6],[2.7,.45],[3.9,.3]]);for(let i=0;i<6;i++)tick(t+(.5+i*.25)*k,.1,i%2)}
 };
 const ready=()=>{if(!volume||document.hidden)return false;try{if(!ac)init();if(ac.state==='suspended'){ac.resume()}return ac.state!=='closed'}catch{return false}};
 function play(n,o={}){
  if(!S[n]||!ready())return;const now=performance.now();if(now-(last[n]||0)<70)return;last[n]=now;if(n!=='tap')lastAny=now;
  const b=bus,vol=(o.v??1)*(LOUD[n]||1);if(vol!==1){const g=ac.createGain();g.gain.value=vol;g.connect(b);bus=g}
  try{S[n](ac.currentTime+.012+(o.delay||0),1/(o.speed||1),o.e)}catch(e){console.error(e)}bus=b
 }
 const LOUD={jail:.55,lock:.65,guard:.6,protect:.6,block:.62,bomb:.8,collapse:.8,tap:2.6,open:2.2,close:2,peek:2.2,select:3.2,deny:1.5,roar:1.2,start:1.7,turn:1.7,alert:1.9,award:1.5,move:1.7,coins:1.7,draw:2,clean:2.2,bid:1.4,end:2.2,cast:1.5,rob:1.7,trans:1.6,freeze:1.4,stasis:1.4,butterfly:2,flow:2,lost:1.7,rest:2,neutral:1.6,restore:1.4,pure:1.5,plunder:1.3,forget:1.6,gain:1.4,boost:1.5};
 const nameOf=e=>e.t==='curse'?e.kind:e.t==='open'?'open_':e.t==='guard'&&e.set?'fort':e.t==='ward'?'guard':e.t;
 return{
  play,scene:(e,speed=1,o={})=>play(nameOf(e),{...o,speed,e:e.t==='cast'?{...e,ty:D.find(d=>d.key===e.c)?.type}:e}),
  // 장면을 건너뛰면 남은 소리도 바로 줄인다
  cut(){if(!ac)return;const b=bus;b.gain.cancelScheduledValues(ac.currentTime);b.gain.setTargetAtTime(0,ac.currentTime,.035);setTimeout(()=>b.disconnect(),400);newBus()},
  tap(){setTimeout(()=>{if(performance.now()-lastAny>60)play('tap')},25)},
  // 브라우저가 소리를 허용할 때만 낸다. 막혀 있으면 나중에 뒤늦게 나지 않도록 넘어간다
  box(at=0){try{if(!volume)return;if(!ac)init();ac.resume();setTimeout(()=>{if(ac.state==='running'&&Intro.on)play('box',{delay:Math.max(-.01,-at)})},50)}catch{}},
  unlock(){if(volume)try{if(!ac)init();if(ac.state==='suspended')ac.resume()}catch{}},
  names:()=>Object.keys(S),_test:(c,n,e)=>{const keep=[ac,out,rev,bus,noiseBuf];init(c);{const g=ac.createGain();g.gain.value=LOUD[n]||1;g.connect(bus);bus=g}S[n](.02,1,e);[ac,out,rev,bus,noiseBuf]=keep}
 }
})();
for(const t of['pointerdown','touchend','keydown'])document.addEventListener(t,()=>SFX.unlock(),{capture:true,passive:true});
document.addEventListener('click',e=>{const b=e.target.closest?.('button,summary,a');if(b&&!b.disabled)SFX.tap()},true);
document.addEventListener('change',e=>{if(e.target.matches?.('select,input[type=number]'))SFX.play('select')},true);
