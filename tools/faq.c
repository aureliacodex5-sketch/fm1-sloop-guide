// SPDX-License-Identifier: GPL-3.0-only
// SLOOP host-only display examples for the troubleshooting guide.
static void capture_faq(void){
    go_home();frames(24);
    assert(!song.playing && !song.rec && !song.solo);
    turn(EN_ALGO,1);
    assert(song.sel==2 && !strcmp(sound(),"FAT LEAD"));
    capture_lcd("faq-tracks");
    key(white[1]);frames(2);capture_lcd("faq-key");
    tap(B_PLAY);frames(4);assert(song.playing);
    for(int i=0;i<8;i++){
        char name[32];snprintf(name,sizeof name,"faq-play%d",i);
        capture_lcd(name);frames(14);
    }
    tap(B_PLAY);frames(4);assert(!song.playing);
    press(B_GLO);frames(26);capture_lcd("faq-mix");
    for(int t=0;t<4;t++){
        char name[32];
        key(white[t+5]);frames(5);assert(song.solo==(1<<t));
        snprintf(name,sizeof name,"faq-solo%d",t+1);capture_lcd(name);
        key(white[t+5]);frames(5);assert(!song.solo);
        key(white[t+1]);frames(5);assert(trk[t].p[P_MUTE]);
        snprintf(name,sizeof name,"faq-mute%d",t+1);capture_lcd(name);
        key(white[t+1]);frames(5);assert(!trk[t].p[P_MUTE]);
    }
    release(B_GLO);frames(8);go_home();frames(5);
    tap(B_GLO);frames(6);capture_lcd("faq-global");
    for(int j=0;j<7 && strcmp(cur_page()->title,"SYSTEM");j++)turn(EN_SELECT,1);
    assert(!strcmp(cur_page()->title,"SYSTEM"));capture_lcd("faq-system");
    go_home();frames(5);
    tap(B_SEQ);frames(6);
    if(cur_page()->scope!=SC_STEP)turn(EN_SELECT,-1);
    assert(cur_page()->scope==SC_STEP);capture_lcd("faq-seq");
    turn(EN_SELECT,1);assert(!strcmp(cur_page()->title,"PATTERN"));
    assert(TSEL->p[P_SGATE]==70);capture_lcd("faq-gate");
    go_home();frames(6);
    press(B_HOME);frames(54);release(B_HOME);frames(4);assert(ui.menu);
    capture_lcd("faq-screen");
    turn(EN_SELECT,1);capture_lcd("faq-lights");
    turn(EN_K3,1);assert(lights_notes);capture_lcd("faq-notesOnly");
    turn(EN_K3,-1);assert(!lights_notes);
    turn(EN_K1,1);assert(lights_lvl==LIGHTS_LOW);capture_lcd("faq-low");
    turn(EN_K2,1);turn(EN_K2,1);turn(EN_K2,1);
    assert(lights_keys==KEYS_ALL);capture_lcd("faq-keys");
    turn(EN_K3,1);assert(lights_notes);capture_lcd("faq-notes");
    press(B_HOME);frames(54);release(B_HOME);frames(5);assert(!ui.menu);
    tap(B_REC);frames(4);assert(rec_wait);capture_lcd("faq-armed");
    tap(B_REC);frames(4);assert(!rec_wait);ui.force=1;ui_draw();ppm("faq-off");
    // Make and recover a deletion in the simulator, never on a connected FM-1.
    press(B_REC);frames(138);release(B_REC);frames(6);
    assert(!step_on(&TSEL->step[0]));
    combo(B_OCTDN);assert(step_on(&TSEL->step[0]));ui.force=1;ui_draw();ppm("faq-undo");
    combo(B_OCTUP);assert(!step_on(&TSEL->step[0]));ui.force=1;ui_draw();ppm("faq-redo");
    puts("Verified LIGHTS, MIX, SYSTEM, GATE, PLAY and undo in SLOOP");
}
