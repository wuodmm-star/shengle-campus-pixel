# join.py part.js ... : the library and the other buildings and yards -> dist/fixes.js
import sys
from pathlib import Path
R = Path(__file__).resolve().parent.parent / 'parts'; a = (R / 'library.js').read_text('utf8').split('\n', 1)[1].rstrip(); assert a.endswith('}];')
(R.parent / 'src/dist/fixes.js').write_text('// buildings and yards\n' + a[:-2] + ''.join(',\n' + (R / p).read_text('utf8').rstrip() for p in sys.argv[1:]) + '];\n', 'utf8', newline='\n')
