// ================================================================
// ⚠️ 주의: 이 파일은 클라이언트(브라우저)에 그대로 노출됩니다.
// 개인 프로젝트/포트폴리오용으로 임시 채택한 방식이며,
// NEXON Open API Key는 조회 전용(read-only) 권한만 가지므로
// 유출되어도 계정 조작/결제 등의 위험은 없습니다.
// 다만 남이 호출 한도를 소진시킬 수 있으니, 트래픽이 늘어나면
// 서버리스 프록시(Cloudflare Workers 등) 방식으로 전환을 권장합니다.
// 발급: https://openapi.nexon.com 마이페이지 > 애플리케이션 등록
// ================================================================

const CONFIG = {
  NEXON_API_KEY: "test_3b8c67236ef15e91274f75c5cee65ad90969132893717d11dac273dd2a1cc800efe8d04e6d233bd35cf2fabdeb93fb0d",
  NEXON_API_BASE: "https://open.api.nexon.com/maplestory/v1",
};
