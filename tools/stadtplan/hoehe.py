"""Terrain after the V0.19 elevation grid (harbour water = 0 m), with river gorge and shoreline."""
import numpy as np, json
from scipy.interpolate import RectBivariateSpline
from scipy.ndimage import distance_transform_edt, gaussian_filter
from PIL import Image, ImageDraw
G=json.load(open(__import__('os').path.dirname(__import__('os').path.abspath(__file__))+'/../../data/locations/geography-draft.json'))['terrainProfile']['grid']
N=1000
import lage
from lage import HG
def _mask(geom):
    im=Image.new('L',(N,HG),0);d=ImageDraw.Draw(im)
    for p in getattr(geom,'geoms',[geom]):
        d.polygon([tuple(q) for q in p.exterior.coords],fill=1)
        for i in p.interiors: d.polygon([tuple(q) for q in i.coords],fill=0)
    return np.asarray(im,bool)
def build(D):
    f=RectBivariateSpline(G['y'],G['x'],np.array(G['elevation_m'],float),kx=2,ky=2,s=60)
    yy,xx=np.mgrid[0:HG:10,0:N:10]; q=lage.inv(np.c_[xx.ravel()+5,yy.ravel()+5]); z=f.ev(np.clip(q[:,1],0,1000),np.clip(q[:,0],0,1000)).reshape(yy.shape).astype(np.float32); z=np.asarray(Image.fromarray(z).resize((N,HG),Image.BICUBIC),float)
    sea=_mask(D['sea']); ds=distance_transform_edt(~sea)
    z=np.maximum(z,1.5)*np.clip(ds/34,0,1)**.8
    dr=distance_transform_edt(~_mask(D['river'])); z-=13*np.exp(-(dr/9)**2)*np.clip(z/45,0,1)
    lk=_mask(D['lake']); dl=distance_transform_edt(~lk); lz=z[lk].mean(); w=np.exp(-(dl/16)**2); z=z*(1-w)+lz*w
    z=gaussian_filter(z,3); z[sea]=0; return np.maximum(z,0)
