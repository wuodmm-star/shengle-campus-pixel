#!/bin/sh
# npm ci && sh build.sh   ->  ../index.html (one file, opens by double click)
set -e; cd "$(dirname "$0")"; mkdir -p dist
node_modules/.bin/esbuild app/main.js --bundle --format=iife --target=chrome113 --charset=utf8 --log-level=warning --outfile=dist/campus.js --legal-comments=inline
cp data/campus-data.js data/campus-geo.js people.js dist/
python join.py xingzhi.js xiaohui.js hu.js hua.js lu.js diao.js li.js tu.js bei.js can.js gym.js yuan.js nan.js ding.js stand.js ta.js men.js shu.js ke.js xi.js yuan33.js
python - <<'P'
s=open('index.src.html',encoding='utf8').read().replace('<!--SCRIPTS-->','<script src="campus-data.js"></script><script src="campus-geo.js"></script><script src="people.js"></script><script src="fixes.js"></script><script src="campus.js"></script>')
open('dist/index.html','w',encoding='utf8',newline='\n').write(s)
P
python single.py ../index.html
