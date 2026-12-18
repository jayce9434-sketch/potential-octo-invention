'use strict';
{
// ---------------------------------------------------------------- maths
const TAU=Math.PI*2,clamp=(x,a,b)=>x<a?a:x>b?b:x,mix=(a,b,t)=>a+(b-a)*t,rnd=(a=1,b)=>b===undefined?Math.random()*a:a+Math.random()*(b-a);
const smooth=(a,b,x)=>{x=clamp((x-a)/(b-a),0,1);return x*x*(3-2*x)};
const add=(a,b)=>[a[0]+b[0],a[1]+b[1],a[2]+b[2]],sub=(a,b)=>[a[0]-b[0],a[1]-b[1],a[2]-b[2]],mul=(a,s)=>[a[0]*s,a[1]*s,a[2]*s];
const mad=(a,b,s)=>[a[0]+b[0]*s,a[1]+b[1]*s,a[2]+b[2]*s],dot=(a,b)=>a[0]*b[0]+a[1]*b[1]+a[2]*b[2],len=a=>Math.hypot(a[0],a[1],a[2]);
const cross=(a,b)=>[a[1]*b[2]-a[2]*b[1],a[2]*b[0]-a[0]*b[2],a[0]*b[1]-a[1]*b[0]],norm=a=>{const l=len(a)||1;return[a[0]/l,a[1]/l,a[2]/l]};
const lerp3=(a,b,t)=>[mix(a[0],b[0],t),mix(a[1],b[1],t),mix(a[2],b[2],t)];
const rdir=()=>{const z=rnd(-1,1),a=rnd(TAU),r=Math.sqrt(1-z*z);return[r*Math.cos(a),z,r*Math.sin(a)]};
const qmul=(a,b)=>[a[3]*b[0]+a[0]*b[3]+a[1]*b[2]-a[2]*b[1],a[3]*b[1]-a[0]*b[2]+a[1]*b[3]+a[2]*b[0],a[3]*b[2]+a[0]*b[1]-a[1]*b[0]+a[2]*b[3],a[3]*b[3]-a[0]*b[0]-a[1]*b[1]-a[2]*b[2]];
const qconj=q=>[-q[0],-q[1],-q[2],q[3]],qnorm=q=>{const l=Math.hypot(q[0],q[1],q[2],q[3])||1;return[q[0]/l,q[1]/l,q[2]/l,q[3]/l]};
const qrot=(q,v)=>{const x=q[0],y=q[1],z=q[2],w=q[3],a=2*(y*v[2]-z*v[1]),b=2*(z*v[0]-x*v[2]),c=2*(x*v[1]-y*v[0]);return[v[0]+w*a+y*c-z*b,v[1]+w*b+z*a-x*c,v[2]+w*c+x*b-y*a]};
const qaxis=(a,t)=>{const s=Math.sin(t/2);return[a[0]*s,a[1]*s,a[2]*s,Math.cos(t/2)]};
const qfromTo=(a,b)=>{const c=cross(a,b),d=dot(a,b);if(d<-.9999){const p=Math.abs(a[0])<.8?[1,0,0]:[0,1,0];return[...norm(cross(a,p)),0]}return qnorm([c[0],c[1],c[2],1+d])};
function qbasis(x,z){const y=cross(z,x),m00=x[0],m10=x[1],m20=x[2],m01=y[0],m11=y[1],m21=y[2],m02=z[0],m12=z[1],m22=z[2],t=m00+m11+m22;let s;
 if(t>0){s=Math.sqrt(t+1)*2;return[(m21-m12)/s,(m02-m20)/s,(m10-m01)/s,s/4]}
 if(m00>m11&&m00>m22){s=Math.sqrt(1+m00-m11-m22)*2;return[s/4,(m01+m10)/s,(m02+m20)/s,(m21-m12)/s]}
 if(m11>m22){s=Math.sqrt(1+m11-m00-m22)*2;return[(m01+m10)/s,s/4,(m12+m21)/s,(m02-m20)/s]}
 s=Math.sqrt(1+m22-m00-m11)*2;return[(m02+m20)/s,(m12+m21)/s,s/4,(m10-m01)/s]}
const m4mul=(a,b)=>{const o=new Float32Array(16);for(let c=0;c<4;c++)for(let r=0;r<4;r++)o[c*4+r]=a[r]*b[c*4]+a[4+r]*b[c*4+1]+a[8+r]*b[c*4+2]+a[12+r]*b[c*4+3];return o};
const m4persp=(f,a,n,r)=>{const t=1/Math.tan(f/2);return new Float32Array([t/a,0,0,0,0,t,0,0,0,0,(r+n)/(n-r),-1,0,0,2*r*n/(n-r),0])};
const m4ortho=(s,n,f)=>new Float32Array([1/s,0,0,0,0,1/s,0,0,0,0,-2/(f-n),0,0,0,-(f+n)/(f-n),1]);
const m4look=(e,c,u)=>{const z=norm(sub(e,c)),x=norm(cross(u,z)),y=cross(z,x);return new Float32Array([x[0],y[0],z[0],0,x[1],y[1],z[1],0,x[2],y[2],z[2],0,-dot(x,e),-dot(y,e),-dot(z,e),1])};
const m4rt=(q,p,o=new Float32Array(16))=>{const[x,y,z,w]=q;o[0]=1-2*(y*y+z*z);o[1]=2*(x*y+z*w);o[2]=2*(x*z-y*w);o[4]=2*(x*y-z*w);o[5]=1-2*(x*x+z*z);o[6]=2*(y*z+x*w);o[8]=2*(x*z+y*w);o[9]=2*(y*z-x*w);o[10]=1-2*(x*x+y*y);o[12]=p[0];o[13]=p[1];o[14]=p[2];o[3]=o[7]=o[11]=0;o[15]=1;return o};

const smin=(a,b)=>a<b?a:b,hsh=(x)=>{x=Math.sin(x*127.1+311.7)*43758.5453;return x-Math.floor(x)};
// ---------------------------------------------------------------- WebGL
let W=9,MAPW=22;const MOBILE=matchMedia('(pointer:coarse)').matches;
const cv=document.getElementById('c');
const gl=cv.getContext('webgl2',{antialias:true,alpha:false,powerPreference:'high-performance'});
if(!gl){document.getElementById('nogl').hidden=false;throw new Error('WebGL2 is not available')}
const SMS=MOBILE?1536:2048,MAPS=2048;

const COMMON=`#version 300 es
precision highp float;precision highp sampler3D;precision highp sampler2DShadow;
uniform vec3 uCam,uLC,uLD,uSKT,uSKH,uGND,uFogC,uBlood;uniform vec4 uLP;uniform vec2 uLR,uFogR;uniform float uAmb,uExp,uT;
uniform mat4 uSM;uniform sampler2DShadow uSh;uniform sampler3D uNz;
out vec4 o;
vec4 nz(vec3 p){return texture(uNz,p);}
vec4 nzs(vec3 p){p=p*32.-.5;vec3 i=floor(p),f=p-i;f=f*f*(3.-2.*f);return texture(uNz,(i+f+.5)/32.);}
vec3 lDir(vec3 w){return uLP.w>.5?normalize(uLP.xyz-w):uLP.xyz;}
vec3 lCol(vec3 w){if(uLP.w<.5)return uLC;vec3 d=uLP.xyz-w;return uLC*uLR.x/(1.+dot(d,d)*uLR.y);}
vec3 sky(vec3 d,float r){float t=d.y;vec3 c=mix(uSKH,uSKT,smoothstep(0.,.75,t));c=mix(uGND,c,smoothstep(-.12-r*.6,.08+r*.6,t));
 float s=max(dot(d,uLD),0.);return c+uLC*.22*pow(s,mix(160.,5.,r));}
float shadow(vec3 w,vec3 n){vec4 s=uSM*vec4(w+n*.018,1.);vec3 p=s.xyz*.5+.5;if(abs(p.x-.5)>.49||abs(p.y-.5)>.49||p.z>1.)return 1.;p.z-=.0009;
 const float e=1.1/${SMS}.;return .2*(texture(uSh,p)+texture(uSh,p+vec3(e,e*.5,0))+texture(uSh,p+vec3(-e*.5,e,0))+texture(uSh,p+vec3(-e,-e*.5,0))+texture(uSh,p+vec3(e*.5,-e,0)));}
vec3 amb(vec3 N){return mix(uGND*1.1,mix(uSKH,uSKT,.45)*1.15,N.y*.5+.5)*.62*uAmb;}
vec3 shade(vec3 a,float r,float mt,float env,float wrap,vec3 N,vec3 V,float sh,vec3 w){vec3 L=lDir(w),LC=lCol(w);
 float nl=dot(N,L),d=max((nl+wrap)/(1.+wrap),0.);vec3 H=normalize(L+V);float nh=max(dot(N,H),0.),nv=max(dot(N,V),.03),vh=max(dot(V,H),0.);
 float al=r*r,a2=al*al,q=nh*nh*(a2-1.)+1.,D=a2/(3.1416*q*q),k=al*.5+.02,l=max(nl,0.);float G=1./((l*(1.-k)+k)*(nv*(1.-k)+k)*4.);
 vec3 f0=mix(vec3(.04),a,mt),F=f0+(1.-f0)*pow(1.-vh,5.);
 vec3 c=a*(1.-mt)*(LC*d*sh+amb(N));c+=LC*min(D*G,14.)*F*l*sh;
 vec3 Fe=f0+(max(vec3(1.-r),f0)-f0)*pow(1.-nv,5.);c+=sky(reflect(-V,N),r)*Fe*env*(.45+.55*sh);return c;}
vec3 tone(vec3 c,vec3 w){float g=smoothstep(uFogR.x,uFogR.y,length(w-uCam));c=mix(c,uFogC,g);c*=uExp;c=(c*(2.51*c+.03))/(c*(2.43*c+.59)+.14);return pow(clamp(c,0.,1.),vec3(1./2.2));}
`;
const FS_DEPTH=`#version 300 es
precision mediump float;void main(){}`;

const VS_PART=`#version 300 es
layout(location=0)in vec3 aP;layout(location=1)in vec3 aN;layout(location=2)in vec4 aC;uniform mat4 uVP,uM;out vec3 vL,vN,vW;out vec4 vC;
void main(){vec4 w=uM*vec4(aP,1.);vL=aP;vN=mat3(uM)*aN;vW=w.xyz;vC=aC;gl_Position=uVP*w;}`;
const FS_PART=COMMON+`in vec3 vL,vN,vW;in vec4 vC;uniform vec3 uTint;uniform float uSplat,uSeed,uHi,uIn,uAlpha;uniform int uKind,uNW;uniform vec4 uW[10];uniform vec2 uWo[10];
void main(){vec3 V=normalize(uCam-vW),N=normalize(vN);float bk=(uNW>0||uIn>.5)?smoothstep(-.08,-.32,dot(N,V)):0.;if(dot(N,V)<0.)N=-N;
 float bl=0.,rim=0.,deep=0.;
 for(int i=0;i<uNW;i++){vec3 d=vL-uW[i].xyz;float r=uW[i].w,q=length(d)/r;
  if(q<5.){vec4 a=nzs(vL*(.075/r)+uSeed),b=nzs(vL*(.24/r)+uSeed*2.);float n=a.r*.62+b.g*.38-.5,e=q+n*.62,op=uWo[i].x;
   if(op>0.){if(e<op)discard;rim=max(rim,smoothstep(op+.2,op+.05,e));}
   bl=max(bl,uWo[i].y*(1.-smoothstep(1.2,3.9,q+(a.b-.5)*3.2+(b.b-.5)*1.6)));deep=max(deep,uWo[i].y*(1.-smoothstep(1.,1.9,e)));}
  float dn=-d.y;if(dn>0.&&uWo[i].y>.05){float h=length(d.xz),lane=nzs(vec3(vL.xz*(.22/r)+uSeed*3.,uSeed)).g,ln=r*(1.5+7.*nzs(vec3(vL.xz*(.05/r),uSeed*.7)).r)*uWo[i].y;
   bl=max(bl,smoothstep(.56,.6,lane)*(1.-smoothstep(r*1.1,r*2.,h))*(1.-smoothstep(ln*.6,ln,dn)));}}
 vec4 n1=nzs(vL*.42+uSeed),n2=nz(vL*2.1);
 float s=n1.b*.6+nzs(vL*1.25+uSeed).r*.4,th=mix(.86,.40,uSplat);bl=max(bl,smoothstep(th,th+.05,s)*step(.01,uSplat));
 vec3 alb=vC.rgb*uTint*(.72+.56*n1.r);float r=vC.a+.12*(n1.g-.5),wrap=.05,env=1.;
 N=normalize(N+(n2.rgb-.5)*.06+(n1.rgb-.5)*.03);
 if(uKind==1){vec3 g=sin(vL*230.);N=normalize(N+g*.10);r=.22;}
 else if(uKind==2){vec4 v=nzs(vL*3.1+uSeed),w2=nzs(vL*7.+uSeed);float vein=smoothstep(.47,.5,v.g)*smoothstep(.53,.5,v.g);alb=vC.rgb*(.8+.4*w2.r);alb=mix(alb,alb*vec3(.5,.2,.35),vein*.7);N=normalize(N+(w2.rgb-.5)*.35);r=.12+.1*w2.b;wrap=.4;env=1.6;}
 else if(uKind==3){vec4 v=nzs(vL*4.+uSeed);alb=vC.rgb*(.85+.25*v.r);r=.4;N=normalize(N+(v.rgb-.5)*.2);}
 alb=mix(alb,vec3(.30,.17,.075),rim*.85);r=mix(r,.6,rim);
 float tk=clamp(max(deep,smoothstep(.35,.7,n1.g*.7+n2.r*.3)),0.,1.);vec3 bc=mix(mix(alb*.35,uBlood,.75),uBlood*.38,tk);alb=mix(alb,bc,bl*.95);r=mix(r,mix(.26,.12,tk),bl);
 vec4 n3=nz(vL*.9+uSeed);N=normalize(N+(n3.rgb-.5)*(.28*bl+.5*bk));alb=mix(alb,mix(uBlood*.35,uBlood*1.1+vec3(.05,.015,.012),n3.a*n1.r*1.6),bk);r=mix(r,.24,bk);
 float sh=shadow(vW,N);vec3 c=shade(alb,r,0.,env,wrap,N,V,sh,vW);
 c+=uHi*vec3(1.,.80,.42)*(.015+1.1*pow(1.-max(dot(N,V),0.),3.));
 o=vec4(tone(c,vW),uAlpha);}`;

const VS_LUMP=`#version 300 es
precision highp float;precision highp sampler3D;layout(location=0)in vec3 aP;layout(location=2)in vec3 iP;layout(location=3)in vec4 iQ;layout(location=4)in vec4 iS;layout(location=5)in vec4 iC;
uniform mat4 uVP;uniform sampler3D uNz;out vec3 vL,vN,vW;out vec4 vC;
vec3 rot(vec4 q,vec3 v){return v+2.*cross(q.xyz,cross(q.xyz,v)+q.w*v);}
void main(){float sm=iC.a>1.5?.15:1.;vec4 n=textureLod(uNz,aP*.055+iS.w,0.),m=textureLod(uNz,aP*.17+iS.w*1.7,0.);
 float k=1.+((n.r-.5)*1.1+(m.g-.5)*.42)*sm;vec3 p=aP*k*iS.xyz;vec3 N=normalize(aP/iS.xyz*min(iS.x,min(iS.y,iS.z))+((n.gba-.5)*1.1+(m.rgb-.5)*.9)*sm);
 vL=aP*k+iS.w*37.;vN=rot(iQ,N);vW=iP+rot(iQ,p);vC=iC;gl_Position=uVP*vec4(vW,1.);}`;
const FS_LUMP=COMMON+`in vec3 vL,vN,vW;in vec4 vC;
void main(){vec3 V=normalize(uCam-vW),N=normalize(vN);if(dot(N,V)<0.)N=-N;
 vec4 a=nz(vL*.09),b=nz(vec3(vL.x*.5,vL.y*.06,vL.z*.5)),c2=nz(vL*.42);
 vec3 alb;float r;
 if(vC.a<.5){float f=b.r*.6+c2.g*.4;
  vec3 meat=mix(uBlood*.5,uBlood*1.25+vec3(.10,.028,.024),smoothstep(.34,.72,f));
  alb=mix(meat,vec3(.50,.30,.17),smoothstep(.63,.74,a.g*.65+c2.b*.35)*.6);
  alb=mix(alb,uBlood*.45,smoothstep(.48,.66,a.b)*.8)*vC.rgb;r=.2+.15*c2.r;N=normalize(N+(b.rgb-.5)*.75+(c2.rgb-.5)*.55);}
 else if(vC.a<1.5){alb=mix(vC.rgb*(.7+.6*a.r),uBlood*.7,smoothstep(.45,.6,a.b)*.9);r=.35;N=normalize(N+(c2.rgb-.5)*.3);}
 else{alb=mix(vC.rgb,uBlood*.9,smoothstep(.5,.65,a.b)*.7);r=.12;N=normalize(N+(c2.rgb-.5)*.08);}
 o=vec4(tone(shade(alb,r,0.,1.25,.28,N,V,shadow(vW,N),vW),vW),1.);}`;

const VS_ROPE=`#version 300 es
layout(location=0)in vec3 aP;layout(location=1)in vec3 aN;layout(location=2)in vec3 aC;uniform mat4 uVP;out vec3 vN,vW,vC;
void main(){vN=aN;vW=aP;vC=aC;gl_Position=uVP*vec4(aP,1.);}`;
const FS_ROPE=COMMON+`in vec3 vN,vW,vC;void main(){vec3 V=normalize(uCam-vW),N=normalize(vN);vec4 a=nz(vW*1.1),b=nz(vW*.35);
 vec3 alb=mix(vC*(.75+.5*a.r),uBlood*.6,smoothstep(.46,.64,b.g*.6+a.b*.4)*.85);N=normalize(N+(a.rgb-.5)*.5);
 o=vec4(tone(shade(alb,.2,0.,1.25,.25,N,V,shadow(vW,N),vW),vW),1.);}`;

const VS_DROP=`#version 300 es
layout(location=2)in vec3 iP;layout(location=3)in vec3 iV;layout(location=4)in vec2 iS;uniform mat4 uVP;uniform vec3 uCam,uR,uU;uniform float uStr;out vec2 vU;out vec3 vW,vX,vY,vF;flat out float vH,vSt;
void main(){vec2 q=vec2(float(gl_VertexID&1),float(gl_VertexID>>1))*2.-1.;vec3 F=normalize(cross(uR,uU));vec3 v=iV-F*dot(iV,F);float s=length(v);
 vX=s>.2?v/s:-uU;vY=normalize(cross(F,vX));float st=1.+min(s*.5*uStr,5.);vec3 w=iP+vX*(q.x*st-(st-1.))*iS.x+vY*q.y*iS.x;vU=vec2(q.x*st,q.y);vW=w;vF=F;vH=iS.y;vSt=st;gl_Position=uVP*vec4(w,1.);}`;
const FS_DROP=COMMON+`in vec2 vU;in vec3 vW,vX,vY,vF;flat in float vH,vSt;uniform vec4 uDC;
void main(){float st=vSt,hx=st-1.,x=vU.x,y=vU.y;vec2 nn;float z;
 if(x>hx){vec2 d=vec2(x-hx,y);float r2=dot(d,d);if(r2>1.)discard;nn=d;z=sqrt(1.-r2);}
 else{float t=clamp((x+st)/(hx+st),0.,1.),w=pow(t,1.6)*(1.-.15*(1.-t));if(abs(y)>w)discard;float k=y/max(w,.001);nn=vec2(-.25*(1.-t),k)*vec2(1.,1.);z=sqrt(max(0.,1.-k*k));nn.y*=1.;}
 vec3 V=normalize(uCam-vW),N=normalize(vX*nn.x+vY*nn.y+V*z*1.2);
 if(uDC.w>.5){o=vec4(tone(shade(uDC.rgb,.45,0.,.3,.15,N,V,1.,vW),vW),1.);return;}
 vec3 a=uBlood*(.4+.7*vH);vec3 c=shade(a,.06,0.,1.4,.2,N,V,1.,vW);
 c+=uBlood*2.2*pow(1.-z,2.)*max(dot(-V,lDir(vW)),0.)*lCol(vW)*.15;
 o=vec4(tone(c,vW),1.);}`;

const VS_GROUND=`#version 300 es
layout(location=0)in vec2 aP;uniform mat4 uVP;uniform float uGS;out vec3 vW;void main(){vW=vec3(aP.x*uGS,0.,aP.y*uGS);gl_Position=uVP*vec4(vW,1.);}`;
const FS_GROUND=COMMON+`in vec3 vW;uniform sampler2D uSand,uMap,uTer;uniform int uMat,uOut;uniform float uW,uMW,uTerOn;
void main(){vec3 V=normalize(uCam-vW);vec2 x=vW.xz;float ed=max(abs(x.x),abs(x.y));vec4 a=texture(uSand,x*.31),b=texture(uSand,x*.071+.37),g=texture(uSand,x*1.35);
 vec2 uv=x/uMW+.5;const float e=1.5/${MAPS}.;vec4 m=texture(uMap,uv);vec3 mx=texture(uMap,uv+vec2(e,0)).rgb,my=texture(uMap,uv+vec2(0,e)).rgb;
 float in_=uOut==0?1.-smoothstep(uW-.05,uW+.05,ed):1.;
 vec3 alb;float r,mt=0.,env=.12,dk=1.;vec2 nn;
 if(uMat==0){vec3 sand=mix(vec3(.37,.215,.11),vec3(.66,.44,.255),smoothstep(.2,.8,b.a*.6+a.a*.4))*(.66+.68*g.a);vec3 dirt=mix(vec3(.10,.115,.03),vec3(.17,.19,.055),a.a)*(.7+.6*g.a);
  alb=mix(dirt,sand,in_);nn=(a.rg-.5)*.8+(b.rg-.5)*.9+(g.rg-.5)*.6;r=.93;}
 else if(uMat==1){float st=smoothstep(.5,.78,b.a*.7+a.a*.3);alb=mix(vec3(.80,.79,.75),vec3(.50,.45,.33),st*.4+smoothstep(uW-1.8,uW,ed)*.3);
  float sp=smoothstep(.7,.74,texture(uSand,x*.6+.3).a);alb*=1.-.15*sp;nn=(g.rg-.5)*.05;r=mix(.07,.35,st);env=1.1;dk=.4;}
 else if(uMat==2){float k=b.a*.55+a.a*.3+g.a*.15;alb=mix(vec3(.13,.125,.115),vec3(.36,.35,.33),smoothstep(.25,.8,k));
  float cr=1.-smoothstep(.0,.014,abs(texture(uSand,x*.045+.7).a-.5));alb*=1.-.75*cr*smoothstep(.35,.65,b.r);
  float damp=smoothstep(.55,.72,texture(uSand,x*.03+.2).a);alb*=1.-.45*damp;alb=mix(alb,alb*vec3(1.1,.8,.6),smoothstep(.6,.75,texture(uSand,x*.05+.9).a)*.6);
  nn=(a.rg-.5)*.9+(g.rg-.5)*.9;r=mix(.92,.45,damp);env=mix(.1,.6,damp);}
 else if(uMat==4){vec4 c2=texture(uSand,x*.021+.6);float gr=smoothstep(.42,.6,b.a*.6+c2.a*.5);vec3 soil=mix(vec3(.16,.10,.05),vec3(.30,.20,.11),a.a)*(.7+.6*g.a),grass=mix(vec3(.075,.12,.03),vec3(.17,.22,.06),a.a*.7+g.a*.3)*(.7+.5*g.r);
  alb=mix(soil,grass,gr);nn=(a.rg-.5)*.9+(g.rg-.5)*.8;r=mix(.95,.75,gr);dk=.6;}
 else{vec4 br=texture(uSand,vec2(x.x*.06,x.y*16.)),b2=texture(uSand,vec2(x.x*.2,x.y*40.)),sm=texture(uSand,x*.09+.3);alb=vec3(.64,.65,.67)*(.93+.07*br.a+.05*b2.a);mt=1.;r=.2+.06*b2.a+.12*smoothstep(.45,.75,sm.a);nn=(br.rg-.5)*.03;env=1.;dk=.3;
  alb*=1.-.35*smoothstep(uW-.5,uW,ed);}
 float dp=m.b;alb*=1.-.22*clamp(dp,0.,1.)*in_*dk;nn+=((mx.b-m.b)*vec2(1.6,0.)+(my.b-m.b)*vec2(0.,1.6))*dk;
 float am=m.r+(g.a-.5)*.16*smoothstep(0.,.2,m.r)+(a.a-.5)*.14*smoothstep(0.,.2,m.r),bl=smoothstep(.10,.26,am),th=smoothstep(.25,.95,am),wet=m.g*bl;
 vec3 base=alb*(1.-mt*.5);vec3 dry=mix(base*uBlood*2.2+uBlood*.18,uBlood*.26,th*.8),fr=mix(base*uBlood*1.8+uBlood*.45,uBlood*.22,th);
 alb=mix(alb,mix(dry,fr,wet),bl*.96);mt*=1.-bl;vec2 bn=vec2(mx.r-m.r,my.r-m.r)*-2.2*th;nn=mix(nn,nn*.22+bn,smoothstep(.2,.8,wet)*th);
 r=mix(r,mix(.72,.10,wet*smoothstep(.0,.6,th+.15)),bl);env=mix(env,mix(.12,.55,wet),bl);vec3 N=normalize(vec3(nn.x,1.,nn.y));float sh=shadow(vW,vec3(0,1,0));
 vec3 c=shade(alb,r,mt,env,0.,N,V,sh,vW);
 if(uTerOn>.5){vec2 tu=x/(uW*2.)+.5;const float te=1./64.;vec3 cols[3]=vec3[3](vec3(1.,.38,.1),vec3(.3,.95,.3),vec3(.35,.55,1.));
  vec4 T=texture(uTer,tu);float mxv=max(T.r,max(T.g,T.b));int id=mxv<.15?-1:T.r==mxv?0:T.g==mxv?1:2;
  float edge=0.;for(int k=0;k<8;k++){float a=float(k)*.785;vec4 T2=texture(uTer,tu+vec2(cos(a),sin(a))*te*.9);float m2=max(T2.r,max(T2.g,T2.b));int id2=m2<.15?-1:T2.r==m2?0:T2.g==m2?1:2;if(id2!=id)edge=1.;}
  float L=dot(c,vec3(.3,.5,.2));if(id>=0){vec3 tc=cols[id];c=mix(c,tc*L*1.4,.32);}
  if(edge>0.&&id>=0){vec3 tc=cols[id];c=mix(c,tc*(L*1.2+.35),.75*(.75+.25*sin(uT*3.+x.x*.7+x.y*.7)));}}
 o=vec4(tone(c,vW),1.);}`;

const VS_PROP=`#version 300 es
layout(location=0)in vec3 aP;layout(location=1)in vec3 aN;layout(location=2)in vec4 aC;layout(location=3)in float aM;uniform mat4 uVP,uM;out vec3 vL,vN,vW;out vec4 vC;out float vM;
void main(){vec4 w=uM*vec4(aP,1.);vL=aP;vN=mat3(uM)*aN;vW=w.xyz;vC=aC;vM=aM;gl_Position=uVP*w;}`;
const FS_PROP=COMMON+`in vec3 vL,vN,vW;in vec4 vC;in float vM;uniform float uSplat,uHi;
void main(){vec3 V=normalize(uCam-vW),N0=normalize(vN),N=N0;if(dot(N,V)<0.)N=-N;vec3 alb=vC.rgb;float r=vC.a,env=1.,mt=0.;int m=int(vM+.5);
 if(m==7){o=vec4(tone(vC.rgb*vC.a,vW),1.);return;}
 if(m==1||m==2){vec3 q=m==1?vec3(vL.x*.018,vL.y*.5,vL.z*.5):vec3(vL.x*.5,vL.y*.5,vL.z*.018);vec4 g=nz(q),h=nz(q*4.3+.2);float k=g.r*.6+h.g*.4;
  alb*=mix(.55,1.3,smoothstep(.3,.7,k));alb=mix(alb,alb*.4,smoothstep(.62,.7,g.b)*.7);N=normalize(N+(h.rgb-.5)*.22);r=max(r,.6);env=.4;}
 else if(m==3){vec4 g=nz(vL*1.4),h=nz(vL*3.3);alb*=.7+.3*g.r+.35*h.g;N=normalize(N+(h.rgb-.5)*.6+(g.rgb-.5)*.4);env=.1;}
 else if(m==4){vec4 g=nz(vec3(vL.x*.05,vL.y*1.8,vL.z*1.8)),h=nzs(vL*.35);mt=1.;r+=.1*(g.r-.5);alb*=.85+.3*g.g;N=normalize(N+(g.rgb-.5)*.05);
  float ru=smoothstep(.5,.68,h.r*.7+g.b*.3)*step(.45,vC.a);alb=mix(alb,vec3(.22,.08,.03)*(.6+.8*g.a),ru);mt=1.-ru;r=mix(r,.85,ru);}
 else if(m==5){vec2 q=(abs(N0.x)>.5?vL.zy:vL.xy)*vec2(1.8,3.6);q.x+=step(1.,mod(q.y,2.))*.5;vec2 f=fract(q),id=floor(q);float mo=step(.07,f.x)*step(.1,f.y);
  vec4 g=nz(vec3(id*.37,.5)),h=nz(vL*1.7);alb=mix(vec3(.16,.15,.13),vC.rgb*(.65+.6*g.r)*(.8+.4*h.g),mo);N=normalize(N+(h.rgb-.5)*.4);r=.9;env=.1;}
 else if(m==6){alb=vC.rgb*.3;r=.05;env=1.6;}
 else if(m==8){vec2 q=(abs(N0.y)>.5?vL.xz:abs(N0.x)>.5?vL.zy:vL.xy)*1.1;vec2 f=fract(q);float gr=step(.035,f.x)*step(.035,f.y)*step(f.x,.965)*step(f.y,.965);
  vec4 g=nz(vec3(floor(q)*.31,.2)),h=nz(vL*.8);alb=mix(vec3(.30,.29,.26)*(.6+.5*h.r),vC.rgb*(.9+.15*g.r),gr);r=mix(.85,.1,gr);env=mix(.1,1.2,gr);}
 else if(m==9){vec4 g=nzs(vL*.25);alb*=.94+.08*g.r;alb=mix(alb,vec3(.5,.45,.32),smoothstep(.62,.78,g.g)*.25);r=.09;env=1.2;}
 else{vec4 g=nz(vL*.3);r+=.15*(g.r-.5);alb*=.93+.14*g.g;}
 float s=nz(vL*.16).b*.6+nz(vL*.7).r*.4,th=mix(.9,.42,uSplat),bl=smoothstep(th,th+.05,s)*step(.01,uSplat);alb=mix(alb,uBlood*.8,bl*.94);r=mix(r,.16,bl);mt*=1.-bl;
 vec3 c=shade(alb,r,mt,env,.0,N,V,shadow(vW,N),vW);c+=uHi*vec3(1.,.82,.42)*(.02+.8*pow(1.-max(dot(N,V),0.),2.5));o=vec4(tone(c,vW),1.);}`;

const VS_GRASS=`#version 300 es
layout(location=2)in vec4 iA;layout(location=3)in vec4 iB;uniform mat4 uVP;uniform vec3 uCam;uniform float uT;out vec3 vW,vN;out vec2 vG;
void main(){int i=gl_VertexID;float t=float(i>>1)/4.,sd=(i&1)==0?-1.:1.;vec3 b=vec3(iA.x,-.05,iA.y);
 float k=mix(.16,1.,smoothstep(3.5,9.,length(b.xz-uCam.xz)));float h=iA.z*k;vec2 d=vec2(cos(iA.w),sin(iA.w)),s=vec2(-d.y,d.x);
 float lean=iB.x+.10*sin(uT*1.3+iA.x*.8+iA.y*.6);vec3 p=b+vec3(d.x,0.,d.y)*lean*t*t*h+vec3(0.,h*t*(1.-.18*lean*t),0.)+vec3(s.x,0.,s.y)*sd*iB.y*(1.-t*t*.96);
 vN=normalize(vec3(d.x,.0,d.y)*-.6+vec3(s.x,0.,s.y)*sd*.5+vec3(0.,.8,0.));vW=p;vG=vec2(t,iB.z);gl_Position=uVP*vec4(p,1.);}`;
const FS_GRASS=COMMON+`in vec3 vW,vN;in vec2 vG;void main(){vec3 V=normalize(uCam-vW),N=normalize(vN);if(dot(N,V)<0.)N=-N;
 vec3 a=mix(vec3(.05,.10,.015),mix(vec3(.17,.30,.045),vec3(.33,.34,.07),vG.y),vG.x);vec3 c=shade(a,.45,0.,.6,.5,N,V,mix(.35,1.,vG.x),vW);
 c+=a*uLC*.35*pow(max(dot(-V,uLD),0.),3.)*vG.x;o=vec4(tone(c,vW),1.);}`;

const VS_SKY=`#version 300 es
out vec2 vU;void main(){vU=vec2(float((gl_VertexID<<1)&2),float(gl_VertexID&2))*2.-1.;gl_Position=vec4(vU,.9999,1.);}`;
const FS_SKY=COMMON+`in vec2 vU;uniform vec3 uR,uU,uF;uniform vec2 uA;uniform int uSkyT;void main(){vec3 d=normalize(uF+uR*vU.x*uA.x+uU*vU.y*uA.y);
 float an=atan(d.z,d.x);vec3 c;
 if(uSkyT==0){vec3 q=vec3(an*.16,d.y*.34,.2);float a=nzs(q).r,b=nzs(q*2.7+.3).g,e=nzs(q*6.5+.6).b;
  float h=.20+.14*nzs(vec3(an*.10,.3,.2)).r+.07*nzs(vec3(an*.42,.1,.7)).g+.025*e;c=sky(d,.3);
  vec3 g=mix(vec3(.10,.15,.035),vec3(.62,.60,.20),smoothstep(.25,.8,a*.45+b*.35+e*.2+d.y*.5));g=mix(vec3(.50,.52,.22),g,smoothstep(-.01,.06,d.y));
  c=mix(g,c,smoothstep(h-.035,h+.035,d.y));}
 else{float n=nzs(vec3(an*.5,d.y*1.5,.3)).r;c=mix(uGND,uSKH,smoothstep(-.3,.25,d.y))*(.8+.4*n);c=mix(c,uSKT,smoothstep(.3,.9,d.y));c=mix(c,uFogC,.55);}
 o=vec4(tone(c,uCam),1.);}`;

const VS_STAMP=`#version 300 es
layout(location=2)in vec4 iA;layout(location=3)in vec4 iB;uniform float uMW;out vec2 vU;flat out vec4 vB;
void main(){vec2 q=vec2(float(gl_VertexID&1),float(gl_VertexID>>1))*2.-1.;vU=q*1.15;vB=iB;vec2 p=vU*vec2(iA.z*iB.w,iA.z);float c=cos(iA.w),s=sin(iA.w);
 p=vec2(p.x*c-p.y*s,p.x*s+p.y*c)+iA.xy;gl_Position=vec4(p/(uMW*.5),0.,1.);}`;
const FS_STAMP=`#version 300 es
precision highp float;precision highp sampler3D;in vec2 vU;flat in vec4 vB;uniform sampler3D uNz;out vec4 o;
vec4 nz(vec3 p){p=p*32.-.5;vec3 i=floor(p),f=p-i;f=f*f*(3.-2.*f);return texture(uNz,(i+f+.5)/32.);}
void main(){float d=length(vU),sd=vB.z;vec2 dr=vU/max(d,.001);
 if(vB.x<.5){float n=nz(vec3(vU*.045+sd,sd*.7)).r-.5;float a=smoothstep(1.,.45,d*(1.+n*1.1));o=vec4(a*vB.y,a,0.,0.);}
 else if(vB.x<1.5){float sp=nz(vec3(dr*.16+sd,sd)).r,s2=nz(vec3(dr*.36+sd,sd*1.3)).g;float R=.26+.95*pow(clamp(sp*.62+s2*.5-.14,0.,1.),2.4);
  float a=smoothstep(R,R*.72,d);float q=nz(vec3(vU*.33+sd,sd)).b,q2=nz(vec3(vU*.7+sd,sd)).r;
  float k=smoothstep(.69,.74,q)*smoothstep(1.1,.5,d)+smoothstep(.73,.78,q2)*smoothstep(1.12,.4,d);a=max(a,min(k,1.)*.75);o=vec4(a*vB.y,a,0.,0.);}
 else if(vB.x<2.5){o=vec4(0.,0.,vB.y*(1.-smoothstep(.2,1.,d)),0.);}
 else{vec2 u=vU*vec2(1.,2.2);float t=length(u+vec2(0.,.25))<.55||length(u-vec2(.1,.55))<.3?1.:0.;o=vec4(t*vB.y,t*.8,0.,0.);}}`;
const FS_FILL=`#version 300 es
precision highp float;uniform vec4 uC;out vec4 o;void main(){o=uC;}`;

const VS_UNIT=`#version 300 es
layout(location=0)in vec3 aP;layout(location=1)in vec3 aN;layout(location=2)in vec4 aC;layout(location=3)in vec4 iP;layout(location=4)in vec4 iS;layout(location=5)in vec3 iT;uniform mat4 uVP;out vec3 vN,vW,vL;out vec4 vC;flat out vec3 vT;flat out float vD;
void main(){float c=cos(iP.w),s=sin(iP.w);vec3 p=aP*iS.x,n=aN;if(iS.y>.5){p.y=-p.y*.5;n.y=-n.y;}float b=sin(iS.z)*.04*iS.x*(1.-iS.y);if(aP.y<-.2*iS.x&&iS.y<.5)p.x+=sin(iS.z*2.+aP.x*3.)*.08*iS.x;
 p=vec3(p.x*c+p.z*s,p.y+b,-p.x*s+p.z*c);n=vec3(n.x*c+n.z*s,n.y,-n.x*s+n.z*c);vW=iP.xyz+p;vN=n;vL=aP;vC=aC;vT=iT;vD=iS.y;gl_Position=uVP*vec4(vW,1.);}`;
const FS_UNIT=COMMON+`in vec3 vN,vW,vL;in vec4 vC;flat in vec3 vT;flat in float vD;void main(){vec3 V=normalize(uCam-vW),N=normalize(vN);if(dot(N,V)<0.)N=-N;vec4 n1=nzs(vL*.42);vec3 alb=vC.rgb*vT*(.72+.56*n1.r);if(vD>.5)alb=mix(alb,uBlood*.5,smoothstep(.4,.6,n1.b));
 o=vec4(tone(shade(alb,vC.a,0.,1.,.05,N,V,shadow(vW,N),vW),vW),1.);}`;
function mk(vs,fs){const p=gl.createProgram();for(const[t,s]of[[gl.VERTEX_SHADER,vs],[gl.FRAGMENT_SHADER,fs]]){const h=gl.createShader(t);gl.shaderSource(h,s);gl.compileShader(h);gl.attachShader(p,h);
  p['s'+t]=h}gl.linkProgram(p);if(!gl.getProgramParameter(p,gl.LINK_STATUS))throw new Error('shader: '+(gl.getShaderInfoLog(p['s'+gl.VERTEX_SHADER])||gl.getShaderInfoLog(p['s'+gl.FRAGMENT_SHADER])||gl.getProgramInfoLog(p)));
 const u={};for(let i=0,n=gl.getProgramParameter(p,gl.ACTIVE_UNIFORMS);i<n;i++){const a=gl.getActiveUniform(p,i),k=a.name.replace('[0]','');u[k]=gl.getUniformLocation(p,a.name)}
 gl.useProgram(p);if(u.uSh)gl.uniform1i(u.uSh,0);if(u.uNz)gl.uniform1i(u.uNz,1);if(u.uSand)gl.uniform1i(u.uSand,2);if(u.uMap)gl.uniform1i(u.uMap,3);if(u.uTer)gl.uniform1i(u.uTer,4);return{p,u}}
const P={part:mk(VS_PART,FS_PART),lump:mk(VS_LUMP,FS_LUMP),rope:mk(VS_ROPE,FS_ROPE),drop:mk(VS_DROP,FS_DROP),ground:mk(VS_GROUND,FS_GROUND),prop:mk(VS_PROP,FS_PROP),grass:mk(VS_GRASS,FS_GRASS),sky:mk(VS_SKY,FS_SKY),
 stamp:mk(VS_STAMP,FS_STAMP),unit:mk(VS_UNIT,FS_UNIT),dUnit:mk(VS_UNIT,FS_DEPTH),fill:mk(VS_SKY,FS_FILL),dPart:mk(VS_PART,FS_DEPTH),dLump:mk(VS_LUMP,FS_DEPTH),dRope:mk(VS_ROPE,FS_DEPTH),dProp:mk(VS_PROP,FS_DEPTH)};
// ---- textures
const seedRnd=(s=>()=>{s|=0;s=s+0x6D2B79F5|0;let t=Math.imul(s^s>>>15,1|s);t=t+Math.imul(t^t>>>7,61|t)^t;return((t^t>>>14)>>>0)/4294967296})(7);
const tNz=gl.createTexture();{const n=32,d=new Uint8Array(n*n*n*4);for(let i=0;i<d.length;i++)d[i]=seedRnd()*256;gl.activeTexture(gl.TEXTURE1);gl.bindTexture(gl.TEXTURE_3D,tNz);
 gl.texImage3D(gl.TEXTURE_3D,0,gl.RGBA8,n,n,n,0,gl.RGBA,gl.UNSIGNED_BYTE,d);for(const k of[gl.TEXTURE_WRAP_S,gl.TEXTURE_WRAP_T,gl.TEXTURE_WRAP_R])gl.texParameteri(gl.TEXTURE_3D,k,gl.REPEAT);
 gl.texParameteri(gl.TEXTURE_3D,gl.TEXTURE_MIN_FILTER,gl.LINEAR);gl.texParameteri(gl.TEXTURE_3D,gl.TEXTURE_MAG_FILTER,gl.LINEAR)}
const tSand=gl.createTexture();{const n=512,h=new Float32Array(n*n);let amp=1;
 for(let c=8;c<=256;c*=2){const g=new Float32Array(c*c);for(let i=0;i<g.length;i++)g[i]=seedRnd();const s=c/n;
  for(let y=0;y<n;y++){const fy=y*s,iy=fy|0,ty=fy-iy,y0=iy*c,y1=((iy+1)%c)*c,uy=ty*ty*(3-2*ty);for(let x=0;x<n;x++){const fx=x*s,ix=fx|0,tx=fx-ix,x1=(ix+1)%c,ux=tx*tx*(3-2*tx);
   const a=g[y0+ix],b=g[y0+x1],e=g[y1+ix],f=g[y1+x1];h[y*n+x]+=amp*(a+(b-a)*ux+(e-a)*uy+(a-b-e+f)*ux*uy-.5)}}amp*=.62}
 const d=new Uint8Array(n*n*4);for(let y=0;y<n;y++)for(let x=0;x<n;x++){const i=y*n+x,v=h[i],dx=h[y*n+(x+1)%n]-v,dy=h[((y+1)%n)*n+x]-v;d[i*4]=clamp(127.5-dx*420,0,255);d[i*4+1]=clamp(127.5-dy*420,0,255);d[i*4+3]=clamp(127.5+v*150,0,255)}
 gl.activeTexture(gl.TEXTURE2);gl.bindTexture(gl.TEXTURE_2D,tSand);gl.texImage2D(gl.TEXTURE_2D,0,gl.RGBA8,n,n,0,gl.RGBA,gl.UNSIGNED_BYTE,d);gl.generateMipmap(gl.TEXTURE_2D);
 gl.texParameteri(gl.TEXTURE_2D,gl.TEXTURE_MIN_FILTER,gl.LINEAR_MIPMAP_LINEAR);const ax=gl.getExtension('EXT_texture_filter_anisotropic');if(ax)gl.texParameterf(gl.TEXTURE_2D,ax.TEXTURE_MAX_ANISOTROPY_EXT,4)}
const tMap=gl.createTexture(),fMap=gl.createFramebuffer();gl.activeTexture(gl.TEXTURE3);gl.bindTexture(gl.TEXTURE_2D,tMap);gl.texStorage2D(gl.TEXTURE_2D,1,gl.RGBA8,MAPS,MAPS);
gl.texParameteri(gl.TEXTURE_2D,gl.TEXTURE_MIN_FILTER,gl.LINEAR);gl.texParameteri(gl.TEXTURE_2D,gl.TEXTURE_WRAP_S,gl.CLAMP_TO_EDGE);gl.texParameteri(gl.TEXTURE_2D,gl.TEXTURE_WRAP_T,gl.CLAMP_TO_EDGE);
gl.bindFramebuffer(gl.FRAMEBUFFER,fMap);gl.framebufferTexture2D(gl.FRAMEBUFFER,gl.COLOR_ATTACHMENT0,gl.TEXTURE_2D,tMap,0);gl.clearColor(0,0,0,0);gl.clear(gl.COLOR_BUFFER_BIT);
const tTer=gl.createTexture();gl.activeTexture(gl.TEXTURE4);gl.bindTexture(gl.TEXTURE_2D,tTer);gl.texImage2D(gl.TEXTURE_2D,0,gl.RGBA8,64,64,0,gl.RGBA,gl.UNSIGNED_BYTE,new Uint8Array(64*64*4));gl.texParameteri(gl.TEXTURE_2D,gl.TEXTURE_MIN_FILTER,gl.LINEAR);gl.texParameteri(gl.TEXTURE_2D,gl.TEXTURE_WRAP_S,gl.CLAMP_TO_EDGE);gl.texParameteri(gl.TEXTURE_2D,gl.TEXTURE_WRAP_T,gl.CLAMP_TO_EDGE);gl.activeTexture(gl.TEXTURE0);
const tSh=gl.createTexture(),fSh=gl.createFramebuffer();gl.activeTexture(gl.TEXTURE0);gl.bindTexture(gl.TEXTURE_2D,tSh);gl.texStorage2D(gl.TEXTURE_2D,1,gl.DEPTH_COMPONENT24,SMS,SMS);
gl.texParameteri(gl.TEXTURE_2D,gl.TEXTURE_MIN_FILTER,gl.LINEAR);gl.texParameteri(gl.TEXTURE_2D,gl.TEXTURE_MAG_FILTER,gl.LINEAR);gl.texParameteri(gl.TEXTURE_2D,gl.TEXTURE_COMPARE_MODE,gl.COMPARE_REF_TO_TEXTURE);gl.texParameteri(gl.TEXTURE_2D,gl.TEXTURE_COMPARE_FUNC,gl.LEQUAL);
gl.bindFramebuffer(gl.FRAMEBUFFER,fSh);gl.framebufferTexture2D(gl.FRAMEBUFFER,gl.DEPTH_ATTACHMENT,gl.TEXTURE_2D,tSh,0);gl.drawBuffers([gl.NONE]);gl.bindFramebuffer(gl.FRAMEBUFFER,null);

// ---- buffers
function vao(arrs,idx){const v=gl.createVertexArray();gl.bindVertexArray(v);for(const[l,d,n]of arrs){const b=gl.createBuffer();gl.bindBuffer(gl.ARRAY_BUFFER,b);gl.bufferData(gl.ARRAY_BUFFER,d,gl.STATIC_DRAW);gl.enableVertexAttribArray(l);gl.vertexAttribPointer(l,n,gl.FLOAT,false,0,0)}
 let t=0;if(idx){const b=gl.createBuffer();gl.bindBuffer(gl.ELEMENT_ARRAY_BUFFER,b);gl.bufferData(gl.ELEMENT_ARRAY_BUFFER,idx,gl.STATIC_DRAW);t=idx instanceof Uint32Array?gl.UNSIGNED_INT:gl.UNSIGNED_SHORT}gl.bindVertexArray(null);return{v,n:idx?idx.length:0,t}}
function inst(v,layout,cap){const stride=layout.reduce((s,x)=>s+x[1],0),b=gl.createBuffer(),data=new Float32Array(cap*stride);gl.bindVertexArray(v);gl.bindBuffer(gl.ARRAY_BUFFER,b);gl.bufferData(gl.ARRAY_BUFFER,data.byteLength,gl.DYNAMIC_DRAW);
 let o=0;for(const[l,n]of layout){gl.enableVertexAttribArray(l);gl.vertexAttribPointer(l,n,gl.FLOAT,false,stride*4,o*4);gl.vertexAttribDivisor(l,1);o+=n}gl.bindVertexArray(null);return{b,data,stride,cap,n:0}}
const upload=(i,n)=>{gl.bindBuffer(gl.ARRAY_BUFFER,i.b);gl.bufferSubData(gl.ARRAY_BUFFER,0,i.data,0,n*i.stride)};
function ico(sub_){const t=(1+Math.sqrt(5))/2;let v=[[-1,t,0],[1,t,0],[-1,-t,0],[1,-t,0],[0,-1,t],[0,1,t],[0,-1,-t],[0,1,-t],[t,0,-1],[t,0,1],[-t,0,-1],[-t,0,1]].map(norm);
 let f=[[0,11,5],[0,5,1],[0,1,7],[0,7,10],[0,10,11],[1,5,9],[5,11,4],[11,10,2],[10,7,6],[7,1,8],[3,9,4],[3,4,2],[3,2,6],[3,6,8],[3,8,9],[4,9,5],[2,4,11],[6,2,10],[8,6,7],[9,8,1]];
 for(let s=0;s<sub_;s++){const c={},m=(a,b)=>{const k=a<b?a+'_'+b:b+'_'+a;return c[k]??=v.push(norm(add(v[a],v[b])))-1};f=f.flatMap(([a,b,d])=>{const x=m(a,b),y=m(b,d),z=m(d,a);return[[a,x,z],[b,y,x],[d,z,y],[x,y,z]]})}
 return{p:new Float32Array(v.flat()),i:new Uint16Array(f.flat())}}
const LUMPL=[[2,3],[3,4],[4,4],[5,4]];
const icoA=ico(3),icoB=ico(MOBILE?1:2),vStump=vao([[0,icoA.p,3]],icoA.i),vGib=vao([[0,icoB.p,3]],icoB.i);
const iStump=inst(vStump.v,LUMPL,420),iGib=inst(vGib.v,LUMPL,320);
const DMAX=MOBILE?1400:2600,vDrop=gl.createVertexArray(),iDrop=inst(vDrop,[[2,3],[3,3],[4,2]],DMAX);
const vStamp=gl.createVertexArray(),iStamp=inst(vStamp,[[2,4],[3,4]],400);
const GN=MOBILE?1100:1900,vGrass=gl.createVertexArray(),iGrass=inst(vGrass,[[2,4],[3,4]],GN);

const vGround=vao([[0,new Float32Array([-1,-1,1,-1,-1,1,1,1]),2]]);
const vFly=gl.createVertexArray(),iFly=inst(vFly,[[2,3],[3,3],[4,2]],64);
const ROPEV=MOBILE?10000:16000,vRope=gl.createVertexArray(),ropeD=new Float32Array(ROPEV*9),ropeI=new Uint16Array(ROPEV*6),bRope=gl.createBuffer(),bRopeI=gl.createBuffer();
gl.bindVertexArray(vRope);gl.bindBuffer(gl.ARRAY_BUFFER,bRope);gl.bufferData(gl.ARRAY_BUFFER,ropeD.byteLength,gl.DYNAMIC_DRAW);for(let i=0;i<3;i++){gl.enableVertexAttribArray(i);gl.vertexAttribPointer(i,3,gl.FLOAT,false,36,i*12)}
gl.bindBuffer(gl.ELEMENT_ARRAY_BUFFER,bRopeI);gl.bufferData(gl.ELEMENT_ARRAY_BUFFER,ropeI.byteLength,gl.DYNAMIC_DRAW);gl.bindVertexArray(null);

// ---- toy geometry
class Geo{constructor(){this.p=[];this.n=[];this.c=[];this.m=[];this.i=[]}
 v(p,n,c,m){this.p.push(...p);this.n.push(...n);this.c.push(...c);this.m.push(m);return this.m.length-1}
 rbox(o,h,r,c,m=0,q=[0,0,0,1]){const k=[-1,-.999,-.5,.5,.999,1];for(let ax=0;ax<3;ax++)for(const s of[-1,1]){const b0=this.m.length,u=(ax+1)%3,w=(ax+2)%3;
   const g=a=>{const e=h[a]-r,L=[];for(let t=0;t<=3;t++)L.push(-h[a]+r*(1-Math.cos(t/3*Math.PI/2)));return[...L,-e*.33,e*.33,...L.map(x=>-x).reverse()]};const A=g(u),B=g(w);
   for(const x of A)for(const y of B){const p=[0,0,0];p[ax]=s*h[ax];p[u]=x;p[w]=y;const inn=p.map((t,j)=>clamp(t,-(h[j]-r),h[j]-r)),n=norm(sub(p,inn)),f=mad(inn,n,r);this.v(add(o,qrot(q,f)),qrot(q,n),c,m)}
   const N=B.length;for(let a=0;a<A.length-1;a++)for(let b=0;b<N-1;b++){const x=b0+a*N+b;this.i.push(x,x+1,x+N,x+1,x+N+1,x+N)}}return this}
 lathe(o,pr,c,m=0,seg=40,q=[0,0,0,1]){const b0=this.m.length,n=pr.length;for(let s=0;s<=seg;s++){const a=s/seg*TAU,ca=Math.cos(a),sa=Math.sin(a);for(let k=0;k<n;k++){const p=pr[k],a0=pr[Math.max(0,k-1)],a1=pr[Math.min(n-1,k+1)];let nx=a1[1]-a0[1],ny=-(a1[0]-a0[0]);const l=Math.hypot(nx,ny)||1;nx/=l;ny/=l;
   this.v(add(o,qrot(q,[p[0]*ca,p[1],p[0]*sa])),qrot(q,[nx*ca,ny,nx*sa]),typeof c==='function'?c(a,k/(n-1)):c,m)}}for(let s=0;s<seg;s++)for(let k=0;k<n-1;k++){const x=b0+s*n+k;this.i.push(x,x+1,x+n,x+1,x+n+1,x+n)}return this}
 done(){return vao([[0,new Float32Array(this.p),3],[1,new Float32Array(this.n),3],[2,new Float32Array(this.c),4],[3,new Float32Array(this.m),1]],new Uint32Array(this.i))}}
Geo.prototype.tube=function(a,b,r,c,m=0,seg=8,r2=r){const d=sub(b,a);return this.lathe(a,[[0,-r*.3],[r,0],[r2,len(d)],[0,len(d)+r2*.3]],c,m,seg,qfromTo([0,1,0],norm(d)))};
Geo.prototype.cyl=function(o,r,h,c,m=0,seg=32,q){const e=Math.min(.05,r*.15,h*.3);return this.lathe(o,[[0,0],[r-e,0],[r,e],[r,h-e],[r-e,h],[0,h]],c,m,seg,q)};
Geo.prototype.blob=function(o,r,c,m=0,sub_=2,rough=.28,seed=1){const s=ico(sub_),P=s.p,b0=this.m.length,N=P.length/3,pos=[],nrm=new Array(N).fill(0).map(()=>[0,0,0]);
 for(let i=0;i<N;i++){const p=[P[i*3],P[i*3+1],P[i*3+2]],k=1+rough*(Math.sin(p[0]*3.1+seed)*Math.sin(p[1]*2.7+seed*2)*.6+Math.sin(p[2]*5.3+seed*3)*.3+Math.sin((p[0]+p[1])*7+seed)*.12);pos.push(mul([p[0]*r[0],p[1]*r[1],p[2]*r[2]],k))}
 for(let i=0;i<s.i.length;i+=3){const a=s.i[i],b=s.i[i+1],d=s.i[i+2],n=cross(sub(pos[b],pos[a]),sub(pos[d],pos[a]));for(const k of[a,b,d])nrm[k]=add(nrm[k],n)}
 for(let i=0;i<N;i++)this.v(add(o,pos[i]),norm(nrm[i]),c,m);for(const k of s.i)this.i.push(b0+k);this.pts=pos;return this};

// ---------------------------------------------------------------- reading the uploaded rigs
const b64=s=>Uint8Array.from(atob(s),c=>c.charCodeAt(0));
function readGLB(src){const u=b64(src),dv=new DataView(u.buffer),jl=dv.getUint32(12,true),j=JSON.parse(new TextDecoder().decode(u.subarray(20,20+jl))),bo=20+jl+8;
 const acc=i=>{const a=j.accessors[i],v=j.bufferViews[a.bufferView],o=bo+(v.byteOffset||0)+(a.byteOffset||0),n=a.count*({SCALAR:1,VEC2:2,VEC3:3}[a.type]),T={5126:Float32Array,5123:Uint16Array,5125:Uint32Array}[a.componentType];return new T(u.slice(o,o+n*T.BYTES_PER_ELEMENT).buffer)};
 const par={};j.nodes.forEach((n,i)=>(n.children||[]).forEach(c=>par[c]=i));const WT={};
 const wt=i=>WT[i]||(WT[i]=(()=>{const n=j.nodes[i],q=n.rotation||[0,0,0,1],t=n.translation||[0,0,0];if(par[i]===undefined)return{q,p:t};const P=wt(par[i]);return{q:qmul(P.q,q),p:add(P.p,qrot(P.q,t))}})());
 const out={};j.nodes.forEach((n,i)=>{if(n.mesh===undefined)return;const w=wt(i);out[n.name]={o:w.p,prims:j.meshes[n.mesh].primitives.map(p=>{const P=acc(p.attributes.POSITION),N=acc(p.attributes.NORMAL),I=acc(p.indices),mt=j.materials[p.material]||{},pb=mt.pbrMetallicRoughness||{};
  for(let k=0;k<P.length;k+=3){const v=add(w.p,qrot(w.q,[P[k],P[k+1],P[k+2]])),m=qrot(w.q,[N[k],N[k+1],N[k+2]]);P[k]=v[0];P[k+1]=v[1];P[k+2]=v[2];N[k]=m[0];N[k+1]=m[1];N[k+2]=m[2]}
  return{P,N,I,col:pb.baseColorFactor||[1,1,1,1],rough:pb.roughnessFactor??.5,blend:mt.alphaMode=='BLEND'}})}});return out}

// ---------------------------------------------------------------- what each kind of piece is like
// t toughness, f strands [muscle,tendon,nerve,cord,gut], bl bleeding, m min mass
const KIND={body:{t:9,f:[6,2,1,2,1],bl:3,m:1,big:1},head:{t:1.9,f:[6,2,1,2,1],bl:2.2,m:.8,big:1},eye:{t:.5,f:[1,0,0,1],bl:.5,m:.12},mand:{t:.7,f:[2,1,1],bl:.45,m:.15},ant:{t:.4,f:[0,1,0],bl:.25,m:.08},
 palp:{t:.35,f:[0,1,0],bl:.2,m:.07},prob:{t:.55,f:[1,1,0],bl:.4,m:.09},legU:{t:.9,f:[4,1,1],bl:1,m:.3},legL:{t:.65,f:[2,1,1],bl:.65,m:.2},foot:{t:.4,f:[1,1,0],bl:.3,m:.1},
 pet:{t:1.4,f:[5,2,1,1,1],bl:2.5,m:.5,big:1},abd:{t:1.6,f:[5,1,0,0,3],bl:2.5,m:.8,big:1},wing:{t:.45,f:[0,2,0],bl:.3,m:.1},elytron:{t:1.3,f:[2,1,0],bl:.6,m:.5},halt:{t:.3,f:[0,1,0],bl:.15,m:.06},
 vert:{t:.55,f:[1,1,0,0],bl:.8,m:.15},heart:{t:.7,f:[2,0,0,2],bl:3,m:.2},stom:{t:.6,f:[1,0,0,0,2],bl:1.2,m:.25},brain:{t:.45,f:[0,0,2,1],bl:1.5,m:.18},venom:{t:.45,f:[0,1,0,1],bl:.6,m:.12}};
const INSIDE=new Set(['vert','heart','stom','brain','venom']);

// species: [id, nodes, parent, kind, label]
const SP={};
{const LEGS=['Front','Middle','Rear'],sideName={L:'Left',R:'Right'};
 const legSet=(L,mk)=>{const o=[];for(const s of['L','R'])for(const p of LEGS)o.push(...mk(s,p,sideName[s]+' '+p.toLowerCase()));return o};
 SP.ant={name:'Ant',file:'ant',k:.64,parts:[['thR',['Thorax_Rear'],null,'body','Back of the body'],['thF',['Thorax'],'thR','body','Front of the body',1],
  ['hdL',['Head'],'thF','head','Head'],['hdR',['Head_Right'],'hdL','head','Right half of the head',1],
  ['eyL',['Eye_L'],'hdL','eye','Left eye'],['eyR',['Eye_R'],'hdR','eye','Right eye'],['mdL',['Mandible_L'],'hdL','mand','Left jaw'],['mdR',['Mandible_R'],'hdR','mand','Right jaw'],
  ...['L','R'].flatMap(s=>{const h=s=='L'?'hdL':'hdR',n=sideName[s];return[['a1'+s,['Antenna_'+s+'_Upper'],h,'ant',n+' antenna'],['a2'+s,['Antenna_'+s+'_Lower'],'a1'+s,'ant',n+' antenna, lower'],['a3'+s,['Antenna_'+s+'_Tip'],'a2'+s,'ant',n+' antenna tip']]}),
  ...legSet(0,(s,p,n)=>[['u'+s+p,['Leg_'+s+'_'+p+'_Upper'],p=='Front'?'thF':'thR','legU',n+' leg'],['l'+s+p,['Leg_'+s+'_'+p+'_Lower'],'u'+s+p,'legL',n+' lower leg'],['f'+s+p,['Foot_'+s+'_'+p],'l'+s+p,'foot',n+' foot']]),
  ['pet',['Petiole'],'thR','pet','Waist'],['ab1',['Abdomen'],'pet','abd','Abdomen'],['ab2',['Abdomen_Middle'],'ab1','abd','Middle of the abdomen',1],['ab3',['Abdomen_Tip'],'ab2','abd','Tip of the abdomen',1]],
  walk:1.15,tough:1,hp:60};
 SP.beetle={name:'Beetle',file:'beetle',k:.52,parts:[['thR',['Pronotum_Rear'],null,'body','Back of the shell'],['thF',['Pronotum_Front'],'thR','body','Front of the shell',1],
  ['hdL',['Head_L'],'thF','head','Head'],['hdR',['Head_R'],'hdL','head','Right half of the head',1],['eyL',['Eye_L'],'hdL','eye','Left eye'],['eyR',['Eye_R'],'hdR','eye','Right eye'],
  ['mdL',['Mandible_L'],'hdL','mand','Left jaw'],['mdR',['Mandible_R'],'hdR','mand','Right jaw'],['ppL',['Palp_L'],'hdL','palp','Left feeler'],['ppR',['Palp_R'],'hdR','palp','Right feeler'],
  ...['L','R'].flatMap(s=>{const h=s=='L'?'hdL':'hdR',n=sideName[s],A=k=>'Antenna_'+s+'_'+String(k).padStart(2,'0');return[['a1'+s,[A(1),A(2),A(3)],h,'ant',n+' antenna'],['a2'+s,[A(4),A(5),A(6)],'a1'+s,'ant',n+' antenna, middle'],['a3'+s,[A(7),A(8),A(9),A(10)],'a2'+s,'ant',n+' antenna tip']]}),
  ['elL',['Elytron_L'],'thR','elytron','Left wing cover'],['elR',['Elytron_R'],'thR','elytron','Right wing cover'],['wgL',['Wing_Insert_L'],'thR','wing','Left wing'],['wgR',['Wing_Insert_R'],'thR','wing','Right wing'],
  ['ab1',['Abdomen_Shell_04'],'thR','abd','Abdomen'],['ab2',['Abdomen_Shell_03'],'ab1','abd','Abdomen, second plate',1],['ab3',['Abdomen_Shell_02'],'ab2','abd','Abdomen, third plate',1],['ab4',['Abdomen_Shell_01'],'ab3','abd','Tip of the abdomen',1],
  ...legSet(0,(s,p,n)=>[['u'+s+p,['Leg_'+s+'_'+p+'_Coxa','Leg_'+s+'_'+p+'_Femur'],p=='Front'?'thF':p=='Middle'?'thR':'ab1','legU',n+' leg'],['l'+s+p,['Leg_'+s+'_'+p+'_Tibia'],'u'+s+p,'legL',n+' lower leg'],['f'+s+p,['Leg_'+s+'_'+p+'_Tarsus','Leg_'+s+'_'+p+'_Tip'],'l'+s+p,'foot',n+' foot']])],
  walk:.75,tough:2.1,hp:120};
 SP.mosq={name:'Mosquito',file:'mosq',k:.5,fly:1,parts:[['thR',['Thorax_Rear','Thorax_Scale_Inlay_L','Thorax_Scale_Inlay_R'],null,'body','Back of the body'],['thF',['Thorax_Front'],'thR','body','Front of the body',1],
  ['hdL',['Head_L'],'thF','head','Head'],['hdR',['Head_R'],'hdL','head','Right half of the head',1],['eyL',['Compound_Eye_L'],'hdL','eye','Left eye'],['eyR',['Compound_Eye_R'],'hdR','eye','Right eye'],
  ['pr1',['Proboscis_01'],'hdL','prob','Proboscis'],['pr2',['Proboscis_02'],'pr1','prob','Proboscis, middle'],['pr3',['Proboscis_03'],'pr2','prob','Proboscis tip'],
  ...['L','R'].flatMap(s=>{const h=s=='L'?'hdL':'hdR',n=sideName[s],A=k=>'Antenna_'+s+'_0'+k;return[['a1'+s,[A(1),A(2)],h,'ant',n+' antenna'],['a2'+s,[A(3),A(4),A(5),A(6)],'a1'+s,'ant',n+' antenna tip'],['pp'+s,['Palp_'+s+'_Base','Palp_'+s+'_Tip'],h,'palp',n+' feeler'],
   ['wg'+s,['Wing_Membrane_'+s,'Wing_Veins_'+s],'thR','wing',n+' wing'],['ht'+s,['Haltere_'+s],'thR','halt',n+' haltere']]}),
  ['ab1',['Abdomen_Shell_07','Abdomen_Band_06','Abdomen_Shell_06'],'thR','abd','Abdomen'],['ab2',['Abdomen_Band_05','Abdomen_Shell_05','Abdomen_Band_04'],'ab1','abd','Abdomen, middle',1],
  ['ab3',['Abdomen_Shell_04','Abdomen_Band_03','Abdomen_Shell_03'],'ab2','abd','Abdomen, back',1],['ab4',['Abdomen_Band_02','Abdomen_Shell_02','Abdomen_Band_01','Abdomen_Shell_01'],'ab3','abd','Tip of the abdomen',1],
  ...legSet(0,(s,p,n)=>[['u'+s+p,['Leg_'+s+'_'+p+'_Coxa','Leg_'+s+'_'+p+'_Femur'],p=='Rear'?'thR':'thF','legU',n+' leg'],['l'+s+p,['Leg_'+s+'_'+p+'_Tibia'],'u'+s+p,'legL',n+' lower leg'],['f'+s+p,['Leg_'+s+'_'+p+'_Tarsus_Base','Leg_'+s+'_'+p+'_Tarsus_Band','Leg_'+s+'_'+p+'_Tarsus_Tip'],'l'+s+p,'foot',n+' foot']])],
  walk:.9,tough:.75,hp:45}}

// ---------------------------------------------------------------- building one species
function meshStats(P){const c=[0,0,0],n=P.length/3,mn=[1e9,1e9,1e9],mx=[-1e9,-1e9,-1e9];for(let a=0;a<P.length;a++){c[a%3]+=P[a]/n;mn[a%3]=Math.min(mn[a%3],P[a]);mx[a%3]=Math.max(mx[a%3],P[a])}return{com:c,mn,mx,ctr:lerp3(mn,mx,.5),half:mul(sub(mx,mn),.5)}}
function triRay(P,I,o,d){let bt=1e9,bn=null;for(let k=0;k<I.length;k+=3){const a=I[k]*3,b=I[k+1]*3,c=I[k+2]*3,e1x=P[b]-P[a],e1y=P[b+1]-P[a+1],e1z=P[b+2]-P[a+2],e2x=P[c]-P[a],e2y=P[c+1]-P[a+1],e2z=P[c+2]-P[a+2];
  const px=d[1]*e2z-d[2]*e2y,py=d[2]*e2x-d[0]*e2z,pz=d[0]*e2y-d[1]*e2x,dt=e1x*px+e1y*py+e1z*pz;if(dt>-1e-10&&dt<1e-10)continue;const f=1/dt,tx=o[0]-P[a],ty=o[1]-P[a+1],tz=o[2]-P[a+2],u_=(tx*px+ty*py+tz*pz)*f;if(u_<0||u_>1)continue;
  const qx=ty*e1z-tz*e1y,qy=tz*e1x-tx*e1z,qz=tx*e1y-ty*e1x,v=(d[0]*qx+d[1]*qy+d[2]*qz)*f;if(v<0||u_+v>1)continue;const t=(e2x*qx+e2y*qy+e2z*qz)*f;if(t>1e-4&&t<bt){bt=t;bn=[e1y*e2z-e1z*e2y,e1z*e2x-e1x*e2z,e1x*e2y-e1y*e2x]}}return bn?{t:bt,n:norm(bn)}:null}
// mesh pieces: arrays of {P,N,I,C(rgba per vertex)}
function mergeMesh(list){let nv=0,ni=0;for(const m of list){nv+=m.P.length/3;ni+=m.I.length}const P=new Float32Array(nv*3),N=new Float32Array(nv*3),C=new Float32Array(nv*4),I=new Uint32Array(ni);let v=0,i=0;
 for(const m of list){P.set(m.P,v*3);N.set(m.N,v*3);C.set(m.C,v*4);for(let k=0;k<m.I.length;k++)I[i++]=m.I[k]+v;v+=m.P.length/3}return{P,N,C,I}}
const colorMesh=(pr,c)=>{const n=pr.P.length/3,C=new Float32Array(n*4);for(let k=0;k<n;k++)C.set(c,k*4);return{P:Float32Array.from(pr.P),N:Float32Array.from(pr.N),I:Uint32Array.from(pr.I),C}};
function shrunk(m,ctr,k,col){const P=new Float32Array(m.P.length),N=new Float32Array(m.N.length),n=P.length/3,C=new Float32Array(n*4);for(let i=0;i<P.length;i+=3){for(let c=0;c<3;c++){P[i+c]=ctr[c]+(m.P[i+c]-ctr[c])*k;N[i+c]=-m.N[i+c]}}for(let i=0;i<n;i++)C.set(col,i*4);
 const I=new Uint32Array(m.I.length);for(let t=0;t<I.length;t+=3){I[t]=m.I[t];I[t+1]=m.I[t+2];I[t+2]=m.I[t+1]}return{P,N,C,I}}
function geoMesh(fn){const g=new Geo();fn(g);const n=g.m.length,C=new Float32Array(n*4);for(let i=0;i<n;i++)C.set(g.c.slice(i*4,i*4+4),i*4);return{P:new Float32Array(g.p),N:new Float32Array(g.n),C,I:new Uint32Array(g.i)}}
const BONE=[.83,.78,.66,.42],MEAT=[.30,.02,.016,.3];
function buildSpecies(id){const S=SP[id],src=readGLB(ASSETS[S.file]),parts=[],byId={};for(const k in src){const n=src[k];n.o=mul(n.o,S.k);for(const pr of n.prims)for(let a=0;a<pr.P.length;a++)pr.P[a]*=S.k}
 for(const[pid,names,par,kind,label,seam]of S.parts){const op=[],tr=[];let o=null;for(const nm of names){const n=src[nm];if(!n){console.warn('missing node',nm);continue}o=o||n.o;for(const pr of n.prims){const m=colorMesh(pr,[pr.col[0],pr.col[1],pr.col[2],pr.rough]);(pr.blend?tr:op).push(m)}}
  const all=mergeMesh(op.concat(tr));parts.push(byId[pid]={id:pid,kind,K:KIND[kind],label,par,seam:!!seam,o,op:mergeMesh(op),tr:tr.length?mergeMesh(tr):null,st:meshStats(all.P)})}
 const B=s=>byId[s];
 // pivots: where a piece meets its parent
 for(const p of parts){if(!p.par){p.pv=p.o.slice();continue}const q=B(p.par),dir=norm(sub(q.st.ctr,p.st.ctr)),P=p.op.P.length?p.op.P:p.tr.P;let s=-1e9;for(let a=0;a<P.length;a+=3)s=Math.max(s,(P[a]-p.st.ctr[0])*dir[0]+(P[a+1]-p.st.ctr[1])*dir[1]+(P[a+2]-p.st.ctr[2])*dir[2]);
  const od=dot(sub(p.o,p.st.ctr),dir);p.pv=Math.abs(s-od)<.06*s+.035?p.o.slice():add(add(p.st.ctr,mul(dir,s)),mul(sub(p.o,add(p.st.ctr,mul(dir,od))),0))}
 // the inside of a split body: skull under the head shell, raw meat under the body shell
 for(const p of parts){if(p.kind=='head')p.op=mergeMesh([p.op,shrunk(p.op,p.st.ctr,.84,BONE)]);else if(p.kind=='body'||p.kind=='abd'||p.kind=='pet')p.op=mergeMesh([p.op,shrunk(p.op,p.st.ctr,.88,MEAT)])}
 // organs and bones, generated to fit this body
 const hd=B('hdL'),th=[B('thF'),B('thR')],abds=parts.filter(p=>p.kind=='abd'),neck=hd.pv,back=[th[1].st.mn[0]+.05,th[1].st.ctr[1]+th[1].st.half[1]*.15,0],extra=[];
 const host=x=>x>th[0].st.mn[0]-.01?th[0]:th[1],NV=id=='mosq'?4:5;
 const spX=[];for(let k=0;k<NV;k++)spX.push(lerp3([neck[0]-.04,th[0].st.ctr[1]+th[0].st.half[1]*.2,0],back,k/(NV-1)));
 for(let k=0;k<NV;k++){const x=spX[k],h=host(x[0]),R=Math.min(h.st.half[1],h.st.half[2])*.82,w=R*.24,prev=k?spX[k-1]:neck,CORD=[.64,.2,.17,.3];
  const m=geoMesh(g=>{g.blob(x,[w*1.15,w*.95,w*1.1],BONE,0,1,.12,k);g.rbox(add(x,[0,w*1.25,0]),[w*.32,w*.7,w*.22],w*.18,BONE,0);for(const z of[-1,1])g.rbox(add(x,[0,0,z*w*1.25]),[w*.28,w*.24,w*.7],w*.14,BONE,0);
   // the column itself reaches back to the vertebra (or skull) in front, so a pulled spine is one piece
   const toP=sub(prev,x),L=len(toP),dn=norm(toP);for(let i=1;i<=3;i++){const c=mad(x,dn,L*i/4);g.blob(c,[w*.72,w*.66,w*.72],i==2?[.92,.88,.8,.25]:BONE,0,1,.15,k*7+i)}
   g.tube(x,mad(x,dn,L*.98),w*.55,BONE,0,8);g.tube(add(x,[0,w*.55,0]),add(mad(x,dn,L),[0,w*.55,0]),w*.26,CORD,0,8);
   for(let i=0;i<3;i++)g.blob(add(mad(x,dn,L*rnd(.1,.9)),mul(rdir(),w*.5)),[w*.45,w*.32,w*.4],[.38,.03,.02,.3],0,1,.3,k*11+i);
   if(k<NV-1){const hm=h.op,ins=(dir)=>{const r=triRay(hm.P,hm.I,x,dir);return r&&r.t<1.5?r.t*.82:R*.5};const pts=[];for(let i=0;i<=9;i++){const a=.35+i/9*2.5,dv=norm([0,Math.cos(a),Math.sin(a)]),r=Math.min(ins(dv),ins(norm([0,dv[1],-dv[2]])));pts.push([x[0]-.02*Math.sin(a),x[1]+dv[1]*r,dv[2]*r])}for(const z of[-1,1])for(let i=0;i<9;i++)g.tube([pts[i][0],pts[i][1],pts[i][2]*z],[pts[i+1][0],pts[i+1][1],pts[i+1][2]*z],R*.065,BONE,0,6)}});
  const p={id:'v'+k,kind:'vert',K:KIND.vert,label:'Spine',par:h.id,embed:1,op:m,tr:null,st:meshStats(m.P),pv:x.slice(),o:x};parts.push(byId[p.id]=p);extra.push([p.id,k?'v'+(k-1):'hdL','fused'])}
 const org=(pid,kind,label,h,pos,rad,col,beat)=>{const m=geoMesh(g=>{g.blob(pos,rad,col,0,3,kind=='brain'?.12:.16,pid.length*3+1);if(kind=='heart'){for(const d of[[.6,.7,.2],[.5,.8,-.3],[-.3,.9,.2]])g.tube(pos,add(pos,mul(d,rad[0]*1.8)),rad[0]*.22,[.36,.04,.06,.25],0,8)}if(kind=='brain')for(let i=0;i<5;i++)g.blob(add(pos,mul(rdir(),rad[0]*.5)),mul(rad,.55),col,0,2,.25,i+9)});
  const p={id:pid,kind,K:KIND[kind],label,par:h.id,embed:1,op:m,tr:null,st:meshStats(m.P),beat,pv:pos.slice(),o:pos};parts.push(byId[pid]=p)};
 {const t=th[0].st,r=Math.min(t.half[1],t.half[2]);org('hrt','heart','Heart',th[0],[t.ctr[0],t.ctr[1]-t.half[1]*.12,0],[r*.5,r*.58,r*.46],[.36,.02,.03,.14],1)}
 {const a=abds[0].st,r=Math.min(a.half[1],a.half[2]);org('stm','stom','Stomach',abds[0],[a.ctr[0],a.ctr[1],0],[a.half[0]*.6,r*.55,r*.55],[.7,.38,.3,.15])}
 {const a=abds[abds.length-1].st,r=Math.min(a.half[1],a.half[2]);org('vnm','venom',id=='mosq'?'Blood sac':'Venom sac',abds[abds.length-1],[a.ctr[0],a.ctr[1],0],[a.half[0]*.45,r*.4,r*.4],id=='mosq'?[.36,.02,.02,.12]:[.6,.66,.12,.12])}
 for(const h of[B('hdL'),B('hdR')]){const t=h.st,r=Math.min(t.half[0],t.half[1],t.half[2]);org('br'+h.id[2],'brain',h.id=='hdL'?'Left side of the brain':'Right side of the brain',h,[t.ctr[0],t.ctr[1]+t.half[1]*.1,t.ctr[2]*.9],[r*.62,r*.48,r*.5],[.86,.58,.55,.2])}
 // local frames: every piece's mesh is stored relative to its own pivot, rest rotation is identity
 for(const p of parts){const sh=m=>{if(!m)return;for(let a=0;a<m.P.length;a+=3){m.P[a]-=p.pv[0];m.P[a+1]-=p.pv[1];m.P[a+2]-=p.pv[2]}};sh(p.op);sh(p.tr);
  const M=p.op.P.length?p.op:p.tr,st=meshStats(M.P);p.com=st.com;p.mn=st.mn;p.mx=st.mx;p.half=st.half;let k2=0,br=0,far=[0,0,0];const n=M.P.length/3;
  for(let a=0;a<M.P.length;a+=3){const d=[M.P[a]-p.com[0],M.P[a+1]-p.com[1],M.P[a+2]-p.com[2]],l=dot(d,d);k2+=l/n;br=Math.max(br,l);const v=[M.P[a],M.P[a+1],M.P[a+2]];if(dot(v,v)>dot(far,far))far=v}
  p.k2=Math.max(k2,.01);p.br=Math.sqrt(br);p.far=far;let vol=0;const P=M.P,I=M.I;for(let t=0;t<I.length;t+=3){const a=I[t]*3,b=I[t+1]*3,c=I[t+2]*3;vol+=(P[a]*(P[b+1]*P[c+2]-P[b+2]*P[c+1])-P[a+1]*(P[b]*P[c+2]-P[b+2]*P[c])+P[a+2]*(P[b]*P[c+1]-P[b+1]*P[c]))/6}
  p.m=clamp(Math.abs(vol)*13,p.K.m,3.4);
  const ids=new Set();for(let x=-1;x<2;x++)for(let y=-1;y<2;y++)for(let z=-1;z<2;z++){if(!x&&!y&&!z||Math.abs(x)+Math.abs(y)+Math.abs(z)==2)continue;let bi=0,bd=-1e9;for(let a=0;a<P.length;a+=3){const d=P[a]*x+P[a+1]*y+P[a+2]*z;if(d>bd){bd=d;bi=a}}ids.add(bi)}
  p.cp=new Float32Array([...ids].flatMap(a=>[P[a]-p.com[0],P[a+1]-p.com[1],P[a+2]-p.com[2]]));
  // collision spheres along the long axis
  const ax=norm(sub(p.far,[0,0,0])),L=len(p.far),r=Math.max(.03,Math.min(...p.half.map((h,i)=>Math.abs(ax[i])>.7?9:h))*.9),ns=clamp(Math.round(L/(2.2*r)),1,4);p.sph=[];
  if(p.kind=='body'||p.kind=='head'||p.kind=='abd'){p.sph.push([0,0,0,Math.min(...p.half)*.95]);if(Math.max(...p.half)>Math.min(...p.half)*1.6){const i=p.half.indexOf(Math.max(...p.half)),o=[0,0,0];o[i]=p.half[i]*.5;p.sph=[[o[0],o[1],o[2],Math.min(...p.half)*.9],[-o[0],-o[1],-o[2],Math.min(...p.half)*.9]]}p.sph=p.sph.map(s=>[s[0]+st.ctr[0]-p.com[0],s[1]+st.ctr[1]-p.com[1],s[2]+st.ctr[2]-p.com[2],s[3]])}
  else for(let i=0;i<ns;i++){const c=mul(p.far,(i+.5)/ns);p.sph.push([c[0]-p.com[0],c[1]-p.com[1],c[2]-p.com[2],r])}
  p.big=!!p.K.big;p.g=vao([[0,p.op.P,3],[1,p.op.N,3],[2,p.op.C,4]],p.op.I);if(p.tr)p.gt=vao([[0,p.tr.P,3],[1,p.tr.N,3],[2,p.tr.C,4]],p.tr.I)}
 const order=[];(function go(par){for(const p of parts)if((p.par||null)===par&&!order.includes(p)){order.push(p);go(p.id)}})(null);order.forEach((p,i)=>p.i=i);
 for(const p of order){p.pi=p.par?byId[p.par].i:-1;p.t=p.par?sub(p.pv,byId[p.par].pv):p.pv.slice()}
 // where each joint is cut, on both sides
 const cut_=(pt,o,ax,r)=>{let m=0,k=0;const P=pt.op.P;for(let a=0;a<P.length;a+=3){const d=[P[a]-o[0],P[a+1]-o[1],P[a+2]-o[2]],t=-dot(d,ax);if(t>r*.15&&t<r*.9){m+=Math.sqrt(Math.max(0,dot(d,d)-t*t));k++}}return k>5?m/k*.9:r};
 for(const c of order){if(c.pi<0)continue;const p=order[c.pi],pv=c.t;
  let pAx=norm(sub(pv,p.com)),cAx=norm(c.com);if(c.seam){const d=norm(sub(c.com,sub(p.com,pv)));pAx=d;cAx=d}if(!isFinite(cAx[0])||len(c.com)<1e-4)cAx=pAx;
  const hP=triRay(p.op.P,p.op.I,mad(pv,pAx,1.5),mul(pAx,-1)),S=hP&&hP.t<2.2?mad(mad(pv,pAx,1.5),pAx,-hP.t):pv.slice();
  const hC=triRay(c.op.P,c.op.I,mul(cAx,-1.5),cAx),C=hC&&hC.t<2.2?mul(cAx,hC.t-1.5):[0,0,0];
  const rc0=Math.max(.02,Math.min(...c.half)*.8),rc=c.embed?Math.min(.12,Math.max(...c.half)*.7):cut_(c,[0,0,0],mul(cAx,-1),rc0*1.4);
  c.rc=clamp(rc,.02,.3);c.J={pAx,cAx,S,C,rP:c.rc*1.3,rC:c.rc*1.3,lp:c.rc,lc:c.rc,seg:c.kind=='legU'||c.kind=='legL'||c.kind=='ant'||c.kind=='foot'||c.kind=='prob'||c.kind=='palp'}}
 // legs: femur and tibia are solved, the foot is kept level
 const root=order[0],legs=[];for(const s of['L','R'])for(const pos of['Front','Middle','Rear']){const u=byId['u'+s+pos],l=byId['l'+s+pos],f=byId['f'+s+pos];if(!u||!l)continue;
  const hip=u.pv,knee=l.pv,ank=f?f.pv:add(l.pv,l.far),u0=sub(knee,hip),l0=sub(ank,knee);let n0=cross(u0,l0);if(len(n0)<1e-4)n0=cross(u0,[0,1,0]);n0=norm(n0);
  let tip=ank;if(f){let lo=1e9;const P=f.op.P;for(let a=0;a<P.length;a+=3)if(P[a+1]<lo){lo=P[a+1];tip=add(f.pv,[P[a],P[a+1],P[a+2]])}}
  legs.push({u:u.i,l:l.i,f:f?f.i:-1,a:sub(hip,root.pv),L1:len(u0),L2:len(l0),iu:qconj(qbasis(norm(u0),n0)),il:qconj(qbasis(norm(l0),n0)),rest:sub(ank,[root.pv[0],0,root.pv[2]]),ah:ank[1]-tip[1]+.02,side:s=='L'?1:-1,grp:(s=='L'&&pos!='Middle')||(s=='R'&&pos=='Middle')?0:1,fr:pos=='Front'?1:pos=='Rear'?-1:0})}
 const IXs={};for(const p of order)IXs[p.id]=p.i;
 const hull=pts=>{pts.sort((a,b)=>a[0]-b[0]||a[1]-b[1]);const c=(o,a,b)=>(a[0]-o[0])*(b[1]-o[1])-(a[1]-o[1])*(b[0]-o[0]),h=q=>{const s=[];for(const p of q){while(s.length>1&&c(s[s.length-2],s[s.length-1],p)<=0)s.pop();s.push(p)}s.pop();return s};return[...h(pts),...h(pts.slice().reverse())]};
 const chart=order.filter(p=>!p.embed).map(p=>{const q=[];const P=p.op.P;for(let a=0;a<P.length;a+=9)q.push([p.pv[0]+P[a],p.pv[2]+P[a+2]]);return{i:p.i,h:hull(q),z:p.kind=='wing'||p.kind=='elytron'?3:p.kind=='eye'||p.kind=='ant'||p.kind=='mand'||p.kind=='palp'||p.kind=='prob'?2:p.kind.startsWith('leg')||p.kind=='foot'?0:1}}).sort((a,b)=>a.z-b.z);
 let ext=[1e9,-1e9,1e9,-1e9];for(const c of chart)for(const q of c.h){ext[0]=Math.min(ext[0],q[0]);ext[1]=Math.max(ext[1],q[0]);ext[2]=Math.min(ext[2],q[1]);ext[3]=Math.max(ext[3],q[1])}
 const n=order.filter(p=>!p.embed).length-1;
 // one merged mesh of the whole bug for the far-away crowd in the big map
 const far=mergeMesh(order.filter(p=>!p.embed&&p.op.P.length).map(p=>({P:p.op.P.map((v,a)=>v+p.pv[a%3]),N:p.op.N,C:p.op.C,I:p.op.I})).filter(m=>m.P.length)),gFar=vao([[0,far.P,3],[1,far.N,3],[2,far.C,4]],far.I);
 return{id,S,parts:order,byId,IX:IXs,root:0,legs,extra,n,chart,ext,rootY:root.pv[1],len:ext[1]-ext[0],gFar,
  ray:(pt,o,d)=>triRay(pt.op.P,pt.op.I,o,d)}}

// ---------------------------------------------------------------- maps
const WOOD=[.46,.27,.13,.7],WHT=[.80,.76,.68,.34],DARK=[.01,.008,.006,.95];
const holeGeo=(g,x,z,r,rim,mound=0)=>{if(mound)g.lathe([x,-.02,z],[[r*.95,mound],[r*1.6,mound*.92],[r*2.6,mound*.45],[r*3.6,0]],rim,3,30);else g.lathe([x,.0,z],[[r*.98,.03],[r*1.25,.05],[r*1.6,.0]],rim,rim[3]<.4?4:3,28);
 g.lathe([x,mound?mound-.06:.012,z],[[0,0],[r,0],[r*1.02,.02]],DARK,0,24)};
const MAPDEF={
 sandbox:{name:'Sandbox',blurb:'Sunny afternoon',mat:0,out:0,gs:70,sky:0,grass:1,L:{d:[.60,.56,.34],c:[4.3,3.35,2.1]},skt:[.26,.43,.72],skh:[.92,.80,.64],gnd:[.40,.30,.19],amb:1,
  fog:[.50,.52,.22],fogR:[13,38],exp:.64,clear:[.5,.5,.3],vign:.15,crusher:'rock',ambience:'wind',
  cyl:[[4.5,-4.5,1.15,1.7],[1.5,-5.3,.95,1.2],[2.55,-5.65,.7,.9],[-4.9,-4.4,.35,1]],box:[],holes:[[5.2,2.4],[-2.4,5.2]],
  toys:[['ball',-4.5,.72,.7],['block',-4.1,.5,4.1,.3,[.72,.46,.22,.7]],['block',-5.35,.5,3.2,1.1,[.66,.36,.16,.7]],['block',-4.6,1.5,3.75,.7,[.78,.54,.28,.7]]],
  build(g){const t=.28,h=.42,L=W+t*2,YEL=[.86,.50,.03,.34],BLU=[.03,.17,.55,.32],SANDC=[.60,.435,.245,.95],B=[4.5,0,-4.5];
   for(const s of[-1,1]){g.rbox([0,h-.12,s*(W+t)],[L,h,t],.07,WOOD,1);g.rbox([s*(W+t),h-.12,0],[t,h,W-.02],.07,[.42,.24,.115,.7],2)}
   const q=qmul(qaxis([0,0,1],.09),qaxis([1,0,0],-.06));
   g.lathe(B,[[.0,.1],[.78,.1],[.80,.02],[.84,.0],[.88,.05],[1.12,1.55],[1.2,1.57],[1.24,1.63],[1.22,1.7],[1.14,1.7],[1.08,1.6],[.82,.2],[0,.2]],YEL,0,48,q);
   g.lathe(add(B,[0,1.2,0]),[[0,.14],[.5,.16],[.85,.06],[1.04,-.1]],SANDC,3,32,q);
   const n=26,R=1.16,hp=[];for(let i=0;i<=n;i++){const a=i/n*Math.PI;hp.push([Math.cos(a)*R,1.52+Math.sin(a)*.22,Math.sin(a)*1.12])}
   for(let i=0;i<n;i++)g.tube(add(B,qrot(q,hp[i])),add(B,qrot(q,hp[i+1])),.035,WHT,0,8);
   const sq=qmul(qaxis([0,1,0],.7),qaxis([0,0,1],.34)),so=[-4.9,0,-4.4],sp=p=>add(so,qrot(sq,p));
   g.rbox(sp([0,.28,0]),[.05,.62,.42],.045,BLU,0,sq);g.rbox(sp([0,1.75,0]),[.075,.95,.085],.07,BLU,0,sq);g.rbox(sp([0,2.7,0]),[.085,.1,.36],.08,BLU,0,sq);
   for(const[x,z,r,y]of[[1.5,-5.3,.85,.62],[2.55,-5.65,.62,.5]])g.lathe([x,-.02,z],[[r*1.3,0],[r*1.02,.07],[r*.96,.14],[r*.72,y*1.75],[r*.66,y*1.82],[0,y*1.84]],SANDC,3,36);
   g.lathe([1.5,1.1,-5.3],[[.42,-.02],[.38,.05],[.28,.5],[.25,.54],[0,.55]],SANDC,3,28);
   for(let i=0;i<46;i++){const a=rnd(TAU),r=Math.sqrt(rnd())*6.5,s=rnd(.02,.075);g.lathe([Math.cos(a)*r,s*.2,Math.sin(a)*r],[[0,-s*.5],[s*.9,-s*.3],[s*1.1,s*.1],[s*.6,s*.5],[0,s*.58]],[...mul([.46,.37,.27],rnd(.45,1.15)),.75],3,7,qaxis([0,1,0],rnd(6)))}
   for(const[x,z]of this.holes)holeGeo(g,x,z,.24,SANDC,.3)}},
 bathtub:{name:'Bathtub',blurb:'Flickering light',mat:1,out:1,gs:W+.3,sky:1,L:{p:[1,9.5,2],c:[5.2,5.0,4.4],k:.028},skt:[.05,.055,.055],skh:[.16,.18,.17],gnd:[.06,.065,.06],amb:.5,
  fog:[.025,.03,.03],fogR:[11,30],exp:.66,clear:[.02,.025,.025],vign:.55,flicker:.5,crusher:'weight',ambience:'drip',
  cyl:[],box:[],holes:[[-5.7,0],[4.9,-4.8]],toys:[['duck',3.6,.6,3.4,2.2]],
  build(g){const P=[.86,.85,.82,.1],T=[.60,.66,.63,.12];
   for(const s of[-1,1]){g.rbox([0,.3,s*(W+.5)],[W+1,1.2,.5],.45,P,9);g.rbox([s*(W+.5),.3,0],[.5,1.2,W],.45,P,9)}
   g.rbox([0,-.95,0],[40,.05,40],.02,[.32,.40,.38,.2],8);g.rbox([0,4,-(W+1.35)],[W+12,5,.3],.02,T,8);g.rbox([-(W+1.35),4,0],[.3,5,W+12],.02,T,8);
   const M=[.72,.72,.75,.12];g.cyl([-(W+1.05),2.45,0],.32,.3,M,4,24,qaxis([0,0,1],-Math.PI/2));g.rbox([-(W+.35),2.45,0],[.75,.13,.13],.12,M,4);g.rbox([.2-W,2.3,0],[.1,.18,.12],.08,M,4);
   for(const z of[-1.1,1.1]){g.cyl([-(W+1.05),2.4,z],.12,.3,M,4,16,qaxis([0,0,1],-Math.PI/2));g.rbox([-(W+.7),2.4,z],[.06,.06,.26],.05,M,4)}
   for(const[x,z]of this.holes)holeGeo(g,x,z,.3,[.7,.7,.72,.15])}},
 cellar:{name:'Cellar',blurb:'Swinging bulb',mat:2,out:1,gs:30,sky:1,L:{p:[0,5.4,0],c:[7.2,5.2,2.8],k:.16},skt:[.004,.004,.004],skh:[.03,.025,.02],gnd:[.03,.025,.02],amb:.14,
  fog:[0,0,0],fogR:[9,21],exp:.82,clear:[0,0,0],vign:.85,flicker:1,swing:1,crusher:'brick',ambience:'cellar',trap:[-3.1,2.7,.35],
  cyl:[[4.7,-4.6,.72,1.3]],box:[],holes:[[3.9,4.3],[-1.6,-6.2]],toys:[],
  build(g){const BR=[.34,.13,.075,.9],RW=[.2,.13,.075,.8];
   g.rbox([0,2.4,-(W+.4)],[W+.8,2.4,.4],.04,BR,5);g.rbox([-(W+.4),2.4,0],[.4,2.4,W+.8],.04,BR,5);
   g.rbox([0,.26,W+.3],[W+.6,.26,.3],.05,RW,1);g.rbox([W+.3,.26,0],[.3,.26,W+.6],.05,[.18,.12,.07,.8],2);g.rbox([.8,.24,W+.92],[W*.7,.22,.3],.05,[.16,.11,.065,.8],1);
   const RU=[.35,.27,.2,.7];g.tube([-(W+.8),3.6,-(W-.2)],[W+.8,3.6,-(W-.2)],.16,RU,4,12);g.tube([-(W-.2),3.25,-(W+.8)],[-(W-.2),3.25,W+.8],.12,RU,4,12);
   g.cyl([4.7,0,-4.6],.68,1.25,[.32,.27,.22,.6],4,32);g.cyl([4.7,1.24,-4.6],.7,.06,[.25,.2,.16,.55],4,32);g.tube([4.05,1.3,-4.6],[5.35,1.3,-4.6],.025,[.2,.2,.2,.4],4,6,.025);
   g.rbox([W+2.6,1,-W+1],[1.1,1,1.1],.05,[.3,.2,.11,.8],1);g.rbox([W+2.2,.7,-W+3.6],[.9,.7,.9],.05,[.26,.17,.1,.8],2);
   const[tx,tz,ta]=this.trap,tq=qaxis([0,1,0],ta),tp=v=>add([tx,0,tz],qrot(tq,v));g.rbox(tp([0,.05,0]),[1.15,.05,.55],.03,[.55,.4,.22,.7],1,tq);
   g.rbox(tp([.5,.11,0]),[.26,.012,.2],.01,[.5,.5,.52,.3],4,tq);g.blob(tp([.52,.17,0]),[.13,.07,.1],[.85,.65,.12,.5],0,1,.1,4);
   for(const z of[-.35,.35])g.lathe(tp([0,.14,z]),[[.06,-.1],[.08,-.08],[.08,.08],[.06,.1]],[.45,.45,.48,.3],4,10,qmul(tq,qaxis([1,0,0],Math.PI/2)));
   for(const[x,z]of[this.holes[0]]){g.lathe([x,0,z],[[.48,.02],[.55,.03],[.62,0]],[.25,.25,.27,.5],4,24);g.lathe([x,.01,z],[[0,0],[.48,0]],DARK,0,24);for(let i=-3;i<=3;i++)g.rbox([x+i*.13,.025,z],[.025,.02,Math.sqrt(.23-(i*.13)**2)],.01,[.22,.22,.24,.5],4)}
   holeGeo(g,this.holes[1][0],this.holes[1][1],.3,[.2,.19,.17,.9])}},
 lab:{name:'Lab',blurb:'Dissection tray',mat:3,out:1,gs:W,sky:1,L:{p:[0,11,0],c:[5.4,5.8,6.4],k:.012},skt:[1.05,1.1,1.18],skh:[.30,.33,.36],gnd:[.04,.04,.045],amb:.42,
  fog:[.02,.025,.03],fogR:[12,32],exp:.58,clear:[.02,.025,.03],vign:.4,flicker:.2,crusher:'weight',ambience:'lab',
  cyl:[[3.6,3.4,1.0,.3]],box:[[-4.3,-4.3,1.35,.82,-Math.PI/4,1.7]],holes:[[-3.35,-3.35,1],[5.3,-5.3]],toys:[],
  build(g){const S=[.62,.63,.65,.16];for(const s of[-1,1]){g.rbox([0,.27,s*(W+.14)],[W+.28,.38,.14],.06,S,4);g.rbox([s*(W+.14),.27,0],[.14,.38,W],.06,S,4)}
   g.rbox([0,-.42,0],[40,.3,40],.02,[.025,.026,.03,.2],0);
   const GL=[.35,.5,.42,.05];for(const[x,z,r,h]of[[W+2.3,-3.2,.95,3.4],[W+1.9,2,.72,2.5],[-2.5,W+2.2,.8,2.9]]){g.cyl([x,-.12,z],r,h,GL,6,36);g.cyl([x,h-.12,z],r*1.04,.32,[.06,.06,.07,.4],0,36);g.blob([x,h*.4,z],[r*.55,r*.35,r*.5],[.55,.45,.3,.5],0,2,.4,x)}
   g.cyl([3.6,0,3.4],.95,.22,[.7,.8,.78,.05],6,40);
   const jq=qmul(qaxis([0,1,0],-Math.PI/4),qaxis([0,0,1],-Math.PI/2)),jc=[-4.3,.82,-4.3];g.lathe(add(jc,qrot(jq,[0,-1.3,0])),[[0,0],[.8,0],[.82,.05],[.82,2.3],[.62,2.45],[.6,2.62],[.55,2.62],[.55,2.45],[.76,2.28],[.76,.06],[0,.06]],[.3,.45,.38,.05],6,36,jq);
   for(let i=0;i<9;i++)g.blob([-2.6+rnd(-1,1),.02,-2.6+rnd(-1,1)],[rnd(.06,.18),.02,rnd(.05,.15)],[.4,.55,.5,.05],6,0,.6,i);
   g.rbox([1.5,-.06,W+1.6],[1.3,.05,.09],.04,[.7,.7,.73,.12],4);g.rbox([3.1,-.07,W+1.6],[.35,.02,.11],.02,[.85,.85,.88,.06],4);
   holeGeo(g,5.3,-5.3,.26,[.55,.56,.58,.2])}}
};
MAPDEF.lab.spawnAt=[[-4.0,-4.0,-Math.PI/4],null];
const MAPIDS=Object.keys(MAPDEF);
// ---------------------------------------------------------------- the Geography meadow
const GEOW=26,NESTS=[[-14,12],[14,12],[0,-15]];
const GEOROCK=[[-3,4,1.5,1.3],[6,-4,1.2,1],[-9,-6,1.8,1.4],[9,3,.9,.8],[-19,-3,1.4,1.1],[19,-6,1.6,1.2],[2,15,1.1,.9],[-6,20,1.3,1],[16,-17,1.5,1.2],[-16,-17,1.2,1]];
MAPDEF.geo={geo:1,name:'Meadow',blurb:'Three colonies',mat:4,out:1,gs:GEOW+40,sky:0,grass:1,L:{d:[.5,.66,.3],c:[4.4,3.7,2.6]},skt:[.3,.48,.78],skh:[.92,.84,.7],gnd:[.25,.3,.12],amb:1,
 fog:[.62,.66,.52],fogR:[38,110],exp:.62,clear:[.62,.66,.52],vign:.12,crusher:'rock',ambience:'wind',
 cyl:GEOROCK.concat([[NESTS[0][0],NESTS[0][1],1.1,1]]),box:[[NESTS[1][0],NESTS[1][1],2.3,.85,.4,1.5]],holes:[],toys:[],
 build(g){const SOIL=[.14,.095,.055,.95],BARK=[.27,.17,.09,.85],BARK2=[.38,.26,.15,.8],WOODIN=[.62,.47,.29,.7];
  // ant mound
  const[ax,az]=NESTS[0];g.lathe([ax,-.02,az],[[.32,1.05],[.9,.98],[1.7,.62],[2.6,.22],[3.3,0]],SOIL,3,40);holeGeo(g,ax,az,.3,SOIL,1.02);
  for(let i=0;i<70;i++){const a=rnd(TAU),r=rnd(.5,3.2),y=Math.max(0,1.05-r*.33)+.02,s=rnd(.04,.1);g.blob([ax+Math.cos(a)*r,y,az+Math.sin(a)*r],[s,s*.7,s],[...mul([.36,.26,.15],rnd(.7,1.2)),.9],3,1,.3,i)}
  for(let i=0;i<5;i++){const a=i*1.3+.4;g.tube([ax+Math.cos(a)*.6,.95,az+Math.sin(a)*.6],[ax+Math.cos(a)*2.4,.25,az+Math.sin(a)*2.4],.03,[.5,.4,.22,.8],1,5)}
  // beetle log
  const[bx,bz]=NESTS[1],lq=qmul(qaxis([0,1,0],.4),qaxis([0,0,1],Math.PI/2)),e=qrot(qaxis([0,1,0],.4),[1,0,0]);g.cyl(add([bx,.78,bz],mul(e,2.3)),.8,4.6,BARK,1,28,lq);
  for(const s of[-1,1]){g.cyl(add([bx,.78,bz],mul(e,s*2.31)),.74,.04,WOODIN,1,28,lq)}g.cyl(add([bx,.6,bz],mul(e,2.34)),.36,.05,DARK,0,20,lq);
  for(let i=0;i<9;i++){const t=rnd(-2,2),a=rnd(-.9,.9),p=add([bx,.78,bz],mul(e,t));g.rbox(add(p,qrot(qaxis(e,a),[0,.8,0])),[.5,.05,.12],.04,BARK2,1,qmul(qaxis([0,1,0],.4),qaxis([1,0,0],a)))}
  for(let i=0;i<6;i++){const a=rnd(TAU),r=rnd(1.4,2.6);g.blob([bx+Math.cos(a)*r*1.3,.05,bz+Math.sin(a)*r],[.32,.1,.28],[.28,.36,.1,.8],0,1,.3,i+40)}
  // mosquito pond
  const[mx,mz]=NESTS[2];g.lathe([mx,-.05,mz],[[0,.035],[2.4,.035],[2.7,.07],[3.2,0]],[.07,.12,.12,.04],6,40);g.lathe([mx,-.04,mz],[[2.35,.02],[2.8,.1],[3.4,.0]],[.26,.2,.12,.9],3,40);
  for(let i=0;i<34;i++){const a=rnd(TAU),r=rnd(2.4,3.1),x=mx+Math.cos(a)*r,z=mz+Math.sin(a)*r,h=rnd(.8,2.4);g.tube([x,0,z],[x+rnd(-.2,.2),h,z+rnd(-.2,.2)],rnd(.025,.045),[.22,.34,.1,.7],0,5);if(i%4==0)g.cyl([x,h,z],.06,.35,[.3,.18,.08,.8],0,8)}
  for(let i=0;i<7;i++){const a=rnd(TAU),r=rnd(.3,2);g.cyl([mx+Math.cos(a)*r,.045,mz+Math.sin(a)*r],rnd(.25,.45),.012,[.18,.38,.1,.4],0,14)}
  // rocks and twigs
  for(const[x,z,r,h]of GEOROCK){g.blob([x,h*.35,z],[r*1.05,h*.75,r],[...mul([.15,.145,.13],rnd(.8,1.1)),.85],0,2,.25,(x*7+z)|0);g.blob([x+r*.6,.1,z+r*.3],[r*.4,r*.25,r*.35],[.13,.125,.115,.9],0,1,.3,(z*5)|0)}
  for(let i=0;i<14;i++){const a=rnd(TAU),x=rnd(-GEOW+2,GEOW-2),z=rnd(-GEOW+2,GEOW-2);if(NESTS.some(n=>Math.hypot(x-n[0],z-n[1])<5))continue;const L=rnd(1,2.6);g.tube([x,.05,z],[x+Math.cos(a)*L,.07,z+Math.sin(a)*L],rnd(.04,.08),[.36,.25,.14,.85],1,6)}
  for(let i=0;i<60;i++){const x=rnd(-GEOW,GEOW),z=rnd(-GEOW,GEOW);if(NESTS.some(n=>Math.hypot(x-n[0],z-n[1])<4.5))continue;const c=[[.95,.92,.85,.5],[.95,.8,.15,.5],[.75,.4,.85,.5]][i%3],h=rnd(.4,.9);g.tube([x,0,z],[x,h,z],.018,[.25,.38,.1,.7],0,4);for(let k=0;k<5;k++){const a=k/5*TAU;g.blob([x+Math.cos(a)*.08,h,z+Math.sin(a)*.08],[.07,.02,.07],c,0,0,.4,k)}g.blob([x,h+.01,z],[.04,.03,.04],[.9,.7,.1,.4],0,0,.4,i)}
  // the edge of the meadow
  for(let i=0;i<120;i++){const t=i/120*4,sd=Math.floor(t),f=(t%1)*2-1,E=GEOW+.6,x=[f*E,E,-f*E,-E][sd],z=[-E,f*E,E,-f*E][sd],r=rnd(.5,1.2);g.blob([x+rnd(-.4,.4),r*.3,z+rnd(-.4,.4)],[r,r*.65,r*.9],[...mul([.15,.145,.13],rnd(.7,1.1)),.85],0,1,.25,i)}}};
const gCrumb=(()=>{const g=new Geo();for(let i=0;i<5;i++)g.blob([rnd(-.25,.25),.12,rnd(-.25,.25)],[rnd(.12,.2),rnd(.08,.14),rnd(.12,.2)],[.88,.74,.46,.75],0,1,.35,i);return g.done()})();
const gBerry=(()=>{const g=new Geo();for(let i=0;i<4;i++)g.blob([rnd(-.3,.3),.2,rnd(-.3,.3)],[.2,.2,.2],[.55,.04,.08,.18],0,2,.05,i+9);g.tube([0,.35,0],[.1,.6,.05],.02,[.25,.35,.1,.7],0,5);return g.done()})();
const gLeaf=(()=>{const g=new Geo();for(let i=0;i<3;i++){const a=i*2.1;g.blob([Math.cos(a)*.25,.04+i*.03,Math.sin(a)*.25],[.5,.03,.22],[.24,.42,.08,.45],0,1,.4,i+20)}return g.done()})();
function plantGrass(geo){const d=iGrass.data;for(let i=0;i<GN;i++){let x,z,h,far=0;if(geo&&i<GN*.45){do{x=rnd(-geo,geo);z=rnd(-geo,geo)}while(NESTS.some(n=>Math.hypot(x-n[0],z-n[1])<4)||GEOROCK.some(r=>Math.hypot(x-r[0],z-r[1])<r[2]+.3));h=rnd(.18,.45)}
 else{const R=geo?geo+.8:W+.75,E=geo?geo+18:20;do{x=rnd(-E,E);z=rnd(-E,E)}while(Math.max(Math.abs(x),Math.abs(z))<R);far=Math.max(Math.abs(x),Math.abs(z))-R;h=rnd(.7,1.7)+far*.12}
 d.set([x,z,h,rnd(TAU),rnd(.25,1.1),rnd(.045,.09),rnd(),0],i*8)}upload(iGrass,GN)}
let grassFor=-1;
const STATIC={};
const staticGeo=id=>STATIC[id]??=(()=>{const g=new Geo();MAPDEF[id].build(g);return g.done()})();

// ---------------------------------------------------------------- props that move
const gBall=(()=>{const pr=[];for(let k=0;k<=24;k++){const a=-Math.PI/2+k/24*Math.PI;pr.push([Math.cos(a)*.72,Math.sin(a)*.72])}const TEAL=[.02,.33,.34,.3],ORG=[.80,.22,.03,.32],YEL=[.86,.50,.03,.34],cs=[TEAL,WHT,ORG,WHT,YEL,WHT];
 return new Geo().lathe([0,0,0],pr,(a,k)=>k<.045||k>.955?WHT:cs[Math.min(5,a/TAU*6-1e-4|0)],0,48).done()})();
const gBlock=c=>{const g=new Geo().rbox([0,0,0],[.5,.5,.5],.07,c,0);for(const s of[-1,1]){g.rbox([0,0,s*.495],[.24,.24,.012],.01,WHT,0);g.rbox([s*.495,0,0],[.012,.24,.24],.01,WHT,0);g.rbox([0,s*.495,0],[.24,.012,.24],.01,WHT,0)}return g.done()};
const gDuck=(()=>{const Y=[.95,.72,.05,.3],g=new Geo().blob([0,-.05,0],[.62,.42,.48],Y,0,3,.03,2);g.blob([.38,.42,0],[.3,.3,.3],Y,0,3,.02,3);g.blob([.7,.38,0],[.16,.06,.13],[.95,.35,.03,.3],0,2,.05,4);
 for(const z of[-.16,.16])g.blob([.6,.5,z],[.05,.06,.05],[.02,.02,.02,.2],0,1,0,5);g.blob([-.55,.15,0],[.12,.2,.18],Y,0,2,.05,6);return g.done()})();
const gSugar=(()=>{const g=new Geo(),S=[.97,.96,.93,.55];for(const[x,y,z,a]of[[-.32,.3,-.1,.3],[.33,.3,.08,-.2],[0,.3,.42,.8],[.02,.88,.1,.5]])g.rbox([x,y,z],[.3,.3,.3],.04,S,0,qaxis([0,1,0],a));
 for(let i=0;i<40;i++)g.blob([rnd(-1,1),.02,rnd(-1,1)],[.05,.03,.05],S,0,0,.3,i);return g.done()})();
const gPin=(()=>{const g=new Geo();g.lathe([0,-.15,0],[[0,0],[.008,.02],[.018,.08],[.018,1.42],[0,1.44]],[.75,.75,.78,.15],4,10);return g})();
const PINC=[[.85,.05,.04,.3],[.95,.75,.05,.3],[.9,.9,.88,.3],[.05,.25,.8,.3],[.1,.6,.2,.3]];
const gPins=PINC.map(c=>{const g=new Geo();g.p=gPin.p.slice();g.n=gPin.n.slice();g.c=gPin.c.slice();g.m=gPin.m.slice();g.i=gPin.i.slice();g.blob([0,1.33,0],[.085,.085,.085],c,0,2,0,1);return g.done()});
const gRock=(()=>{const g=new Geo().blob([0,0,0],[.82,.6,.72],[.42,.40,.37,.85],3,2,.22,7);const P=g.pts;return{g:g.done(),cp:P.filter((_,i)=>i%3==0).flat()}})();
const gBrick=(()=>{const g=new Geo().rbox([0,0,0],[.78,.38,.38],.05,[.42,.16,.09,.9],3);const cp=[];for(const a of[-1,1])for(const b of[-1,1])for(const c of[-1,1])cp.push(a*.76,b*.36,c*.36);return{g:g.done(),cp}})();
const gWeight=(()=>{const D=[.13,.13,.14,.35],g=new Geo().cyl([0,-.45,0],.62,.9,D,4,32);g.cyl([0,.45,0],.25,.1,D,4,20);g.tube([-.28,.6,0],[-.28,.9,0],.06,D,4,8);g.tube([.28,.6,0],[.28,.9,0],.06,D,4,8);g.tube([-.3,.92,0],[.3,.92,0],.07,D,4,8);
 const cp=[];for(let i=0;i<8;i++){const a=i/8*TAU;cp.push(Math.cos(a)*.6,-.45,Math.sin(a)*.6,Math.cos(a)*.6,.45,Math.sin(a)*.6)}return{g:g.done(),cp}})();
const CRUSH={rock:{...gRock,r:.75,m:7,h:.6,label:'Rock'},brick:{...gBrick,r:.6,m:6,h:.38,label:'Brick'},weight:{...gWeight,r:.65,m:9,h:.45,label:'Iron weight'}};
const gTrapBar=(()=>{const M=[.6,.6,.63,.25],g=new Geo();g.tube([0,0,-.42],[.95,0,-.42],.025,M,4,6);g.tube([0,0,.42],[.95,0,.42],.025,M,4,6);g.tube([.95,0,-.44],[.95,0,.44],.025,M,4,6);g.tube([0,0,-.46],[0,0,.46],.03,M,4,6);return g.done()})();
const gBulb=(()=>{const g=new Geo();g.tube([0,.25,0],[0,9,0],.022,[.03,.03,.03,.6],0,6);g.cyl([0,.05,0],.12,.24,[.3,.28,.25,.4],4,16);g.blob([0,-.12,0],[.16,.2,.16],[1,.82,.55,9],7,2,0,1);return g.done()})();

// ---------------------------------------------------------------- sound
let AC=null,master,sfxBus,ambBus,muted=false,noiseBuf=null,flyGain=null,buzzGain=null,ambId=null;const buf={},voices={},lastPlay={};let amb=[],ambT={};
const store={get(k,d){try{return JSON.parse(localStorage.getItem('antgore_'+k))??d}catch{return d}},set(k,v){try{localStorage.setItem('antgore_'+k,JSON.stringify(v))}catch{}}};
function audioOn(){if(AC){if(AC.state!='running')AC.resume().catch(()=>{});return}const C=window.AudioContext||window.webkitAudioContext;if(!C)return;AC=new C();master=AC.createGain();master.gain.value=muted?0:.9;
 const cp=AC.createDynamicsCompressor();cp.threshold.value=-14;cp.ratio.value=5;master.connect(cp);cp.connect(AC.destination);sfxBus=AC.createGain();sfxBus.connect(master);ambBus=AC.createGain();ambBus.gain.value=.8;ambBus.connect(master);AC.resume().catch(()=>{});
 noiseBuf=AC.createBuffer(1,AC.sampleRate*2,AC.sampleRate);{const d=noiseBuf.getChannelData(0);for(let i=0;i<d.length;i++)d[i]=Math.random()*2-1}
 for(const k of['drip','limb','rip','wound','major']){AC.decodeAudioData(b64(ASSETS[k]).buffer,b=>{const d=b.getChannelData(0);let pk=0;for(let i=0;i<d.length;i++)pk=Math.max(pk,Math.abs(d[i]));let s=0;while(s<d.length&&Math.abs(d[s])<pk*.06)s++;let e=d.length-1;while(e>s&&Math.abs(d[e])<pk*.004)e--;buf[k]={b,on:Math.max(0,s/b.sampleRate-.004),len:(e-s)/b.sampleRate+.02,g:.85/Math.max(pk,.02)}},()=>{})}
 {const o=AC.createOscillator(),l=AC.createOscillator(),lg=AC.createGain(),f=AC.createBiquadFilter();o.type='sawtooth';o.frequency.value=205;l.frequency.value=27;lg.gain.value=22;l.connect(lg);lg.connect(o.frequency);f.type='bandpass';f.frequency.value=700;f.Q.value=1.4;flyGain=AC.createGain();flyGain.gain.value=0;o.connect(f);f.connect(flyGain);flyGain.connect(master);o.start();l.start()}
 if(world.map)startAmb(ambId||'wind')}
function voiceOK(key,o){const now=AC.currentTime;if(o.gap&&now-(lastPlay[key]||-9)<o.gap)return false;voices[key]=voices[key]||0;if(voices[key]>=(o.max||6))return false;lastPlay[key]=now;voices[key]++;return true}
function place(o,base=1){let v=base*(o.gain??1),pan=0;if(o.at){const d=sub(o.at,cam.eye),D=len(d);v*=1/(1+Math.max(0,D-6)*.07);pan=clamp(dot(d,cam.R)/(D+.1)*1.1,-.8,.8)}const g=AC.createGain();g.gain.value=1;
 if(AC.createStereoPanner){const p=AC.createStereoPanner();p.pan.value=pan;g.connect(p);p.connect(sfxBus)}else g.connect(sfxBus);return{g,v}}
function play(k,o={}){const B=buf[k];if(!AC||!B||muted||AC.state!='running')return;const key=o.key||k;if(!voiceOK(key,o))return;
 const s=AC.createBufferSource(),{g,v}=place(o,B.g),rt=(o.rate||1)*mix(.55,1,ts);s.buffer=B.b;s.playbackRate.value=rt;const t=AC.currentTime+(o.delay||0),st=B.on+(o.slice?o.slice*Math.min(1,B.len):0),du=o.dur||B.len;
 g.gain.setValueAtTime(v,t);if(o.dur){g.gain.setValueAtTime(0,t);g.gain.linearRampToValueAtTime(v,t+.01);g.gain.linearRampToValueAtTime(0,t+o.dur/rt)}s.connect(g);s.start(t,st,du);s.onended=()=>{voices[key]--}}
const env=(g,t,a,v,d,end=.0008)=>{g.gain.setValueAtTime(.0001,t);g.gain.exponentialRampToValueAtTime(Math.max(v,.0002),t+a);g.gain.exponentialRampToValueAtTime(end,t+a+d)};
function nz(out,t,dur,type,f0,f1,q,v,a=.004){const s=AC.createBufferSource(),f=AC.createBiquadFilter(),g=AC.createGain();s.buffer=noiseBuf;f.type=type;f.frequency.setValueAtTime(f0,t);if(f1)f.frequency.exponentialRampToValueAtTime(f1,t+dur);f.Q.value=q;env(g,t,a,v,dur);s.connect(f);f.connect(g);g.connect(out);s.start(t,rnd(1.2),dur+a+.05);return s}
function tone(out,t,dur,type,f0,f1,v,a=.004){const o=AC.createOscillator(),g=AC.createGain();o.type=type;o.frequency.setValueAtTime(f0,t);if(f1)o.frequency.exponentialRampToValueAtTime(f1,t+dur);env(g,t,a,v,dur);o.connect(g);g.connect(out);o.start(t);o.stop(t+a+dur+.05);return o}
const SYN={
 chirp(d,t,v,r){const n=4+(rnd(5)|0);for(let i=0;i<n;i++)nz(d,t+i*rnd(.02,.034)/r,.016,'bandpass',rnd(3000,5200)*r,0,7,.9*v,.002);return .25},
 thud(d,t,v,r){tone(d,t,.28,'sine',110*r,38,v*.9);nz(d,t,.12,'lowpass',900*r,200,1,v*.5);return .3},
 squish(d,t,v,r){tone(d,t,.42,'sine',95*r,30,v);nz(d,t,.38,'bandpass',600*r,180,1.5,v*.9,.008);nz(d,t+.05,.5,'lowpass',2400,400,1,v*.35,.02);return .6},
 swish(d,t,v,r){nz(d,t,.17,'bandpass',1300*r,5200*r,2.2,v*.55,.02);return .2},
 stab(d,t,v,r){tone(d,t,.06,'triangle',2600*r,1800,v*.35);nz(d,t,.05,'highpass',3000,0,1,v*.4);nz(d,t+.02,.18,'bandpass',700,300,2,v*.4,.01);return .25},
 snap(d,t,v,r){nz(d,t,.05,'highpass',1800,0,1,v*1.1,.001);tone(d,t,.22,'sine',190,55,v);tone(d,t,.08,'square',1400,700,v*.12);return .3},
 bite(d,t,v,r){for(let i=0;i<3;i++)nz(d,t+i*.07,.06,'bandpass',rnd(900,1500),0,3,v*.8,.003);tone(d,t,.3,'sawtooth',90,60,v*.25);return .35},
 chime(d,t,v,r){tone(d,t,.5,'sine',660,0,v*.4,.01);tone(d,t+.12,.7,'sine',990,0,v*.35,.01);tone(d,t+.12,.7,'sine',1320,0,v*.12,.01);return .9},
 squeak(d,t,v,r){const o=tone(d,t,.22,'sine',950*r,0,v*.5,.01);o.frequency.linearRampToValueAtTime(1500*r,t+.08);o.frequency.linearRampToValueAtTime(800*r,t+.22);return .3},
 tick(d,t,v,r){nz(d,t,.012,'highpass',2600*r,0,1,v*.45,.001);return .03},
 click(d,t,v,r){tone(d,t,.02,'square',1100*r,600,v*.25,.001);nz(d,t,.03,'highpass',3000,0,1,v*.4,.001);return .05},
 whoosh(d,t,v,r){nz(d,t,.45,'bandpass',260,1800,1.2,v*.5,.05);return .5},
 boing(d,t,v,r){tone(d,t,.18,'sine',230*r,120,v*.6);return .2},
 wave(d,t,v,r){tone(d,t,.7,'sine',70,32,v);nz(d,t,.3,'lowpass',500,80,1,v*.6,.01);tone(d,t+.25,.9,'sawtooth',55,40,v*.18,.05);return 1},
 heart(d,t,v,r){tone(d,t,.16,'sine',62,40,v);tone(d,t+.22,.2,'sine',55,36,v*.8);return .5},
 buzzOff(d,t,v,r){nz(d,t,.05,'bandpass',2400,0,4,v*.5,.002);tone(d,t,.06,'sawtooth',120,0,v*.3,.002);return .1},
 bird(d,t,v,r){for(let i=0;i<3;i++){const s=t+i*.11,o=tone(d,s,.09,'sine',rnd(2600,3600),0,v*.18,.01);o.frequency.exponentialRampToValueAtTime(rnd(1800,4200),s+.08)}return .4},
 ping(d,t,v,r){tone(d,t,.35,'sine',rnd(1100,1600)*r,500,v*.35,.002);return .4},
 creak(d,t,v,r){const s=nz(d,t,1.4,'bandpass',180,420,18,v*.5,.25);return 1.6},
};
function sfx(k,o={}){if(buf[k])return play(k,o);const f=SYN[k];if(!f||!AC||muted||AC.state!='running')return;const key=o.key||k;if(!voiceOK(key,o))return;const{g,v}=place(o);const t=AC.currentTime+(o.delay||0);const d=f(g,t,v,(o.rate||1)*mix(.6,1,ts));setTimeout(()=>{voices[key]--},(d+(o.delay||0))*1000+20)}
function stopAmb(){for(const n of amb){try{n.stop&&n.stop()}catch{}try{n.disconnect()}catch{}}amb=[];buzzGain=null}
function startAmb(id){ambId=id;if(!AC)return;stopAmb();ambT={};const loop=(type,f,q,v)=>{const s=AC.createBufferSource(),fl=AC.createBiquadFilter(),g=AC.createGain();s.buffer=noiseBuf;s.loop=true;fl.type=type;fl.frequency.value=f;fl.Q.value=q;g.gain.value=v;s.connect(fl);fl.connect(g);g.connect(ambBus);s.start();amb.push(s,fl,g);return g};
 const osc=(type,f,v,lp)=>{const o=AC.createOscillator(),g=AC.createGain(),fl=AC.createBiquadFilter();o.type=type;o.frequency.value=f;fl.type='lowpass';fl.frequency.value=lp;g.gain.value=v;o.connect(fl);fl.connect(g);g.connect(ambBus);o.start();amb.push(o,fl,g);return g};
 if(id=='wind'){const g=loop('lowpass',420,.7,.05);const l=AC.createOscillator(),lg=AC.createGain();l.frequency.value=.09;lg.gain.value=.03;l.connect(lg);lg.connect(g.gain);l.start();amb.push(l,lg)}
 else if(id=='drip'){loop('lowpass',260,.5,.03);buzzGain=osc('sawtooth',120,.010,1400)}
 else if(id=='cellar'){osc('sine',41,.09,200);osc('sine',43.6,.08,200);loop('lowpass',160,.4,.05);buzzGain=osc('sawtooth',120,.016,2600)}
 else if(id=='lab'){buzzGain=osc('sawtooth',120,.018,500);osc('sine',240,.006,600);loop('lowpass',900,.4,.025)}}
function ambTick(dt){if(!AC||muted||AC.state!='running')return;const ev=(k,a,b,f)=>{ambT[k]=(ambT[k]??rnd(a,b))-dt;if(ambT[k]<0){ambT[k]=rnd(a,b);f()}};const far=[rnd(-9,9),2,rnd(-9,9)];
 if(ambId=='wind')ev('bird',4,11,()=>sfx('bird',{at:far,gain:.6}));
 if(ambId=='drip')ev('drip',1.4,3.6,()=>sfx('ping',{at:[-W,1.8,0],gain:.7,rate:rnd(.9,1.1)}));
 if(ambId=='cellar'){ev('drip',3,7,()=>sfx('ping',{at:far,gain:.5,rate:rnd(.7,1)}));ev('creak',10,24,()=>sfx('creak',{at:far,gain:.8}))}
 if(world.heart>0)ev('heart',.55-world.heart*.2,.6-world.heart*.2,()=>sfx('heart',{gain:.5+world.heart*.5}))}

// ---------------------------------------------------------------- species and types
const SPC={};for(const k in SP)SPC[k]=buildSpecies(k);
const ROOT=0,HEADSET=new Set(['head','eye','mand','ant','palp','prob','brain']);
const TYPES={worker:{sp:'ant',sc:1,hs:1,as:1,tough:1,spd:1,hp:60,name:'Worker ant'},
 soldier:{sp:'ant',sc:1.27,hs:1.22,as:.92,tough:1.6,spd:1.12,hp:90,name:'Soldier ant',tint:[.46,.26,.2],bite:1},
 queen:{sp:'ant',sc:1.48,hs:.95,as:1.6,tough:2.2,spd:.55,hp:140,name:'Queen ant',tint:[1.3,.74,.48]},
 beetle:{sp:'beetle',sc:1,hs:1,as:1,tough:2,spd:.85,hp:110,name:'Beetle',bite:1},
 mosquito:{sp:'mosq',sc:1,hs:1,as:1,tough:.8,spd:1.25,hp:40,name:'Mosquito'},
 stag:{sp:'beetle',sc:1.25,hs:1.15,as:1,tough:2.6,spd:.8,hp:150,name:'Stag beetle',bite:1,tint:[.75,.62,.5]},
 tiger:{sp:'mosq',sc:1.2,hs:1,as:1.1,tough:1,spd:1.2,hp:55,name:'Tiger mosquito',tint:[.6,.62,.66]}};
const TINTS=[[.72,.74,.8],[1.15,1.0,.82],[.55,.62,.75],[1.0,1.15,1.0],[1.1,.7,.6]],BTINT=[[1,1,1],[.85,1.05,.8],[1.2,.95,.8]];
const pSc=(p,T)=>T.sc*(HEADSET.has(p.kind)?T.hs:p.kind=='abd'||p.kind=='stom'||p.kind=='venom'?T.as:p.kind=='pet'?1+(T.as-1)*.4:1);

// ---------------------------------------------------------------- world state
let bodies=[],asms=[],ants=[],lumps=[],gibs=[],ropes=[],emits=[],stamps=[],holds=[],toys=[],crushers=[],flies=[],puddles=[],antId=0,time=0,shake=0,hitStop=0;
const world={mode:'menu',map:null,sugar:null,trap:null,wave:0,cyl:[],box:[],holes:[],dents:true,W:9};
const hooks={rip(){},kill(){},bite(){},lens(){},task(){},wall(){},flip(){},crush(){}};
const CAP={ants:MOBILE?14:22,ropes:MOBILE?130:200,gibs:MOBILE?170:300,flies:MOBILE?16:34,bodies:MOBILE?520:900};
const G=-14,NW=10;
function body(o){return Object.assign({px:0,py:0,pz:0,qx:0,qy:0,qz:0,qw:1,vx:0,vy:0,vz:0,wx:0,wy:0,wz:0,ox:0,oy:0,oz:0,rx:0,ry:0,rz:0,rw:1,im:1,ii:1,sc:1,sq:null,com:[0,0,0],cp:null,sph:null,part:null,ant:null,as:null,js:[],wounds:[],splat:0,seed:rnd(),touch:0,m:new Float32Array(16),dmg:0,hi:0},o)}
const Q=b=>[b.qx,b.qy,b.qz,b.qw],C3=b=>[b.px,b.py,b.pz];
function lv(b,l){let x=(l[0]-b.com[0])*b.sc,y=(l[1]-b.com[1])*b.sc,z=(l[2]-b.com[2])*b.sc;if(b.sq){const a=b.sq.a,k=(1-b.sq.s)*(x*a[0]+y*a[1]+z*a[2]);x-=a[0]*k;y-=a[1]*k;z-=a[2]*k}return[x,y,z]}
const toW=(b,l)=>{const r=qrot(Q(b),lv(b,l));return[b.px+r[0],b.py+r[1],b.pz+r[2]]};
const dirW=(b,d)=>qrot(Q(b),d);
function toL(b,p){let v=qrot(qconj(Q(b)),[p[0]-b.px,p[1]-b.py,p[2]-b.pz]);if(b.sq){const a=b.sq.a,k=(1/b.sq.s-1)*dot(v,a);v=mad(v,a,k)}return[v[0]/b.sc+b.com[0],v[1]/b.sc+b.com[1],v[2]/b.sc+b.com[2]]}
let X=0,Y=0,Z=0;function rot(b,x,y,z){const a=2*(b.qy*z-b.qz*y),c=2*(b.qz*x-b.qx*z),d=2*(b.qx*y-b.qy*x);X=x+b.qw*a+b.qy*d-b.qz*c;Y=y+b.qw*c+b.qz*a-b.qx*d;Z=z+b.qw*d+b.qx*c-b.qy*a}
function spin(b,x,y,z){const q=b.qx,r=b.qy,s=b.qz,w=b.qw;x*=.5;y*=.5;z*=.5;b.qx=q+x*w+y*s-z*r;b.qy=r+y*w+z*q-x*s;b.qz=s+z*w+x*r-y*q;b.qw=w-x*q-y*r-z*s;const l=1/Math.hypot(b.qx,b.qy,b.qz,b.qw);b.qx*=l;b.qy*=l;b.qz*=l;b.qw*=l}
function corr(a,ax,ay,az,b,bx,by,bz,dx,dy,dz,k){const c=Math.hypot(dx,dy,dz);if(c<1e-7)return 0;const nx=dx/c,ny=dy/c,nz=dz/c;let cx=ay*nz-az*ny,cy=az*nx-ax*nz,cz=ax*ny-ay*nx,w=a.im+a.ii*(cx*cx+cy*cy+cz*cz),ex=0,ey=0,ez=0;
 if(b){ex=by*nz-bz*ny;ey=bz*nx-bx*nz;ez=bx*ny-by*nx;w+=b.im+b.ii*(ex*ex+ey*ey+ez*ez)}const l=k*c/w,i=l*a.im,r=l*a.ii;a.px+=nx*i;a.py+=ny*i;a.pz+=nz*i;spin(a,cx*r,cy*r,cz*r);
 if(b){const i2=-l*b.im,r2=-l*b.ii;b.px+=nx*i2;b.py+=ny*i2;b.pz+=nz*i2;spin(b,ex*r2,ey*r2,ez*r2)}return l}
function asm(bs,js,root){const a={b:bs,j:js,root,still:0,sleep:false,twitch:0,tw0:0,pin:null,seed:rnd(9),hands:0,pinH:null,born:time};for(const b of bs)b.as=a;asms.push(a);return a}
const wake=a=>{a.sleep=false;a.still=0};
const mass=a=>a.b.reduce((s,b)=>s+1/b.im,0);
function setPart(b,q,o){const r=qrot(q,mul(b.com,b.sc));b.px=o[0]+r[0];b.py=o[1]+r[1];b.pz=o[2]+r[2];[b.qx,b.qy,b.qz,b.qw]=q}
const pivotW=b=>toW(b,[0,0,0]);
function bodyMatrix(b){const q=Q(b),m=m4rt(q,[0,0,0],b.m);let s=b.sc;if(b.part&&b.part.beat&&b.beat)s*=1+b.beat;
 if(b.sq){const a=b.sq.a,k=1-b.sq.s,ra=qrot(q,a);for(let i=0;i<3;i++)for(let r=0;r<3;r++)m[i*4+r]-=k*ra[r]*a[i]}
 if(s!==1)for(let i=0;i<11;i++)if(i%4!=3)m[i]*=s;
 const c=b.com;m[12]=b.px-(m[0]*c[0]+m[4]*c[1]+m[8]*c[2]);m[13]=b.py-(m[1]*c[0]+m[5]*c[1]+m[9]*c[2]);m[14]=b.pz-(m[2]*c[0]+m[6]*c[1]+m[10]*c[2])}

// ---------------------------------------------------------------- bugs
const LIM={legU:1.5,legL:1.5,foot:1.2,ant:1.2,palp:1,prob:.8,eye:.25,mand:.8,abd:.9,pet:1,wing:2.6,elytron:2,halt:1.5,head:.7,body:.3,vert:.5,heart:.3,stom:.3,brain:.3,venom:.3};
function mkJoint(a,P,C,part,type,X){X=X||part.pv;const pp=P.part,la=mul(sub(sub(X,pp.pv),pp.com),P.sc),lb=mul(sub(sub(X,part.pv),part.com),C.sc);
 const j={p:P,c:C,part,K:part.K,type,la,lb,tq:[0,0,0,1],k:type=='embed'?.5:type=='fused'?.15:type=='seam'?.6:.2,kd:.2,lim:type=='seam'?.15:type=='embed'?.2:type=='fused'?.6:LIM[part.kind]||.6,gap:0,tear:0,cracked:false,off:false,wp:null,wc:null,links:[],pull:0,active:0,ant:a};
 P.js.push(j);C.js.push(j);return j}
function spawnAnt(x,z,yaw,o={}){const type=o.type||'worker',T=TYPES[type],sp=SPC[T.sp];trimAnts();
 const a={id:antId++,type,T,sp,sc:T.sc,tough:T.tough,alive:true,dying:0,b:[],j:[],xj:[],yaw,speed:0,vx:0,vz:0,fear:0,fearP:[0,0,0],aggro:0,aggroP:[0,0,0],pain:0,stun:0,drive:1,mood:0,
  tgt:[x,z],idle:rnd(.5,2),phase:rnd(),off:0,t0:time,tint:T.tint||(T.sp=='ant'?TINTS[antId%TINTS.length]:BTINT[antId%BTINT.length]),hp:T.hp,hp0:T.hp,bleed:0,curl:0,stripped:false,flipT:0,flipNeed:rnd(.8,2),headlessT:0,headlessLife:0,
  job:null,jobT:rnd(3,8),biteT:0,chirpT:0,wave:o.wave||0,cause:null,deadT:0,eat:0,ty:sp.rootY*T.sc,tq:qaxis([0,1,0],yaw),nocolT:o.nocol?1.4:0,pins:0,insides:false,fly:!!sp.S.fly,flyH:rnd(1.8,2.8),land:sp.S.fly?0:1,landT:rnd(4,9),fed:0,unit:o.unit||null,colony:o.colony??null};
 const Y0=qaxis([0,1,0],yaw),y0=o.y??0;
 for(const p of sp.parts){if(p.embed)continue;const sc=pSc(p,T);let pw;if(p.pi<0)pw=[x,sp.rootY*T.sc+y0,z];else{const pb=a.b[p.pi];pw=add(pb.pw,qrot(Y0,mul(p.t,pb.sc)))}
  const m=p.m*sc**3,b=body({part:p,ant:a,sc,com:p.com,cp:p.cp.map(v=>v*sc),im:1/m,ii:1/(m*p.k2*sc*sc),br:p.br*sc,sph:p.sph.map(s=>[s[0]*sc,s[1]*sc,s[2]*sc,s[3]*sc]),big:p.big,pw});setPart(b,Y0,pw);a.b[p.i]=b;bodies.push(b)}
 for(const p of sp.parts){if(p.embed||p.pi<0)continue;a.j[p.i]=mkJoint(a,a.b[p.pi],a.b[p.i],p,p.seam?'seam':'tree')}
 const I=k=>sp.IX[k],L=l=>l.filter(i=>i!==undefined);
 a.R={hd:I('hdL'),hd2:I('hdR'),eyes:L([I('eyL'),I('eyR')]),mand:L([I('mdL'),I('mdR')]),ant:[L([I('a1L'),I('a2L'),I('a3L')]),L([I('a1R'),I('a2R'),I('a3R')])],abd:sp.parts.filter(p=>p.kind=='abd').map(p=>p.i),
  pet:I('pet'),wings:L([I('wgL'),I('wgR')]),ely:L([I('elL'),I('elR')]),prob:L([I('pr1'),I('pr2'),I('pr3')]),palp:L([I('ppL'),I('ppR')]),halt:L([I('htL'),I('htR')])};a.waist=a.R.pet??a.R.abd[0];
 a.asm=asm(a.b.filter(Boolean),a.j.filter(Boolean),a.b[ROOT]);if(o.emerge){a.asm.nog=1;a.asm.nocol=1}if(o.nocol)a.asm.nocol=1;
 a.legs=sp.legs.map(L=>{const f=add([x,0,z],qrot(Y0,mul(L.rest,T.sc)));return{L,ju:a.j[L.u],jl:a.j[L.l],jf:L.f>=0?a.j[L.f]:null,foot:[f[0],L.ah*T.sc,f[2]],lift:f,sw:0,down:true,nx:rnd(9),ny:rnd(9),blood:0}});
 ants.push(a);return a}
// organs and the spine are only made once the bug is opened up
function ensureInsides(a){if(a.insides)return;a.insides=true;const sp=a.sp;
 for(const p of sp.parts){if(!p.embed)continue;const h=a.b[p.pi];if(!h||!h.as||!bodies.includes(h))continue;const sc=pSc(p,a.T),pw=toW(h,p.t),m=p.m*sc**3;
  const b=body({part:p,ant:a,sc,com:p.com,cp:p.cp.map(v=>v*sc),im:1/m,ii:1/(m*p.k2*sc*sc),br:p.br*sc,sph:p.sph.map(s=>[s[0]*sc,s[1]*sc,s[2]*sc,s[3]*sc]),inside:1,host:h});setPart(b,Q(h),pw);
  b.vx=h.vx;b.vy=h.vy;b.vz=h.vz;a.b[p.i]=b;bodies.push(b);b.as=h.as;h.as.b.push(b);const j=mkJoint(a,h,b,p,'embed');a.j[p.i]=j;b.ej=j;h.as.j.push(j)}
 for(const[cid,pid,type]of sp.extra){const C=a.b[sp.IX[cid]],P=a.b[sp.IX[pid]];if(!C||!P||C.as!==P.as)continue;const j=mkJoint(a,P,C,C.part,type);a.xj.push(j);C.as.j.push(j)}}
function trimAnts(){while(ants.length>=CAP.ants){const d=ants.filter(a=>!a.alive&&!a.unit).sort((a,b)=>a.diedAt-b.diedAt);removeAnt(d[0]||ants.filter(a=>!a.unit).sort((a,b)=>a.id-b.id)[0]||ants[0])}}
function removeBodies(f){bodies=bodies.filter(b=>!f(b));for(const a of asms)a.dead=a.b.some(f);asms=asms.filter(a=>!a.dead);lumps=lumps.filter(l=>!f(l.b));ropes=ropes.filter(r=>!(r.a&&f(r.a.b))&&!(r.b&&f(r.b.b)));emits=emits.filter(e=>!f(e.b));
 for(const h of holds.slice())if(f(h.b))unhold(h);toys=toys.filter(b=>!f(b));crushers=crushers.filter(b=>!f(b));flies=flies.filter(q=>!(q.b&&f(q.b)))}
function removeAnt(a){dropJob(a);removeBodies(b=>b.ant===a);ants=ants.filter(x=>x!==a);for(const o of ants)if(o.job&&o.job.as&&!asms.includes(o.job.as))dropJob(o);if(a.unit&&a.unit.rag===a)a.unit.rag=null}
function trimDebris(){let n=bodies.length;if(n<=CAP.bodies)return;const loose=asms.filter(s=>s.root.ant&&s.root!==s.root.ant.b[ROOT]&&!s.hands&&!s.claimed).sort((a,b)=>a.born-b.born);
 for(const s of loose){if(n<=CAP.bodies-30)break;n-=s.b.length;const set=new Set(s.b);removeBodies(b=>set.has(b))}}
function makeToys(m){for(const t of m.toys||[]){const[k,x,y,z,a,c]=t;let b;
 if(k=='ball')b=body({toy:gBall,im:1/1.4,ii:1/(1.4*.2),ball:.72,sph:[[0,0,0,.72]],br:.72,label:'Beach ball',bounce:.72,px:x,py:y,pz:z});
 else if(k=='block'){const cp=[];for(const i of[-.5,.5])for(const j of[-.5,.5])for(const k2 of[-.5,.5])cp.push(i*.97,j*.97,k2*.97);b=body({toy:gBlock(c),im:1/3,ii:1/(3*.17),cp:new Float32Array(cp),sph:[[0,0,0,.56]],br:.87,label:'Wood block',px:x,py:y,pz:z});[b.qx,b.qy,b.qz,b.qw]=qaxis([0,1,0],a)}
 else if(k=='duck'){const cp=[];for(let i=0;i<10;i++){const q=i/10*TAU;cp.push(Math.cos(q)*.58,-.42,Math.sin(q)*.44)}cp.push(.38,.7,0,-.6,.25,0,.82,.38,0,0,.35,.4,0,.35,-.4);
  b=body({toy:gDuck,im:1/1.1,ii:1/(1.1*.15),cp:new Float32Array(cp),sph:[[0,0,0,.55]],br:.95,label:'Rubber duck',squeak:1,px:x,py:y,pz:z});[b.qx,b.qy,b.qz,b.qw]=qaxis([0,1,0],a)}
 bodies.push(b);asm([b],[],b);toys.push(b)}}
function dropCrusher(x,z){const C=CRUSH[world.map.crusher],w=world.W;if(crushers.length>=3){const o=crushers[0];removeBodies(b=>b===o)}
 const b=body({toy:C.g,crusher:C,im:1/C.m,ii:1/(C.m*.22),cp:new Float32Array(C.cp),sph:[[0,0,0,C.r]],br:C.r*1.3,label:C.label,px:clamp(x,-w+.8,w-.8),py:7.5,pz:clamp(z,-w+.8,w-.8),vy:-12,wx:rnd(-2,2),wz:rnd(-2,2)});
 [b.qx,b.qy,b.qz,b.qw]=qnorm([rnd(-.15,.15),rnd(-1,1),rnd(-.15,.15),1]);bodies.push(b);asm([b],[],b);crushers.push(b);sfx('whoosh',{at:[x,3,z]});return b}

// ---------------------------------------------------------------- hands, pins, jaws
function hold(b,l,kind,o={}){const h={b,l,kind,s:toW(b,l),t:null,k:kind=='pin'?.55:.4,mx:kind=='pin'?.08:.05,prog:0,...o};h.t=h.s.slice();holds.push(h);wake(b.as);return h}
function unhold(h){const i=holds.indexOf(h);if(i>=0)holds.splice(i,1);if(h.j)h.j.pull=0;if(h.kind=='hand'&&h.b.as)h.b.as.thr=time}
const thrown=s=>s.hands>0||time-(s.thr??-9)<1.5||(s.root.ant&&time-(s.root.ant.flicked??-9)<1.5)||!!s.root.crusher;
function pathJ(from,to){const prev=new Map([[from,null]]),q=[from];while(q.length){const b=q.shift();if(b===to)break;for(const j of b.js){if(j.off)continue;const o=j.p===b?j.c:j.p;if(o.as!==from.as||prev.has(o))continue;prev.set(o,[b,j]);q.push(o)}}
 if(!prev.has(to))return null;const L=[];let b=to;while(prev.get(b)){const[pb,j]=prev.get(b);L.unshift({j,near:pb,far:b});b=pb}return L}
const tough=e=>e.j.K.t*(e.j.type=='seam'?1.5:1);
const anchorOf=(j,far)=>j.p===far?(rot(j.p,...j.la),[j.p.px+X,j.p.py+Y,j.p.pz+Z]):(rot(j.c,...j.lb),[j.c.px+X,j.c.py+Y,j.c.pz+Z]);
function updateHolds(dt){for(const a of asms){a.pin_=a.pin;a.pin=null;a.hands=0;a.pinH=null}
 for(const h of holds){const as=h.b.as;if(h.kind=='hand')as.hands++;else if(h.kind=='pin'&&(!as.pinH||h.b!==as.root))as.pinH=h}
 for(const h of holds){const b=h.b;if(h.kind=='hand')h.s=lerp3(h.s,h.t,1-Math.exp(-dt*26));else if(h.kind=='carry')h.s=lerp3(h.s,h.t,1-Math.exp(-dt*14));wake(b.as);if(h.kind=='hand')b.hi=Math.max(b.hi,.35);h.prog=0;h.tearing=false;
  const a=b.ant;if(!a||h.kind=='carry')continue;const as=b.as,main=as===a.b[ROOT].as;
  if(h.kind=='hand'){const other=holds.find(q=>q!==h&&q.kind=='hand'&&q.b.as===as&&q.b!==b),to=other?other.b:as.root;if(to===b)continue;const P=pathJ(b,to);if(!P||!P.length)continue;
   let e=null;if(other){for(const q of P)if(q.j.type!='fused'&&(!e||tough(q)<tough(e)))e=q}else e=P.find(q=>q.j.type=='tree'||q.j.type=='embed');if(!e)continue;
   if(other&&holds.indexOf(other)<holds.indexOf(h))continue;
   const J=e.j;J.active=1;h.tearing=true;h.j=J;
   if(!other&&!holds.some(q=>q.kind!='carry'&&q.b===as.root)){const R=as.root,Pn=as.pin=as.pin_||{p0:C3(R),q0:Q(R),p:C3(R),q:Q(R)};if(a.alive&&main){Pn.k=.16;Pn.p=add(Pn.p0,[Math.sin(time*23)*.05,Math.sin(time*17)*.03,Math.sin(time*29)*.05]);Pn.q=qmul(qaxis([0,1,0],Math.sin(time*19)*.10),qmul(Pn.q0,qaxis([1,0,0],Math.sin(time*25)*.07)))}else Pn.k=.35}
   const A=other?other.s:anchorOf(J,e.far),d=sub(h.s,A),D=len(d);if(h.bj!==J){h.bj=J;h.base=D}const pull=D-h.base-.03*b.sc;J.pull=Math.max(0,pull);h.dir=norm(d);
   if(pull>0)tearStep(J,dt*(1.15+Math.min(pull,2.2)*1.5)/(tough(e)*a.tough),pull,h.dir,other?'split':'pull');else J.gap*=.8;h.prog=J.off?0:Math.min(1,J.tear);
   if(other)other.prog=h.prog;if(a.alive&&main){a.fear=1;a.fearP=h.s.slice();a.pain=Math.max(a.pain,.3)}}
  else if(h.kind=='pin'&&a.alive&&main&&b!==as.root){const P=pathJ(b,as.root),e=P&&P.find(q=>q.j.type=='tree');if(!e)continue;const J=e.j;J.active=1;J.pull=.1;const T=as.root,away=norm([T.px-h.s[0],.2,T.pz-h.s[2]]);
   tearStep(J,dt*(.17+.3*Math.min(1,a.fear+a.pain))/(tough(e)*a.tough),.3,away,'self');h.prog=J.off?0:Math.min(1,J.tear)}}
 for(const a of asms)for(const j of a.j){if(!j.active){j.pull=0;j.gap*=.8;if(j.gap<.004)j.gap=0}j.active=0}}
function tearStep(j,d,pull,dir,cause){j.tear+=d;const wob=.5+.5*Math.sin(time*40);j.gap=Math.min(clamp(j.c.part.rc*j.c.sc*2.6,.1,j.type=='embed'?.6:.4),pull*.6+.05)*(.15+.85*Math.min(1,j.tear))*(.92+.08*wob);
 if(j.tear>.16)crack(j);if(j.cracked){if(j.wp)j.wp.goal=.55+.4*Math.min(1,j.tear);if(j.wc)j.wc.goal=.55+.4*Math.min(1,j.tear);const keep=Math.ceil((1-j.tear)*(j.n0||=j.links.length));while(j.links.length>Math.max(1,keep)){const i=j.links.findIndex(r=>r.t<2);if(i<0)break;cutRope(j.links.splice(i,1)[0],0)}}
 if(Math.random()<d*30&&j.cracked){const p=anchorOf(j,j.p);spray(p,dir,6,3,.8,.022*j.c.sc);sfx(j.type=='embed'||j.type=='seam'?'squish':'limb',{gain:j.type=='limb'?.22+.2*j.tear:.25,rate:rnd(.7,1.4),at:p,slice:rnd(.05,.6),dur:.09,max:4,key:'tear',gap:.06})}
 if(j.tear>=1)rip(j,dir,1,false,cause)}

// ---------------------------------------------------------------- physics step
function collide(b){const w=world.W,r0=Math.min(b.br,.6)*.7,L=w-r0;let hit=0;if(b.px>L){b.px=L;hit=1}else if(b.px<-L){b.px=-L;hit=1}if(b.pz>L){b.pz=L;hit=1}else if(b.pz<-L){b.pz=-L;hit=1}if(hit)b.wall=1;
 const rb=b.sph&&b.sph.length?b.sph[0][3]:.12;
 for(const c of world.cyl){if(b.py>c[3]+rb)continue;const dx=b.px-c[0],dz=b.pz-c[1],r=c[2]+rb,d2=dx*dx+dz*dz;if(d2<r*r){const d=Math.sqrt(d2)||1e-3,s=r/d;b.px=c[0]+dx*s;b.pz=c[1]+dz*s}}
 for(const c of world.box){if(b.py>c[5]+rb)continue;const dx=b.px-c[0],dz=b.pz-c[1],co=Math.cos(c[4]),si=Math.sin(c[4]),u=dx*co-dz*si,v=dx*si+dz*co,hx=c[2]+rb,hz=c[3]+rb;
  if(Math.abs(u)<hx&&Math.abs(v)<hz){let nu=u,nv=v;if(hx-Math.abs(u)<hz-Math.abs(v))nu=Math.sign(u||1)*hx;else nv=Math.sign(v||1)*hz;b.px=c[0]+nu*co+nv*si;b.pz=c[1]-nu*si+nv*co}}}
function substep(h){
 for(const a of asms)a.live=!!(a.root.ant&&a.root===a.root.ant.b[ROOT]&&a.root.ant.drive>.5);
 for(const a of asms){if(a.sleep)continue;const ant=a.root.ant&&a.root===a.root.ant.b[ROOT]?a.root.ant:null,dr=ant?ant.drive:0,g=G*(1-dr*.92);
  if(dr>0){const t=a.root,mx=(ant.strain?230:120)*h*dr*ant.sc;let dx=ant.vx-t.vx,dy=clamp((ant.ty-t.py)*11,-3,4)-t.vy,dz=ant.vz-t.vz;const l=Math.hypot(dx,dy,dz),s=l>mx?mx/l:1;t.vx+=dx*s;t.vy+=dy*s;t.vz+=dz*s;
   let e=qmul(ant.tq,qconj(Q(t)));if(e[3]<0)e=e.map(x=>-x);const k=13*dr,f=Math.min(1,60*h);t.wx+=(e[0]*2*k-t.wx)*f*dr;t.wy+=(e[1]*2*k-t.wy)*f*dr;t.wz+=(e[2]*2*k-t.wz)*f*dr}
  for(const b of a.b){b.vy+=g*h;b.ox=b.px;b.oy=b.py;b.oz=b.pz;b.rx=b.qx;b.ry=b.qy;b.rz=b.qz;b.rw=b.qw;b.px+=b.vx*h;b.py+=b.vy*h;b.pz+=b.vz*h;spin(b,b.wx*h,b.wy*h,b.wz*h);b.touch=0}
  if(a.pin){const p=a.pin,b=a.root,k=p.k;b.px+=(p.p[0]-b.px)*k;b.py+=(p.p[1]-b.py)*k;b.pz+=(p.p[2]-b.pz)*k;let e=qmul(p.q,qconj(Q(b)));if(e[3]<0)e=e.map(x=>-x);spin(b,e[0]*2*k,e[1]*2*k,e[2]*2*k)}}
 for(const hd of holds){const b=hd.b;const v=lv(b,hd.l);rot(b,v[0],v[1],v[2]);const rx=X,ry=Y,rz=Z;let dx=hd.s[0]-b.px-rx,dy=hd.s[1]-b.py-ry,dz=hd.s[2]-b.pz-rz;const l=Math.hypot(dx,dy,dz),mx=hd.tearing?.028:hd.mx;if(l>mx){dx*=mx/l;dy*=mx/l;dz*=mx/l}corr(b,rx,ry,rz,null,0,0,0,dx,dy,dz,hd.k)}
 for(const a of asms){if(a.sleep)continue;
  for(const j of a.j){const p=j.p,c=j.c;
   const t=j.tq;let ax=p.qw*t[0]+p.qx*t[3]+p.qy*t[2]-p.qz*t[1],ay=p.qw*t[1]-p.qx*t[2]+p.qy*t[3]+p.qz*t[0],az=p.qw*t[2]+p.qx*t[1]-p.qy*t[0]+p.qz*t[3],aw=p.qw*t[3]-p.qx*t[0]-p.qy*t[1]-p.qz*t[2];
   let ex=-aw*c.qx+ax*c.qw-ay*c.qz+az*c.qy,ey=-aw*c.qy+ax*c.qz+ay*c.qw-az*c.qx,ez=-aw*c.qz-ax*c.qy+ay*c.qx+az*c.qw,ew=aw*c.qw+ax*c.qx+ay*c.qy+az*c.qz;if(ew<0){ex=-ex;ey=-ey;ez=-ez}
   let k=j.k;const s=2*Math.min(1,Math.hypot(ex,ey,ez)),an=s<1.9?Math.asin(Math.min(1,s/2))*2:2.5;if(an>j.lim)k=Math.max(k,.5*(an-j.lim)/an);k*=2;const w=k/(p.ii+c.ii);spin(c,ex*w*c.ii,ey*w*c.ii,ez*w*c.ii);spin(p,-ex*w*p.ii,-ey*w*p.ii,-ez*w*p.ii);
   rot(p,j.la[0],j.la[1],j.la[2]);const x1=X,y1=Y,z1=Z;rot(c,j.lb[0],j.lb[1],j.lb[2]);const x2=X,y2=Y,z2=Z;let dx=c.px+x2-p.px-x1,dy=c.py+y2-p.py-y1,dz=c.pz+z2-p.pz-z1;
   if(j.gap>0){const l=Math.hypot(dx,dy,dz);if(l<=j.gap){j.now=l;continue}const s=(l-j.gap)/l;dx*=s;dy*=s;dz*=s;j.now=l}
   corr(p,x1,y1,z1,c,x2,y2,z2,dx,dy,dz,.95)}
  for(const b of a.b){if(b.inside&&b.ej&&!b.ej.off)continue;
   if(!a.nog){if(b.ball){const d=b.ball-b.py;if(d>0){b.py+=d;b.touch=1}}
    else{const P=b.cp;if(b.py<b.br+.05)for(let i=0;i<P.length;i+=3){rot(b,P[i],P[i+1],P[i+2]);const y=b.py+Y;if(y<0){const rx=X,ry=Y,rz=Z;corr(b,rx,ry,rz,null,0,0,0,0,-y,0,.8);b.touch=1}}}}
   if(!a.nocol)collide(b)}}
 for(let i=0;i<asms.length;i++)for(let k=i+1;k<asms.length;k++){const A=asms[i],B=asms[k];if(A.sleep&&B.sleep||A.nocol&&B.root.ant||B.nocol&&A.root.ant)continue;const dx=A.root.px-B.root.px,dz=A.root.pz-B.root.pz;if(dx*dx+dz*dz>20)continue;const bigOnly=A.live&&B.live;
  for(const a of A.b){if(!a.sph||(bigOnly&&!a.big)||(a.inside&&a.ej&&!a.ej.off))continue;for(const b of B.b){if(!b.sph||(bigOnly&&!b.big)||(b.inside&&b.ej&&!b.ej.off))continue;const qx=a.px-b.px,qy=a.py-b.py,qz=a.pz-b.pz,rr=a.br+b.br;if(qx*qx+qy*qy+qz*qz>rr*rr)continue;
   for(const s of a.sph)for(const t of b.sph){rot(a,s[0],s[1],s[2]);const ax=X,ay=Y,az=Z;rot(b,t[0],t[1],t[2]);const bx=X,by=Y,bz=Z;
   const x=a.px+ax-b.px-bx,y=a.py+ay-b.py-by,z=a.pz+az-b.pz-bz,r=s[3]+t[3],d=Math.hypot(x,y,z);if(d<r&&d>1e-4){const m=Math.min(r-d,.025)/d;const rv=Math.hypot(a.vx-b.vx,a.vy-b.vy,a.vz-b.vz);corr(a,ax,ay,az,b,bx,by,bz,x*m,y*m,z*m,.5);
    if(rv>.6){wake(A);wake(B)}if(rv>5.5&&!(A.live&&B.live)&&(a.toy||b.toy||thrown(A)||thrown(B)))impact(a,b,rv)}}}}}
 const ih=1/h;for(const a of asms){if(a.sleep)continue;const live=a.live;let mxv=0;
  for(const b of a.b){const ovx=b.vx,ovy=b.vy,ovz=b.vz;b.vx=(b.px-b.ox)*ih;b.vy=(b.py-b.oy)*ih;b.vz=(b.pz-b.oz)*ih;
   let w=b.qw*b.rw+b.qx*b.rx+b.qy*b.ry+b.qz*b.rz,s=w<0?-2*ih:2*ih;b.wx=s*(-b.qw*b.rx+b.qx*b.rw-b.qy*b.rz+b.qz*b.ry);b.wy=s*(-b.qw*b.ry+b.qx*b.rz+b.qy*b.rw-b.qz*b.rx);b.wz=s*(-b.qw*b.rz-b.qx*b.ry+b.qy*b.rx+b.qz*b.rw);
   if(b.ball){if(b.touch){if(ovy<-1){b.vy=-ovy*b.bounce;if(ovy<-3)sfx('boing',{at:C3(b),gain:clamp(-ovy*.06,.1,.5),key:'ball',gap:.1})}b.vx*=.9985;b.vz*=.9985;const R=b.ball;b.wx+=(b.vz/R-b.wx)*.2;b.wz+=(-b.vx/R-b.wz)*.2;b.wy*=.98}if(b.wall){b.wall=0;b.vx*=-.5;b.vz*=-.5}}
   else{if(b.touch){const f=live?.985:.88;if(ovy<-3.2&&!live)groundHit(b,-ovy);b.vx*=f;b.vz*=f;b.wx*=f*.97;b.wy*=f*.97;b.wz*=f*.97;if(b.vy>2.5&&!live)b.vy=2.5}
    if(b.wall){b.wall=0;const v=Math.hypot(ovx,ovz);if(b.ant&&v>6.5&&!live&&(b.big||a.root!==b.ant.b[ROOT]))wallHit(b,v);else if(b.toy&&v>3)sfx(b.squeak?'squeak':'thud',{at:C3(b),gain:clamp(v*.08,.1,.6),key:'toyw',gap:.12})}}
   const v2=b.vx*b.vx+b.vy*b.vy+b.vz*b.vz,w2=b.wx*b.wx+b.wy*b.wy+b.wz*b.wz;if(v2>484){const k=22/Math.sqrt(v2);b.vx*=k;b.vy*=k;b.vz*=k}if(b.vy>9.5)b.vy=9.5;if(w2>784){const k=28/Math.sqrt(w2);b.wx*=k;b.wy*=k;b.wz*=k}b.wx*=.998;b.wy*=.998;b.wz*=.998;b.vx*=.9995;b.vz*=.9995;mxv=Math.max(mxv,v2+w2*.04)}
  for(const j of a.j){const p=j.p,c=j.c,k=j.kd/(p.ii+c.ii),x=p.wx-c.wx,y=p.wy-c.wy,z=p.wz-c.wz;c.wx+=x*k*c.ii;c.wy+=y*k*c.ii;c.wz+=z*k*c.ii;p.wx-=x*k*p.ii;p.wy-=y*k*p.ii;p.wz-=z*k*p.ii}
  a.mv=mxv}}

// ---------------------------------------------------------------- how a living bug behaves
const pickTarget=()=>{const R_=world.W-1.9;for(let k=0;k<24;k++){const t=[rnd(-R_,R_),rnd(-R_,R_)];if(world.cyl.some(c=>Math.hypot(t[0]-c[0],t[1]-c[1])<c[2]+1.3))continue;if(world.box.some(c=>Math.hypot(t[0]-c[0],t[1]-c[1])<Math.max(c[2],c[3])+1.2))continue;return t}return[0,0]};
const nearestHole=p=>{let b=null,bd=1e9;for(const h of world.holes){const d=Math.hypot(h[0]-p[0],h[1]-p[2]);if(d<bd){bd=d;b=h}}return b};
const att=(a,i)=>i!==undefined&&a.b[i]&&a.j[i]&&!a.j[i].off&&a.b[i].as===a.b[ROOT].as;
const enemy=(a,o)=>o!==a&&(a.colony!=null&&o.colony!=null?a.colony!==o.colony:a.T.sp!==o.T.sp);
function alarm(p,str=1,src){for(const o of ants){if(!o.alive||o===src)continue;if(src&&src.colony!=null&&o.colony!=null&&src.colony!==o.colony)continue;const T=o.b[ROOT],d=Math.hypot(T.px-p[0],T.pz-p[2]),k=str*(1-d/7.5);if(k<=0)continue;
 if(o.T.bite){o.aggro=Math.min(1,o.aggro+k);o.aggroP=p.slice()}else{o.fear=Math.min(1,o.fear+k);o.fearP=p.slice();if(o.idle>0)o.idle=0}}}
function hurt(a,p,amt){if(!a.alive)return;a.pain=Math.min(1,a.pain+amt);a.fear=1;a.fearP=p.slice();const T=a.b[ROOT],d=norm([T.px-p[0],0,T.pz-p[2]]);T.vx+=d[0]*2.2*amt;T.vz+=d[2]*2.2*amt;T.vy+=1.6*amt;
 if(a.chirpT<.2){a.chirpT=rnd(.5,1.1);sfx(a.T.sp=='mosq'?'whine':'chirp',{at:C3(T),gain:.5+.5*amt})}alarm(p,.9*amt,a)}
function findCarry(P){let best=null,bd=7;for(const s of asms){const r=s.root;if(!r.ant||s.claimed||s.hands||s.pinH||s.nog||r.crushed)continue;if(r===r.ant.b[ROOT])continue;if(mass(s)>3.6)continue;if(Math.abs(r.px)>world.W-.8||Math.abs(r.pz)>world.W-.8)continue;const d=Math.hypot(r.px-P[0],r.pz-P[2]);if(d<bd){bd=d;best=s}}return best}
function dropJob(a){const J=a.job;if(!J)return;if(J.hold)unhold(J.hold);if(J.as){J.as.claimed=0;J.as.nog=0;J.as.nocol=0}a.job=null}
function nearestPrey(a,P,r){let best=null,bd=r;for(const o of ants){if(!o.alive||o===a||!enemy(a,o)||o.T.sp=='mosq')continue;const T=o.b[ROOT];const d=Math.hypot(T.px-P[0],T.pz-P[2]);if(d<bd){bd=d;best=o}}return best}
function updateAnt(a,dt){const T=a.b[ROOT],as=T.as,qT=Q(T),P=C3(T),sc=a.sc,upv=qrot(qT,[0,1,0]),R=a.R;
 let n=0,L=0,Rr=0,F=0,B=0;for(const l of a.legs){l.ok=!l.ju.off&&!l.jl.off&&l.ju.c.as===as;if(l.ok){n++;l.L.side>0?L++:Rr++;if(l.L.fr>0)F++;if(l.L.fr<0)B++}}a.nl=n;
 a.headOn=att(a,R.hd);const eyes=a.headOn?R.eyes.filter(i=>att(a,i)).length:0,feel=a.headOn?R.ant.filter(c=>c.length&&att(a,c[0])).length:0,jaws=a.headOn&&R.mand.some(i=>att(a,i)),wings=R.wings.filter(i=>att(a,i)).length;
 const hands=as.hands,pinned=as.pinH;a.strain=hands>0||!!pinned;
 a.stun=Math.max(0,a.stun-dt);a.pain=Math.max(0,a.pain-dt*.45);a.fear=Math.max(0,a.fear-dt*(world.mode=='swarm'?.5:.13));a.aggro=Math.max(0,a.aggro-dt*.14);a.chirpT-=dt;a.eat=0;
 if(a.alive){a.hp-=a.bleed*dt;a.bleed=Math.max(0,a.bleed-a.bleed*.03*dt);
  if(a.dying>0){a.dying-=dt;a.fear=1;if(a.dying<=0)kill(a,a.dyingCause||'wounds')}
  if(a.alive&&!a.headOn){a.headlessT+=dt;if(a.headlessT>a.headlessLife)kill(a,'headless')}
  if(a.alive&&a.hp<=0)kill(a,'bleed')}
 if(a.nocolT>0){a.nocolT-=dt;if(a.nocolT<=0&&!a.job)as.nocol=0}
 if(as.nog&&T.py<-1.8*sc)for(const b of as.b){b.py+=.05;b.vy=Math.max(b.vy,0)}
 if(as.nog&&(T.py>a.ty*.7||!a.alive||as.hands)){as.nog=0;if(a.nocolT<=0)as.nocol=0}
 let dyaw=0,want=0;a.mood=0;const flying=a.fly&&wings>=2&&a.alive&&!(world.mode=='geo'&&a.unit&&a.unit.land);
 if(a.alive){as.sleep=false;as.still=0;
  if(flying){a.landT-=dt;if(a.land){if(a.landT<0){a.land=0;a.landT=rnd(6,14);sfx('whine',{at:P,gain:.4})}}else if(a.landT<0&&world.mode!='swarm'){a.land=1;a.landT=rnd(2,5)}}else if(a.fly)a.land=1;
  const air=flying&&!a.land,low=air?true:T.py<1.05*sc*Math.max(1,a.sp.rootY/.69),flipped=!air&&upv[1]<.15&&T.py<.95*sc*Math.max(1,a.sp.rootY/.69),weak=a.hp<a.hp0*.14;
  const limp=hands>0||a.stun>0||flipped||(!low&&a.drive<.2)||(weak&&n>0);
  a.drive=as.nog?1:limp?Math.max(0,a.drive-dt*9):Math.min(1,a.drive+dt*(low?2.6:0));
  if(flipped&&!hands&&!pinned){if(!a.wasFlipped){a.wasFlipped=1;hooks.flip(a)}a.flipT+=dt;if(a.flipT>a.flipNeed&&n>=2&&!weak){const fw=qrot(qT,[1,0,0]),s=qrot(qT,[0,0,1])[1]>0?-1:1;T.wx+=fw[0]*11*s;T.wy+=fw[1]*11*s;T.wz+=fw[2]*11*s;T.vy+=2.4;a.flipT=0;a.flipNeed=rnd(.9,2.4);sfx('chirp',{at:P,gain:.4})}}else{a.flipT=0;if(!flipped)a.wasFlipped=0}
  const f=qrot(qT,[1,0,0]);if(limp||a.drive<.5)a.yaw=Math.atan2(-f[2],f[0]);
  const spdK=a.T.spd*a.sp.S.walk*(world.mode=='swarm'?1+world.wave*.035:1)*(a.pain>.3?1.25:1)*Math.pow(sc,.6)*(weak?.4:a.hp<a.hp0*.35?.7:1)*(air?1.7:1);
  let tx=null,tz=null;const mp=a.headOn?toW(a.b[R.hd],[a.b[R.hd].part.far[0]*.95,-.05,0]):P;
  // biters go for your hand
  if(a.T.bite&&jaws&&!limp){let near=null;for(const h of holds)if(h.kind=='hand'){const d=len(sub(h.s,mp));if(h.b.as!==as&&d<4.8){a.aggro=1;a.aggroP=h.s.slice()}if(d<.75*sc)near=h}
   if(near){a.biteT+=dt;if(a.biteT>.32){a.biteT=0;hooks.bite(near,a)}}else a.biteT=Math.max(0,a.biteT-dt)}
  else if(a.T.bite&&hands&&jaws){const own=holds.find(h=>h.kind=='hand'&&h.b.as===as);if(own&&(HEADSET.has(own.b.part.kind)||len(sub(own.s,mp))<1.2*sc)){a.biteT+=dt;if(a.biteT>.85){a.biteT=0;hooks.bite(own,a)}}}
  if(!a.job&&world.mode=='play'&&a.type=='worker'&&a.headOn&&n>=5&&a.fear<.1&&!hands&&!pinned&&a.hp>a.hp0*.6&&world.holes.length){a.jobT-=dt;if(a.jobT<0){a.jobT=rnd(4,9);const s=findCarry(P);if(s&&Math.random()<.65){a.job={as:s,phase:'go'};s.claimed=1}}}
  if(a.job){const J=a.job;if(!asms.includes(J.as)||(J.as.hands&&J.phase!='sink')||(J.phase!='sink'&&(a.fear>.3||hands||pinned||!a.headOn||n<4)))dropJob(a)}
  const U=a.unit;
  if(pinned){a.fear=1;a.mood=1;const away=[P[0]-pinned.s[0],P[2]-pinned.s[2]],l=Math.hypot(...away)||1;if(pinned.b===T){dyaw=Math.sin(time*3.1+a.id)*2.6;want=1}else{tx=P[0]+away[0]/l*3;tz=P[2]+away[1]/l*3;want=2.4*(.55+.45*Math.sin(time*7+a.id))}}
  else if(!a.headOn){dyaw=(Math.sin(time*2.3+a.id)+Math.sin(time*5.1+a.id*2))*1.7;want=1.5;a.mood=1;if(a.headlessT>5&&n>=3)hooks.task('headless')}
  else if(a.job){const J=a.job;a.mood=4;
   if(J.phase=='go'){const b=J.as.root;tx=b.px;tz=b.pz;want=1.1;if(len(sub(mp,C3(b)))<b.br*.6+.5*sc){J.hold=hold(b,b.com.slice(),'carry',{k:.3,mx:.04});J.phase='carry';J.dest=nearestHole(P)}}
   else if(J.phase=='carry'){J.hold.t=mad(mp,[0,1,0],.2*sc);tx=J.dest[0];tz=J.dest[1];want=.95;if(Math.hypot(P[0]-tx,P[2]-tz)<1.05*sc+.3){J.phase='sink';J.t=0;J.as.nog=1;J.as.nocol=1}}
   else{J.t+=dt;J.hold.t=[J.dest[0],.25-J.t*1.8,J.dest[1]];want=0;if(J.t>.85){const s=J.as;dropJob(a);removeBodies(b=>b.as===s);hooks.task('carry');a.idle=rnd(1,3);a.tgt=pickTarget()}}}
  else if(a.fear>.25&&!a.T.bite){a.mood=1;const d=norm([P[0]-a.fearP[0],0,P[2]-a.fearP[2]]);tx=P[0]+d[0]*4+Math.sin(time*3+a.id)*1.4;tz=P[2]+d[2]*4+Math.cos(time*2.6+a.id)*1.4;want=2.7}
  else if(a.aggro>.2&&a.T.bite){a.mood=2;tx=a.aggroP[0];tz=a.aggroP[2];want=2.5;if(Math.hypot(tx-P[0],tz-P[2])<1.1*sc){dyaw=Math.sin(time*4+a.id)*2;want=.5;tx=null}}
  else if(U&&U.goalNow){tx=U.goalNow[0];tz=U.goalNow[1];want=U.run?2.2:1.2;if(U.fight&&U.fight.rag){const o=U.fight.rag.b[ROOT];tx=o.px;tz=o.pz;a.mood=2;want=2.3}if(Math.hypot(tx-P[0],tz-P[2])<.8){want=.05;a.mood=U.state=='gather'?3:a.mood}}
  else if(world.mode=='swarm'&&world.sugar&&world.sugar.hp>0){const s=world.sugar,d=Math.hypot(s.x-P[0],s.z-P[2]);if(d<s.r+1.15*sc){a.mood=3;a.eat=1;a.land=1;tx=s.x;tz=s.z;want=.05;s.hp-=dt*(a.type=='queen'?2.6:a.type=='soldier'||a.type=='beetle'?1.3:1)*.9}else{tx=s.x;tz=s.z;want=1.35}}
  else if(a.T.sp=='mosq'&&air){const pr=a.prey&&a.prey.alive?a.prey:(a.prey=nearestPrey(a,P,9));if(pr&&a.fed<4){const t=pr.b[ROOT];tx=t.px;tz=t.pz;want=1.2;a.mood=5;if(Math.hypot(tx-P[0],tz-P[2])<1.2*sc){a.land=0;a.ty=t.py+.9*sc;want=.1;feed(a,pr,dt)}}else{if(a.fed>=4&&Math.random()<dt*.05)a.fed=0;a.idle-=dt;if(a.idle<0||Math.hypot(a.tgt[0]-P[0],a.tgt[1]-P[2])<1){a.idle=rnd(1,4);a.tgt=pickTarget()}tx=a.tgt[0];tz=a.tgt[1];want=1}}
  else{const dx=a.tgt[0]-P[0],dz=a.tgt[1]-P[2],d=Math.hypot(dx,dz);a.idle-=dt;
   if(a.idle<0&&(d<.8||a.idle<-7)){a.idle=rnd(.3,2.6)*(Math.random()<.6?1:.1);a.tgt=pickTarget();const tr=world.trap;if(tr&&tr.state==0&&Math.random()<.3)a.tgt=[tr.x+Math.cos(tr.ang)*.55,tr.z-Math.sin(tr.ang)*.55];
    if(Math.random()<.25){const c=ants.find(o=>!o.alive&&o!==a&&Math.hypot(o.b[ROOT].px-P[0],o.b[ROOT].pz-P[2])<6);if(c)a.tgt=[c.b[ROOT].px+rnd(-1,1),c.b[ROOT].pz+rnd(-1,1)]}}
   if(a.idle<=0&&d>.6){tx=a.tgt[0];tz=a.tgt[1];want=1.15}}
  if(tx!==null){const ty_=Math.atan2(-(tz-P[2]),tx-P[0]);dyaw+=((ty_-a.yaw+Math.PI)%TAU+TAU)%TAU-Math.PI;want*=Math.max(.15,1-Math.abs(dyaw)/1.6)}
  if(a.mood!=3){if(!feel){dyaw+=Math.sin(time*.9+a.id)*1.8;want*=.7}else if(feel<2)dyaw+=Math.sin(time*.6+a.id)*.5;if(!eyes&&a.headOn)dyaw+=Math.sin(time*.7+a.id*3)*.9}
  if(!air)dyaw+=(L-Rr)*.22;
  if(!air)for(const c of world.cyl.concat(world.sugar&&a.mood!=3?[[world.sugar.x,world.sugar.z,world.sugar.r]]:[])){const dx=c[0]-P[0],dz=c[1]-P[2],d=Math.hypot(dx,dz),rr=c[2]+1.6*sc;if(d<rr&&want>.1){const ah=Math.cos(a.yaw)*dx-Math.sin(a.yaw)*dz;if(ah>0){const sd=Math.sin(a.yaw)*dx+Math.cos(a.yaw)*dz;dyaw+=(sd>0?1:-1)*2.6*(1-d/rr)}}}
  if(world.mode!='geo'||!a.unit)for(const o of ants)if(o!==a&&a.mood!=3){const x=P[0]-o.b[ROOT].px,z=P[2]-o.b[ROOT].pz,q=Math.hypot(x,z);if(q<2*sc&&want>.1)dyaw+=Math.sign(Math.cos(a.yaw)*z+Math.sin(a.yaw)*x)*-1.2*(1-q/(2*sc))}
  const nleg=air?6:n;want*=[0,.05,.14,.3,.55,.82,1,1][Math.min(7,nleg)]*spdK;a.speed+=(want-a.speed)*Math.min(1,dt*(air?2.5:5));const yr=clamp(dyaw*3,-2.8,2.8)*Math.min(1,.25+nleg/6)*(nleg?1:0);a.yaw+=yr*dt;
  a.vx=Math.cos(a.yaw)*a.speed;a.vz=-Math.sin(a.yaw)*a.speed;
  const moving=a.speed>.12||Math.abs(yr)>.15||pinned;if(moving)a.phase+=dt*(1.1+a.speed*1.05/sc)*(a.pain>.3||pinned?1.6:1);
  const sup=smooth(.4,3.4,n),ry=a.sp.rootY;
  if(air){if(a.mood!=5)a.ty=(a.flyH+Math.sin(time*1.3+a.id)*.25)*sc;a.tq=qmul(qaxis([0,1,0],a.yaw),qmul(qaxis([1,0,0],Math.sin(time*2.1+a.id)*.06),qaxis([0,0,1],-a.speed*.08)))}
  else{a.ty=(mix(Math.min(.27,ry*.4),ry,sup)+(moving?Math.sin(a.phase*TAU*2)*.012:Math.sin(time*2+a.id)*.006)-(a.mood==1?.05:0)+(a.mood==2?.06:0))*sc;
   const rock=n<2?Math.sin(time*5.5+a.id)*.3*Math.min(1,a.fear+.3):0,roll=clamp((Rr-L)*.085,-.3,.3)*(n?1:0)+rock,pit=clamp((F-B)*.07,-.2,.2)+(a.mood==2?-.12:0)+(a.mood==3?.1:0);
   a.tq=qmul(qaxis([0,1,0],a.yaw+(pinned&&pinned.b===T?Math.sin(time*9)*.3:0)),qmul(qaxis([1,0,0],roll),qaxis([0,0,1],pit)))}
  a.air=air;
  if((a.pain>.5||(a.mood==1&&a.fear>.85))&&a.chirpT<0){a.chirpT=rnd(.8,1.8);sfx(a.T.sp=='mosq'?'whine':'chirp',{at:P,gain:.35})}
  if(hands&&Math.random()<dt*2)alarm(P,.5,a);
 }else{a.drive=Math.max(0,a.drive-dt*3);a.deadT+=dt;a.air=0;a.curl=Math.min(1,a.curl+dt*(as.twitch>0?.05:.14))}
 // legs
 const sp=Math.hypot(a.vx,a.vz),tw=as.tw0?Math.max(0,as.twitch/as.tw0):0,hang=a.air||!a.alive||a.drive<.45;
 for(const l of a.legs){const L_=l.L;if(l.ju.off&&l.jl.off)continue;
  if(l.jf&&!l.jf.off){l.jf.tq=a.alive&&!hang?qnorm(qmul(qconj(Q(l.jf.p)),qaxis([0,1,0],a.yaw))):[0,0,0,1];l.jf.k=a.alive?.12:.01;l.jf.kd=.1}
  if(!a.alive){const c=a.curl,r=L_.rest,loc=[r[0]*mix(1,.62,c),mix(-a.sp.rootY*.72,-a.sp.rootY*.5,c),r[2]*mix(1,.5,c)];if(tw>0){l.nx+=dt;const s=Math.sin(l.nx*22+L_.side)*Math.max(0,Math.sin(l.nx*2.3+l.ny))*.32*tw;loc[1]+=s;loc[2]+=s*L_.side;loc[0]+=Math.sin(l.nx*15+l.ny)*.14*tw}
   if(!l.ju.off)solveLeg(l,[0,0,0,1],L_.a,loc,.0004+.0022*c+.014*tw,.03,1,false);continue}
  if(l.ju.off){l.jl.k=.02;l.jl.kd=.05;continue}
  if(hang){const wk=a.hp<a.hp0*.14;l.nx+=dt*(a.strain?10:wk?1.5:a.air?2.5:6);const w=wk||a.air?.15:.34,r=L_.rest,loc=[r[0]*.85+Math.sin(l.nx+l.ny)*w,-a.sp.rootY*.65+Math.cos(l.nx*1.1+l.ny*2)*w-(a.air?.2:0),r[2]*.8+Math.sin(l.nx*.9+l.ny*3)*w*.6];
   solveLeg(l,[0,0,0,1],L_.a,loc,.10,.14,1,false);l.foot=toW(l.jl.c,l.jl.c.part.far);l.down=false;l.sw=0;continue}
  const hip=toW(l.ju.p,sub(l.ju.c.part.pv,l.ju.p.part.pv)),yq=qaxis([0,1,0],a.yaw),des=add([P[0],0,P[2]],qrot(yq,[L_.rest[0]*sc,0,L_.rest[2]*sc]));des[1]=L_.ah*sc;
  const ph=((a.phase+L_.grp*.5)%1+1)%1,duty=.46,per=1/(1.1+a.speed*1.05/sc),mv=a.speed>.12||a.strain;let foot;const far=Math.hypot(des[0]-l.foot[0],des[2]-l.foot[2]);
  if((mv&&ph<duty)||l.force>0||(!mv&&far>.22*sc)){if(!l.sw){l.sw=1e-4;l.lift=l.foot.slice()}if(l.force>0)l.force-=dt;l.sw=mv&&ph<duty?Math.max(l.sw,ph/duty):l.sw+dt*5;const s=Math.min(1,l.sw),e=s*s*(3-2*s);
   const to=[des[0]+a.vx*per*.28,des[1],des[2]+a.vz*per*.28];foot=lerp3(l.lift,to,e);foot[1]=mix(l.lift[1],des[1],e)+Math.sin(s*Math.PI)*(.16+.07*sp)*sc;if(a.strain){foot[0]+=Math.sin(time*31+l.ny)*.08;foot[1]+=.06*Math.abs(Math.sin(time*27+l.nx))}l.foot=foot;l.down=false;if(s>=1&&!(mv&&ph<duty)){l.sw=0;plant(a,l)}}
  else{if(!l.down)plant(a,l);l.sw=0;foot=l.foot;if(far>.95*sc)l.force=.2}
  solveLeg(l,qT,hip,foot,.34,.3,sc)}
 // head, feelers, jaws, wings, waist
 const jt=(i,q,k,kd)=>{if(i===undefined)return;const j=a.j[i];if(!j||j.off)return;j.tq=qnorm(q);if(a.alive){j.k=j.tear>0&&j.pull>0?.03:k;j.kd=kd}else{j.k=j.part.kind=='eye'?.3:j.type=='seam'?.5:.012+.03*tw;j.kd=.06}};
 const t=time+a.id*3.7,e=a.alive&&a.headOn?1:0,pn=a.fear>.3||a.pain>.2?1:0,nzz=(f,o)=>Math.sin(t*f+o)*.6+Math.sin(t*f*1.73+o*2.1)*.4,held=hands>0,eat=a.mood==3,agg=a.alive&&a.mood==2;
 jt(R.hd,qmul(qaxis([0,1,0],nzz(.9+pn*5,1)*.22*(a.alive?1:0)),qaxis([0,0,1],nzz(.7+pn*6,2)*.12+(eat?-.35+Math.sin(t*6)*.06:agg?.2:a.mood==5?-.4:0)-(a.alive?0:.3))),.2,.25);
 const back=a.pain*.7;R.ant.forEach((ch,si)=>{const s=si?-1:1;ch.forEach((i,k)=>jt(i,k==0?qmul(qaxis([0,1,0],e*s*(nzz(2.3+pn*6,s)*.3+back)),qaxis([0,0,1],e*(nzz(2.9+pn*6,s*2)*.26+(agg?.3:0))-(a.alive?0:.8)+(!a.alive&&tw>0?Math.sin(t*9+s)*.4*tw:0))):qmul(qaxis([0,1,0],e*s*nzz(3.1+pn*7+k,s*3+k)*.22),qaxis([0,0,1],e*nzz(3.7+pn*7,s*4+k)*.25-(a.alive?0:.3))),.1,.12))});
 let bite=e*(pn||held?.5+.5*Math.sin(t*16):Math.max(0,nzz(1.1,5))*.5);if(eat)bite=e*(.5+.5*Math.sin(t*9));if(agg)bite=e*(.6+.4*Math.sin(t*11));if(!a.alive&&tw>0)bite=Math.max(0,Math.sin(t*7))*.6*tw;if(a.mood==4&&a.job&&a.job.phase!='go')bite=.15;
 R.mand.forEach((i,k)=>jt(i,qaxis([0,1,0],(k?.3:-.3)*bite),.2,.2));R.palp.forEach((i,k)=>jt(i,qaxis([0,0,1],e*(-.3+.3*Math.sin(t*(eat?12:4)+k))),.1,.1));
 R.prob.forEach((i,k)=>jt(i,qaxis([0,0,1],(a.mood==5?-.35:-.05)*e+Math.sin(t*3+k)*.03*e),.25,.2));R.eyes.forEach(i=>jt(i,[0,0,0,1],.5,.4));
 const fl=a.air?Math.sin(time*58+a.id):0;R.wings.forEach((i,k)=>{const s=k?-1:1;let q=[0,0,0,1];if(a.air)q=qaxis([1,0,0],-s*(.2+.75*fl));else if(a.T.sp=='beetle'&&a.alive&&a.fear>.5)q=qmul(qaxis([1,0,0],-s*(.5+.3*Math.sin(time*40))),qaxis([0,1,0],s*.6));jt(i,q,a.air?.6:.2,.2)});
 R.halt.forEach((i,k)=>jt(i,qaxis([1,0,0],(k?1:-1)*Math.sin(time*58+1)*.6*(a.air?1:0)),.3,.2));
 R.ely.forEach((i,k)=>{const s=k?-1:1,op=a.alive&&(a.fear>.5||a.air)?1:0;jt(i,qmul(qaxis([1,0,0],-s*.7*op),qaxis([0,0,1],-.35*op)),.3,.25)});
 const curl=held?.85+.15*Math.sin(t*9):a.alive?(pn?-.1:0)+(a.dying>0?.25*Math.sin(t*5):0):.16+.2*Math.sin(t*4)*tw;
 if(R.pet!==undefined){jt(R.pet,qmul(qaxis([0,1,0],nzz(1.3+pn*4,7)*.07),qaxis([0,0,1],held?.35:0)),.22,.25);jt(R.abd[0],qmul(qaxis([0,1,0],nzz(1.1+pn*4,8)*.12),qaxis([0,0,1],nzz(1.7+pn*5,9)*.08+curl)),.2,.25)}
 else jt(R.abd[0],qmul(qaxis([0,1,0],nzz(1.1+pn*4,8)*.1),qaxis([0,0,1],nzz(1.7+pn*5,9)*.06+curl*.6)),.25,.25);
 for(let k=1;k<R.abd.length;k++)jt(R.abd[k],qaxis([0,0,1],(held?.2:0)+Math.sin(t*2+k)*.03),.55,.3);
 // a living heart keeps beating, even out of the body for a little while
 const hb=a.b[a.sp.IX.hrt];if(hb){const out=!a.alive||hb.as!==a.b[ROOT].as;hb.beatT=out?(hb.beatT||0)+dt:0;const live=Math.max(0,1-hb.beatT/9);const bt=(time*(a.pain>.3?2.6:1.5)+a.id)%1;hb.beat=live*(.12*Math.exp(-bt*9)+.07*Math.exp(-Math.max(0,bt-.2)*10)*(bt>.2?1:0))}}
function feed(a,pr,dt){a.fed+=dt;const tip=a.R.prob.length?toW(a.b[a.R.prob[a.R.prob.length-1]],a.b[a.R.prob[a.R.prob.length-1]].part.far):C3(a.b[ROOT]);if(pr.alive){pr.hp-=dt*5;pr.pain=Math.max(pr.pain,.2);if(Math.random()<dt*3)hurt(pr,tip,.15)}
 if(Math.random()<dt*10)drop(tip,[rnd(-.3,.3),-.2,rnd(-.3,.3)],.018*a.sc);if(Math.random()<dt*.8)sfx('drip',{at:tip,gain:.3,rate:1.6,key:'feed',gap:.2})}
function plant(a,l){l.down=true;const f=l.foot;if(f[1]>.4||Math.abs(f[0])>world.W||Math.abs(f[2])>world.W)return;if(world.dents)stamp(2,f[0],f[2],.075*a.sc,.30);
 for(const q of puddles)if((f[0]-q[0])**2+(f[2]-q[1])**2<q[2]*q[2]){l.blood=1;return}if(l.blood>.06){stamp(3,f[0],f[2],.075*a.sc,.6*l.blood,-a.yaw+Math.PI/2);l.blood*=.8}
 if(a.sc>1.2||Math.random()<.35)sfx('tick',{at:f,gain:.25*a.sc,key:'tick',gap:.03,max:3})}
function solveLeg(l,qT,hip,foot,k,kd,sc=1,wf=true){const L=l.L,L1=L.L1*sc,L2=L.L2*sc;let d=sub(foot,hip),D=len(d);const mx=(L1+L2)*.985,mn=Math.abs(L1-L2)*1.08+.02*sc;const dn=norm(d);D=clamp(D,mn,mx);const ca=(L1*L1-L2*L2+D*D)/(2*D),ch=Math.sqrt(Math.max(1e-5,L1*L1-ca*ca));
 const up=qrot(qT,[0,1,0]);let p=norm(mad(up,dn,-dot(up,dn)));if(!isFinite(p[0]))p=[0,1,0];const u1=norm(add(mul(dn,ca),mul(p,ch))),kn=mul(u1,L1),l1=norm(sub(mul(dn,D),kn)),n1=norm(cross(u1,l1));
 const qU=qmul(qbasis(u1,n1),L.iu),qL=qmul(qbasis(l1,n1),L.il);
 if(!l.ju.off){l.ju.tq=qnorm(wf?qmul(qconj(Q(l.ju.p)),qU):qU);l.ju.k=l.ju.pull>0?.04:k;l.ju.kd=kd}if(!l.jl.off){l.jl.tq=qnorm(qmul(qconj(qU),qL));l.jl.k=l.jl.pull>0?.04:k;l.jl.kd=kd}}
function kill(a,cause){if(!a.alive)return;a.alive=false;a.dying=0;a.cause=cause;a.deadT=0;a.diedAt=time;const as=a.b[ROOT].as;as.twitch=as.tw0=rnd(6,11);dropJob(a);hooks.kill(a,cause)}
function updateLoose(dt){for(const a of asms){const ant=a.root.ant;if(!ant)continue;a.twitch=Math.max(0,a.twitch-dt);if(a.root===ant.b[ROOT])continue;
 const tw=a.tw0?Math.pow(a.twitch/a.tw0,1.3):0,burst=Math.sin(time*1.7+a.seed*9)>.35?1:.25;if(a.twitch>0&&!a.sleep&&Math.random()<dt*2.5*tw&&a.root.part.kind=='legU'){const r=a.root;r.wx+=rnd(-6,6)*tw;r.wz+=rnd(-6,6)*tw;r.vy+=rnd(.5,1.6)*tw}
 if(a.twitch>0)wake(a);
 for(const j of a.j){const k=j.part.kind;if(j.type=='seam'||j.type=='embed'||j.type=='fused'){j.k=j.type=='fused'?.05:.5;continue}j.k=k=='eye'?.3:.008;j.kd=.05;
  if(a.twitch>0&&k!='eye'){let q;if(k=='mand')q=qaxis([0,1,0],-(j.part.id.endsWith('L')?1:-1)*.32*(.5+.5*Math.sin(time*13+a.seed))*tw*burst);
   else if(k=='ant'||k=='palp')q=qmul(qaxis([0,1,0],Math.sin(time*5+j.part.i+a.seed)*.35*tw),qaxis([0,0,1],Math.sin(time*3.7+j.part.i)*.3*tw));
   else if(k=='wing')q=qaxis([1,0,0],Math.sin(time*40+a.seed)*.5*tw*burst);
   else q=qaxis([0,0,1],Math.sin(time*19+j.part.i*1.3+a.seed)*.55*tw*burst);j.tq=q;j.k=.035}
  else j.tq=[0,0,0,1]}}}

// ---------------------------------------------------------------- blood and guts
const stamp=(type,x,z,size,amt,ang=rnd(TAU),str=1)=>{const mn=MAPW/MAPS*2.2;if(size<mn&&type<2){amt*=Math.pow(size/mn,1.2);size=mn}if(stamps.length<380*8)stamps.push(x,z,size,ang,type,amt,rnd(),str);if(type<=1&&size>.24&&amt>.35){puddles.push([x,z,size*.75]);if(puddles.length>140)puddles.shift()}};
const D={n:0,h:0,x:new Float32Array(DMAX*3),v:new Float32Array(DMAX*3),s:new Float32Array(DMAX),u:new Float32Array(DMAX),l:new Float32Array(DMAX)};
function drop(p,v,s,life=3){const i=D.h;D.h=(D.h+1)%DMAX;D.x.set(p,i*3);D.v.set(v,i*3);D.s[i]=s;D.u[i]=rnd();D.l[i]=life}
function spray(p,n,count,speed,spread,size){count=Math.ceil(count*(MOBILE?1:1.7));for(let i=0;i<count;i++){const d=norm(add(n,mul(rdir(),spread*rnd(.2,1)))),s=speed*Math.pow(rnd(.12,1),.8);drop(add(p,mul(rdir(),size*2)),mul(d,s),size*(.14+.52*Math.pow(rnd(),2.6)))}}
function updateDrops(dt){const w=world.W;for(let i=0;i<DMAX;i++){if(D.l[i]<=0)continue;D.l[i]-=dt;const k=i*3;D.v[k+1]-=12*dt;const dr=1-.35*dt;D.v[k]*=dr;D.v[k+2]*=dr;D.x[k]+=D.v[k]*dt;D.x[k+1]+=D.v[k+1]*dt;D.x[k+2]+=D.v[k+2]*dt;
  if(Math.abs(D.x[k])>w+.1||Math.abs(D.x[k+2])>w+.1){if(world.map&&world.map.out==0&&D.x[k+1]<.01){D.l[i]=0;continue}if(D.x[k+1]<.5){D.v[k]*=-.2;D.v[k+2]*=-.2;D.x[k]=clamp(D.x[k],-w-.1,w+.1);D.x[k+2]=clamp(D.x[k+2],-w-.1,w+.1)}}
  if(D.x[k+1]<.01){D.l[i]=0;const vx=D.v[k],vz=D.v[k+2],h=Math.hypot(vx,vz),s=D.s[i];if(s>.005)stamp(Math.random()<.2&&s>.02?1:0,D.x[k],D.x[k+2],s*rnd(2.2,4)*(s>.025?1.3:1),rnd(.35,.8),Math.atan2(vz,vx),1+Math.min(1.8,h*.22));
   if(s>.026&&-D.v[k+1]>3)sfx('drip',{gain:.5*rnd(.4,1),rate:rnd(.8,1.5),at:[D.x[k],0,D.x[k+2]],max:3,key:'drip',gap:.05});
   if(s>.022&&Math.random()<.4)for(let q=0;q<3;q++)drop([D.x[k],.03,D.x[k+2]],[vx*.25+rnd(-1.2,1.2),rnd(.6,2),vz*.25+rnd(-1.2,1.2)],s*rnd(.2,.4),.8)}}}
function gib(p,v,size,color,flat=1){if(gibs.length>=CAP.gibs)gibs.shift();gibs.push({p:p.slice(),v:v.slice(),q:qaxis(rdir(),rnd(6)),w:mul(rdir(),rnd(4,16)),s:[size*rnd(.8,1.3),size*flat*rnd(.7,1.1),size*rnd(.7,1.2)],seed:rnd(),c:color,rest:0})}
function updateGibs(dt){const w=world.W;for(const g of gibs){if(g.rest>1)continue;g.v[1]-=13*dt;g.p=mad(g.p,g.v,dt);const a=len(g.w);if(a>.05)g.q=qnorm(qmul(qaxis(mul(g.w,1/a),a*dt),g.q));const r=Math.min(...g.s)*.7;
  for(const i of[0,2])if(Math.abs(g.p[i])>w-.1){g.p[i]=clamp(g.p[i],-w+.1,w-.1);g.v[i]*=-.3}
  if(g.p[1]<r){g.p[1]=r;if(g.v[1]<-1.6){stamp(Math.random()<.5?1:0,g.p[0],g.p[2],g.s[0]*rnd(2,3.4),.6);if(g.c[3]!=1)sfx('drip',{gain:.8,rate:rnd(.6,1),at:g.p,max:3,key:'drip',gap:.05})}else if(len(g.v)>.4)stamp(0,g.p[0],g.p[2],g.s[0]*1.1,.16);
   g.v=[g.v[0]*.55,g.v[1]<-1?-g.v[1]*.22:0,g.v[2]*.55];g.w=mul(g.w,.5);if(len(g.v)<.15)g.rest+=dt*4}}}
const RT=[{r:.017,n:5,c:()=>[.34,.035,.03],len:[.10,.22]},{r:.0095,n:6,c:()=>[.66,.55,.42],len:[.16,.32]},{r:.0085,n:8,c:()=>[.72,.60,.36],len:[.2,.4]},{r:.022,n:13,c:()=>[.74,.62,.42],len:[.7,1.0]},{r:.05,n:15,c:()=>[rnd(.40,.5),rnd(.20,.26),.17],len:[.7,1.5]}];
function mkRope(type,a,la,b,lb,L,sc=1){const R_=RT[type],n=R_.n,A=toW(a,la),B=b?toW(b,lb):add(A,mul(rdir(),L*.3)),x=new Float32Array(n*3),o=new Float32Array(n*3);for(let i=0;i<n;i++){const p=lerp3(A,B,i/(n-1));x.set(p,i*3);o.set(p,i*3)}
 while(ropes.length>=CAP.ropes){let i=ropes.findIndex(r=>!r.b);if(i<0)i=ropes.findIndex(r=>r.a.b.as.sleep&&r.b.b.as.sleep);if(i<0)break;ropes.splice(i,1)}
 const r={t:type,a:{b:a,l:la},b:b?{b,l:lb}:null,n,x,o,seg:L/(n-1),r:R_.r*sc,c:R_.c(),seed:rnd(),wet:1,age:0};ropes.push(r);return r}
function cutRope(r,keep){const i=ropes.indexOf(r);if(i<0)return;if(!r.b)return;const n=r.n;
 const half=(flip,frac)=>{const m=Math.max(3,Math.round(n*frac)),x=new Float32Array(m*3),o=new Float32Array(m*3);for(let k=0;k<m;k++){const s=flip?n-1-k:k;for(let c=0;c<3;c++){x[k*3+c]=r.x[s*3+c];o[k*3+c]=r.o[s*3+c]}}return{...r,a:flip?r.b:r.a,b:null,n:m,x,o,seed:rnd(),age:0,free:1}};
 const mid=[r.x[(n>>1)*3],r.x[(n>>1)*3+1],r.x[(n>>1)*3+2]];spray(mid,[0,.4,0],4,2,1,.016);
 if(keep==1)ropes[i]=half(false,1);else if(keep==2)ropes[i]=half(true,1);else{const f=rnd(.35,.65);ropes[i]=half(false,f);ropes.push(half(true,1-f))}}
function updateRopes(dt,pd){for(const r of ropes){const as=r.a.b.as;if(as&&as.sleep&&r.age>2.5&&!r.b)continue;r.age+=dt;const{x,o,n}=r,k=(dt/pd)*.985;
  for(let i=0;i<n;i++){const j=i*3;for(let c=0;c<3;c++){const p=x[j+c];x[j+c]=p+clamp((p-o[j+c])*k,-.25,.25)+(c==1?-9*dt*dt:0);o[j+c]=p}}
  const A=toW(r.a.b,r.a.l),B=r.b?toW(r.b.b,r.b.l):null;let seg=r.seg;if(B)seg=Math.max(seg,len(sub(A,B))/(n-1));
  for(let it=0;it<6;it++){x.set(A,0);if(B)x.set(B,(n-1)*3);for(let i=0;i<n-1;i++){const a=i*3,b=a+3,dx=x[b]-x[a],dy=x[b+1]-x[a+1],dz=x[b+2]-x[a+2],d=Math.hypot(dx,dy,dz)||1e-5,e=(d-seg)/d*.5;const wa=i==0?0:1,wb=B&&i==n-2?0:1,s=2/(wa+wb||1);x[a]+=dx*e*wa*s;x[a+1]+=dy*e*wa*s;x[a+2]+=dz*e*wa*s;x[b]-=dx*e*wb*s;x[b+1]-=dy*e*wb*s;x[b+2]-=dz*e*wb*s}
   for(let i=1;i<n;i++){const j=i*3;if(x[j+1]<r.r){x[j+1]=r.r;if(it==5){const sx=x[j]-o[j],sz=x[j+2]-o[j+2];if(r.age<9&&Math.hypot(sx,sz)>.01&&Math.random()<.3)stamp(0,x[j],x[j+2],r.r*rnd(1.5,3),.14);o[j]+=sx*.75;o[j+2]+=sz*.75;o[j+1]=x[j+1]}}}}
}}
function wound(b,c,n,r,rl,seg){const w={c,n,r,open:0,goal:.55,bl:0};if(b.wounds.length<NW)b.wounds.push(w);const up=qfromTo([0,1,0],n);
 lumps.push({b,w,c:mad(c,n,seg?-r*.62:-r*.40),q:up,s:seg?[rl,rl*1.05,rl]:[rl,r*.62,rl],seed:rnd()});
 if(seg&&/leg|foot|ant|prob/.test(b.part.kind))lumps.push({b,w,c:mad(c,n,r*.15),q:up,s:[rl*.34,rl*1.6,rl*.34],seed:rnd(),bone:1});
 const t=qrot(up,[1,0,0]),u=qrot(up,[0,0,1]);for(let i=0,k=seg?1:4;i<k;i++){const a=rnd(TAU),q=rnd(.2,.62)*Math.min(r,rl);lumps.push({b,w,c:mad(mad(mad(c,t,Math.cos(a)*q),u,Math.sin(a)*q),n,seg?-r*.3:-r*.1),q:qmul(up,qaxis(rdir(),rnd(.6))),s:[r*rnd(.16,.32),r*rnd(.16,.34),r*rnd(.16,.32)],seed:rnd()})}return w}
function emit(b,c,n,life,rate,pow,size,late=0){if(emits.length>34)emits.shift();emits.push({b,c,n,t:0,life,rate,pow,size,acc:0,late,pool:0})}
function updateEmits(dt){for(const e of emits){e.t+=dt;const main=e.t<e.life,f=main?1-e.t/e.life:0,beat=.45+.55*Math.pow(.5+.5*Math.sin(e.t*15),2);e.acc+=(main?e.rate*(.25+.75*f)*beat:e.t<e.life+e.late?5:0)*dt*(MOBILE?1:1.6);const p=toW(e.b,e.c),n=dirW(e.b,e.n);
  while(e.acc>1){e.acc--;const v=main?mul(norm(add(n,mul(rdir(),.28))),e.pow*(.35+.65*f)*beat*rnd(.5,1.1)):mul(rdir(),.15);drop(add(p,mul(rdir(),e.size*1.6)),add(v,[e.b.vx*.5,e.b.vy*.4+(main?.5:0),e.b.vz*.5]),e.size*(main?.16+.6*Math.pow(rnd(),2.2):rnd(.3,.7)))}
  e.pool-=dt;if(p[1]<.32&&e.pool<0&&e.t<e.life+e.late){e.pool=.07;stamp(0,p[0]+rnd(-.05,.05),p[2]+rnd(-.05,.05),e.size*rnd(3,7),.07+.05*f)}}
 emits=emits.filter(e=>e.t<e.life+e.late)}
const shown=b=>!b.inside||!b.ej||b.ej.off||b.ej.gap>.01||b.host.sq||b.host.wounds.some(w=>w.open>.15)||b.host.js.some(q=>q.cracked&&q.type!='embed'&&q.type!='fused');

// first stage of a rip: shell splits, strands show
function crack(j,links=true){if(j.cracked)return;j.cracked=true;const a=j.ant;if(a)ensureInsides(a);const J=j.part.J,c=j.c,sc=c.sc,big=j.K.big||j.type=='seam';
 if(j.type=='fused'){sfx('snap',{at:pivotW(c),gain:.4,rate:1.6});return}
 const rc=j.part.rc;
 if(j.type=='embed'){const p=pivotW(c);spray(p,[0,1,0],14,1.8,1,.02*sc);j.K.f.forEach((n,type)=>{for(let i=0;i<n;i++)j.links.push(mkRope(type,j.p,add(j.c.part.t,mul(rdir(),rc*.5)),c,mul(rdir(),rc*.4),rnd(...RT[type].len)*.8*sc,clamp(rc/.09,.5,1.4)*sc))});sfx('squish',{at:p,gain:.35,rate:1.3});return}
 const seam=j.type=='seam',Spar=seam?J.S:J.S;
 j.wp=wound(j.p,Spar,J.pAx,J.rP*(seam?1.1:1),J.lp,J.seg);const cut=j.part.kind=='eye';j.wc=wound(c,cut?mul(J.cAx,.03):J.C,mul(J.cAx,-1),J.rC*(seam?1.1:1),cut?.085:big?Math.min(J.lc,J.rC):rc,!cut&&!big);
 if(links){const up=qfromTo([0,1,0],J.pAx);j.K.f.forEach((n,type)=>{for(let i=0;i<(seam?n*2:n);i++){const a_=rnd(TAU),q=Math.sqrt(rnd())*rc*.72,o=qrot(up,[Math.cos(a_)*q,0,Math.sin(a_)*q]),la=mad(add(Spar,o),J.pAx,-J.rP*.25);
   const cb=add(J.C,mul(J.cAx,J.rC*.25)),pr=qrot(qfromTo([0,1,0],J.cAx),[Math.cos(a_)*q,0,Math.sin(a_)*q]);const R_=RT[type],s2=clamp(rc/.09,.5,type>2?1.1:1.9)*sc;j.links.push(mkRope(type,j.p,la,c,add(cb,pr),rnd(...R_.len)*clamp(rc/.1,.5,1.5)*sc,s2))}})}
 const p=toW(j.p,Spar),n=dirW(j.p,J.pAx);spray(p,n,big?52:22,big?3.4:2.4,.9,(big?.032:.02)*sc);emit(j.p,Spar,J.pAx,1.1,big?60:34,big?2.2:1.6,(big?.03:.02)*sc,0);
 for(let i=0;i<(big?7:3);i++)gib(p,add(mul(norm(add(n,rdir())),rnd(1,3)),[0,1,0]),rc*rnd(.16,.34)*sc,[...mul(c.part.op.C.slice(0,3),2.4),1],.22);
 j.p.splat=Math.min(1,j.p.splat+(big?.2:.08));c.splat=Math.min(1,c.splat+.2);sfx('wound',{gain:big?.9:.55,rate:big?.85:rnd(1.05,1.3),at:p})}
function splitAsm(as){const seen=new Set([as.root]),st=[as.root];while(st.length){const b=st.pop();for(const q of b.js)if(!q.off){const o=q.p===b?q.c:q.p;if(o.as===as&&!seen.has(o)){seen.add(o);st.push(o)}}}
 const rest=as.b.filter(b=>!seen.has(b));as.b=as.b.filter(b=>seen.has(b));as.j=as.j.filter(q=>!q.off&&seen.has(q.p)&&seen.has(q.c));const out=[],left=new Set(rest);
 while(left.size){const s=left.values().next().value,comp=new Set([s]),st2=[s];left.delete(s);while(st2.length){const b=st2.pop();for(const q of b.js)if(!q.off){const o=q.p===b?q.c:q.p;if(left.has(o)){left.delete(o);comp.add(o);st2.push(o)}}}
  const bs=[...comp].sort((x,y)=>(x.part?x.part.i:0)-(y.part?y.part.i:0)),js=[...new Set(bs.flatMap(b=>b.js.filter(q=>!q.off&&comp.has(q.p)&&comp.has(q.c))))],root=bs.find(b=>!b.inside)||bs[0];out.push(asm(bs,js,root))}return out}
const offJ=j=>{j.off=true;j.p.js=j.p.js.filter(q=>q!==j);j.c.js=j.c.js.filter(q=>q!==j)};
function rip(j,dir,force=1,quiet=false,cause='pull'){if(j.off)return;crack(j);const as=j.p.as,J=j.part.J,K=j.K,big=K.big||j.type=='seam',a=j.ant,rc=j.part.rc,sc=j.c.sc,kind=j.part.kind,main=as===a.b[ROOT].as,wasAlive=a.alive;
 offJ(j);for(const r of j.links)cutRope(r,r.t==3?2:r.t==4?(Math.random()<.6?1:2):0);j.links=[];j.pull=0;j.gap=0;
 // a clean cut or a burst takes the head without the spine; a pull drags the spine out with it
 if(j.c===a.b[a.R.hd]&&cause!='pull'&&cause!='split')for(const q of a.xj)if(!q.off&&q.type=='fused'&&q.p===j.c)offJ(q);
 if(j.type=='seam'){const side=new Set([j.c]);for(const q of a.xj)if(!q.off&&q.type=='fused'){const ha=q.p.host||q.p,hb=q.c.host||q.c;if((ha===j.p&&hb===j.c)||(ha===j.c&&hb===j.p))offJ(q)}}
 const parts=splitAsm(as);for(const ns of parts){const rk=ns.root.part.kind;ns.twitch=ns.tw0=/leg|foot/.test(rk)?rnd(5,9):rk=='head'?rnd(18,28):rk=='heart'?9:rnd(3,6);wake(ns);if(ns.b.some(b=>b.part&&b.part.kind=='vert'))ns.spine=1}wake(as);
 if(j.wp)j.wp.goal=1;if(j.wc)j.wc.goal=1;
 const p=anchorOf(j,j.p),n=j.type=='embed'?norm(sub(pivotW(j.c),C3(j.p))):dirW(j.p,J.pAx),p2=j.type=='embed'?pivotW(j.c):toW(j.c,J.C),n2=mul(n,-1);dir=dir?norm(dir):n;
 const s=big?1:clamp(rc/.075,.45,1),k=sc,org=j.type=='embed';
 if(j.type=='fused'){spray(p,dir,30,3,.8,.025*k);sfx('snap',{at:p,gain:.6,rate:1.3})}else{
 spray(p,n,big?260:org?90:110*s,big?6.5:org?3.5:4.6,.75,(big?.052:.034*Math.sqrt(s)+.006)*k);spray(p2,n2,big?140:60*s,big?4.5:3.2,.9,(big?.046:.028)*k);spray(lerp3(p,p2,.5),dir,big?100:34*s,big?8:6,.5,.022*k);
 if(!org)emit(j.p,J.S,J.pAx,big?3.6:2.2*s+.5,big?210:105*s,big?5.2:4,(big?.045:.03*Math.sqrt(s))*k,big?16:11);if(!org||kind=='heart')emit(j.c,org?[0,0,0]:J.C,org?[0,1,0]:mul(J.cAx,-1),big?2.6:1.5,big?120:org?90:56*s,big?3.2:2.3,(big?.042:.025)*k,big?12:8);
 for(let i=0,m=big?22:Math.ceil(8*s);i<m;i++)gib(lerp3(p,p2,rnd()),add(mul(norm(add(dir,mul(rdir(),1.2))),rnd(1.5,big?6:4.5)),[0,rnd(.5,2.6),0]),(rc*(big?rnd(.12,.33):rnd(.16,.42))+.008)*k,[1,1,1,0],.75);
 if(!org)for(let i=0,m=big?12:5;i<m;i++)gib(p,add(mul(norm(add(dir,mul(rdir(),1.4))),rnd(1.5,5)),[0,rnd(.5,2),0]),(rc*rnd(.15,.36)+.008)*k,[...mul(j.c.part.op.C.slice(0,3),2.4),1],.2);
 if(kind=='head'||kind=='brain')for(let i=0;i<(big?8:3);i++)gib(p2,[rnd(-2,2),rnd(1,3),rnd(-2,2)],rnd(.03,.07)*k,[.9,.62,.58,2],.7);
 if(a.type=='queen'&&(kind=='abd'||kind=='pet'))eggs(p2,dir);if(kind=='venom')for(let i=0;i<40;i++)drop(p2,mul(norm(add(dir,rdir())),rnd(1,4)),.02*k);
 for(let i=0;i<(big?8:3);i++){const d=norm([dir[0]+rnd(-.8,.8),0,dir[2]+rnd(-.8,.8)]),q=rnd(.1,big?1.4:.8)*k;stamp(1,p[0]+d[0]*q,p[2]+d[2]*q,rnd(.25,big?1:.5)*k,rnd(.45,.9))}
 if(p[1]<1.2*k)stamp(0,p[0],p[2],(big?.55:.24*s+.05)*k,.55)}
 for(const b of as.b){const d=len(sub(C3(b),p));b.splat=Math.min(1,b.splat+(big?.42:.2)*Math.max(0,1-d/1.4))}for(const ns of parts)for(const b of ns.b){b.splat=Math.min(1,b.splat+(big?.3:.26));b.vx+=dir[0]*2.2*force;b.vy+=dir[1]*2*force+.6;b.vz+=dir[2]*2.2*force}
 for(const t of toys.concat(crushers)){const d=len(sub(C3(t),p));if(d<2.4)t.splat=Math.min(.9,t.splat+(big?.3:.12)*(1-d/2.4))}
 shake=Math.max(shake,big?.6:.22*s);if(!quiet){hitStop=Math.max(hitStop,big?.34:.12*s);try{navigator.vibrate&&navigator.vibrate(big?[30,30,70]:22)}catch{}}
 if(big){sfx('major',{gain:1,rate:rnd(.74,.84),at:p});sfx('wound',{gain:.8,rate:.75,at:p});sfx('drip',{gain:1,rate:.6,at:p,delay:.35})}
 else if(org){sfx('squish',{at:p,gain:.8});sfx('wound',{at:p,gain:.6,rate:.9})}
 else if(kind=='legU'||kind=='mand'||kind=='wing'||kind=='elytron'){sfx('rip',{gain:.85,rate:rnd(.95,1.12),at:p});sfx('drip',{gain:.8,rate:.9,at:p,delay:.25})}
 else if(j.type!='fused')sfx('limb',{gain:.8,rate:kind=='eye'?1.45:kind=='ant'?1.6:rnd(1.1,1.3),at:p});
 a.off=a.j.filter(q=>q&&q.off&&!INSIDE.has(q.part.kind)).length;
 if(main&&a.alive){a.bleed+=K.bl*(j.type=='seam'?2:1);a.hp-=(K.big?18:4)+K.bl*2;hurt(a,p,big?1:.75);
  if(j.c===a.b[a.R.hd]){a.headlessLife=rnd(6,11);a.headlessT=0}
  else if(j.type=='seam'&&j.part.kind=='body'){a.dying=a.dying>0?Math.min(a.dying,3):3;a.dyingCause='halved'}
  else if(j.type=='seam'&&j.part.kind=='head'){a.dying=a.dying>0?Math.min(a.dying,1.5):1.5;a.dyingCause='brain'}
  else if(kind=='pet'||kind=='abd'){a.dying=a.dying||rnd(6,10);a.dyingCause='halved'}
  else if(kind=='heart'){a.dying=a.dying>0?Math.min(a.dying,3.5):3.5;a.dyingCause='heart'}
  else if(kind=='brain'){a.dying=a.dying>0?Math.min(a.dying,1.2):1.2;a.dyingCause='brain'}
  else if(kind=='vert'){a.bleed+=1}
  if(a.fly&&kind=='wing'){a.land=1;a.fear=1}}
 if(a.alive&&kind=='vert'&&!a.b.some(b=>b&&b.part.kind=='vert'&&b.as===a.b[ROOT].as))kill(a,'spine');
 hooks.lens(p,big?1:.35*s);hooks.rip(a,j,cause,main&&wasAlive)}
function eggs(p,dir){for(let i=0;i<(MOBILE?14:26);i++)gib(add(p,mul(rdir(),.15)),add(mul(norm(add(dir,mul(rdir(),1.3))),rnd(1,4)),[0,rnd(.5,2.5),0]),rnd(.05,.08),[.95,.92,.82,2],1.5)}
function groundHit(b,v){if(time-(b.lh||0)<.18)return;b.lh=time;const a=b.ant;if(b.crusher){sfx('thud',{at:C3(b),gain:clamp(v*.08,.3,1),rate:.6});shake=Math.max(shake,.3);stamp(2,b.px,b.pz,b.br*.9,.6);return}
 if(b.wounds.length&&a){sfx('drip',{gain:clamp(v*.14,.2,1),rate:rnd(.6,.95),at:C3(b),max:4,key:'thud',gap:.05});stamp(1,b.px,b.pz,rnd(.14,.3)*(b.big?2:1)*b.sc,.5)}
 if(world.dents)stamp(2,b.px,b.pz,b.br*.7,.35);if(v>9&&a&&b.big&&!holds.some(h=>h.kind=='hand')){const c=b.js.filter(j=>!j.off&&j.type=='tree'&&!j.K.big);if(c.length)rip(c[rnd(c.length)|0],[rnd(-1,1),1,rnd(-1,1)],.8,false,'fall')}}
function impact(a,b,v){if(time-(a.li||0)<.35&&time-(b.li||0)<.35)return;a.li=b.li=time;for(const x of[a,b]){if(!x.ant)continue;const o=x===a?b:a;if(!o.toy&&!(v>8))continue;if(!o.toy&&x.ant===o.ant)continue;if(o.toy&&x.as.live&&Math.hypot(o.vx,o.vy,o.vz)<4)continue;
  const d=norm(sub(C3(x),C3(o)));hurt(x.ant,C3(o),.6);x.ant.stun=Math.max(x.ant.stun,.35);spray(C3(x),d,20,3,1,.025*x.sc);const c=x.js.filter(j=>!j.off&&j.type=='tree'&&!j.K.big);if(v>7&&c.length)rip(c[rnd(c.length)|0],add(d,[0,.6,0]),1,false,'hit')}}
function wallHit(b,v){if(time-(b.wh||0)<.4)return;b.wh=time;const a=b.ant,p=C3(b),w=world.W,n=norm([Math.abs(b.px)>w-1.2?-Math.sign(b.px):0,.35,Math.abs(b.pz)>w-1.2?-Math.sign(b.pz):0]);
 spray(p,n,40,3.5,.9,.03*b.sc);for(let i=0;i<3;i++)stamp(1,clamp(p[0],-w+.3,w-.3)+rnd(-.3,.3),clamp(p[2],-w+.3,w-.3)+rnd(-.3,.3),rnd(.25,.6),.7);shake=Math.max(shake,.35);sfx('thud',{at:p,gain:clamp(v/12,.3,1)});
 if(a){hurt(a,p,.8);const c=b.js.filter(j=>!j.off&&j.type=='tree'&&!j.K.big);if(v>8&&c.length)rip(c[rnd(c.length)|0],n,1.2,false,'wall');if(a.alive){a.hp-=v*1.6;a.bleed+=.5}hooks.lens(p,.25);hooks.wall(a,v)}}

// ---------------------------------------------------------------- tools
function flick(b,pw,dir){wake(b.as);const a=b.ant,j=a&&b.part&&a.j[b.part.i],Pw=a?7.5:9;b.hi=.6;
 if(!a){for(const x of b.as.b){x.vx+=dir[0]*Pw;x.vy+=dir[1]*Pw*.4+3;x.vz+=dir[2]*Pw}sfx(b.squeak?'squeak':'thud',{at:pw,gain:.6});return}
 ensureInsides(a);spray(pw,mul(dir,-1),26,3.4,.9,.026*b.sc);spray(pw,dir,18,4.5,.6,.02*b.sc);b.splat=Math.min(1,b.splat+.22);shake=Math.max(shake,.25);hitStop=Math.max(hitStop,.07);a.flicked=time;
 if(b.as===a.b[ROOT].as){hurt(a,pw,.7);a.stun=Math.max(a.stun,.45);a.hp-=5}
 for(const x of b.as.b){const k=x===b?1.3:.62;x.vx+=dir[0]*Pw*k;x.vz+=dir[2]*Pw*k;x.vy+=2.6*k}b.wy+=rnd(-9,9);b.wz+=rnd(-6,6);
 if(j&&!j.off&&j.type!='embed'){b.dmg+=.62/Math.max(.6,Math.sqrt(j.K.t*a.tough));if(b.dmg>=1)rip(j,add(dir,[0,.45,0]),2.4,false,'flick');else{crack(j);j.tear=Math.max(j.tear,b.dmg*.7)}}
 else sfx('wound',{gain:.7,rate:rnd(.9,1.1),at:pw});sfx('thud',{at:pw,gain:.7,rate:1.3});try{navigator.vibrate&&navigator.vibrate(18)}catch{}}
function burst(a){const T=C3(a.b[ROOT]);ensureInsides(a);const js=a.j.concat(a.xj).filter(j=>j&&!j.off);js.sort((x,y)=>y.part.i-x.part.i);let k=0;for(const j of js){if(j.off)continue;const d=norm(add(sub(C3(j.c),T),[0,.5,0]));rip(j,d,1.5+rnd(1.6),k++>0,'burst')}
 for(const b of a.b)if(b){const d=norm(add(sub(C3(b),T),rdir()));b.vx+=d[0]*3;b.vy+=rnd(1.5,5);b.vz+=d[2]*3;b.wx+=rnd(-9,9);b.wy+=rnd(-9,9);b.wz+=rnd(-9,9)}for(let i=0;i<12;i++)stamp(1,T[0]+rnd(-1.6,1.6),T[2]+rnd(-1.6,1.6),rnd(.4,1.3),rnd(.5,1));hitStop=.5;shake=1;kill(a,'burst')}
function squash(b,a,s){if(b.sq)return;b.sq={a:norm(a),s};const sq=v=>{const k=(1-s)*dot(v,b.sq.a);return[v[0]-b.sq.a[0]*k,v[1]-b.sq.a[1]*k,v[2]-b.sq.a[2]*k]};
 const cp=b.cp;for(let i=0;i<cp.length;i+=3){const v=sq([cp[i],cp[i+1],cp[i+2]]);cp[i]=v[0];cp[i+1]=v[1];cp[i+2]=v[2]}if(b.sph)b.sph=b.sph.map(t=>[...sq(t),t[3]*Math.sqrt(s)]);
 for(const j of b.js){if(j.p===b)j.la=sq(j.la);if(j.c===b)j.lb=sq(j.lb)}}
function crush(b,src){if(b.crushed||!b.part)return;b.crushed=1;const a=b.ant,k=b.part.kind,P=C3(b),wasAlive=a.alive,sc=b.sc,main=b.as===a.b[ROOT].as;ensureInsides(a);const j=a.j[b.part.i];
 squash(b,qrot(qconj(Q(b)),[0,1,0]),{head:.36,body:.45,abd:.28,pet:.45,legU:.45,legL:.5,foot:.5,eye:.3,mand:.6,ant:.6,wing:.5,elytron:.4,heart:.2,stom:.2,brain:.2,venom:.2,vert:.5}[k]||.5);b.vy=Math.min(b.vy,-1);
 const big=k=='head'||k=='body'||k=='abd';b.splat=1;
 if(b.wounds.length<NW-1){const l=add(b.com,mul(rdir(),.1)),f=b.part.far;wound(b,mul(add(f,b.com),.5),norm(sub(f,b.com)),big?.16:.05,big?.13:.04,false);wound(b,l,norm(sub(l,b.com)),big?.2:.05,big?.16:.04,false)}
 for(const w of b.wounds)w.goal=1;
 spray(P,[0,.25,0],big?300:70,big?7.5:4,1.1,(big?.05:.03)*sc);for(let i=0;i<(big?14:4);i++){const d=rdir();d[1]=0;const q=rnd(.2,big?2.2:.9)*sc;stamp(1,P[0]+d[0]*q,P[2]+d[2]*q,rnd(.3,big?1.2:.5)*sc,rnd(.6,1))}
 stamp(0,P[0],P[2],(big?1.1:.4)*sc,.9);emit(b,b.com,[0,1,0],big?2.5:1,big?140:40,big?3.5:2,(big?.045:.025)*sc,18);
 for(let i=0;i<(big?26:6);i++)gib(P,[rnd(-4,4),rnd(1,5),rnd(-4,4)],rnd(.04,big?.13:.07)*sc,k=='head'?[.9,.62,.58,2]:[1,1,1,0],.6);
 if(k=='head')for(let i=0;i<10;i++)gib(P,[rnd(-3,3),rnd(1,4),rnd(-3,3)],rnd(.03,.07)*sc,[.85,.8,.68,2],.3);
 for(let i=0;i<(big?10:3);i++)gib(P,[rnd(-3,3),rnd(1,4),rnd(-3,3)],rnd(.04,.1)*sc,[...mul(b.part.op.C.slice(0,3),2.4),1],.2);
 if(k=='abd'){for(let i=0;i<(MOBILE?3:5);i++)mkRope(4,b,add(b.com,mul(rdir(),.15)),null,null,rnd(.9,1.6)*sc,sc);if(a.type=='queen')eggs(P,[0,1,0])}
 for(const q of b.js.slice())if(!q.off&&q.type=='embed'&&q.p===b){crush(q.c,src)}
 if(j&&!j.off&&!big&&j.type!='embed')rip(j,[rnd(-1,1),1.2,rnd(-1,1)],1.4,true,'crush');
 for(const q of b.js.slice())if(!q.off&&q.type!='embed'&&q.type!='fused'&&(k=='head'?q.part.kind=='eye'||q.type=='seam'||Math.random()<.5:k=='body'?Math.random()<.4:false))rip(q,norm(sub(C3(q.c===b?q.p:q.c),P)),1.6,true,'crush');
 if(main&&a.alive){if(k=='head'||k=='body')kill(a,'crushed');else if(k=='abd'){a.dying=a.dying>0?Math.min(a.dying,4):4;a.dyingCause='crushed';a.bleed+=3;hurt(a,P,1)}else{a.bleed+=1;hurt(a,P,1)}}
 shake=Math.max(shake,big?.9:.4);hitStop=Math.max(hitStop,big?.25:.08);sfx('squish',{at:P,gain:big?1:.6});if(big)sfx('major',{at:P,gain:.9,rate:.62});
 hooks.lens(P,big?1.3:.4);hooks.crush(a,k,src,wasAlive)}
function pinAt(b,p){const h=hold(b,toL(b,p),'pin',{pc:rnd(PINC.length)|0,tilt:qaxis(norm([rnd(-1,1),0,rnd(-1,1)]),rnd(.04,.16))});h.s=p.slice();h.t=p.slice();
 const a=b.ant;if(a){ensureInsides(a);const n=norm(sub(h.l,b.com));if(b.wounds.length<NW)wound(b,h.l,n,.035,.03,false);spray(p,[0,1,0],18,2.2,1,.018*b.sc);emit(b,h.l,n,1.2,28,1.4,.02*b.sc,16);b.splat=Math.min(1,b.splat+.1);
  if(a.alive&&b.as===a.b[ROOT].as){a.bleed+=.35;a.pins++;hurt(a,p,.8);if(b.part.kind=='head'||b.part.kind=='eye'||b.part.kind=='brain'){a.dying=a.dying>0?Math.min(a.dying,2.2):2.2;a.dyingCause='pinned'}if(b.part.kind=='heart'){a.dying=a.dying>0?Math.min(a.dying,2.5):2.5;a.dyingCause='heart'}}
  sfx('stab',{at:p})}else sfx('stab',{at:p,gain:.6});
 const ps=holds.filter(q=>q.kind=='pin');if(ps.length>14)unhold(ps[0]);return h}
function gash(b,p,dir){const a=b.ant;if(!a)return;ensureInsides(a);const n0=norm(qrot(qconj(Q(b)),mul(dir,-1)));let l=toL(b,p);const h=b.sq?null:b.part&&triRay(b.part.op.P,b.part.op.I,mad(l,n0,1.6),mul(n0,-1));if(h)l=mad(mad(l,n0,1.6),n0,-h.t);
 const big=b.big,r=big?.08:.045;if(b.wounds.length<NW){wound(b,l,n0,r,r*.9,false).goal=.9}
 const w=toW(b,l);spray(w,dir,34,3.5,.8,.024*b.sc);spray(w,[0,1,0],16,2.5,1,.02*b.sc);emit(b,l,n0,1.4,46,2.2,.025*b.sc,8);b.splat=Math.min(1,b.splat+.15);
 if(b.as===a.b[ROOT].as&&a.alive){a.bleed+=.8;a.hp-=7;hurt(a,w,.7);if(b.part.kind=='head'&&(b.gash=(b.gash||0)+1)>=3)kill(a,'slashed')}
 sfx('wound',{at:w,gain:.6,rate:rnd(1.1,1.4)});hooks.lens(w,.25)}

// ---------------------------------------------------------------- falling things, the mousetrap, flies
function updateCrushers(){for(const c of crushers){const C=c.crusher;if(c.py>1.8)c.done=0;if(c.vy>-3.5||c.done)continue;const bot=c.py-C.h;
 for(const b of bodies){if(!b.part||b.crushed||b.as.nog||(b.inside&&!shown(b)))continue;const dx=b.px-c.px,dz=b.pz-c.pz;if(dx*dx+dz*dz>(C.r+b.br*.35)**2)continue;if(b.py+b.br*.5<bot-.02||b.py>c.py)continue;crush(b,'rock');c.vy*=.75}
 if(c.touch&&c.vy>-1)c.done=1}}
function updateTrap(dt){const tr=world.trap;if(!tr)return;tr.t+=dt;const co=Math.cos(tr.ang),si=Math.sin(tr.ang),uv=b=>{const dx=b.px-tr.x,dz=b.pz-tr.z;return[dx*co-dz*si,dx*si+dz*co]};
 if(tr.state==0&&tr.t>.6){for(const b of bodies){if(!b.part||b.py>1.1||b.as.nog||b.inside)continue;const live=b.ant.alive&&b.as===b.ant.b[ROOT].as,moving=Math.hypot(b.vx,b.vz)>.6||b.as.hands;if(!live&&!moving)continue;const[u,v]=uv(b);if(u>.15&&u<.85&&Math.abs(v)<.32){trapSnap();break}}}
 else if(tr.state==1){tr.th-=dt*55;if(tr.th<=0){tr.th=0;tr.state=2;tr.t=0;let caught=0;for(const b of bodies.slice()){if(!b.part||b.py>1.2||b.py<-.3||b.as.nog||b.inside)continue;const[u,v]=uv(b);if(u>-.02&&u<1.05&&Math.abs(v)<.52){crush(b,'trap');caught=1}else if(Math.abs(u)<1.4&&Math.abs(v)<.9){b.vy+=3;b.vx+=rnd(-1,1);b.vz+=rnd(-1,1);wake(b.as)}}
   sfx('snap',{at:[tr.x,.2,tr.z]});shake=Math.max(shake,.7);if(caught)hooks.task('trap')}}
 else if(tr.state==2&&tr.t>3.2){tr.state=3;sfx('click',{at:[tr.x,.2,tr.z],rate:.7})}
 else if(tr.state==3){tr.th+=dt*3.5;if(tr.th>=Math.PI){tr.th=Math.PI;tr.state=0;tr.t=0;sfx('click',{at:[tr.x,.2,tr.z]})}}}
function trapSnap(){const tr=world.trap;if(tr&&tr.state==0){tr.state=1;tr.t=0}}
function updateFlies(dt){const cs=ants.filter(a=>!a.alive&&a.deadT>2);
 if(cs.length&&flies.length<Math.min(CAP.flies,cs.length*5)&&Math.random()<dt*1.6){const c=cs[rnd(cs.length)|0],T=c.b[ROOT];flies.push({c,p:[T.px+rnd(-6,6),rnd(3,5),T.pz+rnd(-6,6)],v:[0,0,0],land:0,b:null,l:null,ph:rnd(9)})}
 for(const f of flies){if(!ants.includes(f.c)){f.gone=1;continue}const T=f.c.b[ROOT];
  if(f.land>0){f.land-=dt;if(f.b&&f.b.as)f.p=toW(f.b,f.l);f.v=[0,0,0];if(f.land<=0)f.v=[rnd(-1,1),2,rnd(-1,1)];continue}
  f.ph+=dt;const tg=[T.px+Math.sin(f.ph*1.3)*.9,T.py+.4+Math.sin(f.ph*2.1)*.3,T.pz+Math.cos(f.ph*1.7)*.9],d=sub(tg,f.p);f.v=add(mul(f.v,1-dt*2.5),add(mul(d,dt*9),mul(rdir(),dt*30)));const sp=len(f.v);if(sp>4.5)f.v=mul(f.v,4.5/sp);f.p=mad(f.p,f.v,dt);if(f.p[1]<.05)f.p[1]=.05;
  if(len(d)<.7&&Math.random()<dt*.6){const bs=f.c.b.filter(b=>b&&!b.inside),b=bs[rnd(bs.length)|0],P=b.part.op.P,i=(rnd(P.length/3)|0)*3;f.b=b;f.l=[P[i],P[i+1],P[i+2]];f.land=rnd(1,3.5)}}
 flies=flies.filter(f=>!f.gone)}

// ---------------------------------------------------------------- frame
let lastDt=1/60;
function step(dt){time+=dt;updateHolds(dt);for(const a of ants)updateAnt(a,dt);updateLoose(dt);
 const n=clamp(Math.round(dt*(MOBILE?400:480)),1,16),h=dt/n;for(let i=0;i<n;i++)substep(h);
 for(const a of asms){if(a.sleep)continue;const ant=a.root.ant;if(a.mv<.05&&a.twitch<=0&&!a.hands&&!a.pinH&&!a.claimed&&!(ant&&ant.alive&&a===ant.b[ROOT].as)){a.still+=dt;if(a.still>.8){a.sleep=true;for(const b of a.b)b.vx=b.vy=b.vz=b.wx=b.wy=b.wz=0}}else a.still=0;
  for(const b of a.b)if(b.wounds.length&&b.touch&&!a.sleep){const v=Math.hypot(b.vx,b.vz);if(v>.5&&Math.random()<dt*24){const w=b.wounds[rnd(b.wounds.length)|0],p=toW(b,w.c);if(p[1]<.4*b.sc+.1)stamp(0,p[0],p[2],w.r*rnd(.7,1.2)*b.sc,.16,Math.atan2(b.vz,b.vx),1.8)}if(v>.4&&b.big&&world.dents&&Math.random()<dt*20)stamp(2,b.px,b.pz,.24,.06)}}
 for(const a of ants){if(!a.alive){if(a.deadT<30){a.poolT=(a.poolT||0)-dt;if(a.poolT<0){a.poolT=.3;const ws=a.b.filter(b=>b&&b.wounds.length&&b.py<.7*b.sc+.2);if(ws.length){const b=ws[rnd(ws.length)|0],w=b.wounds[rnd(b.wounds.length)|0],p=toW(b,w.c);stamp(0,p[0]+rnd(-.1,.1),p[2]+rnd(-.1,.1),(.16+a.deadT*.022)*a.sc,.07)}}}}
  else if(a.bleed>.15){a.dribT=(a.dribT||0)-dt*a.bleed*2.4;if(a.dribT<0){a.dribT=1;const as=a.b[ROOT].as,ws=as.b.filter(b=>b.wounds.length);if(ws.length){const b=ws[rnd(ws.length)|0],w=b.wounds[rnd(b.wounds.length)|0];drop(toW(b,w.c),[b.vx*.3+rnd(-.3,.3),-.4,b.vz*.3+rnd(-.3,.3)],rnd(.015,.03)*a.sc)}}}}
 updateCrushers();updateTrap(dt);updateEmits(dt);updateDrops(dt);updateGibs(dt);updateRopes(dt,lastDt);updateFlies(dt);lastDt=dt;
 for(const b of bodies){b.hi=Math.max(0,b.hi-dt*2.4);for(const w of b.wounds){w.open+=(w.goal-w.open)*Math.min(1,dt*10);w.bl=Math.min(1,w.bl+dt*(w.bl<.6?3:.1))}}
 trimDebris()}

// ---------------------------------------------------------------- Geography: three colonies with borders, food and wars
const TG=64,GCOL=[
 {sp:'ant',name:'Ants',nest:NESTS[0],c3:[1,.35,.12],css:'#ff6a2e',types:['worker','soldier'],tn:['workers','soldiers'],
  st:[{hp:32,dps:6,spd:2.3,cost:8,carry:3},{hp:70,dps:12,spd:2.1,cost:18,carry:0}],blurb:'Many and fast. Soldiers bite hard.'},
 {sp:'beetle',name:'Beetles',nest:NESTS[1],c3:[.25,.85,.35],css:'#4fd86a',types:['beetle','stag'],tn:['beetles','stag beetles'],
  st:[{hp:75,dps:7,spd:1.45,cost:16,carry:6},{hp:130,dps:16,spd:1.35,cost:32,carry:0}],blurb:'Slow and armoured. Hard to kill.'},
 {sp:'mosq',name:'Mosquitoes',nest:NESTS[2],c3:[.35,.5,1],css:'#6f8dff',types:['mosquito','tiger'],tn:['mosquitoes','tiger mosquitoes'],
  st:[{hp:20,dps:3,spd:3.3,cost:7,carry:2,fly:1},{hp:34,dps:6,spd:3.1,cost:14,carry:0,fly:1}],blurb:'Fly over everything. Drink blood for food.'}];
const GEO={on:false,cols:[],units:[],food:[],inf:new Float32Array(3*TG*TG),tex:new Uint8Array(TG*TG*4),t:0,acc:0,accT:0,accP:0,accA:0,log:[],player:0,uid:0,over:false,gi:null,stats:{kills:0,lost:0}};
const RAGCAP=MOBILE?7:12;
const gcell=(x,z)=>{const i=clamp(Math.floor((x/GEOW*.5+.5)*TG),0,TG-1),j=clamp(Math.floor((z/GEOW*.5+.5)*TG),0,TG-1);return j*TG+i};
const owner=(x,z)=>{const c=gcell(x,z),I=GEO.inf;let b=-1,bv=.5,s=0;for(let k=0;k<3;k++){const v=I[k*TG*TG+c];if(v>bv){s=bv;bv=v;b=k}else if(v>s)s=v}return b};
const atWar=(a,b)=>a!==b&&GEO.cols[a].war[b];
function glog(t,cls=''){GEO.log.unshift({t,cls,at:time});if(GEO.log.length>5)GEO.log.pop();GEO.logDirty=1}

function geoInit(player){GEO.on=true;GEO.over=false;GEO.player=player;GEO.units=[];GEO.food=[];GEO.inf.fill(0);GEO.log=[];GEO.t=0;GEO.acc=GEO.accT=GEO.accP=GEO.accA=0;GEO.stats={kills:0,lost:0};
 if(!GEO.gi){GEO.gi={};for(const k in SPC)GEO.gi[k]=inst(SPC[k].gFar.v,[[3,4],[4,4],[5,3]],160)}
 GEO.cols=GCOL.map((D,i)=>({i,D,sp:D.sp,name:D.name,nest:D.nest,food:60,nestHp:500,nestHp0:500,alive:true,stance:'gather',target:null,war:[false,false,false],tension:[0,0,0],warT:[0,0,0],spawnT:rnd(1,2),pop:0,ter:0,lost:0,kills:0,ai:i!==player,auto:true,attacked:0}));
 for(const c of GEO.cols)for(let k=0;k<7;k++)geoSpawn(c,k<5?0:1,true);
 for(let i=0;i<26;i++)geoFood();
 cam.tgt=[GEO.cols[player].nest[0]*.8,.5,GEO.cols[player].nest[1]*.8];cam.zoom=1.6;
 glog('You lead the '+GEO.cols[player].name.toLowerCase()+'. Gather food and grow your borders.','gold');geoHud(true)}
function geoOff(){if(!GEO.on)return;GEO.on=false;for(const u of GEO.units)if(u.rag)u.rag.unit=null}
function geoSpawn(c,t,init){const D=c.D,S=D.st[t],a=rnd(TAU),r=init?rnd(1.5,4):1.6;const u={id:GEO.uid++,c:c.i,t,x:c.nest[0]+Math.cos(a)*r,z:c.nest[1]+Math.sin(a)*r,yaw:rnd(TAU),hp:S.hp,hp0:S.hp,S,state:'idle',goal:null,carry:0,fight:null,rag:null,dead:false,deadT:0,cd:rnd(1),ph:rnd(9),chew:0,food:null,run:false};
 geoPush(u);GEO.units.push(u);return u}
function geoFood(at){if(GEO.food.length>=40)return;let x,z,k=0;do{x=rnd(-GEOW+2,GEOW-2);z=rnd(-GEOW+2,GEOW-2);k++}while(k<30&&(NESTS.some(n=>Math.hypot(x-n[0],z-n[1])<6)||GEOROCK.some(r=>Math.hypot(x-r[0],z-r[1])<r[2]+.6)));
 if(at){x=at[0];z=at[1]}const kind=rnd(3)|0;GEO.food.push({x,z,amt:[10,16,22][kind],amt0:[10,16,22][kind],kind,yaw:rnd(TAU),m:new Float32Array(16)})}

// ---------------------------------------------------------------- the strategy layer, a few times a second
function geoTick(dt){if(!GEO.on||GEO.over)return;GEO.t+=dt;GEO.acc+=dt;GEO.accT+=dt;GEO.accP+=dt;GEO.accA+=dt;
 while(GEO.acc>=.1){GEO.acc-=.1;geoUnits(.1)}
 if(GEO.accP>=.25){GEO.accP=0;geoPromote()}
 if(GEO.accT>=.5){GEO.accT=0;geoTerritory()}
 if(GEO.accA>=1){GEO.accA=0;geoEconomy(1);geoAI(1);geoHud()}
 geoCrush()}
function geoUnits(dt){const U=GEO.units;
 for(const u of U){if(u.dead){u.deadT+=dt;continue}const c=GEO.cols[u.c],S=u.S;u.ph+=dt;u.cd-=dt;
  if(u.rag){const a=u.rag;if(!ants.includes(a)&&a.alive){u.rag=null;a.unit=null}else if(!a.alive){geoDie(u,a.cause||'war',true);continue}}if(u.rag){const a=u.rag;const T=a.b[ROOT];u.x=T.px;u.z=T.pz;u.yaw=a.yaw;u.hp=Math.max(1,a.hp/a.hp0*u.hp0)}
  if(!c.alive){u.hp-=6*dt;if(u.hp<=0){geoDie(u,'starved');continue}}
  // pick something to fight
  if(u.fight&&(u.fight.dead||!atWar(u.c,u.fight.c)))u.fight=null;
  if(!u.fight&&(u.t==1||u.state=='defend'||u.state=='attack'||u.ph%1<.12)){const R=u.t==1||u.state!='gather'?5:2.2;let b=null,bd=R;for(const v of U){if(v.dead||!atWar(u.c,v.c))continue;const d=Math.hypot(v.x-u.x,v.z-u.z);if(d<bd){bd=d;b=v}}u.fight=b}
  let gx=null,gz=null,spd=S.spd,stop=.3;u.run=false;
  if(u.fight){const v=u.fight,d=Math.hypot(v.x-u.x,v.z-u.z);gx=v.x;gz=v.z;stop=.85;u.run=true;
   if(d<1.25&&u.cd<=0){u.cd=rnd(.8,1.2);geoHit(u,v,S.dps*(v.S.fly&&!S.fly?.85:1))}}
  else if(u.state=='attack'&&c.target!=null&&GEO.cols[c.target].alive&&atWar(u.c,c.target)){const n=GEO.cols[c.target].nest,d=Math.hypot(n[0]-u.x,n[1]-u.z);gx=n[0];gz=n[1];stop=2.3;u.run=true;
   if(d<2.8&&u.cd<=0){u.cd=1;const T=GEO.cols[c.target];T.nestHp-=S.dps*1.2;T.attacked=4;if(Math.random()<.3)geoSplat(n[0]+rnd(-1.5,1.5),n[1]+rnd(-1.5,1.5),.3);if(T.nestHp<=0)geoNestDown(T,c)}}
  else if(u.state=='defend'){const a=u.id*2.4+GEO.t*.05;gx=c.nest[0]+Math.cos(a)*3.2;gz=c.nest[1]+Math.sin(a)*3.2}
  else if(S.carry){// workers: food in, food home
   if(u.carry>0){gx=c.nest[0];gz=c.nest[1];stop=1.6;if(Math.hypot(gx-u.x,gz-u.z)<1.9){c.food+=u.carry;u.carry=0;u.food=null}}
   else{if(!u.food||u.food.amt<=0||!GEO.food.includes(u.food)){u.food=null;let bd=1e9;for(const f of GEO.food){if(f.amt<=0)continue;const o=owner(f.x,f.z),d=Math.hypot(f.x-u.x,f.z-u.z)+(o>=0&&o!==u.c?(atWar(u.c,o)?9:5):0);if(d<bd){bd=d;u.food=f}}}
    const f=u.food;if(f){gx=f.x;gz=f.z;stop=.6;if(Math.hypot(gx-u.x,gz-u.z)<.9){u.chew+=dt;if(u.chew>1.1){u.chew=0;const k=Math.min(S.carry,f.amt);f.amt-=k;u.carry=k;if(f.amt<=0)geoEat(f)}}}}}
  else{// soldiers on patrol inside their borders
   if(!u.goal||Math.hypot(u.goal[0]-u.x,u.goal[1]-u.z)<.8||u.ph%9<.1){const a=rnd(TAU),r=rnd(3,9.5);u.goal=[clamp(c.nest[0]+Math.cos(a)*r,-GEOW+1,GEOW-1),clamp(c.nest[1]+Math.sin(a)*r,-GEOW+1,GEOW-1)]}gx=u.goal[0];gz=u.goal[1];spd*=.6}
  u.goalNow=gx===null?null:[gx,gz];if(u.rag){const a=u.rag;a.unit=u;continue}
  if(gx!==null){const dx=gx-u.x,dz=gz-u.z,d=Math.hypot(dx,dz);if(d>stop){const ty=Math.atan2(-dz,dx);let dy=((ty-u.yaw+Math.PI)%TAU+TAU)%TAU-Math.PI;u.yaw+=clamp(dy,-4*dt,4*dt);const v=spd*(u.run?1.15:.8)*Math.max(.2,1-Math.abs(dy)/2);u.x+=Math.cos(u.yaw)*v*dt;u.z-=Math.sin(u.yaw)*v*dt;u.mv=1}else u.mv=0}else u.mv=0;
  if(!S.fly)geoPush(u);
  u.x=clamp(u.x,-GEOW+.6,GEOW-.6);u.z=clamp(u.z,-GEOW+.6,GEOW-.6)}
 // separation so they don't stack
 for(let i=0;i<U.length;i++){const a=U[i];if(a.dead||a.rag)continue;for(let k=i+1;k<U.length;k++){const b=U[k];if(b.dead||b.rag)continue;const dx=a.x-b.x,dz=a.z-b.z,d2=dx*dx+dz*dz;if(d2<1.2&&d2>1e-6){const d=Math.sqrt(d2),p=(1.1-d)*.25/d;a.x+=dx*p;a.z+=dz*p;b.x-=dx*p;b.z-=dz*p}}}
 // the dead are food for whoever finds them
 for(const u of U)if(u.dead&&!u.corpse&&u.deadT>.3){u.corpse=1;if(!u.ragDead)GEO.food.push({x:u.x,z:u.z,amt:[4,8,3][u.c]*(u.t+1),amt0:9,kind:3,u,yaw:u.yaw,m:new Float32Array(16)})}
 GEO.units=U.filter(u=>!u.dead||u.deadT<60&&(!u.corpse||GEO.food.some(f=>f.u===u)))}
function geoPush(u){for(const r of world.cyl){const dx=u.x-r[0],dz=u.z-r[1],d=Math.hypot(dx,dz),R=r[2]+.6;if(d<R){u.x=r[0]+dx/(d||1)*R;u.z=r[1]+dz/(d||1)*R}}
 for(const c of world.box){const dx=u.x-c[0],dz=u.z-c[1],co=Math.cos(c[4]),si=Math.sin(c[4]),U=dx*co-dz*si,V=dx*si+dz*co,hx=c[2]+.6,hz=c[3]+.6;if(Math.abs(U)<hx&&Math.abs(V)<hz){let nu=U,nv=V;if(hx-Math.abs(U)<hz-Math.abs(V))nu=Math.sign(U||1)*hx;else nv=Math.sign(V||1)*hz;u.x=c[0]+nu*co+nv*si;u.z=c[1]-nu*si+nv*co}}}
function geoEat(f){const i=GEO.food.indexOf(f);if(i>=0)GEO.food.splice(i,1);if(f.u)f.u.deadT=999}
function geoSplat(x,z,s){const d=len(sub([x,0,z],cam.tgt));if(d>cam.dist*1.6+8)return;for(let i=0;i<4;i++)stamp(1,x+rnd(-.4,.4),z+rnd(-.4,.4),rnd(.2,.6)*s*3,.7);spray([x,.4,z],[0,1,0],10,2.5,1,.03)}
function geoHit(u,v,dmg){const near=len(sub([v.x,0,v.z],cam.tgt))<cam.dist*1.4+6;
 if(GEO.cols[u.c].sp=='mosq')GEO.cols[u.c].food+=dmg*.25;
 if(v.rag&&ants.includes(v.rag)&&v.rag.alive){const a=v.rag,T=a.b[ROOT],src=u.rag?C3(u.rag.b[a.R.hd!==undefined&&u.rag.b[u.rag.R.hd]?u.rag.R.hd:ROOT]):[u.x,.5,u.z];a.hp-=dmg*a.hp0/v.hp0;hurt(a,src,.5);ensureInsides(a);
  // a real bite: something tears
  const js=a.j.filter(j=>j&&!j.off&&j.type=='tree'&&j.c.as===T.as&&(!j.K.big||Math.random()<.25));if(js.length){const j=js[rnd(js.length)|0],dir=norm(add(sub(C3(j.c),src),[0,.6,0]));tearStep(j,(.55+rnd(.5))/Math.sqrt(j.K.t*a.tough),.4,dir,'bite');if(!j.off){j.tear+=.2;if(j.tear>=1)rip(j,dir,1.2,false,'bite')}}
  if(a.hp<=0){const big=a.j.filter(j=>j&&!j.off&&j.K.big&&j.type=='tree');if(big.length&&Math.random()<.7)rip(big[rnd(big.length)|0],[rnd(-1,1),1,rnd(-1,1)],1.6,false,'war');kill(a,'war')}
  return}
 v.hp-=dmg;if(near&&Math.random()<.5){spray([v.x,.45,v.z],norm([v.x-u.x,.8,v.z-u.z]),8,2.6,.9,.024);if(Math.random()<.4)stamp(0,v.x+rnd(-.3,.3),v.z+rnd(-.3,.3),rnd(.15,.35),.5)}
 if(near&&u.rag)sfx('bite',{at:[v.x,.4,v.z],gain:.25,key:'gbite',gap:.15});
 if(v.hp<=0)geoDie(v,'war')}
function geoDie(u,cause,ragDead){if(u.dead)return;u.dead=true;u.deadT=0;u.fight=null;u.ragDead=!!ragDead;const c=GEO.cols[u.c];c.lost++;if(u.c===GEO.player)GEO.stats.lost++;
 if(u.rag){const a=u.rag;a.unit=null;if(a.alive)kill(a,cause);u.rag=null;u.ragDead=true}
 else if(cause!='starved'){geoSplat(u.x,u.z,.5);const d=len(sub([u.x,0,u.z],cam.tgt));if(d<cam.dist*1.4+6)for(let i=0;i<6;i++)gib([u.x,.4,u.z],[rnd(-2,2),rnd(1,3),rnd(-2,2)],rnd(.04,.1),[1,1,1,0],.6)}
 for(const v of GEO.units)if(v.fight===u)v.fight=null}
function geoNestDown(T,by){if(!T.alive)return;T.alive=false;T.nestHp=0;by.kills+=1;glog(`The ${T.name.toLowerCase()}' nest has fallen to the ${by.name.toLowerCase()}.`,'red');sfx('major',{gain:.8,rate:.6});shake=Math.max(shake,.6);
 for(let i=0;i<14;i++)stamp(1,T.nest[0]+rnd(-3,3),T.nest[1]+rnd(-3,3),rnd(.4,1.2),.8);for(const c of GEO.cols)c.war[T.i]=false;T.war=[false,false,false];
 if(by.i===GEO.player)task('geonest');if(T.i===GEO.player)geoEnd(false);else if(GEO.cols.filter(c=>c.alive).length==1&&GEO.cols[GEO.player].alive)geoEnd(true)}
function geoCrush(){for(const c of crushers){if(c.vy>-3||c.geoDone)continue;const C=c.crusher;if(c.py-C.h>.5)continue;c.geoDone=1;for(const u of GEO.units){if(u.dead||u.rag)continue;if(Math.hypot(u.x-c.px,u.z-c.pz)<C.r+.4){u.flat=1;geoDie(u,'crushed');geoSplat(u.x,u.z,1)}}}
 for(const c of crushers)if(c.py>2)c.geoDone=0}

// ---------------------------------------------------------------- close to the camera, units become real bugs you can tear apart
function geoPromote(){const C=cam.tgt,R=clamp(cam.dist*.55,6,11),rags=GEO.units.filter(u=>u.rag);
 for(const u of rags){const a=u.rag,d=Math.hypot(u.x-C[0],u.z-C[2]);const intact=a.alive&&!a.off&&!a.j.some(j=>j&&j.cracked)&&!a.b[ROOT].as.hands&&!a.b[ROOT].as.pinH&&a.hp>a.hp0*.8;
  if(d>R+4&&intact){removeAnt(a);u.rag=null}}
 let n=GEO.units.filter(u=>u.rag).length;if(n>=RAGCAP)return;
 const cand=GEO.units.filter(u=>!u.dead&&!u.rag&&Math.hypot(u.x-C[0],u.z-C[2])<R).sort((a,b)=>Math.hypot(a.x-C[0],a.z-C[2])-Math.hypot(b.x-C[0],b.z-C[2]));
 for(const u of cand){if(n>=RAGCAP)break;if(!u.S.fly)geoPush(u);if(GEO.units.some(v=>v.rag&&Math.hypot(v.x-u.x,v.z-u.z)<1.9)||ants.some(a=>a.alive&&Math.hypot(a.b[ROOT].px-u.x,a.b[ROOT].pz-u.z)<1.9))continue;if(ants.length>=CAP.ants){const d=ants.find(a=>!a.alive&&!a.unit);if(d)removeAnt(d);else break}
  const c=GEO.cols[u.c],a=spawnAnt(u.x,u.z,u.yaw,{type:c.D.types[u.t],unit:u,colony:u.c,y:u.S.fly?1.2:0,nocol:1});a.hp=u.hp/u.hp0*a.hp0;if(u.S.fly){a.land=0;a.landT=99}u.rag=a;n++}}
function geoKill(a,cause){const u=a.unit;if(u&&!u.dead){u.rag=null;geoDie(u,cause,true)}a.unit=null}

// ---------------------------------------------------------------- borders
function geoTerritory(){const I=GEO.inf,N=TG*TG;for(let i=0;i<I.length;i++)I[i]*=.9;
 for(const c of GEO.cols){if(!c.alive)continue;const o=c.i*N,[nx,nz]=c.nest,Rn=6+Math.sqrt(c.pop||0)*2.3;for(let j=0;j<TG;j++)for(let i=0;i<TG;i++){const x=((i+.5)/TG*2-1)*GEOW,z=((j+.5)/TG*2-1)*GEOW,d=Math.hypot(x-nx,z-nz);if(d<Rn)I[o+j*TG+i]+=.12+.4*(1-d/Rn)}}
 for(const u of GEO.units){if(u.dead)continue;const o=u.c*N,ci=Math.floor((u.x/GEOW*.5+.5)*TG),cj=Math.floor((u.z/GEOW*.5+.5)*TG),w=u.t?.09:.06;
  for(let dj=-2;dj<=2;dj++)for(let di=-2;di<=2;di++){const i=ci+di,j=cj+dj;if(i<0||j<0||i>=TG||j>=TG)continue;const k=1-Math.hypot(di,dj)/3.2;if(k>0)I[o+j*TG+i]+=w*k}}
 const cnt=[0,0,0],T=GEO.tex;for(let c=0;c<N;c++){let b=-1,bv=.5,s=0;for(let k=0;k<3;k++){const v=I[k*N+c];if(v>bv){s=bv;bv=v;b=k}else if(v>s)s=v}
  T[c*4]=T[c*4+1]=T[c*4+2]=0;T[c*4+3]=255;if(b>=0&&bv>s*1.15){cnt[b]++;T[c*4+b]=Math.min(255,90+bv*120)}}
 for(const c of GEO.cols)c.ter=Math.round(cnt[c.i]/N*1000)/10;
 gl.activeTexture(gl.TEXTURE4);gl.bindTexture(gl.TEXTURE_2D,tTer);gl.texSubImage2D(gl.TEXTURE_2D,0,0,0,TG,TG,gl.RGBA,gl.UNSIGNED_BYTE,T);gl.activeTexture(gl.TEXTURE0)}

// ---------------------------------------------------------------- food, growth, upkeep
function geoEconomy(dt){if(Math.random()<.6)geoFood();
 for(const c of GEO.cols){const mine=GEO.units.filter(u=>!u.dead&&u.c===c.i);c.pop=mine.length;c.nW=mine.filter(u=>u.t==0).length;c.nS=c.pop-c.nW;c.attacked=Math.max(0,c.attacked-dt);if(!c.alive)continue;
  c.food+=.5*dt-(c.nW*.02+c.nS*.045)*dt;if(c.food<0){c.food=0;c.starve=(c.starve||0)+dt;if(c.starve>4){c.starve=0;const v=mine[rnd(mine.length)|0];if(v&&(v.hp-=10)<=0)geoDie(v,'starved')}}else c.starve=0
  c.cap=Math.min(44,10+Math.floor(c.ter*.8));c.spawnT-=dt;
  const want=c.stance=='attack'?.62:c.stance=='defend'?.5:.28,t=c.nW<3?0:(c.nS/(c.pop||1)<want?1:0),S=c.D.st[t];
  if(c.spawnT<=0&&c.pop<c.cap&&c.food>=S.cost+(c.ai||c.auto?Math.min(10,c.pop*.4):0)&&(c.ai||c.auto)){c.food-=S.cost;geoSpawn(c,t);c.spawnT=c.sp=='mosq'?.8:c.sp=='beetle'?1.8:1.1}
  for(const u of mine)u.state=c.stance=='attack'&&(u.t==1||c.allIn)?'attack':c.stance=='defend'?'defend':'gather'}}
const power=c=>GEO.units.reduce((s,u)=>u.dead||u.c!==c.i?s:s+u.S.hp*u.S.dps*.01,0)+c.food*.05;
function geoAI(dt){const C=GEO.cols;
 for(const a of C){if(!a.alive)continue;for(const b of C){if(b===a||!b.alive)continue;
  // tension grows when the other side walks your land or takes your food
  const intr=GEO.units.filter(u=>!u.dead&&u.c===b.i&&owner(u.x,u.z)===a.i).length;a.tension[b.i]=Math.max(0,a.tension[b.i]+(intr*.01+.008+a.ter*.0006)*dt);
  if(a.war[b.i])a.warT[b.i]+=dt;
  if(!a.ai)continue;
  const alive=C.filter(c=>c.alive).length;if(!a.war[b.i]&&a.tension[b.i]>1&&(power(a)>power(b)*.8||a.tension[b.i]>(alive<3?1.6:3))&&Math.random()<.08*dt){declare(a,b,true)}
  else if(a.war[b.i]&&a.warT[b.i]>70&&power(a)<power(b)*.7&&Math.random()<.03*dt){if(!b.ai&&b.i===GEO.player){glog(`The ${a.name.toLowerCase()} ask for peace.`,'');GEO.offer=a.i;geoHud(true)}else declare(a,b,false)}}
  if(!a.ai)continue;
  const foes=C.filter(b=>b.alive&&a.war[b.i]),near=GEO.units.some(u=>!u.dead&&atWar(a.i,u.c)&&Math.hypot(u.x-a.nest[0],u.z-a.nest[1])<7);
  if(near||a.attacked>0)a.stance='defend';else if(foes.length&&a.nS>=5){const t=foes.sort((x,y)=>power(x)-power(y))[0];a.stance='attack';a.target=t.i;a.allIn=power(a)>power(t)*1.6}else a.stance='gather'}}
function declare(a,b,war){if(a.war[b.i]===war)return;a.war[b.i]=b.war[a.i]=war;a.warT[b.i]=b.warT[a.i]=0;a.tension[b.i]=b.tension[a.i]=0;
 const you=a.i===GEO.player?'You':`The ${a.name.toLowerCase()}`,them=b.i===GEO.player?'you':`the ${b.name.toLowerCase()}`;
 glog(war?`${you} declared war on ${them}.`:`${you} made peace with ${them}.`,war?'red':'');if(war){sfx('wave',{rate:.8});if(a.i===GEO.player)task('geowar')}
 if(!war){if(a.target===b.i)a.stance='gather';if(b.target===b.i)b.stance='gather'}if(GEO.offer===a.i||GEO.offer===b.i)GEO.offer=null;geoHud(true)}
function geoEnd(win){if(GEO.over)return;GEO.over=true;if(win)task('geowin');const c=GEO.cols[GEO.player];setTimeout(()=>{if(!GEO.on)return;game.state='over';
 $('gT').textContent=win?'Your colony rules the meadow':'Your nest has fallen';$('gP').textContent=win?`The ${c.name.toLowerCase()} hold every border.`:'The meadow belongs to someone else now.';
 $('gTime').textContent=fmt(GEO.t);$('gKills').textContent=c.kills+GEO.stats.kills;$('gLost').textContent=GEO.stats.lost;$('gover').hidden=false},win?1500:2500)}

// ---------------------------------------------------------------- the player's orders
function geoOrder(o,t){const c=GEO.cols[GEO.player];if(!c.alive)return;if(o=='attack'){if(t==null||!GEO.cols[t].alive)return;if(!c.war[t])declare(c,GEO.cols[t],true);c.stance='attack';c.target=t;c.allIn=false;glog(`Your soldiers march on the ${GEO.cols[t].name.toLowerCase()}.`)}
 else{c.stance=o;glog(o=='defend'?'Everyone back to the nest.':'Back to gathering food.')}geoHud(true)}
function geoBuy(t){const c=GEO.cols[GEO.player],S=c.D.st[t];if(!c.alive||c.food<S.cost||c.pop>=c.cap){sfx('click',{rate:.6});return}c.food-=S.cost;geoSpawn(c,t);sfx('click');geoHud(true)}
function geoToggleWar(i){const c=GEO.cols[GEO.player],b=GEO.cols[i];if(!b.alive||!c.alive)return;declare(c,b,!c.war[i])}

// ---------------------------------------------------------------- what's on screen
let hudKey='';
function geoHud(force){if(!GEO.on)return;const P=GEO.player,me=GEO.cols[P];
 const key=GEO.cols.map(c=>[c.alive,c.war.join(),c.stance,c.target].join()).join('|')+GEO.offer+GEO.logDirty;
 for(const c of GEO.cols){const r=$('gc'+c.i);if(!r)continue;r.querySelector('.p').textContent=c.alive?c.pop:'—';r.querySelector('.f').textContent=c.alive?Math.floor(c.food):'—';r.querySelector('.t').textContent=c.ter+'%';r.querySelector('i.h').style.width=(c.nestHp/c.nestHp0*100)+'%';r.classList.toggle('dead',!c.alive);r.classList.toggle('hit',c.attacked>0)}
 $('gauto').setAttribute('aria-pressed',!!me.auto);$('gfood').textContent=Math.floor(me.food);$('gpop').textContent=me.pop+' / '+(me.cap||12);
 for(const t of[0,1]){const b=$('gb'+t);b.disabled=!me.alive||me.food<me.D.st[t].cost||me.pop>=me.cap}
 if(key===hudKey&&!force)return;hudKey=key;GEO.logDirty=0;
 for(const c of GEO.cols){const r=$('gc'+c.i);if(!r)continue;const w=r.querySelector('button.w');if(c.i===P){w.hidden=true;continue}w.hidden=!c.alive||!me.alive;const war=me.war[c.i];w.textContent=war?(MOBILE?'Peace':'Make peace'):(MOBILE?'War':'Declare war');w.classList.toggle('war',war);r.querySelector('.st').textContent=!c.alive?'Destroyed':war?'At war with you':GEO.cols.some(o=>o!==c&&o.alive&&c.war[o.i])?'At war':'At peace'}
 for(const b of $('gord').querySelectorAll('button[data-o]'))b.setAttribute('aria-pressed',me.stance==b.dataset.o&&(b.dataset.o!='attack'||me.target==+b.dataset.t));
 for(const b of $('gord').querySelectorAll('button[data-t]')){const t=+b.dataset.t;b.hidden=t===P||!GEO.cols[t].alive||!me.alive}
 $('glog').innerHTML=GEO.log.map(l=>`<li class="${l.cls}">${l.t}</li>`).join('');
 const of=$('goffer');if(GEO.offer!=null&&GEO.cols[GEO.offer].alive){of.hidden=false;of.querySelector('span').textContent=`The ${GEO.cols[GEO.offer].name.toLowerCase()} want peace.`}else of.hidden=true}
const UNIT_I=new Float32Array(11);
function drawUnits(vp,depth){const u=common(depth?P.dUnit:P.unit,vp),C=cam.tgt,far=cam.dist*2.2+24;
 for(const sp in GEO.gi){const I=GEO.gi[sp],d=I.data;let n=0;
  for(const v of GEO.units){if(v.rag||GEO.cols[v.c].sp!==sp||n>=I.cap)continue;if(v.dead&&(v.deadT>45||v.ragDead))continue;if(Math.abs(v.x-C[0])>far||Math.abs(v.z-C[2])>far)continue;
   const T=TYPES[GEO.cols[v.c].D.types[v.t]],sc=T.sc,fly=v.S.fly&&!v.dead,y=fly?1.3+Math.sin(v.ph*2+v.id)*.25:v.dead?.06:0,tn=T.tint||[1,1,1];
   d.set([v.x,y,v.z,v.yaw,sc*(v.flat?1.25:1),v.dead?1:0,v.mv?v.ph*(fly?40:9):0,0,tn[0],tn[1],tn[2]],n++*11)}
  I.n=n;if(!n)continue;upload(I,n);const g=SPC[sp].gFar;gl.bindVertexArray(g.v);gl.drawElementsInstanced(gl.TRIANGLES,g.n,g.t,0,n)}
 gl.bindVertexArray(null)}
function geoProps(L){for(const f of GEO.food){if(f.kind==3)continue;const k=.5+.5*f.amt/f.amt0;m4rt(qaxis([0,1,0],f.yaw),[f.x,0,f.z],f.m);for(const i of[0,1,2,4,5,6,8,9,10])f.m[i]*=k;L.push([[gCrumb,gBerry,gLeaf][f.kind],f.m,0,0,1])}}
function geoFrame(){if(!GEO.on)return;const sh=$('gmark');// a label over the nest you're close to
 const lines=$('gnests');if(!lines)return;let h='';for(const c of GEO.cols){const p=proj([c.nest[0],2.6,c.nest[1]]);if(!p||p[2]>60)continue;h+=`<div style="transform:translate(${p[0]}px,${p[1]}px);--c:${c.D.css}" class="${c.alive?'':'dead'}"><b>${c.i===GEO.player?'Your nest':c.name}</b><i><i style="width:${c.nestHp/c.nestHp0*100}%"></i></i></div>`}lines.innerHTML=h}

// ---------------------------------------------------------------- camera
const cam={pan:[0,0],yaw:-.62,pitch:.5,dist:0,want:0,tgt:[0,.55,0],vy:0,vp:0,eye:[0,4,8],R:[1,0,0],U:[0,1,0],F:[0,0,-1],tan:.36,asp:1,zoom:1,base:8};
let VW=1,VH=1,DPR=1,qual=1,ts=1,slow=false,focus=null,tool='rip',PROPS=[],VP,SM,bloodGreen=store.get('green',false);
const $=i=>document.getElementById(i),calm=matchMedia('(prefers-reduced-motion:reduce)').matches,fx=$('fx'),fxc=fx.getContext('2d');
const game={state:'menu',mode:'play',map:MAPIDS.includes(store.get('map'))?store.get('map'):'sandbox',swarm:null,refill:3,lens:store.get('lens',true)};
const BLOOD=()=>bloodGreen?[.065,.125,.005]:[.125,.002,.0018];
function resize(){const r=cv.getBoundingClientRect();VW=Math.max(1,r.width);VH=Math.max(1,r.height);DPR=Math.min(devicePixelRatio||1,MOBILE?1.75:2)*qual;const w=Math.round(VW*DPR),h=Math.round(VH*DPR);if(cv.width!=w||cv.height!=h){cv.width=w;cv.height=h}
 const fd=Math.min(devicePixelRatio||1,1.5);if(fx.width!=Math.round(VW*fd)||fx.height!=Math.round(VH*fd)){fx.width=Math.round(VW*fd);fx.height=Math.round(VH*fd)}
 cam.asp=VW/VH;const f=clamp(mix(58,40,smooth(.5,1.3,cam.asp)),38,58)*Math.PI/180;cam.tan=Math.tan(f/2);cam.base=clamp(2.55/(cam.tan*Math.min(cam.asp,1.6)),6.1,12)}
const anyHand=()=>holds.some(h=>h.kind=='hand');
function updateCam(dt){const sw=world.mode=='swarm',menu=game.state=='menu',geo=GEO.on;cam.want=cam.base*cam.zoom*(sw?1.3:menu?1.1:1);cam.dist=cam.dist?mix(cam.dist,cam.want,1-Math.exp(-dt*6)):cam.want;if(menu)cam.yaw+=dt*.05;
 if(!camCount()){cam.yaw+=cam.vy*dt;cam.pitch+=cam.vp*dt;const k=Math.exp(-dt*5);cam.vy*=k;cam.vp*=k}cam.pitch=clamp(cam.pitch,.14,1.45);
 let t=null;if(geo){const L=GEOW-2;cam.tgt=[clamp(cam.tgt[0]+cam.pan[0]*dt,-L,L),.5,clamp(cam.tgt[2]+cam.pan[1]*dt,-L,L)];const k=Math.exp(-dt*6);cam.pan[0]*=k;cam.pan[1]*=k}else if(sw||menu)t=[0,.35,0];else if(focus&&!anyHand()){const b=focus.b[ROOT];t=[clamp(b.px,-world.W+1.2,world.W-1.2),.55+clamp(b.py-.7,0,1.2)*.5,clamp(b.pz,-world.W+1.2,world.W-1.2)]}if(t)cam.tgt=lerp3(cam.tgt,t,1-Math.exp(-dt*2.4));
 const c=Math.cos(cam.pitch),d=[c*Math.cos(cam.yaw),Math.sin(cam.pitch),-c*Math.sin(cam.yaw)],sk=calm?0:shake*shake*.22;shake=Math.max(0,shake-dt*1.9);
 const off=cam.asp<1?.10:.05,tt=add(cam.tgt,[0,-off*cam.dist*.5,0]);cam.eye=add(tt,mul(d,cam.dist));cam.eye[1]=Math.max(.3,cam.eye[1]);cam.F=norm(sub(tt,cam.eye));cam.R=norm(cross(cam.F,[0,1,0]));cam.U=cross(cam.R,cam.F);
 if(sk)cam.eye=add(cam.eye,add(mul(cam.R,Math.sin(time*71)*sk),mul(cam.U,Math.sin(time*93)*sk)))}
const rayAt=(x,y)=>norm(add(cam.F,add(mul(cam.R,(x/VW*2-1)*cam.tan*cam.asp),mul(cam.U,(1-y/VH*2)*cam.tan))));
const proj=p=>{const d=sub(p,cam.eye),z=dot(d,cam.F);if(z<.05)return null;return[(dot(d,cam.R)/z/cam.tan/cam.asp+1)*VW/2,(1-dot(d,cam.U)/z/cam.tan)*VH/2,z]};
const groundAt=(x,y)=>{const d=rayAt(x,y);if(d[1]>-.01)return null;return mad(cam.eye,d,-cam.eye[1]/d[1])};
function pickRay(o,d){let best=null,bt=1e9,inn=null,it=1e9;for(const b of bodies){if(b.inside&&!shown(b))continue;const r=b.br+.04,oc=sub(o,C3(b)),B=dot(oc,d),c=dot(oc,oc)-r*r,q=B*B-c;if(q<0||-B+Math.sqrt(q)<0)continue;
  if(b.part&&!b.sq){const iq=qconj(Q(b)),lo=toL(b,o),h=triRay(b.part.op.P,b.part.op.I,lo,qrot(iq,d));if(h){const t=h.t*b.sc;if(b.inside&&b.ej&&!b.ej.off){if(t<it){it=t;inn={b,t}}}else if(t<bt){bt=t;best={b,t,l:mad(lo,qrot(iq,d),h.t)}}}}
  else{const R_=b.ball||(b.part?b.br*.55:b.crusher?b.crusher.r:.6),q2=B*B-dot(oc,oc)+R_*R_;if(q2>0){const t=-B-Math.sqrt(q2);if(t>0&&t<bt){bt=t;best={b,t}}}}}
 // an organ behind an open wound or a split shell is what you grab
 if(inn&&(!best||best.b===inn.b.host||inn.t<best.t+.05)){const h=inn.b.host;if(!best||best.b!==h||h.js.some(q=>q.cracked&&q.type=='seam')||(best.l&&h.wounds.some(w=>w.open>.3&&len(sub(best.l,w.c))<w.r*2.4)))best=inn}
 if(best)best.p=mad(o,d,best.t);return best}
function pick(x,y,touch){const o=cam.eye,c=pickRay(o,rayAt(x,y)),thin=h=>h&&h.b.part&&!h.b.sph;if(c&&(thin(c)||!touch))return c;let hit=null;
 for(const r of touch?[9,17,25]:[4,8]){for(let i=0;i<10;i++){const a=i/10*TAU,h=pickRay(o,rayAt(x+Math.cos(a)*r,y+Math.sin(a)*r));if(!h)continue;if(c){if(r<12&&thin(h)&&h.t<c.t+.25&&(!hit||h.t<hit.t))hit=h}else if(!hit||h.t<hit.t)hit=h}if(hit)break}return hit||c}

// ---------------------------------------------------------------- light
const LS={p:[0,1,0,0],c:[1,1,1],r:[1,0],d:[0,1,0],v:1,bulb:null},flk={t:4,burst:0,off:0,was:0};
function lightUpdate(dt){const m=world.map,L=m.L;let v=1;
 if(m.flicker&&game.state!='menu'){flk.t-=dt;if(flk.t<0){flk.t=rnd(3,10)/m.flicker;flk.burst=rnd(.25,.8);if(Math.random()<.35*m.flicker)flk.off=rnd(.35,1.1)}
  if(flk.burst>0){flk.burst-=dt;v=Math.random()<.45?rnd(.03,.35):1}else if(flk.off>0){flk.off-=dt;v=.015}v*=.97+.03*Math.sin(time*120);if(v<.5&&!flk.was)sfx('buzzOff',{gain:.6});flk.was=v<.5}
 if(buzzGain)buzzGain.gain.value=(ambId=='cellar'?.016:ambId=='lab'?.018:.01)*v;
 if(L.p){let p=L.p;if(m.swing){const s=time*.62;p=[Math.sin(s)*1.5,L.p[1]-.22*Math.abs(Math.sin(s)),Math.sin(s*.73+1)*.9]}LS.p=[p[0],p[1],p[2],1];LS.r=[1+p[1]*p[1]*L.k,L.k];LS.d=norm(sub(p,cam.tgt));LS.bulb=m.swing?p:null}
 else{const d=norm(L.d);LS.p=[d[0],d[1],d[2],0];LS.d=d;LS.r=[1,0];LS.bulb=null}LS.c=mul(L.c,v);LS.v=v}

// ---------------------------------------------------------------- drawing
const ant10=new Float32Array(40),ant20=new Float32Array(20),IDM=m4rt([0,0,0,1],[0,0,0]);let fadeA=0,fadeB=0,cleaning=0,clearMap=1,ropeN=0;
function common(q,vp){gl.useProgram(q.p);const u=q.u,m=world.map;if(u.uVP)gl.uniformMatrix4fv(u.uVP,false,vp);if(u.uCam)gl.uniform3fv(u.uCam,cam.eye);if(u.uLP)gl.uniform4fv(u.uLP,LS.p);if(u.uLC)gl.uniform3fv(u.uLC,LS.c);if(u.uLR)gl.uniform2fv(u.uLR,LS.r);if(u.uLD)gl.uniform3fv(u.uLD,LS.d);
 if(u.uSKT)gl.uniform3fv(u.uSKT,m.skt);if(u.uSKH)gl.uniform3fv(u.uSKH,m.skh);if(u.uGND)gl.uniform3fv(u.uGND,m.gnd);if(u.uAmb)gl.uniform1f(u.uAmb,m.amb*(.3+.7*LS.v));if(u.uFogC)gl.uniform3fv(u.uFogC,m.fog);if(u.uFogR)gl.uniform2fv(u.uFogR,m.fogR);if(u.uExp)gl.uniform1f(u.uExp,m.exp);
 if(u.uBlood)gl.uniform3fv(u.uBlood,BLOOD());if(u.uSM)gl.uniformMatrix4fv(u.uSM,false,SM);if(u.uR)gl.uniform3fv(u.uR,cam.R);if(u.uU)gl.uniform3fv(u.uU,cam.U);if(u.uT)gl.uniform1f(u.uT,time);return u}
function drawMap(dt){fadeA+=dt;fadeB+=dt;const fa=fadeA>.22,fb=fadeB>1.1;if(!stamps.length&&!fa&&!fb&&!cleaning&&!clearMap)return;gl.bindFramebuffer(gl.FRAMEBUFFER,fMap);gl.viewport(0,0,MAPS,MAPS);
 if(clearMap){gl.clearColor(0,0,0,0);gl.clear(gl.COLOR_BUFFER_BIT);clearMap=0}gl.disable(gl.DEPTH_TEST);gl.enable(gl.BLEND);gl.blendFunc(gl.ONE,gl.ONE);
 if(fa||fb||cleaning){const u=common(P.fill,IDM);gl.blendEquation(gl.FUNC_REVERSE_SUBTRACT);const s=1/255;gl.uniform4f(u.uC,cleaning?s*9:0,cleaning?s*9:fa?s:0,cleaning?s*6:fb?s:0,0);gl.bindVertexArray(vStamp);gl.drawArrays(gl.TRIANGLES,0,3);gl.blendEquation(gl.FUNC_ADD);if(fa)fadeA=0;if(fb)fadeB=0;if(cleaning)cleaning--}
 while(stamps.length){const n=Math.min(400,stamps.length/8);iStamp.data.set(stamps.slice(0,n*8));upload(iStamp,n);{const u=common(P.stamp,IDM);gl.uniform1f(u.uMW,MAPW)}gl.bindVertexArray(vStamp);gl.drawArraysInstanced(gl.TRIANGLE_STRIP,0,4,n);stamps.splice(0,n*8)}gl.disable(gl.BLEND);gl.enable(gl.DEPTH_TEST)}
function buildInst(){let n=0;const d=iStump.data;for(const l of lumps){if(l.w.open<.06||n>=iStump.cap)continue;const o=(.8+.2*smooth(.1,.5,l.w.open))*l.b.sc,p=toW(l.b,l.c),q=qmul(Q(l.b),l.q);d.set([...p,...q,l.s[0]*o,l.s[1]*o,l.s[2]*o,l.seed,1,1,1,0],n++*15)}iStump.n=n;if(n)upload(iStump,n);
 n=0;const g_=iGib.data;for(const g of gibs){if(n>=iGib.cap)break;g_.set([...g.p,...g.q,...g.s,g.seed,...g.c],n++*15)}iGib.n=n;if(n)upload(iGib,n);
 n=0;const e=iDrop.data;for(let i=0;i<DMAX;i++)if(D.l[i]>0){const k=i*3,j=n++*8;e[j]=D.x[k];e[j+1]=D.x[k+1];e[j+2]=D.x[k+2];e[j+3]=D.v[k];e[j+4]=D.v[k+1];e[j+5]=D.v[k+2];e[j+6]=D.s[i];e[j+7]=D.u[i]}iDrop.n=n;if(n)upload(iDrop,n);
 n=0;const fl=iFly.data;for(const f of flies){if(n>=64)break;fl.set([...f.p,...(f.land>0?[0,0,0]:f.v),.028,.5],n++*8)}iFly.n=n;if(n)upload(iFly,n);
 let v=0,ix=0;const S=6;for(const r of ropes){const n=r.n,M=(n-1)*2+1;if(v+M*S>ROPEV)break;const b0=v;let nx=0,ny=1,nz=0;const x=r.x,at=(i,c)=>x[clamp(i,0,n-1)*3+c];
  for(let k=0;k<M;k++){const i=k>>1,f=k&1?.5:0,pt=[0,0,0],tg=[0,0,0];for(let c=0;c<3;c++){const a=at(i-1,c),b=at(i,c),e=at(i+1,c),g=at(i+2,c);if(f){pt[c]=(-a+9*b+9*e-g)/16;tg[c]=e-b+(g-a)*.1}else{pt[c]=b;tg[c]=e-a}}
   const l=Math.hypot(...tg)||1;tg[0]/=l;tg[1]/=l;tg[2]/=l;let dt=nx*tg[0]+ny*tg[1]+nz*tg[2];nx-=tg[0]*dt;ny-=tg[1]*dt;nz-=tg[2]*dt;let q=Math.hypot(nx,ny,nz);if(q<.05){nx=tg[1];ny=-tg[0];nz=.01;q=Math.hypot(nx,ny,nz)||1}nx/=q;ny/=q;nz/=q;const bx=tg[1]*nz-tg[2]*ny,by=tg[2]*nx-tg[0]*nz,bz=tg[0]*ny-tg[1]*nx;
   const t=k/(M-1);let R=r.r;if(r.t==4)R*=1+.24*Math.sin(k*1.25+r.seed*20)+.1*Math.sin(k*.5+r.seed*40);else if(r.t==3)R*=k%4==0?1.75:.62;else if(r.t==0)R*=1+.2*Math.sin(k*2.1+r.seed*9);if(r.b)R*=1-.45*Math.sin(t*Math.PI)*(r.t<3?1:.3);else if(r.t!=4)R*=mix(1.1,r.t==3?.7:.22,t*t);else if(k==M-1)R*=.5;
   const c=r.c,rd=r.t<3?.55*t:.15;for(let s=0;s<S;s++){const a=s/S*TAU,ca=Math.cos(a),sa=Math.sin(a),X=nx*ca+bx*sa,Y=ny*ca+by*sa,Z=nz*ca+bz*sa,o=v*9;ropeD[o]=pt[0]+X*R;ropeD[o+1]=pt[1]+Y*R;ropeD[o+2]=pt[2]+Z*R;ropeD[o+3]=X;ropeD[o+4]=Y;ropeD[o+5]=Z;ropeD[o+6]=mix(c[0],.2,rd);ropeD[o+7]=mix(c[1],.01,rd);ropeD[o+8]=mix(c[2],.01,rd);v++}
   if(k)for(let s=0;s<S;s++){const a=b0+(k-1)*S+s,b=b0+(k-1)*S+(s+1)%S;ropeI[ix++]=a;ropeI[ix++]=b;ropeI[ix++]=a+S;ropeI[ix++]=b;ropeI[ix++]=b+S;ropeI[ix++]=a+S}}}
 ropeN=ix;if(ix){gl.bindVertexArray(null);gl.bindBuffer(gl.ARRAY_BUFFER,bRope);gl.bufferSubData(gl.ARRAY_BUFFER,0,ropeD,0,v*9);gl.bindVertexArray(vRope);gl.bindBuffer(gl.ELEMENT_ARRAY_BUFFER,bRopeI);gl.bufferSubData(gl.ELEMENT_ARRAY_BUFFER,0,ropeI,0,ix)}}
function propList(){const L=[];for(const b of toys.concat(crushers))L.push([b.toy,b.m,b.splat,b.hi,1]);
 for(const h of holds)if(h.kind=='pin'){const s=h.s,o=clamp(s[1]-.3,s[1]-1.3,.1);h.m=h.m||new Float32Array(16);m4rt(h.tilt,[s[0],o,s[2]],h.m);L.push([gPins[h.pc],h.m,0,0,1])}
 const tr=world.trap;if(tr){tr.m=tr.m||new Float32Array(16);m4rt(qmul(qaxis([0,1,0],tr.ang),qaxis([0,0,1],tr.th)),[tr.x,.12,tr.z],tr.m);L.push([gTrapBar,tr.m,0,0,1])}
 const s=world.sugar;if(s&&s.hp>0){const k=.4+.6*s.hp/100;s.m=s.m||new Float32Array(16);m4rt([0,0,0,1],[s.x,0,s.z],s.m);for(const i of[0,1,2,4,5,6,8,9,10])s.m[i]*=k;L.push([gSugar,s.m,0,0,1])}
 if(GEO.on)geoProps(L);if(LS.bulb){const p=LS.bulb,m=new Float32Array(16);m4rt(qfromTo([0,1,0],norm(sub([0,14,0],p))),p,m);L.push([gBulb,m,0,0,0])}return L}
const KINDID={eye:1,heart:2,stom:2,brain:2,venom:2,vert:3};
function partU(u,b){gl.uniformMatrix4fv(u.uM,false,b.m);const t=b.ant.tint;gl.uniform3f(u.uTint,t[0],t[1],t[2]);gl.uniform1f(u.uSplat,b.splat);gl.uniform1f(u.uSeed,b.seed);gl.uniform1f(u.uHi,b.hi);gl.uniform1f(u.uIn,b.inside||b.js.some(q=>q.cracked)?1:0);gl.uniform1i(u.uKind,KINDID[b.part.kind]||0);
 const w=b.wounds,n=w.length;gl.uniform1i(u.uNW,n);if(n){for(let i=0;i<n;i++){ant10.set(w[i].c,i*4);ant10[i*4+3]=w[i].r;ant20[i*2]=w[i].open>.1?w[i].open:0;ant20[i*2+1]=w[i].bl}gl.uniform4fv(u.uW,ant10);gl.uniform2fv(u.uWo,ant20)}}
function drawSolids(vp,depth){let u=common(depth?P.dPart:P.part,vp);if(!depth)gl.uniform1f(u.uAlpha,1);
 for(const b of bodies){if(!b.part||!b.part.g)continue;if(b.inside&&!shown(b))continue;if(depth&&b.br<.08)continue;if(depth)gl.uniformMatrix4fv(u.uM,false,b.m);else partU(u,b);gl.bindVertexArray(b.part.g.v);gl.drawElements(gl.TRIANGLES,b.part.g.n,b.part.g.t,0)}
 if(GEO.on)drawUnits(vp,depth);
 u=common(depth?P.dProp:P.prop,vp);gl.uniformMatrix4fv(u.uM,false,IDM);if(!depth){gl.uniform1f(u.uSplat,0);gl.uniform1f(u.uHi,0)}const sg=staticGeo(world.mapId);gl.bindVertexArray(sg.v);gl.drawElements(gl.TRIANGLES,sg.n,sg.t,0);
 for(const[g,m,s,h,sh]of PROPS){if(depth&&!sh)continue;gl.uniformMatrix4fv(u.uM,false,m);if(!depth){gl.uniform1f(u.uSplat,s);gl.uniform1f(u.uHi,h)}gl.bindVertexArray(g.v);gl.drawElements(gl.TRIANGLES,g.n,g.t,0)}
 common(depth?P.dLump:P.lump,vp);if(iStump.n){gl.bindVertexArray(vStump.v);gl.drawElementsInstanced(gl.TRIANGLES,vStump.n,vStump.t,0,iStump.n)}if(iGib.n){gl.bindVertexArray(vGib.v);gl.drawElementsInstanced(gl.TRIANGLES,vGib.n,vGib.t,0,iGib.n)}
 if(ropeN){common(depth?P.dRope:P.rope,vp);gl.bindVertexArray(vRope);gl.drawElements(gl.TRIANGLES,ropeN,gl.UNSIGNED_SHORT,0)}}
function render(dt){resize();for(const b of bodies)bodyMatrix(b);lightUpdate(dt);PROPS=propList();const m=world.map;
const S=GEO.on?clamp(cam.dist*.8,7.6,16):7.6,c=cam.tgt,tx=2*S/SMS,ld=LS.d,up=Math.abs(ld[1])>.98?[0,0,1]:[0,1,0];let LV=m4look(add(c,mul(ld,20)),c,up);const sx=dot([LV[0],LV[4],LV[8]],c),sy=dot([LV[1],LV[5],LV[9]],c);LV=m4look(mul(ld,20),[0,0,0],up);LV[12]=-Math.round(sx/tx)*tx;LV[13]=-Math.round(sy/tx)*tx;SM=m4mul(m4ortho(S,2,40),LV);
 VP=m4mul(m4persp(Math.atan(cam.tan)*2,cam.asp,.12,GEO.on?220:140),m4look(cam.eye,add(cam.eye,cam.F),[0,1,0]));
 gl.activeTexture(gl.TEXTURE0);drawMap(dt);buildInst();
 gl.bindTexture(gl.TEXTURE_2D,null);gl.bindFramebuffer(gl.FRAMEBUFFER,fSh);gl.viewport(0,0,SMS,SMS);gl.enable(gl.DEPTH_TEST);gl.depthMask(true);gl.clear(gl.DEPTH_BUFFER_BIT);gl.enable(gl.POLYGON_OFFSET_FILL);gl.polygonOffset(1.6,3);drawSolids(SM,true);gl.disable(gl.POLYGON_OFFSET_FILL);
 gl.bindTexture(gl.TEXTURE_2D,tSh);gl.bindFramebuffer(gl.FRAMEBUFFER,null);gl.viewport(0,0,cv.width,cv.height);gl.clearColor(...m.clear,1);gl.clear(gl.COLOR_BUFFER_BIT|gl.DEPTH_BUFFER_BIT);
 drawSolids(VP,false);let u=common(P.ground,VP);gl.uniform1f(u.uGS,m.gs);gl.uniform1i(u.uMat,m.mat);gl.uniform1i(u.uOut,m.out);gl.uniform1f(u.uW,world.W);gl.uniform1f(u.uMW,MAPW);gl.uniform1f(u.uTerOn,GEO.on?1:0);gl.bindVertexArray(vGround.v);gl.drawArrays(gl.TRIANGLE_STRIP,0,4);
 if(m.grass){common(P.grass,VP);gl.bindVertexArray(vGrass);gl.drawArraysInstanced(gl.TRIANGLE_STRIP,0,10,GN)}
 {const tw=bodies.filter(b=>b.part&&b.part.gt);if(tw.length){u=common(P.part,VP);gl.uniform1f(u.uAlpha,.42);gl.enable(gl.BLEND);gl.blendFunc(gl.SRC_ALPHA,gl.ONE_MINUS_SRC_ALPHA);gl.depthMask(false);for(const b of tw){partU(u,b);gl.uniform1i(u.uKind,0);gl.bindVertexArray(b.part.gt.v);gl.drawElements(gl.TRIANGLES,b.part.gt.n,b.part.gt.t,0)}gl.depthMask(true);gl.disable(gl.BLEND)}}
 if(iDrop.n){u=common(P.drop,VP);gl.uniform4f(u.uDC,0,0,0,0);gl.uniform1f(u.uStr,1);gl.bindVertexArray(vDrop);gl.drawArraysInstanced(gl.TRIANGLE_STRIP,0,4,iDrop.n)}
 if(iFly.n){u=common(P.drop,VP);gl.uniform4f(u.uDC,.02,.022,.018,1);gl.uniform1f(u.uStr,2.4);gl.bindVertexArray(vFly);gl.drawArraysInstanced(gl.TRIANGLE_STRIP,0,4,iFly.n)}
 u=common(P.sky,VP);gl.uniform3fv(u.uF,cam.F);gl.uniform2f(u.uA,cam.tan*cam.asp,cam.tan);gl.uniform1i(u.uSkyT,m.sky);gl.depthFunc(gl.LEQUAL);gl.bindVertexArray(vStamp);gl.drawArrays(gl.TRIANGLES,0,3);gl.depthFunc(gl.LESS);gl.bindVertexArray(null)}

// ---------------------------------------------------------------- screen effects: blood on the lens, blade trails
let lens=[];const trails=[];
hooks.lens=(p,amt)=>{if(!game.lens||game.state!='play')return;const d=len(sub(p,cam.eye)),R=cam.dist*1.05+1.5;if(d>R)return;const k=amt*Math.sqrt(1-d/R)*1.6;if(k<.18)return;const sp=proj(p),n=Math.round(k*7)+1;
 for(let i=0;i<n&&lens.length<46;i++){const near=sp&&Math.random()<.75,x=near?sp[0]+rnd(-1,1)*VW*.22*k:rnd(VW),y=near?sp[1]+rnd(-1,1)*VH*.18*k:rnd(VH*.85);lens.push({x,y,y0:y,r:rnd(5,26)*Math.min(1.7,k)*(VW>700?1.25:1),t:0,life:rnd(3,7),vy:rnd(3,18),a:rnd(.7,1),sd:rnd(9),sat:Array.from({length:rnd(5)|0},()=>{const a=rnd(TAU),d=rnd(1.3,2.4);return[Math.cos(a)*d,Math.sin(a)*d,rnd(.08,.22)]})})}}
function drawFx(dt){const k=fx.width/VW;fxc.setTransform(k,0,0,k,0,0);fxc.clearRect(0,0,VW,VH);const C=bloodGreen?[[96,150,40],[40,88,10]]:[[205,40,32],[120,6,4]];
 for(const s of lens){s.t+=dt;if(s.t>.35)s.y+=s.vy*dt*(1-s.t/s.life);const f=Math.pow(Math.max(0,1-s.t/s.life),1.2)*s.a,[o,c]=C;
  if(s.y>s.y0+2){fxc.fillStyle=`rgba(${o},${f*.7})`;fxc.beginPath();fxc.moveTo(s.x-s.r*.25,s.y0);fxc.quadraticCurveTo(s.x-s.r*.55,(s.y0+s.y)/2,s.x-s.r*.7,s.y);fxc.lineTo(s.x+s.r*.7,s.y);fxc.quadraticCurveTo(s.x+s.r*.55,(s.y0+s.y)/2,s.x+s.r*.25,s.y0);fxc.fill()}
  const g=fxc.createRadialGradient(s.x-s.r*.2,s.y-s.r*.25,s.r*.1,s.x,s.y,s.r*1.05);g.addColorStop(0,`rgba(${o},${f*.55})`);g.addColorStop(.7,`rgba(${c},${f*.92})`);g.addColorStop(1,`rgba(${c},${f*.98})`);fxc.fillStyle=g;
  fxc.beginPath();for(let i=0;i<=14;i++){const a=i/14*TAU,rr=s.r*(1+.13*Math.sin(a*3+s.sd)+.08*Math.sin(a*5+s.sd*2));i?fxc.lineTo(s.x+Math.cos(a)*rr,s.y+Math.sin(a)*rr*1.08):fxc.moveTo(s.x+rr,s.y)}fxc.fill();
  fxc.fillStyle=`rgba(${c},${f*.9})`;for(const d of s.sat){fxc.beginPath();fxc.arc(s.x+d[0]*s.r,s.y+d[1]*s.r,d[2]*s.r,0,TAU);fxc.fill()}}
 lens=lens.filter(s=>s.t<s.life);const now=performance.now();
 for(const p of ptr.values())if(p.kind=='swipe'){const pts=p.path.filter(q=>now-q[2]<240);if(pts.length<2)continue;fxc.lineCap='round';fxc.lineJoin='round';for(const[w,c]of[[10,'rgba(200,120,110,.5)'],[3.5,'rgba(130,8,6,.85)']]){fxc.strokeStyle=c;fxc.lineWidth=w;fxc.beginPath();pts.forEach((q,i)=>i?fxc.lineTo(q[0],q[1]):fxc.moveTo(q[0],q[1]));fxc.stroke()}}}

// ---------------------------------------------------------------- tasks
const TASKS=[['first','Rip off your first part'],['head','Pull the head off a living ant'],['spine','Pull a spine out by the head'],['heart','Tear out a beating heart'],['skull','Split a head open'],['organs','Pull 3 organs out of one bug'],
 ['eyes','Pop out both eyes of one bug'],['half','Tear a living bug in half'],['strip','Strip a bug of every part'],['fast','Strip a bug in under 45 seconds'],
 ['pinrip','Let a pinned ant tear its own leg off'],['pin3','Pin one bug down in 3 places'],['slice3','Slice 3 parts off with one swipe'],['crhead','Crush a head'],['crabd','Pop an abdomen'],['nolegs','Leave a bug alive with no legs'],
 ['headless','Watch a headless body keep walking'],['flip','Flip a bug onto its back'],['wall','Flick a bug into a wall'],['bleed','Let a bug bleed to death'],['carry','Watch an ant carry off a body part'],['trap','Catch a bug in the cellar mousetrap'],
 ['bitten','Get bitten'],['soldier','Kill a soldier'],['queen','Kill a queen'],['beetle','Kill a beetle'],['mosq','Ground a mosquito by ripping a wing off'],['parts','Rip off 200 parts',200],['kills','Kill 50 bugs',50],['maps','Play on all 4 maps',4],
 ['wave5','Survive 5 waves in Swarm'],['wave10','Survive 10 waves in Swarm'],['combo','Reach a x6 combo in Swarm'],['geowar','Declare a war in Geography'],['geonest','Destroy an enemy nest'],['geowin','Win Geography as any colony']];
let prog=store.get('tasks',{});const goal=id=>(TASKS.find(t=>t[0]==id)||[0,0,1])[2]||1,doneN=()=>TASKS.filter(t=>(prog[t[0]]||0)>=(t[2]||1)).length;
function task(id,v=1,set=false){if(game.state=='menu')return;const g=goal(id),was=prog[id]||0;if(was>=g)return;prog[id]=set?Math.max(was,v):was+v;store.set('tasks',prog);if(prog[id]>=g){toast(TASKS.find(t=>t[0]==id)[1]);sfx('chime');tasksCount()}}
hooks.task=task;
function tasksCount(){const n=doneN();$('tasksN').textContent=n;$('tasksMN').textContent=n+' of '+TASKS.length}
function showTasks(){$('tlist').innerHTML=TASKS.map(([id,t,g=1])=>{const p=Math.min(g,prog[id]||0);return`<li class="${p>=g?'done':''}"><i></i><span>${t}</span>${g>1?`<small>${p} / ${g}</small>`:''}</li>`}).join('');$('tasksSum').textContent=doneN()+' of '+TASKS.length+' done';$('tasks').hidden=false}
let toastT=0;function toast(t){$('toastT').textContent=t;$('toast').classList.add('on');clearTimeout(toastT);toastT=setTimeout(()=>$('toast').classList.remove('on'),2800)}

// ---------------------------------------------------------------- notes, card
let noteT=0;function note(t,sub='',cls=''){const n=$('note');n.className=cls;n.textContent=t;if(sub){const s=document.createElement('small');s.textContent=sub;n.append(s)}requestAnimationFrame(()=>n.classList.add('on'));clearTimeout(noteT);noteT=setTimeout(()=>n.classList.remove('on'),cls=='small'?900:1500)}
let hintT=0;function hint(t,ms=4200){$('hint').textContent=t;$('hint').classList.add('on');clearTimeout(hintT);hintT=setTimeout(()=>$('hint').classList.remove('on'),ms)}
const hull=pts=>{pts.sort((a,b)=>a[0]-b[0]||a[1]-b[1]);const c=(o,a,b)=>(a[0]-o[0])*(b[1]-o[1])-(a[1]-o[1])*(b[0]-o[0]),h=q=>{const s=[];for(const p of q){while(s.length>1&&c(s[s.length-2],s[s.length-1],p)<=0)s.pop();s.push(p)}s.pop();return s};return[...h(pts),...h(pts.slice().reverse())]};
function stateOf(a){if(!a)return'';if(!a.alive)return{bleed:'Bled out',crushed:'Crushed',headless:'Dead',halved:'Dead',heart:'Heart ripped out',brain:'Brain gone',spine:'Spine pulled',war:'Killed in battle'}[a.cause]||'Dead';if(a.air)return'Flying';if(!a.headOn)return'Headless';if(a.b[ROOT].as.pinH)return'Pinned';if(a.dying>0)return'Dying';if(a.hp<a.hp0*.35)return'Bleeding out';if(a.nl==0)return'Crawling';if(a.off)return'Hurt';return a.mood==1?'Scared':a.mood==2?'Angry':a.mood==4?'Carrying':'Calm'}
let chartKey='';function drawChart(force){const a=focus,key=a?a.id+'|'+a.off+'|'+stateOf(a)+'|'+a.j.filter(j=>j&&j.cracked).length:'';if(key===chartKey&&!force)return;chartKey=key;const sp=a?a.sp:SPC.ant,E=sp.ext;
 const c=$('chart'),k=2,cw=c.clientWidth||96,ch=c.clientHeight||74;c.width=cw*k;c.height=ch*k;const g=c.getContext('2d');g.scale(k,k);const s=Math.min(cw/(E[1]-E[0]+.3),ch/(E[3]-E[2]+.3));g.translate(cw/2-(E[0]+E[1])/2*s,ch/2-(E[2]+E[3])/2*s);g.lineJoin='round';
 for(const p of sp.chart){const j=a&&a.j[p.i],off=j&&j.off;g.beginPath();p.h.forEach((q,i)=>{const x=q[0]*s,y=q[1]*s;i?g.lineTo(x,y):g.moveTo(x,y)});g.closePath();if(off){g.strokeStyle='#e0261a';g.lineWidth=1;g.setLineDash([2,2]);g.stroke()}else{g.setLineDash([]);g.fillStyle=p.z==2?'#b9a28a':'#efe3d3';g.globalAlpha=a&&!a.alive?.45:1;g.fill();g.globalAlpha=1;if(j&&j.cracked){g.strokeStyle='#e0261a';g.lineWidth=2;g.stroke()}}}
 $('cnt').textContent=a?a.off:0;$('tot').textContent=sp.n;$('kind').textContent=a?a.T.name:'';$('state').textContent=stateOf(a)}

// ---------------------------------------------------------------- what happens on events
hooks.rip=(a,j,cause,live)=>{if(game.state!='play'||cause=='bite'||cause=='war')return;const k=j.part.kind;task('first');task('parts');if(cause=='self')task('pinrip');
 if(INSIDE.has(k)){a.organs=(a.organs||0)+(k=='vert'?0:1);if(a.organs>=3)task('organs')}
 if(k=='heart'){task('heart');note(live||a.alive?'Heart torn out':'Heart out','still beating','')}
 else if(k=='brain'&&cause!='burst')note('Brain out','','small');
 else if(live&&j.c===a.b[a.R.hd]&&cause=='pull'&&a.xj.some(q=>q.type=='fused'&&q.p===j.c&&!q.off)){note('Head pulled','the spine is coming with it')}
 else if(live&&k=='head'&&j.type!='seam'){task('head');note('Decapitated')}
 else if(j.type=='seam'&&k=='head'){task('skull');note('Skull split')}
 else if(live&&(k=='pet'||k=='abd'||(j.type=='seam'&&k=='body'))){task('half');note('Torn in half')}
 else if(k=='wing'&&a.T.sp=='mosq'){task('mosq');if(cause!='burst')note('Wing off','it can\'t fly','small')}
 else if(cause!='burst')note(j.part.label+' off','','small');
 if(k=='vert'&&!a.spineDone){const sp=a.b.filter(b=>b&&b.part.kind=='vert'&&b.as===a.b[a.R.hd]?.as).length;if(sp>=a.sp.parts.filter(p=>p.kind=='vert').length){a.spineDone=1;task('spine');note('Spine pulled out','','gold')}}
 if(a.R.eyes.length&&a.R.eyes.every(i=>a.j[i].off)&&!a.eyesDone){a.eyesDone=1;task('eyes')}
 if(a.off>=a.sp.n&&!a.stripped){a.stripped=true;task('strip');const t=time-a.t0;if(t<45)task('fast');const b=store.get('best',null),nb=b===null||t<b;if(nb)store.set('best',t);note('Stripped',`All ${a.sp.n} parts in ${fmt(t)}${nb?' · new best':''}`,'gold')}
 if(focus!==a&&game.mode=='play')focus=a;scoreEvt(a,k=='head'?30:k=='pet'||k=='abd'?40:10)};
hooks.kill=(a,cause)=>{GEO.on&&geoKill(a,cause);if(game.state!='play')return;task('kills');if(a.type=='soldier')task('soldier');if(a.type=='beetle')task('beetle');if(a.type=='queen'){task('queen');note('Queen down','','gold')}if(cause=='bleed'){task('bleed');if(a===focus)note('Bled out')}
 scoreEvt(a,a.type=='queen'?400:a.type=='soldier'||a.type=='beetle'?100:50,true)};
hooks.crush=(a,k,src,live)=>{if(game.state!='play')return;if(k=='head'){task('crhead');note(src=='trap'?'Snap':'Splat')}else if(k=='abd'){task('crabd');note('Popped')}else if(k=='body')note('Flattened');if(src=='trap')task('trap')};
hooks.flip=a=>task('flip');hooks.wall=(a,v)=>{if(a.flicked&&time-a.flicked<1.6)task('wall')};
hooks.bite=(h,a)=>{for(const P of ptr.values())if(P.hold===h){P.kind='none';P.hold=null;dropRing(P)}unhold(h);const f=$('flash');f.classList.add('on');setTimeout(()=>f.classList.remove('on'),60);shake=Math.max(shake,.7);
 try{navigator.vibrate&&navigator.vibrate([60,40,90])}catch{}sfx('bite',{gain:1});sfx('chirp',{gain:.8});note('Bitten');hint(a.type=='beetle'?'Beetles bite while they still have mandibles. Rip them off first.':'Soldiers bite while they still have jaws. Rip the jaws off first.',3200);task('bitten');const S=game.swarm;if(S){S.combo=1;S.score=Math.max(0,S.score-50)}};
const fmt=s=>Math.floor(s/60)+':'+String(Math.floor(s%60)).padStart(2,'0');

// ---------------------------------------------------------------- swarm
function scoreEvt(a,pts,kill){const S=game.swarm;if(!S||game.mode!='swarm'||!a.wave)return;if(S.comboT>0)S.combo=Math.min(8,S.combo+(kill?1:.34));S.comboT=1.8;const c=Math.floor(S.combo);S.score+=pts*c;if(c>=6)task('combo');if(kill){S.kills++;if(c>=2)note('+'+pts*c,'x'+c+' combo','gold')}S.slowM=Math.min(1,S.slowM+(kill?.25:.05))}
function waveList(n){const L=[];for(let i=0;i<3+Math.floor(n*1.5);i++)L.push('worker');const ins=(t,k)=>{for(let i=0;i<k;i++)L.splice(rnd(L.length+1)|0,0,t)};ins('soldier',n>=2?Math.floor(n/2):0);ins('mosquito',n>=3?Math.floor((n-1)/2):0);ins('beetle',n>=4?Math.floor((n-2)/3):0);if(n%4==0)L.push('queen');return L}
const active=a=>a.alive&&a.headOn&&a.nl>=2&&a.hp>a.hp0*.14&&!(a.dying>0);
function swarmTick(dt){const S=game.swarm,sg=world.sugar;S.comboT-=dt;if(S.comboT<0)S.combo=1;
 if(slow){S.slowM-=dt/(4*ts);if(S.slowM<=0){S.slowM=0;setSlow(false)}}else S.slowM=Math.min(1,S.slowM+dt/22);$('slowB').style.setProperty('--m',S.slowM);
 if(S.breakT>0){S.breakT-=dt;if(S.breakT<=0){S.wave++;world.wave=S.wave;S.toSpawn=waveList(S.wave);S.spawnT=.5;note('Wave '+S.wave,S.wave==1?'Keep them off the sugar':S.toSpawn.includes('queen')?'The queen is coming':'','gold');sfx('wave')}}
 else{S.spawnT-=dt;const live=ants.filter(a=>a.alive&&a.wave==S.wave).length;if(S.toSpawn.length&&S.spawnT<=0&&live<(MOBILE?7:11)){S.spawnT=Math.max(.45,1.5-S.wave*.08);const n=world.map.holes.length;spawnFrom(rnd(n)|0,S.toSpawn.shift(),{wave:S.wave})}
  if(!S.toSpawn.length&&!ants.some(a=>a.wave==S.wave&&active(a))){S.breakT=4;const b=100*S.wave;S.score+=b;note('Wave '+S.wave+' cleared','+'+b,'gold');if(S.wave>=5)task('wave5');if(S.wave>=10)task('wave10');S.cleared=S.wave}}
 for(const a of ants)if(a.alive&&a.wave&&!a.crip&&(a.nl<2||!a.headOn)){a.crip=1;scoreEvt(a,25)}
 world.heart=sg.hp<35?(35-sg.hp)/35:0;if(sg.hp<=0&&game.state=='play')gameOver();
 $('wave').textContent=S.breakT>0&&S.wave==0?'Get ready':'Wave '+Math.max(1,S.wave);$('score').textContent=S.score.toLocaleString();const bar=$('sbar');bar.firstChild.style.width=Math.max(0,sg.hp)+'%';bar.classList.toggle('low',sg.hp<35);
 $('combo').textContent=S.combo>=2?'x'+Math.floor(S.combo)+' combo':sg.hp<35?'The sugar is nearly gone':'Protect the sugar'}
function gameOver(){game.state='over';const S=game.swarm,b=store.get('swarmBest',{wave:0,score:0}),nb=S.score>b.score;if(nb)store.set('swarmBest',{wave:S.cleared||0,score:S.score});setSlow(false);world.heart=0;
 $('oWave').textContent=S.cleared||0;$('oScore').textContent=S.score.toLocaleString();$('oKills').textContent=S.kills;$('oBest').textContent=nb?'New best score.':'Best: '+b.score.toLocaleString()+' points, wave '+b.wave+'.';$('overT').textContent=['They carried it off crumb by crumb.','The colony feeds tonight.','Every grain, gone.'][rnd(3)|0];$('over').hidden=false;sfx('wave',{rate:.6});bestLine()}
function bestLine(){const b=store.get('swarmBest',null);$('bestS').textContent=b?'Best: wave '+b.wave+' · '+b.score.toLocaleString():'No best yet'}

// ---------------------------------------------------------------- world setup
function spawnFrom(i,type,o={}){const m=world.map,sa=m.spawnAt&&m.spawnAt[i];let a;
 if(sa){a=spawnAnt(sa[0],sa[1],sa[2],{type,...o,nocol:1});a.tgt=[sa[0]+Math.cos(sa[2])*3,sa[1]-Math.sin(sa[2])*3]}
 else{const h=m.holes[i];a=spawnAnt(h[0],h[1],Math.atan2(h[1],-h[0])+rnd(-.6,.6),{type,...o,emerge:1,y:-1.15*TYPES[type].sc});a.tgt=pickTarget()}a.idle=0;return a}
function placeAnt(type){let x,z,k=0;do{[x,z]=pickTarget();k++}while(k<40&&(ants.some(a=>Math.hypot(a.b[ROOT].px-x,a.b[ROOT].pz-z)<2.8)||toys.some(t=>Math.hypot(t.px-x,t.pz-z)<2.4)||(world.trap&&Math.hypot(world.trap.x-x,world.trap.z-z)<2.6)));return spawnAnt(x,z,rnd(TAU),{type})}
function resetWorld(){bodies=[];asms=[];ants=[];lumps=[];gibs=[];ropes=[];emits=[];stamps=[];holds=[];toys=[];crushers=[];flies=[];puddles=[];D.l.fill(0);lens=[];clearMap=1;cleaning=0;focus=null;for(const p of ptr.values()){p.kind='none';dropRing(p)}world.sugar=null;world.heart=0;world.wave=0;shake=0;hitStop=0}
function loadMap(id){if(!MAPDEF[id].geo)game.map=id;if(MAPDEF[id].geo){W=GEOW;MAPW=GEOW*2+4}else{store.set('map',id);W=9;MAPW=22}world.W=W;world.mapId=id;const m=MAPDEF[id];world.map=m;resetWorld();const gk=m.geo?GEOW:0;if(grassFor!==gk){grassFor=gk;plantGrass(gk)}world.cyl=m.cyl.slice();world.box=m.box.slice();world.holes=m.holes.filter((h,i)=>!(m.spawnAt&&m.spawnAt[i]));world.dents=m.mat==0;
 world.trap=m.trap?{x:m.trap[0],z:m.trap[1],ang:m.trap[2],state:0,t:0,th:Math.PI}:null;makeToys(m);startAmb(m.ambience);document.documentElement.style.setProperty('--v',m.vign);
 for(const b of $('maps').children)b.setAttribute('aria-pressed',b.dataset.m==id)}
function startGame(mode,pick){audioOn();geoOff();game.mode=mode;world.mode=mode=='swarm'?'swarm':mode=='geo'?'geo':'play';loadMap(mode=='geo'?'geo':game.map);game.state='play';setSlow(false);cam.zoom=1;document.body.classList.toggle('geo',mode=='geo');$('hint').classList.remove('on');
 for(const id of['menu','pause','over','gover','gpick'])$(id).hidden=true;$('hud').hidden=false;$('card').hidden=mode!='play';$('swarm').hidden=mode!='swarm';$('geo').hidden=mode!='geo';for(const id of['spawnB','burstB','cleanB'])$(id).hidden=mode!='play';$('slowB').style.setProperty('--mo',mode=='swarm'?1:0);
 if(mode!='geo'){const seen=new Set(store.get('seen',[]));seen.add(game.map);store.set('seen',[...seen]);task('maps',seen.size,true)}
 if(mode=='swarm'){world.sugar={x:0,z:0,r:.85,hp:100};game.swarm={wave:0,score:0,combo:1,comboT:0,toSpawn:[],spawnT:0,breakT:2.5,slowM:1,kills:0,cleared:0};note('Swarm','Ants march on the sugar. Stop them.','gold')}
 else if(mode=='geo'){game.swarm=null;geoBuildHud(pick??GEO.player);geoInit(pick??GEO.player);focus=null;note('Geography','Lead the '+GCOL[GEO.player].name.toLowerCase(),'gold')}
 else{game.swarm=null;for(const t of['worker','worker','soldier','worker','worker','worker','soldier','worker','worker','worker'])placeAnt(t);focus=ants[0];game.refill=3}
 setTool(tool,!!store.get('hints',{})[tool]);if(mode=='geo'&&!store.get('geoHint')){store.set('geoHint',1);hint(MOBILE?'Drag the ground to move around. Pinch to zoom. Bugs near the middle of the screen can be torn apart.':'Drag the ground or use W A S D to move. Scroll to zoom. Bugs near the middle of the screen can be torn apart.',6500)}drawChart(true)}
function geoBuildHud(pl){GEO.player=pl;$('gcols').innerHTML=GCOL.map((c,i)=>`<div class="gc" id="gc${i}" style="--c:${c.css}"><span class="dot"></span><b>${c.name}${i==pl?'<em>You</em>':''}</b><small class="st"></small><span class="nums"><i class="p">0</i> bugs · <i class="f">0</i> food · <i class="t">0%</i> land</span><i class="hb"><i class="h"></i></i><button class="w" data-c="${i}">Declare war</button></div>`).join('')+'<ul id="glog" class="np"></ul>';
 for(const b of $('gcols').querySelectorAll('button.w'))b.addEventListener('click',()=>{audioOn();geoToggleWar(+b.dataset.c)});
 const D=GCOL[pl];for(const t of[0,1]){const b=$('gb'+t);b.innerHTML=`+ ${t?'Soldier':'Worker'}<small>${D.st[t].cost}</small>`;b.title=`Breed one of your ${D.tn[t]} for ${D.st[t].cost} food`}
 for(const b of $('gord').querySelectorAll('button[data-t]')){const t=+b.dataset.t;b.textContent='Attack '+GCOL[t].name.toLowerCase()}}
function toMenu(){geoOff();document.body.classList.remove('geo');for(const id of['gover','gpick','geo'])$(id).hidden=true;game.state='menu';world.mode='menu';game.swarm=null;setSlow(false);$('hud').hidden=true;$('pause').hidden=true;$('over').hidden=true;$('menu').hidden=false;loadMap(game.map);for(let i=0;i<3;i++)placeAnt(i==2?'soldier':'worker');bestLine();tasksCount()}
function pause(on){if(on&&game.state=='play'){game.state='pause';$('pause').hidden=false}else if(!on&&game.state=='pause'){game.state='play';$('pause').hidden=true}}

// ---------------------------------------------------------------- input
const ptr=new Map(),rings=new Map();const camCount=()=>[...ptr.values()].filter(p=>p.kind=='cam').length;let pinch=0,hov=null;
const toRel=e=>{const r=cv.getBoundingClientRect();return[e.clientX-r.left,e.clientY-r.top]};
function focusOn(b){if(b&&b.ant&&game.mode=='play'){focus=b.ant}}
function pinNear(x,y){let best=null,bd=30;for(const h of holds)if(h.kind=='pin'){const s=proj([h.s[0],clamp(h.s[1]-.3,h.s[1]-1.3,.1)+1.33,h.s[2]]);if(!s)continue;const d=Math.hypot(s[0]-x,s[1]-y);if(d<bd){bd=d;best=h}}return best}
function trapAt(x,y){const tr=world.trap;if(!tr)return false;const g=groundAt(x,y);if(!g)return false;const dx=g[0]-tr.x,dz=g[2]-tr.z,co=Math.cos(tr.ang),si=Math.sin(tr.ang),u=dx*co-dz*si,v=dx*si+dz*co;return Math.abs(u)<1.25&&Math.abs(v)<.65}
function dropRing(P){const r=rings.get(P);if(r){r.remove();rings.delete(P)}}
function ring(P,x,y,prog,label){let r=rings.get(P);if(!r){r=document.createElement('div');r.className='ring';r.innerHTML='<svg viewBox="0 0 100 100" width="100" height="100" aria-hidden="true"><circle cx="50" cy="50" r="43"/><circle class="p" cx="50" cy="50" r="43" pathLength="100"/></svg><span></span>';$('rings').append(r);rings.set(P,r);r.lastChild.textContent=label}
 r.style.transform=`translate(${clamp(x,52,VW-52)-50}px,${y-50}px)`;r.querySelector('.p').style.strokeDashoffset=100-prog*100}
cv.addEventListener('pointerdown',e=>{if(game.state!='play')return;e.preventDefault();audioOn();try{cv.setPointerCapture(e.pointerId)}catch{}$('spawnMenu').hidden=true;
 const[x,y]=toRel(e),touch=e.pointerType!='mouse',now=performance.now(),P={x,y,x0:x,y0:y,t0:now,lt:now,touch,kind:'cam',path:[[x,y,now]],cut:new Set(),n:0};ptr.set(e.pointerId,P);
 if(e.button===1||e.button===2)return;
 if(touch&&[...ptr.values()].some(q=>q!==P&&q.kind!='grab'&&q.kind!='none')){for(const q of ptr.values())if(q.kind!='grab'&&q.kind!='none')q.kind='cam';pinchStart();return}
 if(tool=='slice'){P.kind='swipe';return}
 if(tool=='crush'){P.kind='tapc';return}
 if(tool=='pin'){const pn=pinNear(x,y);if(pn){unhold(pn);sfx('click',{at:pn.s});P.kind='none';return}}
 const h=pick(x,y,touch);
 if(h){focusOn(h.b);if(tool=='rip'){wake(h.b.as);P.hold=hold(h.b,toL(h.b,h.p),'hand');P.pl=h.p.slice();P.kind='grab';$('hint').classList.remove('on');return}
  if(tool=='pin'){pinAt(h.b,h.p);P.kind='none';const a=h.b.ant;if(a&&a.pins>=3)task('pin3');return}
  if(tool=='flick'){flick(h.b,h.p,norm(add(cam.F,[0,.14,0])));P.kind='none';return}}
 if(trapAt(x,y)){trapSnap();P.kind='none';return}
 P.kind='tap'});
function pinchStart(){const c=[...ptr.values()].filter(p=>p.kind=='cam');if(c.length==2)pinch=Math.hypot(c[0].x-c[1].x,c[0].y-c[1].y)}
function drag(P){const g=P.hold;if(!g)return;const d=rayAt(P.x,P.y),o=cam.eye,t=dot(sub(P.pl,o),cam.F)/dot(d,cam.F);let p=mad(o,d,t);if(p[1]<.07){const k=(o[1]-.07)/(o[1]-p[1]);p=lerp3(o,p,clamp(k,0,1))}const L=world.W-.3;g.t=[clamp(p[0],-L,L),clamp(p[1],.07,5),clamp(p[2],-L,L)]}
function segDist(ax,ay,bx,by,cx,cy,dx,dy){const d1x=bx-ax,d1y=by-ay,d2x=dx-cx,d2y=dy-cy,den=d1x*d2y-d1y*d2x;if(Math.abs(den)>1e-9){const s=((cx-ax)*d2y-(cy-ay)*d2x)/den,t=((cx-ax)*d1y-(cy-ay)*d1x)/den;if(s>=0&&s<=1&&t>=0&&t<=1)return[0,t]}
 const pd=(px,py,ux,uy,vx,vy)=>{const wx=vx-ux,wy=vy-uy,l=wx*wx+wy*wy||1,t=clamp(((px-ux)*wx+(py-uy)*wy)/l,0,1);return[Math.hypot(px-ux-wx*t,py-uy-wy*t),t]};
 let b=pd(ax,ay,cx,cy,dx,dy),q=pd(bx,by,cx,cy,dx,dy);if(q[0]<b[0])b=q;q=pd(cx,cy,ax,ay,bx,by);if(q[0]<b[0])b=[q[0],0];q=pd(dx,dy,ax,ay,bx,by);if(q[0]<b[0])b=[q[0],1];return b}
const THIN=new Set(['legU','legL','foot','ant','mand','palp','prob','halt']);
function cutSeg(P,x0,y0,x1,y1,spd){const dw=norm(add(mul(cam.R,x1-x0),mul(cam.U,-(y1-y0)))),dir=add(dw,[0,.35,0]);let n=0,g=0;
 for(const a of ants)for(const j of a.j){if(!j||j.off||P.cut.has(j)||j.type=='embed'&&!shown(j.c)||j.type=='seam')continue;const c=j.c,k=j.part.kind,thin=THIN.has(k),A=toW(c,[0,0,0]),B=toW(c,thin?j.part.far:mul(j.part.com,k=='eye'?1:.7)),a2=proj(A),b2=proj(B);if(!a2||!b2)continue;
  const[dd,u]=segDist(x0,y0,x1,y1,a2[0],a2[1],b2[0],b2[1]);if(dd>(thin?11:18))continue;P.cut.add(j);if(spd>=.32*Math.sqrt(j.K.t*a.tough)){rip(j,dir,1.6,n>0,'slice');n++}else{crack(j);j.tear=Math.min(.9,j.tear+.45);gash(c,lerp3(A,B,u),dw);g++}}
 for(const b of bodies){if(!b.part||P.cut.has(b)||!(b.part.kind=='body'||b.part.kind=='head'||b.part.kind=='abd'||INSIDE.has(b.part.kind)&&shown(b)))continue;const ax=[1,0,0],A=toW(b,mad(b.part.com,ax,-.35)),B=toW(b,mad(b.part.com,ax,.35)),a2=proj(A),b2=proj(B);if(!a2||!b2)continue;
  const[dd,u]=segDist(x0,y0,x1,y1,a2[0],a2[1],b2[0],b2[1]);if(dd>24*b.sc)continue;P.cut.add(b);gash(b,lerp3(A,B,u),dw);g++}
 if(n||g){sfx('swish',{gain:1});P.n+=n;if(P.n>=3)task('slice3');shake=Math.max(shake,.15)}}
cv.addEventListener('pointermove',e=>{const P=ptr.get(e.pointerId);const[x,y]=toRel(e);if(!P){if(e.pointerType=='mouse')hov=[x,y];return}const now=performance.now(),dx=x-P.x,dy=y-P.y;
 if(P.kind=='grab'){P.x=x;P.y=y;drag(P);return}
 if(P.kind=='swipe'){const l=Math.hypot(dx,dy);if(l>3){const spd=l/Math.max(4,now-P.lt);cutSeg(P,P.x,P.y,x,y,spd);P.path.push([x,y,now]);if(P.path.length>40)P.path.shift();P.x=x;P.y=y;P.lt=now}return}
 if((P.kind=='tap'||P.kind=='tapc')&&Math.hypot(x-P.x0,y-P.y0)>10)P.kind=GEO.on&&camCount()==0?'pan':'cam';
 if(P.kind=='pan'){const a=groundAt(P.x,P.y),b=groundAt(x,y);P.x=x;P.y=y;if(a&&b){const L=GEOW-2;cam.tgt=[clamp(cam.tgt[0]+a[0]-b[0],-L,L),.5,clamp(cam.tgt[2]+a[2]-b[2],-L,L)]}return}
 if(P.kind!='cam'){P.x=x;P.y=y;return}P.x=x;P.y=y;const n=Math.max(1,camCount()),s=.0062*(MOBILE?1.15:1)/n;cam.yaw-=dx*s;cam.pitch+=dy*s*.8;cam.vy=mix(cam.vy,-dx*s*60,.35);cam.vp=mix(cam.vp,dy*s*48,.35);
 if(n==2){const c=[...ptr.values()].filter(p=>p.kind=='cam'),d=Math.hypot(c[0].x-c[1].x,c[0].y-c[1].y);if(pinch>10)cam.zoom=clamp(cam.zoom*pinch/d,.45,ZMAX());pinch=d}});
const end=e=>{const P=ptr.get(e.pointerId);if(!P)return;ptr.delete(e.pointerId);dropRing(P);if(P.hold){unhold(P.hold);P.hold=null}
 if(P.kind=='tapc'&&performance.now()-P.t0<500&&game.state=='play'){if(trapAt(P.x0,P.y0)){trapSnap();return}const h=pick(P.x0,P.y0,P.touch),g=h?C3(h.b):groundAt(P.x0,P.y0);if(g){dropCrusher(g[0],g[2]);hint(`Grab the ${CRUSH[world.map.crusher].label.toLowerCase()} with Rip to lift it and drop it again.`,2600)}}pinch=0};
for(const t of['pointerup','pointercancel','lostpointercapture'])cv.addEventListener(t,end);
const ZMAX=()=>GEO.on?3.6:1.7;
cv.addEventListener('wheel',e=>{e.preventDefault();cam.zoom=clamp(cam.zoom*Math.exp(e.deltaY*.0012),.45,ZMAX())},{passive:false});
cv.addEventListener('contextmenu',e=>e.preventDefault());for(const t of['gesturestart','gesturechange','dblclick'])document.addEventListener(t,e=>e.preventDefault(),{passive:false});
document.addEventListener('touchmove',e=>{if(e.target===cv)e.preventDefault()},{passive:false});

// ---------------------------------------------------------------- buttons
const HINTS={rip:'Drag a body part to pull it off. Drag empty ground to turn the camera.',slice:'Swipe fast across legs, feelers or necks to cut them. Two fingers turn the camera.',pin:'Tap a part to pin it down. A pinned ant will tear itself free. Tap a pin head to pull it out.',
 crush:'Tap to drop something heavy. Heads and abdomens burst.',flick:'Tap a part to flick it hard. Flick ants into the walls.'};
function setTool(t,quiet){tool=t;for(const k of['rip','slice','pin','crush','flick'])$('t_'+k).setAttribute('aria-pressed',k==t);if(quiet)return;const seen=store.get('hints',{});if(!seen[t]){seen[t]=1;store.set('hints',seen)}hint(HINTS[t].replace('Two fingers turn the camera.',MOBILE?'Two fingers turn the camera.':'Right-drag turns the camera.'))}
function setSlow(v){slow=v;$('slowB').setAttribute('aria-pressed',v)}
function setMute(v){muted=v;store.set('mute',v);$('snd').setAttribute('aria-pressed',!v);$('snd').setAttribute('aria-label',v?'Sound off':'Sound on');$('snd').style.opacity=v?.5:1;if(master)master.gain.value=v?0:.9}
function setGreen(v){bloodGreen=v;store.set('green',v);$('bloodM').style.setProperty('--b',v?'#7c9a1a':'#b3120a');$('bloodM').lastChild.textContent=v?'Green blood':'Red blood';$('bloodP').textContent='Blood colour: '+(v?'green':'red')}
function setLens(v){game.lens=v;store.set('lens',v);$('lensM').setAttribute('aria-pressed',v);if(!v)lens=[]}
function spawnType(t){if(game.mode!='play'||game.state!='play')return;const a=spawnFrom(rnd(world.map.holes.length)|0,t);focus=a;$('spawnMenu').hidden=true;note(TYPES[t].name,'crawls out','small')}
function doBurst(){const a=ants.includes(focus)&&focus.off<focus.sp.n?focus:ants.find(a=>a.off<a.sp.n);if(!a)return;focus=a;burst(a);a.stripped=true;note('Burst');lensBurst()}
const lensBurst=()=>{const T=focus&&C3(focus.b[ROOT]);if(T)hooks.lens(T,1.4)};
function clean(){for(const a of ants.filter(a=>!a.alive))removeAnt(a);removeBodies(b=>b.ant&&b.as!==b.ant.b[ROOT].as||!!b.crusher);holds=holds.filter(h=>h.kind!='pin');ropes=ropes.filter(r=>r.b);gibs=[];D.l.fill(0);stamps=[];puddles=[];cleaning=32;flies=[];lens=[];for(const b of bodies)b.splat=0;
 if(!ants.length)placeAnt('worker');if(!ants.includes(focus))focus=ants[ants.length-1];note('All clean','','small')}
const on=(id,f)=>$(id).addEventListener('click',e=>{audioOn();f(e)});
for(const k of['rip','slice','pin','crush','flick'])on('t_'+k,()=>setTool(k));
on('spawnB',()=>{$('spawnMenu').hidden=!$('spawnMenu').hidden});for(const b of $('spawnMenu').children)b.addEventListener('click',()=>{audioOn();spawnType(b.dataset.t)});
on('burstB',doBurst);on('slowB',()=>{if(game.swarm&&!slow&&game.swarm.slowM<.15)return;setSlow(!slow)});on('cleanB',clean);on('snd',()=>setMute(!muted));on('pauseB',()=>pause(true));on('resumeB',()=>pause(false));on('restartB',()=>startGame(game.mode,GEO.player));on('menuB',toMenu);on('menuO',toMenu);on('againB',()=>startGame('swarm'));
on('tasksB',showTasks);on('tasksM',showTasks);on('tasksP',showTasks);on('tasksX',()=>{$('tasks').hidden=true});on('bloodM',()=>setGreen(!bloodGreen));on('bloodP',()=>setGreen(!bloodGreen));on('lensM',()=>setLens(!game.lens));
for(const b of $('modes').children)b.addEventListener('click',()=>{audioOn();if(b.dataset.mode=='geo')$('gpick').hidden=false;else startGame(b.dataset.mode)});
$('gpickL').innerHTML=GCOL.map((c,i)=>`<button data-c="${i}" style="--c:${c.css}"><i></i><b>${c.name}</b><span>${c.blurb}</span></button>`).join('');
for(const b of $('gpickL').children)b.addEventListener('click',()=>startGame('geo',+b.dataset.c));
on('gpickX',()=>{$('gpick').hidden=true});on('gAgain',()=>startGame('geo',GEO.player));on('gMenu',toMenu);
on('gauto',()=>{const c=GEO.cols[GEO.player];c.auto=!c.auto;geoHud(true)});on('gb0',()=>geoBuy(0));on('gb1',()=>geoBuy(1));on('gAccept',()=>{const o=GEO.offer;if(o!=null)declare(GEO.cols[GEO.player],GEO.cols[o],false)});on('gIgnore',()=>{GEO.offer=null;geoHud(true)});
$('gord').addEventListener('click',e=>{const b=e.target.closest('button[data-o]');if(!b)return;audioOn();geoOrder(b.dataset.o,b.dataset.t!=null?+b.dataset.t:null)});
const THUMB={sandbox:'radial-gradient(circle at 76% 30%,#f2b520 0 11%,transparent 12%),radial-gradient(circle at 26% 70%,#1f58b8 0 8%,transparent 9%),radial-gradient(circle at 58% 64%,#7b0d07 0 6%,transparent 13%),linear-gradient(135deg,#e2bd83,#a97a42)',
 bathtub:'radial-gradient(ellipse at 42% 62%,#8d0b06 0 15%,rgba(141,11,6,.4) 24%,transparent 36%),linear-gradient(160deg,#f2f0ea,#aeb8b4)',
 cellar:'radial-gradient(circle at 50% 26%,#ffe2a6 0 5%,#b26c2c 10%,rgba(80,40,15,.5) 26%,transparent 50%),linear-gradient(#2a221c,#080605)',lab:'radial-gradient(ellipse at 60% 58%,#7a0a05 0 10%,transparent 22%),linear-gradient(90deg,transparent 44%,rgba(255,255,255,.3) 46% 50%,transparent 52%),linear-gradient(160deg,#c9d0d6,#5f686f)'};
$('maps').innerHTML=MAPIDS.map(id=>`<button data-m="${id}" aria-pressed="false"><i style="--t:${THUMB[id]}"></i><b>${MAPDEF[id].name}</b><small>${MAPDEF[id].blurb}</small></button>`).join('');
for(const b of $('maps').children)b.addEventListener('click',()=>{audioOn();if(game.map!==b.dataset.m){game.map=b.dataset.m;toMenu()}});
addEventListener('keydown',e=>{if(e.ctrlKey||e.metaKey||e.altKey)return;const k=e.key.toLowerCase();if(k=='escape'){if(!$('tasks').hidden)$('tasks').hidden=true;else if(game.state=='play')pause(true);else if(game.state=='pause')pause(false);return}
 if(game.state!='play')return;const f={1:()=>setTool('rip'),2:()=>setTool('slice'),3:()=>setTool('pin'),4:()=>setTool('crush'),5:()=>setTool('flick'),n:()=>spawnType('worker'),g:()=>spawnType('soldier'),h:()=>spawnType('queen'),j:()=>spawnType('beetle'),k:()=>spawnType('mosquito'),b:()=>game.mode=='play'&&doBurst(),t:()=>$('slowB').click(),c:()=>game.mode=='play'&&clean(),m:()=>setMute(!muted)}[k];
 if(f&&!e.repeat){audioOn();f();return}const mv={arrowleft:[1,0],arrowright:[-1,0],arrowup:[0,1],arrowdown:[0,-1]}[k];if(mv){cam.vy=mv[0]*2.2;cam.vp=mv[1]*1.6;e.preventDefault()}
 const pk={w:[0,1],s:[0,-1],a:[-1,0],d:[1,0]}[k];if(pk&&GEO.on){const f=norm([cam.F[0],0,cam.F[2]]),r=norm([cam.R[0],0,cam.R[2]]),v=6+cam.dist*.6;cam.pan=[(f[0]*pk[1]+r[0]*pk[0])*v,(f[2]*pk[1]+r[2]*pk[0])*v]}if(k=='+'||k=='=')cam.zoom=clamp(cam.zoom*.9,.45,ZMAX());if(k=='-')cam.zoom=clamp(cam.zoom*1.1,.45,ZMAX())});
document.addEventListener('visibilitychange',()=>{if(document.hidden)pause(true)});

// ---------------------------------------------------------------- frame
function tick(dt){const live=game.state=='play'||game.state=='menu',tg=(slow?.25:1)*(hitStop>0?.3:1);hitStop=Math.max(0,hitStop-dt);ts+=(tg-ts)*Math.min(1,dt*(tg<ts?30:7));const sdt=dt*ts;
 if(live){if(!ants.includes(focus))focus=ants.filter(a=>a.alive).pop()||ants[ants.length-1]||null;step(sdt);ambTick(dt)}
 if(game.state=='play'){if(game.mode=='swarm')swarmTick(dt);else if(game.mode=='geo')geoTick(sdt);else{const n=ants.filter(a=>a.alive).length;if(n<2){game.refill-=dt;if(game.refill<0){game.refill=5;spawnFrom(rnd(world.map.holes.length)|0,'worker')}}else game.refill=3}
  for(const a of ants)if(a.alive&&a.nl==0&&a.headOn&&a.off>=6)task('nolegs')}return live?sdt:0}
function frame(dt){
 if(hov&&!anyHand()&&!MOBILE&&game.state=='play'&&tool!='slice'&&tool!='crush'){const h=pick(hov[0],hov[1],false);cv.style.cursor=h?'grab':'default';if(h)h.b.hi=Math.max(h.b.hi,.3);hov=null}else if(anyHand())cv.style.cursor='grabbing';else if(tool=='slice')cv.style.cursor='crosshair';
 const sdt=tick(dt);
 updateCam(dt);for(const P of ptr.values()){if(P.kind=='grab'){if(!holds.includes(P.hold)){P.kind='none';dropRing(P);continue}drag(P);const lb=P.hold.b.label||P.hold.b.part.label;ring(P,P.x,P.y,P.hold.prog||0,P.hold.b.ant&&!P.hold.b.ant.alive&&P.hold.b.as===P.hold.b.ant.b[ROOT].as?lb+' (dead)':lb)}}
 if(game.state=='play'&&game.mode=='play')drawChart();
 if(flyGain){let d=99;for(const f of flies)d=Math.min(d,len(sub(f.p,cam.tgt)));flyGain.gain.setTargetAtTime(muted||!flies.length?0:clamp(.5/(d+2),0,.09),AC.currentTime,.1)}
 render(sdt);geoFrame();drawFx(dt)}
resize();if(cam.asp<1)cam.pitch=.62;setMute(store.get('mute',false));setGreen(bloodGreen);setLens(game.lens);toMenu();
let last=0,slowN=0,fastN=0;function loop(t){requestAnimationFrame(loop);const raw=(t-last)/1000;last=t;if(raw<=0||raw>.5)return;
 if(raw>.024){slowN++;fastN=0}else{slowN=Math.max(0,slowN-.5);if(raw<.0175)fastN++}if(slowN>45&&qual>.55){qual*=.86;slowN=0}if(fastN>900&&qual<1){qual=Math.min(1,qual*1.1);fastN=0}frame(Math.min(raw,1/24))}
if(!window.__manual)requestAnimationFrame(t=>{last=t;loop(t)});
window.antGore={get lens(){return lens},hooks,game,world,frame,tick,step,render,cam,SPC,TYPES,GEO,get ants(){return ants},get bodies(){return bodies},get asms(){return asms},get holds(){return holds},get ropes(){return ropes},get lumps(){return lumps},get crushers(){return crushers},get flies(){return flies},get focus(){return focus},set focus(v){focus=v},
 startGame,toMenu,geoOrder,geoBuy,geoToggleWar,declare,geoTick,loadMap,spawnFrom,placeAnt,spawnAnt,rip,crack,flick,burst,pinAt,dropCrusher,crush,gash,cutSeg,trapSnap,hold,unhold,setTool,updateCam,proj,pick,toW,toL,D,task,get prog(){return prog},clean,ptr,setSlow,buf,MAPIDS};

}
