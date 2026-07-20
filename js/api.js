// ================================================================
// NEXON Open API 호출
// ⚠️ 브라우저에서 직접 호출 시 CORS로 막힐 수 있습니다.
//    막힐 경우 개발자 콘솔에 CORS 관련 에러가 뜨는지 먼저 확인하고,
//    막혀 있다면 Cloudflare Workers 등 프록시를 거치는 구조로
//    api.js의 요청 URL만 프록시 주소로 바꿔주면 됩니다.
//    (프론트 코드의 나머지 부분은 그대로 재사용 가능하도록 설계)
// ================================================================

/**
 * 캐릭터 닉네임으로 고유 식별자(ocid)를 조회합니다.
 * @param {string} characterName
 * @returns {Promise<string>} ocid
 */
async function fetchOcid(characterName) {
  const url = `${CONFIG.NEXON_API_BASE}/id?character_name=${encodeURIComponent(characterName)}`;

  const res = await fetch(url, {
    headers: { "x-nxopen-api-key": CONFIG.NEXON_API_KEY },
  });

  if (!res.ok) {
    throw new Error(`캐릭터를 찾을 수 없습니다 (status ${res.status})`);
  }

  const data = await res.json();
  return data.ocid;
}

/**
 * ocid로 캐릭터 기본 정보(레벨, 경험치, 직업 등)를 조회합니다.
 * @param {string} ocid
 * @returns {Promise<object>}
 */
async function fetchCharacterBasic(ocid) {
  const url = `${CONFIG.NEXON_API_BASE}/character/basic?ocid=${encodeURIComponent(ocid)}`;

  const res = await fetch(url, {
    headers: { "x-nxopen-api-key": CONFIG.NEXON_API_KEY },
  });

  if (!res.ok) {
    throw new Error(`캐릭터 정보를 불러오지 못했습니다 (status ${res.status})`);
  }

  return res.json();
}

/**
 * 닉네임 하나로 조회 전체 과정을 처리하는 헬퍼
 * @param {string} characterName
 */
async function fetchCharacterByName(characterName) {
  const ocid = await fetchOcid(characterName);
  const basic = await fetchCharacterBasic(ocid);
  return basic;
}
