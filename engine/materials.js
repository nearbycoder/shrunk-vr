import { Shape as S, Surface as M, Layout } from '../schema.js';

// Four slices share a sampler and a single network fetch. Keeping the layers
// separate lets a grazing-angle ray use the coarsest mip without atlas bleed.
let decoded;
async function loadMaterials(){
  const res=await fetch(new URL('../art/textures.webp',import.meta.url));
  if(!res.ok)throw new Error('Could not load the surface atlas.');
  const src=await createImageBitmap(await res.blob(),{colorSpaceConversion:'none'});
  const d=Math.floor(Math.min(src.width,src.height)*.5), pad=Math.ceil(d*.011);
  try {
    return await Promise.all([0,1,2,3].map(i=>createImageBitmap(src,
      d*(i%2)+pad,Math.floor(i*.5)*d+pad,d-pad*2,d-pad*2,{colorSpaceConversion:'none'})));
  } finally {src.close()}
}
export function loadSurfaces(renderer){
  const gl=renderer.gl;
  if(renderer.materialsJob && gl.isTexture(renderer.surfaceMap))return renderer.materialsJob;
  const handle=renderer.surfaceMap=gl.createTexture();
  gl.activeTexture(gl.TEXTURE3);
  gl.bindTexture(gl.TEXTURE_2D_ARRAY,handle);
  const fallback=new Uint8Array([91,61,37,255,207,147,93,255,200,174,142,255,238,181,122,255]);
  gl.texImage3D(gl.TEXTURE_2D_ARRAY,0,gl.RGBA,1,1,4,0,gl.RGBA,gl.UNSIGNED_BYTE,fallback);
  gl.texParameteri(gl.TEXTURE_2D_ARRAY,gl.TEXTURE_MIN_FILTER,gl.LINEAR);
  gl.texParameteri(gl.TEXTURE_2D_ARRAY,gl.TEXTURE_MAG_FILTER,gl.LINEAR);
  for(const axis of [gl.TEXTURE_WRAP_S,gl.TEXTURE_WRAP_T])gl.texParameteri(gl.TEXTURE_2D_ARRAY,axis,gl.MIRRORED_REPEAT);
  gl.activeTexture(gl.TEXTURE0);
  decoded??=loadMaterials();
  return renderer.materialsJob=decoded.then(maps=>{
    if(!gl.isTexture(handle))return;
    const {width,height}=maps[0];
    gl.activeTexture(gl.TEXTURE3);gl.bindTexture(gl.TEXTURE_2D_ARRAY,handle);
    gl.pixelStorei(gl.UNPACK_FLIP_Y_WEBGL,false);
    gl.pixelStorei(gl.UNPACK_PREMULTIPLY_ALPHA_WEBGL,false);
    gl.texImage3D(gl.TEXTURE_2D_ARRAY,0,gl.RGBA8,width,height,4,0,gl.RGBA,gl.UNSIGNED_BYTE,null);
    for(let i=0;i<4;i++)gl.texSubImage3D(gl.TEXTURE_2D_ARRAY,0,0,0,i,width,height,1,gl.RGBA,gl.UNSIGNED_BYTE,maps[i]);
    gl.generateMipmap(gl.TEXTURE_2D_ARRAY);
    gl.texParameteri(gl.TEXTURE_2D_ARRAY,gl.TEXTURE_MIN_FILTER,gl.LINEAR_MIPMAP_LINEAR);
    const ext=gl.getExtension('EXT_texture_filter_anisotropic');
    if(ext)gl.texParameterf(gl.TEXTURE_2D_ARRAY,ext.TEXTURE_MAX_ANISOTROPY_EXT,2);
    gl.activeTexture(gl.TEXTURE0);
  }).catch(error=>{
    // Keep the procedural detail and neutral fallback colours on packet loss.
    decoded=null;renderer.materialsJob=null;
    console.warn(error.message);
  });
}

