/* Game Resources Creator: arma en 3D un efecto 2D (las mismas capas, puntos, trazos y ajustes). 100 píxeles = 1 unidad. */
(function(){
'use strict';
const MAX=500,D2R=Math.PI/180;
const hex=h=>[1,3,5].map(i=>parseInt(h.slice(i,i+2),16)/255),lerp=(a,b,t)=>a+(b-a)*t;
const EASE={linear:p=>p,cubicOut:p=>1-Math.pow(1-p,3),cubicIn:p=>p*p*p,sine:p=>.5-.5*Math.cos(Math.PI*p)};
const curve=(c,k)=>{if(!c)return 1;if(k<=c[0][0])return c[0][1];for(let i=1;i<c.length;i++)if(k<=c[i][0]){const a=c[i-1],b=c[i],t=(k-a[0])/Math.max(1e-6,b[0]-a[0]);return lerp(a[1],b[1],t*t*(3-2*t))}return c[c.length-1][1]};
const VS='attribute float size;attribute float ang;attribute vec4 tint;uniform float scale;varying vec4 vT;varying float vA;void main(){vT=tint;vA=ang;vec4 mv=modelViewMatrix*vec4(position,1.);gl_PointSize=size*scale/max(.1,-mv.z);gl_Position=projectionMatrix*mv;}';
const FS='uniform sampler2D map;uniform float keep;varying vec4 vT;varying float vA;void main(){vec2 p=gl_PointCoord-.5;float c=cos(vA),s=sin(vA);p=mat2(c,-s,s,c)*p+.5;if(p.x<0.||p.x>1.||p.y<0.||p.y>1.)discard;vec4 t=texture2D(map,p);float a=t.a*vT.a;if(a<.01)discard;gl_FragColor=vec4(mix(vT.rgb,t.rgb,keep),a);}';
const LVS='attribute vec4 tint;varying vec4 vT;void main(){vT=tint;gl_Position=projectionMatrix*modelViewMatrix*vec4(position,1.);}',LFS='varying vec4 vT;void main(){gl_FragColor=vT;}';
const TX={};
function shape(l){const key=l.shape==='tex'?l.tex:l.shape;if(TX[key])return TX[key];const c=document.createElement('canvas');c.width=c.height=64;const x=c.getContext('2d');x.fillStyle=x.strokeStyle='#fff';
  const t=new THREE.CanvasTexture(c);TX[key]=t;
  if(l.shape==='tex'&&l.tex){const i=new Image();i.onload=()=>{const k=60/Math.max(i.width,i.height);x.imageSmoothingEnabled=i.width>40;x.drawImage(i,32-i.width*k/2,32-i.height*k/2,i.width*k,i.height*k);t.needsUpdate=true};i.src=l.tex;return t}
  if(l.shape==='star'){x.beginPath();for(let i=0;i<8;i++){const a=i*Math.PI/4,r=i%2?12:31;x.lineTo(32+Math.cos(a)*r,32+Math.sin(a)*r)}x.fill()}
  else if(l.shape==='ring'){x.lineWidth=3.5;x.beginPath();x.arc(32,32,29,0,7);x.stroke()}
  else if(l.shape==='square')x.fillRect(10,18,44,28);
  else if(l.shape==='blob'){let s=11;const R=()=>(s=(s*16807)%2147483647)/2147483647;for(let i=0;i<14;i++){const a=R()*7,d=R()*14,px=32+Math.cos(a)*d,py=32+Math.sin(a)*d,r=9+R()*9,g=x.createRadialGradient(px,py,0,px,py,r);g.addColorStop(0,'rgba(255,255,255,.7)');g.addColorStop(1,'rgba(255,255,255,0)');x.fillStyle=g;x.fillRect(0,0,64,64)}}
  else{const g=x.createRadialGradient(32,32,0,32,32,32);g.addColorStop(0,'rgba(255,255,255,1)');g.addColorStop(.35,'rgba(255,255,255,.55)');g.addColorStop(1,'rgba(255,255,255,0)');x.fillStyle=g;x.fillRect(0,0,64,64)}
  return t}
function hsl(h){const s=.9,l=.6,a=s*Math.min(l,1-l),f=n=>{const k=(n+h*12)%12;return l-a*Math.max(-1,Math.min(k-3,9-k,1))};return[f(0),f(8),f(4)]}
function create(scene,def){const layers=def.layers.filter(l=>l.vis!==false),G=def.G;let T=0,fired={},acc={};
  const sets=layers.map(l=>{const line=l.shape==='spark',n=line?MAX*2:MAX,g=new THREE.BufferGeometry(),P=new Float32Array(n*3),C=new Float32Array(n*4),S=new Float32Array(n),A=new Float32Array(n);
    g.setAttribute('position',new THREE.BufferAttribute(P,3));g.setAttribute('tint',new THREE.BufferAttribute(C,4));if(!line){g.setAttribute('size',new THREE.BufferAttribute(S,1));g.setAttribute('ang',new THREE.BufferAttribute(A,1))}
    const m=new THREE.ShaderMaterial({uniforms:line?{}:{map:{value:shape(l)},scale:{value:600},keep:{value:l.shape==='tex'&&l.tint===false?1:0}},vertexShader:line?LVS:VS,fragmentShader:line?LFS:FS,transparent:true,depthWrite:false,blending:l.blend==='add'?THREE.AdditiveBlending:THREE.NormalBlending});
    const o=line?new THREE.LineSegments(g,m):new THREE.Points(g,m);o.frustumCulled=false;scene.add(o);/* las chispas llevan además una cabeza brillante, para que se vean de lejos */
    let h=null;if(line){const hg=new THREE.BufferGeometry(),add=(n,k)=>hg.setAttribute(n,new THREE.BufferAttribute(new Float32Array(MAX*k),k));add('position',3);add('tint',4);add('size',1);add('ang',1);
      const hm=new THREE.ShaderMaterial({uniforms:{map:{value:shape({shape:'soft'})},scale:{value:600},keep:{value:0}},vertexShader:VS,fragmentShader:FS,transparent:true,depthWrite:false,blending:m.blending}),ho=new THREE.Points(hg,hm);ho.frustumCulled=false;scene.add(ho);h={o:ho,g:hg,m:hm}}
    return{l,line,o,g,m,h,P,C,S,A,L:[]}});
  /* dónde nace: el punto de la capa, a lo largo de su trazo, y con el ancho del emisor */
  function spot(l){let x=l.ox||0,y=l.oy||0;if(l.path&&l.path.length>1){const i=Math.floor(Math.random()*(l.path.length-1)),u=Math.random(),a=l.path[i],b=l.path[i+1];x+=lerp(a[0],b[0],u);y+=lerp(a[1],b[1],u)}
    const w=(l.area||0)/100*7;return[x/100+(Math.random()-.5)*w,-y/100,(Math.random()-.5)*w]}
  function emit(s,at,n,f){const l=s.l;for(let i=0;i<n;i++){if(s.L.length>=MAX)return;const from=at||spot(l),a=(l.angle||0)*D2R,d=[Math.cos(a),-Math.sin(a),0],side=[Math.sin(a),Math.cos(a),0];
      /* la apertura se abre en redondo alrededor de la dirección; 360° es una esfera */
      const half=Math.min(360,l.spread)/2*D2R,cu=1-Math.random()*(1-Math.cos(half)),su=Math.sqrt(Math.max(0,1-cu*cu)),ph=Math.random()*Math.PI*2,v=l.speed*(1-l.spd*Math.random())/100*f.speed;
      const dir=[0,1,2].map(k=>d[k]*cu+side[k]*su*Math.cos(ph)+(k===2?su*Math.sin(ph):0));
      s.L.push({p:from.slice(),v:dir.map(q=>q*v),age:0,life:l.life*(1-(l.vlife||0)*Math.random()),sz:1+(Math.random()-.5)*(l.vsz||0),ang:Math.random()*6.28,rv:l.spin>0?(Math.random()*2-1)*l.spin*D2R:0,ph:Math.random()*100,col:l.rainbow?hsl(Math.random()):null})}}
  return{
    /* base: matriz del piquito que marca el efecto */
    update(dt,mesh,pos,camera,renderer,f,on){const scale=renderer.domElement.height/(2*Math.tan(camera.fov*Math.PI/360)),k=f.size;T+=dt;
      if(T>=G.cy){T=0;fired={};acc={}}
      if(on)for(const s of sets){const l=s.l;if(l.death)continue;const t=T-(l.delay||0);if(t<0)continue;
          if(l.mode==='burst'){if(!fired[l.id]){fired[l.id]=1;emit(s,null,Math.round(l.count*f.amount),f)}}
          else if(!l.dur||t<l.dur){acc[l.id]=(acc[l.id]||0)+l.count*f.amount*dt;while(acc[l.id]>=1){acc[l.id]--;emit(s,null,1,f)}}}
      const floor=-(G.gy||130)/100;
      for(const s of sets){const l=s.l,c0=hex(l.c0),c1=hex(l.c1),dead=[];
        s.L=s.L.filter(q=>(q.age+=dt)<q.life||(dead.push(q),false));
        for(const d of dead)for(const u of sets)if(u.l.death===l.id)emit(u,d.p,Math.round(u.l.count*f.amount),f);
        let n=0;for(const q of s.L){const u=q.age/q.life,e=(EASE[l.ease]||EASE.linear)(u),drag=Math.exp(-(l.drag||0)*dt);q.v=q.v.map(v=>v*drag);
          q.v[1]-=(l.gravity||0)/100*dt;if(l.wind)q.v[0]+=l.wind/100*dt;if(l.turb){const t=l.turb/100*dt;q.v[0]+=Math.sin(q.age*5+q.ph)*t;q.v[2]+=Math.cos(q.age*4+q.ph*2)*t;q.v[1]+=Math.sin(q.age*3+q.ph*3)*t*.5}
          for(let j=0;j<3;j++)q.p[j]+=q.v[j]*dt;
          if(l.bounce>0&&q.p[1]<floor&&q.v[1]<0){q.p[1]=floor;q.v[1]*=-l.bounce;q.v[0]*=.82;q.v[2]*=.82}
          const size=lerp(l.s0,l.s1,e)/100*q.sz*curve(l.cs,u)*k,col=q.col||[0,1,2].map(j=>lerp(c0[j],c1[j],e)),fade=Math.min(1,u*14)*Math.pow(1-u,1.1*(1-.55*(l.dissolve||0))),
            alpha=Math.max(0,l.alpha*curve(l.ca,u)*fade*(l.flick?1-.3*l.flick*(.5+.5*Math.sin(q.age*26+q.ph)):1));
          const w=[q.p[0]*k,q.p[1]*k,q.p[2]*k];
          if(s.line){const sp=Math.hypot(...q.v)||1,len=Math.max(size*2.4,sp*.035*k);s.P[n*6]=pos.x+w[0];s.P[n*6+1]=pos.y+w[1];s.P[n*6+2]=pos.z+w[2];s.P[n*6+3]=s.P[n*6]-q.v[0]/sp*len;s.P[n*6+4]=s.P[n*6+1]-q.v[1]/sp*len;s.P[n*6+5]=s.P[n*6+2]-q.v[2]/sp*len;
            s.C.set([...col,alpha,...col,0],n*8);
            const a=s.h.g.attributes;a.position.array.set(s.P.subarray(n*6,n*6+3),n*3);a.tint.array.set([...col,alpha],n*4);a.size.array[n]=Math.max(.14*k,size*3.2)}
          else{s.P[n*3]=pos.x+w[0];s.P[n*3+1]=pos.y+w[1];s.P[n*3+2]=pos.z+w[2];s.S[n]=size*2;s.A[n]=q.ang+q.age*q.rv;s.C.set([...col,alpha],n*4)}
          n++}
        s.g.setDrawRange(0,s.line?n*2:n);for(const a in s.g.attributes)s.g.attributes[a].needsUpdate=true;if(!s.line)s.m.uniforms.scale.value=scale;else{s.h.g.setDrawRange(0,n);for(const a in s.h.g.attributes)s.h.g.attributes[a].needsUpdate=true;s.h.m.uniforms.scale.value=scale}}},
    count:()=>sets.reduce((a,s)=>a+s.L.length,0),
    dispose(){for(const s of sets)for(const q of[s,s.h])if(q){scene.remove(q.o);q.g.dispose();q.m.dispose()}}}}
window.GRFx3D={create};
})();
