from pathlib import Path
import subprocess,json,shutil
root=Path(__file__).resolve().parent.parent
out=root/'assets/card/hero'
out.mkdir(parents=True,exist_ok=True)
photos=['assets/card/photos/night-sky.webp','assets/card/photos/sky.webp','assets/card/photos/live.webp','assets/card/photos/lab-people.webp']
ffmpeg=shutil.which('ffmpeg')
for kind,w,h in [('mobile',720,1280),('desktop',1280,720)]:
    command=[ffmpeg,'-hide_banner','-y']
    for photo in photos:
        command+=['-loop','1','-t','4','-i',str(root/photo)]
    filters=[]
    for i in range(4):
        xpos=('0.6' if i==1 else '0.5')
        filters.append(f'[{i}:v]scale={w*2}:{h*2}:force_original_aspect_ratio=increase,crop={w*2}:{h*2}:(in_w-out_w)*{xpos}:(in_h-out_h)*0.5,zoompan=z=min(zoom+0.0005\\,1.05):x=iw/2-iw/zoom/2:y=ih/2-ih/zoom/2:d=1:s={w}x{h}:fps=24,setsar=1,format=yuv420p[v{i}]')
    filters.extend(['[v0][v1]xfade=transition=fade:duration=0.8:offset=3.2[x1]','[x1][v2]xfade=transition=fade:duration=0.8:offset=6.4[x2]','[x2][v3]xfade=transition=fade:duration=0.8:offset=9.6[out]'])
    command+=['-filter_complex',';'.join(filters),'-map','[out]','-t','13.6','-an','-c:v','libx264','-preset','veryfast','-crf','25','-pix_fmt','yuv420p','-movflags','+faststart','-threads','4',str(out/f'hero-{kind}.mp4')]
    result=subprocess.run(command,stdout=subprocess.PIPE,stderr=subprocess.PIPE)
    if result.returncode:
        print(result.stderr.decode(errors='replace')[-4000:]);raise SystemExit(result.returncode)
    result=subprocess.run([ffmpeg,'-hide_banner','-y','-i',str(out/f'hero-{kind}.mp4'),'-frames:v','1','-q:v','3',str(out/f'poster-{kind}.jpg')],stdout=subprocess.PIPE,stderr=subprocess.PIPE)
    if result.returncode:raise SystemExit(result.stderr.decode(errors='replace')[-1500:])
    print(kind,(out/f'hero-{kind}.mp4').stat().st_size,'bytes')

