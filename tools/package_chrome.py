"""Build the unpacked Chrome beta download from the reviewed file list."""
from pathlib import Path
from zipfile import ZIP_DEFLATED, ZipFile, ZipInfo

ROOT = Path(__file__).resolve().parents[1]
SOURCE = ROOT / 'chrome-extension'
TARGET = ROOT / 'docs/assets/ux-studio-chrome.zip'
FILES = ['manifest.json', 'action.js', 'inspector.js', 'icon16.png', 'icon48.png', 'icon128.png']

if __name__ == '__main__':
    with ZipFile(TARGET, 'w') as archive:
        for name in FILES:
            archive.writestr(ZipInfo(name), (SOURCE / name).read_bytes(), compress_type=ZIP_DEFLATED)
    print(TARGET)
