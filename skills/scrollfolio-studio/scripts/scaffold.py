"""Create a new standalone portfolio. No network, CV discovery or installation."""
import argparse,json,shutil,re
from pathlib import Path
from urllib.parse import urlparse

def public_url(value,media=False):
    if value is None:return
    if not isinstance(value,str) or re.match(r'^[a-z]:[\\/]',value,re.I):raise ValueError('Use a public URL or a site-relative path, not a local file path')
    u=urlparse(value)
    if media and (u.scheme or u.netloc):raise ValueError('Media must use site-relative paths')
    if u.scheme and u.scheme not in ('https','http','mailto'):raise ValueError('Unsupported public link or media URL')
    if u.username or u.password:raise ValueError('URLs must not contain credentials')

def validate_profile(config):
    allowed={'name','headline','summary','tagline','links','media','projects','story','example'}
    if set(config)-allowed:raise ValueError('Profile contains unsupported fields; supply only intended public content')
    if not isinstance(config.get('links',{}),dict):raise ValueError('links must be an object')
    for key,value in config.get('links',{}).items():
        if key not in ('cv','contact'):raise ValueError('Unknown link field')
        public_url(value)
    media=config.get('media',{})
    if not isinstance(media,dict):raise ValueError('media must be an object')
    if set(media)-{'intro','main','outro','poster','frames','duration','gaze'}:raise ValueError('Unknown media field')
    for key in ('intro','main','outro','poster','frames'):public_url(media.get(key),media=True)
    gaze=media.get('gaze',{})
    if not isinstance(gaze,dict) or set(gaze)-{'front','left','right','up','down'}:raise ValueError('Unknown gaze pose fields')
    for time in gaze.values():
        if not isinstance(time,(int,float)) or not 0<=time<3600:raise ValueError('Gaze timestamps must be finite positive seconds')
    story=config.get('story',[])
    if not isinstance(story,list) or any(not isinstance(s,dict) or set(s)-{'title','headline','summary'} for s in story):raise ValueError('Unknown story fields')
    allowed_project={'id','title','category','evidence','question','contribution','steps','limitation','url','image','imageAlt','imageCredit'}
    for project in config['projects']:
        if not isinstance(project,dict) or set(project)-allowed_project:raise ValueError('Unknown project fields')
        public_url(project.get('url'));public_url(project.get('image'),media=True)

def scaffold(output,profile=None):
    destination=Path(output).expanduser().absolute()
    if destination.is_symlink():raise ValueError('Destination must not be a symlink')
    if destination.exists() and not destination.is_dir():raise FileExistsError('Destination must be a directory')
    if destination.exists() and any(destination.iterdir()):raise FileExistsError('Destination must be new or empty')
    source=Path(__file__).resolve().parents[1]/'assets/starter'
    if destination.resolve().is_relative_to(source.resolve()):raise ValueError('Do not scaffold inside the bundled starter')
    config=None
    if profile:
        config=json.loads(Path(profile).read_text(encoding='utf-8'))
        if not isinstance(config,dict) or not isinstance(config.get('name'),str):raise ValueError('Profile must have a name string')
        if not isinstance(config.get('projects'),list):raise ValueError('Profile must have a projects list')
        validate_profile(config)
    destination.mkdir(parents=True,exist_ok=True)
    for entry in source.iterdir():
        target=destination/entry.name
        if entry.is_dir():shutil.copytree(entry,target)
        else:shutil.copy2(entry,target)
    if config is not None:(destination/'profile.json').write_text(json.dumps(config,ensure_ascii=False,indent=2)+'\n',encoding='utf-8')
    return destination

if __name__=='__main__':
    parser=argparse.ArgumentParser(description=__doc__)
    parser.add_argument('--output',required=True);parser.add_argument('--profile')
    args=parser.parse_args()
    try:print(scaffold(args.output,args.profile))
    except (ValueError,FileExistsError,json.JSONDecodeError) as exc:parser.exit(2,str(exc)+'\n')
