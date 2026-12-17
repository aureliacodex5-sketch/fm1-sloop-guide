// SPDX-License-Identifier: GPL-3.0-only
// Capture native LCD pixels from the same SLOOP host test as the audio.
#define SCREEN_CAPTURE
#include "panel-test.c"

static void shot(const char *id){
    ui.force=1;
    ui_draw();
    ppm(id);
}
static void numbered(const char *base,int index){
    char id[48];
    snprintf(id,sizeof id,"%s%d",base,index);
    shot(id);
}
static void settle(void){
    ui.hot_t=0; ui.msg_t=0; ui.force=1; frame();
}
static void fill_row(int sound,int a,int b,int c,int d){
    const int steps[]={a,b,c,d};
    char id[32];
    snprintf(id,sizeof id,"row%d-",++row_number);
    key(white[sound]);frames(6);
    numbered("pad",row_number);
    press(B_SEQ);frames(26);
    assert(layer_shown);
    numbered(id,0);
    for(int i=0;i<4 && steps[i];i++){
        key(white[steps[i]]);frames(4);
        numbered(id,i+1);
    }
    release(B_SEQ);frames(10);
    numbered("after-row",row_number);
    assert(cur_page()->scope==SC_TRK);
}
static void lesson(void){
    sloop_splash();ppm("splash");
    shot("start");
    for(int i=1;i<=30;i++){
        turn(EN_SELECT,1);
        assert(song.g[G_BPM]==90+i);
        numbered("tempo",i);
    }
    for(int i=1;i<=3;i++){turn(EN_ALGO,1);numbered("kit-track",song.sel+1);}
    settle(); shot("kit");
    fill_row(1,1,5,9,13);fill_row(4,5,13,0,0);fill_row(5,3,7,11,15);
    for(int i=1;i<=3;i++){turn(EN_ALGO,-1);numbered("bass-track",song.sel+1);}
    for(int i=1;i<=8;i++){turn(EN_PRESET,1);numbered("bass",i);}
    settle();shot("bass");
    fill_row(10,3,7,11,0);fill_row(9,15,0,0,0);
    for(int i=1;i<=2;i++){turn(EN_ALGO,1);numbered("lead-track",song.sel+1);}
    for(int i=1;i<=2;i++){turn(EN_PRESET,1);numbered("lead",i);}
    settle(); shot("lead");
    fill_row(12,4,12,0,0); fill_row(14,6,0,0,0);fill_row(10,14,0,0,0);
    valid();frames(160);shot("ready");
    tap(B_PLAY);frames(2);
    for(int i=0;i<16;i++){
        int timeout=25;
        while(TSEL->seq_idx!=i && --timeout)frame();
        assert(timeout && song.playing);
        frames(2);assert(TSEL->seq_idx==i);
        numbered("beat",i);
    }
    tap(B_PLAY);frames(10);assert(!song.playing);
}
static void edits(void){
    press(B_EDIT);frames(25);shot("edit-hold");tap(B_OCTDN);release(B_EDIT);frames(5);shot("undo");
    assert(!step_on(&trk[2].step[13]));
    combo(B_OCTUP);valid();shot("redo");
    turn(EN_ALGO,1);settle();shot("correct");
    key(white[1]);frames(7);shot("kick");
    press(B_SEQ);frames(26);shot("before-remove");
    key(white[9]);frames(5);shot("remove");
    release(B_SEQ);frames(10);assert(!dstep_has(&TDRUM->dstep[8],0));
    combo(B_OCTDN);valid();settle();
    press(B_REC);
    for(int i=0;i<25;i++){numbered("ring",i);frames(5);}
    frames(9);release(B_REC);frames(5);shot("cleared");
    for(int i=0;i<16;i++)assert(!dstep_mask(&TDRUM->dstep[i]));
    combo(B_OCTDN);valid();
    turn(EN_ALGO,-1);settle();
    // Capture a first save into a free section, then a separate attempt
    // with an occupied A. Do not confirm an overwrite.
    occupied_sections=0;
    press(B_SAVE);frames(26);shot("store");
    key(white[5]);frames(5);assert(sec_stores==1 && live_sec==0);
    occupied_sections=1;
    shot("stored");release(B_SAVE);frames(4);shot("saved");settle();
    press(B_SAVE);frames(26);key(white[5]);frames(4);shot("again");
    assert(sec_stores==1 && !strcmp(ui.msg,"AGAIN: A"));
    release(B_SAVE);frames(195);
    occupied_sections=3; // Restore the upstream A/B fixture for the chain.
    settle();
}
static void page_at(int i){
    ui.home=0;ui.page=i;page_entered();settle();
}
static void catalogue(void){
    static const char *names[]={
        "env","env-dest","lfo","lfo2","lfo-dest","fx","filter","slicer","insert","insert2","delay","reverb",
        "sel","sel2","edit1","edit2","analog","voice","voice2","global","master","system","drum-global",
        "midi","midi2","midi3","texture","texture2","presets","user","section","tools","arp","arp2",
        "notes","pattern","song","tracks","grid"
    };
    _Static_assert(NPAGES==sizeof names/sizeof names[0],"Review the FM-1 page list");
    for(int i=0;i<NPAGES;i++){
        if(!strcmp(names[i],"analog")) continue; // Only the ANALOG engine has this page.
        if(PAGES[i].scope==SC_DRUM){track_select(3);drum_page=0;drum_lane=0;drum_cursor=0;}
        page_at(i);
        if(PAGES[i].scope==SC_STEP)cursor_set(3);
        shot(names[i]);
        if(PAGES[i].scope==SC_STEP || PAGES[i].scope==SC_DRUM){
            press(B_OCTUP);frames(30);release(B_OCTUP);frames(3);
            assert(ui.sheet);
            shot(PAGES[i].scope==SC_STEP?"note-sheet":"drum-sheet");tap(B_OCTDN);frames(3);
        }
    }
    for(int i=1;i<3;i++){drum_page=i;settle();shot(i==1?"drum-kit":"drum-sound");}
    go_home();track_select(2);settle();
    const int buttons[]={B_FX,B_EDIT,B_ARP,B_SEQ,B_SCL,B_GLO,B_SAVE};
    const char *layers[]={"punch","erase","roll","steps","chords","mixer","sections"};
    for(int i=0;i<7;i++){
        press(buttons[i]);frames(26);assert(layer_shown);shot(layers[i]);
        release(buttons[i]);frames(10);go_home();settle();
    }
    for(int i=0;i<MS_COUNT;i++){
        ui.menu=1;ui.menu_sel=MS_FIRST[i];settle();numbered("menu",i);
    }
    ui.menu=2;settle();shot("about");ui.menu=0;go_home();settle();
}
// panel_setup waits for panel input in a blocking loop. The host clock
// supplies the virtual button/encoder events on each simulated watchdog tick.
void calibration_tick(void){
    static unsigned i;
    if(i==0)ppm("calibrate-key");
    if(i==NB)ppm("calibrate-knob");
    if(i<NB)edges_btn=BT(i);
    else if(i<NB+NE)encs[panel.enc[i-NB]]=1;
    i++;
}
static void extras(void){
    go_home();settle();
    press(B_SAVE);frames(26);
    key(white[13]);frames(3);assert(arrangement_enabled);shot("song-mode");
    key(white[13]);frames(3);assert(!arrangement_enabled);shot("loop-mode");
    key(white[14]);frames(3);assert(srec);shot("song-record");
    key(white[14]);frames(3);assert(!srec);
    release(B_SAVE);frames(8);go_home();settle();
    track_select(3);go_home();settle();
    press(B_EDIT);frames(15);key(1);key(0);frames(5);assert(er_mute);shot("drum-mute");
    key(0);release(B_EDIT);frames(4);
    track_select(2);go_home();settle();
    press(B_SEQ);frames(25);tap(B_HOME);release(B_SEQ);frames(4);shot("locked");
    tap(B_HOME);frames(8);go_home();settle();
    press(B_GLO);frames(18);key(1);release(B_GLO);frames(5);assert(mlu.on);
    open_family(FAM_FX);frames(21);shot("learn");
    turn(EN_K1,1);assert(mlu.pick);shot("learn-knob");
    press(B_GLO);frames(10);key(1);release(B_GLO);frames(22);assert(!mlu.on);
    page_at(page_first(FAM_SAVE));turn(EN_K4,1);assert(!strcmp(ui.msg,"FAV ADDED"));shot("fav");turn(EN_K4,-1);
    go_home();settle();tap(B_PLAY);frames(10);
    press(B_SAVE);frames(16);key(white[1]);key(white[2]);key(white[2]);frames(2);
    assert(chain_taps==3);shot("chain");release(B_SAVE);frames(5);tap(B_PLAY);frames(6);
    go_home();settle();
    press(B_SEQ);frames(25);fm1_in.notes=1u<<white[4];frames(28);shot("step-held");
    turn(EN_PRESET,4);shot("step-lock");
    fm1_in.notes=0;frame();release(B_SEQ);frames(6);
    go_home();settle();
}
static void visuals(void){
    tap(B_PLAY);frames(16);assert(song.playing);
    vis_style=0;tap(B_HOME);frames(3);assert(vis_shown());
    for(int i=0;i<VIS_N;i++){
        assert(vis_style==i);
        char name[32];snprintf(name,sizeof name,"vis%d-",i);
        frames(62);
        // Keep the text overlay out of the picture. Capture two seconds.
        vis_name_t=0;
        for(int k=0;k<32;k++){
            frames(4);
            char id[48];snprintf(id,sizeof id,"%s%d",name,k);
            ppm(id);
        }
        vis_select(1);
    }
    tap(B_HOME);frames(4);tap(B_PLAY);frames(10);
    assert(!song.playing && !vis_on);
}
static void reset_example(void){
    go_home();settle();tap(B_ENV);frames(8);shot("reset-env");tap(B_SAVE);frames(8);
    assert(cur_fam()==FAM_SAVE);
    numbered("reset",0);
    for(int i=1;i<=3;i++){turn(EN_SELECT,1);numbered("reset",i);}
    assert(!strcmp(cur_page()->title,"TOOLS"));
    turn(EN_K4,1);assert(ui.arm==G_NEWPRJ);shot("new-warn");
    turn(EN_K4,1);assert(!strcmp(ui.msg,"NEW LOOP, A-D KEPT"));shot("new-loop");
    tap(B_HOME);frames(6);assert(song.g[G_BPM]==90);settle();shot("empty");
}
static void recording(void){
    rec_tempo=0;rec_count=0;rec_wait=1;settle();shot("rec-free");
    turn(EN_K1,1);shot("rec-tempo");
    turn(EN_K3,1);shot("rec-count");
    ci_on=1;ci_beat=1;shot("count-in");
    ci_on=0;ci_beat=0;rec_wait=0;
    ft_on=1;ft_t=(uint32_t)(5.4*FS/CTL);shot("free-take");
    ft_on=0;ft_t=0;go_home();settle();
}
static void engines(void){
    track_select(0);
    int edit=page_first(FAM_EDIT);
    for(int i=0;i<NENGINES;i++){
        set_engine(i);frames(6);
        printf("engine %d %s / %s / %s\n",i,ENGINES[i]->name,ENGINES[i]->page_title[0],ENGINES[i]->page_title[1]);
        for(int j=0;j<2;j++){page_at(edit+j);numbered("engine",2*i+j);}
        if(!i){page_at(edit+2);shot("analog");}
    }
}
int main(int argc,char **argv){
    assert(argc==2);outdir=argv[1];
    panel=PANEL_DEFAULT;layers_init();settings.palette=4;palette_set(4);
    host_tracks_init();project_new();go_home();frames(30);
    lesson();edits();catalogue();visuals();extras();reset_example();recording();engines();
    wdt_tick_ms=1;panel_setup();wdt_tick_ms=0;
    printf("Captured %zu pages, %u engines and %u visuals\n",NPAGES,(unsigned)NENGINES,VIS_N);
    return 0;
}
