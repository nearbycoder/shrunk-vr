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

highp float gardenShade(highp vec3 p, vec3 n) {
  highp vec3 x = p + n * .046;
  highp vec2 uv = (x.xz + x.y*vec2(-.46,1.65))/78. + .5;
  if (max(abs(uv.x-.5),abs(uv.y-.5))>.497) return 1.;
  highp float z = .875 - (x.y+.041)/64.;
  highp vec2 o = vec2(.000853,.00039);
  return .25 * (texture(u_garden,vec3(uv+o,z)) + texture(u_garden,vec3(uv-o,z)) +
    texture(u_garden,vec3(uv+vec2(-o.y,o.x),z)) + texture(u_garden,vec3(uv+vec2(o.y,-o.x),z)));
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
  highp float t = e_lamp_color.a;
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
    if(id==4)base+=vec3(.41,.9,1.)*smoothstep(.49,.58,abs(wave.r)+abs(wave.g));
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
  if(id==18 || id==9 || id==27){
    color+=sqrt(base)*(.29*pow(edge,2.)+.091*back)*(.19+.71*sun)*e_sun_color.rgb;
  }
  if (id==4 || id==5 || id==1 || id==2 || id==16 || id==21 || id==22 || id==23 || id==24) {
    vec3 ref=reflect(-v,n);
    float shine=max(0.,dot(ref,e_sun.xyz));
    float windowLight=pow(max(0.,dot(ref,vec3(-.621,.67,.41))),35.);
    float wide=pow(max(0.,dot(ref,vec3(.41,.74,.532))),14.);
    vec3 mirror=sky(ref.y,.1);
    float film=(id==5||id==4||id==21||id==22)?1.:id==2?.54:.26;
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
      alpha=clamp(.23+.57*edge*edge+.83*windowLight+wide*.55+shine*shine*.23,.12,.93);
    }
  }
  highp vec3 l=e_lamp.xyz-p;
  highp float strength=max(0.,1.-dot(l,l)*e_lamp.w);
  color+=base*e_lamp_color.rgb*strength*strength*(.2+.8*max(0.,dot(n,normalize(l))));
  color+=room.rgb*(.092+base*1.51)*(.47+ao*.59);
  vec3 cool=mix(vec3(.765,.853,.989),vec3(1.),sun);
  if(id==4) color=color*vec3(.42,.68,.77)+vec3(.005,.041,.066);
  if(id==8) color*=vec3(.72,.735,.695);
  if(id==7 || id==6) color*=vec3(.76,.984,.69)*(.59+.61*v_uv.y);
  color+=base*vec3(.498,.397,.239)*max(0.,dot(n,vec3(-.49,.284,.795)))*(.39+e_sun_color.r*.16)*ao;
  return color*cool;
}
#endif`;
