// Shrunk's Blood XR bridge. Compile with dist/native/abi.h from tools/native.mjs.
// The Blood runtime must be entered on the thread which owns this instance.
#pragma once

#include <dlfcn.h>
#include <stdbool.h>
#include <stdint.h>
#include <stdio.h>
#include <stdlib.h>
#include <string.h>
#include "abi.h"

typedef struct {
    uint64_t (*boot)(uint32_t *, size_t);
    void (*frame)(uint64_t, float *, size_t, uint32_t *, size_t, float *, size_t,
                  uint32_t *, size_t, uint32_t *, size_t, float *, size_t);
    void (*mesh_info)(uint64_t, uint32_t, uint32_t *, size_t);
    void (*copy_mesh)(uint64_t, uint32_t, float *, size_t, uint32_t *, size_t);
    void (*copy_materials)(uint64_t, float *, size_t);
    void (*command)(uint64_t, uint32_t, const float *, size_t, float *, size_t);
    void (*destroy)(uint64_t);
    int32_t (*trapped)(void);
    const char *(*reason)(void);
    int32_t (*enter)(void);
    void (*leave)(void);
    uint64_t h;
    void *lib;
    uint32_t config[CFG_WORDS], out[OUT_WORDS];
    float result[REPORT_WORDS], input[IN_WORDS], env[ENV_WORDS];
    float *instances;
    uint32_t *draws, *events;
    size_t inst_words, draw_words, event_words;
} Shrunk;

static bool shrunk_open(Shrunk *s, const char *library){
    memset(s,0,sizeof(*s));
    s->lib=dlopen(library,RTLD_NOW|RTLD_LOCAL);
    if(!s->lib){ fprintf(stderr,"dlopen: %s\n",dlerror()); return false; }
    const struct {void *target; const char *name;} api[]={
        {&s->boot,"bxr_boot"},{&s->frame,"bxr_frame"},
        {&s->mesh_info,"bxr_mesh_info"},{&s->copy_mesh,"bxr_copy_mesh"},
        {&s->copy_materials,"bxr_copy_materials"},{&s->destroy,"bxr_free"},
        {&s->command,"shrunk_command"},{&s->trapped,"blood_cdylib_last_trap"},
        {&s->reason,"blood_last_trap_msg"},{&s->enter,"blood_thread_enter"},
        {&s->leave,"blood_thread_leave"}
    };
    for(size_t i=0;i<sizeof api/sizeof api[0];i++){
        void *address=dlsym(s->lib,api[i].name);
        if(!address){fprintf(stderr,"Missing %s\n",api[i].name);return false;}
        memcpy(api[i].target,&address,sizeof address);
    }
    s->enter();
    s->h=s->boot(s->config,CFG_WORDS);
    if(s->trapped()||s->config[CFG_VERSION]!=VERSION)return false;
    s->inst_words=(size_t)s->config[CFG_MAX_INSTANCES]*INSTANCE_STRIDE;
    s->draw_words=(size_t)s->config[CFG_MAX_DRAWS]*DRAW_STRIDE;
    s->event_words=(size_t)s->config[CFG_MAX_EVENTS]*EVENT_STRIDE;
    s->instances=calloc(s->inst_words,sizeof(float));
    s->draws=calloc(s->draw_words,sizeof(uint32_t));
    s->events=calloc(s->event_words,sizeof(uint32_t));
    return s->instances && s->draws && s->events;
}

static bool shrunk_frame(Shrunk *s){
    s->frame(s->h,s->input,IN_WORDS,s->out,OUT_WORDS,s->instances,s->inst_words,
             s->draws,s->draw_words,s->events,s->event_words,s->env,ENV_WORDS);
    if(s->trapped()){fprintf(stderr,"bxr_frame: %s\n",s->reason());return false;}
    return s->out[OUT_INSTANCES]<=s->config[CFG_MAX_INSTANCES] &&
           s->out[OUT_DRAWS]<=s->config[CFG_MAX_DRAWS];
}

static bool shrunk_command(Shrunk *s, uint32_t code, const float *data,size_t words){
    s->command(s->h,code,data,words,s->result,REPORT_WORDS);
    if(!s->trapped())return true;
    fprintf(stderr,"command %u: %s\n",code,s->reason());
    return false;
}

static void shrunk_close(Shrunk *s){
    s->destroy(s->h);
    s->leave();
    free(s->instances);
    free(s->draws);
    free(s->events);
    dlclose(s->lib);
}