const noVolume=new Set([M.label,M.panel,M.shadow,M.dew,M.threshold,M.stream,M.glass,M.water,M.halo,M.skybeam,M.sparkle,M.wing]);
// Each room carries a low-frequency field of reflected light and occlusion.
// A lamp or window only needs one trilinear lookup at runtime, regardless of
// how many bulbs can be seen. Alpha stores local occlusion, RGB stores light.
export function lightField(renderer,groups,scale=1){
  const gl=renderer.gl, w=112*scale,h=32*scale,d=w;
  const field=new Uint8ClampedArray(w*h*d*4);
  const step=64/w;
  function scatter(px,py,pz,rx,ry,rz,r,g,b,a){
    const minX=Math.max(0,Math.floor((px+32-rx)/step)),maxX=Math.min(w-1,Math.floor((px+32+rx)/step));
    const minZ=Math.max(0,Math.floor((pz+32-rz)/step)),maxZ=Math.min(d-1,Math.floor((pz+32+rz)/step));
    const minY=Math.max(0,Math.floor((py-ry)/step)),maxY=Math.min(h-1,Math.floor((py+ry)/step));
    for(let z=minZ;z<=maxZ;z++){
      const dz=((z+.5)*step-32-pz)/rz;
      for(let y=minY;y<=maxY;y++){
        const dy=((y+.5)*step-py)/ry;
        const fall=1-dz*dz-dy*dy;
        if(fall<=0)continue;
        let j=((z*h+y)*w+minX)*4;
        for(let x=minX;x<=maxX;x++,j+=4){
          const dx=((x+.5)*step-32-px)/rx;
          const q=fall-dx*dx;
          if(q<0)continue;
          const t=q*q*q;
          field[j]+=r*t;field[j+1]+=g*t;field[j+2]+=b*t;
          field[j+3]+=a*t;
        }
      }
    }
  }
  for(const p of groups)for(let i=0;i<p.length;i+=Layout.partStride){
    const m=p[i+1],c=p[i+2],x=p[i+3],y=p[i+4],z=p[i+5],l=p[i+6],height=p[i+7],width=p[i+8];
    if(p[i+13]!==-1||noVolume.has(m)||y>24||Math.abs(z)>33||Math.abs(x)>33)continue;
    const big=Math.max(l,height,width), small=Math.min(l,height,width);
    if(m===M.glow){
      const r=Math.min(9.5,1.23+3.43*big);
      const power=.56*Math.min(1.13,big*1.65);
      scatter(x,y,z,r,r,r,((c>>>16)/255)**2*230*power,((c>>8&255)/255)**2*204*power,((c&255)/255)**2*190*power,0);
    }else if(p[i]===S.blade){
      if(height>1.9)scatter(x,y,z,2.4,2.8,2.4,0,1,0,21);
    }else if(big<25&&small>.08&&big>.53){
      const amount=Math.min(1,small*1.1)*116;
      scatter(x,y,z,l*.57+1,height*.61+1,width*.57+1,0,0,0,amount);
      if(y-height*.5<.5)scatter(x,0,z,l*.63+1.2,1.42,width*.63+1.2,0,0,0,amount*.83);
    }
  }
  if(renderer.lightField)gl.deleteTexture(renderer.lightField);
  gl.activeTexture(gl.TEXTURE4);
  gl.bindTexture(gl.TEXTURE_3D,renderer.lightField=gl.createTexture());
  for(const axis of [gl.TEXTURE_WRAP_S,gl.TEXTURE_WRAP_T,gl.TEXTURE_WRAP_R])gl.texParameteri(gl.TEXTURE_3D,axis,gl.CLAMP_TO_EDGE);
  gl.texParameteri(gl.TEXTURE_3D,gl.TEXTURE_MIN_FILTER,gl.LINEAR);
  gl.texParameteri(gl.TEXTURE_3D,gl.TEXTURE_MAG_FILTER,gl.LINEAR);
  gl.texImage3D(gl.TEXTURE_3D,0,gl.RGBA8,w,h,d,0,gl.RGBA,gl.UNSIGNED_BYTE,new Uint8Array(field.buffer));
  gl.activeTexture(gl.TEXTURE0);
}
