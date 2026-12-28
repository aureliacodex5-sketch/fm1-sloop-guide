// SPDX-License-Identifier: GPL-3.0-only
// Build and verify with the real project serializer and arranger on the host.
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
static void read_bytes(void *to,size_t n){assert(fread(to,1,n,stdin)==n);}
static void save_bytes(const char *name,const void *src,size_t n){
    FILE *f=fopen(name,"wb");assert(f && fwrite(src,1,n,f)==n);fclose(f);
}
int main(int argc,char **argv){
#ifdef STUDY_CAPTURE
    const int live=argc==2 && !strcmp(argv[1],"--live");
    assert(argc==1 || live);
#endif
    host_tracks_init();
    _Static_assert(G_COUNT==50 && P_COUNT==71 && sizeof(step_t)==10,"SLOOP 2.8.5");
    assert(P_SLEN==29 && P_SDIV==30 && P_SGATE==32);
    read_bytes(song.g,G_COUNT*2);
#ifdef STUDY_CAPTURE
    assert(P_MUTE==40 && (song.g[G_BPM]==137 || song.g[G_BPM]==135 || song.g[G_BPM]==128 || song.g[G_BPM]==118));
#else
    assert(song.g[G_BPM]==120);
#endif
    song.sel=song.g[G_BPM]==128?0:2;
    for(int s=0;s<4;s++){
        for(int k=0;k<4;k++){
            track_t *t=&trk[k];
            steps_clear(t);
            int engine=getchar(),preset=getchar();
            if(k<3)host_preset(t,engine,preset);
            read_bytes(t->p,P_COUNT*2);
            assert(t->p[P_SLEN]>0 && t->p[P_SLEN]<=64);
            read_bytes(t->step,t->p[P_SLEN]*sizeof(step_t));
        }
        proj_capture(&proj_slot[s]);
        assert(proj_ok(&proj_slot[s]));
#ifdef STUDY_CAPTURE
        for(int k=0;k<4;k++)assert(pt_get(&proj_slot[s].t[k],P_MUTE)==trk[k].p[P_MUTE]);
        if(song.g[G_BPM]==118){
            // A and D together, B left hand, C right hand.
            const int mask[]={5,1,4,5};
            for(int k=0;k<4;k++)assert(!trk[k].p[P_MUTE]==!!(mask[s]&(1<<k)));
            for(int k=0;k<=2;k+=2){
                assert(trk[k].p[P_SLEN]==64 && trk[k].p[P_SDIV]==2);
                assert(trk[k].eng_req==0 && trk[k].preset==11);
                assert(trk[k].step[0].note[0]==(k?73:42));
            }
        }
#else
        assert(pt_get(&proj_slot[s].t[2],P_SGATE)==70);
        const track_t *bass=&trk[0];
        assert(bass->p[P_SDIV]==1 && bass->p[P_SLEN]%2==0);
        for(int i=0;i<bass->p[P_SLEN];i+=2){
            const step_t *low=&bass->step[i],*high=&bass->step[i+1];
            if(!s||(s==1&&i<32)){assert(low->n==0 && high->n==0);continue;}
            assert(low->n==1 && high->n==1 && high->note[0]==low->note[0]+12);
        }
#endif
        char name[2]={'0'+s,0};
        save_bytes(name,&proj_slot[s],sizeof(project_t));
        printf("%c · %u bars · %zu bytes\n",'A'+s,section_bars(s),sizeof(project_t));
    }
    arr_defaults(&arrangement);
    arrangement.count=getchar();
#ifdef STUDY_CAPTURE
    assert(arrangement.count==(song.g[G_BPM]==137?6:4));
#else
    assert(arrangement.count==16);
#endif
    read_bytes(arrangement.entry,arrangement.count*sizeof(arr_entry_t));
    assert(getchar()==EOF && arrangement_ready()==15);
    save_bytes("order",&arrangement,sizeof arrangement);
    proj_apply(&proj_slot[0],1);
#ifdef STUDY_CAPTURE
    if(live){
        // Section A also holds beat one of the next phrase. In LOOP mode
        // keep only the first seven beats with all three parts available.
        assert(song.g[G_BPM]==128);
        for(int k=0;k<4;k++){
            if(k==2)continue;
            int len=k==0?28:14;
            trk[k].p[P_SLEN]=len;
            memset(trk[k].step+len,0,(NSTEP-len)*sizeof(step_t));
        }
        trk[1].step[13].flags&=~SF_SLIDE;
        project_t loop;
        proj_capture(&loop);
        assert(proj_ok(&loop));
        save_bytes("loop",&loop,sizeof loop);
        proj_apply(&loop,1);
        assert(trk[0].p[P_SLEN]==28 && trk[1].p[P_SLEN]==14 && TDRUM->p[P_SLEN]==14);
        assert(trk[0].step[0].note[0]==40 && trk[1].step[0].note[0]==28 && dstep_mask(TDRUM->dstep)==1);
    }
#endif
    arrangement_enabled=1;transport_req=1;
    int32_t output[CTL*2];
    unsigned seen=0;
    int end=0,first[]={-1,-1,-1,-1};
#ifdef STUDY_CAPTURE
    int checked=0;
#endif
    for(int i=0;i<FS*332;i+=CTL){
        mix_block(output,CTL);
        if(song.playing){
            seen|=1u<<arrangement_clock.index;
#ifdef STUDY_CAPTURE
            // Check every sixteenth halfway through its slot. The 7/4 phrases
            // cross the arranger's 4/4 boundaries, including the last pickup.
            if(song.g[G_BPM]==128 && checked<112 && i>=(2*checked+1)*FS*15/(2*128)){
                const int roots[]={40,43,36,35};
                int bar=checked/28;
                int row[]={roots[bar],0,0,0,52,0,50,0,roots[bar],0,52,0,50,0,
                           roots[bar],0,0,0,bar==3?52:50,bar==3?0:52,50,0,roots[bar],0,52,0,50,0};
                const track_t *t=&trk[0];
                assert(t->seq_idx==checked%32 && !t->p[P_MUTE]);
                const step_t *st=&t->step[t->seq_idx];
                int note=row[checked%28];
                assert(note?(st->time==ST_NOTE && st->n==1 && st->note[0]==note):st->time==ST_TIE);
                const track_t *bass=&trk[1];
                int eighth=checked/2%14;
                const int offsets[]={0,0,12,0,-1,0,-1,0,12,0,-1,0,12,0};
                const int bassRoots[]={28,31,36,35};
                int want=(live || bar>=2) && offsets[eighth]>=0 ? bassRoots[bar]+offsets[eighth] : 0;
                int drums=(live || bar) ? (eighth%2 ? 16 : eighth%4==2 ? 9 : 1) : 0;
                assert(bass->p[P_SDIV]==1 && bass->p[P_SGATE]==114);
                assert(bass->seq_idx==checked/2%16 && TDRUM->seq_idx==bass->seq_idx);
                assert(!bass->p[P_MUTE] && !TDRUM->p[P_MUTE] && drum_kit()==6);
                st=&bass->step[bass->seq_idx];
                assert(want ? st->time==ST_NOTE && st->n==1 && st->note[0]==want : !st->n);
                assert(!!(st->flags&SF_SLIDE)==(want && eighth==13));
                assert(dstep_mask(&TDRUM->dstep[TDRUM->seq_idx])==drums);
                checked++;
            }
#endif
            for(int j=0;j<4;j++){
                track_t *t=&trk[j==3?1:j];
                if(t->seq_idx<0||t->seq_idx>=64)continue;
                const step_t *st=&t->step[t->seq_idx];
                if(first[j]<0 && st->n && st->time==ST_NOTE && (j!=3||st->note[0]>=79))first[j]=i;
            }
        }
        else if(i){end=i;break;}
    }
#ifdef STUDY_CAPTURE
    if(song.g[G_BPM]==128)assert(checked==112);
    if(live){
        assert(trk[0].p[P_SLEN]==28 && trk[1].p[P_SLEN]==14 && TDRUM->p[P_SLEN]==14);
        // Mute is local to a scene. SOLO selections survive the switch.
        for(int mask=1;mask<12;mask++){
            if(mask&4)continue;
            song.solo=mask;
            for(int scene=0;scene<4;scene++){
                arrangement_apply(scene);
                assert(song.solo==mask);
                for(int k=0;k<4;k++)assert(!trk_silent(&trk[k])==!!(mask&(1<<k)));
            }
        }
        puts("Verified live LOOP, all three full parts and SOLO across scenes");
    }
    int bars=0;
    for(int i=0;i<arrangement.count;i++){
        int n=song.g[G_BPM]==128?(i==3?1:2):(song.g[G_BPM]==137?8:4);
        assert(arrangement.entry[i].bars==n);
        bars+=n;
    }
    assert(seen==(1u<<arrangement.count)-1 && abs(end-(int)(FS*240.0*bars/song.g[G_BPM]))<=2*CTL);
    printf("Verified all %u entries and automatic stop at %.3f s\n",arrangement.count,(double)end/FS);
#else
    const int expected[]={28,12,36,52};
    for(int k=0;k<4;k++){
        printf("Entry %d at %.3f s\n",k,first[k]/(double)FS);
        assert(abs(first[k]-expected[k]*FS)<=2*CTL);
    }
    assert(seen==(1u<<16)-1 && abs(end-(int)(FS*240.0*165/120))<=2*CTL);
    printf("Verified all 16 entries and automatic stop at %.3f s\n",(double)end/FS);
#endif
}
