
/* ══ 육안검사일지 전용 앱(insp.html) v001 — 「육안검사일지」 화면만 보이게 (2026-12-23 Aside, 이혜영 상무님 「육안검사 일지는 김명우 과장이 담당이라 꼭 자동 연동되어야 해」) ══
   insp.html이 index.html을 그대로 불러와 실행하므로 로그인·공유 저장소·이카운트 입고 자동 입력은 통합 재고관리와 100% 같다.
   index.html 안에서는 window.INSP_APP이 없어서 아래 블록이 아무 일도 하지 않는다. */
(function () {
  if (!window.INSP_APP) return;
  const IA_VER = '001', IA_BUILT = '2026-12-23 15:40';
  try { document.title = '빵을그리다 육안검사일지'; } catch (e) {}
  /* 이 앱에서는 다른 화면이 뜨지 않게: 현장 입력 자동 열기, 발주 알림, 주문 알림 소리 끔 */
  try { fieldOpen = function () {}; } catch (e) {}
  try { poAlertOpen = function () {}; } catch (e) {}
  try { saleSound = async function () {}; } catch (e) {}
  const st = document.createElement('style');
  st.textContent = 'button[data-menu]:not([data-menu="insp"]){display:none!important}#topMenu .sysbtn,#sideNav .menusw,#sideNav .modebox,#sideNav .homebtn{display:none!important}#fld{display:none!important}'
    + '#iaBadge{margin:6px 4px 10px;padding:10px 10px;border-radius:12px;background:#1E3A5F;color:#fff;font:700 15px/1.45 "Noto Sans KR","Malgun Gothic",sans-serif;text-align:center;word-break:keep-all}'
    + '#iaBadge.fx{position:fixed;top:6px;right:10px;z-index:2147483001;margin:0;padding:6px 12px;box-shadow:0 2px 8px rgba(0,0,0,.18)}'
    + '#iaBadge small{display:block;font-weight:500;font-size:13px;opacity:.92;white-space:nowrap}#iaBadge button{margin-top:6px;width:100%;min-height:40px;border-radius:8px;border:1px solid rgba(255,255,255,.55);background:transparent;color:#fff;font:700 15px "Noto Sans KR",sans-serif;cursor:pointer}';
  document.head.appendChild(st);
  function badge() {
    const ex = document.getElementById('iaBadge'); if (ex && ex.isConnected && (ex.className === 'fx' || ex.parentNode && ex.parentNode.id === 'sideNav')) return; if (ex) ex.remove();
    let base = ''; try { base = '통합 v' + APP_VER; } catch (e) {}
    const d = document.createElement('div'); d.id = 'iaBadge';
    d.innerHTML = '🔍 육안검사 전용<br>v' + IA_VER + '<small>' + IA_BUILT + '</small><small>' + base + '</small><small>공유 자동 연동</small><button type="button" title="최신 내용 다시 받기">🔄 새로 받기</button>';
    d.querySelector('button').addEventListener('click', e => { e.stopPropagation(); location.reload(); });
    const sn = document.getElementById('sideNav');
    if (sn && sn.offsetWidth > 0) { const t = sn.querySelector('.navtog'); sn.insertBefore(d, t ? t.nextSibling : sn.firstChild); }
    else { d.className = 'fx'; document.body.appendChild(d); }
  }
  const keep = () => {
    try {
      if (document.title.indexOf('육안검사') < 0) document.title = '빵을그리다 육안검사일지';
      if (document.body) badge();
      if (typeof S === 'object' && S && S.ui && S.ui.menu !== 'insp' && typeof homeGo === 'function') homeGo('insp');
    } catch (e) {}
  };
  setTimeout(keep, 500); setInterval(keep, 1000);
})();
