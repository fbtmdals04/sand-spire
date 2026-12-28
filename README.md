# 모래첨탑 3D

사막 행성의 고대 천문대를 지나 별까지 올라가는 3D 등반 게임이에요.

**게임 하기:** https://fbtmdals04.github.io/sand-spire/

- 만드는 과정 없이 `index.html`과 `js/`, `data/`를 그대로 올리면 돌아가요.
- 온라인 순위표는 Firebase(Firestore)를 써요. 연결 정보는 `js/config.js`, 기록 보호 규칙은 `firestore.rules`에 있어요.
- 모델, 재질, 효과음 출처는 `LICENSE-models.txt`에 있어요.

## 2장 뒤집힌 별
`js/world2.js`(맵과 규칙), `js/look2.js`(화면). 주인공이 아니라 세상을 돌려서 중력 방향을 바꿉니다.
순위표를 쓰려면 `firestore.rules`를 Firebase 콘솔의 규칙 탭에 다시 붙여 넣고 게시해야 합니다.
