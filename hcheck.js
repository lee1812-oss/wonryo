/* HACCP 현장점검은 2026-11-30 21:12 v010부터 별도 앱(haccp/)으로 옮겼습니다. 앱 소스: haccp/hcheck.js
   이 파일은 예전 check.html이 기기에 남아(캐시) 통합재고관리를 불러온 경우에도 새 앱으로 넘겨 주는 역할만 합니다. */
(function () {
  if (!window.HCHECK_APP) return;
  try { location.replace(location.pathname.replace(/[^/]*$/, '') + 'haccp/' + location.search + location.hash); } catch (e) {}
})();
