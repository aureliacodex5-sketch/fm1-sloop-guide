// SPDX-License-Identifier: GPL-3.0-only
// Start with the actual Touch in the Night lesson and the selected FM PLUCK.
static void capture_advanced(void){
    assert(song.sel==1 && !song.playing && !strcmp(sound(),"FM PLUCK"));
    tap(B_HOME);frames(8);capture_lcd("home");
    char path[512];snprintf(path,sizeof path,"%s/fx.json",outdir);
    FILE *f=fopen(path,"w");assert(f);fputs("[",f);
    const int param[]={P_CHOR,P_DLY,P_REV,P_IMIX,P_ITYPE,G_DTIME,G_DFDBK,G_DCOLOR,G_RSIZE,G_RDAMP};
    const int page[]={1,1,1,5,4,6,6,6,7,7};
    const int knob[]={2,3,4,1,1,1,2,3,1,2};
    const int target[]={38,56,43,23,6,6,48,51,100,76};
    const int enc[]={EN_K1,EN_K2,EN_K3,EN_K4};
    const char *titles[]={"FX","FILTER","SLICER","INSERT","INSERT 2","DLY","REV/CHO"};
    int prev=0;
    for(int j=0;j<10;j++){
        if(!prev){tap(B_FX);frames(8);}
        else if(page[j]!=prev)turn(EN_SELECT,page[j]-prev);
        const int id=param[j],k=knob[j]-1,global=j>=5;
        prev=page[j];
        const char *title=cur_page()->title;
        assert(!strcmp(title,titles[prev-1]));
        const param_desc_t *d=global?&GP[id]:&TP[id];
        int base=global?song.g[id]:TSEL->p[id];
        assert(d->min==0 && target[j]<=d->max);
        printf("T2 %s %d/7 K%d %s %d -> %d\n",title,prev,k+1,d->label,base,target[j]);
        fprintf(f,"%s{\"id\":%d,\"global\":%s,\"name\":\"%s\",\"page\":%d,\"title\":\"%s\",\"knob\":%d,\"base\":%d,\"target\":%d,\"labels\":[",
            j?",":"",id,global?"true":"false",d->label,prev,title,k+1,base,target[j]);
        if(base)turn(enc[k],-base);
        for(int v=0;v<=d->max;v++){
            if(v)turn(enc[k],1);
            assert((global?song.g[id]:TSEL->p[id])==v);
            char val[24],key[32];const char *unit;
            param_format(d,v,val,&unit);
            fprintf(f,"%s\"%s%s\"",v?",":"",val,unit);
            snprintf(key,sizeof key,"fx%d-%03d",j,v);
            capture_lcd(key);
        }
        turn(enc[k],base-d->max);
        assert((global?song.g[id]:TSEL->p[id])==base);
        fputs("]}",f);
    }
    fputs("]",f);fclose(f);
}
