// ================================================================
// 02단계: 주간 경험치 기반 목표 레벨 도달 기간 계산
// ================================================================

/**
 * @param {number} curLevel
 * @param {number} curExpPercent
 * @param {number} targetLevel
 * @param {number} weeklyExpTotal - 주간 획득 경험치 합계
 * @returns {{totalExpNeeded: number|null, weeksNeeded: number|null}}
 */
function calcWeeksToTarget(curLevel, curExpPercent, targetLevel, weeklyExpTotal) {
  const totalExpNeeded = getTotalExpNeeded(curLevel, curExpPercent, targetLevel);

  if (totalExpNeeded === null) {
    return { totalExpNeeded: null, weeksNeeded: null };
  }

  if (weeklyExpTotal <= 0) {
    return { totalExpNeeded, weeksNeeded: Infinity };
  }

  const weeksNeeded = totalExpNeeded / weeklyExpTotal;
  return { totalExpNeeded, weeksNeeded };
}

// ================================================================
// 03단계: 사냥 경험치 계산
// ================================================================

/**
 * @param {number} mobExp - 몬스터 1마리 경험치
 * @param {number} killsPerHour - 시간당 처치 수
 * @param {number} hoursPerDay - 하루 사냥 시간
 * @param {number} multiplier - 경험치 배율
 * @returns {{expPerHour: number, expPerDay: number, expPerWeek: number}}
 */
function calcHuntingExp(mobExp, killsPerHour, hoursPerDay, multiplier) {
  const expPerHour = mobExp * killsPerHour * multiplier;
  const expPerDay = expPerHour * hoursPerDay;
  const expPerWeek = expPerDay * 7;

  return { expPerHour, expPerDay, expPerWeek };
}

/**
 * 숫자를 읽기 좋은 형태로 변환 (예: 12345678 -> "12,345,678")
 */
function formatExp(n) {
  if (!isFinite(n)) return "∞";
  return Math.round(n).toLocaleString("ko-KR");
}
