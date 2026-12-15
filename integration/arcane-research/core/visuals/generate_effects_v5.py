from pathlib import Path
import math, json, zipfile
import numpy as np
from PIL import Image, ImageDraw, ImageFilter

ROOT=Path(__file__).parent
W,H,S,N,FPS,COLS=256,64,3,48,20,8
TAU=math.tau
COLORS=[(44,150,255),(174,84,255),(0,214,255),(169,116,255),(255,55,26),(255,185,43)]
IDS=['n2-effect-0','n2-effect-1','n2-effect-2','n2-effect-3','n2-effect-4','n2-effect-5']
NAMES=['Beziehung','Kausalpfeil','Aktiver Pfad','Unbekannte Kante','Konflikt','Hervorhebung']

def fade(x): return math.sin(math.pi*max(0,min(1,x)))**0.65

def conflict_contact(t):
    # Periodic tug-of-war: both opposing bolts and the flare share this point.
    return (128+24*math.sin(TAU*t+.3)+8*math.sin(TAU*3*t-.6),
            32+3.4*math.sin(TAU*2*t+.45)+1.4*math.sin(TAU*5*t))

def make_frame(i,t):
    rgb=COLORS[i]; size=(W*S,H*S)
    layers=[Image.new('L',size) for _ in range(3)]
    d=[ImageDraw.Draw(k) for k in layers]
    smoke=Image.new('L',size)
    sd=ImageDraw.Draw(smoke)
    def smoke_puff(x,y,rx,ry,opacity):
        sd.ellipse(tuple(round(z*S) for z in (x-rx,y-ry,x+rx,y+ry)),fill=round(255*opacity))
    def ring(x,y,r,width,opacity):
        for j,k in enumerate([2.6,1.3,1.]):
            d[j].ellipse(tuple(round(z*S) for z in (x-r,y-r,x+r,y+r)),outline=round(255*opacity),width=max(1,round(width*S*k)))
    def flare(x,y,burst):
        # Permanent hot core. Short asymmetric explosions enlarge the halo and
        # rays, but never extinguish the central point between bursts.
        idle=.5+.5*math.sin(TAU*2*t+.45)
        power=.74+.08*idle+.18*burst
        core=3.6+.7*idle+3.9*burst
        for j in range(17):
            angle=TAU*(j/17+.016*math.sin(j*2.7+TAU*t))+.17
            variation=.43+.57*(.5+.5*math.sin(j*9.7))
            r=(9+2.0*idle+16*burst)*variation
            c,ss=math.cos(angle),math.sin(angle)
            line([(x+c*2,y+ss*2),(x+c*r,y+ss*r)],.55+.45*burst,power*(.54+.34*burst))
        dot(x,y,core,power)

    def line(points,width=1,opacity=1,core=True):
        pts=[(round(x*S),round(y*S)) for x,y in points]
        if len(pts)<2:return
        d[0].line(pts,fill=round(220*opacity),width=max(1,round(width*S*2.7)),joint='curve')
        d[1].line(pts,fill=round(240*opacity),width=max(1,round(width*S*1.3)),joint='curve')
        if core:d[2].line(pts,fill=round(255*opacity),width=max(1,round(width*S)),joint='curve')
    def dot(x,y,r,opacity=1):
        for j,k in enumerate([2.4,1.35,0.65]):
            rr=r*k; d[j].ellipse(tuple(round(z*S) for z in (x-rr,y-rr,x+rr,y+rr)),fill=round(255*opacity))
    def wave(a,b,amp,cycles,phase,width=1,opacity=1,sign=1,offset=0):
        pts=[]
        for x in np.linspace(a,b,180):
            u=(x-a)/(b-a); y=32+offset+sign*amp*fade(u)*math.sin(TAU*(cycles*u+phase));pts.append((x,y))
        line(pts,width,opacity)
    def spark(x,y,r,op):
        line([(x-r,y),(x+r,y)],.85,op);line([(x,y-r),(x,y+r)],.85,op);dot(x,y,1.5,op)
    def lightning(a,b,phase,amplitude,opacity,seed,y_start=32,y_end=32):
        # Smooth periodic harmonic displacements. Endpoints are locked.
        pts=[]
        for j in range(22):
            u=j/21; x=a+(b-a)*u
            y=y_start+(y_end-y_start)*u+fade(u)*amplitude*(.55*math.sin(21*u+phase+seed)+.35*math.sin(63*u-phase*2+seed)+.22*math.sin(101*u+phase*3))
            pts.append((x,y))
        line(pts,1.05,opacity)
        for j in (5,11,16):
            x,y=pts[j]; direction=1 if b>a else -1
            side=1 if j%2 else -1
            line([(x,y),(x+direction*5,y+side*3),(x+direction*9,y+side*7)],.55,opacity*.52)
    a,b=11,245; L=b-a
    if i==0:
        # constant envelope, opposing phase velocities
        wave(a,b,8.5,1.65,-t,1.0,.90)
        wave(a,b,8.5,1.65,+t+.5,1.0,.86)
        for k in range(3):
            u=(t+k/3)%1; dot(a+L*u,32+8.5*fade(u)*math.sin(TAU*(1.65*u-t)),1.0,.7*fade(u))
        dot(a,32,1.6,.8);dot(b,32,1.6,.8)
    elif i==1:
        line([(a,32),(b,32)],.75,.28)
        # Travel with growth and disappearance at ends, no teleport visible.
        u=t; scale=0.25+0.75*fade(u); opacity=fade(u)
        x=a+L*u; length=72*scale; height=12*scale
        # Tip and tail fit throughout (tip is displaced inside valid range).
        x=max(a+length,min(b-1,x+length*(1-u)*.55))
        line([(x-length,32),(x,32)],1.5*scale,opacity)
        line([(x-height*1.4,32-height),(x,32),(x-height*1.4,32+height)],1.8*scale,opacity)
        line([(x-height*1.4,32-height),(x-height*.8,32),(x-height*1.4,32+height)],.7*scale,opacity*.8)
        for k in range(1,5): dot(x-length-k*3,32,1.0*scale,opacity*(1-k/5))
    elif i==2:
        line([(a,32),(b,32)],1.25,.78)
        wave(a,b,7.5,2.4,-2*t,1.0,.97)
        for k in range(4):
            u=(2*t+k/4)%1;dot(a+L*u,32+7.5*fade(u)*math.sin(TAU*(2.4*u-2*t)),1.6,.84*fade(u))
        dot(a,32,1.8,.85);dot(b,32,1.8,.85)
    elif i==3:
        # Two opposing discharges: moving wave fronts build toward centre.
        # Two pulses per loop; bolts extend simultaneously, contact = central flash.
        u=(2*t)%1
        reach=min(1.,u/.62); strength=(.45+.55*math.sin(math.pi*min(1,u/.95)))
        xl=a+(128-a)*reach; xr=b-(b-128)*reach
        if reach>.015:
            lightning(a,xl,TAU*4*t,9,strength,1.1)
            lightning(b,xr,-TAU*4*t,9,strength,4.2)
        # Purple smoke drifting inward from both ends, curls dispersing upward/downward.
        # Staggered particles use periodic ages with zero-opacity birth/death.
        for side in (-1,1):
            for k in range(13):
                age=(2*t+k/13+(0.027 if side==1 else 0))%1
                env=math.sin(math.pi*age)**1.4
                x=128+side*(115-103*age)+2.5*math.sin(TAU*(age+k*.173))
                y=32+(-1 if k%2 else 1)*(2.2+10*age)+3.6*math.sin(TAU*(age+k*.37))
                radius=1.9+4.4*age
                smoke_puff(x,y,radius*1.55,radius*.85,.42*env)
        # A soft central smoke plume is emitted when the bolts meet.
        for k in range(6):
            age=(u-.66+k*.024)%1
            env=math.sin(math.pi*min(1,age/.34))**1.5 if age<.34 else 0
            if env>0:
                x=128+math.cos(k*2.4)*age*41
                y=32+math.sin(k*2.4)*age*42
                smoke_puff(x,y,2.6+age*10,1.8+age*8,.42*env)
        # low-contrast residual dashed unknown link behind the travelling fronts
        for x in range(a,b,15):line([(x,32),(min(x+4,b),32)],.55,.18)
        flash=math.exp(-((u-.66)/.085)**2)
        if flash>.025:
            spark(128,32,5+10*flash,flash)
            dot(128,32,3.8,flash)
        dot(a,32,1.3,.55);dot(b,32,1.3,.55)
    elif i==4:
        cx,cy=conflict_contact(t)
        # Two independent red bolts always meet at the same moving contact.
        lightning(a,cx,TAU*4*t,10,.88,2.4,y_end=cy)
        lightning(b,cx,-TAU*4*t,10,.88,4.9,y_end=cy)
        # Three unevenly spaced flashes; each throws short ballistic embers.
        events=((.12,1.),(.46,.79),(.78,.93))
        power=.0
        for ei,(event,strength) in enumerate(events):
            age=(t-event)%1
            # Fast rise, slower decay; wrapped ages make the loop seamless.
            p=strength*(math.exp(-age/.038)-math.exp(-age/.006)) if age<.22 else 0
            power=max(power,p*1.55)
            if age<.18:
                for k in range(19):
                    angle=TAU*((k*.61803398875+ei*.127)%1)
                    speed=90+((k*37+ei*19)%110)
                    elapsed=age*2.4
                    r=2+speed*elapsed*.67
                    # Embers detach from the contact at the instant of emission.
                    ex,ey=conflict_contact(event)
                    x=ex+math.cos(angle)*r
                    y=ey+math.sin(angle)*r*.34+5*elapsed**2
                    op=(1-age/.18)**1.6*min(1,age/.009)
                    if 5<x<251 and 4<y<60:
                        tail=2+5*op
                        line([(x-math.cos(angle)*tail,y-math.sin(angle)*tail*.34),(x,y)],.85,op*.94)
                        dot(x,y,.75+.55*op,op)
        flare(cx,cy,min(1,power))
    else:
        # Both halves phase toward centre; envelope narrows at fixed ends.
        pulse=.78+.16*math.cos(TAU*t)
        line([(a,32),(b,32)],.85,.65*pulse)
        wave(a,128,6,1.15,-t,1,.85*pulse)
        wave(128,b,6,1.15,+t+.15,1,.85*pulse)
        for k in range(2):
            u=(t+k/2)%1
            dot(a+(128-a)*u,32,1.2,.65*fade(u));dot(b-(b-128)*u,32,1.2,.65*fade(u))
        # Round sun core, with outward-moving concentric spherical wavefronts.
        # Three staggered rings: each fades to zero at the end of its life.
        for k in range(3):
            age=(t+k/3)%1
            radius=4.5+22*age
            op=(math.sin(math.pi*age)**.7)*(1-.55*age)*.74
            ring(128,32,radius,.85,op)
        sun=4.3+.65*math.cos(TAU*t)
        dot(128,32,sun,pulse)
        ring(128,32,sun+1.3,.8,.82*pulse)
        dot(a,32,1.4,.65);dot(b,32,1.4,.65)
    out=Image.new('RGBA',size)
    if i==3:
        fog=Image.new('RGBA',size,(145,72,221,0))
        fog.putalpha(smoke.filter(ImageFilter.GaussianBlur(2.2*S)))
        out=Image.alpha_composite(out,fog)
    for mask,blur,strength,col in [(layers[0],3.8,.52,rgb),(layers[1],1.2,.80,rgb),(layers[2],.22,.96,tuple(round(c*.28+255*.72) for c in rgb))]:
        mask=mask.filter(ImageFilter.GaussianBlur(blur*S)).point(lambda p:round(p*strength))
        layer=Image.new('RGBA',size,col+(0,));layer.putalpha(mask);out=Image.alpha_composite(out,layer)
    return out.resize((W,H),Image.Resampling.LANCZOS)

