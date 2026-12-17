// SPDX-License-Identifier: GPL-3.0-only
// Included by dance.c. Export the programmed four tracks to the unmodified
// SLOOP web preview and drive each control through the panel test harness.
static void capture_lead(void){
    assert(song.sel==1 && !song.playing);
    turn(EN_ALGO,1);
    assert(song.sel==2 && !strcmp(sound(),"FAT LEAD"));
    capture_lcd("home");
    FILE *f=export_tracks();
    fprintf(f,"],\"controls\":[");
    const int param[]={P_E1,P_E4,P_REL,P_CHOR,P_DLY,P_REV};
    const int knob[]={2,1,4,2,3,4};
    const int enc[]={EN_K2,EN_K1,EN_K4,EN_K2,EN_K3,EN_K4};
    const int target[]={15,84,41,38,34,32};
    const int original[]={8,70,30,0,26,20};
    const char *names[]={"DTN","CUT","REL","CHO","DLY","REV"};
    for(int j=0;j<6;j++){
        if(j==0)tap(B_EDIT);
        if(j==1)turn(EN_SELECT,1);
        if(j==2)tap(B_ENV);
        if(j==3)tap(B_FX);
        frames(8);
        int id=param[j],base=TSEL->p[id];
        const param_desc_t *d=id>=P_E0?&ENGINES[TSEL->eng_req]->edit[id-P_E0]:&TP[id];
        assert(base==original[j]);
        printf("T3 %s / %s K%d %d -> %d\n",cur_page()->title,names[j],knob[j],base,target[j]);
        fprintf(f,"%s{\"id\":%d,\"name\":\"%s\",\"knob\":%d,\"base\":%d,\"target\":%d,\"labels\":[",j?",":"",id,names[j],knob[j],base,target[j]);
        // Advance via encoder pulses so the LCD values are the firmware's.
        turn(enc[j],-base);
        for(int v=0;v<=127;v++){
            if(v)turn(enc[j],1);
            assert(TSEL->p[id]==v);
            char value[24],key[32];const char *unit;
            param_format(d,v,value,&unit);
            fprintf(f,"%s\"%s%s\"",v?",":"",value,unit);
            snprintf(key,sizeof key,"%d-%03d",j,v);
            capture_lcd(key);
        }
        turn(enc[j],base-127);assert(TSEL->p[id]==base);
        fprintf(f,"]}");
    }
    fprintf(f,"]}\n");assert(!ferror(f));fclose(f);
}
