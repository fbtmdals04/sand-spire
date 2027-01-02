#!/bin/bash
# 순위표와 첫 화면의 캐릭터 얼굴(data/face*.jpg)을 다시 만든다. 1~2분. 쓰는 법: tools/faces/make.sh
# 게임 화면 캡처가 아니라, 게임의 캐릭터 모델을 블렌더에서 사진관 조명으로 정면에서 찍는다.
# 준비(한 번만): uv venv --python 3.13 ~/bpy && uv pip install --python ~/bpy/bin/python bpy==5.3.1 pillow numpy   (400MB쯤)
# 바꾼 뒤에는 js/rank.js 의 얼굴 주소 끝 ?v= 숫자를 올린다.
set -e
cd "$(dirname "$0")"; PY=${PY:-$HOME/bpy/bin/python}; export FACES=$(mktemp -d) TH=2 PYTHONDONTWRITEBYTECODE=1; trap 'rm -rf "$FACES"' EXIT
NODE_PATH=${NODE_PATH:-$(npm root -g)} node export.cjs "$FACES"
($PY speed.py 768 110 && $PY man.py 768 64 99) >"$FACES/a.log" 2>&1 & a=$!
($PY trav.py 768 90 && $PY man.py 768 64 no) >"$FACES/b.log" 2>&1 & b=$!
wait $a && wait $b || { tail -5 "$FACES"/*.log; exit 1; }
$PY comp.py "${1:-../../data}"; echo 끝
