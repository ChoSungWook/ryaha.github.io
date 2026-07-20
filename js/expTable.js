// ================================================================
// 레벨별 "다음 레벨까지 필요한 경험치" 테이블
// ⚠️ 아래 수치는 실제 게임 데이터가 아닌 자리표시(placeholder) 예시입니다.
//    메이플스토리 인게임 정보나 공식/커뮤니티 자료를 참고해
//    LEVEL_EXP_TABLE[레벨] = 다음 레벨까지 필요 경험치 값으로 채워주세요.
//    (index = 현재 레벨, value = 그 레벨에서 다음 레벨까지 필요한 EXP)
// ================================================================

const LEVEL_EXP_TABLE = {
  // 예시 형식 (TODO: 실제 값으로 교체)
  280: 33647601750165, // TODO
  281: 37012361925181, // TODO
  282: 40713598117699, // TODO
  283: 44784957929468, // TODO
  284: 49263453722414, // TODO
  285: 99512176519276, // TODO
  286: 109463394171203, // TODO
  287: 120409733588323, // TODO
  288: 132450706947155, // TODO
  289: 145695777641870, // TODO
  // ... 목표 레벨 구간까지 채워 넣기
};

/**
 * from레벨(현재 %포함) ~ to레벨까지 필요한 총 경험치를 계산합니다.
 * @param {number} fromLevel - 현재 레벨
 * @param {number} fromExpPercent - 현재 레벨 내 진행률(0~100)
 * @param {number} toLevel - 목표 레벨
 * @returns {number|null} 총 필요 경험치 (테이블에 값이 없으면 null)
 */
function getTotalExpNeeded(fromLevel, fromExpPercent, toLevel) {
  let total = 0;

  for (let lv = fromLevel; lv < toLevel; lv++) {
    const need = LEVEL_EXP_TABLE[lv];
    if (need === undefined || need === 0) {
      // 테이블에 값이 없는 구간이 있으면 계산 불가 처리
      return null;
    }

    if (lv === fromLevel) {
      // 현재 레벨은 이미 진행한 % 만큼 제외
      total += need * (1 - fromExpPercent / 100);
    } else {
      total += need;
    }
  }

  return Math.round(total);
}

// ================================================================
// 주간 콘텐츠 목록 (02단계 폼에 자동으로 입력칸을 생성하는 데 사용)
// ⚠️ 실제 콘텐츠명/기본값은 예시이며, 현재 게임 버전에 맞게 수정하세요.
// ================================================================

const WEEKLY_CONTENT_LIST = [
  { id: "moster_park", label: "몬스터파크", defaultValue: 0 },
  { id: "monster_park_ex", label: "익스트림 몬스터파커", defaultValue: 0 },
  { id: "epic_dungeon", label: "에픽던전", defaultValue: 0 },
  { id: "event", label: "이벤트 경험치", defaultValue: 0 },
];
