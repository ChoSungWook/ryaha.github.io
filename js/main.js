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

// ---------------- STEP 2: 컨텐츠별 경험치 → 목표 기간 ----------------

const weeklySourceList = document.getElementById("weeklySourceList");
const curLevelInput = document.getElementById("curLevelInput");

// CONTENT_LIST(expTable.js) 기반으로 컨텐츠별 입력 UI 자동 생성
CONTENT_LIST.forEach((content) => {
  const row = document.createElement("div");
  row.className = `content-row content-row--${content.type}`;
  row.dataset.id = content.id;

  row.innerHTML = `
    <div class="content-row-head">
      <span class="content-label">${content.label}</span>
      <span class="content-exp-preview" id="preview_${content.id}">0 EXP</span>
    </div>
    <div class="content-row-input">${buildContentInputHtml(content)}</div>
  `;

  weeklySourceList.appendChild(row);

  // 타입별로 변경 감지할 입력 요소가 여러 개일 수 있어 row 전체에 위임
  row.addEventListener("change", updateContentPreviews);
});

/**
 * 콘텐츠 타입에 맞는 입력 UI의 HTML을 생성합니다.
 * @param {object} content
 * @returns {string}
 */
function buildContentInputHtml(content) {
  switch (content.type) {
    case "checkbox":
      return `<input type="checkbox" id="content_${content.id}" class="content-checkbox">`;

    case "count":
      // (구버전 호환용 - 단순 0~maxCount 횟수 입력)
      return `<input type="number" id="content_${content.id}" class="content-count"
                 min="0" max="${content.maxCount ?? 7}" value="0">`;

    case "oneTimeCount":
      return `<input type="number" id="content_${content.id}" class="content-count"
                 min="0" max="${content.maxCount ?? 999}" value="0">`;

    case "tier":
      return content.tiers
        .map(
          (tier) => `
        <label class="tier-option">
          <input type="radio" name="content_${content.id}" value="${tier.value}"
                 class="content-tier" ${tier.value === 0 ? "checked" : ""}>
          ${tier.label}
        </label>`
        )
        .join("");

    case "daily":
      // 요일별 입력칸 7개 (일~토), dailyMax까지
      return WEEKDAY_LABELS.map(
        (dayLabel, dayIndex) => `
        <label class="day-input">
          <span>${dayLabel}</span>
          <input type="number" id="content_${content.id}_day${dayIndex}"
                 class="content-day-count" min="0" max="${content.dailyMax ?? 7}" value="0">
        </label>`
      ).join("");

    default:
      return "";
  }
}

// 레벨이 바뀌면(직접 수정 or 캐릭터 조회) 콘텐츠별 예상 경험치 미리보기 갱신
curLevelInput.addEventListener("input", updateContentPreviews);

function updateContentPreviews() {
  const level = Number(curLevelInput.value) || 0;

  CONTENT_LIST.forEach((content) => {
    const baseExp = getContentBaseExp(content, level);
    let previewText;

    if (content.type === "tier") {
      // 단계별 배율을 함께 보여줌 (예: 100% / 500% / 900%)
      previewText = content.tiers
        .map((t) => `${Math.round(t.multiplier * 100)}%: ${formatExp(baseExp * t.multiplier)}`)
        .join(" · ");
    } else if (content.type === "daily") {
      const sundayExp = baseExp * (content.dayMultipliers?.[0] ?? 1);
      previewText = `평일 ${formatExp(baseExp)} · 일요일 ${formatExp(sundayExp)} (1회당)`;
    } else {
      previewText = `${formatExp(baseExp)} EXP`;
    }

    document.getElementById(`preview_${content.id}`).textContent = previewText;
  });
}

updateContentPreviews(); // 초기 렌더링(레벨 입력 기본값 기준)

/**
 * 콘텐츠 하나의 현재 입력 상태 기준 총 획득 경험치를 계산합니다.
 * @param {object} content
 * @param {number} level
 * @returns {number}
 */
function getContentExpValue(content, level) {
  const baseExp = getContentBaseExp(content, level);

  switch (content.type) {
    case "checkbox": {
      const checked = document.getElementById(`content_${content.id}`).checked;
      return checked ? baseExp : 0;
    }

    case "count": {
      const count = Math.min(
        Number(document.getElementById(`content_${content.id}`).value) || 0,
        content.maxCount ?? 7
      );
      return baseExp * count;
    }

    case "oneTimeCount": {
      const count = Math.min(
        Number(document.getElementById(`content_${content.id}`).value) || 0,
        content.maxCount ?? 999
      );
      return baseExp * count;
    }

    case "tier": {
      const selected = document.querySelector(`input[name="content_${content.id}"]:checked`);
      const tierValue = selected ? Number(selected.value) : 0;
      const tier = content.tiers.find((t) => t.value === tierValue);
      return baseExp * (tier?.multiplier ?? 0);
    }

    case "daily": {
      let total = 0;
      for (let dayIndex = 0; dayIndex < 7; dayIndex++) {
        const count = Math.min(
          Number(document.getElementById(`content_${content.id}_day${dayIndex}`).value) || 0,
          content.dailyMax ?? 7
        );
        const multiplier = content.dayMultipliers?.[dayIndex] ?? 1;
        total += baseExp * multiplier * count;
      }
      return total;
    }

    default:
      return 0;
  }
}

/**
 * 현재 입력값 기준, 반복(주간) 경험치 합계와 1회성 경험치 합계를 각각 계산합니다.
 * @param {number} level
 * @returns {{ recurringTotal: number, oneTimeTotal: number }}
 */
function getContentTotals(level) {
  let recurringTotal = 0;
  let oneTimeTotal = 0;

  CONTENT_LIST.forEach((content) => {
    const value = getContentExpValue(content, level);
    if (content.type === "oneTimeCount") {
      oneTimeTotal += value;
    } else {
      recurringTotal += value;
    }
  });

  return { recurringTotal, oneTimeTotal };
}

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

  const { recurringTotal, oneTimeTotal } = getContentTotals(curLevel);
  const weeklyExpTotal = recurringTotal + state.huntingWeeklyExp;

  const { totalExpNeeded, weeksNeeded } = calcWeeksToTarget(
    curLevel,
    curExpPercent,
    targetLevel,
    weeklyExpTotal,
    oneTimeTotal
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
    `필요 경험치 ${formatExp(totalExpNeeded)}` +
    (oneTimeTotal > 0 ? ` (1회성 ${formatExp(oneTimeTotal)} 차감 반영) ` : " ") +
    `÷ 주간 획득 ${formatExp(weeklyExpTotal)} (사냥 경험치 ${formatExp(state.huntingWeeklyExp)} 포함)`;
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
