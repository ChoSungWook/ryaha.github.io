// ================================================================
// 전역 상태: 02단계 계산에 03단계(사냥) 결과를 자동으로 합산하기 위한 저장소
// ================================================================
const state = {
  huntingWeeklyExp: 0,
};

// ---------------- STEP 1: 캐릭터 조회 ----------------

const charSearchForm = document.getElementById("charSearchForm");
const charSearchStatus = document.getElementById("charSearchStatus");
const charResult = document.getElementById("charResult");

charSearchForm.addEventListener("submit", async (e) => {
  e.preventDefault();

  const name = document.getElementById("charNameInput").value.trim();
  if (!name) return;

  charSearchStatus.hidden = false;
  charSearchStatus.textContent = "조회 중...";
  charResult.hidden = true;

  try {
    const info = await fetchCharacterByName(name);
    renderCharacterCard(info);
    charSearchStatus.hidden = true;
  } catch (err) {
    charSearchStatus.textContent = `조회 실패: ${err.message}`;
  }
});

// API Key/CORS 설정 전에도 UI를 바로 확인할 수 있도록 제공하는 샘플 데이터
const SAMPLE_CHARACTER_DATA = {
  character_name: "모캣윈브",
  world_name: "챌린저스",
  character_gender: "남",
  character_class: "윈드브레이커",
  character_class_level: "6",
  character_level: 282,
  character_exp: 30456839509636,
  character_exp_rate: "74.808",
  character_guild_name: "아로나",
  character_image:
    "https://open.api.nexon.com/static/maplestory/character/look/FDLELFNLHLELMGOMOCPHFIECOPLFFBNIAPIIECDPJCDDALCEDAFNGPADNFONCJGEJHPIANNFADHIFMMDDDJAFJFOFJFJBAIDODKKPBBAEICBMKJKNEEKMGOOLLAKDPBGDFPOBDLBANGKCDFIOHGFOEBLOILHFHIMIDFEILCJHINDPMKGPMMKBDKFGAKEIJKGEECIPKGHHFHOPFBIGOFMBGLFAHEODJNCNFIHLLIEPJMKOJKPKAMMENFLHHBLBBPNHECODEIAGLFOCEGLNPADKKIDKJCILPLADGOCKDIBOABIMHACCPHBKABDHKBKMDGGNDENNLFIGIFMMEOOBDMENBDBAPPCLMMMGOIFGJKLBEPPCJFMAAMLBFEDJFIOHDIHGJPDBCDCOIKFMFMKAEGJELAEHLFGHGGIPJIAHCDDENGOIHDBDLDGIHHJEJINKGGGICIEDAFEDNMDIFAKABDAHPGNKBDBOGOHPGPNMBIPBONLDAKKDMMEEGLIECPPNBGFJGJCFBMLJLMMNOJFHHDLOPBHJPPIIKGFCLIIHGNDDAODMABGGBJIBNHCCALNJFAIBNONPNFDDDJFLDJIAGIDOAJMHEKCMLMHLLLOOIPCBKFJAPCMLGBCPICLMNFPENJPBIKGOHDPKHOJAMMIPNAKFMOHNMCKBNBCIKFNHMOBIMEMDLAINMDJGDIPENDEPFMBNDDIDDFHCDJCAFHAPIOLFGBGCENEFNFHHCHEMFIAICAKMPOOKIDADEKNMEBOOBIKNGEHFGOBLLGOBCKICBPCDFEGNCKLHHCLKBHPGLCKFJPGBNFDPABBKHAMEHMAOJGEEEGCKKLALCCELNIIEGIPPCCDPJCDNJPDNJNHKBKLIMENFDHEHLFGGGKGNEIBNOEDJCDABBLFIBMJJJJEJOGFAPPOJNHNICHABONFLIKBONKFHALNMDDEJKJLLHLHEMFJGJHDMMGKNGCMEECCPFGKFGGOKHADMGBMIEIIABNHGEKCLCNDLJHCMHNPLCABIMGK?wmotion=W00",
  character_date_create: "2026-06-18T00:00+09:00",
  access_flag: "true",
  liberation_quest_clear: "0",
};

document.getElementById("previewSampleBtn").addEventListener("click", () => {
  renderCharacterCard(SAMPLE_CHARACTER_DATA);
  charSearchStatus.hidden = true;
});

