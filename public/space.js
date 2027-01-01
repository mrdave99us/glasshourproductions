// Every pencil stroke on the page, drawn on the graphics card. A stroke is K points; it lives in a drawing or formula
// that hangs in deep space, and it may also have a place in the finished artwork. Strokes out of focus grow wide and soft.
import { LAG } from './story.js?v=25'
export const ROW = 4                                     // strokes per texture row, so phones with small limits cope
export function space(cv, K) {
  const gl = cv.getContext('webgl2', { alpha: true, premultipliedAlpha: true, antialias: false, powerPreference: 'high-performance' }); if (!gl) return null
  const C = K + 1
  const VS = `#version 300 es
precision highp float;precision highp int;precision highp sampler2D;
in vec2 v;uniform sampler2D A,P,Q,G;uniform vec4 cam;uniform vec4 cl,cr,eye;uniform vec2 fly;uniform float f,t,move,hush,px,W1,amb;uniform vec2 ink,drop;uniform float box;uniform int carry;
out float side,len,soft,seed;out vec4 col;
const float TAU=6.2831853;
float h1(float n){return fract(sin(n*127.1+11.7)*43758.5453);}
ivec2 at(int i,int k){return ivec2((i%${ROW})*${C}+k,i/${ROW});}
float len2(vec2 y){return box>.5?sqrt(sqrt(dot(y*y,y*y))):length(y);}      // a clearing shaped like the block of words, or an oval
float sm(float x){x=clamp(x,0.,1.);return x*x*(3.-2.*x);}
float st(float x,float lag){return sm((x-lag*${LAG})/(1.-${LAG}));}
mat3 rot(vec3 a){vec3 c=cos(a),s=sin(a);return mat3(c.y,0.,-s.y,0.,1.,0.,s.y,0.,c.y)*mat3(1.,0.,0.,0.,c.x,s.x,0.,-s.x,c.x)*mat3(c.z,s.z,0.,-s.z,c.z,0.,0.,0.,1.);}
vec4 g0,g1;float fade,zz;mat3 R;vec3 home;
vec3 uni(int i,int k){return home+R*texelFetch(A,at(i,k),0).xyz;}
void main(){
  int i=gl_InstanceID,k=int(v.x);float fi=float(i),r=h1(fi),D=cam.z;
  int g=int(texelFetch(A,at(i,0),0).w+.5);g0=texelFetch(G,ivec2(0,g),0);g1=texelFetch(G,ivec2(1,g),0);
  bool am=g1.w>.5;vec2 zr=am?vec2(-5.2,.7)*D:vec2(-2.1,.5)*D;float R0=zr.y-zr.x;
  float z=zr.x+mod(g0.z-zr.x+(am?fly.y:fly.x)*g0.w,R0),sg=h1(float(g)+3.);
  fade=smoothstep(zr.y,zr.y-.16*R0,z)*smoothstep(zr.x,zr.x+.24*R0,z);
  home=vec3(g0.xy+vec2(sin(t*.29+sg*20.),cos(t*.25+sg*31.))*D*.012,z);
  R=rot(g1.xyz+vec3(sin(t*.21+sg*9.),cos(t*.18+sg*14.),sin(t*.16+sg*5.))*.07);
  bool c=i<carry;vec4 ca=texelFetch(A,at(i,${K}),0),cb=ca,cc=ca;if(c){cb=texelFetch(P,at(i,${K}),0);cc=texelFetch(Q,at(i,${K}),0);}
  bool left=i*2<carry;vec2 mid=left?cl.xy:cr.xy;float dy=left?drop.x:drop.y;float dir=left?1.:-1.;
  float grp=h1(float(g)*1.7),lag=move<.5?grp*.5+r*.3:r*.75;
  vec4 S[2];float e=0.,pz=1.,q0=0.;
  for(int j=0;j<2;j++){
    int n=j==0?k:(k<${K - 1}?k+1:k-1);float kk=float(n)/${K - 1}.;vec3 p;float q=0.;
    if(!c)p=uni(i,n);
    else{
      q=(f<=0.)?0.:(f>=1.?1.:st(f,lag+kk*(move<.5?.2:.15)));vec3 b=vec3(texelFetch(Q,at(i,n),0).xy+vec2(0.,dy),0.);
      if(move<.5){vec3 a=uni(i,n);p=mix(a,b,q);float m=sin(3.14159265*q),th=dir*TAU*q*1.15*(1.-q*.1304348);p.xy-=mid;p.xy=mat2(cos(th),sin(th),-sin(th),cos(th))*p.xy*(1.-.36*m)+mid;p.z+=m*D*(h1(fi+4.)-.62)*.55;}
      else{vec3 a=vec3(texelFetch(P,at(i,n),0).xy+vec2(0.,dy),0.);p=mix(a,b,q);float m=sin(3.14159265*q);p.xy+=m*vec2(sin(b.x*.012+2.),cos(b.x*.017))*D*.05;p.z+=m*D*(h1(fi+4.)-.4)*.16;}
    }
    p.xy-=cam.xy*(1.-q)*(p.z/D+.35);p.z=min(p.z,D*.8);float pr=D/(D-p.z);
    S[j]=vec4(p.xy*pr,pr,q);if(j==0){pz=pr;q0=q;zz=p.z;}
  }
  vec2 d=S[1].xy-S[0].xy;if(k==${K - 1})d=-d;d=length(d)<1e-4?vec2(1.,0.):normalize(d);
  float base=W1*(.95+.75*h1(fi+.8)),thin=base*clamp(pz,.42,1.9),blur=(1.-q0)*(max(0.,pz-1.22)*W1*13.+max(0.,.34-pz)*W1*2.);
  if(move>.5)blur*=.35;
  thin*=1.-.3*q0;float hw=max(thin+blur,1.15/px)*.5+.7/px;soft=blur/(thin+blur);
  vec2 o=S[0].xy+vec2(-d.y,d.x)*v.y*hw;
  float far=clamp(-zz/(D*3.2),0.,1.);
  vec3 uc=mix(ca.rgb,vec3(.2,.72,.76),smoothstep(.03,.55,far)*step(ca.r,ca.b+.25));
  float ua=ca.a*fade*mix(1.,.34,far)*thin/(thin+blur*.62)*min(1.,pz/.42+.25);
  vec2 y=(S[0].xy-eye.xy)/eye.zw;ua*=1.-hush*(1.-smoothstep(.8,1.35,len2(y)));
  if(!c){vec2 k1=(S[0].xy-cl.xy-vec2(0.,hh*.1))/cl.zw,k2=(S[0].xy-cr.xy-vec2(0.,hh*.1))/cr.zw;ua*=amb*(1.-calm*.86*(1.-smoothstep(.75,1.3,min(length(k1),length(k2)))));}
  if(q0<.5)ua*=mix(.22,1.,1.-smoothstep(hh-96.,hh-52.,-S[0].y));
  float mv=!c?0.:move<.5?q0:1.;vec4 tc=mix(cb,cc,move<.5?1.:q0);
  float heat=c&&f>0.&&f<1.?sin(3.14159265*q0):0.;
  col=vec4(mix(uc,tc.rgb,sm(q0*1.5-.5)),mix(ua,tc.a*(left?ink.x:ink.y),mv));if(c&&move>.5)col=vec4(tc.rgb,tc.a*(left?ink.x:ink.y));
  col.rgb=mix(col.rgb,left?vec3(.95,.62,.9):vec3(.55,.9,1.),heat*.45);col.a*=(.55+.45*r)*(1.-heat*(move<.5?.8:.62))*(c&&move<.5?1.-hush*(1.-smoothstep(.86,1.,f))*smoothstep(0.,.1,f)*.85*(1.-smoothstep(.6,1.4,len2(y))):1.);
  side=v.y;len=float(k)*.9+r*40.;seed=r;
  gl_Position=col.a<.004?vec4(2.,2.,2.,1.):vec4(o.x/cam.w,-o.y/eye_h(),0.,1.);
}`.replace('eye_h()', 'hh').replace('uniform int carry;', 'uniform int carry;uniform float hh,calm;')
  const FS = `#version 300 es
precision highp float;in float side,len,soft,seed;in vec4 col;out vec4 o;
float h(vec2 p){return fract(sin(dot(p,vec2(12.98,78.23)))*43758.54);}
float n(vec2 p){vec2 i=floor(p),f=fract(p);f=f*f*(3.-2.*f);return mix(mix(h(i),h(i+vec2(1,0)),f.x),mix(h(i+vec2(0,1)),h(i+vec2(1,1)),f.x),f.y);}
void main(){float a=abs(side),e=mix(1.-smoothstep(.45,1.,a),exp(-a*a*2.6)*(1.-smoothstep(.8,1.,a)),soft);
float g=mix(.5+.75*n(vec2(len*7.,side*2.+seed*50.))*n(vec2(len*2.3,seed*9.))*1.5,1.,soft);e*=min(1.1,g)*col.a;o=vec4(col.rgb*e,e*.55);}`
  const p = gl.createProgram(); for (const [ty, s] of [[gl.VERTEX_SHADER, VS], [gl.FRAGMENT_SHADER, FS]]) { const x = gl.createShader(ty); gl.shaderSource(x, s); gl.compileShader(x); if (!gl.getShaderParameter(x, gl.COMPILE_STATUS)) console.error(gl.getShaderInfoLog(x)); gl.attachShader(p, x) }
  gl.linkProgram(p); if (!gl.getProgramParameter(p, gl.LINK_STATUS)) console.error(gl.getProgramInfoLog(p)); gl.useProgram(p)
  const u = {}; for (let i = 0, n = gl.getProgramParameter(p, gl.ACTIVE_UNIFORMS); i < n; i++) { const k = gl.getActiveUniform(p, i).name; u[k] = gl.getUniformLocation(p, k) }
  const strip = new Float32Array(K * 4); for (let k = 0; k < K; k++) strip.set([k, -1, k, 1], k * 4)
  gl.bindBuffer(gl.ARRAY_BUFFER, gl.createBuffer()); gl.bufferData(gl.ARRAY_BUFFER, strip, gl.STATIC_DRAW); const a = gl.getAttribLocation(p, 'v'); gl.enableVertexAttribArray(a); gl.vertexAttribPointer(a, 2, gl.FLOAT, false, 0, 0)
  gl.enable(gl.BLEND); gl.blendFunc(gl.ONE, gl.ONE);['A', 'P', 'Q', 'G'].forEach((k, i) => gl.uniform1i(u[k], i))
  const tex = (w, data) => { const x = gl.createTexture(); gl.bindTexture(gl.TEXTURE_2D, x); gl.texImage2D(gl.TEXTURE_2D, 0, gl.RGBA32F, w, data.length / 4 / w, 0, gl.RGBA, gl.FLOAT, data); for (const q of [gl.TEXTURE_MIN_FILTER, gl.TEXTURE_MAG_FILTER]) gl.texParameteri(gl.TEXTURE_2D, q, gl.NEAREST); return x }
  let T = null
  return {
    lost: () => gl.isContextLost(),
    load(o) { if (T) [T.A, T.G, ...T.S].forEach(x => gl.deleteTexture(x)); gl.activeTexture(gl.TEXTURE7); T = { N: o.N, carry: o.carry, A: tex(C * ROW, o.A), G: tex(2, o.G), S: o.S.map(d => tex(C * ROW, d)) } },
    draw(o) {
      gl.viewport(0, 0, cv.width, cv.height); gl.clearColor(0, 0, 0, 0); gl.clear(gl.COLOR_BUFFER_BIT); if (!T) return
      [T.A, T.S[o.a], T.S[o.b], T.G].forEach((x, i) => { gl.activeTexture(gl.TEXTURE0 + i); gl.bindTexture(gl.TEXTURE_2D, x) })
      gl.uniform4f(u.cam, o.cam[0], o.cam[1], o.D, o.W / 2); gl.uniform1f(u.hh, o.H / 2); gl.uniform4f(u.cl, ...o.cl); gl.uniform4f(u.cr, ...o.cr); gl.uniform1f(u.calm, o.calm); gl.uniform4f(u.eye, ...o.eye); gl.uniform2f(u.fly, ...o.fly); gl.uniform2f(u.ink, ...o.ink); gl.uniform2f(u.drop, ...(o.drop ?? [0, 0])); gl.uniform1f(u.box, o.box ?? 0)
      for (const k of ['f', 't', 'move', 'hush', 'px', 'W1', 'amb']) gl.uniform1f(u[k], o[k]); gl.uniform1i(u.carry, T.carry)
      gl.drawArraysInstanced(gl.TRIANGLE_STRIP, 0, K * 2, T.N)
    },
  }
}
