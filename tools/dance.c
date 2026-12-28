// SPDX-License-Identifier: GPL-3.0-only
// Play the illustrated steps through the SLOOP host simulator. No device I/O.
#define SCREEN_CAPTURE
#include "panel-test.c"

static int lead_theme, intro;
static void tile(int i,int n) {
    char name[64];
    snprintf(name,sizeof name,"step%d-%d",i,n);
    ui.force=1;ui_draw();ppm(name);
}
static const char *sound(void){
    if(is_drum(TSEL))return DRUM_KIT_NAMES[drum_kit()];
    return ENGINES[TSEL->eng_req]->presets[TSEL->preset].name;
}
#if defined(LEAD_CAPTURE) || defined(NIGHT_CAPTURE) || defined(STUDY_CAPTURE)
#include "preview.h"
#endif
#ifdef NIGHT_CAPTURE
static void mixer_tiles(void);
#include "night.c"
#ifdef FAQ_CAPTURE
#include "faq.c"
#endif
#ifdef LIVE_CAPTURE
#include "live.c"
#endif
#ifdef ADVANCED_CAPTURE
#include "advanced.c"
#endif
#endif
#ifdef LEAD_CAPTURE
#include "lead.c"
#endif
static void check_score(void){
    const int root[4]={38,42,35,31};
    const int triads[4][3]={{62,66,69},{61,66,70},{59,62,66},{55,59,62}};
    assert(song.g[G_BPM]==139 && !song.playing);
    for(int t=0;t<4;t++){
        printf("T%d length %d div %d gate %d level %d\n",t+1,trk[t].p[P_SLEN],trk[t].p[P_SDIV],trk[t].p[P_SGATE],trk[t].p[P_LEVEL]);
        const int steps[]={32,4,32,16},divs[]={1,7,1,2};
        assert(trk[t].p[P_SLEN]==steps[t] && trk[t].p[P_SDIV]==divs[t]);
        assert(trk[t].p[P_SGATE]==(t==1?114:t==2&&lead_theme?38:64));
    }
    for(int i=0;i<32;i++){
        const step_t *bass=&trk[0].step[i],*lead=&trk[2].step[i];
        const int upper[]={0,0,81,0,79,0,78,0};
        const int notes[32]={
            66,-1,0,0,66,-1,66,74, 73,-1,0,0,73,-1,73,74,
            71,-1,0,0,71,-1,71,69, 71,-1,71,intro?-1:69,71,69,71,69
        };
        int wanted=lead_theme?notes[i]:(i%2?(i/8==1?73:74):upper[i%8]);
        assert((step_on(bass)?bass->note[0]:0)==(i%2?root[i/8]:0));
        assert((step_on(lead)?lead->note[0]:lead->time==ST_TIE?-1:0)==wanted);
        if(wanted>0)assert(note_span(&trk[2],i)==(lead_theme&&i<31&&notes[i+1]<0?2:1));
    }
    for(int i=0;i<4;i++){
        const step_t *s=&trk[1].step[i];
        assert(step_on(s)&&s->n==3);
        for(int j=0;j<3;j++)assert(s->note[j]==triads[i][j]);
    }
    for(int i=0;i<16;i++){
        int pattern=(i%4==0?1:0)|(i%8==4?8:0)|(i%4==2?16:0);
        assert(dstep_mask(&TDRUM->dstep[i])==pattern);
    }
}
// 3 cycles. Retain the middle cycle with the synth envelopes and FX tails
// in place. All four stems use the same transport, sample rate and origin.
static void stem(int k,int bpm){
    char path[512];
    if(bpm==139)snprintf(path,sizeof path,"%s/track%d.wav",outdir,k+1);
    else snprintf(path,sizeof path,"%s/slow.wav",outdir);
    assert(song.g[G_BPM]==bpm);
    FILE *f=fopen(path,"wb");assert(f);
    int count=(FS*60*16+bpm/2)/bpm*3;
    wav_hdr(f,count);
    song.solo=1<<k;frames(160);transport_req=1;
    for(int i=0;i<count;i+=CTL){
        int32_t buf[2*CTL];mix_block(buf,CTL);
        for(int n=0;n<CTL&&i+n<count;n++)wav_put(f,buf[n*2],buf[n*2+1]);
    }
    assert(!ferror(f));fclose(f);transport_req=2;frames(12);song.solo=0;
}
static void mixer_tiles(void){
    press(B_GLO);frames(26);
    for(int solo=0;solo<2;solo++){
        for(int mask=0;mask<=15;mask++){
            for(int t=0;t<4;t++){
                int old=solo?(song.solo>>t)&1:trk[t].p[P_MUTE];
                if(old!=((mask>>t)&1))key(white[1+t+4*solo]);
                assert((solo?(song.solo>>t)&1:trk[t].p[P_MUTE])==((mask>>t)&1));
            }
            ui.force=1;frame();
            char id[32];snprintf(id,sizeof id,"%s%d",solo?"solo":"mix",mask);
#ifdef NIGHT_CAPTURE
            night_capture(id);
#else
            ppm(id);
#endif
        }
        for(int t=0;t<4;t++)key(white[1+t+4*solo]);
    }
    release(B_GLO);frames(12);
}
static void mixer(void){
    mixer_tiles();
    // Verify that each of the four entrances works during playback.
    tap(B_PLAY);frames(8);assert(song.playing);
    const int keys[]={1,2,4,4,1,2},expected[]={14,12,4,12,13,15};
    for(int n=0;n<6;n++){
        press(B_GLO);frames(18);key(white[keys[n]]);release(B_GLO);frames(7);
        int heard=0;
        for(int i=0;i<4;i++)if(!trk_silent(&trk[i]))heard|=1<<i;
        assert(heard==expected[n]&&song.playing);
    }
    tap(B_PLAY);frames(8);
    puts("OK live: lead, drums, bass, pad; all mute and solo buttons");
}
static void audition(int i,uint32_t mask){
    char path[512];snprintf(path,sizeof path,"%s/key%d.wav",outdir,i);
    FILE *f=fopen(path,"wb");assert(f);
    int count=song.sel==1?FS:FS*2/5;
    wav_hdr(f,count);
    frames(125);
    for(int n=0;n<count;n+=CTL){
        int32_t buf[2*CTL];
        fm1_in.notes=n<(song.sel==1?FS*3/4:FS/8)?mask:0;
        mix_block(buf,CTL);
        for(int k=0;k<CTL&&n+k<count;k++)wav_put(f,buf[k*2],buf[k*2+1]);
    }
    assert(!ferror(f));fclose(f);
    frames(36);
}
static void render_performance(void){
    // Section mutes belong to the arrangement. Export isolated tracks
    // with all channels available, then restore the working mix.
    int muted[4];
    for(int t=0;t<4;t++){muted[t]=trk[t].p[P_MUTE];trk[t].p[P_MUTE]=0;}
    mixer();
    if(lead_theme){
        stem(2,139);
        turn(EN_SELECT,90-139);
        stem(2,90);
        turn(EN_SELECT,139-90);
    }else for(int i=0;i<4;i++)stem(i,139);
    for(int t=0;t<4;t++)trk[t].p[P_MUTE]=muted[t];
}

