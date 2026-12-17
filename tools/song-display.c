// SPDX-License-Identifier: GPL-3.0-only
// Show the ordered list after import with four populated sections.
#define SCREEN_CAPTURE
#include "panel-test.c"
int main(int argc,char **argv){
    assert(argc==2);outdir=argv[1];
    panel=PANEL_DEFAULT;layers_init();settings.palette=4;palette_set(4);
    host_tracks_init();project_new();go_home();frames(30);
    song.g[G_BPM]=120;song.sel=2;
    assert(fread(&arrangement,1,sizeof arrangement,stdin)==sizeof arrangement);
    tap(B_SAVE);frames(10);
    if(!arrangement_enabled)tap(B_OCTDN);
    assert(arrangement_enabled);
    for(int i=0;i<arrangement.count;i++){
        if(i)turn(EN_K1,1);
        assert(song_cursor==i);
        ui.hot_t=ui.msg_t=0;ui.force=1;ui_draw();
        char name[16];snprintf(name,sizeof name,"order%d",i);ppm(name);
    }
}
