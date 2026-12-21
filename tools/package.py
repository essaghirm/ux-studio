"""Build both beta downloads from versioned files, without the checkout's local state."""
import hashlib
from pathlib import Path
import subprocess
from zipfile import ZipFile, ZipInfo, ZIP_DEFLATED

root = Path(__file__).resolve().parents[1]
out = root / 'dist'
out.mkdir(exist_ok=True)
release = {}
tracked = subprocess.check_output(['git', 'ls-files', '-z', 'site-studio'], cwd=root).decode().split('\0')
local = {f: root / f for f in tracked if f}
assert 'site-studio/SKILL.md' in local
chat = {'site-studio-chat/SKILL.md': root / 'tools/chat-template.md'}
for name in ['assistant','cms','delivery','design','developer','discovery','editor','parity']:
    filename = 'references/' + name + '.md'
    chat['site-studio-chat/' + filename] = root / 'site-studio' / filename

for pkg, files in [('site-studio', local), ('site-studio-chat', chat)]:
    target = out / (pkg + '.zip')
    with ZipFile(target, 'w') as archive:
        for name, source in sorted(files.items()):
            if source.is_symlink() or not source.resolve().is_relative_to(root):
                raise ValueError(name)
            entry = ZipInfo(name, date_time=(2026,1,1,0,0,0))
            entry.create_system = 3
            entry.external_attr = (0o100755 if name.endswith('.command') else 0o100644) << 16
            archive.writestr(entry, source.read_bytes(), compress_type=ZIP_DEFLATED, compresslevel=9)
    with ZipFile(target) as z:
        assert z.testzip() is None
        assert set(z.namelist()) == set(files)
        assert all(z.read(n)==p.read_bytes() for n,p in files.items())
    print(target.name, len(files), 'files verified')
    release[target.name] = target
prompt = out / 'Site-Studio-Prompt.md'
prompt.write_bytes((root / 'docs/chat-prompt.md').read_bytes())
release[prompt.name] = prompt
(out / 'SHA256SUMS.txt').write_text(''.join(hashlib.sha256(file.read_bytes()).hexdigest()+'  '+name+'\n' for name,file in release.items()))
