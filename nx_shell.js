
/* ══════════════════════════════════════════════════════════════════════════
   빵을그리다 통합 재고관리 · 새 화면 틀 (nx) — 2026-12-31 조조, 이혜영 상무님 「전체 구조와 흐름이 자연스럽게 이어지게 새로 만들어줘」
   - new.html이 index.html을 그대로 불러와 이 파일을 붙여 실행한다. 자료·로그인·공유·저장 방식은 예전 화면과 100% 같다.
   - 여기서는 ① 메뉴(39개 → 일의 흐름 10묶음) ② 공통 머리글 ③ 모아 보는 새 화면 11개만 만든다. 저장하는 일은 모두 원래 화면이 한다.
   - 새 화면은 읽기 전용이다. 재고 숫자를 고치거나 전표를 만들지 않는다.
   ══════════════════════════════════════════════════════════════════════════ */
(function () {
  if (!window.WR_NEW || window.__nx) return;
  const NX_VER = '403', NX_BUILT = '2026-12-31 08:38';
  const NX = window.__nx = { ver: NX_VER, r: 'today', own: true, base: '', d: null, f: {}, busy: false };
  const $q = (s, r) => (r || document).querySelector(s), $a = (s, r) => [...(r || document).querySelectorAll(s)];
  const E = s => String(s == null ? '' : s).replace(/[&<>"']/g, c => ({ '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;', "'": '&#39;' }[c]));
  const TD = () => { const d = new Date(Date.now() + 9 * 3600e3); return d.toISOString().slice(0, 10); };
  const WD = '일월화수목금토', P = d => new Date(d + 'T00:00:00');
  const add = (d, n) => { const t = P(d); t.setDate(t.getDate() + n); return t.getFullYear() + '-' + String(t.getMonth() + 1).padStart(2, '0') + '-' + String(t.getDate()).padStart(2, '0'); };
  const gap = (a, b) => Math.round((P(a) - P(b)) / 864e5);
  const md = d => d ? (+d.slice(5, 7)) + '/' + (+d.slice(8, 10)) : '';
  const mdw = d => d ? md(d) + '(' + WD[P(d).getDay()] + ')' : '';
  const N = v => v == null || isNaN(v) ? '—' : (Math.round(v * 10) / 10).toLocaleString('ko-KR');
  const N0 = v => v == null || isNaN(v) ? '—' : Math.round(v).toLocaleString('ko-KR');
  const KG = v => { if (v == null || isNaN(v)) return '—'; const a = Math.abs(v); return a >= 1000 ? (Math.round(v / 100) / 10).toLocaleString('ko-KR') + 'kg' : Math.round(v).toLocaleString('ko-KR') + 'g'; };
  const nmc = n => String(n || '').replace(/_gg\d+/, '').replace(/\s*\[.*?\]\s*/g, ' ').trim();
  const LS = (k, v) => { try { if (v === undefined) return JSON.parse(localStorage.getItem(k) || 'null'); localStorage.setItem(k, JSON.stringify(v)); } catch (e) { return null; } };
  const tag = (c, t) => `<span class="nx-tag ${c}">${E(t)}</span>`;
  const sv = p => `<svg viewBox="0 0 24 24" aria-hidden="true">${p}</svg>`;
  const I = {
    today: sv('<path d="M3 11l9-7 9 7"/><path d="M5 10v10h14V10"/><path d="M9 15l2 2 4-4"/>'), check: sv('<path d="M12 3l8 3v6c0 5-3.5 8-8 9-4.5-1-8-4-8-9V6z"/><path d="M9 12l2 2 4-4"/>'),
    report: sv('<path d="M4 20V10M10 20V4M16 20v-7M22 20H2"/>'), set: sv('<circle cx="12" cy="12" r="3"/><path d="M12 2v3M12 19v3M2 12h3M19 12h3M5 5l2 2M17 17l2 2M19 5l-2 2M7 17l-2 2"/>'),
    find: sv('<circle cx="11" cy="11" r="7"/><path d="M16.5 16.5L21 21"/>'), bell: sv('<path d="M4 10v4h3l6 4V6l-6 4z"/><path d="M17 9a4 4 0 010 6"/>'), chat: sv('<path d="M4 5h16v11H9l-5 4z"/>'), bot: sv('<rect x="4" y="8" width="16" height="11" rx="3"/><path d="M12 4v4M9 13h.01M15 13h.01"/>'),
    help: sv('<circle cx="12" cy="12" r="9"/><path d="M9.5 9.5a2.5 2.5 0 115 0c0 1.8-2.5 2-2.5 4M12 17h.01"/>'), map: sv('<rect x="3" y="3" width="7" height="7" rx="1.5"/><rect x="14" y="3" width="7" height="7" rx="1.5"/><rect x="3" y="14" width="7" height="7" rx="1.5"/><rect x="14" y="14" width="7" height="7" rx="1.5"/>'),
    old: sv('<path d="M4 12a8 8 0 108-8 8 8 0 00-6 2.7M6 3v4h4M12 8v4l3 2"/>'), box: sv('<path d="M3 8l9-5 9 5v8l-9 5-9-5z"/><path d="M3 8l9 5 9-5M12 13v8"/>'), cnt: sv('<rect x="5" y="4" width="14" height="17" rx="2"/><path d="M9 4h6v3H9zM8.5 13l2 2 4-4"/>'), menu: sv('<path d="M4 6h16M4 12h16M4 18h16"/>'),
    next: sv('<path d="M5 12h14M13 6l6 6-6 6"/>'), print: sv('<path d="M7 9V3h10v6M7 18H4v-8h16v8h-3"/><rect x="7" y="14" width="10" height="7"/>'), in: sv('<path d="M12 3v12M7 10l5 5 5-5M4 20h16"/>')
  };

  /* ── 1. 메뉴: 일의 흐름 순서 ──
     go = 원래 화면(메뉴:탭), own = 새로 만든 화면, old = 예전 자리(찾기·전체 메뉴에서 보여 줌), sub = 같은 탭 안의 보기 전환 */
  const G = [
    { k: 'today', n: '오늘', ic: I.today, t: [{ k: 'today', n: '오늘', own: 1, d: '지금 해야 할 일과 공장 흐름을 한 화면에서 봅니다.', how: ['위쪽 여섯 칸이 일의 순서입니다. 숫자가 이상한 칸을 누르면 그 일로 갑니다.', '아래 「오늘 할 일」은 급한 순서입니다. 줄을 누르면 처리하는 화면이 열립니다.', '품목이 궁금하면 맨 위 찾기에 이름을 적습니다.'], old: '통합 대시보드 › 통합 · 공장 현황(할 일)' }] },
    { k: 'buy', n: '발주', st: 1, t: [
      { k: 'order', n: '발주서 만들기', go: 'home:order2w', d: '거래처별로 제안 수량을 확인하고 발주서를 뽑습니다. 자동으로 보내지 않습니다.', how: ['거래처를 누르면 제안 수량이 미리 들어 있습니다.', '수량을 고친 뒤 발주서를 인쇄하거나 메일 글을 복사합니다.', '보낸 뒤 「보냈음 기록」을 누르면 입고 확인으로 이어집니다.'], old: '통합 대시보드 › 발주관리' },
      { k: 'safety', n: '안전재고 점검', go: 'home:safety', d: '확정 주문 3주치를 빼고도 안전재고가 남는지 봅니다. 월~금 19시에 새로 계산됩니다.', how: ['완제품 표에서 「부족」을 먼저 봅니다. 몇 박스를 더 만들어야 하는지 나옵니다.', '원부재료 표에서 부족한 원료를 확인합니다.', '「이 부족분으로 발주하기」를 누르면 발주서로 이어집니다.'], old: '통합 대시보드 › 안전재고 점검' },
      { k: 'calc', n: '생산량으로 계산', go: 'raw:rbuy', d: '만들 양을 넣으면 모자라는 원료와 주문할 양이 나옵니다.', how: ['다음 입고 전까지 만들 양을 넣습니다.', '주문할 원료를 확인합니다.', '발주는 직접 보내야 나갑니다.'], old: '원료수불부 › 원료 발주' },
      { k: 'osum', n: '발주 집계표', go: 'home:ordtable', d: '매입 예상 금액까지 보는 관리자용 표입니다. 매일 06:30에 새로 계산됩니다.', how: ['「거래처별 집계표」에서 오늘 모자란 곳을 봅니다.', '「언제 발주할까」에서 매입처별 정기일을 봅니다.', '인쇄하면 아침 보고본과 같습니다.'], old: '통합 대시보드 › 발주집계표' }] },
    { k: 'in', n: '입고', st: 2, t: [
      { k: 'inb', n: '입고 확인', own: 1, d: '구매 전표와 입고검사 일지가 짝이 맞는지 날짜별로 대조합니다.', how: ['「일지 없음」이 보이면 그날 입고검사를 쓰지 않은 것입니다.', '「검사 쓰기」를 눌러 일지를 적습니다.', '소비기한이 빠진 전표는 이카운트 구매 적요에 적어야 선입선출에 반영됩니다.'], old: '새 화면 (육안검사 › 이카운트 연동을 한눈에)' },
      { k: 'buyin', n: '구매 입력', go: 'raw:rmart', d: '영수증·거래명세표 사진이나 파일을 이카운트 구매로 넣습니다.', how: ['사진을 찍거나 파일을 넣습니다.', '채워진 품목과 수량을 확인합니다.', '확인을 누르면 사무실 PC가 이카운트에 넣습니다. 이미 넣은 명세표는 다시 넣지 않습니다.'], old: '원료수불부 › 구매 입력' },
      { k: 'insp', n: '입고검사 쓰기', go: 'insp:entry', d: '원·부자재가 들어오면 차량온도, 포장, 소비기한을 확인해 적습니다.', how: ['품목을 고르면 거래처와 규격이 채워집니다.', '수량, 소비기한, 차량온도는 실물을 보고 적습니다.', '적은 내용은 바로 저장됩니다. 끝나면 「완료」를 누릅니다.'], old: '육안검사 › 일지 입력' },
      { k: 'insplist', n: '검사 일지 모음', go: 'insp:list', d: '날짜별 입고검사 일지를 보고 인쇄합니다.', how: ['왼쪽에서 날짜를 고릅니다.', '오른쪽에서 일지를 확인합니다.', '여러 날짜를 골라 한 번에 인쇄할 수 있습니다.'], old: '육안검사 › 일지 목록' },
      { k: 'insplink', n: '이카운트 대조', go: 'insp:eclink', d: '이카운트 재고가 늘어난 날과 검사 일지를 줄 단위로 맞춥니다.', how: ['「일지에 넣기」는 빠진 입고만 누릅니다.', '전표 수정이나 재고조정은 입고가 아닙니다.', '구매전표 엑셀을 올리면 더 정확하게 대조합니다.'], old: '육안검사 › 이카운트 연동' }] },
    { k: 'stock', n: '재고', st: 3, t: [
      { k: 'all', n: '재고 한눈에', own: 1, d: '원료, 생지, 완제품을 한 표에서 봅니다. 줄을 누르면 품목 카드가 열립니다.', how: ['위 단추로 부족, 소비기한, 마이너스만 골라 봅니다.', '「전산」은 이카운트 장부, 「실물」은 사람이 센 값입니다.', '줄을 누르면 들어오고 나간 기록과 남은 입고분이 나옵니다.'], old: '새 화면 (원료수불부 › 현황, 전산재고, 완제품 › 재고현황을 한 표로)' },
      { k: 'ledger', n: '원료수불부', go: 'raw:rledg', d: '원료마다 들어온 양, 쓴 양, 남은 양을 날짜순으로 봅니다. 결재용 인쇄도 여기서 합니다.', how: ['왼쪽에서 원료를 고릅니다. 자주 쓰는 원료가 위에 있습니다.', '「월간 집계」는 제출용입니다.', '인쇄하면 작성, 검토, 승인 칸이 함께 나옵니다.'], old: '원료수불부 › 수불대장' },
      { k: 'fin', n: '생지·완제품 실물', go: 'fin:stock', d: '생지와 완제품을 직접 세어 넣는 표입니다. 넣은 값이 안전재고 계산에 쓰입니다.', how: ['맨 위 확인일을 먼저 확인합니다.', '박스, 봉, 낱개를 셉니다.', '차이는 실물에서 전산을 뺀 값입니다.'], old: '완제품·생지 › 재고현황' },
      { k: 'dough', n: '200생지 대장', go: 'fin:ledger', d: '데니쉬200 생지가 들어오고 나간 기록입니다. 이카운트에서 자동으로 채운 줄을 확인합니다.', how: ['「급함」 줄부터 확인합니다.', '실제로 공장에서 나간 것만 포함합니다.', '확인한 줄만 잔고에 들어갑니다.'], old: '완제품·생지 › 200입출고대장' },
      { k: 'exp', n: '소비기한', own: 1, d: '원료, 생지, 완제품의 소비기한을 급한 순서로 모았습니다. 먼저 쓸 것이 위에 옵니다.', how: ['「지남」은 쓰지 말고 따로 두어 표시합니다.', '원료는 구매 적요의 소비기한으로 계산한 추정입니다. 실물 표시를 꼭 확인합니다.', '완제품 조치 계획은 「완제품 조치 적기」에서 씁니다.'], old: '원료수불부 › 소비기한 · 완제품 › 소비기한 · 옛 대시보드' }] },
    { k: 'make', n: '생산', st: 4, t: [
      { k: 'plan', n: '생산 계획', own: 1, d: '재고와 확정 주문으로 계산한 4주 생산 제안입니다. 확정은 생산 책임자가 합니다.', how: ['빨강은 만들지 않으면 모자라는 품목입니다.', '「날짜별」에서 언제 무엇을 만들지 봅니다.', '원료가 되는지는 「안전재고 점검」에서 확인합니다.'], old: '새 화면 (계산 자료는 있었지만 이 앱에서 볼 곳이 없었음)' },
      { k: 'pnew', n: '생산일지', go: 'prod:pnew', d: '생산실 태블릿·키오스크와 같은 기록입니다.', how: ['「생산실 화면 열기」를 누릅니다.', '만든 품목과 수량을 넣습니다.', '작업을 마치면 「오늘 작업 종료」를 누릅니다.'], old: '생산일지 › 생산 입력' },
      { k: 'ccp', n: 'CCP 일지', go: 'ccp:pccp', d: '가열, 냉동, 금속검출 기록을 달력으로 봅니다.', how: ['날짜를 누르면 그날 일지가 열립니다.', '연필 표시는 아직 채울 칸이 있는 일지입니다.', '한계기준을 벗어나면 개선조치를 적어야 완료됩니다.'], old: 'CCP 일지' },
      { k: 'use', n: '원료 소모 점검', go: 'raw:rprod', d: '생산 전표에 원료 소모가 제대로 붙었는지 확인합니다.', how: ['빨강은 원료 소모가 빠진 전표입니다.', '주황은 평소보다 많이 다르게 쓴 전표입니다.', '같은 방향으로 계속 다르면 배합 기준을 확인합니다.'], old: '원료수불부 › 생산 연동' },
      { k: 'plog', n: '전송 기록', go: 'prod:plog', d: '이 기기에서 이카운트로 보낸 생산 기록입니다.', how: ['실패가 있으면 다시 보냅니다.', '다른 기기에서 보낸 기록은 그 기기에서 봅니다.', '이카운트에서 전표가 생겼는지 확인합니다.'], old: '생산일지 › 전송 기록' }] },
    { k: 'out', n: '출고', st: 5, t: [
      { k: 'ship', n: '출고 예정', own: 1, d: '이카운트 판매 전표로 본 날짜별 출고입니다.', how: ['날짜를 고르면 거래처와 품목이 나옵니다.', '주력 제품은 아래 표에서 4주치를 봅니다.', '재고가 모자라면 「생산 계획」으로 갑니다.'], old: '새 화면 (공장 현황 › 출고를 넓게)' },
      { k: 'ord', n: '거래처 주문 접수', go: 'sale:pord', d: '거래처가 주문 링크로 보낸 발주를 확인하고 받습니다.', how: ['「새 발주」를 먼저 확인합니다.', '확인하면 판매 입력으로 이어집니다.', '주문 링크는 거래처마다 다릅니다.'], old: '판매 입력 › 발주 접수' },
      { k: 'sale', n: '판매 입력', go: 'sale:psale', d: '거래처와 품목을 골라 이카운트 판매 전표로 보냅니다.', how: ['날짜와 거래처를 고릅니다.', '품목과 수량을 넣습니다.', '확인을 누르면 실제 전표가 생깁니다.'], old: '판매 입력 › 판매 입력' },
      { k: 'slist', n: '판매 목록', go: 'sale:plist', d: '이 기기에서 넣은 판매를 날짜별로 봅니다.', how: ['날짜를 고릅니다.', '전표 번호가 있으면 이카운트에 들어간 것입니다.', '전체 판매는 이카운트에서 확인합니다.'], old: '판매 입력 › 판매 목록' }] },
    { k: 'count', n: '실사', st: 6, t: [
      { k: 'cyc', n: '이번에 셀 원료', own: 1, d: '많이 쓰는 원료는 자주, 적게 쓰는 원료는 가끔 셉니다. 셀 차례가 된 것만 골랐습니다.', how: ['위에서부터 셉니다. 급한 이유가 옆에 적혀 있습니다.', '「실사지 인쇄」로 종이를 뽑아 가져갈 수 있습니다.', '다 세면 「실사 입력」에 넣습니다.'], old: '새 화면 (순환 실사)' },
      { k: 'phys', n: '실사 입력', go: 'raw:phys', wk: 1, d: '원료를 직접 재어 미개봉 개수와 쓰던 무게를 넣습니다.', how: ['날짜를 확인합니다.', '용기 무게는 자동으로 빼 줍니다.', '값이 맞으면 확인을 누릅니다.'], old: '원료수불부 › 실사 입력' },
      { k: 'diff', n: '차이 확인', go: 'raw:cmp', wk: 1, d: '전산과 실물이 얼마나 다른지 보고 원인을 찾습니다.', how: ['전산 날짜와 실물 날짜를 같게 맞춥니다.', '「차이만」을 눌러 다른 것만 봅니다.', '입고 누락과 소모 누락을 먼저 의심합니다.'], old: '원료수불부 › 실사 차이' },
      { k: 'adj', n: '재고 조정', go: 'raw:adj', wk: 1, d: '확인된 차이를 이카운트 전표로 맞춥니다.', how: ['이미 조정한 날짜 뒤에 생산 전표를 고치면 두 번 빠질 수 있습니다.', '조정 이유를 남깁니다.', '조정한 뒤 원료수불부에서 들어갔는지 봅니다.'], old: '원료수불부 › 재고 조정' }] },
    { k: 'check', n: '점검·추적', ic: I.check, t: [
      { k: 'audit', n: '심사 준비', own: 1, d: '재고, 입고, 추적성 기록을 심사관의 눈으로 미리 확인합니다. 자료로 확인되는 것만 판정합니다.', how: ['「보완」부터 처리합니다.', '근거를 펼치면 어느 날짜인지 나옵니다.', '인쇄해서 현장 점검표로 쓸 수 있습니다.'], old: '새 화면' },
      { k: 'match', n: '생산·일지 대조', go: 'home:factory', d: '이카운트 생산과 K-HACCP 일지가 같은지, 빠진 기록이 있는지 봅니다.', how: ['「K-HACCP 없음」은 일지에 그 제품이 없는 것입니다.', '「수량 다름」은 어느 쪽이 맞는지 확인합니다.', '승인된 일지는 이곳에서 고칠 수 없습니다.'], old: '통합 대시보드 › 공장 현황' },
      { k: 'trace', n: '입고분 추적', go: 'raw:rtrace', d: '원료 입고분이 어느 제품에 들어갔는지 앞뒤로 찾습니다.', how: ['원료와 입고 날짜를 고릅니다.', '그 원료로 만든 제품이 나옵니다.', '먼저 들어온 것을 먼저 썼다고 본 추정입니다.'], old: '원료수불부 › 로트 추적' },
      { k: 'recall', n: '모의 회수', own: 1, d: '문제가 생긴 원료를 골라 제품과 출고처까지 찾아 보는 연습입니다.', how: ['원료와 입고분을 고르고 「시작」을 누릅니다.', '만든 제품과 출고처를 확인합니다.', '「끝내기」를 누르면 걸린 시간이 기록되고 인쇄할 수 있습니다.'], old: '새 화면' }] },
    { k: 'report', n: '분석·보고', ic: I.report, t: [
      { k: 'ana', n: '재고 분석', own: 1, d: '어떤 원료가 중요하고, 어떤 원료가 묶여 있고, 다 못 쓰고 버릴 위험이 있는지 봅니다.', how: ['A등급은 자주 세고 안전재고를 지킵니다.', '「못 쓰고 남을 양」이 있으면 발주를 줄이거나 먼저 씁니다.', '회전이 느린 원료는 보유량을 줄입니다.'], old: '새 화면' },
      { k: 'trend', n: '날짜별 추이', go: 'raw:trend', d: '원료 재고가 날짜별로 어떻게 바뀌었는지 봅니다.', how: ['전산, 증감, 실물 차이를 골라 봅니다.', '품목을 누르면 자세히 나옵니다.', '엑셀로 받을 수 있습니다.'], old: '원료수불부 › 추이' },
      { k: 'brief', n: '일일 보고', go: 'fin:brief', d: '완제품·생지 재고를 하루 한 장으로 정리합니다.', how: ['확인일이 맞는지 봅니다.', '내용을 확인합니다.', '인쇄하거나 저장합니다.'], old: '완제품·생지 › 일일 보고' }] },
    { k: 'set', n: '설정', ic: I.set, low: 1, t: [
      { k: 'mast', n: '원료 기준', go: 'raw:rmast', d: '원료마다 거래처, 규격, 빈 용기, 안전재고, 쓰는 제품을 모았습니다.', how: ['고치는 곳은 오른쪽 위 단추입니다.', '빈칸은 값을 모르는 것입니다. 짐작해서 넣지 않습니다.', '바꾸면 발주와 실사 계산에 바로 쓰입니다.'], old: '원료수불부 › 기준 정보' },
      { k: 'sraw', n: '원료 품목', go: 'sys:setraw', d: '원료 규격과 용기 무게를 고칩니다.', how: ['품목등록 엑셀을 올리면 한 번에 채워집니다.', '용기 무게는 실제로 잰 값만 넣습니다.', '쓰지 않는 원료는 「사용」을 끕니다.'], old: '통합 설정 › 원료 품목' },
      { k: 'sfin', n: '생지·완제품 품목', go: 'sys:sfin', d: '품목 이름, 이카운트 코드, 안전재고를 고칩니다.', how: ['이카운트 코드가 맞아야 전산재고가 보입니다.', '안전재고를 바꾸면 부족 판정이 바뀝니다.', '편집을 눌러 고칩니다.'], old: '통합 설정 › 완제품·생지' },
      { k: 'sinsp', n: '입고검사 기준', go: 'sys:sinsp', d: '입고검사 품목, 규격, 서명, 백업을 관리합니다.', how: ['위 작은 탭에서 항목을 고릅니다.', '검사 기준을 바꾸면 새 일지부터 적용됩니다.', '백업은 자주 받아 둡니다.'], old: '통합 설정 › 육안검사' },
      { k: 'sprod', n: '이카운트 연결', go: 'sys:pset', d: '이카운트로 보내는 통로와 기본 작업자를 정합니다.', how: ['연결 확인을 눌러 봅니다.', '테스트 모드는 실제 전표가 생기지 않습니다.', '코드 값은 이카운트와 같아야 합니다.'], old: '통합 설정 › 생산일지 연동' },
      { k: 'sacc', n: '계정·보안', go: 'sys:set', d: '비밀번호, 직원 계정, 접속 기록을 관리합니다.', how: ['직원마다 계정을 만듭니다.', '쓰지 않는 계정은 지웁니다.', '접속 기록에서 낯선 기기를 확인합니다.'], old: '통합 설정 › 공통·보안' },
      { k: 'night', n: '기능 켜고 끄기', go: 'home:night', d: '추가된 기능을 계속 쓸지 정합니다.', how: ['설명을 읽습니다.', '계속 쓸 것은 승인합니다.', '끄면 모든 기기에서 꺼집니다.'], old: '통합 대시보드 › 변경 승인' },
      { k: 'oldv', n: '예전 화면', own: 1, d: '새 화면으로 합친 예전 화면을 그대로 열 수 있습니다. 지운 것은 없습니다.', how: ['필요한 화면을 누릅니다.', '돌아올 때는 왼쪽 메뉴를 누릅니다.', '자주 쓰는 화면이 있으면 알려 주세요.'], old: '-' }] }
  ];
  const OLD = [['home:home', '통합 대시보드 (예전 첫 화면)', '오늘'], ['raw:rhome', '원료수불부 현황', '재고 한눈에 · 오늘'], ['raw:dash', '원료 옛 대시보드', '소비기한 · 재고 한눈에'], ['raw:stock', '전산재고 (엑셀 올리기 · 날짜별 전체 품목 조회)', '재고 한눈에'], ['raw:weekly', '주간재고 (두 날짜 사이 바뀐 원료)', '실사'], ['raw:fifo', '원료 소비기한 (입고분별)', '소비기한'], ['fin:dash', '완제품·생지 대시보드', '재고 한눈에'], ['fin:expiry', '완제품·생지 소비기한 (조치 계획)', '소비기한'], ['insp:dashboard', '육안검사 대시보드', '검사 일지 모음']];
  const RT = {}, BYGO = {};
  G.forEach(g => g.t.forEach(t => { t.g = g; RT[t.k] = t; if (t.go) BYGO[t.go] = t.k; }));
  OLD.forEach(([go, n, to]) => { const k = 'o_' + go.replace(':', '_'); RT[k] = { k, n, go, g: go === 'raw:fifo' || go === 'fin:expiry' ? G[3] : G[9], d: '예전 화면입니다. 지금은 「' + to + '」에 합쳤습니다.', how: ['예전과 똑같이 쓸 수 있습니다.', '새 화면은 왼쪽 메뉴에서 엽니다.', '자료는 하나라서 어느 쪽에서 봐도 같습니다.'], isOld: 1, tabOf: go === 'raw:fifo' || go === 'fin:expiry' ? 'exp' : 'oldv', wk: go === 'raw:dash' || go === 'raw:stock' || go === 'home:home' }; BYGO[go] = k; });
  const FLOW = G.filter(g => g.st);

  /* ── 2. 이동 ── */
  function curGo() { const u = S.ui, m = u.menu; const t = m === 'raw' ? u.tab : m === 'fin' ? u.finTab : m === 'insp' ? u.inspTab : m === 'sys' ? u.sysTab : m === 'home' ? (u.homeTab || 'home') : u.prodTab; return m + ':' + t; }
  function setGo(go) {
    const [m, t] = go.split(':'), u = S.ui; u.menu = m;
    if (m === 'raw') u.tab = t; else if (m === 'fin') u.finTab = t; else if (m === 'insp') u.inspTab = t; else if (m === 'sys') u.sysTab = t; else if (m === 'home') u.homeTab = t; else u.prodTab = t;
    if (m === 'ccp') u.ccpView = 'cal';
  }
  function nav(k, opt) {
    const r = RT[k]; if (!r) return; closeAll(); opt = opt || {};
    if (!opt.back) { try { history.pushState({ nx: k }, '', '#/' + k); } catch (e) {} }
    NX.r = k; if (opt.f) Object.assign(NX.f, opt.f);
    if (r.own) { NX.own = true; setGo('prod:plog'); NX.base = 'prod:plog'; }
    else { NX.own = false; setGo(r.go); NX.base = r.go; }
    if (k === 'brief') { try { finShown = null; } catch (e) {} }
    save(); renderAll(); window.scrollTo(0, 0);
    if (r.go && r.go.indexOf('fin:') === 0) { try { if (r.go !== 'fin:brief') finShown = S.ui.finTab; finNav(S.ui.finTab); } catch (e) {} }
  }
  NX.nav = nav;
  window.addEventListener('popstate', () => { const k = location.hash.replace('#/', ''); if (RT[k]) nav(k, { back: 1 }); });

  /* ── 3. 원래 그리기 함수에 끼우기 ── */
  const _rt = renderTabs;
  renderTabs = function () {
    const go0 = curGo();
    if (!(NX.own && go0 === NX.base)) { const k = BYGO[go0]; if (k && !(NX.own === false && RT[NX.r] && RT[NX.r].go === go0)) { NX.own = false; NX.r = k; NX.base = go0; try { history.replaceState({ nx: k }, '', '#/' + k); } catch (e) {} } }
    const r = _rt.apply(this, arguments);
    try { frame(); } catch (e) { console.warn('nx', e); }
    return r;
  };
  const _ra = renderAll;
  renderAll = function () { const r = _ra.apply(this, arguments); try { after(); } catch (e) { console.warn('nx', e); } return r; };

  function secs() {
    const m = $q('body>main'); if (!m || $q('#nxView')) return;
    const h = document.createElement('div'); h.id = 'nxHead'; m.insertBefore(h, m.firstChild);
    const s = document.createElement('section'); s.className = 'view'; s.dataset.view = 'nx'; s.innerHTML = '<div class="nxv" id="nxView"></div>'; m.appendChild(s);
    const add1 = (tagN, id) => { const e = document.createElement(tagN); e.id = id; document.body.appendChild(e); return e; };
    add1('header', 'nxTop'); add1('nav', 'nxSide'); add1('nav', 'nxBot'); add1('div', 'nxCard'); add1('div', 'nxOv');
    const wk = document.createElement('div'); wk.id = 'nxWeek'; wk.innerHTML = '<span>기준 날짜</span>'; NX.wk = wk;
  }
  let _lastKey = '';
  function frame() {
    secs(); document.documentElement.classList.add('nx');
    const r = RT[NX.r] || RT.today, g = r.g;
    if (NX.own) { $a('main>section.view').forEach(v => v.classList.toggle('on', v.dataset.view === 'nx')); document.body.classList.remove('fin-tab', 'home-on', 'sale-on', 'prod-on', 'sys-sub'); }
    else { const v = $q('section.view[data-view="nx"]'); if (v) v.classList.remove('on'); }
    top_(); side_(); bot_(); head_(r, g);
    const w = $q('#weekSel'); if (w && NX.wk) { if (w.parentNode !== NX.wk) NX.wk.appendChild(w); NX.wk.classList.toggle('on', !!r.wk); }
    document.title = (r.k === 'today' ? '' : r.n + ' · ') + '빵을그리다 통합 재고관리';
  }
  function after() {
    const r = RT[NX.r]; if (!r) return;
    if (r.own) view(r.k); tidy(); extra();
    if (!NX.d || Date.now() - NX.at > 5 * 60e3) load();
    const h = $q('#nxHead'); if (h) document.documentElement.style.setProperty('--nx-ph', h.offsetHeight + 'px');
  }
  /* 겹치는 예전 제목 숨기기 (새 머리글이 대신 보여 줌) */
  function tidy() {
    if (NX.own) return; const v = $q('main>section.view.on'); if (!v) return;
    $a('.rl-cat,.rl-bar,.rl-crumb', v).forEach(e => e.classList.add('nx-hide'));
    $a('h2', v).slice(0, 3).forEach(h => { const t = h.textContent.replace(/[^가-힣A-Za-z0-9]/g, ''); if (/^(발주관리|안전재고3주점검|발주집계표|생산구매구매입력|구매입력|매일원료수불부|원료수불부|생산CCP일지|생산구매생산연동|생산연동|전송기록|발주접수|판매입력$|판매목록|공장현황|관리점검로트추적|로트추적|관리점검원료기준정보|원료기준정보|밤사이변경승인|품목마스터|주차별추이)/.test(t) && !h.querySelector('button')) h.classList.add('nx-dup'); });
  }

  function syncState() {
    let at = ''; try { at = S.ecountSync && (S.ecountSync.checkedAt || S.ecountSync.updatedAt) || ''; } catch (e) {}
    const m = at ? Math.round((Date.now() - new Date(at)) / 60000) : null; const h = new Date().getHours();
    const lv = m == null ? 'r' : m < 90 ? '' : m < 16 * 60 && (h < 9 || h >= 20) ? '' : m < 240 ? 'w' : 'r';
    const t = m == null ? '확인 안 됨' : m < 60 ? m + '분 전' : m < 1440 ? Math.floor(m / 60) + '시간 전' : Math.floor(m / 1440) + '일 전';
    return { at, m, lv, t };
  }
  function top_() {
    const el = $q('#nxTop'), s = syncState(); let sh = ''; try { sh = S.share && (S.share.err || S.share.pushErr) ? 'w' : ''; } catch (e) {}
    const nb = parseInt(($q('#nbCnt') || {}).textContent) || 0, tc = parseInt(($q('#tcCnt') || {}).textContent) || 0;
    const key = [s.lv, s.t, sh, nb, tc].join('|'); if (el.dataset.k === key) return; el.dataset.k = key;
    const logo = ($q('#brandLogo') || {}).src || 'brand_logo.png';
    el.innerHTML = `<button class="nx-brand mb" data-x="home" title="새로 받아 첫 화면으로"><img alt="" src="${E(logo)}"><span><b>빵을그리다 통합 재고관리</b><small>v${NX_VER} · ${NX_BUILT} 업데이트</small></span></button>
<div class="nx-tabs" id="nxTabs" role="tablist">${NX.tabs || ''}</div>
<button class="nx-find" data-x="find" title="찾기 (단축키 /)">${I.find}<span>품목, 거래처, 화면 찾기</span><kbd>/</kbd></button>
<div class="nx-tools"><button class="nx-tool" data-x="notice" title="전달사항">${I.bell}<span class="t">전달사항</span>${nb ? `<i class="n" style="font-style:normal">${nb}</i>` : ''}</button>
<button class="nx-tool" data-x="chat" title="사내 대화">${I.chat}<span class="t">대화</span>${tc ? `<i class="n" style="font-style:normal">${tc}</i>` : ''}</button>
<button class="nx-tool" data-x="bot" title="빵봇에게 묻기">${I.bot}<span class="t">빵봇</span></button>
<button class="nx-tool k" data-x="help" title="이 화면 쓰는 법">${I.help}<span class="t">쓰는 법</span></button></div>`; side_();
  }
  const hit = s => { const b = $q(s); if (b) b.click(); };
  function act(x) {
    if (x === 'home') { location.href = location.pathname + '?t=' + Date.now() + '#/today'; return; }
    if (x === 'find') return find(); if (x === 'sync') return hit('#syncPill'); if (x === 'share') return hit('#sharePill'); if (x === 'notice') return hit('#nbOpen');
    if (x === 'chat') return hit('#tcOpen'); if (x === 'bot') return hit('#bbFab'); if (x === 'help') return help(); if (x === 'map') return map(); if (x === 'old') { location.href = 'index.html'; }
  }
  const BD = () => { const d = NX.d; if (!d) return {}; const o = {}; d.todo.forEach(t => { const g = RT[t.to] && RT[t.to].g.k; if (!g) return; const x = o[g] || (o[g] = { n: 0, r: 0 }); x.n++; if (t.lv === 'r') x.r = 1; }); return o; };
  function side_() {
    const cur = (RT[NX.r] || RT.today).g.k, b = BD();
    const m = g => `<button class="nx-m${g.k === cur ? ' on' : ''}" data-g="${g.k}">${g.st ? `<span class="st">${g.st}</span>` : g.ic}<span>${g.n}</span>${b[g.k] && g.k !== 'today' ? `<span class="bd${b[g.k].r ? ' r' : ''}" title="할 일 ${b[g.k].n}가지">${b[g.k].n}</span>` : ''}</button>`;
    const sy = syncState(); let sh = ''; try { sh = S.share && (S.share.err || S.share.pushErr) ? 'w' : ''; } catch (e) {} const logo = ($q('#brandLogo') || {}).src || 'brand_logo.png';
    $q('#nxSide').innerHTML = `<button class="nx-brand" data-x="home" title="새로 받아 첫 화면으로"><img alt="" src="${E(logo)}"><span><b>빵을그리다<br>통합 재고관리</b></span><small>v${NX_VER} · ${NX_BUILT} 업데이트</small></button>` + m(G[0]) + `<div class="nx-sg">일의 순서</div><div class="nx-flow">${FLOW.map(m).join('')}</div><div class="nx-sg">살펴보기</div>${G.filter(g => !g.st && g.k !== 'today' && !g.low).map(m).join('')}${m(G[9])}
<div class="nx-sb"><button class="nx-sy" data-x="sync" title="이카운트 재고를 마지막으로 확인한 때 · 누르면 자세히"><i class="nx-dot ${sy.lv}"></i><span><b>이카운트 재고 ${sy.t}</b><small>${sy.at ? hm(sy.at) + ' 확인' : '확인 기록 없음'}</small></span></button><div class="nx-sf"><button data-x="map">전체 메뉴</button><button data-x="share"><i class="nx-dot ${sh}"></i>기기 공유</button><button data-x="old">예전 화면</button></div></div>`;
  }
  function bot_() {
    const cur = (RT[NX.r] || RT.today).g.k; const L = [['today', '오늘', I.today], ['stock', '재고', I.box], ['in', '입고', I.in], ['count', '실사', I.cnt]];
    $q('#nxBot').innerHTML = L.map(([k, n, i]) => `<button data-g="${k}" class="${cur === k ? 'on' : ''}">${i}<span>${n}</span></button>`).join('') + `<button data-x="map" class="${L.some(l => l[0] === cur) ? '' : 'on'}">${I.menu}<span>전체</span></button>`;
  }
  function head_(r, g) {
    const h = $q('#nxHead'), i = FLOW.indexOf(g), prev = i > 0 && FLOW[i - 1], next = i >= 0 && FLOW[i + 1]; const cur = r.tabOf || r.k;
    NX.tabs = g.t.length > 1 ? g.t.map(t => `<button data-r="${t.k}" role="tab" aria-selected="${t.k === cur}" class="${t.k === cur ? 'on' : ''}">${t.n}</button>`).join('') : `<span class="nx-dt">${+TD().slice(5, 7)}월 ${+TD().slice(8)}일 ${WD[P(TD()).getDay()]}요일</span>`;
    const tb = $q('#nxTabs'); if (tb) tb.innerHTML = NX.tabs; const tabs = g.t.length > 1 ? `<div class="nx-tabs mb">${NX.tabs}</div>` : '';
    const sub = cur === 'exp' ? `<div class="nx-sub nx-chips">${[['exp', '모아 보기'], ['o_raw_fifo', '원료 입고분 자세히'], ['o_fin_expiry', '완제품 조치 적기']].map(([k, n]) => `<button class="nx-chip${r.k === k ? ' on' : ''}" data-r="${k}">${n}</button>`).join('')}</div>` : '';
    let hl = null; if (r.own && NX.d) { try { hl = HL[r.k] && HL[r.k](NX.d); } catch (e) { console.warn('nx hl', e); } }
    h.className = r.own ? 'own' : 'leg';
    h.innerHTML = `${tabs}<div class="nx-h1"><div class="tt"><div class="eb">${g.st ? `<i>${g.st}</i>` : ''}${E(g.n)}${g.n !== r.n ? `<span>${E(r.n)}</span>` : ''}</div><h1>${E(hl ? hl[0] : r.k === 'today' ? '오늘 재고를 모으고 있습니다' : r.n)}</h1><p>${E(hl && hl[1] || r.d)}</p></div><div class="nx-nav2">${next ? `<button class="nx-step" data-g="${next.k}" title="다음 단계"><span class="lb">다음 단계 ${next.st}. ${next.n}</span>${I.next}</button>` : ''}</div></div>${sub}`;
    if (NX.wk) h.querySelector('.nx-nav2').before(NX.wk);
    [$q('#nxTabs .on'), $q('.nx-tabs .on', h)].forEach(on => { if (!on) return; const p = on.parentNode; if (on.offsetLeft + on.offsetWidth > p.clientWidth) p.scrollLeft = on.offsetLeft - 20; });
  }

  /* ── 4. 자료 모으기 (모두 이미 있는 자료를 읽기만 함) ── */
  const tries = async fs => { for (const f of fs) { try { await f(); } catch (e) { console.warn('nx load', e); } } };
  async function load(force) {
    if (NX.busy) return; NX.busy = true;
    try {
      await tries([() => facLoad(force), () => __rlTest.rlLoad(force), () => window.__safLoad && window.__safLoad(force), () => window.__o2w && window.__o2w.whenLoad && window.__o2w.whenLoad(force)]);
      try { finEnsure(); } catch (e) {} try { inspEnsure(); } catch (e) {}
      for (let i = 0; i < 24 && !insp(); i++) await new Promise(r => setTimeout(r, 300));
      NX.d = build(); NX.at = Date.now(); if (!NX.d.insp && (NX.tryI = (NX.tryI || 0) + 1) < 12) setTimeout(() => { if (insp()) load(); else NX.tryT = setTimeout(load, 8000); }, 4000);
    } catch (e) { NX.err = String(e && e.message || e); console.warn('nx build', e); }
    NX.busy = false; const r = RT[NX.r]; if (r && r.own && !typing()) view(r.k); try { head_(r, r.g); side_(); extra(); } catch (e) { console.warn('nx', e); }
  }
  NX.load = load;
  const typing = () => { const a = document.activeElement; return a && /^(INPUT|TEXTAREA|SELECT)$/.test(a.tagName) && a.closest('#nxView'); };
  function insp() { try { const f = $q('#inspFrame'); const w = f && f.contentWindow; const e = w && w.eval('typeof entries!=="undefined"?entries:null'); return Array.isArray(e) && e.length ? e : null; } catch (e) { return null; } }
  function build() {
    const D = { today: TD(), F: null, raw: [], fin: [], items: [], todo: [] }; const F = D.F = (FAC && FAC.factory) || null; const T = D.today;
    D.saf = (LS('wonryo_saf_v1') || {}).d || null; if (D.saf && D.saf.fin) D.saf = Object.assign({}, D.saf, { fin: D.saf.fin.map(x => pulled(x, D.today)) }); try { D.when = __o2w.when(); } catch (e) {} D.insp = insp();
    let fsn = null; try { fsn = JSON.parse(localStorage.getItem(FIN_STATE_KEY) || 'null'); } catch (e) {} D.fs = fsn;
    const lots = F && F.rawbuy && F.rawbuy.lots && F.rawbuy.lots.items || {}; D.lots = lots;
    const safR = {}; (D.saf && D.saf.raws || []).forEach(x => safR[x.code] = x);
    const wi = D.when && D.when.items || {}; const ec = {}; try { (finLastData && finLastData.items || []).forEach(i => ec[i.code] = Number(i.qty)); } catch (e) {}
    const lc = lastCounts();
    /* 원료 */
    let rows = []; try { rows = __rlTest.rlRows(); } catch (e) { NX.err = '원료 원장 자료를 아직 받지 못했습니다. 로그인한 뒤 잠시 기다려 주세요.'; }
    rows.forEach(r => {
      const lt = lots[r.c], pk = lt && lt.w > 0 && lt.w !== 1 ? { g: lt.w, u: lt.u || '개' } : null; const L = lc[r.c]; const rem = remLots(r.c, r.now);
      const sr = safR[r.c]; const bad = rem.filter(l => l.k === 'exp' && gap(l.ed, T) < 0).reduce((a, l) => a + l.g, 0);
      const o = { k: 'raw', code: r.c, nm: r.nm, cat: '원료', sys: r.now, unit: 'g', pk, avg: r.avg, days: r.days, ss: r.ss || 0, exp: r.fd, expd: r.first && r.first.k === 'exp' ? r.first.ed : '', idle: r.idle, cnt: L, rem, bad, ven: r.lastIn && r.lastIn.v || (lt && lt.lots && lt.lots[0] && lt.lots[0].c) || '', row: r, saf: sr, ord: wi[r.c] && wi[r.c].ord || 0, ordU: wi[r.c] && wi[r.c].u || '' };
      let lv = 'g', why = '여유';
      if (r.now < -0.9) { lv = 'r'; why = '전산 마이너스'; } else if (r.fd != null && r.fd < 0) { lv = 'r'; why = '소비기한 지남'; } else if (sr && sr.judge === '부족') { lv = 'r'; why = '안전재고 부족'; } else if (r.days != null && r.days < 7) { lv = 'r'; why = Math.max(0, Math.floor(r.days)) + '일치 남음'; }
      else if (r.fd != null && r.fd <= 30) { lv = 'o'; why = '소비기한 ' + r.fd + '일'; } else if (r.ss > 0 && r.now < r.ss) { lv = 'o'; why = '안전재고 아래'; } else if (r.days != null && r.days < 14) { lv = 'o'; why = Math.floor(r.days) + '일치 남음'; } else if (r.idle && r.now > 0) { lv = 's'; why = '45일 넘게 안 씀'; } else if (Math.abs(r.now) < 1) { lv = 's'; why = '재고 없음'; }
      o.lv = lv; o.why = why; D.raw.push(o);
    });
    /* 원장에 없는 매입 품목(바게트롤 등) */
    Object.keys(wi).forEach(c => { if (D.raw.some(x => x.code === c) || /^SD_01$/.test(c)) return; const x = wi[c], q = ec[c]; const sr = safR[c]; D.raw.push({ k: 'raw', code: c, nm: x.nm, cat: '원료', sys: q == null ? null : q, unit: x.u, pk: null, avg: 0, days: null, ss: 0, exp: null, expd: '', cnt: null, rem: [], bad: 0, ven: x.sup, saf: sr, ord: x.ord || 0, ordU: x.u, lv: q != null && q < 0 ? 'r' : sr && sr.judge === '부족' ? 'r' : x.ord ? 'o' : 's', why: q != null && q < 0 ? '전산 마이너스' : sr && sr.judge === '부족' ? '안전재고 부족' : x.ord ? '발주 제안 ' + N(x.ord) + x.u : '원장 없음', thin: 1 }); });
    /* 생지 · 완제품 */
    if (fsn && fsn.items) {
      const dt = (fsn.snapshots || []).filter(s => s && s.date).sort((a, b) => a.date < b.date ? -1 : 1); const sn = dt.find(s => s.date === fsn.cur) || dt[dt.length - 1] || { stock: {}, expiry: {} }; D.sn = sn; D.snaps = dt; const eq = fsn.ecount && fsn.ecount.qty || {};
      const sf = {}; (D.saf && D.saf.fin || []).forEach(x => sf[nmc(x.nm).replace(/\s/g, '')] = x); const core = {}; (FAC && FAC.stock && FAC.stock.rows || []).forEach(x => core[x.id] = x); const co2 = {}; (FAC && FAC.stock && FAC.stock.core && FAC.stock.core.items || []).forEach(x => co2[x.k] = x);
      const isBx = u => /box|박스/i.test(u || ''); const conv = (it, s) => { if (!s) return null; const uq = Number(it.unitQty) || 0; const b = s.box, g = s.bag, e = s.each; if (b == null && g == null && e == null) return null; const main = isBx(it.unit) ? (b || 0) : (g || 0); const oth = (Number(e) || 0) / (uq || 1); return { v: Math.round((main + (uq ? oth : 0)) * 10) / 10, t: [b ? b + '박스' : '', g ? g + '봉' : '', e ? e + '낱개' : ''].filter(Boolean).join(' ') || '0' }; };
      const exM = {}; ['near', 'expired', 'defect'].forEach(t => (sn.expiry && sn.expiry[t] || []).forEach(x => { const k = String(x.name || x.n || x.item || '').trim(); if (k) (exM[k] = exM[k] || []).push(Object.assign({ t }, x)); })); D.exM = exM;
      fsn.items.forEach(it => {
        const ph = conv(it, sn.stock && sn.stock[it.id]); const sys = it.code && eq[it.code] != null ? Number(eq[it.code]) : null; const cr = core[it.id], c2 = co2[it.id]; const sfk = Object.keys(sf).find(k => nmc(it.name).replace(/^(D|DB)\./, '').replace(/\s/g, '').indexOf(k) === 0); const s3 = sfk && (!/빅몽블랑/.test(it.name) || /빅/.test(sfk)) && String(it.vendor).indexOf('DB') === 0 ? sf[sfk] : null;
        const ss = s3 && s3.finT ? s3.finT : Number(it.safety) || 0; const v = ph ? ph.v : null; const out = s3 ? s3.ord : cr ? cr.waitBox || null : null;
        const o = { k: 'fin', code: it.code || '', id: it.id, nm: it.name, cat: it.kind || '완제품', ven: it.vendor, sys, unit: isBx(it.unit) ? '박스' : it.unit, phys: v, physT: ph ? ph.t : '', ss, out, s3, core: cr, c2, days: c2 && c2.days != null ? c2.days : null, exp: null, note: it.note || '' };
        const ex = exM[it.name]; if (ex) { const ds = ex.map(e => expOf(e)).filter(Boolean).sort(); if (ds[0]) { o.expd = ds[0]; o.exp = gap(ds[0], T); } o.exs = ex; }
        let lv = 'g', why = '여유'; const zero = !(v > 0) && !(ss > 0);
        if (ex && ex.some(e => e.t === 'expired') || (o.exp != null && o.exp < 0 && v > 0)) { lv = 'r'; why = '소비기한 지남'; } else if (s3 && s3.after != null && s3.after < 0) { lv = 'r'; why = '주문보다 부족'; } else if (ss > 0 && !(v > 0)) { lv = s3 || cr ? 'r' : 'o'; why = v == null ? '실물 안 셈' : '재고 없음'; } else if (ss > 0 && v < ss) { lv = (s3 && s3.lack > 0) ? 'r' : 'o'; why = '안전재고 아래'; } else if (s3 && s3.lack > 0) { lv = 'o'; why = '주문 나가면 부족'; } else if (o.exp != null && o.exp <= 30 && v > 0) { lv = 'o'; why = '소비기한 ' + o.exp + '일'; } else if (zero) { lv = 's'; why = '재고 없음'; } else if (!(ss > 0)) { lv = 's'; why = '기준 없음'; }
        o.lv = lv; o.why = why; o.zero = zero && o.lv === 's' && !(sys < 0); o.neg = sys != null && sys < 0; D.fin.push(o);
      });
    }
    D.raw.forEach(o => { o.neg = o.sys != null && o.sys < -0.9; o.zero = o.lv === 's' && Math.abs(o.sys || 0) < 1 && !o.ord; });
    D.items = D.raw.concat(D.fin);
    D.inb = inbound(D); D.todo = todos(D); return D;
  }
  /* 실물을 셀 때 이미 빼 둔 주문(공장 현황의 pulled)은 안전재고 계산에서 한 번 더 빼지 않는다 */
  function pulled(x, T) {
    try { const R = (FAC.stock.rows || []).filter(r => r.nm === x.nm), C = (FAC.stock.core && FAC.stock.core.items || []).filter(r => r.nm === x.nm); const ls = []; R.forEach(r => (r.lines || []).forEach(l => ls.push(l))); C.forEach(c => { if (c.next && !ls.some(l => l.d === c.next.d && l.c === c.next.c)) ls.push(c.next); });
      const q = (x.orders || []).filter(o => o.d >= T && ls.some(l => l.st === 'pulled' && l.d === o.d && Number(l.box) === Number(o.q))).reduce((a, o) => a + Number(o.q), 0); if (!q) return x; const af = x.after + q, lk = Math.max(0, Math.round(((x.finT || 0) - af) * 10) / 10);
      return Object.assign({}, x, { pulled: q, ord: x.ord - q, after: af, lack: lk, prodNeed: x.unit === x.prodUnit ? lk : x.prodNeed }); } catch (e) { return x; }
  }
  /* 물건이 나가지 않는 전표(수수료 등)는 출고에서 뺀다 */
  function shipDays() { const FEE = /수수료|컨설팅|운송비|택배비|배송비/; return (FAC && FAC.delivery && FAC.delivery.days || []).map(x => { const c = x.custs.filter(u => !((u.top || []).length && u.kinds <= u.top.length && u.top.every(t => FEE.test(t)))); return Object.assign({}, x, { custs: c, qty: c.reduce((a, u) => a + (Number(u.qty) || 0), 0) }); }); }
  function expOf(e) { const s = String(e.exp || e.expiry || e.date || ''); const ds = [...s.matchAll(/(\d{2,4})[.\-/](\d{1,2})[.\-/](\d{1,2})/g)].map(m => (m[1].length === 2 ? '20' + m[1] : m[1]) + '-' + m[2].padStart(2, '0') + '-' + m[3].padStart(2, '0')).sort(); return ds[0] || ''; }
  function remLots(c, now) { try { const lt = NX_LOTS(c); if (!lt) return []; const lots = (lt.lots || []).slice().sort((a, b) => a.pd < b.pd ? 1 : -1); let left = Math.max(0, now || 0); const rem = []; for (const l of lots) { if (left <= 0) break; const g = (Number(l.n) || 0) * (Number(l.w) || Number(lt.w) || 0); if (!(g > 0)) continue; const t = Math.min(g, left); left -= t; rem.push(Object.assign({}, l, { g: t, full: g })); } if (left > 1) rem.push({ k: 'none', g: left, full: left, pd: '', c: '', over: 1 }); return rem; } catch (e) { return []; } }
  const NX_LOTS = c => { const F = FAC && FAC.factory; return F && F.rawbuy && F.rawbuy.lots && F.rawbuy.lots.items && F.rawbuy.lots.items[c]; };
  /* 원료별 마지막 실사 */
  function lastCounts() {
    const o = {}; try { Object.keys(S.ssSaved || {}).sort().forEach(d => Object.entries(S.ssSaved[d] || {}).forEach(([c, v]) => { if (v && v.q != null && !isNaN(v.q)) o[c] = { d, q: Number(v.q), e: Number(v.e) }; })); } catch (e) {} return o;
  }
  /* 입고: 구매 전표 ↔ 입고검사 일지 */
  const vkey = s => String(s || '').replace(/\(.*?\)|주식회사|㈜|\s/g, '').replace(/(인터내셔[날널]|코리아|베이커리|식품|푸드|치즈|유통)$/, '').slice(0, 5);
  function inbound(D) {
    const F = D.F, L = F && F.rawledger && F.rawledger.items; if (!L) return null; const by = {};
    Object.keys(L).forEach(c => (L[c].ins || []).forEach(x => { if (!(x[1] > 0)) return; const k = x[0] + '|' + x[5]; const o = by[k] || (by[k] = { d: x[0], v: x[5], it: [], no: 0 }); o.it.push({ c, nm: nmc(L[c].nm), g: x[1], n: x[2], w: x[3], k: x[6], ed: x[7] }); if (x[6] !== 'exp' && x[6] !== 'mfg') o.no++; }));
    const E_ = D.insp; const ls = Object.values(by).sort((a, b) => a.d < b.d ? 1 : a.d > b.d ? -1 : 0);
    ls.forEach(o => {
      if (!E_) { o.st = '?'; return; } const vk = vkey(o.v);
      const hitE = E_.filter(e => e.date && Math.abs(gap(e.date, o.d)) <= 2).filter(e => vkey(e.supplier).indexOf(vk) >= 0 || String(e.supplier || '').replace(/\s/g, '').indexOf(vk) >= 0 || (e.items || []).some(i => String(i.supplier || '').replace(/\s/g, '').indexOf(vk) >= 0)).sort((a, b) => Math.abs(gap(a.date, o.d)) - Math.abs(gap(b.date, o.d)));
      o.e = hitE[0] || null; o.st = o.e ? (o.e.date === o.d ? 'ok' : 'near') : 'none';
    });
    return { ls, has: !!E_, asOf: F.rawledger.asOf || '' };
  }

  /* 할 일: 같은 종류는 한 줄로 묶는다 */
  function todos(D) {
    const T = [], F = D.F, t0 = D.today, p = (lv, role, n, d, to, f) => T.push({ lv, role, n, d, to, f }); const j = (a, n) => a.slice(0, n).join(', ') + (a.length > n ? ' 외 ' + (a.length - n) : '');
    const s = syncState(); if (s.lv === 'r') p('r', '연결', `이카운트 재고가 ${s.t}부터 멈춰 있습니다`, '화면의 전산 숫자가 지금과 다를 수 있습니다. 사무실 PC의 이카운트 전송기를 확인해 주세요.', 'all');
    const sf = D.saf; if (sf) {
      const a = (sf.fin || []).filter(x => x.lack > 0); const sh = a.filter(x => x.after < 0); if (sh.length) p('r', '생산', `주문보다 모자란 제품 ${sh.length}가지`, j(sh.map(x => `${x.nm} 주문에 ${N(-x.after)}${x.unit} 부족${x.outDay ? ' (' + mdw(x.outDay) + ' 출고부터)' : ''}, 안전재고까지 만들 양 ${N(x.prodNeed)}${x.prodUnit}`), 3), 'safety');
      const lo = a.filter(x => !(x.after < 0)); const pu = lo.filter(x => x.pulled); if (lo.length) p('o', '생산', `안전재고 아래인 제품 ${lo.length}가지`, j(lo.map(x => `${x.nm} ${N(x.prodNeed)}${x.prodUnit}`), 3) + ' 더 만들기' + (pu.length ? ` · ${pu.map(x => `${x.nm} 주문 ${N(x.pulled)}${x.unit}`).join(', ')}는 이미 빼 둔 것으로 계산` : ''), 'safety');
      const dg = FAC && FAC.plan && FAC.plan.dough, ds = dg && (dg.roll || []).find(x => x.d >= t0 && x.left < 0); if (ds) p('r', '발주', `${dg.nm}${ga(dg.nm)} ${ds.d === t0 ? '오늘' : mdw(ds.d)}부터 모자랄 것으로 계산됩니다`, `실물 ${N(dg.phys)}봉에서 출고 ${N(ds.out)}봉, 생산 제안분 ${N(ds.use)}봉을 빼면 모자랍니다. 정기 입고 ${mdw(dg.nextIn)} 전에 ${dg.extra ? mdw(dg.extraDay) + ' 추가 입고 ' + N(dg.extra) + '봉이 되는지 ' : ''}거래처에 확인이 필요합니다`, 'order');
      const rw = (sf.raws || []).filter(x => x.judge === '부족'); if (rw.length) p('r', '발주', `모자란 원료 ${rw.length}가지`, j(rw.map(x => nmc(x.nm)), 4), 'order');
      const ck = (sf.raws || []).filter(x => x.judge === '확인 필요'); if (ck.length) p('o', '재고', `실물을 다시 봐야 하는 원료 ${ck.length}가지`, j(ck.map(x => nmc(x.nm)), 3), 'safety');
    }
    const w = D.when && D.when.days && D.when.days[0]; if (w) { const g = gap(w.d, t0); if (g <= 1) p(g <= 0 ? 'r' : 'o', '발주', `${g <= 0 ? '오늘' : '내일'} 발주할 곳 ${w.sups.length}곳`, j(w.sups, 4), 'order'); }
    try { if (saleUi && saleUi.ordNew) p('r', '출고', `거래처 새 주문 ${saleUi.ordNew}건`, '확인하고 받아 주세요', 'ord'); } catch (e) {}
    const hd = hand(D); if (hd.length) p('r', '재고', `적어 둔 소비기한이 지난 원료 ${hd.length}가지`, j(hd.map(h => h.x.nm), 3) + ' · 새로 들어온 것만 남았는지 실물을 확인하세요', 'exp', { ex: 'raw' }); const xr = D.raw.filter(x => x.exp != null && x.exp < 0 && x.sys > 0), xf = D.fin.filter(x => x.why === '소비기한 지남'); if (xr.length) p('r', '재고', `소비기한 지난 원료 ${xr.length}가지`, j(xr.map(x => x.nm), 3) + ' · 실물을 확인하고 따로 두세요', 'exp', { ex: 'raw' }); if (xf.length) p('r', '재고', `소비기한 지난 생지·완제품 ${xf.length}가지`, j(xf.map(x => x.nm), 3), 'exp', { ex: 'fin' });
    if (D.inb && D.inb.has) { const m = D.inb.ls.filter(o => gap(t0, o.d) <= 14 && o.st === 'none'); if (m.length) p('r', '입고', `입고검사 일지가 안 보이는 입고 ${m.length}건`, j(m.map(o => mdw(o.d) + ' ' + nmc(o.v).replace(/주식회사|\(주\)|㈜/g, '').trim()), 3), 'inb'); const ne = D.inb.ls.filter(o => gap(t0, o.d) <= 14 && o.no); if (ne.length) p('o', '입고', `소비기한이 안 적힌 입고 ${ne.length}건`, '이카운트 구매 적요에 적으면 먼저 쓸 순서가 계산됩니다', 'inb'); }
    const ng = D.raw.filter(x => x.neg); if (ng.length) p('o', '재고', `전산이 마이너스인 원료 ${ng.length}가지`, j(ng.map(x => x.nm), 4) + ' · 입고 누락이나 소모 과다', 'all', { st: 'neg', cat: '원료' });
    if (F) {
      const kh = (FAC.khaccp && FAC.khaccp[0]) || F.khaccp, kc = kh && kh.counts || {}; if (kc.deviation) p('r', '일지', `한계기준 이탈 ${kc.deviation}건`, '개선조치를 확인해 주세요', 'match'); if (kc.unwritten) p('r', '일지', `K-HACCP 미작성 ${kc.unwritten}건`, j((kh.unwritten || []).map(x => (x.date || '') + ' ' + (x.title || '')), 2), 'match'); if (kc.unapproved) p('b', '일지', `K-HACCP 결재 대기 ${kc.unapproved}건`, '승인은 담당자가 직접 합니다', 'match');
      const ms = (F.ccp && F.ccp.miss || []).filter(x => gap(t0, x.date) <= 10); if (ms.length) p('o', '일지', `CCP 기록이 빠진 생산 ${ms.length}건`, j(ms.map(x => mdw(x.date) + ' ' + x.nm), 3), 'ccp');
      const m = F.match; if (m && m.rate != null && m.rate < 90) p('o', '일지', `생산량이 일지와 다른 기록 ${(m.cnt.diff || 0) + (m.cnt.kh_none || 0) + (m.cnt.ec_none || 0)}건`, `최근 30일 일치 ${m.rate}%`, 'match');
      try { const us = __rlTest.rlProdCheck().filter(x => x.lv === 'red'); if (us.length) p('r', '생산', `원료 소모가 빠진 생산 전표 ${us.length}건`, '원료 재고가 실제보다 많게 남습니다', 'use'); } catch (e) {}
    }
    const c = lastAcc(); const dow = P(t0).getDay(); if (dow === 5) p('o', '실사', '오늘은 원료 실사하는 날입니다', c ? `지난 실사 ${mdw(c.d)} · ${c.n}가지` : '', 'cyc'); else if (c && gap(t0, c.d) > 8) p('o', '실사', `마지막 실사가 ${gap(t0, c.d)}일 전입니다`, mdw(c.d) + ' · ' + c.n + '가지', 'cyc');
    try { Object.keys(S.ssAdjReq || {}).forEach(d => { if (S.ssAdjReq[d] && S.ssAdjReq[d].x !== 0 && !(S.ssAdjDone && S.ssAdjDone[d])) p('o', '실사', `${mdw(d)} 재고 조정이 이카운트에 아직 안 들어갔습니다`, '', 'adj'); }); } catch (e) {}
    const r = { r: 0, o: 1, b: 2 }; return T.sort((a, b) => r[a.lv] - r[b.lv]);
  }
  function lastAcc() { try { return __rlTest.rlLastCount(); } catch (e) { return null; } }

  /* ── 5. 새 화면 ── */
  const V = {};
  function view(k) {
    const el = $q('#nxView'); if (!el || !V[k]) return;
    if (!NX.d && k !== 'oldv') { el.innerHTML = `<div class="nx-card nx-empty">${NX.err ? E(NX.err) + '<br><br><button class="nx-b" data-x2="reload">다시 받기</button>' : '자료를 모으고 있습니다. 잠시만 기다려 주세요.'}</div>`; return; }
    try { const h = $q('#nxHead.own h1'), t = HL[k] && HL[k](NX.d); if (h && t) h.textContent = t[0]; } catch (e) {}
    try { el.innerHTML = V[k](NX.d); } catch (e) { console.error('nx view', k, e); el.innerHTML = `<div class="nx-card nx-empty">이 화면을 그리지 못했습니다. (${E(e.message)})<br><br><button class="nx-b" data-x2="reload">다시 받기</button></div>`; }
    
  }
  NX.view = view;
  const asof = D => { const F = D.F; return `<div class="nx-src">이카운트 재고 ${S.ecountSync && S.ecountSync.checkedAt ? hm(S.ecountSync.checkedAt) : '—'} · 원료 원장 ${F && F.rawledger ? F.rawledger.asOf.slice(5).replace('-', '/') : '—'} · 생지·완제품 실물 ${D.sn ? mdw(D.sn.date) : '—'}</div>`; };
  const hm = iso => { const d = new Date(iso); return isNaN(d) ? '—' : (d.getMonth() + 1) + '/' + d.getDate() + ' ' + String(d.getHours()).padStart(2, '0') + ':' + String(d.getMinutes()).padStart(2, '0'); };
  const Q = o => o.sys == null ? '—' : o.unit === 'g' ? KG(o.sys) : N(o.sys) + (o.unit || '');
  const QP = o => o.pk && o.sys != null ? N(o.sys / o.pk.g) + o.pk.u : '';
  const isH = d => { try { return (FAC.stock.holidays || []).some(h => h.d === d); } catch (e) { return false; } };
  const DD = n => n == null ? '' : n < 0 ? (-n) + '일 지남' : n === 0 ? '오늘까지' : n + '일 남음';

  V.today = D => {
    const F = D.F, T = D.today, td = D.todo; const roles = [...new Set(td.map(t => t.role))]; const rf = NX.f.role && roles.includes(NX.f.role) ? NX.f.role : ''; const L = rf ? td.filter(t => t.role === rf) : td;
    const w = D.when && D.when.days && D.when.days.find(x => x.d >= T); const sf = D.saf || {}; const pl = FAC && FAC.plan; const pd = pl && (pl.daily || []).find(x => x.d === T); const dv = shipDays().find(x => x.date === T); const lc = lastAcc();
    const nin = D.inb ? D.inb.ls.filter(o => gap(T, o.d) <= 14 && o.st === 'none').length : null; const red = D.items.filter(x => x.lv === 'r').length; let nf = T; while (P(nf).getDay() !== 5) nf = add(nf, 1);
    const last = D.inb && D.inb.ls[0];
    const big = (a, b) => [a, b || '']; const pq = pd && pd.items && pd.items.reduce((a, x) => a + (Number(x.q) || 0), 0);
    const wn = d => WD[P(d).getDay()] + '요일';
    const fl = [
      ['buy', '발주', w ? (w.d === T ? big('오늘') : big(md(w.d), wn(w.d))) : big('없음'), w ? w.sups.slice(0, 2).join(', ') + (w.sups.length > 2 ? ' 외 ' + (w.sups.length - 2) + '곳' : '') : '정기 발주일이 없습니다'],
      ['in', '입고', D.inb && D.inb.has ? big(nin, '건') : big('…'), D.inb && D.inb.has ? (nin ? '2주 안 검사 일지 안 보임' : '2주 안 입고 모두 검사함') : '검사 일지를 받는 중', nin ? 'red' : ''],
      ['stock', '재고', big(red, '가지'), `바로 볼 품목 · 원료 ${D.raw.filter(x => x.lv === 'r').length}, 제품 ${D.fin.filter(x => x.lv === 'r').length}`, red ? 'red' : ''],
      ['make', '생산', pq ? big(N(pq), '박스') : big('없음'), pq ? '오늘 제안 · ' + pd.items.map(x => x.nm).slice(0, 2).join(', ') + (pd.items.length > 2 ? ' 외 ' + (pd.items.length - 2) : '') : '오늘은 생산 제안이 없습니다'],
      ['out', '출고', dv && dv.custs.length ? big(dv.custs.length, '곳') : big('없음'), dv && dv.custs.length ? `오늘 모두 ${N0(dv.qty)}개` : '오늘 출고 전표가 없습니다'],
      ['count', '실사', nf === T ? big('오늘') : big(md(nf), wn(nf)), isH(nf) ? '휴일이라 날짜를 정해 주세요' : lc ? `지난번 ${lc.n}가지 중 ${lc.ok}가지 맞음` : '실사 기록 없음', isH(nf) ? 'org' : '']];
    const cal = []; for (let i = 0; i < 7; i++) { const d = add(T, i), it = []; const o = D.when && D.when.days && D.when.days.find(x => x.d === d); if (o) it.push(['발주', o.sups.slice(0, 2).join(', ') + (o.sups.length > 2 ? ' 외 ' + (o.sups.length - 2) + '곳' : ''), 'buy']); const p = pl && (pl.daily || []).find(x => x.d === d); if (p && p.items && p.items.length) it.push(['생산', p.items.slice(0, 3).map(x => x.nm + ' ' + x.q).join(', ') + (p.items.length > 3 ? ' 외 ' + (p.items.length - 3) : ''), 'make']); const s = shipDays().find(x => x.date === d); if (s && s.custs.length) it.push(['출고', s.custs.length + '곳 · ' + N0(s.qty) + '개', 'out']); if (P(d).getDay() === 5) it.push(['실사', '원료 실사', 'count']); const hd = (FAC && FAC.stock && FAC.stock.holidays || []).find(x => x.d === d); cal.push([d, it, hd ? hd.n : '']); }
    const stall = D.items.filter(x => x.k === 'raw' && x.idle && x.sys > 1000).length, e30 = D.items.filter(x => x.exp != null && x.exp >= 0 && x.exp <= 30 && (x.sys > 0 || x.phys > 0)).length;
    const mx = NX.f.more ? 99 : 7;
    return `<div class="nx-fl">${fl.map((f, i) => `<button data-g="${f[0]}"><div class="k"><i>${i + 1}</i>${f[1]}</div><div class="v ${f[4] || ''}">${E(f[2][0])}${f[2][1] ? `<small>${E(f[2][1])}</small>` : ''}</div><div class="d">${E(f[3])}</div></button>`).join('')}</div>
<div class="nx-hero"><section class="nx-pan">${lifeMap(D)}</section>
<section class="nx-pan"><div class="nx-ch"><h2>오늘 할 일 <small>${L.length}가지 · 급한 것 ${L.filter(t => t.lv === 'r').length}</small></h2></div><div class="nx-chips sq">${['', ...roles].map(r => `<button class="nx-chip${rf === r ? ' on' : ''}" data-role="${r}">${r || '전체'}</button>`).join('')}</div>
<div class="nx-tds">${L.slice(0, mx).map(t => `<button class="nx-td" data-td="${td.indexOf(t)}" title="${E(RT[t.to].n)} 열기"><i class="bar ${t.lv}"></i><span><b>${E(t.n)}</b>${t.d ? `<small>${E(t.d)}</small>` : ''}</span><em>${t.role}${I.next}</em></button>`).join('') || '<div class="nx-empty">지금 처리할 일이 없습니다.</div>'}</div>
${L.length > mx ? `<button class="nx-more" data-x2="more">나머지 ${L.length - mx}가지 더 보기</button>` : ''}</section></div>
<section class="nx-pan" style="margin-top:20px"><div class="nx-ch"><h2>앞으로 7일 <small>생산은 재고와 주문으로 계산한 제안이며 확정이 아닙니다</small></h2></div><div class="nx-cal">${cal.map(([d, it, h]) => `<div class="${d === T ? 't' : ''}${h || P(d).getDay() % 6 === 0 ? ' w' : ''}"><b>${d === T ? '오늘' : md(d)} <span>${WD[P(d).getDay()]}${h ? ' · ' + E(h) : ''}</span></b>${it.map(x => `<button data-g="${x[2]}"><em>${x[0]}</em>${E(x[1])}</button>`).join('') || '<p>일정 없음</p>'}</div>`).join('')}</div></section>
<div class="nx-k4"><button data-r="ana"><span>지난 실사 정확도${lc ? ` (${lc.n}가지)` : ''}</span><b class="${lc && lc.pct < 90 ? 'org' : ''}">${lc ? lc.pct : '—'}<small>%</small></b></button><button data-r="exp"><span>30일 안에 기한 끝</span><b>${e30}<small>가지</small></b></button><button data-f='{"st":"neg","cat":""}' data-r="all"><span>전산 마이너스</span><b class="${D.items.some(x => x.neg) ? 'org' : ''}">${D.items.filter(x => x.neg).length}<small>가지</small></b></button><button data-f='{"st":"idle","cat":"원료"}' data-r="all"><span>45일 넘게 안 쓴 원료</span><b>${stall}<small>가지</small></b></button></div>${asof(D)}`;
  };

  /* 재고가 버티는 날: 지금 재고 ÷ 평소 쓰는 양을 3주 달력 위에 막대로 그린다 */
  const LW = 21;
  function lifeRows(D) {
    if (D.life) return D.life; const T = D.today, R = [], pl = FAC && FAC.plan, od = D.when && D.when.days || []; const off = d => gap(d, T); const inR = n => n >= 0 && n < LW;
    (FAC && FAC.stock && FAC.stock.core && FAC.stock.core.items || []).forEach(c => { if (!(c.daily > 0) || c.days == null) return; const mk = []; const fi = D.saf && (D.saf.fin || []).find(x => x.nm === c.nm); const os = fi && fi.orders || (c.next ? [{ d: c.next.d, q: c.next.box, c: c.next.c }] : []); os.forEach(o => { const n = off(o.d); if (inR(n) && o.q >= 10) mk.push({ k: 's', n, t: `${mdw(o.d)} 확정 주문 ${o.q}박스 · ${o.c}` }); }); const ps = (pl && pl.daily || []).filter(x => x.d >= T).map(x => ({ d: x.d, i: (x.items || []).find(i => i.nm === c.nm) })).filter(x => x.i); if (ps[0] && inR(off(ps[0].d))) mk.push({ k: 'p', n: off(ps[0].d), t: `${mdw(ps[0].d)} 생산 제안 ${ps[0].i.q}박스` });
      R.push({ g: '제품', it: 'fin|' + c.k, nm: c.nm, q: N(c.avail) + (c.unit || '박스'), days: Math.max(0, c.days), nx: ps[0] ? off(ps[0].d) : null, nl: ps[0] ? mdw(ps[0].d) + ' 생산 제안' : '생산 제안 없음', mk }); });
    const dg = pl && pl.dough; if (dg && dg.roll) { const z = dg.roll.find(x => x.d >= T && x.left < 0); if (z) { const mk = []; if (dg.nextIn && inR(off(dg.nextIn))) mk.push({ k: 'o', n: off(dg.nextIn), t: mdw(dg.nextIn) + ' 정기 입고 예정' }); R.push({ g: '제품', it: 'fin|' + dg.id, nm: dg.nm, q: N(dg.phys) + '봉', days: Math.max(0, off(z.d)), nx: dg.nextIn ? off(dg.nextIn) : null, nl: dg.nextIn ? mdw(dg.nextIn) + ' 정기 입고' : '', mk, plan: 1 }); } }
    R.sort((a, b) => a.days - b.days);
    const W = D.raw.filter(x => x.days != null && x.days >= 0 && x.days < LW && !x.neg && x.sys > 0).sort((a, b) => a.days - b.days).slice(0, 8).map(x => { const wi = D.when && D.when.items && D.when.items[x.code]; const sp = wi && wi.sup || nmc(x.ven); const o = od.find(y => y.d >= T && y.sups.some(s => vkey(s) === vkey(sp))); const n = o ? off(o.d) : null; return { g: '원료', it: 'raw|' + x.code, nm: x.nm, q: x.pk ? N(x.sys / x.pk.g) + x.pk.u : KG(x.sys), days: x.days, nx: n, nl: o ? mdw(o.d) + ' 발주일' : '발주일 정보 없음', mk: n != null && inR(n) ? [{ k: 'o', n, t: mdw(o.d) + ' 정기 발주일 · ' + sp }] : [] }; });
    return D.life = R.concat(W);
  }
  function lifeMap(D) {
    const R = lifeRows(D), T = D.today; const pc = n => (Math.min(LW, n) / LW * 100).toFixed(2) + '%'; const ds = []; for (let i = 0; i < LW; i++) ds.push(add(T, i));
    if (!R.length) return '<div class="nx-ch"><h2>재고가 버티는 날</h2></div><div class="nx-empty">3주 안에 떨어지는 품목이 없습니다.</div>'; let pg = '';
    return `<div class="nx-ch"><h2>재고가 버티는 날 <small>지금 재고를 평소 쓰는 양으로 나눈 3주</small></h2><div class="nx-lg"><span><i class="m o"></i>발주·입고일</span><span><i class="m p"></i>생산 제안</span><span><i class="m s"></i>큰 주문</span><span><i class="hz"></i>비는 날</span></div></div>
<div class="nx-life"><div class="bg">${ds.map((d, i) => `<i class="${isH(d) || P(d).getDay() % 6 === 0 ? 'w' : ''}${P(d).getDay() === 1 && i ? ' m' : ''}"></i>`).join('')}</div>
<div class="hd"><span></span><div>${ds.map((d, i) => `<i class="${i === 0 ? 't' : P(d).getDay() === 1 ? 'mo' : 'x'}">${i === 0 ? '오늘' : P(d).getDay() === 1 ? md(d) : ''}</i>`).join('')}</div><span>떨어지는 날</span></div>
${R.map(r => { const lv = r.days < 7 ? 'r' : r.days < 14 ? 'o' : 'g', hole = r.nx != null ? r.nx - r.days : 0; const end = add(T, Math.floor(r.days)); const h1 = r.g !== pg ? `<div class="gp">${r.g}</div>` : ''; pg = r.g; return h1 + `<button data-it="${E(r.it)}"><span class="nm"><b>${E(r.nm)}</b><small>${E(r.q)}</small></span><span class="tr"><i class="b ${lv}" style="width:${r.days < .5 ? '5px' : pc(r.days)}"></i>${hole > .5 && r.days < LW ? `<i class="hz" style="left:${pc(r.days)};width:${pc(Math.min(LW - r.days, hole))}"></i>` : ''}${r.mk.map(m => `<i class="m ${m.k}" style="left:${((m.n + .5) / LW * 100).toFixed(2)}%" title="${E(m.t)}"></i>`).join('')}</span><span class="en"><b class="${lv === 'r' ? 'red' : lv === 'o' ? 'org' : ''}">${r.days < 1 ? '오늘' : mdw(end)}</b><small>${r.days < 1 ? E(r.nl) : Math.floor(r.days) + '일치' + (hole > .5 ? (r.g === '원료' ? ' · 발주일보다 먼저' : ' · 생산보다 먼저') : '')}</small></span></button>`; }).join('')}</div>
<div class="nx-src">제품은 셀 때 남은 양 ÷ 하루 판매량, 원료는 전산 재고 ÷ 최근 28일 하루 사용량입니다. 생지는 잡힌 출고와 생산 제안까지 뺀 계산입니다. 전산이 마이너스인 원료는 뺐습니다. 줄을 누르면 품목 카드가 열립니다.</div>`;
  }

  /* 화면마다 맨 위에 결론을 한 문장으로 */
  const HL = {
    today: D => { const L = lifeRows(D), z = L.slice().sort((a, b) => a.days - b.days)[0], n = D.todo.filter(t => t.lv === 'r').length; const f = z && (z.days < 1 ? `${z.nm}${ga(z.nm)} 오늘부터 모자랄 수 있습니다` : `${z.nm}${ga(z.nm)} ${mdw(add(D.today, Math.floor(z.days)))}에 가장 먼저 떨어집니다`); const dg = FAC && FAC.plan && FAC.plan.dough; return [f || '3주 안에 떨어지는 품목이 없습니다', z && z.plan && dg && dg.nextIn ? `정기 입고는 ${mdw(dg.nextIn)}입니다. 오늘 급하게 볼 일은 모두 ${n}가지입니다.` : n ? `급하게 볼 일이 ${n}가지 있습니다. 지금 재고와 잡힌 주문으로 계산했습니다.` : '급한 일이 없습니다.']; },
    all: D => { const I = D.items.filter(x => !x.zero), r = I.filter(x => x.lv === 'r').length, o = I.filter(x => x.lv === 'o').length; return [`바로 볼 품목 ${r}가지, 지켜볼 품목 ${o}가지`, '원료, 생지, 완제품을 한 표에서 봅니다. 줄을 누르면 품목 카드가 열립니다.']; },
    inb: D => { if (!D.inb || !D.inb.has) return null; const L = D.inb.ls.filter(o => gap(D.today, o.d) <= (NX.f.idays || 14) && gap(D.today, o.d) >= 0), n = L.filter(o => o.st === 'none').length; return [n ? `입고 ${L.length}건 중 ${n}건은 검사 일지가 안 보입니다` : `입고 ${L.length}건 모두 검사 일지가 있습니다`]; },
    exp: D => { const f = NX.f; NX.f = {}; try { V.exp(D); } finally { NX.f = f; } return [`기한이 지난 것 ${D.xc.past}가지, 30일 안에 끝나는 것 ${D.xc.m1}가지`]; },
    plan: D => { const p = FAC && FAC.plan, n = p && (p.daily || []).find(x => x.d >= D.today && x.items && x.items.length); return n ? [`${n.d === D.today ? '오늘' : mdw(n.d)} ${n.items[0].nm} ${N(n.items[0].q)}박스${n.items.length > 1 ? ' 외 ' + (n.items.length - 1) + '가지' : ''}를 만들 차례입니다`] : null; },
    ship: D => { const s = shipDays().filter(x => x.date >= D.today && x.custs.length)[0]; return s ? [`${s.date === D.today ? '오늘' : mdw(s.date)} ${s.custs.length}곳에 ${N0(s.qty)}개가 나갑니다`] : ['잡힌 출고가 없습니다']; },
    cyc: D => [`이번에 셀 원료는 ${cyc(D).length}가지입니다`],
    audit: D => { const n = auditRows(D).filter(a => a.st === 'bad').length; return [n ? `심사 전에 보완할 것 ${n}가지` : '자료로 보이는 보완 사항이 없습니다']; },
    ana: D => { const R = abc(D), a = R.filter(r => r.g === 'A').length, w = R.filter(r => r.waste > 1).length; return [`원료 ${a}가지가 사용금액의 80%를 차지합니다`, `이 ${a}가지는 자주 세고 안전재고를 지킵니다. ${w ? `기한 안에 다 못 쓸 위험은 ${w}가지입니다.` : ''}`]; },
    recall: () => ['문제 원료 하나로 출고처까지 찾아봅니다']
  };
  const ga = s => { const m = String(s).replace(/\(.*?\)|\s*\d+$/g, '').trim(), c = m.charCodeAt(m.length - 1) - 0xAC00; return /\d$/.test(s) ? '이' : c >= 0 && c < 11172 && c % 28 ? '이' : '가'; };

  /* 생산일지 화면: 빈 안내 대신 여는 단추, 다음 생산 제안, 최근 생산 대조를 보여 준다 */
  function extra() {
    const on = NX.r === 'pnew' && !NX.own && !window._prodOld; document.documentElement.classList.toggle('nx-pn', on); const o = $q('#nxPx'); if (!on) { if (o) o.remove(); return; }
    const v = $q('main>section.view.on'); if (!v) return; const D = NX.d, F = D && D.F, pl = FAC && FAC.plan; const nd = pl && (pl.daily || []).filter(x => x.d >= TD() && x.items && x.items.length).slice(0, 4) || []; const rows = F && F.match && (F.match.rows || []).slice().sort((a, b) => a.date < b.date ? 1 : -1).slice(0, 14) || [];
    const ST = r => /^ok/.test(r.st) ? tag('g', '맞음') : r.st === 'diff' ? tag('o', '수량 다름') : r.st === 'kh_none' ? (gap(TD(), r.date) <= 3 ? tag('o', '일지 아직 없음') : tag('r', '일지에 없음')) : r.st === 'ec_none' ? tag('r', '전표에 없음') : tag('', '확인'); const el = o || document.createElement('div'); el.id = 'nxPx'; el.className = 'nxv';
    el.innerHTML = `<div class="nx-hero even"><section class="nx-pan nx-open"><h2>생산일지는 생산실 화면에서 씁니다</h2><p>태블릿, 키오스크와 같은 화면이고 같은 기록입니다.</p><button class="nx-now" data-fldopen="1">생산실 화면 열기</button><button class="nx-more" data-x2="pold">예전 입력 화면 보기</button></section>
<section class="nx-pan"><div class="nx-ch"><h2>다음에 만들 것 <small>제안이며 확정이 아닙니다</small></h2></div>${nd.map(x => `<div class="nx-day"><b>${x.d === TD() ? '오늘' : mdw(x.d)}</b><div>${E(x.items.map(i => i.nm + ' ' + i.q + '박스').join(', '))}</div></div>`).join('') || '<div class="nx-empty">생산 제안을 받는 중입니다.</div>'}</section></div>
<section class="nx-pan" style="margin-top:20px"><div class="nx-ch"><h2>최근 만든 것 <small>이카운트 전표와 K-HACCP 일지 대조</small></h2><div class="r"><button class="nx-b s" data-r="match">전체 대조 보기</button></div></div>${rows.length ? `<table class="nx-t m"><thead><tr><th>날짜</th><th>제품</th><th class="n">이카운트</th><th class="n">K-HACCP</th><th>대조</th></tr></thead><tbody>${rows.map(r => `<tr><td class="nw"><b>${mdw(r.date)}</b></td><td class="nm">${E(r.nm)}</td><td class="n" data-l="이카운트">${r.ec ? [r.ec.box ? N(r.ec.box) + '박스' : '', r.ec.ea ? N(r.ec.ea) + '낱개' : '', r.ec.kg ? N(r.ec.kg) + 'kg' : ''].filter(Boolean).join(' ') || '0' : '—'}</td><td class="n" data-l="K-HACCP">${r.kh && r.kh.qty != null ? N(r.kh.qty) + '개' : '—'}</td><td data-l="대조">${ST(r)}</td></tr>`).join('')}</tbody></table>` : '<div class="nx-empty">자료를 모으고 있습니다.</div>'}</section>`;
    if (!o || o.parentNode !== v) v.appendChild(el);
  }

  const STF = { '': x => true, act: x => x.lv === 'r' || x.lv === 'o', short: x => /부족|나가면|아래|일치 남음|재고 없음|실물 안 셈/.test(x.why) && x.lv !== 's' && x.lv !== 'g', exp: x => x.exp != null && x.exp <= 90 && (x.sys > 0 || x.phys > 0) || x.why === '소비기한 지남', neg: x => x.neg, idle: x => x.k === 'raw' && x.idle && x.sys > 0 };
  V.all = D => {
    const f = NX.f; const cat = f.cat || '', st = f.st || '', q = (f.q || '').toLowerCase().replace(/\s/g, ''); let L = D.items.filter(x => !cat || x.cat === cat); const base = L; if (!f.zero && !st) L = L.filter(x => !x.zero); L = L.filter(STF[st] || STF['']); if (q) L = L.filter(x => (x.nm + x.code + x.ven).toLowerCase().replace(/\s/g, '').indexOf(q) >= 0);
    const o = { r: 0, o: 1, g: 2, s: 3 }; const so = f.so || 'risk'; L = L.slice().sort((a, b) => so === 'nm' ? a.nm.localeCompare(b.nm, 'ko') : so === 'days' ? (a.days == null ? 1e9 : a.days) - (b.days == null ? 1e9 : b.days) : so === 'exp' ? (a.exp == null ? 1e9 : a.exp) - (b.exp == null ? 1e9 : b.exp) : (o[a.lv] - o[b.lv]) || ((a.days == null ? 1e9 : a.days) - (b.days == null ? 1e9 : b.days)));
    const n = k => base.filter(STF[k]).length; const c = (k, t, cl) => `<button class="nx-chip ${cl || ''}${st === k ? ' on' : ''}" data-f='{"st":"${k}"}'>${t}${k ? `<b>${n(k)}</b>` : ''}</button>`;
    const ct = ['', '원료', '생지', '완제품'].map(k => `<button class="nx-chip${cat === k ? ' on' : ''}" data-f='{"cat":"${k}"}'>${k || '모두'}<b>${D.items.filter(x => (!k || x.cat === k) && !x.zero).length}</b></button>`).join('');
    const row = x => { const ph = x.k === 'raw' ? (x.cnt ? KG(x.cnt.q) : '') : x.phys == null ? '' : N(x.phys) + x.unit; const pd = x.k === 'raw' ? (x.cnt ? mdw(x.cnt.d) : '세지 않음') : D.sn ? mdw(D.sn.date) : '';
      const ss = x.ss ? (x.unit === 'g' ? KG(x.ss) : N(x.ss) + x.unit) : '<span class="sub">없음</span>';
      return `<tr data-it="${E(x.k + '|' + (x.id || x.code))}"><td class="nm">${E(x.nm)}<small>${E(x.cat)}${x.ven ? ' · ' + E(nmc(x.ven)) : ''}</small></td><td data-l="상태">${tag(x.lv === 's' ? '' : x.lv, x.why)}</td><td class="n" data-l="전산"><b class="${x.neg ? 'red' : ''}">${Q(x)}</b>${QP(x) ? ` <span class="sub">${QP(x)}</span>` : ''}</td><td class="n" data-l="실물">${ph ? `<b>${ph}</b> ` : ''}<span class="sub">${pd}</span></td><td class="n" data-l="안전재고">${ss}</td><td class="n" data-l="나갈 예정">${x.out ? N(x.out) + x.unit : '<span class="sub">—</span>'}</td><td class="n" data-l="며칠치">${x.days == null ? '<span class="sub">—</span>' : `${x.neg && x.k === 'raw' ? '<span class="sub">—</span>' : `<b class="${x.days < 7 ? 'red' : x.days < 14 ? 'org' : ''}">${N0(Math.max(0, x.days))}일</b><span class="nx-mb21"><i class="${x.days < 7 ? 'r' : x.days < 14 ? 'o' : ''}" style="width:${Math.min(100, Math.max(3, x.days / 30 * 100))}%"></i></span>`}`}</td><td class="n" data-l="소비기한">${x.expd ? `<b class="${x.exp < 0 ? 'red' : x.exp <= 30 ? 'org' : ''}">${DD(x.exp)}</b>` : '<span class="sub">—</span>'}</td></tr>`; };
    const sy = syncState();
    return `${sy.lv === 'r' ? `<div class="nx-note">이카운트 재고를 마지막으로 확인한 때가 ${hm(sy.at)}입니다. 그 뒤의 입고와 생산은 전산 숫자에 아직 없습니다.</div>` : ''}<div class="nx-chips" style="margin-bottom:8px">${ct}<input class="nx-in" id="nxAq" placeholder="품목·거래처·코드" value="${E(f.q || '')}" style="width:220px;margin-left:auto" aria-label="표에서 찾기"></div>
<div class="nx-chips" style="margin-bottom:12px">${c('', '전체 상태')}${c('act', '조치 필요', 'r')}${c('short', '부족', 'r')}${c('exp', '소비기한 90일 안', 'o')}${c('neg', '전산 마이너스', 'o')}${c('idle', '안 쓰는 원료')}<label class="sm" style="margin-left:auto;display:flex;gap:7px;align-items:center;min-height:42px;cursor:pointer"><input type="checkbox" id="nxZero" ${f.zero ? 'checked' : ''} style="width:20px;height:20px;accent-color:#8B5A35">재고 0도 보기</label></div>
<div class="nx-tw"><table class="nx-t m"><thead><tr><th class="so" data-f='{"so":"nm"}'>품목${so === 'nm' ? ' ▾' : ''}</th><th class="so" data-f='{"so":"risk"}'>상태${so === 'risk' ? ' ▾' : ''}</th><th class="n">전산 (이카운트)</th><th class="n">실물 (센 날)</th><th class="n">안전재고</th><th class="n">나갈 예정</th><th class="n so" data-f='{"so":"days"}'>며칠치${so === 'days' ? ' ▾' : ''}</th><th class="n so" data-f='{"so":"exp"}'>소비기한${so === 'exp' ? ' ▾' : ''}</th></tr></thead><tbody>${L.map(row).join('') || '<tr><td colspan="8"><div class="nx-empty">조건에 맞는 품목이 없습니다.</div></td></tr>'}</tbody></table></div>
<div class="nx-src">${L.length}가지 표시. 「며칠치」는 최근 28일 평균 사용량으로 나눈 값(생지·완제품은 평소 판매 속도)입니다. 「나갈 예정」은 확정 주문 3주치로, 주력 제품만 나옵니다. 원료 소비기한은 구매 적요로 계산한 추정입니다.</div>${asof(D)}`;
  };

  /* 사람이 적어 둔 기한은 지났는데 입고 기록 추정은 안 지난 원료 */
  function hand(D) { try { const cw = curWeek(); return D.raw.map(x => { const ed = expiryOf(x.code, cw); return { x, ed, n: ed ? gap(ed, D.today) : null }; }).filter(h => h.n != null && h.n < 0 && h.x.sys > 0 && !(h.x.exp != null && h.x.exp < 0)); } catch (e) { return []; } }
  V.exp = D => {
    const R = []; D.raw.forEach(x => (x.rem || []).forEach(l => { if (!(l.g > 1)) return; const pk = x.pk; R.push({ k: 'raw', it: 'raw|' + x.code, nm: x.nm, cat: '원료', ed: l.k === 'exp' ? l.ed : '', n: l.k === 'exp' ? gap(l.ed, D.today) : null, q: KG(l.g) + (pk ? ' (' + N(l.g / pk.g) + pk.u + ')' : ''), src: l.over ? '구매 기록보다 재고가 많음' : l.pd ? mdw(l.pd) + ' 입고 · ' + nmc(l.c) : '', w: l.k === 'mfg' ? '제조일 ' + l.ed : l.k === 'exp' ? '' : '기한 안 적힘' }); }));
    hand(D).forEach(h => R.push({ k: 'raw', it: 'raw|' + h.x.code, nm: h.x.nm, cat: '원료', ed: h.ed, n: h.n, q: '확인 필요', src: '실사 화면에 적어 둔 기한 · ' + (h.x.expd ? '입고 기록으로는 ' + h.x.expd.replace(/-/g, '.') : '입고 기록에 기한 없음'), hand: 1 }));
    const sn = D.sn && D.sn.expiry || {}; ['expired', 'near', 'defect'].forEach(t => (sn[t] || []).forEach(e => { const nm = e.name || e.n || e.item || ''; if (!nm) return; const ed = expOf(e), it = D.fin.find(x => x.nm === nm); const q = [e.box ? e.box + '박스' : '', e.bag ? e.bag + '봉' : '', e.each ? e.each + '낱개' : ''].filter(Boolean).join(' ') || '—'; R.push({ k: 'fin', it: it ? 'fin|' + it.id : '', nm, cat: it ? it.cat : '완제품', ed, n: ed ? gap(ed, D.today) : null, q, src: t === 'defect' ? '비상품' : '', w: ed ? '' : '기한 안 적힘', plan: e.plan || e.action || e.memo || '', df: t === 'defect', past: t === 'expired' }); }));
    const b = r => r.df ? 'df' : r.n == null ? (r.past ? 'past' : 'no') : r.n < 0 ? 'past' : r.n <= 30 ? 'm1' : r.n <= 90 ? 'm3' : 'ok'; const f = NX.f; const ex = f.ex || '', bk = f.bk || ''; let L = R.filter(r => !ex || r.k === ex); const cn = k => L.filter(r => b(r) === k).length; const cs = { past: cn('past'), m1: cn('m1'), m3: cn('m3'), ok: cn('ok'), no: cn('no'), df: cn('df') }; D.xc = cs; if (bk) L = L.filter(r => b(r) === bk);
    const od = { past: 0, m1: 1, m3: 2, no: 3, df: 4, ok: 5 }; L.sort((a, c) => (od[b(a)] - od[b(c)]) || ((a.n == null ? 1e9 : a.n) - (c.n == null ? 1e9 : c.n)));
    const ch = (k, t, cl) => `<button class="nx-chip ${cl || ''}${bk === k ? ' on' : ''}" data-f='{"bk":"${bk === k ? '' : k}"}'>${t}<b>${cs[k]}</b></button>`; const TG = { past: ['r', '지남'], m1: ['o', '30일 안'], m3: ['o', '90일 안'], ok: ['g', '여유'], no: ['', '확인 필요'], df: ['', '비상품'] };
    return `<div class="nx-chips" style="margin-bottom:12px">${[['', '모두'], ['raw', '원료'], ['fin', '생지·완제품']].map(([k, t]) => `<button class="nx-chip${ex === k ? ' on' : ''}" data-f='{"ex":"${k}"}'>${t}</button>`).join('')}<span style="width:16px"></span>${ch('past', '지남', 'r')}${ch('m1', '30일 안', 'o')}${ch('m3', '90일 안', 'o')}${ch('ok', '여유')}${ch('no', '확인 필요')}${ch('df', '비상품')}</div>
<div class="nx-tw"><table class="nx-t m"><thead><tr><th>구분</th><th>품목</th><th class="n">남은 날</th><th>소비기한</th><th class="n">남은 양</th><th>입고 · 조치</th></tr></thead><tbody>${L.map(r => { const t = TG[b(r)]; return `<tr ${r.it ? `data-it="${E(r.it)}"` : ''}><td>${tag(t[0], t[1])}</td><td class="nm">${E(r.nm)}<small>${E(r.cat)}</small></td><td class="n" data-l="남은 날"><b class="${t[0] === 'r' ? 'red' : t[0] === 'o' ? 'org' : ''}">${r.n == null ? '—' : DD(r.n)}</b></td><td class="nw" data-l="소비기한">${r.ed ? r.ed.replace(/-/g, '.') : `<span class="sub">${E(r.w || '—')}</span>`}</td><td class="n" data-l="남은 양">${E(r.q)}</td><td data-l="입고·조치">${E(r.plan || r.src)}${b(r) === 'past' && r.k === 'fin' && !r.plan ? '<span class="org">조치 계획 없음</span>' : ''}</td></tr>`; }).join('') || '<tr><td colspan="6"><div class="nx-empty">해당하는 품목이 없습니다.</div></td></tr>'}</tbody></table></div>
<div class="nx-src">원료의 남은 양은 최근에 산 것부터 남아 있다고 보고 나눈 추정입니다. 사람이 적어 둔 기한이 이미 지났으면 추정과 달라도 함께 보입니다. 실제 포장의 소비기한을 확인하고 정리해 주세요.</div>${asof(D)}`;
  };

  V.inb = D => {
    const I_ = D.inb; if (!I_) return '<div class="nx-card nx-empty">구매 전표 자료를 아직 받지 못했습니다.</div>'; const dy = NX.f.idays || 14; const L = I_.ls.filter(o => gap(D.today, o.d) <= dy && gap(D.today, o.d) >= 0); const no = L.filter(o => o.st === 'none').length, ex = L.filter(o => o.no).length; const f = NX.f.ist || ''; const S_ = L.filter(o => !f || (f === 'none' ? o.st === 'none' : o.no));
    let po = []; try { po = (S.rbuy && S.rbuy.po || []).filter(p => p.status === 'sent').map(p => ({ s: p.sup, d: p.due })); } catch (e) {}
    return `<div class="nx-g4"><div><span>최근 ${dy}일 입고</span><b>${L.length}<small>건</small></b><em>거래처·날짜 기준</em></div><div><span>검사 일지 있음</span><b class="grn">${L.length - no}<small>건</small></b><em>앞뒤 2일 안 일지 포함</em></div><div><span>일지 안 보임</span><b class="${no ? 'red' : ''}">${no}<small>건</small></b><em>쓰지 않았는지 확인</em></div><div><span>소비기한 안 적힘</span><b class="${ex ? 'org' : ''}">${ex}<small>건</small></b><em>구매 적요에 적기</em></div></div>
${po.length ? `<div class="nx-note">입고 확인을 누르지 않은 발주 ${po.length}건: ${po.map(p => E(p.s) + (p.d ? ' ' + mdw(p.d) + ' 예정' : '')).join(', ')} <button class="nx-b s" data-r="calc" style="margin-left:8px">발주 기록 보기</button></div>` : ''}
<div class="nx-chips" style="margin-bottom:12px">${[[14, '2주'], [31, '한 달'], [92, '석 달']].map(([n, t]) => `<button class="nx-chip${dy === n ? ' on' : ''}" data-f='{"idays":${n}}'>${t}</button>`).join('')}<span style="width:16px"></span>${[['', '모두'], ['none', '일지 안 보임'], ['no', '소비기한 안 적힘']].map(([k, t]) => `<button class="nx-chip${f === k ? ' on' : ''}" data-f='{"ist":"${k}"}'>${t}</button>`).join('')}<button class="nx-b p" data-r="insp" style="margin-left:auto">입고검사 쓰기</button></div>
<div class="nx-tw"><table class="nx-t m"><thead><tr><th>입고일</th><th>거래처</th><th>들어온 원료</th><th>검사 일지</th><th>차량온도</th><th>검사자</th><th>소비기한</th></tr></thead><tbody>${S_.map(o => { const e = o.e; const vt = e ? [...new Set((e.items || []).map(i => i.vehicleTemp).concat(e.vehicleTemp).filter(v => v !== '' && v != null))].slice(0, 2).join(', ') : ''; return `<tr data-go="${e ? 'insplist' : 'insp'}"><td class="nw"><b>${mdw(o.d)}</b></td><td class="nm">${E(nmc(o.v) || '거래처 없음')}</td><td data-l="원료">${E(o.it.slice(0, 3).map(i => i.nm + ' ' + (i.n ? N(i.n) + (i.w >= 100 ? '개' : '') : KG(i.g))).join(', '))}${o.it.length > 3 ? ` 외 ${o.it.length - 3}` : ''}</td><td data-l="검사 일지">${o.st === 'ok' ? tag('g', '있음') : o.st === 'near' ? tag('g', mdw(e.date) + ' 일지') : o.st === 'none' ? tag('r', '안 보임') : tag('', '확인 중')}</td><td class="nw" data-l="차량온도">${vt ? E(vt) + '℃' : e ? '<span class="org">안 적힘</span>' : '—'}</td><td class="nw" data-l="검사자">${e ? E(e.checker || '') || '<span class="org">안 적힘</span>' : '—'}</td><td data-l="소비기한">${o.no ? `<span class="org">${o.no}가지 안 적힘</span>` : '적힘'}</td></tr>`; }).join('') || '<tr><td colspan="7"><div class="nx-empty">해당하는 입고가 없습니다.</div></td></tr>'}</tbody></table></div>
<div class="nx-src">이카운트 구매 전표(원료 ${Object.keys(D.F.rawledger.items).length}가지, ${E(I_.asOf)} 기준)와 이 기기에 받은 입고검사 일지 ${D.insp ? D.insp.length : 0}건을 거래처 이름과 날짜로 맞췄습니다. 이름이 다르게 적히면 「안 보임」으로 나올 수 있으니 일지 모음에서 한 번 더 확인해 주세요.</div>`;
  };

  V.plan = D => {
    const p = FAC && FAC.plan; if (!p) return '<div class="nx-card nx-empty">생산 계획 자료를 아직 받지 못했습니다.</div>'; const lv = { red: 'r', amber: 'o', green: 'g' }; const vw = NX.f.pv || 'item'; const dg = p.dough || {}; const dly = (p.daily || []).filter(x => x.d >= D.today);
    const nd = dly.find(x => x.items && x.items.length);
    return `<div class="nx-g4"><div><span>다음 생산 제안</span><b style="font-size:20px">${nd ? E(mdw(nd.d)) : '없음'}</b><em>${nd ? E(nd.items.map(x => x.nm + ' ' + x.q + '박스').join(', ')) : ''}</em></div><div><span>이번 주 제안</span><b>${N(p.sum && p.sum.w0)}<small>박스</small></b><em>${E(p.weeks && p.weeks[0] && p.weeks[0].label || '')}</em></div><div><span>다음 주 제안</span><b>${N(p.sum && p.sum.w1)}<small>박스</small></b><em>${E(p.weeks && p.weeks[1] && p.weeks[1].label || '')}</em></div><div><span>200생지 실물</span><b class="${dg.phys < dg.min ? 'red' : ''}">${N(dg.phys)}<small>봉</small></b><em>${dg.min ? '최소 ' + N(dg.min) + '봉 · ' : ''}발주 제안 ${N(p.sum && p.sum.doughOrder)}봉</em></div></div>
<div class="nx-chips" style="margin-bottom:12px">${[['item', '제품별'], ['day', '날짜별']].map(([k, t]) => `<button class="nx-chip${vw === k ? ' on' : ''}" data-f='{"pv":"${k}"}'>${t}</button>`).join('')}<button class="nx-b" data-r="safety" style="margin-left:auto">안전재고 점검 보기</button><button class="nx-b" data-r="calc">원료가 되는지 계산</button></div>
${vw === 'item' ? `<div class="nx-tw"><table class="nx-t"><thead><tr><th>제품</th><th class="n">지금 쓸 수 있는 양</th>${(p.weeks || []).map(w => `<th class="n">${E(w.label)}<br><span style="font-weight:500">만들 양 → 주말 재고</span></th>`).join('')}</tr></thead><tbody>${(p.items || []).map(x => `<tr><td class="nm">${E(x.nm)}</td><td class="n"><b>${N(x.avail)}</b>박스</td>${x.w.map(w => `<td class="n">${w.prod ? `<b class="${w.lv === 'red' ? 'red' : ''}">${N(w.prod)}</b>` : w.sug ? `<span class="${w.lv === 'red' ? 'red' : 'sub'}">미룸</span>` : '<span class="sub">0</span>'} <span class="sub">→ ${N(w.end)}</span>${w.big ? ` ${tag('o', '큰 주문')}` : ''}</td>`).join('')}</tr>`).join('')}</tbody></table></div>` : `<div class="nx-tw"><table class="nx-t"><thead><tr><th>날짜</th><th>만들 것</th><th>이유</th><th class="n">200생지</th></tr></thead><tbody>${dly.map(x => `<tr><td class="nw"><b>${mdw(x.d)}</b></td><td>${x.items && x.items.length ? `<b>${E(x.items.map(i => i.nm + ' ' + i.q + '박스').join(', '))}</b>` : '<span class="sub">제안 없음</span>'}</td><td class="sub">${E(x.label || '')}</td><td class="n">${x.dough ? N(x.dough) + '봉' : '—'}</td></tr>`).join('')}</tbody></table></div>`}
<div class="nx-src">빨강은 만들지 않으면 그 주에 모자라는 품목입니다. ${E(p.rule || '')}<br>계산 ${E(p.built || '')} · 실물 ${E(p.stockAt || '')} (${E(p.stockBy || '')})</div>`;
  };

  V.ship = D => {
    const ds = shipDays().filter(x => x.date >= D.today || x.custs.length); const o9 = D.F && D.F.orders9; const cur = NX.f.sd && ds.some(x => x.date === NX.f.sd) ? NX.f.sd : ((ds.find(x => x.date >= D.today && x.custs.length) || ds[0] || {}).date); const c = ds.find(x => x.date === cur);
    const cols = o9 && o9.cols || [], od = o9 && o9.days || [], fut = od.filter(x => x.d >= D.today); const use = cols.filter(k => fut.some(x => x.cells[k.k] && x.cells[k.k].box));
    return `<div class="nx-chips" style="margin-bottom:12px">${ds.filter(x => x.custs.length || x.date === D.today).map(x => `<button class="nx-chip${x.date === cur ? ' on' : ''}" data-f='{"sd":"${x.date}"}'>${x.date === D.today ? '오늘 ' : ''}${mdw(x.date)}<b>${x.custs.length}곳</b></button>`).join('')}<button class="nx-b p" data-r="sale" style="margin-left:auto">판매 입력</button></div>
<div class="nx-2" style="grid-template-columns:minmax(0,1.25fr) minmax(0,1fr)"><div class="nx-card"><div class="nx-ch"><h2>${c ? mdw(c.date) : ''} 나갈 곳 <small>${c ? c.custs.length + '곳 · ' + N0(c.qty) + '개' : ''}</small></h2></div>${c && c.custs.length ? `<table class="nx-t m"><thead><tr><th>거래처</th><th>주요 품목</th><th class="n">수량</th></tr></thead><tbody>${c.custs.map(u => `<tr><td class="nm">${E(u.name)}<small>${E(u.region || '')}${u.noAddr ? ' · 주소 확인' : ''}</small></td><td>${E((u.top || []).map(nmc).join(', '))}${u.kinds > (u.top || []).length ? ` 외 ${u.kinds - u.top.length}` : ''}</td><td class="n" data-l="수량"><b>${N0(u.qty)}</b></td></tr>`).join('')}</tbody></table>` : '<div class="nx-empty">출고 전표가 없습니다.</div>'}</div>
<div class="nx-card"><div class="nx-ch"><h2>주력 제품 4주 <small>박스</small></h2></div>${use.length ? `<div style="overflow:auto"><table class="nx-t"><thead><tr><th>날짜</th>${use.map(k => `<th class="n">${E(k.nm)}</th>`).join('')}</tr></thead><tbody>${fut.map(x => `<tr><td class="nw"><b>${mdw(x.d)}</b></td>${use.map(k => { const v = x.cells[k.k]; return `<td class="n" ${v ? `title="${E((v.lines || []).map(l => l.c + ' ' + l.q).join(', '))}"` : ''}>${v && v.box ? `<b class="${v.box >= 50 ? 'org' : ''}">${N(v.box)}</b>` : '<span class="sub">·</span>'}</td>`; }).join('')}</tr>`).join('')}</tbody></table></div><div class="nx-src">50박스 이상은 주황으로 표시합니다. 숫자에 마우스를 올리면 거래처가 나옵니다.</div>` : '<div class="nx-empty">앞으로 잡힌 주력 제품 출고가 없습니다.</div>'}</div></div>
<div class="nx-src">이카운트 판매 전표 기준입니다. 자료를 만든 때 ${E(FAC && FAC.delivery && FAC.delivery.updated || (o9 && o9.built) || '')} · 배송 코스와 기사 화면은 내동선에서 봅니다.</div>`;
  };

  /* 원료 분석: 90일 사용금액으로 등급을 매긴다. 금액은 화면에 내지 않고 비중(%)만 보여 준다. */
  const price = c => { try { const m = S.master && S.master.items && S.master.items[c]; return m && Number(m.price) > 0 ? Number(m.price) : 0; } catch (e) { return 0; } };
  function abc(D) {
    if (D.abc) return D.abc; const T = D.today, fr = add(T, -90); const R = D.raw.filter(x => x.row).map(x => { const mv = x.row.I.mv; let u = 0, ld = ''; const ds = new Set(); mv.forEach(m => { if (m.t === 'use' && m.g > 0) { if (m.d > fr) { u += m.g; ds.add(m.d); } if (m.d > ld) ld = m.d; } }); let sum = 0, n = 0; for (let i = 0; i <= 90; i += 7) { const d = add(T, -i); let b = x.row.I.open; for (const m of mv) { if (m.d > d) break; b = m.bal; } sum += Math.max(0, b); n++; } const pr = price(x.code), av = sum / n; const rem = (x.rem || []).filter(l => l.k === 'exp').slice().sort((a, b) => a.ed < b.ed ? -1 : 1); let cum = 0, waste = 0, we = ''; const day = u / 90; rem.forEach(l => { const dd = gap(l.ed, T); if (dd < 0) return; const can = Math.max(0, day * dd - cum); const w = Math.max(0, l.g - can); if (w > 1) { waste += w; if (!we) we = l.ed; } cum += l.g - w; }); return { x, u, ld, dn: ds.size, val: u * pr, pr, av, turn: av > 0 ? u / av * (365 / 90) : null, dos: day > 0 ? Math.max(0, x.sys) / day : null, waste: u > 0 ? waste : 0, we }; });
    const tot = R.reduce((a, r) => a + r.val, 0) || 1; let c = 0; R.sort((a, b) => b.val - a.val).forEach(r => { r.sh = r.val / tot * 100; r.g = r.val > 0 ? (c < 80 ? 'A' : c < 95 ? 'B' : 'C') : (r.u > 0 ? '?' : '-'); c += r.sh; }); D.abc = R; return R;
  }
  V.ana = D => {
    const R = abc(D); const sel = NX.f.av || 'abc'; const dead = R.filter(r => r.x.sys > 1 && (!r.ld || gap(D.today, r.ld) > 45)), ws = R.filter(r => r.waste > 1), hv = R.filter(r => r.dos != null && r.dos > 90 && r.x.sys > 0); const acc = Object.keys(S.ssSaved || {}).filter(d => Object.keys(S.ssSaved[d] || {}).length).sort().map(d => { const v = Object.values(S.ssSaved[d]).filter(x => x && x.e != null && !isNaN(x.e) && !isNaN(x.q)); const ok = v.filter(x => Math.abs(x.q - x.e) <= Math.max(50, Math.abs(x.e) * .02)).length; const de = v.reduce((a, x) => a + Math.abs(x.q - x.e), 0), se = v.reduce((a, x) => a + Math.abs(x.e), 0); return { d, n: v.length, ok, p: v.length ? Math.round(ok / v.length * 100) : 0, dv: se ? de / se * 100 : 0 }; });
    const A = R.filter(r => r.g === 'A'); const turnAll = (() => { let u = 0, a = 0; R.forEach(r => { u += r.val; a += r.av * r.pr; }); return a ? u / a * (365 / 90) : null; })();
    const gt = g => tag(g === 'A' ? 'a' : g === 'B' ? 'b' : '', g === '-' ? '안 씀' : g === '?' ? '단가 없음' : g + '등급');
    const T1 = { abc: () => `<table class="nx-t"><thead><tr><th>등급</th><th>원료</th><th class="n">사용 비중</th><th style="width:20%"></th><th class="n">90일 사용</th><th class="n">지금 재고</th><th class="n">며칠치<br><span style="font-weight:500">90일 평균으로</span></th><th class="n">연간 회전</th><th class="n">쓴 날</th></tr></thead><tbody>${R.map(r => `<tr data-it="raw|${E(r.x.code)}"><td>${gt(r.g)}</td><td class="nm">${E(r.x.nm)}</td><td class="n"><b>${r.val ? r.sh.toFixed(1) + '%' : '—'}</b></td><td><div class="nx-bar"><i class="${r.g === 'A' ? 'a' : 'b'}" style="width:${Math.min(100, r.sh / (R[0].sh || 1) * 100)}%"></i></div></td><td class="n">${r.u ? KG(r.u) : '—'}</td><td class="n ${r.x.neg ? 'red' : ''}">${KG(r.x.sys)}</td><td class="n">${r.dos == null ? '—' : `<b class="${r.dos < 14 ? 'org' : ''}">${N0(r.dos)}일</b>`}</td><td class="n">${r.turn == null || !r.u ? '—' : r.turn.toFixed(1) + '번'}</td><td class="n">${r.dn || '—'}</td></tr>`).join('')}</tbody></table>`,
      waste: () => `<table class="nx-t"><thead><tr><th>원료</th><th class="n">못 쓰고 남을 양(추정)</th><th>가장 빠른 기한</th><th class="n">지금 재고</th><th class="n">며칠치</th><th>할 일</th></tr></thead><tbody>${ws.sort((a, b) => a.we < b.we ? -1 : 1).map(r => `<tr data-it="raw|${E(r.x.code)}"><td class="nm">${E(r.x.nm)}</td><td class="n"><b class="red">${KG(r.waste)}</b></td><td class="nw">${r.we.replace(/-/g, '.')} <span class="sub">${DD(gap(r.we, D.today))}</span></td><td class="n">${KG(r.x.sys)}</td><td class="n">${N0(r.dos)}일</td><td>먼저 쓰고, 다음 발주를 줄이기</td></tr>`).join('') || '<tr><td colspan="6"><div class="nx-empty">지금 쓰는 속도라면 기한 안에 다 쓸 수 있습니다.</div></td></tr>'}</tbody></table>`,
      dead: () => `<table class="nx-t"><thead><tr><th>원료</th><th class="n">묶인 재고</th><th>마지막으로 쓴 날</th><th>소비기한</th><th>거래처</th></tr></thead><tbody>${dead.sort((a, b) => b.x.sys - a.x.sys).map(r => `<tr data-it="raw|${E(r.x.code)}"><td class="nm">${E(r.x.nm)}</td><td class="n"><b>${KG(r.x.sys)}</b></td><td>${r.ld ? mdw(r.ld) + ` <span class="sub">${gap(D.today, r.ld)}일 전</span>` : '<span class="sub">8/31 이후 쓴 기록 없음</span>'}</td><td>${r.x.expd ? r.x.expd.replace(/-/g, '.') : '<span class="sub">안 적힘</span>'}</td><td>${E(nmc(r.x.ven)) || '—'}</td></tr>`).join('') || '<tr><td colspan="5"><div class="nx-empty">없습니다.</div></td></tr>'}</tbody></table>`,
      acc: () => `<table class="nx-t"><thead><tr><th>실사한 날</th><th class="n">센 원료</th><th class="n">맞은 원료</th><th class="n">정확도</th><th style="width:26%"></th><th class="n">차이 비율</th></tr></thead><tbody>${acc.slice().reverse().map(a => `<tr><td class="nw"><b>${a.d.slice(0, 4)}. ${mdw(a.d)}</b></td><td class="n">${a.n}</td><td class="n">${a.ok}</td><td class="n"><b class="${a.p >= 90 ? 'grn' : 'org'}">${a.p}%</b></td><td><div class="nx-bar"><i class="${a.p >= 90 ? '' : 'o'}" style="width:${a.p}%"></i></div></td><td class="n">${a.dv.toFixed(1)}%</td></tr>`).join('') || '<tr><td colspan="6"><div class="nx-empty">실사 기록이 없습니다.</div></td></tr>'}</tbody></table>` };
    return `<div class="nx-g4"><div><span>A등급 원료</span><b>${A.length}<small>가지</small></b><em>사용금액의 약 80%</em></div><div><span>원료 연간 회전</span><b>${turnAll == null ? '—' : turnAll.toFixed(1)}<small>번</small></b><em>90일 사용 기준</em></div><div><span>기한 안에 못 쓸 위험</span><b class="${ws.length ? 'red' : ''}">${ws.length}<small>가지</small></b><em>지금 쓰는 속도로 계산</em></div><div><span>90일치 넘게 가진 원료</span><b class="${hv.length ? 'org' : ''}">${hv.length}<small>가지</small></b><em>안 쓰는 원료 ${dead.length}가지 별도</em></div></div>
<div class="nx-chips" style="margin-bottom:12px">${[['abc', '중요도 (ABC)'], ['waste', '못 쓰고 남을 원료'], ['dead', '안 쓰는 원료'], ['acc', '실사 정확도']].map(([k, t]) => `<button class="nx-chip${sel === k ? ' on' : ''}" data-f='{"av":"${k}"}'>${t}</button>`).join('')}</div><div class="nx-tw">${T1[sel]()}</div>
<div class="nx-src">${{ abc: '사용금액 = 최근 90일 사용량 × 기준 단가. 큰 것부터 더해 80%까지 A, 95%까지 B, 나머지 C입니다. 연간 회전 = 90일 사용량 ÷ 주 단위로 본 평균 재고 × (365÷90). 반죽에 쓰는 원료 중 전표에 소모가 안 잡힌 것은 낮게 나옵니다.', waste: '최근 90일 하루 평균 사용량으로, 기한이 빠른 입고분부터 쓴다고 보고 계산했습니다. 한 번에 많이 쓰는 원료는 실제와 다를 수 있습니다.', dead: '45일 넘게 사용 기록이 없는 원료입니다. 원장은 2026-08-31부터 있습니다.', acc: '맞음 = 전산과의 차이가 2% 또는 50g 안. 차이 비율 = 차이 합계 ÷ 전산 합계.' }[sel]}</div>${asof(D)}`;
  };

  const CY = () => Object.assign({ A: 7, B: 14, C: 30 }, LS('nx_cycle_v1') || {});
  function cyc(D) {
    const cy = CY(), T = D.today; return abc(D).map(r => { const x = r.x, g = /[ABC]/.test(r.g) ? r.g : 'C', L = x.cnt, late = L ? gap(T, L.d) - cy[g] : null; const why = []; let s = 0; if (x.neg) { why.push('전산이 마이너스'); s += 100; } if (!L) { why.push('최근 실사 기록 없음'); s += 40; } else if (late >= 0) { why.push(late ? `셀 때가 ${late}일 지남` : '셀 차례'); s += 30 + Math.min(late, 40); } if (x.exp != null && x.exp < 0 && x.sys > 0) { why.push('소비기한 지난 입고분'); s += 50; } if (x.saf && (x.saf.judge === '부족' || x.saf.judge === '확인 필요')) { why.push('부족 판정 확인'); s += 45; } if (L && L.e && Math.abs(L.q - L.e) > Math.max(50, Math.abs(L.e) * .02)) { why.push('지난번 차이 큼'); s += 25; } s += { A: 20, B: 10, C: 0 }[g]; return { r, x, g, why, s, L }; }).filter(o => o.why.length && !(o.x.zero && !o.x.neg)).sort((a, b) => b.s - a.s);
  }
  V.cyc = D => {
    const L = cyc(D), cy = CY(), lc = lastAcc(); let nf = D.today; while (P(nf).getDay() !== 5) nf = add(nf, 1);
    return `<div class="nx-g4 nx-np"><div><span>다음 실사일</span><b style="font-size:22px">${nf === D.today ? '오늘' : mdw(nf)}</b><em>${isH(nf) ? '휴일이라 날짜를 정해 주세요' : '매주 금요일'}</em></div><div><span>이번에 셀 원료</span><b>${L.length}<small>가지</small></b><em>A등급 ${L.filter(o => o.g === 'A').length}가지</em></div><div><span>지난 실사</span><b style="font-size:22px">${lc ? mdw(lc.d) : '없음'}</b><em>${lc ? lc.n + '가지 셈' : ''}</em></div><div><span>지난 정확도</span><b class="${lc && lc.pct >= 90 ? 'grn' : 'org'}">${lc ? lc.pct + '<small>%</small>' : '—'}</b><em>차이 2% 또는 50g 안</em></div></div>
<div class="nx-chips nx-np" style="margin-bottom:12px"><span class="sm">세는 간격</span>${['A', 'B', 'C'].map(k => `<label class="sm" style="display:flex;align-items:center;gap:6px">${k}등급 <input class="nx-in" type="number" min="1" max="120" data-cy="${k}" value="${cy[k]}" style="width:72px">일</label>`).join('')}<button class="nx-b" data-x2="print" style="margin-left:auto">${I.print}실사지 인쇄</button><button class="nx-b p" data-r="phys">실사 입력</button></div>
<div class="nx-pr"><h2>원료 실사지 · ${D.today.replace(/-/g, '.')}</h2><p style="margin:4px 0 10px">센 사람: ________________ 확인: ________________</p></div>
<div class="nx-tw"><table class="nx-t"><thead><tr><th>순서</th><th>원료</th><th>등급</th><th class="nx-np">왜 세나</th><th class="n nx-np">전산</th><th>지난 실사</th><th class="n">용기 무게</th><th class="n">미개봉 개수</th><th class="n">쓰던 무게(g)</th></tr></thead><tbody>${L.map((o, i) => { let tr = null; try { const m = S.master.items[o.x.code]; tr = m && m.tare; } catch (e) {} return `<tr data-it="raw|${E(o.x.code)}"><td>${i + 1}</td><td class="nm">${E(o.x.nm)}<small>${E(nmc(o.x.ven))}</small></td><td>${tag(o.g === 'A' ? 'a' : o.g === 'B' ? 'b' : '', o.g)}</td><td class="nx-np">${E(o.why.join(', '))}</td><td class="n nx-np ${o.x.neg ? 'red' : ''}">${KG(o.x.sys)}</td><td class="nw">${o.L ? mdw(o.L.d) : '—'}</td><td class="n">${tr ? N0(tr) + 'g' : '<span class="sub">확인 필요</span>'}</td><td class="n" style="min-width:90px;border-left:1px solid #E5DBD3"></td><td class="n" style="min-width:110px;border-left:1px solid #E5DBD3"></td></tr>`; }).join('') || '<tr><td colspan="9"><div class="nx-empty">지금 셀 차례인 원료가 없습니다.</div></td></tr>'}</tbody></table></div>
<div class="nx-src nx-np">등급은 최근 90일 사용금액 순서입니다. 세는 간격은 추천값이며 이 기기에서 바꿀 수 있습니다. 실사지에는 전산 수량을 인쇄하지 않습니다. 보고 맞춰 적는 일을 막기 위해서입니다. 종이에 적은 값은 「실사 입력」에 넣어야 저장됩니다.</div>`;
  };

  function auditRows(D) {
    const dy = NX.f.ad || 30, T = D.today, F = D.F || {}, fr = add(T, -dy), A = []; const p = (st, n, ev, to, det) => A.push({ st, n, ev, to, det: det || [] }); const inb = D.inb;
    if (inb && inb.has) { const L = inb.ls.filter(o => o.d >= fr && o.d <= T), m = L.filter(o => o.st === 'none'); p(m.length ? 'bad' : 'ok', '입고할 때마다 검사했나', `구매 입고 ${L.length}건 가운데 검사 일지 확인 ${L.length - m.length}건`, 'inb', m.map(o => mdw(o.d) + ' ' + nmc(o.v))); } else p('q', '입고할 때마다 검사했나', '입고검사 일지를 이 기기에 아직 받지 못했습니다', 'insplist');
    if (D.insp) { const L = D.insp.filter(e => e.date >= fr && e.date <= T), b = []; L.forEach(e => (e.items || []).forEach(i => { const mi = []; if (/냉동|냉장/.test(i.store || '') && !String(i.vehicleTemp || e.vehicleTemp || '').trim()) mi.push('차량온도'); if (!String(i.expiry || i.mfg || '').trim()) mi.push('소비기한'); if (!String(i.qty || '').trim()) mi.push('수량'); if (mi.length) b.push(mdw(e.date) + ' ' + i.name + ': ' + mi.join(', ')); })); const nc = L.filter(e => !String(e.checker || '').trim()); nc.forEach(e => b.push(mdw(e.date) + ' ' + (e.supplier || '') + ': 검사자')); const nd = D.insp.filter(e => !e.date).length; if (nd) b.push('날짜가 없는 일지 ' + nd + '건'); p(b.length ? 'bad' : 'ok', '검사 일지에 빈칸이 없나', `일지 ${L.length}건 확인, 빈칸 ${b.length}곳`, 'insplist', b); const un = L.reduce((a, e) => a.concat((e.items || []).filter(i => i.passResult && i.passResult !== '적합').map(i => mdw(e.date) + ' ' + i.name + ' ' + i.passResult + ' · ' + (i.unfitAction || '조치 없음'))), []); p(un.some(x => /조치 없음|해당없음/.test(x)) ? 'bad' : 'ok', '부적합 원료에 조치를 적었나', un.length ? `부적합 ${un.length}건` : '이 기간 부적합 판정이 없습니다', 'insplist', un); }
    const ng = D.raw.filter(x => x.neg), et = []; D.raw.forEach(x => x.row && x.row.I.mv.filter(m => m.t === 'etc' && m.d >= fr && Math.abs(m.g) >= 1).forEach(m => et.push(mdw(m.d) + ' ' + x.nm + ' ' + (m.g > 0 ? '+' : '') + N0(m.g) + 'g'))); p(ng.length || et.length ? 'bad' : 'ok', '원료수불부가 앞뒤로 맞나', `마이너스 ${ng.length}가지, 이유를 확인할 변동 ${et.length}건`, 'ledger', ng.map(x => x.nm + ' ' + KG(x.sys)).concat(et));
    const xr = D.raw.filter(x => x.exp != null && x.exp < 0 && x.sys > 0), nx_ = []; D.raw.forEach(x => (x.rem || []).forEach(l => { if (l.k !== 'exp' && l.k !== 'mfg' && l.pd && l.g > 1) nx_.push(x.nm + ' ' + mdw(l.pd) + ' 입고분'); })); const hd = hand(D); p(xr.length || hd.length ? 'bad' : nx_.length ? 'q' : 'ok', '먼저 들어온 것을 먼저 쓰나', `기한 지난 원료 ${xr.length}가지, 적어 둔 기한이 지난 원료 ${hd.length}가지, 기한이 안 적힌 입고분 ${nx_.length}개`, 'exp', xr.map(x => x.nm + ' ' + DD(x.exp)).concat(hd.map(h => h.x.nm + ' 적어 둔 기한 ' + DD(h.n)), nx_));
    const sn = D.sn && D.sn.expiry || {}, ep = (sn.expired || []); const npl = ep.filter(e => !String(e.plan || e.action || e.memo || '').trim()); p(ep.length ? 'bad' : 'ok', '기한 지난 제품을 따로 두고 처리했나', `기한 지난 생지·완제품 ${ep.length}가지, 조치 계획 없음 ${npl.length}가지`, 'o_fin_expiry', npl.map(e => e.name || e.n || ''));
    const ms = (F.ccp && F.ccp.miss || []).filter(x => x.date >= fr), dv = (F.ccp && F.ccp.dev || []); if (F.ccp) p(ms.length ? 'bad' : 'ok', 'CCP 기록이 빠진 날이 없나', `빠진 기록 ${ms.length}건, 한계기준 이탈 ${dv.length}건 (${md(F.ccp.from)}~${md(F.ccp.to)} 자료)`, 'ccp', ms.map(x => mdw(x.date) + ' ' + x.nm + ': ' + x.lack.join(', ')));
    if (F.match) { const c = F.match.cnt, b = (c.diff || 0) + (c.kh_none || 0) + (c.ec_none || 0); p(b ? 'bad' : 'ok', '생산량이 일지와 같나', `이카운트와 K-HACCP ${F.match.total}건 대조, 일치 ${F.match.rate}%`, 'match', (F.match.rows || []).filter(r => /diff|none/.test(r.st)).map(r => (r.date ? mdw(r.date) + ' ' : '') + (r.nm || '') + ' ' + ({ diff: '수량 다름', kh_none: '일지에 없음', ec_none: '이카운트에 없음' }[r.st] || ''))); }
    const lc = lastAcc(); p(!lc || gap(T, lc.d) > 10 ? 'bad' : lc.pct < 90 ? 'q' : 'ok', '실제로 세어 장부와 맞췄나', lc ? `마지막 실사 ${mdw(lc.d)} · ${lc.n}가지 · 정확도 ${lc.pct}%${lc.ev && lc.ev.slip ? ' · 조정 전표 ' + lc.ev.slip : ''}` : '실사 기록이 없습니다', 'cyc');
    try { const L = F.rawledger, ds = (L.prod || []).filter(q => q[0] >= fr && Object.values(q[5] || {}).some(g => Math.abs(g) > .05)), sims = {}; let ok = 0; const bad = []; ds.forEach(q => { const cs = Object.keys(q[5]).filter(c => Math.abs(q[5][c]) > .05); const g = cs.every(c => { const s = sims[c] || (sims[c] = __rlTest.rlFifoSim(c)); if (!s) return false; const u = s.used.filter(z => z.t === 'use' && z.d === q[0] && String(z.no) === String(q[1]) && z.p === q[2]); return u.length && u.every(z => { const l = s.lots.find(y => y.id === z.lot); return l && l.k !== 'open' && l.k !== 'adj'; }); }); if (g) ok++; else bad.push(mdw(q[0]) + ' ' + nmc(q[3])); }); p(!ds.length ? 'q' : ok === ds.length ? 'ok' : ok / ds.length >= .8 ? 'q' : 'bad', '제품에서 원료 입고분까지 거슬러 갈 수 있나', ds.length ? `생산 전표 ${ds.length}건 가운데 ${ok}건은 모든 원료의 입고분이 이어짐 (추정)` : '이 기간에 원료 소모가 적힌 생산 전표가 없습니다', 'trace', [...new Set(bad)]); } catch (e) {}
    const rl = LS('nx_recall_v1') || []; const l0 = rl[0]; p(l0 && gap(T, l0.d) <= 365 ? 'ok' : 'q', '회수 연습을 했나', l0 ? `${mdw(l0.d)} · ${l0.nm} · ${l0.m}분 걸림` : '이 기기에는 기록이 없습니다. 종이 기록이 있는지 확인해 주세요', 'recall');
    return A;
  }
  V.audit = D => {
    const A = auditRows(D), dy = NX.f.ad || 30; const c = k => A.filter(a => a.st === k).length; const TG = { ok: ['g', '좋음'], bad: ['r', '보완'], q: ['o', '확인 필요'] }; const o = { bad: 0, q: 1, ok: 2 };
    return `<div class="nx-chips" style="margin-bottom:12px"><span class="nx-tag r" style="font-size:16px">보완 ${c('bad')}</span><span class="nx-tag o" style="font-size:16px">확인 필요 ${c('q')}</span><span class="nx-tag g" style="font-size:16px">좋음 ${c('ok')}</span><span style="width:16px"></span>${[[30, '30일'], [90, '90일']].map(([n, t]) => `<button class="nx-chip nx-np${dy === n ? ' on' : ''}" data-f='{"ad":${n}}'>최근 ${t}</button>`).join('')}<button class="nx-b nx-np" data-x2="print" style="margin-left:auto">${I.print}점검표 인쇄</button></div>
<div class="nx-pr"><h2>재고 · 입고 · 추적성 사전 점검표</h2><p style="margin:4px 0 10px">${D.today.replace(/-/g, '.')} 기준 · 최근 ${dy}일 · 점검: ____________ 확인: ____________</p></div>
<div class="nx-card">${A.slice().sort((a, b) => o[a.st] - o[b.st]).map(a => `<div class="nx-ck">${tag(TG[a.st][0], TG[a.st][1])}<b>${E(a.n)}</b><div class="ev">${E(a.ev)}${a.det.length ? `<details><summary>근거 ${a.det.length}개 보기</summary>${a.det.slice(0, 40).map(E).join('<br>')}${a.det.length > 40 ? '<br>외 ' + (a.det.length - 40) + '개' : ''}</details>` : ''}</div><button class="nx-b s nx-np" data-r="${a.to}">${E(RT[a.to].isOld ? '조치 적기' : RT[a.to].n)}</button></div>`).join('')}</div>
<div class="nx-src">전산 자료로 확인되는 것만 판정했습니다. 현장 보관 상태, 구역 구분, 표시, 온도계 검교정, 성적서 원본은 직접 확인해야 합니다. 판정 기준은 사내 점검용이며 인증원의 공식 판정이 아닙니다.</div>`;
  };

  V.recall = D => {
    const R = NX.rc || (NX.rc = {}); const L = D.F && D.F.rawledger && D.F.rawledger.items; if (!L) return '<div class="nx-card nx-empty">원료 원장 자료를 아직 받지 못했습니다.</div>';
    const cs = Object.keys(L).filter(c => L[c].ins.length && L[c].uses.length).sort((a, b) => nmc(L[a].nm).localeCompare(nmc(L[b].nm), 'ko')); if (!R.c || !L[R.c]) { const top = abc(D).find(z => z.g === 'A' && cs.includes(z.x.code)); R.c = top ? top.x.code : cs[0]; R.l = ''; } const s = __rlTest.rlFifoSim(R.c); const lots = s.lots.filter(l => l.k !== 'adj' && l.g > 0 && l.id !== 'open').reverse(); if (!lots.some(l => l.id === R.l)) R.l = ((lots.find(l => s.used.some(u => u.lot === l.id && u.t === 'use'))) || lots[0] || {}).id; const l = lots.find(x => x.id === R.l);
    const pr = {}; s.used.filter(u => u.lot === R.l && u.t === 'use').forEach(u => { const k = u.d + '|' + u.no + '|' + u.p; (pr[k] = pr[k] || { d: u.d, no: u.no, p: u.p, pn: nmc(u.pn), q: u.pq }); }); const ps = Object.values(pr).sort((a, b) => a.d < b.d ? -1 : 1);
    /* 출고처: 그 제품을 만든 날부터 21일 안 판매 전표 (주력 제품만 자료가 있음) */
    const o9 = D.F.orders9, h = o9 && o9.hist; const fam = n => /소스/.test(n) ? ['yukjjok', 'garlicb', 'cheese'] : /빅몽블랑/.test(n) ? ['bigmont'] : /롤몽블랑/.test(n) ? ['rollmont'] : /몽블랑/.test(n) ? ['mont'] : /육쪽/.test(n) ? ['yukjjok'] : /치즈듬뿍/.test(n) ? ['cheese'] : /마늘바게트/.test(n) ? ['garlicb'] : /소금빵/.test(n) ? ['salt'] : /크로와상78/.test(n) ? ['cro78'] : /빅크로와상/.test(n) ? ['bigcro'] : null; const cu = {}, nof = new Set(); const win = {}; ps.forEach(x => { const f = fam(x.pn); if (!f) { nof.add(x.pn); return; } f.forEach(k => { const w = win[k] || (win[k] = [x.d, x.d]); if (x.d < w[0]) w[0] = x.d; if (x.d > w[1]) w[1] = x.d; }); });
    if (h && Array.isArray(h.d)) h.d.forEach(([d, rs]) => { if (d > D.today) return; rs.forEach(r => { const k = o9.cols[r[0]]; if (!k || !win[k.k] || d < win[k.k][0] || d > add(win[k.k][1], 21)) return; const c = h.c[r[1]]; const o = cu[c] || (cu[c] = { c, n: {}, a: d, b: d }); const x = o.n[k.nm] = o.n[k.nm] || [0, 0]; x[0] += r[2] || 0; x[1] += r[3] || 0; if (d < o.a) o.a = d; if (d > o.b) o.b = d; }); });
    const cl = Object.values(cu).sort((a, b) => a.a < b.a ? -1 : 1); const run = R.t0 && !R.t1; const mm = R.t1 ? Math.max(1, Math.round((R.t1 - R.t0) / 60000)) : 0; const rl = LS('nx_recall_v1') || [];
    return `<div class="nx-card nx-np" style="margin-bottom:16px"><div class="nx-chips"><label class="sm">문제가 생긴 원료 <select class="nx-in" data-rc="c" style="margin-left:6px;max-width:260px">${cs.map(c => `<option value="${E(c)}" ${c === R.c ? 'selected' : ''}>${E(nmc(L[c].nm))}</option>`).join('')}</select></label><label class="sm">입고분 <select class="nx-in" data-rc="l" style="margin-left:6px;max-width:420px">${lots.map(x => `<option value="${x.id}" ${x.id === R.l ? 'selected' : ''}>${mdw(x.d)} 입고 · ${E(nmc(x.v))} · ${KG(x.g)}${x.k === 'exp' && x.ed ? ' · 기한 ' + x.ed.slice(2).replace(/-/g, '.') : ''}</option>`).join('')}</select></label>${run ? `<span class="nx-tag o">${hm(new Date(R.t0))}부터 연습 중</span><button class="nx-b p" data-x2="rcend" style="margin-left:auto">찾기 끝내기</button>` : `<button class="nx-b p" data-x2="rcgo" style="margin-left:auto">${R.t1 ? '다시 시작' : '연습 시작'}</button>`}<button class="nx-b" data-x2="print">${I.print}기록 인쇄</button></div></div>
<div class="nx-pr"><h2>모의 회수 기록</h2><p style="margin:4px 0 10px">${D.today.replace(/-/g, '.')} · 걸린 시간 ${mm ? mm + '분' : '________'} · 실시: ____________ 확인: ____________</p></div>
${l ? `<div class="nx-g4"><div><span>원료 · 입고일</span><b style="font-size:20px">${E(s.I.nm)}</b><em>${mdw(l.d)} · ${E(nmc(l.v))}</em></div><div><span>들어온 양</span><b>${KG(l.g)}</b><em>${l.k === 'exp' && l.ed ? '소비기한 ' + l.ed.replace(/-/g, '.') : '소비기한 안 적힘'}</em></div><div><span>공장에 남은 양 (추정)</span><b class="${l.left > 1 ? 'org' : ''}">${KG(l.left)}</b><em>${l.left > 1 ? '바로 따로 두기' : '모두 사용'}</em></div><div><span>확인할 출고처</span><b>${cl.length}<small>곳</small></b><em>만든 제품 ${ps.length}건</em></div></div>
<div class="nx-2" style="grid-template-columns:1fr 1.2fr"><div class="nx-card"><div class="nx-ch"><h2>이 원료로 만든 제품</h2></div>${ps.length ? `<table class="nx-t"><thead><tr><th>생산일</th><th>제품</th><th class="n">수량</th></tr></thead><tbody>${ps.map(x => `<tr><td class="nw"><b>${mdw(x.d)}</b></td><td>${E(x.pn)}</td><td class="n">${N(x.q)}</td></tr>`).join('')}</tbody></table>` : '<div class="nx-empty">아직 쓰지 않은 입고분입니다.</div>'}</div>
<div class="nx-card"><div class="nx-ch"><h2>출고처 <small>생산일부터 21일 안 판매</small></h2></div>${cl.length ? `<div style="max-height:520px;overflow:auto"><table class="nx-t"><thead><tr><th>거래처</th><th>제품 (박스)</th><th>기간</th></tr></thead><tbody>${cl.map(x => `<tr><td class="nm">${E(x.c)}</td><td>${Object.entries(x.n).map(([k, v]) => E(k) + ' ' + N(v[0]) + (v[1] ? ' +' + N(v[1]) + '낱개' : '')).join(', ')}</td><td class="nw sub">${md(x.a)}${x.b !== x.a ? '~' + md(x.b) : ''}</td></tr>`).join('')}</tbody></table></div>` : '<div class="nx-empty">자료로 확인되는 출고처가 없습니다.</div>'}${nof.size ? `<div class="nx-note" style="margin:12px 0 0">${E([...nof].join(', '))}: 출고처 자료가 이 화면에 없습니다. 이카운트 판매현황에서 같은 기간으로 찾아 주세요.</div>` : ''}</div></div>` : '<div class="nx-card nx-empty">입고분이 없습니다.</div>'}
${rl.length ? `<div class="nx-src nx-np">지난 연습: ${rl.slice(0, 3).map(x => mdw(x.d) + ' ' + E(x.nm) + ' ' + x.m + '분').join(' · ')} (이 기기에만 남습니다. 인쇄해서 보관해 주세요)</div>` : ''}
<div class="nx-src">먼저 들어온 원료를 먼저 썼다고 보고 계산한 추정이라 실제 회수 범위는 더 넓게 잡아야 합니다. 출고처는 같은 제품을 산 곳 전체이며, 그 제조번호를 받은 곳만 가려낸 것은 아닙니다. 실제 회수는 관할 관청 보고 절차를 따릅니다.</div>`;
  };

  V.oldv = () => `<div class="nx-card"><div class="nx-note g">지운 화면은 없습니다. 겹치던 화면을 새 화면으로 합치고, 예전 화면은 여기에 모았습니다.</div><table class="nx-t"><thead><tr><th>예전 화면</th><th>지금은 여기서 봅니다</th><th></th></tr></thead><tbody>${OLD.map(([g, n, t]) => `<tr data-go="${BYGO[g]}"><td class="nm">${E(n)}</td><td>${E(t)}</td><td class="n"><span class="nx-b s">열기</span></td></tr>`).join('')}</tbody></table></div>`;

  /* ── 6. 품목 카드 ── */
  function card(id) {
    const D = NX.d; if (!D) return; const [k, c] = id.split('|'); const x = D.items.find(i => i.k === k && (i.id || i.code) === c); if (!x) return; const el = $q('#nxCard'); let h = '';
    const cell = (l, v, s) => `<div><span>${l}</span><b>${v}</b><small>${s || ''}</small></div>`;
    if (k === 'raw' && x.row) {
      const I_ = x.row.I, T = D.today; const mv = I_.mv.filter(m => Math.abs(m.g) >= .5).slice(-14).reverse(); const TN = { in: ['g', '입고'], use: ['', '사용'], adj: ['o', '조정'], etc: ['o', '확인 필요'], live: ['', '오늘 변동'] };
      const days = []; for (let i = 60; i >= 0; i--) { const d = add(T, -i); let b = I_.open; for (const m of I_.mv) { if (m.d > d) break; b = m.bal; } days.push(b); } const mx = Math.max(...days, x.ss || 0, 1), mn = Math.min(0, ...days); const X = i => 6 + i * (588 / 60), Y = v => 100 - (v - mn) / (mx - mn) * 88;
      const use = {}; I_.mv.forEach(m => { if (m.t === 'use' && m.d > add(T, -90)) use[nmc(m.pn)] = 1; });
      h = `<div class="nx-5">${cell('전산 (이카운트)', `<span class="${x.neg ? 'red' : ''}" style="font-size:20px;display:inline;color:${x.neg ? '#B42318' : 'inherit'}">${KG(x.sys)}</span>`, QP(x))}${cell('마지막 실물', x.cnt ? KG(x.cnt.q) : '—', x.cnt ? mdw(x.cnt.d) + ' 실사' : '최근 실사 없음')}${cell('안전재고', x.ss ? KG(x.ss) : '없음', x.saf ? '3주 점검: ' + E(x.saf.judge) : '')}${cell('며칠치', x.days == null ? '—' : N0(Math.max(0, x.days)) + '일', x.avg ? '하루 평균 ' + KG(x.avg) : '최근 28일 사용 없음')}</div>
${x.ord ? `<div class="nx-note">다음 발주 제안 ${N(x.ord)}${E(x.ordU)}</div>` : ''}<div class="nx-acts"><button class="nx-b" data-led="${E(x.code)}">원장 보기</button><button class="nx-b" data-r="phys">실사 입력</button><button class="nx-b" data-r="order">발주서</button><button class="nx-b" data-tr="${E(x.code)}">입고분 추적</button></div>
<div class="nx-sec"><h3>최근 60일 재고</h3><svg class="nx-spark" viewBox="0 0 600 110" preserveAspectRatio="none">${x.ss ? `<line x1="6" x2="594" y1="${Y(x.ss)}" y2="${Y(x.ss)}" stroke="#B25E09" stroke-width="1.5" stroke-dasharray="5 4"/>` : ''}<line x1="6" x2="594" y1="${Y(0)}" y2="${Y(0)}" stroke="#E5DBD3" stroke-width="1"/><polyline fill="none" stroke="#8B5A35" stroke-width="2.5" vector-effect="non-scaling-stroke" points="${days.map((v, i) => X(i).toFixed(1) + ',' + Y(v).toFixed(1)).join(' ')}"/></svg><div class="sm" style="display:flex;justify-content:space-between"><span>${md(add(T, -60))}</span><span>${x.ss ? '점선 = 안전재고' : ''}</span><span>오늘</span></div></div>
<div class="nx-sec"><h3>남은 입고분 <span class="sm">먼저 쓸 순서, 추정</span></h3>${(x.rem || []).length ? `<table class="nx-t"><tbody>${x.rem.slice().sort((a, b) => (a.k === 'exp' ? a.ed : '9') < (b.k === 'exp' ? b.ed : '9') ? -1 : 1).map(l => { const n = l.k === 'exp' ? gap(l.ed, T) : null; return `<tr><td>${l.pd ? mdw(l.pd) + ' 입고' : '구매 기록보다 많은 양'}</td><td>${l.k === 'exp' ? l.ed.replace(/-/g, '.') + ` <b class="${n < 0 ? 'red' : n <= 30 ? 'org' : 'grn'}">${DD(n)}</b>` : l.k === 'mfg' ? '제조일 ' + l.ed.replace(/-/g, '.') : '<span class="org">기한 안 적힘</span>'}</td><td class="n"><b>${KG(l.g)}</b></td></tr>`; }).join('')}</tbody></table>` : '<div class="sm">남은 입고분이 없습니다.</div>'}</div>
<div class="nx-sec"><h3>들어오고 나간 기록</h3><table class="nx-t"><tbody>${mv.map(m => { const t = TN[m.t] || ['', m.t]; const g = m.t === 'use' ? -m.g : m.g; return `<tr><td class="nw">${mdw(m.d)}</td><td>${tag(t[0], t[1])}</td><td>${E(m.t === 'in' ? nmc(m.v) : m.t === 'use' ? nmc(m.pn) : m.m || '')}</td><td class="n ${g < 0 ? '' : 'grn'}">${g > 0 ? '+' : '−'}${KG(Math.abs(g))}</td></tr>`; }).join('') || '<tr><td>기록이 없습니다.</td></tr>'}</tbody></table></div>
${Object.keys(use).length ? `<div class="nx-sec"><h3>이 원료를 쓰는 제품</h3><div>${Object.keys(use).map(E).join(', ')}</div><div class="sm">최근 90일 생산 전표 기준</div></div>` : ''}`;
    } else if (k === 'raw') {
      h = `<div class="nx-5">${cell('전산 (이카운트)', Q(x), '')}${cell('안전재고 점검', x.saf ? E(x.saf.judge) : '—', x.saf && x.saf.basis ? E(x.saf.basis) : '')}${cell('발주 제안', x.ord ? N(x.ord) + E(x.ordU) : '없음', '')}${cell('거래처', `<span style="font-size:16px;color:inherit">${E(x.ven || '—')}</span>`, '')}</div><div class="nx-note">이 품목은 원료 원장에 없어서 날짜별 기록과 소비기한은 나오지 않습니다.</div><div class="nx-acts"><button class="nx-b" data-r="order">발주서</button><button class="nx-b" data-r="safety">안전재고 점검</button></div>`;
    } else {
      const s = x.s3, hs = (D.snaps || []).slice(-20).map(sn => { const v = sn.stock && sn.stock[x.id]; if (!v || (v.box == null && v.bag == null && v.each == null)) return null; return { d: sn.date, t: [v.box ? v.box + '박스' : '', v.bag ? v.bag + '봉' : '', v.each ? v.each + '낱개' : ''].filter(Boolean).join(' ') || '0' }; }).filter(Boolean).reverse().slice(0, 8); const od = s && s.orders || [];
      h = `<div class="nx-5">${cell('실물', x.phys == null ? '—' : E(x.physT), D.sn ? mdw(D.sn.date) + ' 확인' : '')}${cell('전산 (이카운트)', x.sys == null ? '—' : N(x.sys) + x.unit, x.sys == null ? '코드 연결 없음' : x.phys != null ? '차이 ' + (x.phys - x.sys > 0 ? '+' : '') + N(x.phys - x.sys) : '')}${cell('안전재고', x.ss ? N(x.ss) + x.unit : '없음', s && s.finTsrc ? E(s.finTsrc) : '')}${cell('3주 주문', s ? N(s.ord) + x.unit : '—', s ? '빼면 ' + N(s.after) + x.unit : '주력 제품만 계산')}</div>
${s && s.prodNeed ? `<div class="nx-note ${s.after < 0 ? 'r' : ''}">${N(s.prodNeed)}${E(s.prodUnit)} 더 만들어야 합니다.${s.outDay ? ' ' + mdw(s.outDay) + ' 출고부터 모자랍니다.' : ''}</div>` : ''}<div class="nx-acts"><button class="nx-b" data-r="fin">실물 넣기</button>${/200/.test(x.nm) && x.cat === '생지' ? '<button class="nx-b" data-r="dough">200생지 대장</button>' : ''}<button class="nx-b" data-r="plan">생산 계획</button><button class="nx-b" data-r="ship">출고 예정</button></div>
${od.length ? `<div class="nx-sec"><h3>나갈 주문</h3><table class="nx-t"><tbody>${od.map(o => `<tr><td class="nw">${mdw(o.d)}</td><td>${E(o.c)}</td><td class="n"><b>${N(o.q)}${x.unit}</b></td></tr>`).join('')}</tbody></table></div>` : ''}
${x.exs ? `<div class="nx-sec"><h3>소비기한</h3><table class="nx-t"><tbody>${x.exs.map(e => { const ed = expOf(e), n = ed ? gap(ed, D.today) : null; return `<tr><td>${ed ? ed.replace(/-/g, '.') : e.t === 'defect' ? '비상품' : '안 적힘'}</td><td><b class="${n != null && n < 0 ? 'red' : 'org'}">${n == null ? '' : DD(n)}</b></td><td>${E(e.plan || e.action || e.memo || '조치 계획 없음')}</td></tr>`; }).join('')}</tbody></table></div>` : ''}
<div class="nx-sec"><h3>지난 실물 기록</h3><table class="nx-t"><tbody>${hs.map(v => `<tr><td class="nw">${mdw(v.d)}</td><td class="n"><b>${E(v.t)}</b></td></tr>`).join('') || '<tr><td>기록이 없습니다.</td></tr>'}</tbody></table></div>${x.note ? `<div class="nx-sec"><h3>메모</h3>${E(x.note)}</div>` : ''}`;
    }
    el.innerHTML = `<div class="bx nxv" role="dialog" aria-label="품목 카드"><button class="nx-x" data-x="close" aria-label="닫기">✕</button><div class="nx-ct"><h2>${E(x.nm)}</h2><div class="nx-chips" style="gap:8px">${tag(x.lv === 's' ? '' : x.lv, x.why)}<span class="sm">${E(x.cat)}${x.code ? ' · ' + E(x.code) : ''}${x.ven ? ' · ' + E(nmc(x.ven)) : ''}</span></div></div>${h}</div>`; el.classList.add('on');
  }
  NX.card = card;

  /* ── 7. 찾기 · 전체 메뉴 · 쓰는 법 ── */
  const ov = (html, w) => { const o = $q('#nxOv'); o.innerHTML = `<div class="bx nxv${w ? ' w' : ''}" role="dialog"><button class="nx-x" data-x="close" aria-label="닫기">✕</button>${html}</div>`; o.classList.add('on'); };
  function closeAll() { ['#nxOv', '#nxCard'].forEach(s => { const e = $q(s); if (e) { e.classList.remove('on'); e.innerHTML = ''; } }); }
  const CHO = 'ㄱㄲㄴㄷㄸㄹㅁㅂㅃㅅㅆㅇㅈㅉㅊㅋㅌㅍㅎ'; const cho = s => [...String(s)].map(c => { const n = c.charCodeAt(0) - 44032; return n >= 0 && n < 11172 ? CHO[Math.floor(n / 588)] : c; }).join('');
  function find() {
    ov(`<div style="padding-right:46px;margin-bottom:10px"><input id="nxQ" placeholder="예: 크림치즈, ㅁㅂㄹ, 발주, 철은" autocomplete="off" aria-label="찾기"></div><div id="nxQr"></div>`); const i = $q('#nxQ'); setTimeout(() => i.focus(), 30); let sel = 0;
    const run = () => { const q = i.value.trim().toLowerCase().replace(/\s/g, ''); const isC = q && [...q].every(c => CHO.includes(c)); const ok = s => { const t = String(s).toLowerCase().replace(/\s/g, ''); return t.indexOf(q) >= 0 || (isC && cho(t).indexOf(q) >= 0); }; const out = [];
      const pages = Object.values(RT).filter(r => q ? ok(r.n) || ok(r.g.n) || ok(r.old || '') || ok(r.d) : ['all', 'order', 'inb', 'insp', 'phys', 'ccp', 'exp', 'plan'].includes(r.k)).sort((a, b) => (ok(b.n) - ok(a.n)) || ((a.isOld || 0) - (b.isOld || 0)));
      if (q && NX.d) NX.d.items.filter(x => ok(x.nm) || ok(x.code)).sort((a, b) => (a.zero ? 1 : 0) - (b.zero ? 1 : 0)).slice(0, 12).forEach(x => out.push(`<button class="nx-r" data-it="${E(x.k + '|' + (x.id || x.code))}">${tag(x.lv === 's' ? '' : x.lv, x.cat)}<span><b>${E(x.nm)}</b><br><small>${E(x.why)} · 전산 ${Q(x)}${x.phys != null ? ' · 실물 ' + N(x.phys) + x.unit : ''}</small></span><small>품목 카드</small></button>`));
      if (q && NX.d) { const v = {}; NX.d.items.forEach(x => { if (x.ven && ok(x.ven)) (v[nmc(x.ven)] = v[nmc(x.ven)] || []).push(x); }); Object.keys(v).slice(0, 5).forEach(n => out.push(`<button class="nx-r" data-ven="${E(n)}">${tag('', '거래처')}<span><b>${E(n)}</b><br><small>품목 ${v[n].length}가지</small></span><small>재고 보기</small></button>`)); }
      pages.slice(0, q ? 8 : 8).forEach(r => out.push(`<button class="nx-r" data-r="${r.k}">${tag('', r.isOld ? '예전 화면' : r.g.n)}<span><b>${E(r.n)}</b><br><small>${E(r.old && r.old[0] !== '새' && r.old !== '-' ? '예전 자리: ' + r.old : r.d)}</small></span><small>열기</small></button>`));
      $q('#nxQr').innerHTML = (q ? '' : '<div class="sm" style="padding:4px 6px">자주 여는 화면</div>') + (out.join('') || '<div class="nx-empty">찾는 것이 없습니다. 다른 이름으로 찾아 보세요.</div>'); sel = 0; mark(); };
    const mark = () => $a('#nxQr .nx-r').forEach((b, n) => b.classList.toggle('on', n === sel)); i.oninput = run; i.onkeydown = e => { const L = $a('#nxQr .nx-r'); if (e.key === 'ArrowDown') { sel = Math.min(L.length - 1, sel + 1); mark(); L[sel] && L[sel].scrollIntoView({ block: 'nearest' }); e.preventDefault(); } else if (e.key === 'ArrowUp') { sel = Math.max(0, sel - 1); mark(); e.preventDefault(); } else if (e.key === 'Enter' && !e.isComposing) { L[sel] && L[sel].click(); } }; run();
  }
  function map() { ov(`<h2 style="font-size:25px">전체 메뉴</h2><p class="sm" style="margin:4px 0 0">왼쪽 메뉴와 같은 순서입니다. 작은 글씨는 예전 자리입니다.</p><div class="nx-map">${G.map(g => `<div><h3>${g.st ? g.st + '. ' : ''}${g.n}</h3>${g.t.map(t => `<button data-r="${t.k}">${E(t.n)}<small>${E(t.old && t.old !== '-' ? t.old : t.d)}</small></button>`).join('')}</div>`).join('')}<div><h3>다른 화면</h3><button data-x="chat">사내 대화</button><button data-x="notice">전달사항</button><button data-x="bot">빵봇에게 묻기</button><button data-x="old">예전 통합 재고관리로</button></div></div>`, 1); }
  function help() { const r = RT[NX.r], g = r.g, i = FLOW.indexOf(g); ov(`<h2 style="font-size:25px">${E(r.n)}</h2><p style="margin:6px 0 0">${E(r.d)}</p><ol class="nx-ol">${r.how.map(h => `<li>${E(h)}</li>`).join('')}</ol>${r.old && r.old !== '-' ? `<div class="nx-note g" style="margin-top:14px">예전 자리: ${E(r.old)}</div>` : ''}<h2 style="margin:22px 0 8px">전체 흐름</h2><div class="nx-chips">${FLOW.map((f, n) => `<button class="nx-chip${n === i ? ' on' : ''}" data-g="${f.k}">${f.st}. ${f.n}</button>`).join('')}</div><p class="sm" style="margin:10px 0 0">사서(발주), 받아서 검사하고(입고), 보관하고(재고), 만들고(생산), 보내고(출고), 세어 맞춥니다(실사).</p>`); }
  NX.find = find; NX.map = map; NX.help = help;

  /* ── 8. 누르기 처리 (한 곳에서) ── */
  document.addEventListener('click', e => {
    const b = e.target.closest('#nxTop *,#nxSide *,#nxPx [data-r],#nxPx [data-x2],#nxBot [data-x],#nxBot [data-g],#nxHead [data-g],#nxHead [data-r],#nxOv *,#nxCard *,#nxView *'); if (!b) { return; }
    if (e.target.id === 'nxOv' || e.target.id === 'nxCard') { closeAll(); return; }
    const t = e.target.closest('[data-x],[data-x2],[data-g],[data-r],[data-role],[data-td],[data-led],[data-tr],[data-ven],[data-f],[data-it],[data-go]'); if (!t || (!t.closest('#nxTop,#nxSide,#nxBot,#nxHead,#nxOv,#nxCard,#nxView,#nxPx'))) return; const d = t.dataset;
    if (d.x === 'close') return closeAll(); if (d.x) { const inOv = t.closest('#nxOv'); if (inOv && d.x !== 'map') closeAll(); return act(d.x); }
    if (d.x2) return act2(d.x2);
    if (d.g) { const g = G.find(x => x.k === d.g); return nav(g.t[0].k); }
    if (d.led) { closeAll(); try { __RL.it = d.led; __RL.mode = 'item'; } catch (x) {} return nav('ledger'); }
    if (d.tr) { closeAll(); try { __RL.tr = { raw: d.tr, lot: '', doc: '' }; } catch (x) {} return nav('trace'); }
    if (d.ven) { NX.f.q = d.ven; NX.f.st = ''; NX.f.cat = ''; return nav('all'); }
    if (d.td != null) { const q = NX.d.todo[+d.td]; if (q.f) Object.assign(NX.f, q.f); return nav(q.to); }
    if (d.role != null) { NX.f.role = d.role; return view('today'); }
    if (d.r) { if (d.f) Object.assign(NX.f, JSON.parse(d.f)); return nav(d.r); }
    if (d.f) { Object.assign(NX.f, JSON.parse(d.f)); return view(NX.r); }
    if (d.it) return card(d.it); if (d.go) return nav(d.go);
  });
  $a('#nxOv,#nxCard').forEach(() => {});
  document.addEventListener('mousedown', e => { if (e.target.id === 'nxOv' || e.target.id === 'nxCard') closeAll(); });
  document.addEventListener('change', e => { const t = e.target; if (t.id === 'nxZero') { NX.f.zero = t.checked; view('all'); } if (t.dataset && t.dataset.cy) { const c = CY(), v = parseInt(t.value); if (v > 0) { c[t.dataset.cy] = v; LS('nx_cycle_v1', c); view('cyc'); } } if (t.dataset && t.dataset.rc) { NX.rc = NX.rc || {}; NX.rc[t.dataset.rc] = t.value; if (t.dataset.rc === 'c') NX.rc.l = ''; view('recall'); } });
  let qt; document.addEventListener('input', e => { if (e.target.id !== 'nxAq') return; NX.f.q = e.target.value; clearTimeout(qt); qt = setTimeout(() => { if (e.isComposing) return; view('all'); const i = $q('#nxAq'); if (i) { i.focus(); i.setSelectionRange(i.value.length, i.value.length); } }, 350); });
  document.addEventListener('keydown', e => { if (e.key === 'Escape') { if ($q('#nxOv.on') || $q('#nxCard.on')) { closeAll(); e.stopPropagation(); } return; } const a = document.activeElement; if (e.key === '/' && !e.ctrlKey && !(a && (/^(INPUT|TEXTAREA|SELECT)$/.test(a.tagName) || a.isContentEditable))) { e.preventDefault(); find(); } });
  function act2(x) {
    if (x === 'pold') { const b = $q('#pOldView'); if (b) b.click(); return extra(); }
    if (x === 'more') { NX.f.more = 1; return view('today'); } if (x === 'reload') { NX.err = ''; NX.d = null; view(NX.r); return load(true); } if (x === 'print') return window.print();
    if (x === 'rcgo') { NX.rc.t0 = Date.now(); NX.rc.t1 = 0; return view('recall'); }
    if (x === 'rcend') { NX.rc.t1 = Date.now(); const s = __rlTest.rlFifoSim(NX.rc.c), l = s.lots.find(y => y.id === NX.rc.l) || {}; const L = LS('nx_recall_v1') || []; L.unshift({ d: TD(), nm: s.I.nm + ' ' + mdw(l.d) + ' 입고분', m: Math.max(1, Math.round((NX.rc.t1 - NX.rc.t0) / 60000)) }); LS('nx_recall_v1', L.slice(0, 20)); return view('recall'); }
  }

  /* ── 9. 안에 들어 있는 두 화면(생지·완제품, 입고검사)의 색을 맞춤 ── */
  const FCSS = { finFrame: ':root{--bg:#F5F5F4;--ink:#1F1814;--ink2:#5F5853;--ink3:#756D67;--line:#E1DEDB;--line2:#ECEAE8;--panel2:#F8F8F7;--acc:#8B5A35;--acc-bg:#F3EFEB;--red:#B42318;--red-bg:#F8E9E8;--amb:#B25E09;--amb-bg:#F7EFE6;--blue:#5F5853;--blue-bg:#F1F0EE}', inspFrame: ':root{--bg:#F5F5F4;--s2:#F8F8F7;--s3:#F1F0EE;--b:#E1DEDB;--b2:#CFCAC5;--b3:#A39A93;--ink:#1F1814;--ink2:#5F5853;--ink3:#7A6F68;--accent:#8B5A35;--blue:#8B5A35;--violet:#8B5A35;--green:#1E7A46;--red:#B42318;--orange:#B25E09;--r:6px}' };
  const FX = { finFrame: 'body{word-break:keep-all}.appbar .btn,.appbar button{box-shadow:none!important}#btnUpXlsx,#btnBrief{background:#fff!important;border-color:#A88368!important;color:#8B5A35!important}#btnSaveHtml{background:#fff!important;color:#2B1D14!important;border-color:#E5DBD3!important}', inspFrame: 'body{word-break:keep-all}.topbar-left,.page-header .page-title{display:none!important}.topbar{min-height:0}.topbar-right{margin-left:auto;flex-wrap:wrap}.topbar-right .btn-secondary{background:#fff!important;color:#2B1D14!important;border-color:#E5DBD3!important}.topbar-right:not(.nx-open) .btn-secondary:not(.nx-more){display:none}.card-header{flex-wrap:wrap}.card-header .btn{white-space:nowrap}' };
  function skin() { Object.keys(FCSS).forEach(id => { try { const d = $q('#' + id).contentDocument; if (!d || !d.head || d.getElementById('nxSkin')) return; const s = d.createElement('style'); s.id = 'nxSkin'; s.textContent = FCSS[id] + FX[id]; d.head.appendChild(s); watch(d.body); if (id === 'inspFrame') { const r = d.querySelector('.topbar-right'); if (r) { const b = d.createElement('button'); b.className = 'btn btn-secondary btn-sm nx-more'; b.textContent = '자료 정리 도구'; b.onclick = () => { r.classList.toggle('nx-open'); b.textContent = r.classList.contains('nx-open') ? '도구 접기' : '자료 정리 도구'; }; r.insertBefore(b, r.firstChild); } } } catch (e) {} }); }
  /* 예전 화면 글자 앞의 그림문자 정리 (글자가 함께 있을 때만 떼고, 입력칸·대화는 건드리지 않음) */
  const EMO = /^(\s*)(?:(?:(?![\u{1F534}\u{1F535}\u{1F7E0}-\u{1F7EB}])[\u{1F000}-\u{1FAFF}]|[\u270F\u270D\u2699\u2744\u2600\u26A1\u2B50\u2728])[\uFE0F\u200D\u{1F3FB}-\u{1F3FF}]*)+\s*/u;
  function clean(root) { if (!root) return; const d = root.ownerDocument, w = d.createTreeWalker(root, 4); let n; while ((n = w.nextNode())) { const s = n.nodeValue; if (!EMO.test(s)) continue; const p = n.parentElement; if (!p || /^(TEXTAREA|SCRIPT|STYLE|OPTION)$/.test(p.tagName) || p.closest('[contenteditable=true],.tc-box,#nxView,.pi-head')) continue; const r = s.replace(EMO, '$1'); if (!r.trim()) { const h = p.closest('button,label,h1,h2,h3,h4,.card-title,.page-title') || p; if (h.textContent.trim() === s.trim()) continue; } n.nodeValue = r; } }
  const watch = root => { let t; clean(root); new MutationObserver(() => { clearTimeout(t); t = setTimeout(() => clean(root), 60); }).observe(root, { childList: true, subtree: true, characterData: true }); };
  watch($q('body>main'));
  setInterval(() => { skin(); try { top_(); } catch (e) {} }, 1500);
  setInterval(() => { if (!document.hidden) load(); }, 5 * 60e3);

  /* 시작 */
  try { const l = document.createElement('link'); l.rel = 'stylesheet'; l.href = 'https://cdn.jsdelivr.net/gh/wanteddev/wanted-sans@v1.0.3/packages/wanted-sans/fonts/webfonts/variable/split/WantedSansVariable.min.css'; document.head.appendChild(l); } catch (e) {}
  secs(); document.documentElement.classList.add('nx'); const k0 = location.hash.replace('#/', '');
  NX.r = RT[k0] ? k0 : 'today'; nav(NX.r, { back: 1 }); try { history.replaceState({ nx: NX.r }, '', '#/' + NX.r); } catch (e) {}
  /* 새 화면이 그려진 뒤에 「불러오는 중」 덮개를 걷는다 (new.html v403) */
  requestAnimationFrame(() => requestAnimationFrame(() => { const h = document.getElementById('nxHold'); if (h) h.remove(); })); setTimeout(() => { const h = document.getElementById('nxHold'); if (h) h.remove(); }, 1500);
})();
