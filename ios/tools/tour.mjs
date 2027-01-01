// node ios/tools/tour.mjs [short | sync]  ->  the steps for a simulator run, as JSON (see Jawz/SelfCheck.swift)
// Each step: a bit of script to run in the page, how long to wait before the picture is taken, and whether to turn the device first.
const till = (test, s = 60) => `{const t=performance.now();while(!(${test})){if(performance.now()-t>${s * 1000})throw new Error('waited ${s} s for '+${JSON.stringify(test)});await new Promise(r=>setTimeout(r,100))}}`;
const rest = s => `await new Promise(r=>setTimeout(r,${s * 1000}));`;
// frames actually drawn over two seconds, the longest wait between two, and where the page stands
const pace = `let n=0,go=true,w=0,l=performance.now();const f=()=>{n++;const q=performance.now();w=Math.max(w,q-l);l=q;if(go)requestAnimationFrame(f)};requestAnimationFrame(f);const t0=performance.now();${rest(2)}go=false;const fps=+(n/((performance.now()-t0)/1000)).toFixed(1);`;
const tell = `if(app.view.G.gl.isContextLost())throw new Error('the graphics are gone');return JSON.stringify({fps,worst:Math.round(w),sec:document.body.dataset.sec,scale:app.scale().map(v=>+(+v).toFixed(2)),canvas:[document.getElementById('c').width,document.getElementById('c').height],size:[innerWidth,innerHeight],pet:app.care.pet&&[app.care.pet.s.name,+app.care.pet.s.L.toFixed(2),app.care.pet.s.fed],t:+app.sim.time.toFixed(1),err:app.view.G.gl.getError()})`;
const press = t => `{const b=[...document.querySelectorAll('button')].find(b=>b.textContent.trim()===${JSON.stringify(t)}&&b.offsetParent);if(!b)throw new Error('no button '+${JSON.stringify(t)}+' among '+[...document.querySelectorAll('button')].filter(b=>b.offsetParent).map(b=>b.textContent.trim()).join(' | '));b.click()}`;
const awake = `document.body.dispatchEvent(new PointerEvent('pointerdown',{pointerType:'touch',bubbles:true}));`;       // as if the screen had just been touched: the interface comes back
const open = id => awake + `{const h=[...document.querySelectorAll('.head')].find(h=>h.textContent.trim().startsWith(${JSON.stringify(id)}));if(!h)throw new Error('no section '+${JSON.stringify(id)});if(document.body.classList.contains('shut')||!h.closest('.sec').classList.contains('open'))h.click()}`;
const shut = `if(!document.body.classList.contains('shut')){const h=document.querySelector('.sec.open .head');h&&h.click()}`;
const from = (v, s = 5) => awake + shut + `app.mine();app.from(${JSON.stringify(v)});` + rest(s) + pace + tell, name = (n, L) => `app.care.adopt(${JSON.stringify(n)},'f',${L});`;
const heard = `app.snd.set(true);${till('app.snd.cx&&app.snd.cx.state==="running"', 20)}${rest(3)}const an=app.snd.cx.createAnalyser();an.fftSize=32768;app.snd.out.connect(an);${rest(1.6)}const x=new Float32Array(32768);an.getFloatTimeDomainData(x);let e=0,p=0;for(const v of x){e+=v*v;p=Math.max(p,Math.abs(v))}return JSON.stringify({state:app.snd.cx.state,rate:app.snd.cx.sampleRate,out:[+Math.sqrt(e/x.length).toFixed(4),+p.toFixed(3)]})`;
// a friend's shark as it comes in a link (src/meet.js), and time that goes by faster than it can be watched
const friend = 'AQIBhmtjY3GJTW6P7kRvokAggGiAgICAgICAgAVSw7xkaQRFbW1hAADU', skip = (test, most, d = 1) => `for(let i=0;!(${test});i++){if(i*${d}>${most})throw new Error('${most} s and not '+${JSON.stringify(test)});app.run2(${d});if(i%5===4)await new Promise(r=>setTimeout(r,0))}`, push = re => `{const b=[...document.querySelectorAll('#log button')].find(b=>${re}.test(b.textContent));if(!b)throw new Error('no button '+${JSON.stringify(re)});b.click()}`;
// the film: which line she is in, whether it can be heard, and the last scene. It goes on by the clock, but a picture from a simulator takes its time: so it is stopped
// at the end of every step, its sound included, and goes on with the next one
const says = (k, i) => `app.care.tour.line?.k===${JSON.stringify(k)}&&app.care.tour.line.i>=${i}`, on = `delete app.care.tour.step;app.snd.on=true;await app.snd.cx?.resume();`, off = `app.care.tour.step=()=>{};app.snd.on=false;await app.snd.cx?.suspend();`,
  heard_ = `const L=app.care.tour.line,said=JSON.stringify({says:L?.k,heard:!!L?.s,at:+(app.care.tour.t).toFixed(1),shows:document.querySelector('.film .cap').textContent,sound:app.snd.cx?.state});`, voice = heard_ + off + `return said`, shot = off + pace + tell, sign = till(`document.querySelector('.film .pad.on')`, 60) + rest(1.2), words = `const said=document.querySelector('.film .say').innerText.replace(/\\s+/g,' ');` + off + `return said`;
