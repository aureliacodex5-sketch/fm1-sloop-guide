// SPDX-License-Identifier: GPL-3.0-only
// Run the lesson through the actual button matrix, clock, UI and mixer.
// This is a host test. It has no USB access and never flashes a device.
#define UI_PAGES_HARNESS_ONLY
#include "ui_pages_test.c"

static const int white[17]={-1,0,2,4,6,7,9,11,12,14,16,18,19,21,23,24,26};
static void turn(int e,int count){
    encs[panel.enc[e]]=count;
    frame();
    frames(5);
}
// Optional audio export. Each pass starts fresh and stops just after
// programming the requested row. The firmware runs both note-on and playback.
static int export_row, row_number;
static void capture(const char *kind,int seconds,int pad){
    char path[512];
    snprintf(path,sizeof path,"%s/%s-%d.wav",outdir,kind,row_number);
    FILE *f=fopen(path,"wb"); assert(f);
    const int count=seconds*FS;
    wav_hdr(f,count);
    if(!pad)transport_req=1;
    for(int n=0;n<count;n+=CTL){
        fm1_in.notes=pad && n<FS/9 ? 1u<<white[pad] : 0;
        int32_t buf[2*CTL];
        mix_block(buf,CTL);
        for(int i=0;i<CTL && n+i<count;i++) wav_put(f,buf[i*2],buf[i*2+1]);
    }
    assert(!ferror(f)); fclose(f);
}
static void row(int sound, int a, int b, int c, int d){
    int steps[]={a,b,c,d};
    row_number++;
    if(export_row==row_number){
        frames(130);
        capture("pad",1,sound);
    }else key(white[sound]);
    frames(8);
    press(B_SEQ); frames(26);
    for(int i=0;i<4 && steps[i];i++){
        key(white[steps[i]]); frames(4);
    }
    if(sound==4) ppm("clap");
    release(B_SEQ); frames(10);
    assert(cur_page()->scope==SC_TRK);
    if(export_row==row_number){
        frames(130);
        capture("mix",6,0);
        exit(0);
    }
}
static void combo(int b){
    press(B_EDIT); frames(25); tap(b); release(B_EDIT); frames(8);
}
static void valid(void){
    static const int bass[]={0,0,45,0,0,0,45,0,0,0,45,0,0,0,43,0};
    static const int lead[]={0,0,0,72,0,76,0,0,0,0,0,72,0,69,0,0};
    assert(song.g[G_BPM]==120);
    for (int j=0;j<4;j++) {
        assert(trk[j].p[P_SLEN]==16 && trk[j].p[P_SDIV]==2);
        for (int i=0;i<16;++i){
            const step_t *s=&trk[j].step[i];
            if (j==3){
                int expected=(i%4==0?1:0) | (i%8==4?8:0) | (i%4==2?16:0);
                assert(dstep_mask(&TDRUM->dstep[i])==expected);
            } else {
                int n=j==0?bass[i]:j==2?lead[i]:0;
                assert((s->n==1 && step_on(s) ? s->note[0]:0)==n);
            }
        }
    }
}
static void test_edits(void){
    // Undo/redo last hold and remove a single hit.
    combo(B_OCTDN); assert(!step_on(&trk[2].step[13]));
    combo(B_OCTUP); valid();
    turn(EN_ALGO,1);
    row(1,9,0,0,0);
    assert(!dstep_has(&TDRUM->dstep[8],0) && dstep_has(&TDRUM->dstep[4],0));
    combo(B_OCTDN); valid();
    press(B_REC); frames(75); ppm("hold"); frames(60); release(B_REC); frames(6);
    for(int i=0;i<16;i++) assert(!dstep_mask(&TDRUM->dstep[i]));
    combo(B_OCTDN); valid();
    // The test double has A and B occupied, C and D empty.
    press(B_SAVE); frames(24); key(white[5]); assert(sec_stores==0);
    key(white[7]); assert(sec_stores==1 && live_sec==2); release(B_SAVE); frames(10);
    tap(B_ENV); frames(8); tap(B_SAVE); frames(8);
    assert(cur_fam()==FAM_SAVE);
    for (int i=0;i<4;i++) turn(EN_SELECT,1);
    assert(strcmp(cur_page()->title,"TOOLS")==0);
    turn(EN_K4,1); assert(ui.arm==G_NEWPRJ); valid(); ppm("new");
    turn(EN_K4,1); assert(!strcmp(ui.msg,"NEW LOOP, A-D KEPT"));
    tap(B_HOME); frames(8);
    assert(cur_page()->scope==SC_TRK && song.g[G_BPM]==90);
    for(int j=0;j<4;j++) for(int i=0;i<16;i++) assert(!trk_step_on(&trk[j],i));
    puts("OK: EDIT, OCT-/+, SEQ toggle, REC hold, SAVE + 5/7, ENV > SAVE > TOOLS > NEW twice, HOME");
}
#ifndef SCREEN_CAPTURE
int main(int argc, char **argv){
    assert(argc==2 || argc==3);
    if(argc==3) export_row=atoi(argv[2]);
    outdir=argv[1];
    panel=PANEL_DEFAULT; layers_init(); settings.palette=4; palette_set(4);
    host_tracks_init(); project_new(); go_home(); frames(30);
    assert(song.g[G_BPM]==90 && !song.playing);
    ppm("start"); turn(EN_SELECT,30); assert(song.g[G_BPM]==120);
    for(int i=0;i<3;i++) turn(EN_ALGO,1);
    assert(song.sel==3 && TDRUM->p[P_E0]==DRUM_DEFAULT_KIT);
    row(1,1,5,9,13); row(4,5,13,0,0); row(5,3,7,11,15);
    for(int i=0;i<3;i++) turn(EN_ALGO,-1);
    turn(EN_PRESET,8);
    assert(song.sel==0 && !strcmp(ENGINES[TSEL->eng_req]->presets[TSEL->preset].name,"FM BASS"));
    row(10,3,7,11,0); row(9,15,0,0,0);
    turn(EN_ALGO,1); turn(EN_ALGO,1); turn(EN_PRESET,2);
    assert(song.sel==2 && !strcmp(ENGINES[TSEL->eng_req]->presets[TSEL->preset].name,"FAT LEAD"));
    row(12,4,12,0,0); row(14,6,0,0,0); row(10,14,0,0,0);
    valid(); frames(160); ppm("ready");
    tap(B_PLAY); frames(8); assert(song.playing);
    tap(B_PLAY); frames(8); assert(!song.playing);
    puts("OK: 120 BPM, T4 808, T1 FM BASS, T3 FAT LEAD, PLAY/STOP");
    test_edits();
    return 0;
}
#endif
