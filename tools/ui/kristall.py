# Cut crystals as they are: a clear body with table, crown and pavilion, light that bends inside, a dark bed below and a faint glow of its own.
# python kristall.py <out dir> [names]   needs goldknopf.py next to it
import sys,os,math
_kr=sys.argv;sys.argv=[_kr[0],_kr[1],'-'];_p=os.path.join(os.path.dirname(os.path.abspath(__file__)),'goldknopf.py')
_n=__name__;__file__=_p;__name__='kristall';exec(compile(open(_p).read(),_p,'exec'));__name__=_n;sys.argv=_kr
def glas(farbe=(150,232,255),ior=1.62):
    m=bpy.data.materials.new('glas');m.use_nodes=True;t=m.node_tree;p=t.nodes['Principled BSDF'].inputs
    p['Base Color'].default_value=(*lin(farbe),1);p['Transmission Weight'].default_value=1;p['IOR'].default_value=ior;p['Roughness'].default_value=.0
    # colour lies in the depth: thick parts are deep blue, thin edges almost white
    v=t.nodes.new('ShaderNodeVolumeAbsorption');v.inputs['Color'].default_value=(*lin((64,214,236)),1);v.inputs['Density'].default_value=2.2;t.links.new(v.outputs[0],t.nodes['Material Output'].inputs['Volume']);return m
def leuchtstoff(farbe,k):
    m=bpy.data.materials.new('l');m.use_nodes=True;p=m.node_tree.nodes['Principled BSDF'].inputs;p['Base Color'].default_value=(0,0,0,1);p['Emission Color'].default_value=(*lin(farbe),1);p['Emission Strength'].default_value=k;return m
def netz(V,F,mat,x,y,z):
    e=bpy.data.meshes.new('n');e.from_pydata(V,[],F);e.update();o=bpy.data.objects.new('n',e);bpy.context.scene.collection.objects.link(o);o.location=(x,y,z);o.data.materials.append(mat)
    bpy.context.view_layer.objects.active=o;o.select_set(True);bpy.ops.object.mode_set(mode='EDIT');bpy.ops.mesh.select_all(action='SELECT');bpy.ops.mesh.normals_make_consistent(inside=False);bpy.ops.object.mode_set(mode='OBJECT');o.select_set(False);return o
def schliff(x,y,w,h,z,m,n=8):
    # lozenge cut: a pointed outline, kite facets, and instead of a flat table a short ridge like on a grown crystal, so no face is a dull mirror. Deep pavilion, keel off centre
    def ring(k,z,o=0,sp=.60):
        P=[]
        for i in range(n):
            a=2*math.pi*(i+o)/n+math.pi/2;c,s=math.cos(a),math.sin(a);r=1/(abs(c)**(2*sp)+abs(s)**(2*sp))**(1/(2*sp));P.append((w*k*r*c,h*k*r*s,z))
        return P
    d=min(w,h);V=ring(1,0)+ring(.72,d*.36,.5)+ring(.40,d*.56)+ring(.55,-d*.42,.5)+[(w*.06,-h*.05,-d*.86),(-w*.05,h*.17,d*.80),(w*.04,-h*.15,d*.76)];c=4*n;F=[]
    for i in range(n):
        j=(i+1)%n;F+=[(i,j,n+i),(n+i,j,n+j),(n+i,n+j,2*n+j),(2*n+i,n+i,2*n+j),(i,3*n+i,j),(j,3*n+i,3*n+j),(3*n+i,c,3*n+j)]
    # ridge: the upper half leans to the upper point, the lower half to the lower one
    u=lambda i:c+1 if V[2*n+i][1]>=-1e-6 else c+2
    for i in range(n):
        j=(i+1)%n;F.append((2*n+i,u(i),2*n+j))
        if u(i)!=u(j):F.append((u(i),u(j),2*n+j))
    netz(V,F,m,x,y,z)
