// SPDX-License-Identifier: GPL-3.0-only
// Verify the browser export independently with SLOOP 2.8.5 project.c.
#define FELUCCA_ARRANGER 1
#define main hostsim_main
#include "hostsim.c"
#undef main
#include <assert.h>
#define PROJ_HOST 1
static uint32_t trk_def_engine(uint32_t i){return i<NPART?i:0;}
#include "../firmware/src/project.c"
static struct { uint8_t force; } ui;
static uint8_t sync_reload;
#include "../firmware/src/arranger_scene.c"

int main(void){
    const int local[]={P_CHOR,P_DLY,P_REV,P_IMIX,P_ITYPE};
    const int global[]={G_DTIME,G_DFDBK,G_DCOLOR,G_RSIZE,G_RDAMP};
    uint8_t values[10];
    assert(fread(values,sizeof values,1,stdin)==1);
    for(int i=0;i<5;i++){
        project_t original,edited;
        assert(fread(&original,sizeof original,1,stdin)==1 && proj_ok(&original));
        assert(fread(&edited,sizeof edited,1,stdin)==1 && proj_ok(&edited));
        for(int p=0;p<5;p++){
            if(i==4)pt_set(&original.t[1],local[p],values[p]);
            original.g[global[p]]=values[p+5];
        }
        original.sum=proj_sum(&original);
        assert(!memcmp(&edited,&original,sizeof original));
    }
    assert(getchar()==EOF);
    puts("SLOOP project.c verified working loop, A-D and all changes byte for byte");
}
