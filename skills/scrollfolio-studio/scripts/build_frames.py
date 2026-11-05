"""Extract owned local media into mobile scroll atlases. No network or model calls."""
import argparse,hashlib,json,shutil,subprocess,tempfile
from pathlib import Path

def build(input_file,output,ffmpeg=None,fps=24,width=704,height=396,quality=77,max_frames=1440):
    from PIL import Image
    source=Path(input_file).expanduser().resolve()
    if not source.is_file():raise ValueError('Input video is missing')
    if not 1<=fps<=60 or not 64<=width<=4096 or not 64<=height<=4096 or not 1<=quality<=100:raise ValueError('Invalid extraction settings')
    if max_frames<1:raise ValueError('max_frames must be positive')
    target=Path(output).expanduser().absolute()
    if target.is_symlink():raise ValueError('Output must not be a symlink')
    if target.exists() and any(target.iterdir()):raise FileExistsError('Use a new or empty atlas directory; originals will not be overwritten')
    executable=ffmpeg or shutil.which('ffmpeg')
    if not executable:raise ValueError('Supply --ffmpeg or put FFmpeg on PATH')
    target.mkdir(parents=True,exist_ok=True)
    filter=f'fps={fps},scale={width}:{height}:force_original_aspect_ratio=decrease,pad={width}:{height}:(ow-iw)/2:(oh-ih)/2:color=white'
    command=[str(executable),'-hide_banner','-loglevel','error','-threads','1','-protocol_whitelist','file,pipe','-i',str(source),'-vf',filter,'-f','rawvideo','-pix_fmt','rgb24','-threads','1','pipe:1']
    count=0;sheets=[];frame_size=width*height*3
    with tempfile.TemporaryFile() as log:
        proc=subprocess.Popen(command,stdout=subprocess.PIPE,stderr=log)
        try:
            while True:
                sheet=Image.new('RGB',(width*2,height*4),'white');found=0
                for local in range(8):
                    data=proc.stdout.read(frame_size)
                    if not data:break
                    if len(data)!=frame_size:raise ValueError('Incomplete decoded video frame')
                    if count>=max_frames:raise ValueError('Frame limit reached; reduce duration/fps or set --max-frames deliberately')
                    image=Image.frombytes('RGB',(width,height),data);sheet.paste(image,((local%2)*width,(local//2)*height));image.close();found+=1;count+=1
                if not found:sheet.close();break
                name=f'sheet-{len(sheets)+1:02}.webp';sheet.save(target/name,'WEBP',quality=quality,method=4);sheet.close();sheets.append(name)
                if found<8:break
            if proc.wait()!=0:raise ValueError('FFmpeg could not decode the input; no valid manifest was written')
        except BaseException:
            if proc.poll() is None:proc.terminate();proc.wait()
            raise
        finally:
            proc.stdout.close()
            if 'sheet' in locals():sheet.close()
    if not count:raise ValueError('The clip contains no decoded video frames')
    digest=hashlib.sha256()
    with source.open('rb') as data:
        for chunk in iter(lambda:data.read(1024*1024),b''):digest.update(chunk)
    manifest={'duration':count/fps,'fps':fps,'frames':count,'width':width,'height':height,'columns':2,'rows':4,'prefix':'./sheet-','extension':'webp','source_sha256':digest.hexdigest()}
    (target/'manifest.json').write_text(json.dumps(manifest,indent=2)+'\n',encoding='utf-8')
    return manifest

if __name__=='__main__':
    p=argparse.ArgumentParser(description=__doc__);p.add_argument('--input',required=True);p.add_argument('--output',required=True);p.add_argument('--ffmpeg');p.add_argument('--fps',type=int,default=24);p.add_argument('--width',type=int,default=704);p.add_argument('--height',type=int,default=396);p.add_argument('--quality',type=int,default=77);p.add_argument('--max-frames',type=int,default=1440);a=p.parse_args()
    try:print(json.dumps(build(a.input,a.output,a.ffmpeg,a.fps,a.width,a.height,a.quality,a.max_frames)))
    except (ValueError,FileExistsError,ImportError,OSError) as e:p.exit(2,str(e)+'\n')
