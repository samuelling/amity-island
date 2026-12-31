// The shark's skin. Her shape and the broad painting come from files (tools/sculpt.py, tools/skin.py); everything finer than
// that is worked out here for each pixel, so it stays sharp however close the camera comes: the frayed line between grey
// and white, the pores of the electric sense, the slits of the gills and nostrils, the eye, the gums, the grain of the skin.
import { HEAD, WATER, CUT, LIT } from './glsl.js';

// One tile of fine detail, drawn once. R: pores (0 at the bottom of one). G: scales, as brightness. BA: slope of the scales.
export const GRAIN = HEAD + `in vec2 vUV; out vec4 o;
vec3 h3(vec2 p){ vec3 q=fract(vec3(p.xyx)*vec3(.1031,.1030,.0973)); q+=dot(q,q.yxz+33.33); return fract((q.xxy+q.yzz)*q.zyx); }
const float ND=80., NP=14.;
float scale(vec2 p){ vec2 c=floor(p), f=p-c; float h=0.; for(int j=-1;j<=1;j++) for(int i=-1;i<=1;i++){ vec2 g=vec2(i,j); vec3 r=h3(mod(c+g,ND)+7.); vec2 d=g+r.xy-f; h=max(h,(1.-dot(d,d)*1.5)*(.62+.55*r.z)); } return h; }
void main(){ vec2 p=vUV*ND; float e=.12, h=scale(p); vec2 g=vec2(scale(p+vec2(e,0))-scale(p-vec2(e,0)),scale(p+vec2(0,e))-scale(p-vec2(0,e)))/(2.*e);
  vec2 q=vUV*NP, c=floor(q), f=q-c; float dot_=0.; for(int j=-1;j<=1;j++) for(int i=-1;i<=1;i++){ vec2 k=vec2(i,j); vec3 r=h3(mod(c+k,NP)+91.); if(r.z<.14) continue; float R=.085+.075*fract(r.z*7.3), d=length(k+.5+(r.xy-.5)*.72-f); dot_=max(dot_,smoothstep(R,R*.35,d)); }
  o=vec4(1.-dot_,h,.5+g*.22); }`;

