"""Package the portable lesson and printed kit, rejecting incomplete or mixed editions.
Usage: python3 tools/istoria/bundle.py COURSE_HTML PRINT_DIRECTORY NEW_ZIP
"""
from pathlib import Path
from sys import argv
from zipfile import ZipFile, ZIP_DEFLATED
from pypdf import PdfReader
from hashlib import sha256

html, school, destination=map(Path,argv[1:])
notes=Path(__file__).resolve().parents[2]/'briefs/gonets-vid/istoria'
if not html.is_file() or not school.is_dir() or destination.exists():
    raise SystemExit('Нужны автономный HTML, папка печати и новое имя архива.')
if (notes/'coverage.md').read_bytes()!=(school/'coverage.md').read_bytes():
    raise ValueError('Навигатор по урокам отличается от версии в печати.')
for file,count in [('student.pdf',102),('teacher.pdf',102),('seminars.pdf',18)]:
    if len(PdfReader(school/file).pages)!=count:
        raise ValueError(file)
source=html.read_text()
for proof in ['id="ride-data"','id="licenses"','Учителю','Неверная этикетка','В типографию']:
    if proof not in source:
        raise ValueError(proof)
with ZipFile(destination,'x',compression=ZIP_DEFLATED,compresslevel=8) as package:
    package.write(notes/'START.txt','START.txt')
    package.write(html,'istoria-8.html')
    for name in ('student.pdf','teacher.pdf','seminars.pdf'):
        package.write(school/name,name)
    package.write(notes/'coverage.md','coverage.md')
with ZipFile(destination) as package:
    if package.testzip() is not None or package.read('istoria-8.html')!=html.read_bytes():
        raise ValueError('Копия повреждена')
print(destination,destination.stat().st_size,'bytes')
print('SHA-256',sha256(destination.read_bytes()).hexdigest())
