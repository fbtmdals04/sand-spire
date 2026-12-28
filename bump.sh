#!/bin/sh
# 올리기 전에 실행: 버전 번호를 바꿔서 친구들 기기에 남은 옛 파일이 섞이지 않게 한다
cd "$(dirname "$0")" && v=$(date -u +%y%m%d%H%M%S) && echo "$v" > version.txt && sed -i -E "s/(\?v=|VER=')[0-9]+/\1$v/g" index.html && echo "$v"