export const SHARK_F = HEAD + WATER + CUT + LIT + `
in vec3 vN; in vec3 vR; in vec3 vRN; in vec3 vF; in vec3 vUp; in vec4 vA; uniform int uKind; uniform sampler2D tK,tG;
uniform float uTL,uPeel,uNight,uSpd,uGone,uWear,uEye,uRoll,uGill,uOpen,uOut,uFilm; uniform vec4 uOwn;      // uOwn: tone, warmth, how low the grey reaches, and which nicks and freckles
// ---- patterns laid on from the side, from above and from the front, blended by which way the skin faces ----
vec3 W; float OFF, SUNK=1., SPEC=1.;
vec4 tri(sampler2D t,vec3 p,float k){ return texture(t,p.xy*k+OFF)*W.z+texture(t,p.xz*k+.31)*W.y+texture(t,p.zy*k+.67)*W.x; }
// pores and freckles are little balls scattered in space that the skin cuts through, so they come out round whichever way it faces. Each ball stays inside its own cell, so one look-up finds it
vec3 hash3(vec3 p){ p=fract(p*vec3(.1031,.1030,.0973)); p+=dot(p,p.yxz+33.33); return fract((p.xxy+p.yxx)*p.zyx); }
float balls(vec3 p,float C,float lo,float hi,float px){ vec3 q=p/C+300., c=floor(q), r=hash3(c); float R=mix(lo,hi,fract(r.x*17.3+r.y*5.1)); float d=length(R+(1.-2.*R)*r-(q-c)); return smoothstep(R+px/C,max(R*.45-px/C,0.),d); }
// the same, but each one lights up on its own, fast, and fades
float spark(vec3 p,float C,float px){ vec3 q=p/C+300., c=floor(q), r=hash3(c); float R=mix(.030,.085,fract(r.x*17.3+r.y*5.1)), d=length(R+(1.-2.*R)*r-(q-c)), t=fract(r.z*7.7+uTime*(.30+.45*r.y)); return smoothstep(R+px/C,max(R*.3-px/C,0.),d)*smoothstep(0.,.04,t)*exp(-t*4.5); }
vec3 triS(sampler2D t,vec3 p,float k){ vec2 a=texture(t,p.xy*k+OFF).ba-.5, b=texture(t,p.xz*k+.31).ba-.5, c=texture(t,p.zy*k+.67).ba-.5; return W.z*vec3(a,0.)+W.y*vec3(b.x,0.,b.y)+W.x*vec3(0.,c.y,c.x); }
float line(float x,float w,float px){ return smoothstep(w+px,max(w-px,0.),abs(x))*min(1.,2.*w/px); }
// ---- the gills: five slits, each on its own curve (the same curves as in tools/sculpt.py) ----
const float GS[5]=float[5](.2060,.2265,.2450,.2590,.2700), GH[5]=float[5](.0375,.0420,.0445,.0450,.0445), GL[5]=float[5](-.0570,-.0555,-.0530,-.0465,-.0405), GB[5]=float[5](.0040,.0046,.0050,.0052,.0050), GW[5]=float[5](.0125,.0110,.0095,.0085,.0075);
// returns how open it is here; sl: slope of the flap where it curls in; sh: shade beside the slit
float gills(float s,float y,float px,out float sl,out float sh){ float op=0.; sl=0.; sh=0.; if(s<.17||s>.31||y<-.068||y>.052) return 0.;
  for(int i=0;i<5;i++){ float t=(y-GL[i])/(GH[i]-GL[i]), c=clamp(t,0.,1.), u=1.-c, x=s-(GS[i]+GB[i]*4.*c*u-GW[i]*pow(u,2.2)-.0025*c*c), w=smoothstep(-.03,.07,t)*smoothstep(1.04,.90,t); if(w<=0.||abs(x)>.02) continue;
    float wd=.00012+.00034*uGill*(.25+.75*sin(PI*c)); op=max(op,w*line(x-wd*.6,wd,px)); sl+=w*(x<0.?-.60*exp(x/.0013):.22*exp(-x/.0040)); sh=max(sh,w*(x<0.?.45*exp(x/.0007):.70*exp(-x/.0036))); } return op; }
// ---- the nostril: a round hole with a slit running down and forward from it, and a flap ----
float nostril(vec2 p,float px,out float sh){ vec2 a=vec2(.0410,-.0088), b=vec2(.0382,-.0186), e=b-a, q=p-a; float t=clamp(dot(q,e)/dot(e,e),0.,1.); vec2 c=a+e*t+vec2(-.0011,0.)*sin(PI*t); float d=length((p-c)*vec2(1.,.92)), r=mix(.00125,.00030,smoothstep(.02,.50,t)); sh=exp(-max(d-r,0.)/.0016); return smoothstep(r+px,max(r-px,0.),d)*min(1.,2.*r/px); }
// ---- light ----
// near the surface the sun comes through as a bright net. Red bends a little less than blue, so its lines have coloured edges
float NETK=.62;
vec3 beamRGB(vec3 X,float w){ float d=max(-X.y,0.), l=d/uSunW.y; vec2 q=top2(X,uSunW), e=uSunW.xz/uSunW.y*d*.0055; float s=shadeS(q,X.y,.03); vec3 c; if(vD<16.&&d<16.){ float r=caus(q-e,d,w), b=caus(q+e,d,w); c=vec3(r,.5*(r+b),b); } else c=vec3(caus(q,d,w)); c=mix(vec3(1),min(c,2.4),NETK*smoothstep(.02,.9,d));      // right under the surface nothing is in focus yet
  return uSunE*fade(l)*c*s*inside(q,.12)*raftS(q,d); }
vec3 white3(vec3 E,float k){ k*=exp(-vD*.055); return mix(E,vec3(1.10,1.,.86)*dot(E,vec3(.10,.50,.40)),k); }
// out in the air she is wet: a film of water runs back along her and mirrors the light in the roof
vec3 film(vec3 n,vec3 V,float occ){ vec2 q=vec2(vR.x*3.1+uTime*.55,atan(vR.y,abs(vR.z)+.004)*2.6), g=(texture(tN,q).ba-.5)*.62+(texture(tN,q*vec2(2.7,3.1)+.4).ba-.5)*.34; vec3 m=normalize(n+vF*g.x*.5+vUp*g.y), r=reflect(-V,m); float F=.036+.964*pow(1.-max(dot(m,V),0.),5.), l=dot(r,uSunA); return (uSunE*(3.6*smoothstep(.925,.992,l)+.55*smoothstep(.35,.95,l))+hallEnv(vX,r,.12)*2.6+uGlowC*.5*smoothstep(.1,-.6,r.y))*F*occ; }
vec3 light(vec3 X,vec3 n,vec3 V,vec3 al,float ro,float occ,float thin){ float wl=abs(X.x)<A&&abs(X.z)<A?surf(X.xz).x:-99.; if(X.y>=wl){ float w_=dot(al,vec3(.3,.5,.2)), run=texture(tN,vec2(vR.x*1.7+uTime*.42,atan(vR.y,abs(vR.z)+.004)*3.4)).r; al*=mix(1.,.62,smoothstep(.10,.42,w_))*(.91+.18*run); vec3 E=uSunE*max(dot(n,uSunA),0.)*.40+uSkyE*(.55+.65*n.y)*occ+mix(vec3(dot(uGlowC,vec3(.2,.5,.3))),uGlowC,.38)*.72*(1.-n.y)*occ; E+=spotG(n)*occ; return al*.86*E/PI+film(n,V,occ); }
  float w1=dot(n,uSunW), wr=w1*.5+.5; NETK=mix(.12,.70,smoothstep(.10,.85,w1)); vec3 b1=beamRGB(X+n*.02,vD*uPxL), b2=beamBack(X,.05), b3=beamSide(X), L2=vec3(-uSunW.x,uSunW.yz);
  vec3 D=b1*SUNK*(max(w1,0.)+max(-w1,0.)*thin*vec3(.42,.26,.20))+b2*max(dot(n,L2),0.)+b3*max(dot(n,uSunS),0.), Q=(ambient(X,n)+uSunE*fade(max(-X.y,0.)*1.5)*.13*wr*wr)*occ;
  float nv=max(dot(n,V),0.); vec3 lamp=uLampE*(nv*.85+.15)*exp(-(uAbs+uSca*.3)*vD)/(1.+vD*vD*.10)*mix(.4,1.,occ);
  vec3 back=vec3(exp(.070*min(wet(),14.)),1.,1.), E=white3(D+lamp,.72)*back+white3(Q,.45)*back;       // what is lit goes neutral close by; what lies in shade keeps the blue of the water
  float a=ro*ro; vec3 h=normalize(V+uSunW); float nh=max(dot(n,h),0.), G=a/(PI*pow(nh*nh*(a-1.)+1.,2.)), GL_=a/(PI*pow(nv*nv*(a-1.)+1.,2.));
  float sheen=pow(1.-nv,3.)*(.35+.65*max(n.y,0.));                                             // scales stand in rows and catch the light at a grazing angle
  return al*E/PI+((b1*max(w1,0.)*G+lamp*GL_*.5)*.0030*occ+(D*.010+Q*.055)*sheen/PI*1.6)*SPEC; }
// ---- the eye: a dark ball with a wide pupil, that can be rolled back until only the white shows ----
void eye(vec2 e,vec3 n){ float r=length(e), R=1.24; vec3 d=vec3(e,sqrt(max(R*R-r*r,.05)))/R; float a=uRoll*1.50-.05; vec3 ax=vec3(sin(a),.05,cos(a)); ax/=length(ax); float an=acos(clamp(dot(d,ax),-1.,1.)), li=asin(1./R)*.985, pu=li*.66;
  vec3 t1=normalize(cross(vec3(0,1,0),ax)), t2=cross(ax,t1); float ph=atan(dot(d,t2),dot(d,t1)), str=texture(tN,vec2(ph*.6366,an*.35)).g; float px=max(fwidth(an),.004);
  vec3 iris=mix(vec3(.007,.008,.011),vec3(.024,.027,.034),smoothstep(pu,li*.92,an)*(.35+1.0*str)); iris+=vec3(.012,.007,.003)*str; iris*=1.-.80*smoothstep(li*.80,li,an); vec3 al=mix(vec3(.0025,.0028,.0035),iris,smoothstep(pu-px,pu+px,an));
  float ve=smoothstep(.62,.80,texture(tN,vec2(ph*1.3,an*1.7)).r); vec3 scl=mix(vec3(.135,.128,.122),vec3(.125,.072,.066),ve*.5)*mix(.55,1.,smoothstep(li,li+.25,an)); al=mix(al,scl,smoothstep(li-px,li+px,an)); al*=1.-.85*smoothstep(.80,1.02,r);
  vec3 b=normalize(n+(-vF*e.x+vUp*e.y)*.75), V=toEye(); SPEC=.06; vec3 c=light(vX,b,V,al,.25,mix(1.,.45,smoothstep(.6,1.,r)*step(0.,e.y)),0.);
  // the wet front of it gives back a little of the bright water overhead
  vec3 rf=reflect(-V,b); float win=smoothstep(.84,.93,rf.y+.05*(texture(tN,rf.xz*.7+uTime*.02).r-.5)), up=smoothstep(.10,.98,rf.y), f=.022+.20*p5(1.-max(dot(b,V),0.)); vec3 W=skyAt(min(vX.y,0.)); c+=((W*(up*.55+win*2.6)+uDeep)*f+uSunE*fade(max(-vX.y,0.))*(pow(max(dot(rf,uSunW),0.),380.)*.75+pow(max(dot(rf,uSunW),0.),40.)*.02)+uLampE*pow(max(dot(b,V),0.),900.)*.035/(1.+vD*vD*.1))*(1.-smoothstep(.84,1.,r)); put(c,1.); }

// ---- behind the lips: the gum the teeth stand in, the red flesh over the upper jaw that shows only when the jaw comes out, palate and floor, the throat and the inner mouths of the gills ----
// slope: which way a smooth value f grows along her surface here, and how fast, per metre. A pattern drawn in f tilts the skin by its own steepness times this
vec3 slope(float f,vec3 n){ vec3 a=dFdx(vX), b=dFdy(vX), r1=cross(b,n), r2=cross(n,a); float d=dot(a,r1); return (dFdx(f)*r1+dFdy(f)*r2)*(d<0.?-1.:1.)/max(abs(d),1e-12); }
vec3 tilt(vec3 n,vec3 g){ float l=length(g); return normalize(n-g*min(1.,.9/max(l,1e-4))); }
float h2(vec2 p){ p=fract(p*vec2(.1031,.1130)); p+=dot(p,p.yx+33.33); return fract((p.x+p.y)*p.x); }
float vn(vec2 p){ vec2 i=floor(p), f=p-i; f=f*f*(3.-2.*f); return mix(mix(h2(i),h2(i+vec2(1,0)),f.x),mix(h2(i+vec2(0,1)),h2(i+vec2(1,1)),f.x),f.y); }
// m: place on the sheet (maw() in tools/sculpt.py): .30 its hidden edge, .50 where the teeth stand, .61 where palate and floor begin, .84 the gullet
void gullet(float m,vec3 n){ vec3 V=toEye(); if(dot(n,V)<0.) n=-n; float s=.42-vR.x, up=step(vA.r,vA.a), u=atan(vR.z,vR.x-.298)*.055, near=smoothstep(.0012,.0002,.7*length(vec2(length(dFdx(vR)),length(dFdy(vR)))));
  float ck=smoothstep(.1170,.1290,s), sul=smoothstep(.445,.405,m)*(1.-ck), fr=smoothstep(.420,.452,m)*smoothstep(.565,.530,m)*(1.-ck), ling=smoothstep(.525,.560,m)*(1.-ck), pal=smoothstep(.590,.640,m), far=smoothstep(.105,.175,s);
  float a1=vn(vec2(u*150.+up*40.,m*15.)), a2=vn(vec2(u*430.,m*41.+up*9.)), a3=vn(vec2(u*1100.,m*110.)); vec3 gm=slope(m,n), gu=slope(u,n), g=vec3(0.);
  // over the upper jaw, close under the lip: folds that run along it, dark red between paler ridges. They open out into smooth pale flesh with red showing through in blotches (Fallows 2013, Fig. 4)
  float fo=sul*up*smoothstep(.420,.335,m)*(.40+.60*smoothstep(.25,.65,a1)), w=6.2832*(m*74.+1.5*a1+.5*a2), cr=smoothstep(-.1,1.,cos(w)); g+=gm*sin(w)*fo*.050*uTL;
  float bl=smoothstep(.52,.80,vn(vec2(u*210.+3.,m*22.))*.65+a2*.35);
  vec3 al=mix(vec3(.60,.385,.360),vec3(.50,.175,.165),fo); al=mix(al,vec3(.29,.028,.030),fo*cr*.85); al=mix(al,vec3(.42,.075,.070),(1.-fo)*bl*.62); al=mix(al,vec3(.52,.300,.280),(1.-up)*sul);
  // the gum: lumpy, with crimson grooves between the lumps
  vec2 q=vec2(u*300.+up*17.+a1*.8,m*7.); float v0=vn(q), v1=vn(q+vec2(.12,0.)), v2=vn(q+vec2(0.,.12)), rg=smoothstep(.62,1.,1.-abs(2.*v0-1.)); al=mix(al,mix(vec3(.54,.255,.240),vec3(.62,.385,.360),a1)*(.88+.24*a3),fr); al=mix(al,vec3(.30,.045,.045),fr*rg*(.18+.50*a1*a2)); g+=fr*uTL*(gu*(v1-v0)*300./.12+gm*(v2-v0)*7./.12)*.0013;
  // the teeth to come lie under the skin of the gum, in rows
  vec2 r2=vec2(u/.0088+.5*floor((m-.545)/.022),(m-.545)/.022); r2=abs(fract(r2)-.5)*2.; float bud=ling*(1.-pal)*smoothstep(.95,.35,length(r2)); al=mix(al,mix(vec3(.50,.330,.305),vec3(.58,.470,.425),bud)*(.86+.28*a2),ling);
  // the lining of the cheek: smooth, pale, a little creased; and then palate, floor and throat
  al=mix(al,mix(vec3(.56,.405,.380),vec3(.47,.255,.240),smoothstep(.35,.8,a1))*(.90+.20*a2),ck*(1.-pal)); al=mix(al,mix(vec3(.42,.345,.322),vec3(.25,.185,.176),far)*(.80+.40*(.6*vn(vR.zy*210.+vR.x*60.)+.4*vn(vR.zy*640.+vR.x*200.))),pal);
  if(s>.118&&s<.196){ float az=abs(vR.z), y=vR.y, gs=0., rim=0.; for(int i=0;i<5;i++){ float x=abs(s-(.137+.0112*float(i)+.42*(y+.020)+.0016*sin(y*160.+float(i)*2.))), k=smoothstep(.014,.026,az)*smoothstep(-.047,-.036,y)*smoothstep(.010,-.004,y); gs=max(gs,smoothstep(.0024,.0004,x)*k); rim=max(rim,smoothstep(.0052,.0026,x)*k); } al*=1.+.22*rim*pal; al=mix(al,vec3(.030,.014,.013),gs*pal*.88); }
  n=tilt(n,g*near); float shut=1.-uOpen, occ=mix(vA.b,vA.b*vA.b*.55,shut*smoothstep(.44,.56,m)); occ*=mix(1.,.60,fo*cr)*mix(1.,.70,fr*rg)*mix(1.,.62,pal); if(up>.5) occ*=mix(.55,1.,smoothstep(0.,.35,uOut+.5*uOpen)+(1.-sul)); SUNK=mix(1.,.28,smoothstep(.52,.62,m))*mix(1.,.25,far)*mix(1.,.45,ck); SPEC=mix(6.,2.,max(pal,ck));
  if(uGone>0.){ float l=dot(al,vec3(.3,.6,.1)); al=mix(al,vec3(l)*vec3(.92,1.,.90)*.8,min(1.,uGone*1.6+.35)); }
  put(light(vX,n,V,al,.30,min(occ,1.),0.),1.); }
int WD=0; float MK=0.;      // which old wounds she carries, and the number that sets her markings apart
float hs(float i){ return fract(sin(i*12.9898)*43758.5453); }
// one nick to every w of the edge, at most h deep
float nick(float t,float w,float h){ float i=floor(t/w), d=hs(i+3.)*h*hs(i+3.), b=d*(.45+.5*hs(i+9.)); return d*pow(max(1.-abs(t-(i+.3+.4*hs(i))*w)/max(b,1e-5),0.),.8); }
void main(){ cut(); WD=int(floor((uOwn.w+5.)/10.)); MK=uOwn.w-float(WD)*10.; if(uFilm<0.){ vec3 V=toEye(); float r=pow(1.-abs(dot(normalize(vN),V)),1.7); put(vec3(.05,.46,.66)*(.16+1.9*r),clamp((.10+.80*r)*-uFilm,0.,.95)); return; }        // somebody who swam here before: an outline of light
  float s=.42-vR.x, y=vR.y, az=abs(vR.z), raw=0.;
  if(uGone>0.){ float w=texture(tN,vR.xy*1.9+vR.z*1.3).r*.62+texture(tN,vR.xy*8.+vR.z*5.).g*.38, soft=.17*smoothstep(.0,-.07,y)+.16*exp(-pow((s-.20)/.07,2.))+.12*exp(-pow((s-.06)/.05,2.))-.12*smoothstep(.75,.95,s)-.10*smoothstep(.06,.10,az), k=w-soft+.06-uGone*1.55; if(k<0.||vA.g>.9&&uGone>.06) discard; raw=smoothstep(.075,.0,k); }
  if(uPeel>0.){ float e=s-(s<.56?.85*max(abs(vR.z)-.085,0.):0.)-uPeel*1.08+.04*(texture(tN,vR.xy*3.).r-.5); if(e<0.) discard; if(e<.010) { oC=vec4(vec3(.55,.9,1.)*(uSunE.g*.03+.03)*(1.-e/.010)*3.,1.); oG=vec4(vD-uD0,1,0,0); return; } }
  if(vA.g>.28&&vA.g<.9&&s<.215){ gullet(vA.g,normalize(vN)); return; }
  vec3 n=normalize(vN), V=toEye(); bool cap=vA.g>.9; vec2 ce=(vA.ra*2.-1.)/uEye; if(cap&&length(ce)<1.){ eye(ce,n); return; }
  vec3 Rn=normalize(vRN); W=pow(abs(Rn),vec3(4.)); W/=W.x+W.y+W.z; OFF=(vR.z>0.?0.:.47)+MK*3.7;
  vec2 dsx=vec2(-dFdx(vR.x),dFdx(y)), dsy=vec2(-dFdy(vR.x),dFdy(y)); float px=.7*max(length(dsx),length(dsy)), fine=smoothstep(.0030,.0008,px);      // px: body lengths to a pixel
  // ---- the painted map, and the same a texel over for the slope of scars and creases ----
  vec2 mk=vec2(1.,-.5/.328), uv=vec2(s,(.168-y)/.328*.5+(vR.z>0.?0.:.5)); vec4 k=textureGrad(tK,uv,dsx*mk,dsy*mk); float te=.00045, side=smoothstep(.75,.35,abs(Rn.y)); vec2 km=(vec2(textureGrad(tK,uv+vec2(te,0.),dsx*mk,dsy*mk).b,textureGrad(tK,uv+vec2(0.,te*mk.y),dsx*mk,dsy*mk).b)-k.b)/te*side;
  float mark=(k.b-.5)*2.*side, pale=max(mark,0.)*uWear, crease=max(-mark,0.)*mix(.45,1.,uWear);
  // ---- which part of her this is ----
  bool fin=s>.215; float ed=fin&&!cap?vA.a:1., tr=fin&&!cap?vA.r:0., mouth=cap||fin?0.:vA.g/.85*.014;
  float n1=tri(tN,vR,5.3).r-.5, n2=tri(tN,vR,19.).g-.5, n3=tri(tN,vR,67.).g-.5;
  // the trailing edges of old fins are nicked and frayed: V-shaped nicks, most of them small, a few up to 4 cm deep in a grown one, and a fine fray. How deep the edge is cut depends only
  // on how far out along the fin one is, so that every nick is open to the edge and goes through both sides; the inner margin of the pectoral fin, which runs along the body, is left whole. ed is 1 two hundredths of a body length in from the edge
  if(tr>.3&&ed<.6){ float t=length(vR.yz)+(y<0.?1.7:0.)+(s>.62?3.1:0.)+(az<.02?0.:vR.z>0.?5.3:7.9)+MK*13., c=max(max(nick(t,.030,.0095),nick(t+.7,.0115,.0038)),.0016*smoothstep(.40,.75,texture(tN,vec2(t*19.,.61)).r)); if(az>.02&&s<.56) c*=smoothstep(.115,.150,az); if(ed*.02<uWear*c) discard; }
  // ---- grey above, white below ----
  // the line wanders in long lobes that lie along her, frays here and there, and keeps calm for long stretches between. Whatever depends on the station
  // alone is read from a coarse level of the noise: its fine grain would cut the line into towers
  float d=(k.g-.5)*.05; vec2 q=vec2(s+.35*y,y-.16*s); float rag=mix(.42,1.,smoothstep(.115,.165,s))*mix(.5,1.,smoothstep(.0,.03,s)), f1=texture(tN,q*vec2(9.,23.)+OFF).r-.5, f2=texture(tN,q*vec2(21.,52.)+OFF).g-.5, f3=texture(tN,vec2(s*4.4,y*8.6)+OFF).r-.5, f4=texture(tN,q*vec2(66.,104.)).g-.5;
  float calm=smoothstep(.40,.60,textureLod(tN,vec2(s*1.9+OFF,.37),4.).g*.65+textureLod(tN,vec2(s*4.7+OFF,.71),4.5).r*.35); float mid=smoothstep(0.,.018,az); rag*=mix(.16,1.10,calm)*mid; d+=rag*(.0100*f1+.0052*f2+.0165*f3+.0015*f4)+.018*mid*(textureLod(tN,vec2(s*2.7,.13)+OFF,4.5).r-.5)+.034*exp(-dot(vec2((s-.352)/.015,(y+.046)/.0085),vec2((s-.352)/.015,(y+.046)/.0085)))*step(az,.092)*step(s,.40);      // and the dark blot in the armpit of the fin
  d-=uOwn.z*.0085; float soft=mix(.0030,mix(.0032,.0014,calm),smoothstep(.100,.145,s)), wh=smoothstep(soft+px,-soft-px,d);
  float pec=smoothstep(.0005,.0060,az-.0845+.50*max(-.022-y,0.))*step(.235,s)*step(s,.43)*step(y,-.024);
  if(pec>0.){ float und=smoothstep(.15,-.25,Rn.y+.30*n1), tip=smoothstep(-.0035-px,.0035+px,az-.197+.30*(s-.33)+.030*f1+.016*f2)+smoothstep(.16+.55*f2,.06+.55*f2,ed)*smoothstep(.10,.16,az)*step(.01,tr); wh=mix(wh,und*(1.-min(tip,1.)),pec); }
  float t0=k.r+.10*n1*side+.17*n2+.10*n3*fine; t0=mix(.5+.24*n1+.20*n2+.10*n3*fine,t0,.35+.65*side);
  vec3 dark=vec3(.074,.077,.075)*(.25+1.50*t0); dark=mix(dark,dark*vec3(1.24,1.06,.80),smoothstep(-.02,.22,n1+.5*n2)*.32); dark*=1.-.22*smoothstep(.010,.075,y)*step(s,.8); dark*=exp2(-.52*uOwn.x)*mix(vec3(1.),uOwn.y>0.?vec3(1.17,1.02,.78):vec3(.88,.99,1.13),abs(uOwn.y)); vec3 light_=vec3(.66,.655,.62)*(.70+.60*t0); light_=mix(light_,light_*vec3(1.,.90,.84),smoothstep(.10,.28,n1)*.30); light_*=1.-.13*smoothstep(-.10,.25,n1+.5*n2)-.04*smoothstep(.10,.30,n2)*fine;
  vec3 al=mix(dark,light_,wh); if(uFilm>0.){ float w=texture(tN,vR.xy*vec2(3.1,7.)+OFF).r*.6+texture(tN,vR.xy*vec2(11.,19.)+vR.z*4.).g*.4, k=smoothstep(1.02-.80*uFilm,1.10-.80*uFilm+.16,w+.35); al=mix(al,vec3(.62,.61,.57),.30*uFilm+.62*k*min(1.,uFilm*1.6)); } float occ=mix(.30,1.,smoothstep(.08,.9,vA.b)), ro=.52; if(cap) occ=1.;
  // ---- specks, scars and creases ----
  { vec3 p=vR+vec3(n3,n2,-n3)*.0016; float sp=max(balls(p,.0125,.03,.10,px),.8*balls(mat3(.8,.6,0.,-.6,.8,0.,0.,0.,1.)*p+.21,.0085,.03,.085,px)); al*=1.-.42*sp*smoothstep(-.16,.10,n1+.5*n2)*(1.-.6*wh); }
  al=mix(al,mix(vec3(.34,.33,.31),vec3(.74,.71,.67),wh),min(pale*.85,.80)); al*=1.-.62*min(crease*1.2,1.); vec3 g=vec3(-km.x,km.y,0.)*.00030*mix(.3,1.,uWear);
  // ---- one old wound, on the only shark that has it: from over the eye back across the gills, on both sides differently ----
  if((WD&1)>0&&!cap&&s<.30){ float up=vR.z>0.?0.:.030; vec2 a=vec2(.032,.030-up*.4), b=vec2(.232-up*2.,-.010+up), d_=b-a, e_=vec2(s,y+.0022*sin(s*120.)+.0012*n2)-a; float h=clamp(dot(e_,d_)/dot(d_,d_),0.,1.), w=length(e_-d_*h), wd=.0052*(.35+.65*sin(3.14*min(1.,h*1.15+.08))), k_=smoothstep(wd,wd*.45,w); float st=smoothstep(.30,.12,abs(fract(h*17.)-.5))*smoothstep(wd*2.2,wd*1.2,w)*.5; al=mix(al,vec3(.60,.52,.48)*(.85+.4*n1),max(k_,st*.6)*.92); al*=1.-.35*smoothstep(wd*1.7,wd,w)*(1.-k_); g.y+=(w<wd?1.:0.)*sign(e_.y-d_.y*h)*.35*k_; }
  // a bite that has healed: two bent rows of tooth marks on one flank. A propeller: a row of slashes across the back. A tag, by the fin, with its wire
  if((WD&2)>0&&!cap&&vR.z>0.){ vec2 e_=vec2(s-.505,(y+.004)*1.12); float r=length(e_), an=atan(e_.y,e_.x), ar=smoothstep(.30,.55,abs(sin(an))), tk=smoothstep(.34,.10,abs(fract(an*6.4+.2*n2)-.5)), sc=smoothstep(.0080,.0026,abs(r-.050-.004*(n1-.5)))*ar*mix(.35,1.,tk), rk=smoothstep(.0030,.0010,abs(fract((e_.x+e_.y*.22)*31.)-.5)/31.)*smoothstep(.050,.036,r)*.35*step(.45,n2); al=mix(al,vec3(.56,.50,.47)*(.85+.4*n1),max(sc,rk)*.86); al*=1.-.30*smoothstep(.0115,.0075,abs(r-.050))*ar*(1.-sc); g.y+=sign(r-.050)*sc*.22; }
  if((WD&4)>0&&!cap&&y>-.01){ float k_=0., dk=0.; for(int i=0;i<5;i++){ float fi=float(i), j=fract(sin(fi*7.3+1.7)*43.7), si=.312+.031*fi+.006*(j-.5), lo=.022+.022*j, hi=.070+.014*fract(j*5.3), e_=(y-lo)/(hi-lo), w=abs(s-si-(y-.05)*(.34+.22*j)-.35*(y-.05)*(y-.05)*12.+.0022*(n2-.5)+.0012*(n1-.5)), wd=.0036*sqrt(max(4.*e_*(1.-e_),0.)); k_=max(k_,smoothstep(wd,wd*.35,w)*step(0.,e_)*step(e_,1.)); dk=max(dk,smoothstep(wd*2.4+.0006,wd*1.1,w)*step(0.,e_)*step(e_,1.)); } k_*=smoothstep(.092,.086,y); dk*=smoothstep(.092,.086,y); al=mix(al*(1.-.34*dk),vec3(.47,.405,.375)*(.70+.6*n1),k_*(.55+.35*n2)); g.x+=k_*.35; }
  if((WD&8)>0&&!cap&&vR.z<0.){ vec2 e_=vec2(s-.415,y-.066); float b_=length(e_/vec2(.0125,.0052)), w_=smoothstep(.0011,.0004,abs(e_.y-.10*(e_.x)))*step(0.,e_.x)*step(e_.x,.052); al=mix(al,vec3(.016),w_); al=mix(al,mix(vec3(.62,.20,.02),vec3(.035),smoothstep(.55,.60,b_)),smoothstep(1.05,.95,b_)); }
  // ---- pores of the electric sense: over the snout, thickest below and beside the nostril, thinning toward the eye and the jaw ----
  float pm=smoothstep(.102,.078,s)*(1.-.75*smoothstep(.004,.020,y))*smoothstep(-.42,-.12,n1+.6*texture(tN,vR.xy*9.+OFF).r-.30)+.55*smoothstep(.066,.080,s)*smoothstep(.165,.122,s)*smoothstep(-.034,-.040,y)*step(.05,n1+.12);
  if(pm>.01&&!cap&&mouth<.0008){ float po=max(balls(vR,.0027,.14,.25,px),balls(mat3(.8,0.,.6,0.,1.,0.,-.6,0.,.8)*vR+.37,.0031,.12,.23,px))*pm*smoothstep(.0011,.0003,px); al*=1.-.80*po; }
  // ---- gills, nostril, the rim of the eye ----
  float sl,sh,op=gills(s,y,px,sl,sh); if(sh>0.&&az<.10){ float ga=abs(vX.x)<A&&abs(vX.z)<A?1.-.62*smoothstep(-.05,.15,vX.y-surf(vX.xz).x):.38; occ*=1.-.80*sh*ga; al*=1.-.30*sh; al=mix(al,mix(vec3(.010,.009,.009),vec3(.040,.013,.012),smoothstep(.45,1.,uGill)),op*ga); g.x-=sl*(.4+.6*ga); }      // out of the water the flaps lie shut
  if(s<.051&&s>.030&&y<0.){ float ns,no=nostril(vec2(s,y),px,ns); al*=1.-.45*ns*ns; al=mix(al,vec3(.010,.010,.011),no); occ*=1.-.55*ns; }
  { vec2 e=cap?ce:vec2((s-.069)/.0079,(y-.0105)/.0078)/uEye; float r=length(e); al*=1.-.80*smoothstep(1.24,1.02,r)*(vA.g<.9&&!cap?0.:1.); occ*=1.-.35*smoothstep(1.9,1.0,r); if(uGone>0.) al=mix(al,vec3(.05,.012,.010),smoothstep(1.1,.8,r)); }
  // ---- lips, gums, and the hollow behind them, which runs from pale palate to dark throat ----
  if(mouth>.0004){ float lip=smoothstep(.0009,.0024,mouth+.0006*n2); vec3 gum=mix(vec3(.66,.49,.455),vec3(.55,.30,.28),smoothstep(-.10,.34,n1+.35*n2))*(.78+.44*texture(tN,vec2(s*48.+n1,vR.z*48.)).r); al=mix(al*(1.-.16*smoothstep(.0002,.0011,mouth)),gum,lip); ro=mix(ro,.32,lip); occ=mix(occ,mix(.30,.85,uOpen),lip*.7); }
  // the skin under her snout is pushed into fine folds along the lip when the jaw comes out. When the lower jaw drops, three folds cross her throat behind the chin, and an arc-shaped crease stands behind the corner of the mouth (Tricas & McCosker 1984, Fig. 5)
  if((uOut>.02||uOpen>.05)&&s<.19&&mouth<.0009){ float t_=clamp((s-.065)/.0565,0.,1.2), zo=-.0312+.0150*pow(t_,.9)-.0035*smoothstep(.72,1.08,t_), dl=length(vec2(max(.0605-s,0.),max(y-zo-.0025,0.))), w1=uOut*smoothstep(.019,.007,dl)*smoothstep(.0008,.004,dl)*step(zo,y)*smoothstep(.128,.108,s)*(.30+.70*smoothstep(-.20,.22,n1+.4*n2))*smoothstep(.0011,.0003,px);
    if(w1>.01){ float w=dl*2500.+5.*n1+2.*n2; n=tilt(n,slope(dl,n)*sin(w)*w1*.23*uTL); occ*=1.-.16*w1*smoothstep(.2,1.,cos(w)); }
    float sf=s-.45*az*az/.05, w2=uOpen*smoothstep(-.034,-.046,y)*smoothstep(.092,.097,sf)*smoothstep(.137,.132,sf); if(w2>.01){ float x=(fract((sf-.0945)/.013)-.5)*.013+.0010*n1, e=exp(-x*x/3.2e-6); n=tilt(n,slope(sf,n)*x*e*w2*700.*uTL); occ*=1.-.34*w2*e; }
    float cx=length(vec2(s-.139,(y+.020)*.92))-.0265+.002*n1, w3=uOpen*step(.139,s)*smoothstep(.024,.010,abs(y+.020)); if(w3>.01){ float e=exp(-cx*cx/5.e-6); n=tilt(n,slope(cx,n)*cx*e*w3*420.*uTL); occ*=1.-.22*w3*e; } }
  // ---- fins: darker, thinner and a little see-through toward the edge ----
  al*=1.-.42*(1.-wh)*smoothstep(.30,.02,ed)*step(.24,s); float see=(1.-smoothstep(.10,.62,ed))*step(.24,s);
  // ---- the grain of the skin: scales too small to see one by one until the lens nearly touches her ----
  float gs=uTL*9., gf=smoothstep(.0016,.0002,px*uTL*.25)*(1.-step(.0012,mouth)); vec3 gr=triS(tG,vR,gs); g+=gr*.17*gf; al*=1.+.16*gf*(tri(tG,vR,gs).g-.62);
  g+=triS(tN,vR,33.)*.045*fine+triS(tN,vR,9.)*.035;                                               // and the skin itself is never quite flat
  vec3 Rr=normalize(cross(vF,vUp)), gw=vF*g.x+vUp*g.y+Rr*g.z; gw-=n*dot(gw,n); n=normalize(n-gw);
  if(uGone>0.){ float l=dot(al,vec3(.3,.6,.1)); al=mix(al,vec3(l)*vec3(.92,1.,.90)*.8+vec3(.030,.036,.028),min(1.,uGone*1.6+.35)); al=mix(al,mix(vec3(.36,.075,.060),vec3(.55,.40,.33),smoothstep(.15,.6,uGone)),raw*.85); ro=.7; }
  vec3 c=light(vX,n,V,al,ro,occ,see);
  // At night the water she shears lights her up: a sheen drawn out along the flow, strongest where her nose and the edges of her fins part it, and
  // single plankton that flash once as they are swept past
  if(uNight>0.){ vec3 p=vec3(vR.x+uTime*uSpd/uTL*.8,y,vR.z), q=vec3(p.x*.13,p.yz); float rim=pow(1.-max(dot(normalize(vN),V),0.),1.7), first=smoothstep(.16,.0,s)+.8*smoothstep(.86,1.,s), fl=tri(tN,q,8.).g*.55+tri(tN,q+.4,21.).b*.45, st=smoothstep(.46,.78,fl); st*=st;
    float sp=spark(p,.0125,px)+spark(mat3(.8,.6,0.,-.6,.8,0.,0.,0.,1.)*p+.27,.0082,px)*.7; float cutw=max(first*first,fin?smoothstep(.22,.02,ed)*smoothstep(.215,.30,s):0.); c+=vec3(.03,.34,1.)*uNight*smoothstep(.35,2.6,uSpd)*(.004+.05*cutw+(.012+.24*cutw)*st*(.35+rim)+.50*rim*rim*cutw*(.22+1.5*st)+(.35+2.6*cutw)*sp)*smoothstep(-.2,.05,surf(vX.xz).x-vX.y); }
  put(c,1.); }`;
