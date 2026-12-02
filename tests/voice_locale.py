"""Prevent a multilingual foreign voice from silently replacing Czech narration."""
from pathlib import Path
import json, shutil, subprocess, sys, tempfile

root = Path(__file__).resolve().parents[1]
clips = json.loads((root / 'assets/audio/manifest.json').read_text())
assert any(clip['lang'] == 'cs-CZ' for clip in clips)
for clip in clips:
    assert clip['voice'].startswith(clip['lang'] + '-'), clip['key']

# Reproduce the reported regression in an isolated build; no real assets are changed.
with tempfile.TemporaryDirectory(prefix='dino-voice-guard-') as temp:
    target = Path(temp)
    for name in ['build.py', 'game.css', 'kids.css']:
        shutil.copyfile(root / name, target / name)
    (target / 'assets/audio').mkdir(parents=True)
    wrong_voice = [{'key': 'cs-CZ|Ahoj!', 'lang': 'cs-CZ',
                    'voice': 'en-US-EmmaMultilingualNeural'}]
    (target / 'assets/audio/manifest.json').write_text(json.dumps(wrong_voice))
    result = subprocess.run([sys.executable, str(target / 'build.py')],
                            capture_output=True, text=True)
    assert result.returncode != 0 and 'Voice language mismatch' in result.stderr
    assert not (target / 'index.html').exists()
print('PASS: narration voices match their language; build rejects a foreign voice for Czech.')