function renderCharacterCard(info) {
  // character/basic 엔드포인트 실제 응답 필드 기준 매핑
  document.getElementById("charImage").src = info.character_image ?? "";
  document.getElementById("charImage").alt = info.character_name ?? "캐릭터 이미지";

  document.getElementById("charName").textContent = info.character_name ?? "-";
  document.getElementById("charJob").textContent =
    info.character_class && info.character_class_level
      ? `${info.character_class} · ${info.character_class_level}차`
      : (info.character_class ?? "-");
  document.getElementById("charLevel").textContent = info.character_level ?? "-";

  const expPercent = Number(info.character_exp_rate ?? 0);
  document.getElementById("charExpFill").style.width = `${expPercent}%`;
  document.getElementById("charExpPercent").textContent = expPercent.toFixed(2);
  document.getElementById("charExpValue").textContent = formatExp(Number(info.character_exp ?? 0));

  document.getElementById("charWorld").textContent = info.world_name ?? "-";
  document.getElementById("charGuild").textContent = info.character_guild_name ?? "-";
  document.getElementById("charGender").textContent = info.character_gender ?? "-";
  document.getElementById("charClassLevel").textContent = info.character_class_level
    ? `${info.character_class_level}차`
    : "-";
  document.getElementById("charDateCreate").textContent = formatDate(info.character_date_create);
  // ⚠️ liberation_quest_clear의 정확한 값 체계(0/1 vs 카운트)는 문서로 재확인 권장
  document.getElementById("charLiberation").textContent =
    info.liberation_quest_clear === "0" ? "미완료" : "완료";

  charResult.hidden = false;

  // 02단계 입력값에 현재 레벨/경험치 자동 반영
  document.getElementById("curLevelInput").value = info.character_level ?? "";
  document.getElementById("curExpPercentInput").value = expPercent;
}

function formatDate(isoString) {
  if (!isoString) return "-";
  const d = new Date(isoString);
  if (isNaN(d.getTime())) return "-";
  return d.toLocaleDateString("ko-KR", { year: "numeric", month: "long", day: "numeric" });
}

// ---------------- STEP 2: 주간 경험치 → 목표 기간 ----------------

const weeklySourceList = document.getElementById("weeklySourceList");

// WEEKLY_CONTENT_LIST(expTable.js) 기반으로 입력칸 자동 생성
WEEKLY_CONTENT_LIST.forEach((source) => {
  const label = document.createElement("label");
  label.innerHTML = `
    ${source.label}
    <input type="number" id="weekly_${source.id}" min="0" value="${source.defaultValue}">
  `;
  weeklySourceList.appendChild(label);
});

const weeklyCalcForm = document.getElementById("weeklyCalcForm");
const weeklyResult = document.getElementById("weeklyResult");

weeklyCalcForm.addEventListener("submit", (e) => {
  e.preventDefault();
  runWeeklyCalc();
});

function runWeeklyCalc() {
  const curLevel = Number(document.getElementById("curLevelInput").value);
  const curExpPercent = Number(document.getElementById("curExpPercentInput").value);
  const targetLevel = Number(document.getElementById("targetLevelInput").value);

  const contentTotal = WEEKLY_CONTENT_LIST.reduce((sum, source) => {
    const val = Number(document.getElementById(`weekly_${source.id}`).value) || 0;
    return sum + val;
  }, 0);

  const weeklyExpTotal = contentTotal + state.huntingWeeklyExp;

  const { totalExpNeeded, weeksNeeded } = calcWeeksToTarget(
    curLevel,
    curExpPercent,
    targetLevel,
    weeklyExpTotal
  );

  weeklyResult.hidden = false;

  if (totalExpNeeded === null) {
    document.getElementById("weeklyResultHeadline").textContent =
      "레벨 구간 경험치 데이터가 아직 입력되지 않았어요.";
    document.getElementById("weeklyResultSub").textContent =
      "js/expTable.js의 LEVEL_EXP_TABLE에 해당 레벨 구간 값을 채워주세요.";
    return;
  }

  document.getElementById("weeklyResultHeadline").textContent =
    weeksNeeded === Infinity
      ? "주간 획득 경험치가 0이라 도달 기간을 계산할 수 없어요."
      : `약 ${weeksNeeded.toFixed(1)}주 후 목표 레벨에 도달할 것으로 예상돼요.`;

  document.getElementById("weeklyResultSub").textContent =
    `필요 경험치 ${formatExp(totalExpNeeded)} ÷ 주간 획득 ${formatExp(weeklyExpTotal)} ` +
    `(사냥 경험치 ${formatExp(state.huntingWeeklyExp)} 포함)`;
}

// ---------------- STEP 3: 사냥 경험치 계산 ----------------

const huntingCalcForm = document.getElementById("huntingCalcForm");
const huntingResult = document.getElementById("huntingResult");

huntingCalcForm.addEventListener("submit", (e) => {
  e.preventDefault();

  const mobExp = Number(document.getElementById("mobExpInput").value) || 0;
  const killsPerHour = Number(document.getElementById("killPerHourInput").value) || 0;
  const hoursPerDay = Number(document.getElementById("huntHoursPerDayInput").value) || 0;
  const multiplier = Number(document.getElementById("expMultiplierInput").value) || 1;

  const { expPerHour, expPerDay, expPerWeek } = calcHuntingExp(
    mobExp,
    killsPerHour,
    hoursPerDay,
    multiplier
  );

  state.huntingWeeklyExp = expPerWeek;

  huntingResult.hidden = false;
  document.getElementById("huntingResultHeadline").textContent =
    `시간당 ${formatExp(expPerHour)} EXP · 하루 ${formatExp(expPerDay)} EXP`;
  document.getElementById("huntingResultSub").textContent =
    `주간 약 ${formatExp(expPerWeek)} EXP가 02단계 계산에 자동으로 합산됩니다.`;

  // 이미 02단계 계산을 한 번 돌린 상태라면 사냥 경험치를 반영해 자동 재계산
  if (!weeklyResult.hidden) {
    runWeeklyCalc();
  }
}
);