def edelstein(x,y,w,h,mg,z=.05,n=8,rand=.017,glut=1.):
    m=glas();schliff(x,y,w,h,z,m,n);d=min(w,h);P=[]
    for i in range(24):
        a=2*math.pi*i/24;c,s=math.cos(a),math.sin(a);r=1/(abs(c)**1.2+abs(s)**1.2)**(1/1.2);P.append((x+w*1.07*r*c,y+h*1.07*r*s))
    linie(P,rand,mg,True,z,eckig=True)
    # the bed: a dark bowl whose floor glows, brightest low in the middle. Every facet shows another piece of it
    b=bpy.data.materials.new('bett');b.use_nodes=True;t=b.node_tree;N=t.nodes;V=t.links.new;q=N['Principled BSDF'].inputs;q['Base Color'].default_value=(*lin((10,60,84)),1);q['Metallic'].default_value=.9;q['Roughness'].default_value=.25
    k=N.new('ShaderNodeTexCoord');mp=N.new('ShaderNodeMapping');mp.inputs['Scale'].default_value=(1/(w*.92),1/(h*.92),0);mp.inputs['Location'].default_value=(.10,.18,0);V(k.outputs['Object'],mp.inputs[0]);g=N.new('ShaderNodeTexGradient');g.gradient_type='SPHERICAL';V(mp.outputs[0],g.inputs[0]);r=N.new('ShaderNodeValToRGB');e=r.color_ramp.elements;e[0].position=.05;e[0].color=(0,.004,.012,1);e[1].position=.95;e[1].color=(.62,1,1,1);x1=e.new(.38);x1.color=(0,.055,.16,1);x1=e.new(.68);x1.color=(.02,.42,.70,1);V(g.outputs[0],r.inputs[0]);V(r.outputs[0],q['Emission Color']);q['Emission Strength'].default_value=1.25*glut
    netz([(px-x,py-y,0) for px,py in P]+[(0,0,-d*.35)],[(i,(i+1)%24,24) for i in range(24)],b,x,y,z-d*.90)
    # one hard little lamp for the white sparkle on single facets
    L=bpy.data.lights.new('f','POINT');L.energy=26*d*d*glut;L.shadow_soft_size=.012;o=bpy.data.objects.new('f',L);o.location=(x-w*.8,y+h*.9,z+d*2.4);bpy.context.scene.collection.objects.link(o)
def stein(x,y,w,h,mk,mg,z=.05,fassung=True):edelstein(x,y,w,h,mg,z,6 if w<.06 else 8,.017 if fassung else .010)
def probe(w,h,l):szene(w,h,l);edelstein(0,0,.62,1.05,metall(),.2,8,.05)
def raute(w,h,l):szene(w,h,l);edelstein(0,0,.30,.42,metall(),.1,8,.036)
def raute_leer(w,h,l):
    # the empty setting: a thin gold lozenge around darkness
    szene(w,h,l);m=metall();P=[(0,.46),(.33,0),(0,-.46),(-.33,0)];linie(P,.036,m,True,.1,eckig=True);b=email((8,40,50),.4);platte(P[::-1],.0,b)
E_DINGE={'probe':(probe,300,420),'raute':(raute,96,120),'raute_leer':(raute_leer,96,120)}
def fein(pfad):
    # what a lens does: contrast inside the stone and a soft glow around its light
    import numpy as np
    from PIL import Image,ImageFilter
    i=Image.open(pfad).convert('RGBA');a=np.asarray(i).astype(np.float32)/255;c,al=a[...,:3],a[...,3:]
    st=np.clip((c[...,2:3]-c[...,0:1])*4+.0,0,1)*np.clip((c.max(-1,keepdims=True)-.08)*6,0,1);l=c.mean(-1,keepdims=True);d=np.clip(l+(c-l)*1.25,0,1);d=np.clip((d-.42)*1.45+.44,0,1);c=c*(1-st)+d*st
    h=Image.fromarray((np.clip(c*al*st*np.clip((c.max(-1,keepdims=True)-.45)*2.2,0,1),0,1)*255).astype('uint8'));g=sum(np.asarray(h.filter(ImageFilter.GaussianBlur(r*i.width/300))).astype(np.float32)/255*k for r,k in((4,.45),(14,.75),(34,.7)))
    ga=np.clip(g.max(-1,keepdims=True),0,1);A=1-(1-al)*(1-ga);C=np.where(A>0,(c*al+g*(1-al*.55))/np.maximum(A,1e-4),0)
    Image.fromarray((np.clip(np.concatenate([C,A],-1),0,1)*255).round().astype('uint8')).save(pfad)
if __name__=='__main__':
    for n in sys.argv[2:]:
        f,w,h=(E_DINGE|DINGE)[n]
        for name,l in(('a',128),('b',52)):
            f(w,h,l);bpy.context.scene.render.resolution_percentage=int(os.environ.get('GROSS','100'));bpy.context.scene.cycles.max_bounces=16;bpy.context.scene.cycles.transmission_bounces=14;bpy.context.scene.render.filepath=f'{AUS}/{n}_{name}.png';bpy.ops.render.render(write_still=True)
            if n in('probe','raute','krone'):fein(f'{AUS}/{n}_{name}.png')
        print('FERTIG',n,flush=True)