const job = k => `{const c=app.care,h=c.hire;c.games.stop?.(true);h.s.on=1;h.s.n=3;h.s.offer={k:'${k}',t:Date.now()};c.games.job='${k}';c.games.start('job',true)}` + till(`app.care.games.kind==='job'&&app.care.games.g&&!app.care.games.busy`, 60);
const long = [
  { name: 'start', js: till('window.ready===true||window.fail', 150) + `if(window.fail)throw new Error(window.fail);const g=app.view.G.gl,x=g.getExtension('WEBGL_debug_renderer_info');await document.fonts.ready;` + rest(2) + pace + `return JSON.stringify({fps,app:{...JAWZ,kept:Object.keys(JAWZ.kept)},origin:location.origin,safe:isSecureContext,gl:x?g.getParameter(x.UNMASKED_RENDERER_WEBGL):'',ext:['EXT_color_buffer_float','EXT_color_buffer_half_float','OES_texture_float_linear','EXT_texture_filter_anisotropic'].filter(k=>g.getExtension(k)),err:g.getError(),lost:g.isContextLost(),inset:['top','right','bottom','left'].map(k=>{const d=document.createElement('i');d.style.cssText='position:fixed;padding-top:env(safe-area-inset-'+k+')';document.body.append(d);const v=getComputedStyle(d).paddingTop;d.remove();return v}),fonts:[...document.fonts].map(f=>f.status),size:[innerWidth,innerHeight,devicePixelRatio],hand:document.body.classList.contains('hand'),files:performance.getEntriesByType("resource").length,rehearsed:app.rehearsed,took:Math.round(performance.now()),agent:navigator.userAgent})` },
  { name: 'named', js: `document.getElementById('name').value='Ida';document.getElementById('name').dispatchEvent(new Event('input',{bubbles:true}));` + press('Meet the pup') + till(`app.care.pet`, 5) + rest(9) + pace + tell },
  // the welcome film, which is offered by itself, from beginning to end and in real time. Only what waits for her goes by faster than it can be watched
  { name: 'offer', js: `app.snd.set(true);` + till(`document.querySelector('.film .opt .big')`, 25) + rest(1) + `return document.querySelector('.film').innerText.replace(/\\s+/g,' ')` },
  { name: 'film', js: till(`document.querySelector('.film .opt .big')`, 40) + rest(0.6) + press('Start the film') + till(`app.care.tour.reel.buf`, 30) + till(says('title', 2), 60) + rest(1.6) + shot },
  { name: 'film-hello', js: on + till(says('hello', 2), 40) + rest(0.5) + voice },
  { name: 'film-touch', js: on + till(`app.care.tour.want_&&app.care.tour.line?.i>0`, 40) + rest(1) + words },
  { name: 'film-teeth', js: on + `app.care.tour.want_.help();` + till(says('touched', 1), 30) + rest(1.2) + voice },
  { name: 'film-moods', js: on + till(says('same', 2), 60) + rest(1.2) + voice },
  { name: 'film-dinner', js: on + till(`app.care.tour.want_&&app.care.tour.stamps===1`, 40) + rest(1.5) + `app.care.tour.want_.help();` + rest(0.3) + skip('app.care.tour.got', 120, 0.5) + till(says('fed', 0), 20) + rest(0.5) + voice },
  { name: 'film-light', js: on + till(`app.care.lit&&app.care.tour.want_`, 60) + rest(2) + shot },
  { name: 'film-hoops', js: on + `app.care.tour.want_.help();` + skip(says('played', 0), 120, 0.2) + till(`app.care.games.on&&app.care.games.g`, 60) + rest(2.5) + pace + tell },
  { name: 'film-gate', js: skip('!app.care.games.on', 200, 0.5) + till(`app.care.tour.want_&&app.care.tour.stamps===4`, 60) + rest(1.5) + shot },
  { name: 'film-seals', js: on + `app.care.tour.want_.help();` + till(says('seals', 1), 60) + rest(0.5) + voice },
  { name: 'film-ask', js: on + till(`document.querySelectorAll('.film .opt button').length===3`, 60) + rest(0.6) + words },
  { name: 'film-ring', js: on + press('Forever, it’s an app') + till(`[...document.querySelectorAll('.film .opt button')].some(b=>b.textContent==='No, thank you')`, 60) + rest(0.6) + words },
  { name: 'film-license', js: on + press('No, thank you') + sign + words },
  { name: 'film-jaws', js: on + `{const e=document.querySelector('.film .pad'),r=e.getBoundingClientRect(),P=(t,k)=>e.dispatchEvent(new PointerEvent(t,{pointerId:1,pointerType:'touch',isPrimary:true,bubbles:true,clientX:r.x+r.width*(0.1+0.8*k),clientY:r.y+r.height*(0.55+0.25*Math.sin(k*20))}));e.setPointerCapture=()=>{};P('pointerdown',0);for(let k=0.02;k<=1;k+=0.02)P('pointermove',k);P('pointerup',1)}` + till(`document.querySelector('.film .jaws.near')`, 40) + rest(0.7) + voice },
  { name: 'film-inside', js: on + till(says('inside', 2), 40) + rest(1) + voice },
  { name: 'film-end', js: on + till(`document.querySelector('.film .end_')`, 60) + rest(1) + pace + tell },
  { name: 'film-over', js: press('On to Ida') + till('!app.care.tour.on', 20) + rest(3) + `const L=JSON.parse(JAWZ.kept['jawz.card']);if(!L.pic||!L.sign.length||!JAWZ.kept['jawz.film'])throw new Error('no license');return [L.name,L.no,L.date,L.pic&&L.pic.length,document.getElementById('note').textContent]` },
  { name: 'feed', js: open('Feed') + rest(1.2) + `return document.getElementById('body').getBoundingClientRect().height/innerHeight` },
  { name: 'fed', js: `app.care.feed();` + till(`app.care.pet.s.fed>0`, 90) + rest(0.4) + pace + tell },
  ...['Play', 'Learn', 'Tank', 'Family', 'Growth'].map(s => ({ name: s.toLowerCase(), js: open(s) + rest(2) + `return +(document.getElementById('body').getBoundingClientRect().height/innerHeight).toFixed(2)` })),
  ...['her', 'close', 'reef', 'tank', 'hall'].map(v => ({ name: 'from-' + v, js: from(v) })),
  { name: 'menu', js: awake + `document.getElementById('more').click();` + rest(0.6) + `return [...document.querySelectorAll('#rest button')].filter(b=>b.offsetParent).map(b=>b.textContent).join(' | ')` },
  { name: 'log', js: `document.getElementById('more').click();app.care.keeper.log(true);` + rest(0.8) + `return document.getElementById('log').innerText.length` },
  { name: 'log-water', js: `const l=document.getElementById('log');l.scrollTop=l.scrollHeight*0.45;` + rest(0.4) + `return 1` },
  { name: 'notify', js: `app.care.keeper.log(true,'notify');` + rest(0.8) + `return 1` },
  { name: 'what', js: `app.care.keeper.log(false);document.getElementById('what').click();` + rest(0.8) + `return 1` },
  { name: 'sound', js: `document.querySelector('#about .x').click();` + heard },
  { name: 'saved', js: `app.down();` + rest(0.5) + `return JSON.stringify([Object.entries(JAWZ.kept).map(([k,v])=>[k,v&&v.length]),app.care.pet.ahead()])` },
  // the tour: the eye goes from one thing to the next, and says what each is
  { name: 'sights', js: awake + shut + `app.mine();app.from('tour');` + till(`document.querySelector('#plate.show')`, 90) + rest(3) + pace + `if(!app.sights.on)throw new Error('no tour');return JSON.stringify([fps,app.sights.shot.id,document.querySelector('#plate').innerText.replace(/\\s+/g,' '),document.body.className])` },
  { name: 'sights-next', js: press('Next') + rest(1) + till(`document.querySelector('#plate.show')`, 90) + rest(3) + pace + `return JSON.stringify([fps,app.sights.shot.id,document.querySelector('#plate').innerText.replace(/\\s+/g,' ')])` },
  { name: 'sights-her', js: `app.sights.go(app.sights.her());` + rest(1) + till(`document.querySelector('#plate.show')`, 90) + rest(4) + pace + tell },
  { name: 'sights-over', js: open('Feed') + rest(1.5) + `if(app.sights.on||document.body.classList.contains('touring'))throw new Error('the tour goes on');return document.body.className` },
  // some days with Miss Herring: asked for, hired, and what she has to tell
  { name: 'away', js: open('Growth') + rest(0.6) + press('I’ll be away') + till(`document.querySelectorAll('.film.chat .opt button').length===4`, 20) + rest(5) + `return document.querySelector('.film').innerText.replace(/\\s+/g,' ')` },
  { name: 'hired', js: press('4 days') + till(`!document.querySelector('.film.chat')`, 40) + rest(1) + pace + tell },
  { name: 'report', js: `{const c=app.care;c.eco.side(c.pet,3.2*86400)}` + open('Growth') + rest(0.6) + press('I’m back') + till(`document.querySelector('.film .rep')`, 10) + rest(5) + `return document.querySelector('.film').innerText.replace(/\\s+/g,' ')` },
  { name: 'thanks', js: press('Thank you!') + till(`!document.querySelector('.film.chat')`, 40) + rest(1) + `const p=app.care.pet;if(p.s.sit||!p.s.sat)throw new Error('she is still there');return JSON.stringify([+p.s.L.toFixed(3),+p.fat.toFixed(3),document.getElementById('note').textContent])` },
  { name: 'grown', js: name('Ida', 4) + rest(8) + pace + tell },
  { name: 'race', js: `app.care.games.start('race');` + rest(1.5) + `app.care.games.hold=true;` + rest(3) + pace + tell },
  { name: 'race-night', js: `app.care.dim(true);` + rest(4) + pace + tell },
  { name: 'leap', js: `app.care.games.stop();app.care.dim(false);` + rest(3) + `app.care.games.start('leap');` + rest(2.5) + `app.care.games.grip(true);app.run2(6);` + rest(2) + pace + tell },
  // how long she follows the board before she sees through it is up to her, so there may have to be a second try
  { name: 'leaping', js: `const M=app.care.games;for(let k=0;k<5&&!M.g?.told;k++){if(M.end||!M.on){M.stop(true);M.start('leap',true);app.run2(1.5);M.grip(true);app.run2(5)}M.grip(false);for(let i=0;i<450&&!M.g.told&&!M.end;i++){app.run2(0.1);if(i%5===4)await new Promise(r=>setTimeout(r,0))}}if(!M.g?.told)throw new Error('no leap in five');return M.g.nose` },
  { name: 'leapt', js: rest(0.4) + skip('app.care.games.end', 60) + rest(0.6) + `return document.querySelector('.end').innerText` },
  { name: 'postcard', js: press('Postcard') + till(`document.querySelector('#post img')`, 20) + rest(1) + `return 1` },
  { name: 'book', js: `[...document.querySelectorAll('#post button')].at(-1)?.click();app.care.games.stop();app.care.keeper.log(true,'best');` + rest(1) + `return document.getElementById('log').innerText.slice(0,300)` },
  { name: 'wash', js: `app.care.keeper.log(false);const F=app.care.drift;F.still=99;F.s.n=0;F.s.next=Date.now()+1e9;F.come('barrel');` + rest(1) + skip('app.care.drift.has("barrel")', 60) + rest(1.5) + pace + tell },
  { name: 'towing', js: skip('app.care.mind.toys.drift.barrel.held>3', 200) + rest(0.5) + pace + tell },
  { name: 'crate', js: `const D=app.care.mind.toys.drift,q=app.care.ahead(3);D.loose();D.barrel=null;app.care.drift.s.next=Date.now()+1e9;app.care.drift.lay('crate');app.care.drift.s.here='crate';` + rest(1) + `app.care.shadowOf(D.crate);` + rest(4) + pace + tell },
  { name: 'ducks', js: `app.care.mind.toys.drift.burst(2);` + rest(1.6) + pace + tell },
  { name: 'letter', js: `const F=app.care.drift;F.lay('bottle');F.s.here='bottle';` + rest(1) + `app.care.shadowOf(app.care.mind.toys.drift.bottle);` + rest(3) + `return 1` },
  { name: 'read', js: `app.care.drift.open();` + rest(1) + `return document.getElementById('log').innerText.slice(0,300)` },
  // the seals of the island: one on its rock, and the same one on its way in
  { name: 'island', js: `app.care.keeper.log(false);const W=app.care.eco.web,C=app.sim.hunt.wild;W.n.seal=4;W.s.web.stay.seal=1e9;C.fresh=true;C.beat=0;app.run2(1.5);if(C.mine.length!==4)throw new Error(C.mine.length+' seals');app.care.shadowOf(C.mine[0]);` + rest(5) + pace + tell },
  { name: 'dive', js: `const C=app.sim.hunt.wild,s=C.mine[0];C.calm=()=>true;s.next=0.1;` + skip(`app.sim.hunt.wild.mine[0].st==='swim'`, 30) + `delete C.calm;` + rest(2.5) + pace + tell },
  { name: 'friend', js: name('Ida', 4.7) + rest(3) + `JAWZ.visit('${friend}');` + till(`document.querySelector('#log.open')`, 8) + rest(1.2) + `return document.getElementById('log').innerText.slice(0,200)` },
  { name: 'visitor', js: push('/^Let/') + rest(9) + pace + tell },
  { name: 'pups', js: `const F=app.care.family,W=app.care.eco.web;F.s.mate.met=1;W.n.seal=0;app.sim.hunt.wild.beat=0;` + skip('F.scene', 600) + skip('!F.scene', 160) + `app.care.wait();` + skip('!app.care.lapse', 40) + skip('F.scene', 90) + skip('!F.scene', 300) + `app.care.go('kin');` + rest(5) + pace + tell },
  { name: 'pup', js: `app.care.keeper.log(true,'shark:'+app.care.family.sel);` + rest(0.8) + `return document.getElementById('log').innerText.slice(0,300)` },
  { name: 'tree', js: `app.care.keeper.log(true,'tree');` + rest(0.8) + `return document.getElementById('log').innerText.slice(0,300)` },
  { name: 'whale', js: `app.care.keeper.log(false);` + name('Ida', 4) + rest(3) + `const q=app.care.ahead(3);app.care.letIn(q);` + till('app.sim.whale&&app.sim.whale.st==="float"', 40) + rest(6) + pace + tell },
  { name: 'biting', js: till('app.sim.whale.ph==="hold"&&app.sim.whale.g>4&&!(app.sim.whale.taste>0)', 220) + pace + tell },
  { name: 'simulator', js: `document.getElementById('m-sim').click();` + rest(6) + shut + pace + tell },
  { name: 'seals', js: from('seals') },
  { name: 'side-simulator', turn: 'side', js: till('innerWidth>innerHeight', 20) + rest(2) + awake + rest(1) + pace + tell },
  { name: 'side-pet', js: awake + `document.getElementById('m-pet').click();` + rest(6) + pace + tell },
  { name: 'side-feed', js: open('Feed') + rest(1.2) + `return 1` },
  { name: 'back-up', turn: 'up', js: till('innerWidth<innerHeight', 20) + rest(2) + `return JSON.stringify([innerWidth,innerHeight,document.getElementById('c').width])` },
  // a fish held out by hand; a table in the water; and a job with a camera crew, of which only the last take is made, and what the television shows of it in the evening
  { name: 'by-hand', js: name('Ida', 3) + rest(2) + `app.care.games.start('dare');` + till(`app.care.games.kind==='dare'&&app.care.games.g&&!app.care.games.busy`, 60) + rest(4) + pace + tell },
  { name: 'table', js: job('cards') + till(`app.care.games.g.tags`, 60) + rest(5) + pace + tell },
  { name: 'shoot', js: job('ski') + till(`app.care.games.g.ph==='slate'`, 60) + `{const g=app.care.games.g;g.n=2;g.take()}` + till(`app.care.games.g.ph==='come'&&app.care.games.g.s>-37.5`, 60) + `app.care.games.g.grip(true);` + till(`app.care.games.g.ph==='after'`, 40) + `const q=app.care.games.g;return JSON.stringify({cm:q.cm,lost:q.lost,out:q.out,kept:q.reel.n,best:q.reel.at,crew:!!q.boss,size:[q.reel.A.width,q.reel.A.height]})` },
  { name: 'shoot-tv', js: till(`document.querySelector('.telly')`, 40) + till(`app.care.games.g.said_`, 30) + rest(1) + `const c=document.querySelector('.telly canvas'),d=c.getContext('2d').getImageData(200,120,80,80).data;let s=0;for(let i=0;i<d.length;i+=4)s+=d[i]+d[i+1]+d[i+2];if(s/d.length<12)throw new Error('nothing on the television');return Math.round(s/d.length)` },
  { name: 'shoot-over', js: till(`document.querySelector('#game .end')`, 40) + rest(1) + `return document.querySelector('#game .end').innerText.replace(/\\s+/g,' ')` },
  // what is left for the home screen when the tank is put down
  { name: 'fin', fin: true, js: `app.care.games.stop(true);` + rest(1) + name('Ida', 3) + rest(1) + `app.down();return 'left'` },
  // one tank on several devices: a file plays iCloud (walk.py). Switched on, she writes a letter. Then an iPad has had her longer, and its books hold: a new page opens with them
  { name: 'devices', js: awake + `app.care.keeper.log(true,'far');` + rest(0.6) + `document.querySelector('#log .tick').click();` + till(`Object.keys(app.care.far.me.who).length>0`, 30) + rest(1) + `return document.getElementById('log').innerText.replace(/\\s+/g,' ')` },
  { name: 'devices-other', js: `app.care.keeper.log(false);const F=app.care.far,k={...JAWZ.kept};delete k['jawz.tank'];const p=JSON.parse(k['jawz.pet']);p.fed=777;k['jawz.pet']=JSON.stringify(p);const t=JSON.stringify({v:1,id:F.me.id,use:Math.round(F.me.use)+900,was:[],who:{pad:['iPad',Date.now()]},by:'pad',at:Date.now(),done:true,kept:k});F.mark=F.me.use;setTimeout(()=>JAWZ.came(t),1500);return t.length` },
  { name: 'devices-here', js: till(`window.app&&app.care&&app.care.pet&&app.care.pet.s.fed>=777`, 90) + rest(3) + pace + tell },
];
// on an iPad: of the film only the beginning and the end (so there is no picture of her on the license), and no turning, because the windows of iPadOS 26 take no orders about it (TouchTests turns the device itself instead)
const pick = ['start', 'named', 'offer', 'film', 'film-hello', 'film-license', 'film-jaws', 'film-end', 'film-over', 'feed', 'from-close', 'from-hall', 'log', 'what', 'sights', 'sights-next', 'sights-her', 'sights-over', 'away', 'hired', 'report', 'thanks', 'grown', 'friend', 'visitor', 'whale', 'shoot', 'shoot-tv', 'shoot-over', 'fin', 'simulator', 'seals', 'devices', 'devices-other', 'devices-here'], ipad = { // it finds the letter of the iPhone that went before it: two tanks, and a question
  devices: () => `document.getElementById('m-pet').click();` + rest(3) + `app.care.keeper.log(true,'far');` + rest(0.6) + `document.querySelector('#log .tick').click();` + till(`document.querySelector('#log .row')`, 20) + rest(0.6) + `return document.getElementById('log').innerText.replace(/\\s+/g,' ')`, 'devices-other': () => `setTimeout(()=>document.querySelector('#log .row button').click(),1500);return app.care.far.asks.pet.s.name`, 'devices-here': s => s.replace('app.care.pet.s.fed>=777', 'app.care.family.far.length>0'),
  'film-over': s => s.replace('!L.pic||', ''), 'film-license': () => on + `{const o=app.care.tour;o.skip();await new Promise(r=>setTimeout(r,2500));o.film=function*(){this.stamps=5;yield* this.finale()};o.start()}` + sign + words, log: s => s.replace("document.getElementById('more').click();", ''), sights: s => `document.querySelector('#about .x').click();` + s };
