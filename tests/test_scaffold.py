import importlib.util,json,tempfile,unittest
from pathlib import Path
ROOT=Path(__file__).resolve().parents[1]
spec=importlib.util.spec_from_file_location('scaffold',ROOT/'skills/scrollfolio-studio/scripts/scaffold.py');module=importlib.util.module_from_spec(spec);spec.loader.exec_module(module)

class ScaffoldTests(unittest.TestCase):
    def test_empty_destination_is_runnable_and_fictional(self):
        with tempfile.TemporaryDirectory() as d:
            out=module.scaffold(Path(d)/'site');data=json.loads((out/'profile.json').read_text(encoding='utf-8'))
            self.assertTrue(data['example']);self.assertEqual(len(data['projects']),3)
            for f in ['index.html','style.css','app.mjs','core/frame-player.mjs','core/media-transport.mjs']:self.assertTrue((out/f).is_file(),f)
            self.assertIsNone(data['links']['cv']);self.assertIsNone(data['media']['main'])
    def test_existing_work_is_preserved(self):
        with tempfile.TemporaryDirectory() as d:
            out=Path(d)/'site';out.mkdir();(out/'keep.txt').write_text('do not touch')
            with self.assertRaises(FileExistsError):module.scaffold(out)
            self.assertEqual((out/'keep.txt').read_text(),'do not touch');self.assertFalse((out/'index.html').exists())
    def test_public_profile_can_replace_the_example(self):
        with tempfile.TemporaryDirectory() as d:
            profile=Path(d)/'public.json';profile.write_text(json.dumps({'name':'Sam Sample','projects':[],'example':False}),encoding='utf-8')
            out=module.scaffold(Path(d)/'site',profile);self.assertEqual(json.loads((out/'profile.json').read_text())['name'],'Sam Sample')
    def test_invalid_profile_does_not_create_partial_site(self):
        with tempfile.TemporaryDirectory() as d:
            p=Path(d)/'invalid.json';p.write_text('{bad');out=Path(d)/'site'
            with self.assertRaises(json.JSONDecodeError):module.scaffold(out,p)
            self.assertFalse(out.exists())
    def test_an_accidental_secret_field_is_not_copied(self):
        with tempfile.TemporaryDirectory() as d:
            p=Path(d)/'profile.json';p.write_text(json.dumps({'name':'Example','projects':[],'api_key':'fictional-secret'}));out=Path(d)/'site'
            with self.assertRaises(ValueError):module.scaffold(out,p)
            self.assertFalse(out.exists())
    def test_local_cv_path_and_executable_link_are_rejected(self):
        for link in ['C:\\private\\resume.pdf','javascript:alert(1)']:
            with tempfile.TemporaryDirectory() as d:
                p=Path(d)/'profile.json';p.write_text(json.dumps({'name':'Example','projects':[],'links':{'cv':link}}));out=Path(d)/'site'
                with self.assertRaises(ValueError):module.scaffold(out,p)
                self.assertFalse(out.exists())
    def test_unknown_nested_fields_are_not_published(self):
        for extra in [{'media':{'gaze':{'api_key':'fictional'}}},{'story':[{'title':'Example','api_key':'fictional'}]}]:
            with tempfile.TemporaryDirectory() as d:
                p=Path(d)/'profile.json';p.write_text(json.dumps({'name':'Example','projects':[],**extra}));out=Path(d)/'site'
                with self.assertRaises(ValueError):module.scaffold(out,p)
                self.assertFalse(out.exists())

if __name__=='__main__':unittest.main()
