"""Somebody who presses everything, without a plan: python3 tools/press.py MINUTES SEED phone|pad|web

The page runs headless. On phone and pad it believes it is in the app (window.JAWZ), with a pretended iCloud. After every act it looks for numbers that are none, in her books,
the reef, the animals and the camera, and says what was done last. EACH= (empty) looks at every 25th act only, which is faster. Needs playwright with chromium."""
import asyncio, sys, json, subprocess, time, os, random
from playwright.async_api import async_playwright
root=os.environ.get('ROOT',os.path.dirname(os.path.dirname(os.path.abspath(__file__)))); MIN=float(sys.argv[1]); SEED=int(sys.argv[2]); KIND=sys.argv[3]; PORT=str(8700+SEED%90); HELP=open(root+'/store/shots.py').read().split('HELP = r"""')[1].split('"""')[0]+';0'
R=random.Random(SEED); W,H=dict(phone=(402,874),pad=(1032,1376),web=(1440,900))[KIND]; kept={}; er=[]; cloud={'t':None}; on={'v':False}; st={'g':None,'pages':0,'ready':False,'opening':False}; hist=[]; EACH=bool(os.environ.get('EACH','1')); lost=False
MONK=r"""
Element.prototype.setPointerCapture=()=>{};Element.prototype.releasePointerCapture=()=>{};Element.prototype.hasPointerCapture=()=>true;
window.M={ vis(e){ const r=e.getBoundingClientRect(); if(r.width<4||r.height<4||r.right<0||r.bottom<0||r.left>innerWidth||r.top>innerHeight) return false; const s=getComputedStyle(e); if(s.visibility==='hidden'||s.pointerEvents==='none'||e.disabled) return false; const x=Math.min(innerWidth-1,Math.max(1,r.left+r.width/2)),y=Math.min(innerHeight-1,Math.max(1,r.top+r.height/2)),t=document.elementFromPoint(x,y); return !!t&&(e===t||e.contains(t)||t.contains(e)); },
 all(){ return [...document.querySelectorAll('button,input,[role=switch],summary,a[href="#"]')].filter(e=>this.vis(e)); },
 pt(x,y,t,id=7){ const e=document.elementFromPoint(x,y)??document.body; const o={bubbles:true,cancelable:true,composed:true,clientX:x,clientY:y,pointerId:id,pointerType:matchMedia('(pointer:coarse)').matches?'touch':'mouse',isPrimary:id===7,button:0,buttons:t==='pointerup'?0:1}; try{ e.dispatchEvent(new PointerEvent(t,o)); }catch(x){} return e; },
 nan(o,p='',d=0,L=[]){ if(L.length>5||d>7) return L; if(typeof o==='number'){ if(!Number.isFinite(o)) L.push(p+'='+o); } else if(o&&typeof o==='object'&&!(o instanceof Node)){ if(ArrayBuffer.isView(o)){ for(let i=0;i<Math.min(o.length,4000);i++) if(!Number.isFinite(o[i])){ L.push(p+'['+i+']='+o[i]); break; } } else for(const k in o){ if(k==='last'||k==='until') continue; this.nan(o[k],p+'.'+k,d+1,L); } } return L; },
 sound(){ const c=app.care,p=c.pet; return this.nan(p?p.s:{},'pet').concat(this.nan(app.life?.eco?.web?.n??{},'n'),this.nan(app.life?.eco?.s??{},'eco'),this.nan([app.sim.tank?.p,app.sim.tank?.R,app.sim.st,app.sim.sp?.p,app.sim.P?.TL],'sim'),this.beasts(),this.nan([app.cam.pos,app.cam.az,app.cam.dist,app.cam.el,app.cam.sh,app.cam.lift,app.cam.duck,app.cam.arm,app.cam.want,app.cam.focus],'cam')); },
 beasts(){ const E=app.life?.eco,c=app.care,L=[],S=app.sim,pos=(n,q)=>{ if(!q||L.length>6) return; for(const k of ['p','v','f','at','goal','yaw','u','ph','e','L','t']) { const v=q[k]; if(v===undefined||v===null) continue; if(typeof v==='number'?!Number.isFinite(v):(Array.isArray(v)||ArrayBuffer.isView(v))&&[...v].slice(0,12).some(x=>typeof x==='number'&&!Number.isFinite(x))) L.push(n+'.'+(q.k??q.kind??'')+'.'+k+'='+(typeof v==='number'?v:[...v].slice(0,3))); } };
  const list=(n,o)=>{ if(!o) return; if(Array.isArray(o)) o.forEach((q,i)=>pos(n+i,q)); else if(typeof o==='object'&&!ArrayBuffer.isView(o)) for(const k in o){ const v=o[k]; if(Array.isArray(v)&&v.length&&typeof v[0]==='object') v.forEach((q,i)=>pos(n+'.'+k+i,q)); else if(v&&typeof v==='object'&&v.p) pos(n+'.'+k,v); } };
  list('eco.swim',E?.swim); list('eco.walk',E?.walk); list('eco',E); list('guests',E?.guests??app.life?.guests); list('hunt',S.hunt); list('wild',S.hunt?.wild); list('kin',c.family); list('toys',c.mind?.toys); list('drift',c.drift); list('shoal',app.life?.shoal); list('life',app.life); list('gulls',app.life?.gulls); list('gulls2',app.life?.birds); const f=app.cam.focus; if(f&&!Number.isFinite(f[0]+f[1]+f[2])) L.push('focus: chosen='+JSON.stringify(c.chosen&&{k:c.chosen.k,p:[...(c.chosen.p??[])].map(String),L:c.chosen.L,who:c.chosen.who})+' follow='+c.follow.on+' dir='+c.dir?.on+' F='+[...(c.follow.F??[])]+' lane='+(f===c.lane_)+' eye='+(f===c.eye)+' mark='+(f===app.sights?.mark)); return L; },
 state(){ const c=app.care; return {b:document.body.className,pet:c.pet?.s.name,dead:!!c.pet?.s.dead,L:+(c.pet?.s.L??0).toFixed(2),on:c.on,game:c.games?.on??0,tour:!!c.tour?.on,chat:!!c.tour?.chat,root:!!c.tour?.root,sights:!!app.sights?.on,page:c.keeper?.page??'',sec:document.querySelector('[aria-selected=true]')?.textContent??''}; } };0
"""
TRAP=r"""
(()=>{ const c=app.care,f=c.follow,bad=v=>!v||v.length!==3||[...v].some(x=>!Number.isFinite(x)); let said=0; const say=(w,o)=>{ if(said++<3) console.error('TRAP '+w+' '+JSON.stringify(o,(k,v)=>typeof v==='number'&&!Number.isFinite(v)?String(v):v).slice(0,900)); };
 const info=()=>{ const m=c.mind,S=app.sim; return {st:m?.st,pn:m?.pn,o:m?.o&&{k:m.o.k,p:m.o.p},p:[...S.st.p],f:[...S.st.f],v:[...S.st.v],spin:S.sp.p.slice(0,3),TL:S.P.TL,whale:!!S.whale,line:m?.toys?.line&&{p:m.toys.line.p,goal:m.toys.line.goal,gone:m.toys.line.gone},had:m?.toys?.drift?.had,time:m?.toys?.time,tank:[...S.tank.p]}; };
 const o0=f.other.bind(f); f.other=()=>{ const o=o0(); if(o&&(bad(o.p)||!Number.isFinite(o.w))) say('other',{o,...info()}); return o; };
 const s0=f.step.bind(f); f.step=dt=>{ const was=f.F&&[...f.F],a={dt,auto:f.auto,mul:f.mul,w:f.w,up:f.up,op:f.op&&[...f.op],fov:app.cam.fov,az:app.cam.az,want:{...app.cam.want}}; s0(dt); if(f.on&&(f.F&&bad(f.F)||!Number.isFinite(app.cam.want.az+app.cam.want.el+app.cam.want.dist+f.auto))) say('follow',{was,now:f.F,a,want:app.cam.want,auto:f.auto,...info()}); };
 { const S=app.sim,b=S.b,b0=b.step.bind(b),n0=S.n.step.bind(S.n),R=[]; let told=0; const ok=()=>[b.r,b.V,b.W,b.th,b.dth,b.q].every(a=>[...a].every(Number.isFinite)); const fx=a=>[...a].map(v=>Number.isFinite(v)?+v.toPrecision(5):String(v)); const snap=()=>({t:+S.time.toFixed(3),r:fx(b.r),V:fx(b.V),W:fx(b.W),q:fx(b.q),th:fx(b.th),dth:fx(b.dth),aL:fx(b.actL),aR:fx(b.actR),tau:fx(b.tau),gw:fx(b.gw),pec:fx(b.pec),sub:fx(b.sub),fl:fx(b.fl).slice(0,6),rock:!!b.byRock,raft:!!b.raft,hulk:!!b.hulk,box:b.box&&{A:b.box.A,H:b.box.H},P:{TL:S.P.TL,girth:S.P.girth,stiff:S.P.stiff,tail:S.P.tail,sink:S.P.sink,stress:S.P.stress,loss:S.P.loss},mode:S.mode,rate:S.rate,limp:b.limp,on:c.on,scrape:b.scrape});
   b.step=dt=>{ R.push(snap()); if(R.length>7) R.shift(); b0(dt); if(!ok()&&told++<2) console.error('BLOWUP '+JSON.stringify(R)); const v=Math.hypot(...b.V); if(v>40&&told++<2) console.error('TOO FAST '+v+' '+JSON.stringify(R)); }; }
 const k0=app.cam.step.bind(app.cam); app.cam.step=(dt,sim,u)=>{ const C=app.cam,b={dt,focus:C.focus&&[...C.focus],sh:C.sh&&[...C.sh],lift:C.lift,duck:C.duck,az:C.az,el:C.el,dist:C.dist,want:{...C.want},arm:C.arm,rig:!!C.rig}; k0(dt,sim,u); if(bad(C.pos)) say('camera',{b,sh:C.sh,...info()}); };
})();0
"""
TRAP2=r"""
(()=>{ const S=app.sim; let said=0; const fin=a=>[...a].every(Number.isFinite), say=(w,o)=>{ if(said++<3) console.error('TRAP2 '+w+' '+JSON.stringify(o,(k,v)=>typeof v==='number'&&!Number.isFinite(v)?String(v):v).slice(0,1800)); };
 const st=()=>{ const l=S.sl,c=S.hunt.cur; let bad=-1; for(let i=0;i<l.e.length;i++) if(!Number.isFinite(l.e[i]+l.v[i])){ bad=i; break; } return {t:S.time,mode:S.mode,rate:S.rate,g:S.g,gw:S.gw,tank:{p:S.tank.p,x:S.tank.x,v:S.tank.v,th:S.tank.th,w:S.tank.w,a:S.tank.a,goal:S.tank.goal,hum:S.tank.hum},sl:{amp:l.amp,calm:l.calm,breeze:l.breeze,G:l.G,steep:l.steep,bad},cur:Object.fromEntries(Object.entries(c).filter(([k,v])=>typeof v==='number'||Array.isArray(v)).map(([k,v])=>[k,Array.isArray(v)?v.slice(0,4):v])),shark:{p:[...S.st.p],v:[...S.st.v]}}; };
 const f0=S.sl.flow.bind(S.sl); S.sl.flow=(x,y,z,out,K)=>{ const r=f0(x,y,z,out,K); if(!fin(r)) say('flow',{x,y,z,K,r:[...r],...st()}); return r; };
 const w0=S.water.bind(S); S.water=(x,y,z,out)=>{ const r=w0(x,y,z,out); if(!fin(r)) say('water',{x,y,z,r:[...r],...st()}); return r; };
 const m0=S.moveTank.bind(S); S.moveTank=dt=>{ m0(dt); if(!fin(S.gw)||!fin(S.tank.p)) say('tank',{dt,...st()}); };
 const p0=S.sl.poke.bind(S.sl); S.sl.poke=(...a)=>{ if(!a.every(Number.isFinite)) say('poke',{a,...st()}); return p0(...a); };
 const e0=S.sl.step.bind(S.sl); S.sl.step=(...a)=>{ const b=st(); e0(...a); const c=st(); if(c.sl.bad>=0) say('slosh',{a,b,c}); };
})();0
"""
async def post(m):
    m=json.loads(m); t=m['t']
    if t=='keep':
        if m.get('v') is None: kept.pop(m['k'],None)
        else: kept[m['k']]=m['v']
    elif t=='far': on['v']=m['on']
    elif t=='letter': cloud['t']=m.get('text')
    elif t in('anew','again'): hist.append('>>> '+t); asyncio.ensure_future(openp())
    elif t=='nudge': asyncio.ensure_future(st['g'].evaluate('v=>window.JAWZ&&JAWZ.nudged&&JAWZ.nudged(v)',bool(m.get('on'))))
