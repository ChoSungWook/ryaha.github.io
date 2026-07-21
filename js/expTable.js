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
// 컨텐츠별 경험치 목록
// ⚠️ exp 수치는 전부 placeholder(0)입니다. 실제 게임 데이터로 교체해서 사용하세요.
//
// 모든 컨텐츠 공통 필드
//   id           : 고유 식별자 (input id, state 키로 사용)
//   label        : 화면에 표시될 이름
//   type         : 참여 UI 형태를 결정 ("checkbox" | "daily" | "tier" | "oneTimeCount")
//   expType      : 1회 참여당 기본 경험치 산정 방식 ("fixed" | "byLevel")
//   fixedExp     : expType "fixed"일 때 사용할 고정 경험치
//   levelBrackets: expType "byLevel"일 때 사용할 레벨 구간별 경험치
//                  (minLevel 오름차순 정렬, 캐릭터 레벨이 속한 구간 중
//                   가장 높은 minLevel의 exp가 적용됨)
//
// type별로 추가되는 필드는 각 예시 항목의 주석 참고
// ================================================================
//
//  { id: "moster_park", label: "몬스터파크", defaultValue: 0 },
//  { id: "monster_park_ex", label: "익스트림 몬스터파커", defaultValue: 0 },
//  { id: "epic_dungeon", label: "에픽던전", defaultValue: 0 },
//  { id: "event", label: "이벤트 경험치", defaultValue: 0 },
//
//
//
const CONTENT_LIST = [
  // ================================================================
  // 타입 A: "daily" — 요일별로 참여 횟수를 따로 입력 (하루 최대 dailyMax회)
  //         특정 요일에 배율을 곱하고 싶으면 dayMultipliers에 적으면 됨
  //         (0=일, 1=월 ... 6=토 / JS Date.getDay() 기준)
  // ================================================================
  {
    id: "moster_park",
    label: "몬스터파크",
    type: "daily",
    dailyMax: 7, // 하루 최대 참여 횟수 → 자동으로 주 최대 dailyMax*7회
    dayMultipliers: { 0: 1.5 }, // 일요일(0)만 1.5배, 나머지 요일은 명시 안 하면 1배
    expType: "byLevel",
    fixedExp: 0,
    levelBrackets: [
      { minLevel: 280, exp: 107204032000 },
      { minLevel: 281, exp: 107204032000 },
      { minLevel: 282, exp: 107204032000 },
      { minLevel: 283, exp: 107204032000 },
      { minLevel: 284, exp: 107204032000 },
      { minLevel: 285, exp: 107204032000 },
      { minLevel: 286, exp: 107204032000 },
      { minLevel: 287, exp: 107204032000 },
      { minLevel: 288, exp: 107204032000 },
      { minLevel: 289, exp: 107204032000 },
      // TODO: 실제 레벨 구간/경험치로 교체
    ],
  },

  // ================================================================
  // 타입 B: "checkbox" — 주 1회, 참여 여부만 체크
  // ================================================================
  {
    id: "monster_park_ex",
    label: "익스트림 몬스터파커",
    type: "checkbox",
    expType: "fixed",
    fixedExp: 0, // TODO
    levelBrackets: [
      { minLevel: 1, exp: 0 },
      { minLevel: 200, exp: 0 },
      // TODO: 실제 레벨 구간/경험치로 교체
    ],
  },

  // ================================================================
  // 타입 C: "tier" — 주 1회, 보상 단계를 선택 (단계별로 배율이 다름)
  //         tiers 배열의 value가 라디오 버튼 값, multiplier가 해당 단계 배율
  //         예: 0단계=100%, 1단계=500%, 2단계=900%
  // ================================================================
  {
    id: "epic_dungeon",
    label: "에픽던전",
    type: "tier",
    expType: "fixed",
    fixedExp: 0, // TODO: 100% 기준값 (아래 tier의 multiplier가 여기에 곱해짐)
    tiers: [
      { value: 0, label: "0단계 (100%)", multiplier: 1.0 },
      { value: 1, label: "1단계 (500%)", multiplier: 5.0 },
      { value: 2, label: "2단계 (900%)", multiplier: 9.0 },
    ],
    levelBrackets: [
      { minLevel: 1, exp: 0 },
      { minLevel: 200, exp: 0 },
      // TODO: 실제 레벨 구간/경험치로 교체
    ],
  },

  // ================================================================
  // 타입 D: "oneTimeCount" — 자유 횟수(0~999), 1회성 경험치
  //         주간 반복 경험치(weeklyExpTotal)에는 포함되지 않고,
  //         "목표까지 필요한 총 경험치"에서 한 번만 차감되는 값으로 취급됨
  // ================================================================
  {
    id: "contentD",
    label: "컨텐츠 D (자유 횟수, 1회성 획득)",
    type: "oneTimeCount",
    maxCount: 999,
    expType: "fixed",
    fixedExp: 0, // TODO
    levelBrackets: [
      { minLevel: 1, exp: 0 },
      { minLevel: 200, exp: 0 },
      // TODO: 실제 레벨 구간/경험치로 교체
    ],
  },
];

/**
 * 주어진 콘텐츠의 특정 레벨 기준 "1회 참여당 기본 경험치"를 반환합니다.
 * (tier 배율이나 요일 배율은 여기 포함되지 않음 — 호출부에서 곱해서 사용)
 * @param {object} content - CONTENT_LIST의 항목
 * @param {number} level - 캐릭터 레벨
 * @returns {number}
 */
function getContentBaseExp(content, level) {
  if (content.expType === "fixed") {
    return content.fixedExp ?? 0;
  }

  // expType === "byLevel": levelBrackets 중 level 이하인 가장 높은 minLevel 구간 선택
  const brackets = content.levelBrackets ?? [];
  let matched = 0;
  for (const bracket of brackets) {
    if (level >= bracket.minLevel) {
      matched = bracket.exp;
    } else {
      break;
    }
  }
  return matched;
}

const WEEKDAY_LABELS = ["일", "월", "화", "수", "목", "금", "토"]; // Date.getDay() 순서
