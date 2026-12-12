import {createCanvas as create,loadImage} from '@napi-rs/canvas'
import {readFileSync as read} from 'node:fs'
import {hologram,plinth,flare,motes,palette,ring,line,ease,tau} from '../light.mjs'
const W=1280,H=720,can=create(W,H),c=can.getContext('2d'),{cos,sin,PI,pow,abs}=Math
const draw=hologram(read('art/form.bin').buffer,create)
function sky(t){
 c.fillStyle='#020b11';c.fillRect(0,0,W,H);flare(c,640,420,820,'#145067',.65)
 c.save();c.globalCompositeOperation='lighter';motes(c,W,H,t,650,'#ffeabd',1.8);c.restore()
}
function parts(t){
 sky(t)
 let f=ease(t/1.65),m=ease((t-2.8)/2.13),e=ease(t/1.15),s=H*(.56+.145*f+.13*m),y=H*.47
 c.save();c.globalCompositeOperation='lighter'
 for(let i=0;i<3;i++){
  let col=palette[i],x=W/2+(i-1)*W*.277*f*(1-m),a=1-.6*m
  plinth(c,x,y+s*.52,s,t,col,a)
  draw(c,x,y+cos(i*2+t*3)*6*(1-m),s,tau*ease(t/3.3)+.48*(i-1)*f*(1-m),i,t,a,.5*(1-e))
 }
 for(let i=0;i<680;i++){
  let u=(t*.57+i*.001749)%1,ang=u*6+t*3+i*2.4,r=s*(.24+.53*f)*(1-m*.94),X=640+cos(ang)*r,Y=y+sin(ang)*r*.34-(u-.5)*s*.92
  line(c,X,Y,X+sin(ang)*r*.031,Y-cos(ang)*r*.011,1.5,palette[i%3],.44*sin(u*PI))
 }
 c.globalAlpha=1
 flare(c,640,y-s*.225,1400,'#ffdea4',ease((t-4.1)/1.2));flare(c,640,y-s*.225,2700,'#fff7dd',ease((t-4.6)/1.36))
 c.restore()
}
const last=await loadImage('art/tree.jpg')
let seed=72,rnd=()=>((seed=seed*16807%2147483647)/2147483647)
let wood=[],leaves=[]
function branch(x,y,z,theta,dir,len,d,start){
 const a=theta+.38*(rnd()-.5),u=dir+.3*(rnd()-.5)
 let X=x+cos(u)*sin(a)*len,Y=y+cos(a)*len,Z=z+sin(u)*sin(a)*len
 wood.push([x,y,z,X,Y,Z,d,start,len*.009])
 if(d>0){
  branch(X,Y,Z,a*.87,dir+.25,len*(.68+.17*rnd()),d-1,start+len*.007)
  for(let i=0;i<2;i++)branch(X,Y,Z,a*.5+.52+rnd()*.81,dir+i*PI+rnd()*1.7,len*(.57+.25*rnd()),d-1,start+len*.007+rnd()*.15)
 } else leaves.push([X,Y,Z,start+.1,rnd()])
}
branch(0,0,0,.03,.3,115,7,0)
function tree(t){
 sky(t)
 let f=ease(t/4),rot=2.82*(1-f),k=1.6-.62*f,ground=H*.65+f*124
 function point(x,y,z){
  const scale=730/(730-z*cos(rot)-x*sin(rot))*k
  return [640+(x*cos(rot)-z*sin(rot))*scale,ground-y*scale]
 }
 c.save();c.globalCompositeOperation='lighter'
 plinth(c,640,ground,1640,t,'#fdb656')
 flare(c,640,ground,220,'#ffb32b')
 c.lineCap='round'
 for(let [x,y,z,X,Y,Z,d,start,dur] of wood){
  if(t*1.35<start)continue
  let v=ease((t*1.35-start)/dur),[p,q]=point(x,y,z),[r,s]=point(x+(X-x)*v,y+(Y-y)*v,z+(Z-z)*v)
  line(c,p,q,r,s,.9+d**2*.37,'#e49c36',.56)
  line(c,p,q,r,s,.4+d*.43,'#ffe7a4',.82)
  if(v<1&&d>3)flare(c,r,s,42,'#ffe08a')
 }
 c.fillStyle='#ffcc52'
 for(let [x,y,z,start,r] of leaves){
  let a=ease((t*1.35-start)*2)
  if(a<.01)continue
  let [p,q]=point(x+sin(t*3+z)*3,y,z)
  c.globalAlpha=a*(.6+.38*sin(t*4+x));c.beginPath();c.ellipse(p,q,3+r*5,1.3+r*2,r*PI,0,tau);c.fill()
  if(r<.13)flare(c,p,q,22,'#ffad38')
 }
 c.globalAlpha=1
 flare(c,640,260,630,'#faa33e',ease((t-1.6)/1.7))
 flare(c,640,260,2500,'#fff5ce',ease((t-2.8)/.85))
 c.restore()
 c.save();c.globalAlpha=ease((t-3.24)/.78);c.drawImage(last,0,0,W,H);c.restore()
 c.save();c.globalCompositeOperation='lighter';motes(c,W,H,t,200,'#fff699',6);flare(c,640,196,220,'#ffce87',.4)
 flare(c,640,ground,4200,'#fff9e2',1-ease(t/.48))
 c.restore()
}
const mode=process.argv[2]
if(mode){
 const frames=mode==='two'?180:150
 for(let i=0;i<frames;i++){
  const t=i/30
  if(mode==='two')parts(t);else tree(t)
  if(!process.stdout.write(can.data()))await new Promise(r=>process.stdout.once('drain',r))
 }
}