static void section_tiles(void){
    // The test fixture reports all four prepared slots as occupied.
    occupied_sections=15;
    int order[]={4,2,3};
    for(int n=0;n<3;n++){
        int k=order[n];
        press(B_SAVE);frames(26);key(white[k]);frames(4);
        assert(live_sec==k-1);
        ui.force=1;ui_draw();
        char name[16];snprintf(name,sizeof name,"section%d",k);ppm(name);
        release(B_SAVE);frames(16);ui.msg_t=0;
    }
}
#ifdef STUDY_CAPTURE
static void playback_tiles(int tuned){
    const int tempo=song.g[G_BPM];
    for(int slow=0;slow<2;slow++){
        if(slow)turn(EN_SELECT,90-tempo);
        tap(B_PLAY);frames(3);
        int next=0;
        for(int j=0;j<2100&&next<TSEL->p[P_SLEN];j++){
            frame();
            if(TSEL->seq_idx==next){
                char id[24];snprintf(id,sizeof id,"%s%d",slow?"slow":"play",next);
                if(!tuned)capture_lcd(id);
                if(tempo==135){
                    // Show A–D at the same clock tick. The first two
                    // sections follow the bass until the riff enters.
                    int section=live_sec;
                    for(int scene=tuned?2:0;scene<4;scene++){
                        live_sec=scene;
                        song.sel=scene<2?0:2;
                        for(int k=0;k<4;k++)trk[k].p[P_MUTE]=k>scene;
                        snprintf(id,sizeof id,"%s%d-%d-%d",tuned?"final":"intro",slow,scene,next);
                        capture_lcd(id);
                    }
                    live_sec=section;
                }
                next++;
            }
        }
        assert(next==TSEL->p[P_SLEN]);
        tap(B_PLAY);frames(8);assert(!song.playing);
    }
    turn(EN_SELECT,tempo-90);assert(song.g[G_BPM]==tempo);
}
#endif

