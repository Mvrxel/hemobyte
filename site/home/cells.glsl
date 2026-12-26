precision highp float;
uniform vec2 R,L,WS;uniform float T,M,PH,MID;uniform vec4 Q;uniform sampler2D W;
float hash(vec2 p){p=fract(p*vec2(123.34,456.21));p+=dot(p,p+45.32);return fract(p.x*p.y);}
float noise(vec2 p){vec2 i=floor(p),f=fract(p);f=f*f*(3.-2.*f);
 return mix(mix(hash(i),hash(i+vec2(1,0)),f.x),mix(hash(i+vec2(0,1)),hash(i+vec2(1,1)),f.x),f.y);}
float fbm(vec2 p){return noise(p)*.55+noise(p*2.03+17.)*.28+noise(p*4.1+3.7)*.17;}
float b2(vec2 a){a=floor(a);return fract(a.x*.5+a.y*a.y*.75);}
float bayer8(vec2 a){return (b2(a*.25)*.25+b2(a*.5))*.25+b2(a)+.0078125;}
// Biconcave red blood cell, radius 1, axis z.
float rbc(vec3 p){float u=dot(p.xy,p.xy),v=min(u,1.),g=(.207+2.003*v-1.123*v*v)*1.22;
 float F=p.z*p.z-.25*(1.-u)*g*g;
 float k=.25*(g*g-2.*(1.-v)*g*(2.003-2.246*v)*1.22);
 return F/max(length(vec3(2.*k*p.xy,2.*p.z)),.12);}
mat3 rot(vec3 a){vec3 s=sin(a),c=cos(a);
 return mat3(1,0,0,0,c.x,s.x,0,-s.x,c.x)*mat3(c.y,0,-s.y,0,1,0,s.y,0,c.y)*mat3(c.z,s.z,0,-s.z,c.z,0,0,0,1);}
// Shade one cell at screen point p. Returns tone, or -1 on a miss.
float cell(vec2 p,vec2 c,float r,vec3 a){
 vec2 q=(p-c)/r;if(dot(q,q)>1.1)return -1.;
 mat3 m=rot(a);vec3 ro=vec3(q,1.05)*m,rd=vec3(0,0,-1)*m;float t=0.,d;
 for(int i=0;i<56;i++){d=rbc(ro+rd*t);if(abs(d)<.002||t>2.2)break;t+=clamp(d*.8,-.05,.12);}
 if(abs(d)>.02)return -1.;
 vec3 s=ro+rd*t;vec2 e=vec2(.01,0);
 vec3 n=normalize(vec3(rbc(s+e.xyy)-rbc(s-e.xyy),rbc(s+e.yxy)-rbc(s-e.yxy),rbc(s+e.yyx)-rbc(s-e.yyx)));
 n=m*n;
 float dif=max(dot(n,normalize(vec3(-.55,.65,.55))),0.);
 float spec=pow(max(dot(n,normalize(vec3(-.35,.5,1.))),0.),22.);
 float rim=pow(1.-max(n.z,0.),3.);
 return clamp(.06+.72*dif+.3*spec+.22*rim,0.,1.);}
