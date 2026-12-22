// SPDX-License-Identifier: GPL-3.0-only
static void capture_lcd(const char *id){
    ui.hot_t=0;ui.msg_t=0;ui.force=1;ui_draw();ppm(id);
}
static FILE *export_tracks_to(const char *file){
    char path[512];
    snprintf(path,sizeof path,"%s/%s",outdir,file);
    FILE *f=fopen(path,"w");assert(f);
    fprintf(f,"{\"globals\":[");
    for(int i=0;i<G_COUNT;i++)fprintf(f,"%s%d",i?",":"",song.g[i]);
    fprintf(f,"],\"tracks\":[");
    for(int k=0;k<4;k++){
        track_t *t=&trk[k];
        assert(!t->p[P_MUTE]);
        fprintf(f,"%s{\"engine\":%d,\"preset\":%d,\"params\":[",k?",":"",t->eng_req,t->preset);
        for(int i=0;i<P_COUNT;i++)fprintf(f,"%s%d",i?",":"",t->p[i]);
        fprintf(f,"],\"pattern\":[");
        for(int i=0;i<t->p[P_SLEN];i++){
            const uint8_t *step=(const uint8_t*)&t->step[i];
            assert(sizeof(step_t)==10 && sizeof(dstep_t)==10);
            fprintf(f,"%s[",i?",":"");
            for(int j=0;j<10;j++)fprintf(f,"%s%u",j?",":"",step[j]);
            fprintf(f,"]");
        }
        fprintf(f,"]}");
    }
    return f;
}
static FILE *export_tracks(void){
    return export_tracks_to("state.json");
}