async def openp():
    if st['opening']: return
    st['opening']=True; st['ready']=False; old=st['g']; st['pages']+=1; await asyncio.sleep(0.3)
    cx=await st['b'].new_context(viewport=dict(width=W,height=H),**({} if KIND=='web' else dict(has_touch=True,is_mobile=True,device_scale_factor=1))); g=await cx.new_page(); g.set_default_timeout(240000)
    def err(s): er.append(s); print('ERROR',s[:9000],'\n   after',hist[-12:],flush=True)
    g.on('pageerror',lambda e:err('PE '+str(getattr(e,'stack',e))[:900])); g.on('console',lambda e:err(e.text[:9000]) if e.type=='error' else None)
    g.on('download',lambda d:asyncio.ensure_future(d.cancel()))
    if KIND!='web':
        await g.expose_function('__post',post); hello=json.dumps({'version':'t','kept':kept,'nudge':False,'stops':0,'far':{'on':on['v'],'letter':cloud['t'] or '','id':'id-x','device':'iPhone' if KIND=='phone' else 'iPad'}})
        await g.add_init_script("window.JAWZ=%s;window.webkit={messageHandlers:{jawz:{postMessage:m=>window.__post(JSON.stringify(m))}}};"%hello)
    await g.goto(f'http://localhost:{PORT}/index.html?test=1&plank=128&calm=1&pet=1&much=0.3'+('' if KIND=='web' else '&touch=1')); await g.wait_for_function('window.ready===true||window.fail',timeout=240000); await g.evaluate(HELP); await g.evaluate(MONK); await g.evaluate(TRAP); await g.evaluate(TRAP2); st['g']=g; st['ready']=True; st['opening']=False
    if old: await old.context.close()