vec3 dark(float i){return i<.5?vec3(.039,.035,.035):i<1.5?vec3(.235,.035,.07):i<2.5?vec3(.52,.07,.14):i<3.5?vec3(.863,.125,.235):vec3(1.,.42,.44);}
vec3 ramp(float tone,float th){float s=clamp(tone,0.,1.)*4.;float i=floor(s);return dark(min(i+step(th,s-i),4.));}
void main(){
 vec2 px=vec2(gl_FragCoord.x,R.y-gl_FragCoord.y),g=floor(px);
 float th=bayer8(g);vec3 red=vec3(.863,.125,.235);
 if(M>.5&&M<1.5){
  // Poster: one huge cell in darker ink, its far side turning into bytes.
  vec2 ctr=PH>.5?vec2(R.x*.5,R.y-R.x*.30):vec2(R.x*.72,R.y*.5);float rad=PH>.5?R.x*.52:R.y*.82;
  vec2 bt=floor(g/8.)*8.+4.;float ex=(bt.x-ctr.x)/rad;
  float edge=smoothstep(.0,1.15,ex+.16*(noise(bt/rad*7.)-.5));
  float sz=edge<.22?1.:edge<.5?4.:8.;
  vec2 b=floor(g/sz),bp=(b+.5)*sz;
  float t=cell(vec2(bp.x,-bp.y),vec2(ctr.x,-ctr.y),rad,vec3(-.72+.07*sin(T*.4),.42+.09*sin(T*.31),.3));
  float cov=t<0.?0.:clamp(1.02-t*1.12,.05,.94);
  if(PH<.5)cov*=smoothstep(.44,.62,bp.x/R.x);
  float on=sz<1.5?step(th,cov):step(bayer8(b)*.75+hash(b)*.25,cov*(1.12-edge*1.05));
  if(sz>1.5){vec2 f=mod(g,sz);if(f.x>sz-1.5||f.y>sz-1.5)on=0.;}
  gl_FragColor=vec4(mix(red,vec3(.36,.03,.08),on),1.);return;}
 // Bloodstream: cells rise past the text column and dissolve before they reach it.
 float t=-1.;float unit=PH>.5?R.x*.9:R.y*.95;
 if(M>.5)for(int i=0;i<13;i++){float f=float(i);bool far=i<6;
  float n=far?f:f-6.,cnt=far?6.:7.;
  float r=unit*(far?.035+.03*hash(vec2(f,2.)):.12+.10*hash(vec2(f,9.)));
  float span=(PH>.5&&M<.5?R.y*.55:R.y)+unit*.5;
  float y=R.y+unit*.25-mod((n+.35*hash(vec2(f,6.)))/cnt*span+T*unit*(far?.010:.022),span);
  float lane=far?hash(vec2(f,5.)):fract(n*.4+.12);
  float x=PH>.5?R.x*lane:mix(Q.x+Q.z+r*.7,R.x+r*.25,lane);
  float h=cell(vec2(px.x,-px.y),vec2(x,-y),r,vec3(-.7+.4*sin(T*.21+f*2.),.7*sin(T*.17+f*1.7),f));
  if(h>=0.)t=far?.08+h*.32:.16+h*.66;}
 // Distance from the quiet text column.
 vec2 qc=Q.xy+Q.zw*.5,d2=abs(px-qc)-Q.zw*.5;float qd=length(max(d2,0.));
 float clear=smoothstep(0.,PH>.5?46.:64.,qd);
 if(M<.5)clear*=smoothstep(PH>.5?10.:20.,PH>.5?30.:46.,px.y);
 float mist=.11*fbm(px/unit*3.+vec2(0.,T*.05))*(.06+.94*clear);
 float tone=t<0.?mist:mix(mist,t,clear);
 float foot=smoothstep(0.,46.,R.y-px.y),head=M>1.5?smoothstep(0.,46.,px.y):1.;
 vec3 col=ramp(tone*foot*head,th);
 if(M<.5){
  // The logo, live: same bitmap, same pose, turning slowly.
  vec2 lg=g-vec2(L.x,L.y-MID);float w=0.;
  if(lg.x>=0.&&lg.y>=0.&&lg.x<WS.x&&lg.y<WS.y)w=texture2D(W,(lg+.5)/WS).r;
  float c=cell(vec2(px.x,-px.y),vec2(L.x+WS.x*.5-4.,-L.y),WS.x*.2875,vec3(-.42+.16*sin(T*.5-3.),.5+.2*sin(T*.37-2.22),0.));
  // Keep the cut-out letters readable as the shaded side turns past them.
  if(c>=0.)col=ramp(max(.42+c*.5,.75*(1.-smoothstep(.45,.9,abs(px.y-L.y)/WS.y))),th);
  if(w>.5)col=c<0.?red:dark(0.);
 }
 gl_FragColor=vec4(col,1.);}
