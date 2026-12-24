// Shrunk's extension to the Blood XR forward pass. The extra depth and
// indirect light textures are baked on room changes, never once per eye.
export const MINIATURE = `
#if SHADE == LIT
in highp vec3 miniature;
in highp vec3 v_piece;
in mediump vec3 v_localDir;
uniform mediump sampler2D u_noise;
uniform highp sampler2DShadow u_garden;
uniform mediump sampler2DArray u_atlas;
uniform mediump sampler3D u_field;
uniform mediump samplerCube u_reflections;
uniform highp sampler2DShadow u_moving;

// The probe is local to this room. Decompress only its highlights, with
// the sun and colour temperature of the current hour.
vec3 reflectedRoom(vec3 dir,float blur) {
  // Cube gradients change quickly at the silhouettes of a thin chrome
  // spindle or an eye. Account for this to avoid sparkle in stereo.
  vec3 delta=fwidth(dir);
  float mip=max(blur,log2(max(1.,length(delta)*44.)));
  vec3 lit=textureLod(u_reflections,dir,mip).rgb;
  vec3 linear=lit*lit;
  float power=clamp(dot(e_sun_color.rgb,vec3(.081,.143,.061)),.156,1.2);
  return linear*(.19+.95*power)/max(vec3(.39),1.-.831*linear);
}

highp float gardenShade(highp vec3 p, vec3 n) {
  highp vec3 x = p + n * .046;
  highp vec2 uv = (x.xz + x.y*e_cast.xy)/78. + .5;
  if (max(abs(uv.x-.5),abs(uv.y-.5))>.497) return 1.;
  highp float z = .875 - (x.y+.041)/64.;
  highp vec2 o = vec2(.000853,.00039);
  float direct=.25 * (texture(u_garden,vec3(uv+o,z)) + texture(u_garden,vec3(uv-o,z)) +
    texture(u_garden,vec3(uv+vec2(-o.y,o.x),z)) + texture(u_garden,vec3(uv+vec2(o.y,-o.x),z)));
  highp vec3 m=vec3(uv,z-.00146);
  highp vec2 penumbra=vec2(.00112,.00081);
  float moving=(texture(u_moving,m+vec3(penumbra,0.))+texture(u_moving,m-vec3(penumbra,0.))+
    texture(u_moving,m+vec3(penumbra.y,-penumbra.x,0.))+texture(u_moving,m+vec3(-penumbra.y,penumbra.x,0.)))*.25;
  return min(direct,.17+.83*moving);
}
// Differential surface gradient. The microdetail fades naturally with the mip
// choice and at oblique angles, including changes in the XR render scale.
vec3 grainRelief(vec3 n, highp float height){
  highp vec3 x=dFdx(miniature),y=dFdy(miniature);
  highp vec3 a=cross(y,n), b=cross(n,x);
  highp float den=dot(x,a);
  highp vec3 slope=(a*dFdx(height)+b*dFdy(height))*sign(den);
  return normalize(n-clamp(slope/max(1.e-10,abs(den)),vec3(-.43),vec3(.43)));
}
vec3 macroLight(vec3 base, vec3 n, vec3 v, inout float alpha) {
  highp vec3 p = miniature;
  int id = int(m_params.x - 199.5);
  bool pouring=id==43;
  if(id==31||pouring)id=5;
  highp float t = e_lamp_color.a;
  if(id==44) {
    // A translucent curtain of travelling bands. Use world scale so the
    // frequency stays gentle from either side of an open doorway.
    vec2 uv=v_uv*2.-1.;
    float lip=max(abs(uv.x),abs(uv.y));
    float pulse=sin(uv.y*11.4-t*2.8+uv.x*uv.x*2.3);
    float ripple=pow(max(0.,pulse),22.);
    float haze=.35+.21*cos(2.6*t+uv.x);
    alpha=clamp(.181+.4*smoothstep(.49,1.,lip)+.167*haze+.18*ripple,.1,.821);
    return base*(.6+.39*haze+ripple)+vec3(.091,.166,.087)*haze;
  }
  float sun = gardenShade(p,n);
  float facing = clamp(dot(v,n),0.,1.);
  float edge = 1.-facing;
  float back = max(dot(-v,e_sun.xyz),0.);
  float leaf = 0.;
  highp vec3 tc = (p + n*.32 + vec3(32.,0.,32.))*vec3(.015625,.0546875,.015625);
  vec4 room = texture(u_field,tc);
  highp vec2 uv = abs(n.y)>.65 ? p.xz : abs(n.x)>.68 ? p.zy : p.xy;
  vec3 axial=abs(v_localDir);
  highp vec2 plane=axial.y>.68?v_piece.xz:axial.x>.68?v_piece.zy:v_piece.xy;
  vec3 motif=normalize(v_localDir);
  vec3 symmetric=vec3(abs(motif.x),motif.yz);
  if(id==22) {
    // A single curved cornea contains the iris, pupil and paired catches.
    vec2 here=motif.xy;
    float radius=length(here);
    float iris=1.-smoothstep(.777,.884,radius);
    float pupil=1.-smoothstep(.49,.55,length(here*vec2(1.15,.874)));
    float streak=.77+.23*sin(atan(here.y,here.x)*38.);
    base=mix(vec3(.009,.009,.016),base*(.68-here.y*.44)*streak,iris);
    base=mix(base,vec3(.002,.004,.009),pupil);
    if(motif.z>0.)base=vec3(.006,.012,.017);
  } else if(id==23 || id==24){
    // Markings live in shell space so they never float off an animated wing.
    float seam=1.-smoothstep(.008,.019,symmetric.x);
    float edgeTrim=1.-smoothstep(.027,.06,motif.y);
    if(id==23){
      float spot=min(distance(symmetric,vec3(.556,.656,-.511)),distance(symmetric,vec3(.829,.529,.182))*.857);
      spot=min(spot,distance(symmetric,vec3(.47,.542,.7))*.98);
      spot=min(spot,distance(symmetric,vec3(.921,.235,-.309))*1.29);
      spot=min(spot,distance(symmetric,vec3(.288,.951,.126))*1.17);
      float black=1.-smoothstep(.164,.177,spot);
      base*=vec3(.95+.173*motif.y,.48+.92*motif.y,.31+.485*motif.y);
      base=mix(base,vec3(.008,.008,.017),black);
    }else{
      float line=pow(.5+.5*sin(57.*symmetric.x+.46*motif.z),7.);
      base=mix(base,vec3(.173,.918,.73),.29*line);
      base=mix(base,vec3(.188,.064,.342),edge*edge);
    }
    base=mix(base,vec3(.012,.008,.014),max(.98*seam,.79*edgeTrim));
    vec4 speck=texture(u_noise,v_uv*vec2(9.,6.));
    base*=.90+.19*speck.g;
    n=grainRelief(n,.0029*speck.g);
  } else if(id==25 || id==26 || id==21 || id==28){
    float span=v_uv.x, chord=v_uv.y;
    float band=abs(chord-.5);
    float border=min(1.-span,.5-band);
    float path=chord + .09*sin(span*3.9+chord*3.) + .052*span;
    float freckle=texture(u_noise,v_uv*1.92).g;
    float vein=pow(.5+.5*cos(path*41.),13.);
    float line=pow(.5+.5*sin(span*33.-chord*4.),9.);
    if(id==21){
      float net=max(vein,line)*.76;
      base*=1.-.73*max(net,1.-smoothstep(.022,.042,border));
      alpha=.37+.53*net;
      leaf=.1;
    }else if(id==28){
      float rib=pow(.5+.5*sin(57.*chord+.4*span+freckle*.8),4.);
      base*=.59+.31*span+.14*rib+.111*freckle;
      base=mix(base,vec3(1.,.53,.061),.71*(1.-smoothstep(.05,.27,span)));
      leaf=.41+.579*back;
    }else{
      vec3 trim=id==25?vec3(.013,.009,.018):vec3(.477,.215,.043);
      vec3 ivory=vec3(1.,.843,.564);
      vec2 eyePos=(v_uv-vec2(.666,.436))*vec2(1.47,1.);
      float cell=length(eyePos);
      float scallop=border-.022*sin(path*31.);
      float dark=1.-smoothstep(.071,.099,scallop);
      float dots=(1.-smoothstep(.015,.022,abs(scallop-.041)))*smoothstep(.48,.94,sin(path*39.+span*27.));
      base*=.693+span*.347+.259*freckle;
      base=mix(base,trim,max(dark,vein*(id==25?.92:.46)));
      base=mix(base,ivory,dots);
      base=mix(base,trim,1.-smoothstep(.124,.131,cell));
      base=mix(base,ivory,1.-smoothstep(.087,.092,cell));
      base=mix(base,id==25?vec3(.051,.26,.25):vec3(.931,.614,.3),1.-smoothstep(.052,.061,cell));
      leaf=.251+.511*back;
    }
  } else if(id==6 || id==7) {
    float u=abs(v_uv.x-.5);
    highp float dev=texture(u_noise,v_uv*vec2(.88,.45)).g-.5;
    float midrib=1.-smoothstep(.001,.018,u);
    float vein=cos((v_uv.y-u*.29-u*u*.21+dev*.026)*57.);
    float minor=sin(v_uv.x*94.+dev*6.);
    float veins=pow(max(0.,vein),9.)*smoothstep(.0,.065,u);
    base *= (.49 + .82*v_uv.y + .052*minor+dev*.51)*(1.+.43*midrib+.17*veins);
    base += vec3(.018,.027,.001)*v_uv.y;
    leaf=.123+.58*back*back;
    n=normalize(n+vec3(dev*.11,.003*minor,.029*veins));
  } else if(id==4 || id==5) {
    highp vec2 shift = vec2(t*.043,t*.014);
    vec4 a=texture(u_noise,uv*.11+shift), b=texture(u_noise,uv.yx*.29-shift*.8);
    vec2 wave = (a.ba+b.ab-1.);
    n=normalize(n+vec3(wave.x,0.,wave.y)*(id==4?.43:.046));
    base += vec3(.05,.24,.35)*pow(max(a.g+b.g-.65,0.),3.);
    if(id==4) {
      vec2 swell=vec2(sin(3.22*uv.x+1.54*t+uv.y),cos(2.29*uv.y+uv.x*.59+t))*.054;
      n=normalize(n+vec3(swell.x,.0,swell.y));
      float foam=smoothstep(.519,.66,abs(wave.r)+abs(wave.g));
      base+=vec3(.26,.84,1.06)*foam;
    }
    alpha = mix(alpha,1.,edge*edge);
  } else if(id==8) {
    vec4 dust=texture(u_noise,p.xz*.148);
    vec3 soil=texture(u_atlas,vec3(plane*.271+vec2(.196,.391)+.043*dust.ab,0.)).rgb;
    float clod=dot(soil,vec3(.38,.52,.1));
    base*=mix(vec3(.38),soil*vec3(2.84,3.88,5.18),.85)*(.75+.418*dust.g);
    n=grainRelief(n,clod*.043);
  } else if(id==10) {
    vec4 knot=texture(u_noise,plane*vec2(.095,.052));
    vec3 wood=texture(u_atlas,vec3(plane*vec2(.156,.097)+vec2(.213,.549)+.023*knot.zw,1.)).rgb;
    base*=(.58+.65*knot.g)*(.12+wood*vec3(1.21,1.64,2.37));
    n=grainRelief(n,wood.g*.027);
  } else if(id==16) {
    highp vec2 block=abs(fract(uv/4.)-.5);
    float grout=smoothstep(.487,.497,max(block.x,block.y));
    base *= (1.-.63*grout)*(.92+.15*texture(u_noise,uv*.187).g);
    n=grainRelief(n,-grout*.043);
  } else if(id==9 || id==18 || id==27) {
    if(id==9) {
      highp vec2 woven=plane*.419 + vec2(.328,.194);
      vec3 thread=texture(u_atlas,vec3(woven,2.)).rgb;
      float tone=dot(thread,vec3(.32,.52,.16));
      base *= .13+1.23*tone;
      n=grainRelief(n,tone*.035);
    } else {
      vec3 silk=texture(u_atlas,vec3(v_uv*vec2(4.,1.71)+vec2(.121,.283),3.)).rgb;
      base *= .023+1.424*silk.g;
      if(id==27){
        float side=abs(motif.x);
        vec3 cream=vec3(1.,.784,.486);
        float strand=.054*(silk.g-.6);
        float cheek=1.-smoothstep(.35,.439,side+max(0.,motif.y+.309)*.815+strand);
        base=mix(base,cream,cheek*smoothstep(.12,.59,-motif.z));
        float brow=abs(sin(13.4*side+motif.y+strand));
        float mark=max(smoothstep(.45,.81,motif.y+.18*brow+strand)*(1.-smoothstep(.43,.76,brow)),
          smoothstep(.51,.89,side+strand)*pow(max(0.,cos(16.8*motif.y+3.*side)),3.));
        base=mix(base,base*vec3(.48,.223,.163),mark);
      }
      n=grainRelief(n,silk.g*.045);
    }
  } else if(id==30) {
    // Speckled paint with a worn edge on the cast iron controls.
    // Broad and soft, so it still reads as paint an arm's length away.
    vec4 fleck=texture(u_noise,plane*.47);
    float wear=smoothstep(.55,1.02,fleck.g+fleck.r*.181);
    base*=.93+.13*fleck.g;
    base=mix(base,base*vec3(.77,.7,.66),wear*.34);
    n=grainRelief(n,fleck.g*.0016);
  } else if(id==32 || id==33) {
    // Carded felt and the deeper ribs on a corduroy cushion.
    vec4 nap=texture(u_noise,plane*.59);
    vec3 wool=texture(u_atlas,vec3(plane*.357+vec2(.328,.194)+nap.ab*.04,2.)).rgb;
    float tone=dot(wool,vec3(.32,.52,.16));
    float wale=.5+.5*cos(plane.x*31.4+nap.g*.36);
    float stitch=id==33?pow(wale,1.7):nap.r;
    base*=(.39+.98*tone)*(.674+.41*stitch);
    n=grainRelief(n,tone*.022+stitch*.025);
    base+=.018*edge*edge;
  } else if(id==34){
    highp float stack=v_piece.y*29.6;
    float layer=.5+.5*cos(stack*6.28318+sin(plane.x*.93)*.094);
    float pages=mix(layer,.5,smoothstep(.22,.83,fwidth(stack)));
    vec4 speck=texture(u_noise,plane*vec2(.11,4.86));
    float sheet=1.-smoothstep(.59,.851,axial.y);
    base*=(.953+.065*speck.r)*mix(1.,.55+.396*pages+.349*speck.g,sheet);
    n=grainRelief(n,(pages*.0026+speck.g*.0053)*sheet);
  } else if(id==35){
    float w=abs(v_uv.x-.5);
    float vein=v_uv.y-w*.427-.371*w*w;
    vec4 spots=texture(u_noise,v_uv*1.13);
    float branch=pow(.5+.5*cos(vein*61.+spots.g*.59),21.);
    float lung=1.-smoothstep(.003,.011,w)+.57*branch;
    base*=.68+.471*spots.g+.167*v_uv.y;
    base+=vec3(.17,.19,.041)*lung;
    n=grainRelief(n,.006*spots.g+.021*lung);
    leaf=.112+.413*back;
  } else if(id==36){
    vec4 wax=texture(u_noise,v_uv*vec2(2.45,1.78));
    base*=.71+.318*wax.g+.26*motif.y;
    base+=vec3(.057,.031,.006)*pow(edge,3.);
    n=grainRelief(n,wax.g*.011);
    leaf=.073;
  } else if(id==38) {
    float a=motif.z*1.66+motif.x*3.86+motif.y*1.49;
    float swirl=.5+.5*sin(5.2*a+motif.y*3.+sin(2.24*a));
    base=mix(base,vec3(.946,.59,.158),.65*pow(swirl,3.));
  } else if(id==39){
    vec4 bits=texture(u_noise,plane*1.21);
    vec3 cork=texture(u_atlas,vec3(plane*.245+bits.ab*.062,0.)).rgb;
    float crumb=(cork.g+bits.g)*.5;
    base*=.387+1.329*crumb;
    n=grainRelief(n,crumb*.084);
  } else if(id==41) {
    vec3 cloth=texture(u_atlas,vec3(plane*1.42+vec2(.74,.548),2.)).rgb;
    float fibre=dot(cloth,vec3(.34,.57,.09));
    base*=.686+.571*fibre;
    n=grainRelief(n,fibre*.0031);
  } else if(id==40 && motif.z>0.){
    // A painted smile and warm cheeks wrap around the little wooden faces.
    // Keep the line antialiased when the player looks up from a tiny scale.
    vec2 xy=motif.xy;
    float cheek=1.-smoothstep(.011,.291,length(vec2(abs(xy.x)-.478,xy.y+.247)));
    float mouth=abs(xy.y+.453-1.21*xy.x*xy.x-.036*xy.x);
    float aa=min(.083,fwidth(mouth))+.006;
    float line=(1.-smoothstep(.019,.019+aa,mouth))*(1.-smoothstep(.268,.29+aa,abs(xy.x)));
    float flush=.11*(1.-smoothstep(.023,.105,mouth))*(1.-smoothstep(.197,.313,abs(xy.x)));
    base=mix(base,base*vec3(1.07,.511,.533)+vec3(.105,.013,.018),.78*cheek+flush);
    base=mix(base,vec3(.084,.016,.012),line);
  } else if(id==48) {
    // Coloured glass, with two layers of mineral inclusions at different
    // depths. Slow changing parallax keeps the flecks inside the sphere.
    vec3 buried=motif-.19*v;
    vec2 swirl=buried.xy+vec2(.39,-.14)*buried.z;
    vec4 cloud=texture(u_noise,swirl*.562);
    vec4 glint=texture(u_noise,motif.zy*1.227+.136*cloud.rg);
    float streak=pow(.5+.5*cos(18.*swirl.y+21.*cloud.g),7.);
    float sparkle=smoothstep(.766,.913,glint.g);
    vec3 stone=mix(base*.378,base*1.434,cloud.g);
    base=mix(stone,vec3(1.,.584,.156),sparkle*.946+.241*streak);
    base+=vec3(.146,.117,.178)*(1.-edge)*cloud.b;
  } else if(id==47){
    // Achene and sunken rim are projected with the surface. Unlike a thin
    // layer of separate seeds, this cannot detach or flicker at a distance.
    highp vec2 q=v_uv*vec2(38.,18.);
    q.x+=mod(floor(q.y),2.)*.5;
    vec2 d=(fract(q)-.5)*vec2(1.18,.868);
    float radius=length(d);
    float aa=clamp(.75*fwidth(radius),.006,.16);
    float seed=1.-smoothstep(.122-aa,.122+aa,radius);
    float dip=1.-smoothstep(.097,.247,radius);
    float flesh=texture(u_noise,v_uv*vec2(12.,7.)).g;
    base*=vec3(.829+.604*flesh,.357+flesh,.517)*(.99-.32*dip);
    base=mix(base,vec3(.959,.49,.109),seed*.976);
    n=grainRelief(n,.032*seed-.046*dip+.007*flesh);
    leaf=.08;
  } else if(id==45){
    // Opaque ice with trapped air, hairline fractures and an undulating
    // polished top. Translucent geometry is reserved for newly formed ice.
    vec4 field=texture(u_noise,uv*.063);
    vec4 frost=texture(u_noise,uv*.71+field.r*.038);
    vec4 mist=texture(u_noise,uv*.151+field.gb*.074);
    float fault=abs(mist.g-.422);
    float line=(1.-smoothstep(.002,.014+fwidth(fault),fault))*smoothstep(.25,.76,field.b);
    float rime=smoothstep(.49,.795,.46*field.g+.2*frost.g+.34*mist.g);
    float flash=smoothstep(.784,.886,frost.g)*smoothstep(.45,.62,field.g);
    base=base*(.49+.541*mist.g+.21*field.b);
    base=mix(base,vec3(.904,.972,1.),min(1.,.817*rime+.412*line+.747*flash));
    n=grainRelief(n,.036*field.g+.013*mist.g+frost.b*(.002+rime*.011));
    leaf=.17*edge;
  } else if(id==46){
    vec4 cushion=texture(u_noise,uv*.406);
    vec4 tufts=texture(u_noise,uv*2.81+cushion.rg*.147);
    float tip=smoothstep(.42,.81,.57*tufts.g+.43*cushion.g);
    base*=vec3(.496,.597,.327)+tip*vec3(.63,.58,.16);
    n=grainRelief(n,tufts.g*.022+cushion.g*.036);
    leaf=.128*tip;
  } else if(id==2 || id==1 || id==17) {
    vec4 brushed=texture(u_noise,plane*vec2(.5,3.6));
    float bead=brushed.g-.5;
    base*=1.+bead*(id==2?.34:.11);
    if(id==2)n=grainRelief(n,.0026*bead);
  }
  vec3 color=lit(base,n,v);
  float ao=1.-.66*room.a;
  color *= mix(vec3(.323,.418,.562),vec3(1.),sun)*ao;
  color += base * leaf * vec3(1.33,1.431,.4) * (sun*.58+.4) * e_sun_color.rgb*.47;
  color += (.01+.132*back)*edge*edge*edge*e_sun_color.rgb*(.27+.73*sun);
  if(id==18 || id==9 || id==27 || id==32 || id==33){
    color+=sqrt(base)*(.29*pow(edge,2.)+.091*back)*(.19+.71*sun)*e_sun_color.rgb;
  }
  if (id==48 || id==47 || id==45 || id==4 || id==5 || id==1 || id==2 || id==16 || id==21 || id==22 || id==23 || id==24 || id==30 || id==36 || id==37 || id==38) {
    vec3 ref=reflect(-v,n);
    float shine=max(0.,dot(ref,e_sun.xyz));
    float windowLight=pow(max(0.,dot(ref,vec3(-.621,.67,.41))),35.);
    float wide=pow(max(0.,dot(ref,vec3(.41,.74,.532))),14.);
    vec3 mirror=sky(ref.y,.1);
    if(textureSize(u_reflections,0).x>1){
      float blur=id==45?1.88:id==36?3.45:id==30?2.81:id==2?2.25:id==16?3.1:id==1?2.68:id==4?.58:id==22?1.72:.24;
      vec3 image=reflectedRoom(ref,blur);
      float fresnel=pow(edge,3.);
      if(id==5){
        // As a ray leaves the back of a round bead, the surface normal is
        // tilted a second time. The garden appears inverted inside the drop.
        vec3 through=refract(-v,n,.75);
        vec3 farNormal=normalize(n-2.*dot(through,n)*through);
        vec3 outRay=refract(through,-farNormal,1.332);
        vec3 lens=reflectedRoom(outRay,.19);
        color=mix(color,lens*vec3(.82,1.035,1.129),.764-.45*fresnel);
        color+=image*(.064+.72*fresnel);
        color+=pow(max(0.,dot(-n,e_sun.xyz)),8.)*vec3(.27,.51,.63);
      }else if(id==45){
        color+=image*vec3(.101,.164,.246)*(.68+fresnel*2.4);
      }else if(id==4){
        color=mix(color,image*vec3(.87,1.03,1.16),.089+.619*fresnel);
      }else{
        float opacity=id==37?.86:id==38?.426:id==36?.016:id==2?.218:id==22?.061:id==16?.064:.036;
        color+=image*(opacity*(.69+edge*edge));
      }
      mirror=mix(mirror,image,id==22?.212:.51);
    }
    float film=(id==48||id==45||id==5||id==4||id==21||id==22)?1.:id==2?.54:.26;
    color+=mirror*film*(.011+.285*edge*edge);
    color+=(vec3(1.,.865,.588)*pow(shine,96.)*3.6*sun+
      vec3(.67,.878,1.1)*windowLight+vec3(1.,.79,.37)*wide*.4)*film*(.26+.24*e_sun_color.r);
    if(id==22 && motif.z<0.){
      vec2 xy=motif.xy;
      float mainSpot=1.-smoothstep(.134,.154,length(xy-vec2(.235,.31)));
      float dotSpot=1.-smoothstep(.046,.069,length(xy-vec2(.405,.073)));
      color+=vec3(.96,1.,1.)*(3.9*mainSpot+1.8*dotSpot);
      color+=vec3(.031,.047,.078)*smoothstep(.07,.67,xy.y);
    }
    if(id==5){
      color+=vec3(.56,.69,.8)*pow(edge,3.)+vec3(.014,.07,.054)*max(0.,-n.y);
      alpha=clamp(.411+.461*edge*edge+.83*windowLight+wide*.55+shine*shine*.23,.19,.95);
    }
  }
  if(id==48)color+=base*(edge*1.914+.388);
  if(pouring){
    vec2 direction=vec2(v_uv.x,v_uv.y-t*2.306);
    vec4 flow=texture(u_noise,direction*vec2(.245,.617));
    float foam=smoothstep(.535,.833,flow.g+flow.b*.121);
    color+=vec3(.032,.21,.293)*(.493+flow.b)+vec3(.438,.786,.955)*foam;
    alpha=clamp(.426+foam*.54+edge*.62,0.,.97);
  }
  highp vec3 l=e_lamp.xyz-p;
  highp float strength=max(0.,1.-dot(l,l)*e_lamp.w);
  color+=base*e_lamp_color.rgb*strength*strength*(.2+.8*max(0.,dot(n,normalize(l))));
  color+=room.rgb*(.092+base*1.51)*(.47+ao*.59);
  vec3 cool=mix(vec3(.765,.853,.989),vec3(1.),sun);
  if(id==40 || id==42){
    // Broad bounce off the ground under hat brims, even in the tunnels.
    float key=.56+.44*max(0.,dot(n,vec3(.599,.604,.526)));
    color+=base*vec3(.433,.373,.326)*key*(.69+facing*.31);
    color+=sqrt(base)*vec3(.041,.026,.017)*facing;
  }
  if(id==4) color=color*vec3(.42,.68,.77)+vec3(.005,.041,.066);
  if(id==8) color*=vec3(.72,.735,.695);
  if(id==7 || id==6) color*=vec3(.76,.984,.69)*(.59+.61*v_uv.y);
  color+=base*vec3(.498,.397,.239)*max(0.,dot(n,vec3(-.49,.284,.795)))*(.39+e_sun_color.r*.16)*ao;
  return color*cool;
}
#endif`;
