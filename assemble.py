from pathlib import Path
import zipfile, hashlib, shutil, subprocess
base = Path('GhostDesktop-7.2.0.zip')
if hashlib.sha256(base.read_bytes()).hexdigest() != '9c849c04ab78b8fd11d8d6f141cecf0a88c55bec94d497643f1e44a6c028ce9e':
    raise SystemExit('Unexpected base archive')
installer = Path("GhostDesktop-setup.exe")
if hashlib.sha256(installer.read_bytes()).hexdigest() != "7660d8e43e4c2b64d4f0a0ddbeeb3ad8e577bc02da62d281fa7f195bd0c85900":
    raise SystemExit("Unexpected runtime archive")
with zipfile.ZipFile(installer) as z:
    for name in z.namelist():
        rel = name.removeprefix("Ghost Desktop 6/")
        if not rel or rel.startswith("resources/app/") or rel in ("GhostUpdate.exe","README.txt") or rel.endswith("/"):
            continue
        target = Path("runtime") / ("GhostDesktop.exe" if rel=="GhostDesktop6.exe" else rel)
        target.parent.mkdir(parents=True,exist_ok=True)
        target.write_bytes(z.read(name))
dest = Path('runtime/resources/app')
with zipfile.ZipFile(base) as z:
    z.extractall(dest)
page = dest / 'index.html'
page.write_bytes(page.read_bytes().replace(b'\r\n', b'\n'))
import tempfile
with tempfile.TemporaryDirectory() as work:
    shutil.copy(page, work)
    patch = Path(work) / 'changes.patch'
    patch.write_bytes(Path('explorer.patch').read_bytes().replace(b'\r\n', b'\n'))
    subprocess.run(['git','-c','core.autocrlf=false','apply','--unidiff-zero','--whitespace=nowarn','changes.patch'],cwd=work,check=True)
    shutil.copy(Path(work)/'index.html',page)
shutil.copytree('overlay',dest,dirs_exist_ok=True)
for file in ('main.cjs','preload.cjs','downloads.js'):
    subprocess.run(['node','--check',str(dest/file)],check=True)

if hashlib.sha256(page.read_bytes()).hexdigest() != '3e1385dbeb5a4392a43e404f3ef7239d9fe5406098f09e47f6f41ea3ff718142':
    raise SystemExit('Unexpected patched HTML')
