# 메이플 경험치 예상 계산기 - 기본 틀

## 폴더 구조
```
maple-exp-calc/
├── index.html          # 3단계 페이지 구조
├── css/style.css        # 디자인 (이끼그린 + 단풍 골드/레드 톤)
└── js/
    ├── config.js        # API Key 설정 (⚠️ 여기에 본인 Key 입력)
    ├── expTable.js       # 레벨별 필요 경험치 테이블 + 주간 콘텐츠 목록
    ├── api.js            # 넥슨 오픈 API 호출 함수
    ├── calculator.js      # 기간/사냥 경험치 계산 로직
    └── main.js            # 화면 바인딩
```

## 시작하기 전에 채워야 할 것

1. **`js/config.js`**
   - `NEXON_API_KEY`에 발급받은 본인 Key 입력
   - https://openapi.nexon.com 에서 애플리케이션 등록 후 발급

2. **`js/expTable.js`**
   - `LEVEL_EXP_TABLE`: 실제 레벨별 필요 경험치 값 채우기 (현재는 0으로 된 placeholder)
   - `WEEKLY_CONTENT_LIST`: 현재 게임 버전 기준 주간 콘텐츠명/기본값으로 수정

3. **`js/api.js` 응답 필드 확인**
   - NEXON Open API 문서(character/basic 엔드포인트)에서 실제 응답 필드명을 확인하고
     `main.js`의 `renderCharacterCard()` 매핑이 맞는지 확인
   - 브라우저에서 직접 호출 시 CORS 에러가 뜨면, 프록시 서버를 하나 두고
     `CONFIG.NEXON_API_BASE`만 프록시 주소로 바꾸면 나머지 코드는 그대로 재사용 가능

## 로컬 테스트

정적 파일이라 그냥 브라우저로 `index.html`을 열어도 되지만,
`fetch` 요청 관련 이슈를 피하려면 간단한 로컬 서버를 쓰는 걸 추천합니다.

```bash
# 프로젝트 폴더에서
python3 -m http.server 8000
# 이후 http://localhost:8000 접속
```

## 다음에 이어서 할 것

- [ ] `config.js`에 실제 API Key 입력
- [ ] `expTable.js`의 실제 레벨 경험치 테이블 채우기
- [ ] `api.js` 응답 필드명 실제 API 응답과 대조 후 수정
- [ ] 캐릭터 조회 실패 시 에러 메시지 다듬기 (예: 존재하지 않는 캐릭터명)
- [ ] Jekyll(`_config.yml`)과 함께 저장소 루트에 배치해 GitHub Pages로 배포
