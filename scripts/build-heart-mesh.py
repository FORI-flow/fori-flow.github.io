"""Build FORI's rounded heart with a real through-hole; no runtime meshing."""
from pathlib import Path
from math import sqrt
from array import array
import struct

NX, NY, NZ = 58, 64, 40
BOUNDS = ((-1.48,1.48),(-1.16,1.48),(-.68,.68))

def field(x,y,z):
    # The implicit heart surface is rounded in all three dimensions.
    depth = z*2.15
    a = x*x+y*y+depth*depth-1
    heart = a-y*(x*x+.045*depth*depth)**(1/3)
    # A circular bore plus the tapered stem of a keyhole, cut all the way through.
    hx, hy = x+.24, y-.10
    circle = sqrt(hx*hx+hy*hy)-.14
    stem_y = y+.075
    stem = max(abs(hx)-(.055 + max(0,-hy)*.16), abs(stem_y)-.125)
    return max(heart, -min(circle,stem)*.8)

def gradient(x,y,z):
    d=.0004
    g=(field(x+d,y,z)-field(x-d,y,z),field(x,y+d,z)-field(x,y-d,z),field(x,y,z+d)-field(x,y,z-d))
    length=sqrt(sum(v*v for v in g)) or 1
    return tuple(v/length for v in g)

points=[]; values=[]
for k in range(NZ+1):
 for j in range(NY+1):
  for i in range(NX+1):
   p=tuple(BOUNDS[n][0]+(BOUNDS[n][1]-BOUNDS[n][0])*v/total for n,(v,total) in enumerate(((i,NX),(j,NY),(k,NZ))))
   points.append(p);values.append(field(*p))

def idx(i,j,k):return (k*(NY+1)+j)*(NX+1)+i
verts=[];normals=[];triangles=[];edge_cache={}
def edge(a,b):
 key=(min(a,b),max(a,b))
 if key in edge_cache:return edge_cache[key]
 t=values[a]/(values[a]-values[b]);p=tuple(points[a][n]+(points[b][n]-points[a][n])*t for n in range(3))
 number=len(verts);edge_cache[key]=number;verts.append(p);normals.append(gradient(*p));return number

def face(a,b,c):
 p,q,r=verts[a],verts[b],verts[c]
 u=tuple(q[n]-p[n] for n in range(3));v=tuple(r[n]-p[n] for n in range(3))
 cross=(u[1]*v[2]-u[2]*v[1],u[2]*v[0]-u[0]*v[2],u[0]*v[1]-u[1]*v[0])
 normal=tuple(normals[a][n]+normals[b][n]+normals[c][n] for n in range(3))
 triangles.extend((a,b,c) if sum(cross[n]*normal[n] for n in range(3))>0 else (a,c,b))

TETS=((0,5,1,6),(0,1,2,6),(0,2,3,6),(0,3,7,6),(0,7,4,6),(0,4,5,6))
for k in range(NZ):
 for j in range(NY):
  for i in range(NX):
   ids=[idx(i,j,k),idx(i+1,j,k),idx(i+1,j+1,k),idx(i,j+1,k),idx(i,j,k+1),idx(i+1,j,k+1),idx(i+1,j+1,k+1),idx(i,j+1,k+1)]
   if all(values[n]>=0 for n in ids) or all(values[n]<0 for n in ids):continue
   for tet in TETS:
    inside=[ids[n] for n in tet if values[ids[n]]<0];outside=[ids[n] for n in tet if values[ids[n]]>=0]
    if len(inside)==1:face(*(edge(inside[0],n) for n in outside))
    elif len(inside)==3:face(*(edge(outside[0],n) for n in inside))
    elif len(inside)==2:
     a,b=inside;c,d=outside
     e0,e1,e2,e3=edge(a,c),edge(a,d),edge(b,d),edge(b,c)
     face(e0,e1,e2);face(e0,e2,e3)

# Verify a closed manifold with one through-hole (Euler characteristic zero).
from collections import Counter
edge_uses=Counter()
for a,b,c in zip(triangles[::3],triangles[1::3],triangles[2::3]):
 for u,v in ((a,b),(b,c),(c,a)):edge_uses[tuple(sorted((u,v)))]+=1
assert all(count==2 for count in edge_uses.values()), 'Open or nonmanifold surface'
assert len(verts)-len(edge_uses)+len(triangles)//3==0, 'Unexpected topology'

# Coordinates are authored in modeling units, enlarged for the final scene.
positions=array('f',(v*1.35 for p in verts for v in p))
packed_normals=array('h',(round(max(-1,min(1,v))*32767) for p in normals for v in p))
stride=2 if len(verts)<65536 else 4
indices=array('H' if stride==2 else 'I',triangles)
header=struct.pack('<4sIII',b'FRHT',len(verts),len(triangles),stride)
path=Path(__file__).resolve().parents[1]/'assets/heart.mesh'
path.write_bytes(header+positions.tobytes()+packed_normals.tobytes()+indices.tobytes())
print(f'{path.name}: {len(verts)} vertices, {len(triangles)//3} triangles, {path.stat().st_size} bytes')
