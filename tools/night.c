// SPDX-License-Identifier: GPL-3.0-only
// Checks for the two-bar consolidation exercise. The UI harness plays the
// physical steps first. Export only complete, verified patterns to the demo.
static void night_capture(const char *id){
    char slow[32];snprintf(slow,sizeof slow,"slow-%s",id);
    capture_lcd(id);
    int bpm=song.g[G_BPM];song.g[G_BPM]=90;
    capture_lcd(slow);song.g[G_BPM]=bpm;
}
static void night_wipe(void){
    assert(song.sel==1 && !song.playing && !song.rec && TSEL->p[P_SLEN]==32);
    const int arp[]={69,0,69,69,0,69,67,0,65,65,65,65,65,0,65,64,
                     62,0,62,62,0,65,62,0,67,67,67,67,67,0,65,67};
    char path[512];snprintf(path,sizeof path,"%s/pluck.json",outdir);
    FILE *f=fopen(path,"w");assert(f);fputs("[",f);
    for(int i=0;i<32;i++){
        step_t *s=&TSEL->step[i];
        assert((step_on(s)?s->note[0]:0)==arp[i]);
        fprintf(f,"%s%d",i?",":"",arp[i]);
    }
    fputs("]",f);fclose(f);
    press(B_REC);frames(138);release(B_REC);frames(8);
    for(int i=0;i<32;i++)assert(!step_on(&TSEL->step[i]));
}
static void night_take(void){
    assert(song.sel==1 && !song.playing && !song.rec && !rec_wait);
    assert(TSEL->p[P_SLEN]==16 && TSEL->p[P_SDIV]==1);
    tap(B_REC);frames(6);assert(rec_wait);night_capture("ready");
    turn(EN_K3,1);turn(EN_K4,1);assert(rec_count && !rec_quant_off);
    night_capture("count");
    tap(B_PLAY);frames(2);assert(ci_on);
    for(int i=4;i>=1;i--){
        char id[12];snprintf(id,sizeof id,"click%d",i);
        night_capture(id);
        int target=i;
        for(int j=0;j<60 && ci_on && 4-(int)(ci_u/BEAT_U)==target;j++)frame();
    }
    for(int i=0;i<180&&!song.playing;i++)frame();
    assert(song.playing && song.rec);
    night_capture("recording");
    tap(B_REC);frames(3);assert(song.playing&&!song.rec);
    tap(B_PLAY);frames(6);assert(!song.playing);
}
static void night_export(void){
    const int bass[]={33,29,26,31};
    const int main_line[]={57,57,60,57,53,53,57,53,50,50,53,50,55,55,59,55};
    const int lead[]={81,81,84,81,-1,0,0,0,0,0,79,79,81,79,-1,0};
    const int divs[]={1,1,1,2};
    assert(song.sel==1 && song.g[G_BPM]==120 && !song.playing && !song.rec);
    assert(trk[2].p[P_CHOR]==38 && trk[2].p[P_SGATE]==70 && trk[1].p[P_SGATE]==64);
    char gate[24];const char *unit;
    param_format(&TP[P_SGATE],trk[2].p[P_SGATE],gate,&unit);
    assert(!strcmp(gate,"55") && !strcmp(unit,"%"));
    for(int i=0;i<4;i++){
        assert(trk[i].p[P_SLEN]==16 && trk[i].p[P_SDIV]==divs[i]);
        printf("T%d %d steps / div %d / level %d\n",i+1,trk[i].p[P_SLEN],trk[i].p[P_SDIV],trk[i].p[P_LEVEL]);
    }
    for(int i=0;i<16;i++){
        step_t *b=&trk[0].step[i],*s=&trk[1].step[i];
        assert(trk[2].step[i].note[0]==main_line[i]);
        assert(step_on(b) && b->n==1 && b->note[0]==bass[i/4]+12*(i%2));
        assert((step_on(s)?s->note[0]:s->time==ST_TIE?-1:0)==lead[i]);
        assert(dstep_mask(&TDRUM->dstep[i])==((i%4==0?1:0)|(i%8==4?4:0)|(i==14?32:i%2==0?16:0)));
    }
    FILE *f=export_tracks();fprintf(f,"]}\n");assert(!ferror(f));fclose(f);
    night_capture("complete");
    mixer_tiles();
    for(int k=0;k<4;k++)assert(!trk[k].p[P_MUTE]);
    tap(B_PLAY);
    int seen=0;
    for(int j=0;j<600&&seen!=65535;j++){
        frame();
        int i=TSEL->seq_idx;
        if(i>=0&&i<16&&!(seen&(1<<i))){
            char id[16];snprintf(id,sizeof id,"play%d",i);
            night_capture(id);seen|=1<<i;
        }
    }
    assert(seen==65535);tap(B_PLAY);frames(8);assert(!song.playing);
    puts("OK Touch in the Night: 4 tracks, 8 attacks, 2 ties, 16 LCD positions");
}