// with a browser (browser.mjs): the app is opened with the code it shows, asks, and has the same tank from then on. visit: the code comes in the way the camera hands it over
const page = `return document.getElementById('log').innerText.replace(/\\s+/g,' ')`, sync = [long[0], long[1],
  { name: 'code', visit: true, js: `app.care.tour.stop?.();app.care.tour.away?.(true);` + till(`app.care.far.q&&app.care.far.q.st==='ask'`, 60) + rest(1) + page },
  { name: 'yes', js: `if(!app.care.far.q||app.care.far.q.st==='ask')` + press('Yes') + till(`app.care.far.q&&app.care.far.q.st==='done'`, 60) + rest(1) + page },
  { name: 'both', js: rest(1) + `app.care.keeper.log(true,'far');` + rest(1) + page },
  // five minutes with her in the browser, and she is as she was left there: the page starts over with the other books
  { name: 'back', js: till(`window.app&&app.care&&(app.care.far.over||app.care.pet&&app.care.pet.s.L>=1.4095)`, 240) + rest(3) + pace + tell }];
const few = ['start', 'named', 'offer', 'by-hand', 'table', 'shoot', 'shoot-tv', 'shoot-over', 'fin'], news = long.filter(s => few.includes(s.name)).map(s => s.name === 'offer' ? { name: 'offer', js: till(`document.querySelector('.film .opt .big')`, 40) + rest(0.5) + press('Not now') + rest(2) + `return 1` } : s);
console.log(JSON.stringify(process.argv[2] === 'news' ? news : process.argv[2] === 'sync' ? sync : process.argv[2] === 'short' ? long.filter(s => pick.includes(s.name)).map(s => ({ ...s, js: (ipad[s.name] ?? (x => x))(s.js) })) : long));
