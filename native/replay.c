// A deterministic ABI test, not a display driver. The binary tape contains
// commands recorded by the desktop game and stereoscopic Blood XR poses.
#include "shrunk.h"

static uint32_t mix(uint32_t hash,const void *source,size_t words){
    const uint8_t *p=source;
    for(size_t j=0;j<words;j++){
        uint32_t value;
        memcpy(&value,p+j*4,4);
        hash=(hash^value)*16777619u;
    }
    return hash;
}

static bool shapes(Shrunk *s){
    uint32_t hash=2166136261u;
    for(uint32_t id=0;id<s->out[OUT_MESH_COUNT];id++){
        uint32_t info[MESH_INFO_WORDS]={0};
        s->mesh_info(s->h,id,info,MESH_INFO_WORDS);
        if(s->trapped()||!info[0]||!info[1])return false;
        size_t nv=(size_t)info[0]*VERTEX_STRIDE,ni=info[1];
        float *v=calloc(nv,sizeof(float));
        uint32_t *index=calloc(ni,sizeof(uint32_t));
        if(!v||!index)return false;
        s->copy_mesh(s->h,id,v,nv,index,ni);
        if(s->trapped())return false;
        hash=mix(mix(hash,v,nv),index,ni);
        free(v); free(index);
    }
    float *m=calloc(MAX_MATERIALS*MATERIAL_STRIDE,sizeof(float));
    if(!m)return false;
    s->copy_materials(s->h,m,MAX_MATERIALS*MATERIAL_STRIDE);
    if(s->trapped()||s->out[OUT_MATERIAL_COUNT]>MAX_MATERIALS)return false;
    hash=mix(hash,m,s->out[OUT_MATERIAL_COUNT]*MATERIAL_STRIDE);
    free(m);
    printf("assets %u %u %u\n",s->out[OUT_MESH_COUNT],s->out[OUT_MATERIAL_COUNT],hash);
    return true;
}

static bool replay(Shrunk *s,FILE *tape){
    uint32_t code,count,frames=0,h=2166136261u;
    while(fread(&code,4,1,tape)==1){
        if(fread(&count,4,1,tape)!=1||count>300000)return false;
        if(!code)return count==frames && !ferror(tape) && shapes(s);
        if(code==8){
            if(count!=IN_WORDS||fread(s->input,4,count,tape)!=count||!shrunk_frame(s))return false;
            uint32_t draw=mix(2166136261u,s->out,OUT_WORDS);
            draw=mix(draw,s->instances,s->out[OUT_INSTANCES]*INSTANCE_STRIDE);
            draw=mix(draw,s->draws,s->out[OUT_DRAWS]*DRAW_STRIDE);
            draw=mix(draw,s->env,ENV_WORDS);
            draw=mix(draw,s->input+IN_VIEWS,2*VIEW_STRIDE);
            printf("%u %u %u %u %u\n",++frames,h,s->out[OUT_INSTANCES],s->out[OUT_TRIANGLES],draw);
        }else{
            if(code>7)return false;
            float *data=calloc(count+1,sizeof(float));
            if(!data||fread(data,4,count,tape)!=count||!shrunk_command(s,code,data,count))return false;
            free(data);
            h=mix(h,s->result,REPORT_WORDS);
        }
    }
    return false;
}

int main(int argc,char **argv){
    if(argc!=3){fprintf(stderr,"Usage: replay <library> <tape>\n");return 2;}
    FILE *tape=fopen(argv[2],"rb");
    if(!tape){perror(argv[2]);return 2;}
    Shrunk s;
    if(!shrunk_open(&s,argv[1]))return 2;
    const bool ok=replay(&s,tape);
    shrunk_close(&s);
    fclose(tape);
    return ok?0:1;
}