async def js(c,*a):
    for _ in range(3000):
        if st['ready']: break
        await asyncio.sleep(0.1)
    return await st['g'].evaluate("async c=>{ return await (0,eval)('(async()=>{'+c+'})()'); }",c)
SKIP=('Send','Just the picture','Share','Copy','Post it','Save the picture','Keep it','Export','Download')
async def main():
    global lost
    async with async_playwright() as p:
        st['b']=await p.chromium.launch(args=['--use-gl=angle','--use-angle=swiftshader','--enable-unsafe-swiftshader','--ignore-gpu-blocklist','--autoplay-policy=no-user-gesture-required','--mute-audio']); await openp(); t0=time.time(); n=0; seen={}; stuck=0
        while time.time()-t0<MIN*60:
            n+=1; r=R.random(); a=''
            try:
                if n==1 and SEED%3!=0: a='adopt'; await js(f"T.adopt('Olive','{R.choice(['Newborn','Half','Grown'])}');app.run2(1)")
                elif r<0.50:
                    k=R.random(); a='press '+str(await js("const L=M.all().filter(e=>!%s.some(s=>e.textContent.trim().startsWith(s)));if(!L.length)return '-';const e=L[Math.floor(%f*L.length)],t=(e.getAttribute('aria-label')||e.textContent||e.type||'').trim().slice(0,30);if(e.tagName==='INPUT'){ if(e.type==='range'){ e.value=+e.min+(+e.max-e.min)*%f; e.dispatchEvent(new Event('input',{bubbles:true})); e.dispatchEvent(new Event('change',{bubbles:true})); } else if(e.type==='text'){ e.focus(); e.value='Rex%d'; e.dispatchEvent(new Event('input',{bubbles:true})); } else if(e.type!=='file') e.click(); return e.type+' '+t; } const q=e.getBoundingClientRect(),x=q.left+q.width/2,y=q.top+q.height/2; M.pt(x,y,'pointerdown'); M.pt(x,y,'pointerup'); e.click(); return t;"%(json.dumps(SKIP),k,R.random(),n)))
                elif r<0.66: x,y=R.random()*W,R.random()*H*0.8; a=f'tap {x:.0f},{y:.0f}'; await js(f"M.pt({x},{y},'pointerdown');app.run2(.05);M.pt({x},{y},'pointerup')")
                elif r<0.74: x,y,X,Y=[R.random()*q for q in(W,H,W,H)]; a='drag'; await js(f"M.pt({x},{y},'pointerdown');for(let i=1;i<=8;i++){{M.pt({x}+({X}-{x})*i/8,{y}+({Y}-{y})*i/8,'pointermove');app.run2(.05)}}M.pt({X},{Y},'pointerup')")
                elif r<0.77: x,y=R.random()*W,R.random()*H; a='hold'; await js(f"M.pt({x},{y},'pointerdown');app.run2({R.random()*4:.2f});M.pt({x},{y},'pointerup')")
                elif r<0.79: a='wheel'; await js(f"document.querySelector('canvas').dispatchEvent(new WheelEvent('wheel',{{deltaY:{(R.random()-.5)*900},bubbles:true,cancelable:true,clientX:200,clientY:300}}))")
                elif r<0.81: h=R.choice([0.02,0.5,3,14,30,70,200]); a=f'gone {h} h'; await js(f"app.down?.();const p=app.care.pet;if(p){{p.s.last-={h}*3600e3}}if(app.life?.eco?.s)app.life.eco.s.last-={h}*3600e3;app.up?.()")
                elif r<0.83: a='key'; await js(f"for(const t of ['keydown','keyup'])dispatchEvent(new KeyboardEvent(t,{{key:'{R.choice(['Escape',' ','h','Enter','ArrowLeft','ArrowUp','Tab'])}',bubbles:true}}))")
                elif r<0.835: a='look'; await js("app.draw(%d,%d)"%(W//2,H//2))
                else: s=R.choice([0.2,0.5,1,2,4,12]); a=f'run {s}'; await js(f"app.run2({s})")
            except Exception as e:
                s=str(e)
                if 'closed' in s or 'destroyed' in s or 'navigat' in s: a+=' (new page)'
                else: er.append(a+' '+s[:500]); print('ERROR in',a,s[:900],'\n   after',hist[-12:],flush=True)
            hist.append(a); seen[a.split(' ')[0] if not a.startswith('press') else a]=seen.get(a.split(' ')[0] if not a.startswith('press') else a,0)+1
            if n%25==0 or EACH and not lost:
                try:
                    q=await js("await new Promise(r=>setTimeout(r,30));return JSON.stringify([M.sound(),M.state()])"); q=json.loads(q)
                    if q[0]: lost=True; er.append('NaN '+str(q[0])); print('ERROR not a number',q[0],q[1],'\n   after',hist[-26:],flush=True)
                    if n%250==0: print(f'{(time.time()-t0)/60:.1f} min, {n} acts, page {st["pages"]}, errors {len(er)}',json.dumps(q[1]),flush=True)
                except Exception as e: print('state?',str(e)[:300],flush=True)
            if len(er)>40: print('too many errors'); break
        print('END',KIND,SEED,n,'acts,',st['pages'],'pages,',len(er),'errors'); print(sorted(seen.items(),key=lambda k:-k[1])[:90]); await st['b'].close()
srv=subprocess.Popen([sys.executable,'-m','http.server',PORT],cwd=root,stdout=subprocess.DEVNULL,stderr=subprocess.DEVNULL); time.sleep(0.8)
try: asyncio.run(main())
finally: srv.terminate()
