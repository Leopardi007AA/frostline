#!/usr/bin/env python3
"""Render the D browser demo with its disclosed AI narration and timed captions.
Requires ffmpeg, D_DEMO_AI_VOICE.wav, transcript.json, recording.json and raw video.
"""
import json
from pathlib import Path
import subprocess
import textwrap

HERE = Path(__file__).resolve().parent
record = json.loads((HERE / 'recording.json').read_text())
transcript = json.loads((HERE / 'transcript.json').read_text())

def stamp(t):
    ms = round(t * 1000)
    h, ms = divmod(ms, 3600000)
    m, ms = divmod(ms, 60000)
    s, ms = divmod(ms, 1000)
    return f'{h:02}:{m:02}:{s:02},{ms:03}'

srt = HERE / 'D_DEMO_AI_CAPTIONS_EN.srt'
cues = []
for i, seg in enumerate(transcript['segments'], 1):
    lines = '\n'.join(textwrap.wrap(seg['text'], width=62))
    cues.append(f"{i}\n{stamp(seg['start'])} --> {stamp(seg['end'])}\n{lines}\n")
srt.write_text('\n'.join(cues), encoding='utf-8')
# ASS with explicit 1920x1080 coordinates keeps captions readable and reproducible.
ass = HERE / 'captions.ass'
header = '''[Script Info]
ScriptType: v4.00+
PlayResX: 1920
PlayResY: 1080
[V4+ Styles]
Format: Name, Fontname, Fontsize, PrimaryColour, SecondaryColour, OutlineColour, BackColour, Bold, Italic, Underline, StrikeOut, ScaleX, ScaleY, Spacing, Angle, BorderStyle, Outline, Shadow, Alignment, MarginL, MarginR, MarginV, Encoding
Style: Default,DejaVu Sans,33,&H00FFFFFF,&H00FFFFFF,&H00221206,&HCC221206,0,0,0,0,100,100,0,0,3,1,0,2,70,70,120,1
[Events]
Format: Layer, Start, End, Style, Name, MarginL, MarginR, MarginV, Effect, Text
'''
def astamp(t):
    cs = round(t * 100)
    h, cs = divmod(cs, 360000)
    m, cs = divmod(cs, 6000)
    s, cs = divmod(cs, 100)
    return f'{h}:{m:02}:{s:02}.{cs:02}'
events = []
for seg in transcript['segments']:
    lines = r'\N'.join(textwrap.wrap(seg['text'], width=62))
    events.append(f"Dialogue: 0,{astamp(seg['start'])},{astamp(seg['end'])},Default,,0,0,0,,{lines}")
ass.write_text(header + '\n'.join(events) + '\n')
output = HERE / 'D_RESPOND_DEMO_AI_60s.mp4'
subprocess.run(['ffmpeg', '-y', '-ss', str(record['leadSeconds']), '-i', record['rawVideo'], '-i', str(HERE / 'D_DEMO_AI_VOICE.wav'), '-t', '60', '-vf', f'scale=1920:1080:flags=lanczos,ass={ass}', '-af', 'apad', '-c:v', 'libx264', '-preset', 'fast', '-crf', '23', '-r', '25', '-pix_fmt', 'yuv420p', '-c:a', 'aac', '-b:a', '160k', '-movflags', '+faststart', str(output)], check=True)
probe = json.loads(subprocess.check_output(['ffprobe', '-v', 'error', '-show_entries', 'format=duration,size:stream=codec_name,width,height,sample_rate', '-of', 'json', str(output)]))
(HERE / 'export.json').write_text(json.dumps(probe, indent=2) + '\n')
print(output)
