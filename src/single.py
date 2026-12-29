# single.py out.html : everything in one file, opens by double click without a server or the net. Run build.sh first.
import re, sys, pathlib
D = pathlib.Path(__file__).parent; s = (D / 'dist/index.html').read_text('utf8')
lic = (D / 'engine/LICENSE').read_text('utf8').strip()
note = f"""<!--
像素盛乐校区  © 2026 wuodmm-star
Rendering engine: Texel Splatting, https://github.com/dylanebert/texel-splatting
{lic}

People: Ultimate Modular Men / Women by Quaternius, CC0 1.0, https://quaternius.com
-->"""
assert '--' not in lic
s = s.replace('<html lang="zh-CN">', '<html lang="zh-CN">\n' + note, 1)
def put(m):
    t = (D / 'dist' / m[1]).read_text('utf8'); assert '</script' not in t.lower() and '<!--' not in t, m[1]; return '<script>\n' + t + '\n</script>'
s = re.sub(r'<script src="([\w.-]+)"></script>', put, s); assert 'src="campus' not in s
s = s.replace('楼和路照 2026 年 4 月的卫星图。', '楼和路先照 2026 年 4 月的卫星图搭起来，再照实拍的照片和视频一处处改。')
pathlib.Path(sys.argv[1]).write_text(s, 'utf8', newline='\n'); print(sys.argv[1], round(len(s.encode()) / 1e6, 1), 'MB')