meta={'revision':'W18.7b-effects-v5','frameWidth':W,'frameHeight':H,'columns':COLS,'rows':N//COLS,'frames':N,'fps':FPS,'loop':True,'anchor':[.5,.5],'effects':[]}
for i in range(6):
    name=IDS[i]+'.png'
    # Preserve all other V4 sheets byte-for-byte if present; regenerate conflict only.
    if i == 4 or not (ROOT/name).exists():
        sheet=Image.new('RGBA',(W*COLS,H*(N//COLS)))
        for f in range(N):sheet.paste(make_frame(i,f/N),((f%COLS)*W,(f//COLS)*H))
        sheet.save(ROOT/name,optimize=True)
    meta['effects'].append({'id':IDS[i],'label':NAMES[i],'file':name,'direction':'left-to-right' if i in (1,2) else 'opposed' if i in (0,3,5) else 'flicker'})
meta['changes']={'n2-effect-0': 'V2 unverändert', 'n2-effect-1': '72 px maximaler Pfeilschaft (V2: 39 px); wächst und schrumpft', 'n2-effect-2': 'V2 unverändert', 'n2-effect-3': 'Violette, weich auslaufende Rauchpartikel; gegenläufige Entladungen unverändert', 'n2-effect-4': 'Dauerhaft sichtbarer Flare folgt exakt der wandernden Kontaktstelle zweier roter Blitze; drei größere Explosionen mit radialen Funken, kein Pluszeichen', 'n2-effect-5': 'Runder pulsierender Sonnenkern, konzentrische auslaufende Wellen, einlaufende Längswellen'}
(ROOT/'manifest.json').write_text(json.dumps(meta,ensure_ascii=False,indent=2),encoding='utf-8')
# verify frames visibly change, transparent corners, actual dimensions
for e in meta['effects']:
    im=Image.open(ROOT/e['file']);assert im.size==(2048,384) and im.mode=='RGBA';assert im.getpixel((0,0))[3]==0
    frames=[im.crop(((f%COLS)*W,(f//COLS)*H,(f%COLS+1)*W,(f//COLS+1)*H)).tobytes() for f in range(N)]
    assert len(set(frames))>=24, e['id']
    print(e['id'],len(set(frames)), 'unique frames', (ROOT/e['file']).stat().st_size)
