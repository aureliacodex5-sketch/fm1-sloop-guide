// SPDX-License-Identifier: GPL-3.0-only
// Capture the SLOOP UI on the programmed Touch in the Night loop.
// This UI fixture counts store/load requests, without writing flash.
static void live_shot(const char *id,int slot,const char *prefix){
    char label[32],msg[32];
    snprintf(label,sizeof label,"live-%s%c",id,slot<0?0:'A'+slot);
    if(prefix){
        snprintf(msg,sizeof msg,"%s%c",prefix,'A'+slot);
        printf("%s: %s\n",label,ui.msg);
        assert(!strcmp(msg,ui.msg));
    }
    ui.force=1;ui_draw();ppm(label);
}
static void live_hold(int keyno){
    press(B_SAVE);frames(26);key(white[keyno]);frames(2);
}
static void live_release(void){release(B_SAVE);frames(4);}
static void capture_live(void){
    go_home();frames(20);
    assert(!song.playing && !song.rec && !song.solo);
    assert(fread(&arrangement,1,sizeof arrangement,stdin)==sizeof arrangement);
    occupied_sections=15;
    arrangement_enabled=0;
    tap(B_SAVE);frames(6);
    capture_lcd("live-loop");
    tap(B_OCTDN);frames(6);assert(arrangement_enabled);
    capture_lcd("live-song");
    tap(B_HOME);frames(6);
    live_hold(13);assert(!arrangement_enabled);
    live_release();live_shot("loopMode",-1,NULL);
    press(B_SAVE);frames(26);capture_lcd("live-bank");live_release();go_home();frames(10);
    for(int k=0;k<4;k++){
        unsigned loads0=sec_loads,stores0=sec_stores;
        occupied_sections=15;
        live_hold(k+1);live_release();
        assert(sec_loads==loads0+1 && live_sec==k);
        live_shot("loaded",k,"LOADED ");
        live_hold(k+5);live_shot("again",k,"AGAIN: ");
        assert(sec_stores==stores0);
        key(white[k+5]);frames(2);live_release();
        assert(sec_stores==stores0+1);
        live_shot("saved",k,"SAVED ");
        occupied_sections^=1u<<k;
        live_hold(k+1);live_release();
        assert(sec_loads==loads0+1);
        live_shot("empty",k,"EMPTY ");
        live_hold(k+5);live_release();
        assert(sec_stores==stores0+2);
    }
    occupied_sections=15;
    tap(B_PLAY);frames(4);assert(song.playing);
    for(int k=0;k<4;k++){
        live_hold(k+1);live_shot("next",k,"NEXT: ");live_release();
    }
    press(B_GLO);frames(26);
    const int sequence[]={1,2,4,4,1,2,6,6};
    const int expected[]={14,12,4,12,13,15,2,15};
    for(int n=0;n<8;n++){
        key(white[sequence[n]]);frames(2);
        int heard=0;
        for(int k=0;k<4;k++)if(!trk[k].p[P_MUTE]&&(!song.solo||(song.solo&(1<<k))))heard|=1<<k;
        assert(heard==expected[n] && song.playing);
    }
    tap(B_HOME);release(B_GLO);frames(8);live_shot("lock",-1,NULL);
    tap(B_HOME);frames(6);tap(B_PLAY);frames(6);assert(!song.playing);
    puts("Verified GLO, solo, load, empty, store, confirmation and NEXT on A-D");
}
