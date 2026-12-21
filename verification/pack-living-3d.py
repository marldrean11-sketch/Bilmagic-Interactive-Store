"""Build a local static release. Never contact a deployment service."""
from pathlib import Path
from zipfile import ZipFile, ZIP_DEFLATED
import tempfile
import os

root = Path(__file__).resolve().parents[1]
previous = root / 'BILMAGIC-Living-Warehouse.zip'
assert previous.read_bytes() == (root / 'bilmagic-pack-and-ship-vercel.zip').read_bytes()
with ZipFile(previous) as backup:
    assert backup.testzip() is None
    files = {name: root / ('bilmagic-landing.html' if name == 'index.html' else name) for name in backup.namelist()}
    for name in ['bilmagic-save-transfer.js', 'bilmagic-classic.html', 'bilmagic-media/warehouse-trailer.mp4']:
        assert backup.read(name) == files[name].read_bytes()
for asset in ['decor.js', 'showroom.js', *(f'map-{i}.webp' for i in range(4))]:
    name = 'bilmagic-media/' + asset
    files[name] = root / name
release = root / 'BILMAGIC-Living-Warehouse-3D.zip'
with ZipFile(release, 'w', ZIP_DEFLATED, compresslevel=9) as package:
    for name, src in files.items():
        package.write(src, name)
with ZipFile(release) as package:
    assert package.testzip() is None
    assert set(files) == set(package.namelist())
    stage = Path(tempfile.mkdtemp(prefix='bilmagic-3d-', dir=os.environ.get('TMPDIR')))
    package.extractall(stage)
    assert all((stage / n).read_bytes() == p.read_bytes() for n, p in files.items())
    print(len(files), 'entries verified; old archives identical. Staged at', stage)
