// Orthographic particle renderer. Packed positions and surface normals sampled from a dressed mesh.
export const palette = ['#52c3ff','#ffc260','#e4ecff','#ff693d','#9ce7cb','#bbdb88']
export const tau=Math.PI*2, {sin,cos,pow,abs,max,min}=Math
export const ease=v=>(v=min(1,max(0,v)),v*v*(3-2*v))
export function flare(c,x,y,r,color,strength=1){
 const g=c.createRadialGradient(x,y,0,x,y,r)
 g.addColorStop(0,color);g.addColorStop(.17,color+'72');g.addColorStop(.55,color+'18');g.addColorStop(1,color+'00')
 c.save();c.globalAlpha*=strength;c.fillStyle=g;c.fillRect(x-r,y-r,2*r,2*r);c.restore()
}
export function line(c,x,y,X,Y,w,color,a){
 c.globalAlpha=a;c.strokeStyle=color;c.lineWidth=w;c.beginPath();c.moveTo(x,y);c.lineTo(X,Y);c.stroke()
}
export function ring(c,x,y,r,p,color,fade,tilt=.155){
 c.save();c.translate(x,y);c.scale(1,tilt)
 for(let j=0;j<5;j++){
  c.globalAlpha=fade*[.6,.24,.34,.6,.48][j];c.strokeStyle=color;c.lineWidth=j==4?2:1.2
  c.beginPath();c.arc(0,0,r*[.75,1,1.15,.84,1.02][j],p+j,.001+p+j+(j<3?tau:2.4));c.stroke()
 }
 c.globalAlpha=fade*.6;c.beginPath()
 for(let j=0;j<96;j++){let a=tau*j/96+p;c.moveTo(cos(a)*r,sin(a)*r);c.lineTo(cos(a)*r*(j%8?.97:.91),sin(a)*r*(j%8?.97:.91))}
 c.stroke();c.restore()
}
export function motes(c,w,h,t,n=170,color='#ffdc94',speed=1){
 c.save();c.fillStyle=color
 for(let j=0;j<n;j++){
 let a=j*123.45,r=j%5===0?1.7:.9,x=(.5+.52*sin(a)+.03*cos(t*.23+j))*w,y=(1-((cos(417*j)*.5+.5+t*speed*(.012+j%11*.002))%1))*h
 c.globalAlpha=.16+.5*pow(sin(j+t*.6),2);c.fillRect(x,y,r,r)
 if(j%11===0)flare(c,x,y,8,color,.5)
 }c.restore()
}
export function hologram(bin,create){
 const d=new Int16Array(bin),l=d.length,src=create(1,1),ctx=src.getContext('2d')
 let pixels,field
 function figure(c,x,y,size,rot,id,t,alpha=1,burst=0){
  if(alpha<.01)return
  const col=palette[id],s=Math.min(700,Math.max(180,Math.round(size/8)*8)),w=Math.ceil(s*(burst>0?1.32:.64)),h=Math.ceil(s*(burst>0?1.32:1.04))
  if(src.width!==w||src.height!==h){
   src.width=w;src.height=h;pixels=ctx.createImageData(w,h);field=new Float32Array(w*h)
  }
  field.fill(0)
  const a=cos(rot),b=sin(rot),u=s/64000,lum=(s/400)**1.6*45,scan=32000*sin(t*1.6)
  // Layer the front and back faces with an edge highlight across the silhouette.
  for(let i=0;i<l;i+=6){
   let X=d[i],Y=d[i+1],Z=d[i+2],z=Z*a-X*b,dx=(X*a+Z*b),nx=d[i+3]*a+d[i+5]*b,ny=d[i+4],nz=d[i+5]*a-d[i+3]*b
   let f=1+z*.000003,px=w*.5+dx*u*f,py=h*.5-Y*u
   if(burst>0){px+=burst*s*sin(i*7.7+t+Y*.0001)*.34;py+=burst*s*cos(i*5.36+t)*.36}
   if(px<0||py<0||px>=w-1||py>=h-1)continue
   let k=(py|0)*w+(px|0),fx=px%1,fy=py%1
   let rim=1-abs(nz)/32000,light=max(0,(ny-nx*.75+nz*.4)*.000023)
   let intensity=lum*(.26+rim*rim*2+light*1.45)*(nz>0?1:.43)
   if(abs(Y-scan)<850)intensity*=2.6
   if(i%42===0)intensity*=2
   field[k]+=intensity*(1-fx)*(1-fy)
   field[k+1]+=intensity*fx*(1-fy)
   field[k+w]+=intensity*(1-fx)*fy
   field[k+w+1]+=intensity*fx*fy
  }
  let color=parseInt(col.slice(1),16),r=(color>>16)/255,g=(color>>8&255)/255,bl=(color&255)/255,buf=pixels.data
  for(let i=0,j=0;i<field.length;i++,j+=4){
   let v=field[i];if(!v){buf[j+3]=0;continue}
   v=v*.96+.17*(field[i+1]+field[i-1]+field[i-w]+field[i+w])
   let bright=max(0,v-150)*.77
   buf[j]=r*255+bright;buf[j+1]=g*255+bright;buf[j+2]=bl*255+bright;buf[j+3]=v*1.45
  }
  ctx.putImageData(pixels,0,0)
  c.save();c.globalCompositeOperation='lighter';c.globalAlpha=alpha
  let W=size*w/s,H=size*h/s,hy=y-size*.225
  flare(c,x,y-size*.08,size*.44,col,.14)
  c.drawImage(src,x-W/2,y-H/2,W,H)
  c.globalAlpha=alpha*.28;c.drawImage(src,x-W*.508,y-H*.503,W*1.016,H*1.006)
  c.globalAlpha=alpha
  let hx=x+size*b*.06
  let pulse=.9+.1*sin(t*4)
  flare(c,hx,hy,size*(id===1?.21:.128)*pulse,col,.92);flare(c,hx,hy,size*.042,'#ffffff')
  c.translate(hx,hy);c.scale(1,.052);flare(c,0,0,size*.19,col,.94);c.restore()
 }
 return figure
}
export function plinth(c,x,y,size,t,col,opacity=1){
 c.save();c.globalCompositeOperation='lighter';c.globalAlpha=opacity
 ring(c,x,y,size*.21,t*.26,col,opacity)
 c.translate(x,y);c.scale(1,.19);flare(c,0,0,size*.25,col,.68);flare(c,0,0,size*.08,'#fffada',.94);c.restore()
}