int main(int argc,char **argv){
    assert(argc==2 || argc==3);outdir=argv[1];
    intro=argc==3&&!strcmp(argv[2],"--intro");
    lead_theme=intro||(argc==3&&!strcmp(argv[2],"--theme"));
    panel=PANEL_DEFAULT;layers_init();settings.palette=4;palette_set(4);
    host_tracks_init();project_new();go_home();frames(30);
    char line[256];
    for(int i=0;fgets(line,sizeof line,stdin);i++){
        line[strcspn(line,"\r\n")]=0;
        char *op=strtok(line," "),*v=strtok(NULL,"\n");
        int a=v?atoi(v):0, seq=0,keep=0;
#ifdef STUDY_CAPTURE
        if(!strcmp(op,"riff-play")){
            tap(B_PLAY);frames(3);assert(song.playing==a);
            tile(i,0);continue;
        }
        if(!strcmp(op,"riff-unmute")){
            // Toggle T4 at the first wrap, then T2 at the next wrap.
            assert(song.sel==0 && !song.solo && song.playing && (a==4 || a==2));
            assert(!trk_silent(TSEL) && trk_silent(&trk[1]));
            assert(!!trk_silent(TDRUM)==(a==4));
            press(B_GLO);frames(26);
            for(int n=0;n<230 && TSEL->seq_idx!=27;n++)frame();
            assert(TSEL->seq_idx==27);
            key(white[a]);tile(i,0);
            release(B_GLO);frames(10);
            assert(!trk_silent(TDRUM) && !!trk_silent(&trk[1])==(a==4));
            assert(TSEL->seq_idx<2 && trk[1].seq_idx==0 && TDRUM->seq_idx==0);
            continue;
        }
        if(!strcmp(op,"disco")){
            char path[512];snprintf(path,sizeof path,"%s/cutoff.txt",outdir);
            FILE *labels=fopen(path,"w");assert(labels);
            for(int n=0;n<=127;n++){
                char val[24];const char *unit;
                param_format(&ENGINES[TSEL->eng_req]->edit[4],n,val,&unit);
                fprintf(labels,"%s %s\n",val,unit);
            }
            fclose(labels);
        }
        if(!strcmp(op,"riff") || !strcmp(op,"disco")){
            assert(song.sel==(!strcmp(op,"disco")?0:2) && !song.playing);
            FILE *f=export_tracks();fprintf(f,"]}\n");fclose(f);
            return 0;
        }
        if(!strcmp(op,"snapshot")){
            FILE *f=export_tracks();fprintf(f,"]}\n");fclose(f);
            mixer_tiles();
            turn(EN_ALGO,-1);assert(song.sel==2);
            playback_tiles(0);
            turn(EN_ALGO,1);assert(song.sel==3);
            continue;
        }
        if(!strcmp(op,"finish")){
            assert(!song.playing && !song.rec && sec_stores==4);
            if(song.g[G_BPM]==135){
                assert(song.sel==2 && live_sec==3 && !strcmp(sound(),"FM PLUCK"));
                FILE *f=export_tracks_to("tuned.json");fprintf(f,"]}\n");fclose(f);
                playback_tiles(1);
            }
            for(int n=1;n<=4;n++){
                press(B_SAVE);frames(26);key(white[n]);frames(6);assert(live_sec==n-1);
                char id[16];snprintf(id,sizeof id,"recall%d",n);capture_lcd(id);
                release(B_SAVE);frames(12);
            }
            return 0;
        }
        if(!strcmp(op,"hold-key")){
            // REPEAT also runs with the transport stopped. Check the real
            // key matrix, octave and attacks before creating the demo row.
            int pad,note,repeats;
            assert(sscanf(v,"%d %d %d",&pad,&note,&repeats)==3);
            assert(song.sel==2 && !song.playing && TSEL->p[P_AMODE]==AM_REPEAT);
            fm1_in.notes=1u<<pad;
            int attacks=0,previous=0;
            const int duration=FS*30*repeats/(song.g[G_BPM]*22*CTL);
            for(int j=0;j<duration;j++){
                frame();
                int n=TSEL->arp_note;
                if(n && !previous)attacks++;
                assert(!n || n==note);
                previous=n;
            }
            assert(attacks==repeats);
            fm1_in.notes=0;frames(4);assert(!TSEL->arp_note);
            continue;
        }
        if(!strcmp(op,"arp")){
            tap(B_ARP);frames(8);assert(!strcmp(cur_page()->title,"ARP"));
        }else if(!strcmp(op,"ops")){
            tap(B_EDIT);frames(8);
            if(!strcmp(cur_page()->title,"EDIT 2"))turn(EN_SELECT,-1);
            assert(!strcmp(cur_page()->title,"EDIT 1"));
        }else if(!strcmp(op,"mod")){
            turn(EN_SELECT,1);assert(!strcmp(cur_page()->title,"EDIT 2"));
        }else if(!strcmp(op,"lfo")){
            tap(B_LFO);frames(8);assert(!strcmp(cur_page()->title,"LFO"));
        }else if(!strcmp(op,"next-page")){
            turn(EN_SELECT,1);assert(!strcmp(cur_page()->title,v));
        }else if(!strcmp(op,"recall-fx")||!strcmp(op,"recall-seq")||!strcmp(op,"recall-edit")){
            int button=!strcmp(op,"recall-fx")?B_FX:!strcmp(op,"recall-seq")?B_SEQ:B_EDIT;
            tap(button);frames(8);
            if(strcmp(cur_page()->title,v))fprintf(stderr,"%s: expected %s, got %s\n",op,v,cur_page()->title);
            assert(!strcmp(cur_page()->title,v));
        }else if(!strcmp(op,"echo")){
            turn(EN_SELECT,5);assert(!strcmp(cur_page()->title,"DLY"));
        }else if(!strcmp(op,"room")){
            turn(EN_SELECT,1);assert(!strcmp(cur_page()->title,"REV/CHO"));
        }else if(!strcmp(op,"tweak")){
            // Read the actual label and value from the selected engine.
            int knob,base,target;
            assert(sscanf(v,"%d %d %d",&knob,&base,&target)==3);
            assert((song.sel==2 && (!strcmp(sound(),"FAT LEAD") || !strcmp(sound(),"FM PLUCK") || !strcmp(sound(),"GRAND PNO") || !strcmp(sound(),"SYN BRASS"))) ||
                   (song.sel==1 && (!strcmp(sound(),"NYLON GTR") || !strcmp(sound(),"FM BASS"))) ||
                   (song.sel==0 && !strcmp(sound(),"SAW BASS")));
            int home=ui.home || cur_page()->scope==SC_TRK;
            int id=home?P_LEVEL:cur_page()->id[knob-1];
            assert(!home || knob==2);
            int global=!home && cur_page()->scope==SC_GLOBAL;
            int16_t *value=global?&song.g[id]:&TSEL->p[id];
            if(*value!=base)fprintf(stderr,"Step %d, %s, expected %d, got %d (id %d)\n",i+1,cur_page()->title,base,*value,id);
            assert(*value==base);
            frames(90); // allow encoder acceleration from the previous page to expire
            turn((int[]){EN_K1,EN_K2,EN_K3,EN_K4}[knob-1],target-base);
            assert(*value==target);
            const param_desc_t *d=global?&GP[id]:id>=P_E0?&ENGINES[TSEL->eng_req]->edit[id-P_E0]:&TP[id];
            char path[512],val[24];const char *unit="";
            if(home)snprintf(val,sizeof val,"%d",target*100/127);
            else param_format(d,target,val,&unit);
            snprintf(path,sizeof path,"%s/tweak%d.txt",outdir,i);
            FILE *file=fopen(path,"w");assert(file);
            fprintf(file,"%s %d %s %s%s",global?"global":"track",id,home?"LEVEL":d->label,val,unit?unit:"");
            fclose(file);
        }else if(!strcmp(op,"span")){
            assert(cur_page()->scope==SC_STEP);
            turn(EN_K3,a-note_span(TSEL,ui.cursor));
            assert(note_span(TSEL,ui.cursor)==a);
        }else if(!strcmp(op,"env")){
            tap(B_ENV);frames(8);assert(!strcmp(cur_page()->title,"ENV"));
        }else if(!strcmp(op,"fx")){
            tap(B_FX);frames(8);
            for(int j=0;j<7 && strcmp(cur_page()->title,"FX");j++)turn(EN_SELECT,-1);
            assert(!strcmp(cur_page()->title,"FX"));
        }else if(!strcmp(op,"delay")||!strcmp(op,"reverb")||!strcmp(op,"chorus")){
            int param=*op=='d'?P_DLY:*op=='r'?P_REV:P_CHOR;
            turn(*op=='d'?EN_K3:*op=='r'?EN_K4:EN_K2,a-TSEL->p[param]);
            assert(TSEL->p[param]==a);
        }else if(!strcmp(op,"store")){
            int mask=0;
            for(int j=0;j<4;j++)if(!trk_silent(&trk[j]))mask|=1<<j;
            assert(mask==atoi(strchr(v,' ')+1) && !(occupied_sections&(1<<a)));
            press(B_SAVE);frames(26);tile(i,0);
            key(white[5+a]);frames(5);assert(live_sec==a);
            occupied_sections|=1u<<a;tile(i,1);
            release(B_SAVE);frames(12);ui.msg_t=0;continue;
        }else
#endif
#ifdef LEAD_CAPTURE
        if(!strcmp(op,"workshop")){check_score();capture_lead();return 0;}
#endif
#ifdef NIGHT_CAPTURE
        if(!strcmp(op,"verify_night")){
            night_export();
#ifdef FAQ_CAPTURE
            capture_faq();
#endif
#ifdef LIVE_CAPTURE
            capture_live();
#endif
#ifdef ADVANCED_CAPTURE
            capture_advanced();
#endif
            return 0;
        }
        if(!strcmp(op,"ready")){night_take();continue;}
        if(!strcmp(op,"wipe")){night_wipe();}
        else if(!strcmp(op,"effects")){tap(B_FX);frames(8);}
        else if(!strcmp(op,"chorus")){turn(EN_K2,a-TSEL->p[P_CHOR]);assert(TSEL->p[P_CHOR]==a);}
        else
#endif
        if(!strcmp(op,"tempo"))turn(EN_SELECT,a-song.g[G_BPM]);
        else if(!strcmp(op,"edit")){
            assert(intro && live_sec==1);
            render_performance();
            turn(EN_ALGO,a-1-song.sel);assert(song.sel==2);
            intro=0;
        }else if(!strcmp(op,"track")){
            for(int j=0;j<4&&song.sel!=a-1;j++)turn(EN_ALGO,song.sel<a-1?1:-1);
            assert(song.sel==a-1);
        }else if(!strcmp(op,"preset")||!strcmp(op,"preset-back")){
            int n=0,dir=!strcmp(op,"preset-back")?-1:1;
            while(strcmp(v,sound())&&n++<170)turn(EN_PRESET,dir);
            assert(!strcmp(sound(),v));printf("%s after %d clicks\n",sound(),n);
        }else if(!strcmp(op,"length")){
            turn(EN_K3,a-TSEL->p[P_SLEN]);assert(TSEL->p[P_SLEN]==a);
        }else if(!strcmp(op,"div")){
            press(B_SEQ);frames(26);seq=1;turn(EN_K2,a-TSEL->p[P_SDIV]);assert(TSEL->p[P_SDIV]==a);
        }else if(!strcmp(op,"oct")){
            tap(a>0?B_OCTUP:B_OCTDN);frames(4);keep=1;
        }else if(!strcmp(op,"page")){
            press(B_SEQ);frames(26);seq=1;assert(a>=1 && a<=4);key((int[]){0,1,3,5,8}[a]);frames(4);assert(ui.step_page==a-1);
        }else if(!strcmp(op,"note")){
            uint32_t mask=0;
            for(char *s=strtok(v," ");s;s=strtok(NULL," "))mask|=1u<<atoi(s);
#if !defined(NIGHT_CAPTURE) && !defined(STUDY_CAPTURE)
            audition(i,mask);
#endif
            fm1_in.notes=mask;frames(9);fm1_in.notes=0;frames(6);
        }else if(!strcmp(op,"write")){
            press(B_SEQ);frames(26);seq=1;assert(ui.step_page==a-1);tile(i,0);
            int count=0;strtok(v," ");
            for(char *s=strtok(NULL," ");s;s=strtok(NULL," ")){
                int k=atoi(s);key(white[k]);frames(4);tile(i,++count);
            }
            release(B_SEQ);frames(16);continue;
        }else if(!strcmp(op,"level"))turn(EN_K2,a-(is_drum(TSEL)?song.g[G_DRLVL]:TSEL->p[P_LEVEL]));
        else if(!strcmp(op,"notes")){
            tap(B_SEQ);frames(8);
#if defined(NIGHT_CAPTURE) || defined(STUDY_CAPTURE)
            // SEQ remembers the last page. Follow the lesson's SELECT instruction.
            if(cur_page()->scope!=SC_STEP)turn(EN_SELECT,-1);
            assert(cur_page()->scope==SC_STEP);
#endif
        }
        else if(!strcmp(op,"backnotes")){
            for(int j=0;j<12&&cur_page()->scope!=SC_STEP;j++)turn(EN_SELECT,-1);
            assert(cur_page()->scope==SC_STEP);
        }else if(!strcmp(op,"cursor")){
            assert(cur_page()->scope==SC_STEP);
            for(int j=0;j<64&&ui.cursor+1!=a;j++)turn(EN_K1,1);
            assert(ui.cursor+1==a && step_on(&TSEL->step[ui.cursor]));
        }else if(!strcmp(op,"shorten")){
            assert(cur_page()->scope==SC_STEP && ui.cursor+1==a && note_span(TSEL,ui.cursor)==2);
            turn(EN_K3,-1);assert(note_span(TSEL,ui.cursor)==1 && !step_on(&TSEL->step[a]));
        }else if(!strcmp(op,"sustain")){
            assert(cur_page()->scope==SC_STEP && ui.cursor+1==a);
            turn(EN_K3,1);assert(note_span(TSEL,ui.cursor)==2);
        }
        else if(!strcmp(op,"pattern")){turn(EN_SELECT,1);assert(!strcmp(cur_page()->title,"PATTERN"));}
        else if(!strcmp(op,"gate")){turn(EN_K4,a-TSEL->p[P_SGATE]);assert(TSEL->p[P_SGATE]==a);}
        else if(!strcmp(op,"home")){tap(B_HOME);frames(6);}
        else if(!strcmp(op,"save")){
            check_score();
            int heard=0;
            for(int t=0;t<4;t++)if(!trk_silent(&trk[t]))heard|=1<<t;
            assert(a==(!lead_theme?3:intro?1:2) && heard==(a==2?12:4));
            const uint32_t previous=sec_stores;
            press(B_SAVE);frames(26);tile(i,0);
            key(white[5+a]);frames(5);assert(sec_stores==previous+1 && live_sec==a);
            occupied_sections |= 1u<<a;
            release(B_SAVE);frames(4);
            assert(!strcmp(ui.msg,a==3?"SAVED D":a==2?"SAVED C":"SAVED B"));
            printf("OK %s, audible tracks mask %d\n",ui.msg,heard);
            tile(i,1);ui.msg_t=0;frames(10);continue;
        }else if(!strcmp(op,"mute")){
            press(B_GLO);frames(26);tile(i,0);
            int j=0;
            for(char *s=strtok(v," ");s;s=strtok(NULL," ")){
                key(white[atoi(s)]);frames(5);tile(i,++j);
            }
            release(B_GLO);frames(10);continue;
        }else assert(!strcmp(op,"start"));
        if(!keep){ui.hot_t=0;ui.msg_t=0;}
        frames(4);tile(i,0);
        if(seq){release(B_SEQ);frames(19);}
    }
    if(sec_stores==2)puts("OK B to C: short B4, A4 at step 28, SAVED C");
    else render_performance();
    section_tiles();
    return 0;
}
