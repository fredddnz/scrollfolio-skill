import importlib.util,json,os,shutil,subprocess,tempfile,unittest
from pathlib import Path
ROOT=Path(__file__).resolve().parents[1]
spec=importlib.util.spec_from_file_location('build_frames',ROOT/'skills/scrollfolio-studio/scripts/build_frames.py');module=importlib.util.module_from_spec(spec);spec.loader.exec_module(module)
FFMPEG=os.environ.get('SCROLLFOLIO_TEST_FFMPEG') or shutil.which('ffmpeg')

@unittest.skipUnless(FFMPEG,'Set SCROLLFOLIO_TEST_FFMPEG or install local FFmpeg for extraction integration checks')
class FrameTests(unittest.TestCase):
    def fixture(self,d):
        source=Path(d)/'fictional-pattern.mp4'
        subprocess.run([FFMPEG,'-hide_banner','-loglevel','error','-f','lavfi','-i','testsrc2=size=160x90:rate=24','-frames:v','11','-c:v','libx264','-threads','1',str(source)],check=True)
        return source
    def test_real_decode_handles_partial_final_atlas_and_preserves_source(self):
        import hashlib
        from PIL import Image
        with tempfile.TemporaryDirectory() as d:
            source=self.fixture(d);before=hashlib.sha256(source.read_bytes()).hexdigest();out=Path(d)/'atlases'
            m=module.build(source,out,FFMPEG,width=128,height=72)
            self.assertEqual(m['frames'],11);self.assertAlmostEqual(m['duration'],11/24);self.assertEqual(len(list(out.glob('sheet-*.webp'))),2)
            with Image.open(out/'sheet-02.webp') as image:self.assertEqual(image.size,(256,288))
            self.assertEqual(m['source_sha256'],before)
            self.assertEqual(hashlib.sha256(source.read_bytes()).hexdigest(),before);self.assertNotIn(str(source),json.dumps(m))
    def test_existing_output_is_not_overwritten(self):
        with tempfile.TemporaryDirectory() as d:
            source=self.fixture(d);out=Path(d)/'atlases';out.mkdir();(out/'keep.txt').write_text('keep')
            with self.assertRaises(FileExistsError):module.build(source,out,FFMPEG)
            self.assertEqual((out/'keep.txt').read_text(),'keep')
    def test_frame_limit_never_writes_a_false_success_manifest(self):
        with tempfile.TemporaryDirectory() as d:
            source=self.fixture(d);out=Path(d)/'limited'
            with self.assertRaises(ValueError):module.build(source,out,FFMPEG,width=128,height=72,max_frames=3)
            self.assertFalse((out/'manifest.json').exists())

if __name__=='__main__':unittest.main()
