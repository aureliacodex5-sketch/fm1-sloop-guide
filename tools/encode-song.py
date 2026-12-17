"""Encode interleaved SLOOP stereo PCM16 as an MP3 through libmp3lame."""
import ctypes as c
from ctypes.util import find_library
from pathlib import Path
import sys
lib=c.CDLL(find_library('mp3lame'))
def fn(name,types,ret=c.c_int):
    api=getattr(lib,'lame_'+name)
    api.argtypes=types;api.restype=ret
    return api
ptr=c.c_void_p
ctx=fn('init',[],ptr)()
assert ctx
for field,v in [('in_samplerate',44100),('num_channels',2),('brate',160),('bWriteVbrTag',1)]:
    assert fn('set_'+field,[ptr,c.c_int])(ctx,v)==0
assert fn('init_params',[ptr])(ctx)>=0
encode=fn('encode_buffer_interleaved',[ptr,ptr,c.c_int,ptr,c.c_int])
flush=fn('encode_flush',[ptr,ptr,c.c_int])
out=c.create_string_buffer(32768)
with Path(sys.argv[1]).open('rb') as f,Path(sys.argv[2]).open('wb') as dest:
    while data:=f.read(16384):
        buf=c.create_string_buffer(data)
        n=encode(ctx,buf,len(data)//4,out,len(out));assert n>=0
        dest.write(out.raw[:n])
    n=flush(ctx,out,len(out));assert n>=0
    dest.write(out.raw[:n])
    # Write the gapless Info frame, including encoder delay and padding.
    size=fn('get_lametag_frame',[ptr,ptr,c.c_size_t],c.c_size_t)(ctx,out,len(out))
    assert 0<size<=len(out)
    dest.seek(0)
    dest.write(out.raw[:size])
fn('close',[ptr])(ctx)
