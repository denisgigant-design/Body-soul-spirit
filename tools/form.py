import numpy as np
vs=[]
fs={}
for l in open('base.obj'):
 p=l.split()
 if not p:continue
 if p[0]=='v':vs.append([float(c) for c in p[1:4]])
 if p[0]=='g':g=p[1]
 if p[0]=='f':fs.setdefault(g,[]).append([int(c.split('/')[0])-1 for c in p[1:]])
v=np.array(vs)
# Combine the fitted costume with head and hands. Angle the arms, smooth fabric and align the feet.
part=np.array(fs['body']); c=v[part].mean(1)
part=part[(c[:,1]>5.70)|((abs(c[:,0])>3.74)&(c[:,1]<2.7))]
f=np.vstack([part,fs['helper-tights']])
x,y,z=v.T
ax=np.abs(x)
w=np.clip((ax-1.6)/1.2,0,1)*np.clip((5.6-y)/1.2,0,1)
a=.258*w*(y>0)*(ax>1.92)
newx=1.7+(ax-1.7)*np.cos(a)+(y-5.2)*np.sin(a)
newy=5.2+(y-5.2)*np.cos(a)-(ax-1.7)*np.sin(a)
z-=np.maximum(0,(z-.94))*.45*np.exp(-((y-4.1)**2)/.75)
x[:]=np.sign(x)*newx*(1-.35*np.clip((-y+.7)/6,0,1))
y[:]=newy
z-=.34
v=(v-np.array([0,.13,0]))/16.73
tris=v[np.vstack([f[:,[0,1,2]],f[:,[0,2,3]]])]
norm=np.cross(tris[:,1]-tris[:,0],tris[:,2]-tris[:,0])
area=np.linalg.norm(norm,axis=1)
np.random.seed(73)
n=38000
ix=np.random.choice(np.arange(len(tris)),size=n,p=area/area.sum())
u=np.random.exponential(size=(n,3,1))
pts=(tris[ix]*u/u.sum(1,keepdims=True)).sum(1)
data=np.column_stack([pts*64000,norm[ix]/area[ix,None]*32000])
data.round().astype('<i2').tofile('art/form.bin')
