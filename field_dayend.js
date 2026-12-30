/* ══ 오늘 작업 종료 v001 · 2026-12-14 (Aside 조조, 이혜영 상무님 요청 2026-12-14 「작업자가 모든 당일 작업 입력을 종료하면 종료 버튼을 눌러서 조조가 신호를 받아 K-HACCP 및 이카운트를 작업하도록」) ══
   - 생산실 첫 화면에 「오늘 작업 종료」 큰 버튼(오늘 날짜에서만).
   - 누르면 먼저 공유 저장소에서 오늘 기록을 다시 읽어 빈칸·미완료 단계(오븐 종료 줄, 금속 작업 후 점검, 급냉 후 온도, ECOUNT 입력·소비기한)를 보여 주고 확인받는다.
   - 보내면 공유 저장소에 한 줄(plog, code 「dayend~날짜~시각」)을 남김 → 사무실 PC 감시 프로그램(작업 스케줄러 KHACCP_완료감시, 2분마다)이 받아
     「받음」 줄(code 「dayend~날짜~st~시각」)을 남기고 조조에게 K-HACCP 일지 작성·이카운트 생산입고Ⅱ 입력을 요청한다. 조조가 처리하면서 단계·결과(완료/보류 이유)를 같은 방식으로 남긴다.
   - 카드에 「조조에게 전달됨 → 사무실 PC 받음 → 처리 중 → K-HACCP 완료/보류 → 이카운트 완료/보류」를 보여 줌(1분마다 확인).
   - 기록·측정값은 건드리지 않는다(읽기 + 요청 한 줄만). 다른 기기는 이 줄을 생산 기록으로 쓰지 않고 넘김(note에 d·l 없음). 이 블록을 지우면 버튼만 사라진다. */
(function () { if (!window.FIELD_APP || window.__dayEnd) return;
  /* v002 (2026-12-14 저녁): ① 확인 창이 K-HACCP 작성 도구(kcRun)와 같은 자료를 봄 — 생산작업일지는 ECOUNT 입력(ec2req)이 아니라 CCP 「생산작업일보」(S.ccp.logs[날짜|prod])의
       소비기한·수량·입수를 검사(소비기한이 비면 지난 기록 기준 일수로 채울 수 있는 품목만 통과), 금속 통과 수량은 그 품목 생산작업일지가 먼저 들어가야 채워짐을 함께 표시.
       (12/14 확인 창은 「빠진 곳 없음」이었는데 18:47 자동 반영이 구운 밀소금빵 BOX 소비기한 빈칸으로 보류·금속 실패 — ec2req에는 소비기한이 있었지만 도구는 생산작업일보를 봄)
     ② 「바로 입력」 문구 → 실제 처리 시각(사무실 PC가 올리는 dayendcfg~날짜 줄 = dayend_cfg.json, 없으면 기본 매시 15·45분·이카운트 18:40) 기준으로 안내. */
  /* v003 (2026-12-14 23시, 이혜영 상무님 「키오스크에서 최종 저장 반영할 때 미작성 부분들은 미리 알림을 해서 작성이 되어야 종료가 되도록」):
     ① 「빈칸 있는 채로 보내기」 없앰 — [입력 필요]·[확인 필요]가 하나라도 있으면 종료 신호를 보내지 않음. 항목마다 「지금 채우기」로 그 입력 화면에 바로 감.
     ② 첫 화면 맨 위 「아직 안 쓴 것 N건」 띠(같은 검사 함수, 0건이면 초록 「빠진 것 없음」), 누르면 목록이 열림.
     ③ 검사 = K-HACCP 작성 도구(khaccp_ccp_write.js kcPlan)와 같은 기준: 오븐 품목별 시작·종료 줄·빈칸·2시간 측정 줄, 금속 품목별 작업 전·후 줄·공정품 줄 빈칸·통과 수량,
        생지 급냉(급냉 전·후 시각·온도, 생지를 만들었는데 급냉 기록 없음), 생산작업일보 생산량(박스·낱개) 빈칸·소비기한(기준 없는 품목은 「직접 입력 필요」)·입수·자릿수·불량.
        이 기기에서 방금 쓴 기록(아직 공유 저장소에 안 올라간 것)도 같이 봄(더 새 것).
     ④ 막혔을 때 공유 저장소에 「종료 막힘」 줄(code dayendblk~날짜~시각, 같은 날 같은 내용은 한 번) → 사무실 PC 감시(khaccp_watch.ps1)가 상무님 텔레그램으로 한 번 알림. */
  /* v004 (2026-12-15, 생산실 앱 v035): 소비기한 기준을 식품안전나라 기준표(window.FSK, field_patch.js 맨 위)와 맞춤 — ① 「기준과 다른 소비기한」을 [확인 필요]로(생산량 입력·ECOUNT 저장 때 「이대로 저장」 확인을 받은 줄 = 직접 수정은 통과)
     ② 소비기한 빈칸 품목에 식품안전나라 제안 날짜 표시(생산량 화면 「제안대로 저장」), 미등록 생지는 「직접 입력 필요」 ③ 연도 오타(예: 2207년) = [입력 필요]. */
  /* v006 (2026-12-16, 생산실 앱 v039, 이혜영 상무님 「키오스크에서 작업을 종료하면 내 00포스뱅크 영수증 프린터로 출력되도록」):
     종료 신호를 보낼 때 그날 생산·CCP 기록(No.46 출력과 같은 양식 글, @표기)을 만들어 종료 줄 안(pm)에 같이 담음 →
     사무실 PC 감시(khaccp_watch.ps1)가 받으면 print\outbox\posbank 에 넣고, 출력 대기 폴더가 사무실 포스뱅크(COM-LEE 00 포스뱅크)로 1장 출력.
     값은 키오스크 입력값 그대로(바꾸지 않음), 판정은 앱 한계기준 검사(ccpRowState) 그대로. 글 만들기가 실패해도 종료 신호는 그대로 보냄. */
  const VER = 'v009', BUILT = '2026-12-30 18:10'; /* v009: 「품목 빼기」로 뺀 품목은 오븐·금속 종료 검사에서 제외(살아 있는 줄이 없을 때만) */ /* v008: 마늘배합 CCP 아님(P185) — D2 빈칸 점검은 크림만, 마늘은 배합량만 확인 */ /* v007: 오븐 없는 품목(육쪽마늘빵·마늘바게트) 「오븐 기록 없음」 제외 · 배합 소스 입수 막힘 제외 · 크림배합(D2) 빈칸 점검 추가 */   /* v006: 종료 때 생산·CCP 기록을 같이 보내 사무실 포스뱅크로 출력 · v005 (생산실 앱 v036): 품목제조보고 전 제품·원료 생지 문구 */
  const SV = {
    ok: '<svg viewBox="0 0 24 24" width="26" height="26" aria-hidden="true"><circle cx="12" cy="12" r="11" fill="#2E7D32"/><path d="M6.5 12.5l3.6 3.6 7.4-7.6" fill="none" stroke="#fff" stroke-width="2.6" stroke-linecap="round" stroke-linejoin="round"/></svg>',
    warn: '<svg viewBox="0 0 24 24" width="26" height="26" aria-hidden="true"><path d="M12 2.2L23 21.5H1z" fill="#E65100"/><path d="M12 9v6" stroke="#fff" stroke-width="2.6" stroke-linecap="round"/><circle cx="12" cy="18.2" r="1.5" fill="#fff"/></svg>',
    bad: '<svg viewBox="0 0 24 24" width="26" height="26" aria-hidden="true"><circle cx="12" cy="12" r="11" fill="#C62828"/><path d="M8 8l8 8M16 8l-8 8" stroke="#fff" stroke-width="2.6" stroke-linecap="round"/></svg>',
    none: '<svg viewBox="0 0 24 24" width="26" height="26" aria-hidden="true"><circle cx="12" cy="12" r="10" fill="none" stroke="#9E9E9E" stroke-width="2.4"/><path d="M7.5 12h9" stroke="#757575" stroke-width="2.6" stroke-linecap="round"/></svg>',
    wait: '<svg viewBox="0 0 24 24" width="26" height="26" aria-hidden="true"><circle cx="12" cy="12" r="10" fill="none" stroke="#1565C0" stroke-width="2.4"/><path d="M12 6.5V12l3.8 2.4" fill="none" stroke="#1565C0" stroke-width="2.4" stroke-linecap="round"/></svg>',
    flag: '<svg viewBox="0 0 24 24" width="34" height="34" aria-hidden="true"><path d="M5 22V3" stroke="#fff" stroke-width="2.4" stroke-linecap="round"/><path d="M5 4h12l-2.6 4L17 12H5z" fill="#fff"/></svg>'
  };
  const st = document.createElement('style');
  st.textContent = [
    '#fld .dend{display:flex;align-items:center;gap:16px;width:100%;margin:14px 0 6px;padding:16px 18px;min-height:84px;border-radius:16px;border:0;background:#22396F;color:#fff;text-align:left;cursor:pointer;box-sizing:border-box;font-family:inherit}',
    '#fld .dend .di{flex:0 0 auto;display:flex}#fld .dend b{display:block!important;font-size:24px!important;font-weight:800!important;letter-spacing:-.2px;color:#fff!important}#fld .dend small{display:block!important;margin-top:4px;font-size:18px!important;font-weight:600!important;color:#E8ECF6!important;line-height:1.4!important}#fld .dend:active{transform:scale(.99)}',
    '#fld .dend-st{margin:0 0 10px;padding:12px 14px;border:2px solid #CFD6E4;border-radius:14px;background:#fff;color:#1B2433}',
    '#fld .dend-st h4{margin:0 0 6px;font-size:18px!important;color:#22396F!important}#fld .dend-st ol{list-style:none;margin:0;padding:0}',
    '#fld .dend-st li,#dayend-ov li{display:flex;align-items:flex-start;gap:10px;padding:7px 0;font-size:18px!important;line-height:1.4;color:#1B2433!important;border-top:1px solid #EEF1F6}#fld .dend-st li:first-child{border-top:0}',
    '#fld .dend-st li svg,#dayend-ov li svg{flex:0 0 auto;margin-top:1px}#fld .dend-st li em,#dayend-ov li em{font-style:normal;font-weight:800;margin-right:6px;white-space:nowrap}',
    '#fld .dend-st .tm{color:#455A64;font-weight:600;white-space:nowrap}',
    '#dayend-ov{position:fixed;inset:0;z-index:80;background:rgba(13,28,66,.55);display:flex;align-items:center;justify-content:center;padding:16px;box-sizing:border-box}',
    '#dayend-ov .box{width:100%;max-width:720px;max-height:92vh;overflow:auto;background:#fff;border-radius:18px;padding:20px 22px;box-sizing:border-box;color:#1B2433;font-family:inherit}',
    '#dayend-ov h3{margin:0 0 4px;font-size:24px;color:#0D1C42}#dayend-ov .sub{margin:0 0 12px;font-size:17px;color:#37474F;font-weight:600;line-height:1.45;word-break:keep-all}',
    '#dayend-ov ul{list-style:none;margin:0 0 12px;padding:0;border:1px solid #DDE3EE;border-radius:12px}#dayend-ov li{padding:10px 12px}',
    '#dayend-ov li .t{flex:1 1 auto;word-break:keep-all}#dayend-ov li .t small{display:block;font-size:16px;color:#37474F;font-weight:600;margin-top:2px}',
    '#dayend-ov .note{margin:0 0 14px;padding:12px 14px;border-radius:12px;font-size:17px;font-weight:700;line-height:1.45;word-break:keep-all}',
    '#dayend-ov .note.w{background:#FFF3E0;color:#8A3B00;border:2px solid #E65100}#dayend-ov .note.g{background:#E8F5E9;color:#1B5E20;border:2px solid #2E7D32}',
    '#dayend-ov .btns{display:flex;gap:12px;flex-wrap:wrap}#dayend-ov .btns button{flex:1 1 240px;min-height:60px;border-radius:14px;font-size:20px;font-weight:800;cursor:pointer;font-family:inherit}',
    '#dayend-ov .b1{background:#22396F;color:#fff;border:0}#dayend-ov .b2{background:#fff;color:#22396F;border:2px solid #22396F}#dayend-ov .b3{background:#fff;color:#B23C00;border:2px solid #E65100}',
    '#dayend-ov .ld{padding:30px 0;text-align:center;font-size:20px;font-weight:700;color:#22396F}',
    /* v003: 첫 화면 맨 위 「아직 안 쓴 것」 띠 + 확인 창 「지금 채우기」 */
    '#fld .dmiss{margin:0 0 12px;border-radius:16px;overflow:hidden;box-sizing:border-box}',
    '#fld .dmiss>button.dm-h{display:flex;align-items:center;gap:12px;width:100%;min-height:64px;padding:10px 16px;border:0;cursor:pointer;text-align:left;font-family:inherit;box-sizing:border-box}',
    '#fld .dmiss.r{border:3px solid #C62828;background:#FFEBEE}#fld .dmiss.r>button.dm-h{background:#FFEBEE;color:#8E0000}',
    '#fld .dmiss.o{border:3px solid #E65100;background:#FFF3E0}#fld .dmiss.o>button.dm-h{background:#FFF3E0;color:#8A3B00}',
    '#fld .dmiss.g{border:3px solid #2E7D32;background:#E8F5E9}#fld .dmiss.g>button.dm-h{background:#E8F5E9;color:#1B5E20}',
    '#fld .dmiss.n{border:2px solid #CFD6E4;background:#fff}#fld .dmiss.n>button.dm-h{background:#fff;color:#37474F}',
    '#fld .dmiss .dm-l{flex:0 0 auto;font-size:17px!important;font-weight:800!important;color:#fff!important;border-radius:8px;padding:4px 10px;white-space:nowrap}',
    '#fld .dmiss.r .dm-l{background:#C62828}#fld .dmiss.o .dm-l{background:#E65100}#fld .dmiss.g .dm-l{background:#2E7D32}#fld .dmiss.n .dm-l{background:#607D8B}',
    '#fld .dmiss .dm-t{flex:1 1 auto;font-size:21px!important;font-weight:800!important;line-height:1.3;word-break:keep-all;color:inherit!important}#fld .dmiss .dm-t small{display:block;font-size:17px!important;font-weight:600!important;margin-top:2px;color:#37474F!important}',
    '#fld .dmiss .dm-a{flex:0 0 auto;font-size:17px!important;font-weight:800!important;white-space:nowrap;color:inherit!important}',
    '#fld .dmiss .dm-b{background:#fff;padding:4px 12px 12px;border-top:2px solid rgba(0,0,0,.08)}',
    '#fld .dmiss li,#dayend-ov li{list-style:none}#fld .dmiss ul{margin:0;padding:0}',
    '#fld .dmiss .dm-b li{display:flex;align-items:center;gap:10px;padding:10px 0;border-top:1px solid #EEF1F6;font-size:18px!important;line-height:1.4;color:#1B2433!important}#fld .dmiss .dm-b li:first-child{border-top:0}',
    '#fld .dmiss .dm-b li .t,#dayend-ov li .t{flex:1 1 auto;word-break:keep-all}#fld .dmiss .dm-b li .t small{display:block;font-size:17px!important;font-weight:600!important;color:#37474F!important;margin-top:2px}#fld .dmiss .dm-b li em{font-style:normal;font-weight:800;margin-right:6px;white-space:nowrap}',
    '#fld .dfix,#dayend-ov .dfix{flex:0 0 auto;min-height:54px;min-width:128px;padding:6px 14px;border-radius:12px;border:2px solid #22396F;background:#22396F;color:#fff!important;font-size:18px!important;font-weight:800!important;cursor:pointer;font-family:inherit;white-space:nowrap}',
    '#dayend-ov li{align-items:center}#dayend-ov .note.r{background:#FFEBEE;color:#8E0000;border:2px solid #C62828}'
  ].join('');
  document.head.appendChild(st);

  const ymdKst = () => new Date(Date.now() + 9 * 3600e3).toISOString().slice(0, 10);
  const D0 = () => { try { return fldD(); } catch (e) { return ymdKst(); } };
  const isToday = () => D0() === ymdKst();
  const hm = iso => { try { return new Date(new Date(iso).getTime() + 9 * 3600e3).toISOString().slice(11, 16); } catch (e) { return ''; } };
  const E = s => { try { return esc(s); } catch (e) { return String(s == null ? '' : s).replace(/[&<>"]/g, c => ({ '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;' }[c])); } };
  const inner = r => { try { const o = JSON.parse(r.note || '{}'); return typeof o.n === 'string' ? JSON.parse(o.n || '{}') : (o.n || {}); } catch (e) { return {}; } };
  const short = n => String(n || '').replace(/^\[비상품\]\s*/, '비상품 ').replace(/^D[Bb]?\.\s?/, '').replace(/^D\./, '');
  const who = () => { try { return fldWk() || (S.settings && S.settings.reporter) || ''; } catch (e) { return (window.S && S.settings && S.settings.reporter) || ''; } };
  let R = { at: 0, rows: [] }, busy = false, timer = null;

  /* 처리 시각 기준(사무실 PC가 매일 dayendcfg~날짜 줄로 올림). 없으면 아래 기본값 = 2026-12-14 루틴 일정(No.37 매시 15·45분, 09:15~10:00·17:30~18:30 미룸 / No.44 월~토 18:40) */
  const SLOT0 = []; for (let h = 6; h <= 20; h++) SLOT0.push(String(h).padStart(2, '0') + ':15', String(h).padStart(2, '0') + ':45');
  const CFG0 = { slots: SLOT0, block: [['09:15', '10:00'], ['17:30', '18:30']], ecAt: '18:40', ecDays: [1, 2, 3, 4, 5, 6], pickMin: 2,
    shelf: [{"c":"DBA22","n":"D.몽블랑 24EA","d":270,"m":true},{"c":"DBA_29","n":"D.빅몽블랑 16EA","d":270,"m":true},{"c":"DB001","n":"마늘배합","d":0,"m":false},{"c":"DB002","n":"크림배합","d":0,"m":false},{"c":"DB333","n":"D.구운 냉동 소금빵 BOX","d":360,"m":false},{"c":"DBA12","n":"D.육쪽마늘빵 36EA","d":360,"m":false},{"c":"DB_585","n":"D.구운크로와상78 BOX","d":270,"m":false},{"c":"DBG1","n":"DB.구운 골든 통밀소금빵 BOX","d":360,"m":false},{"c":"DBA44","n":"D.빅크로와상 36EA","d":180,"m":false},{"c":"DBA_12","n":"치즈듬뿍 마늘바게트 BOX","d":360,"m":false},{"c":"SD50","n":"Db.마늘바게트 36EA","d":180,"m":true},{"c":"DB2000","n":"D.현미찰생지 65g*30EA","d":270,"m":false},{"c":"202205149891","n":"몽블랑 1EA","d":270,"m":false}] };
  const cfgOf = rows => { const r = lastOf(rows || [], 'dayendcfg~' + D0()); const n = r ? inner(r) : null; return Object.assign({}, CFG0, n && n.slots ? n : {}); };
  const kstNow = (addMin) => new Date(Date.now() + 9 * 3600e3 + (addMin || 0) * 60e3);
  /* 다음 K-HACCP 처리 시각(사무실 PC가 받는 데 최대 2분 포함) */
  const nextKh = cfg => { const hmN = kstNow(cfg.pickMin || 2).toISOString().slice(11, 16); const blk = s => (cfg.block || []).some(b => s >= b[0] && s < b[1]);
    const t = (cfg.slots || []).filter(s => s > hmN && !blk(s))[0]; return t ? t : '내일 ' + ((cfg.slots || []).filter(s => !blk(s))[0] || '아침'); };
  /* 다음 이카운트 자동 입력 시각 */
  const nextEc = cfg => { const n = kstNow(0), dw = n.getUTCDay(), hmN = n.toISOString().slice(11, 16), days = cfg.ecDays || [1, 2, 3, 4, 5, 6], at = cfg.ecAt || '18:40';
    if (days.indexOf(dw) >= 0 && hmN < at) return at;
    for (let i = 1; i <= 7; i++) { const t = new Date(n.getTime() + i * 864e5); if (days.indexOf(t.getUTCDay()) >= 0) return (i === 1 ? '내일 ' : (t.getUTCMonth() + 1) + '/' + t.getUTCDate() + '(' + '일월화수목금토'[t.getUTCDay()] + ') ') + at; }
    return at; };
  const whenTxt = cfg => 'K-HACCP 일지는 ' + nextKh(cfg) + ' 무렵, 이카운트 생산입고Ⅱ는 ' + nextEc(cfg) + '에 조조가 입력합니다';

  /* 생산작업일지(K-HACCP) 점검 — 사무실 PC K-HACCP 도구(khaccp_ccp_write.js kcRead·kcPlan)와 같은 자료·같은 기준
     자료: CCP 「생산작업일보」(이 기기 S.ccp.logs[날짜|prod], 공유 저장소에 더 새 것이 있으면 그것). 일보가 없거나 수량이 다 비었을 때만 날짜별 생산 + ECOUNT 입력 소비기한으로 대신 만듦.
     기준: 소비기한 빈칸(지난 기록 기준 일수가 있는 품목은 사무실이 채움, 기준이 없는 품목은 「직접 입력 필요」), 기준이 섞인 품목의 다른 소비기한, 생산일 이전 소비기한, 입수 모름, 자릿수·불량 수량 */
  const normK = s => String(s || '').replace(/\s+/g, '').replace(/^D[B]?\./, '').replace(/\(.*?\)$/, '');
  /* 같은 일지의 이 기기 사본과 공유 저장소 사본 중 더 새 것 */
  function logOf(rows, D, kind) { let g = null; try { g = ((S.ccp && S.ccp.logs) || {})[D + '|' + kind] || null; } catch (e) {}
    const sv = lastOf(rows, 'ccp~' + D + '|' + kind); if (sv) { const n = inner(sv); if (n && (!g || (n.ts && (!g.ts || n.ts > g.ts)))) g = n; } return g; }
  function prodCheck(rows, D, cfg) {
    const g = logOf(rows, D, 'prod');
    let by = {}; try { by = (ccpProdByDate() || {})[D] || {}; } catch (e) {}
    const itOf = c => { try { return prodItem(c); } catch (e) { return null; } };
    const packOf = (c, n) => { let p = 0; try { const x = itOf(c); p = (x && prodPack(x)) || 0; } catch (e) {} if (!p) { const m = /(\d+)\s*EA/i.exec(n || ''); p = m ? +m[1] : 0; } return p; };
    const kgOf = c => /kg/i.test((itOf(c) || {}).unit || '');
    let X = null;
    if (g && !g.skip) { const del = new Set(g.del || []); X = (g.rows || []).filter(r => !del.has(r.id)).map(r => ({ key: r.key, name: r.name, box: r.box, ea: r.ea, np: r.np, bad: r.bad, exp: r.exp || '', unit: r.unit || '', pack: packOf(r.key, r.name) })); }
    else if (!g && Object.keys(by).length) X = Object.values(by).map(x => ({ key: x.code, name: x.name, box: String(x.ec || ''), ea: '', np: '', exp: x.exp || '', unit: kgOf(x.code) ? 'kg' : '', pack: packOf(x.code, x.name) }));   /* 사무실 앱이 열 때 자동으로 만드는 일보와 같음(소비기한은 빈칸) */
    const empty = !X || !X.some(r => Number(r.box) || Number(r.ea) || Number(r.np));
    if (empty && Object.keys(by).length) { const ec = lastOf(rows, 'ec2req~' + D); const ex = {}; if (ec) (inner(ec).prod || []).forEach(p => { if (p && p.c) ex[p.c] = p.e || ''; });
      X = Object.values(by).map(x => ({ key: x.code, name: x.name, box: String(x.ec || ''), ea: '', np: '', exp: ex[x.code] || x.exp || '', unit: kgOf(x.code) ? 'kg' : '', pack: packOf(x.code, x.name) })); }
    const blank = (X || []).filter(r => r.key && !(Number(r.box) || Number(r.ea) || Number(r.np))).map(r => ({ key: r.key, nm: short(r.name || r.key), name: r.name || '' }));   /* 일보에 줄은 있는데 박스·낱개가 빈 품목 */
    if (!X || !X.some(r => Number(r.box) || Number(r.ea) || Number(r.np))) return { none: true, held: [], ok: [], blank, all: X || [] };
    const shelf = cfg.shelf || []; const pat = r => shelf.find(p => p.c === r.key) || shelf.find(p => normK(p.n) === normK(r.name));
    const addD = (d, n) => { const t = new Date(d + 'T00:00:00Z'); t.setUTCDate(t.getUTCDate() + n); return t.toISOString().slice(0, 10); };
    const held = [], ok = [], diff = [], manl = [];
    X.forEach(r => { const box = Number(r.box) || 0, ea = Number(r.ea) || 0, np = Number(r.np) || 0; if (!box && !ea && !np) return;
      const nm = short(r.name || r.key), why = []; let exp = r.exp; const pt = pat(r);
      let fs = null; try { fs = window.FSK ? FSK.std(r.key, D) : null; } catch (e) {}
      if (r.exp && fs && fs.k === 'std' && r.exp !== fs.v && !r.expManual && !FSK.isMan(r.key, D, r.exp)) diff.push({ k: fs.key, nm, v: r.exp, s: fs });
      try { if (r.exp && window.FSK && FSK.judge(r.key, D, r.exp).red.some(x => /연도/.test(x))) why.push('소비기한 연도 확인(' + r.exp + ')'); } catch (e) {}
      const isM = !!(r.expManual || (window.FSK && FSK.isMan(r.key, D, r.exp))), yr = why.length > 0;   /* v004: 작업자가 「이대로 저장」 확인한 직접 수정 줄은 막지 않음(「소비기한 기준 확인」에 주황으로 표시) */
      if (pt && pt.d != null) { const e2 = addD(D, pt.d); if (!exp) exp = e2; else if (exp !== e2) { if (isM && !yr) { manl.push({ k: r.key, nm, v: exp, s: fs, e2 }); } else if (pt.m) { held.push({ key: r.key, nm, why: (yr ? why.join(', ') + ' · ' : '') + '소비기한 ' + exp + '이 ' + (fs && fs.k === 'std' ? '식품안전나라 기준 ' + fs.m + '개월(' + e2 + ')' : '지난 기록(' + e2 + ')') + '과 다름 — 날짜를 다시 확인하거나 생산량 화면에서 「이대로 저장」 확인' }); return; } else exp = e2; } }
      const kg = /kg/i.test(r.unit), qty = kg ? box : (box ? box * r.pack : 0) + ea + np, bad = np || Number(r.bad) || 0;
      if (box && !kg && !r.pack && !/배합|소스/.test(r.name || '')) why.push('입수(박스당 개수) 모름');   /* v007: 크림·마늘 배합(소스)은 박스가 아니라 배합 수 — 작업자가 고칠 수 없어 막지 않음(K-HACCP 생산작업일지 반영 방식은 사무실 결정 P181) */
      if (!exp) why.push(fs && fs.v ? '소비기한 빈칸 (식품안전나라 ' + fs.m + '개월 제안 ' + fs.v + ' → 생산량 화면 「제안대로 저장」)' : fs && fs.k === 'none' ? '소비기한 직접 입력 필요(' + (fs.sub === 'unrep' ? '품목제조보고 전 제품 — 이혜영 상무님 확인' : fs.sub === 'dough' ? '몽블랑·빅몽블랑 원료 생지, 사내 사용기한' : '식품안전나라 기준이 없는 품목') + ')' : pt ? '소비기한 빈칸' : '소비기한 직접 입력 필요(소비기한 기준이 없는 품목)'); else if (exp <= D && !/배합|소스/.test(r.name || '')) why.push('소비기한이 생산일 이전');
      if (qty > 20000 || box > 2000) why.push('수량 자릿수 확인');
      if (bad > Math.max(qty, 1)) why.push('불량이 생산량보다 많음');
      if (why.length) held.push({ key: r.key, nm, why: why.join(', ') }); else ok.push({ key: r.key, nm }); });
    return { none: false, held, ok, blank, all: X, diff, manl };
  }

  async function pull(force) {
    if (busy) return R; if (!force && Date.now() - R.at < 60000) return R; busy = true;
    try { const D = D0(); const since = new Date(new Date(D + 'T00:00:00+09:00').getTime()).toISOString();
      const j = await shareApi({ action: 'pull', since }); R = { at: Date.now(), rows: (j.rows || []).filter(r => r && !r.del) };
    } catch (e) { R.at = Date.now(); R.err = (e && e.message) || String(e); } finally { busy = false; }
    return R;
  }
  const lastOf = (rows, code) => rows.filter(r => r.code === code).sort((a, b) => a.ts < b.ts ? -1 : 1).pop();

  /* 오늘 기록 점검 — K-HACCP 작성 도구(kcPlan)와 같은 기준. 항목마다 go = 「지금 채우기」로 갈 화면, list = 빠진 것 하나하나 */
  const tmin = t => { const m = /^(\d{1,2}):(\d{2})$/.exec(String(t || '').trim()); return m ? (+m[1]) * 60 + (+m[2]) : null; };
  const isRaw = n => /생지/.test(n || '') && !/분할|데니쉬/.test(n || '');   /* 12/01부터 급속냉동 CCP는 생지만 */
  function check(rows, D) {
    const L = [];
    const ent = (t, go, list, okTxt, noneTxt, k) => list == null ? { k: 'none', t, go, list: [], s: noneTxt } : list.length ? { k: k || 'bad', t, go, list, s: list.join(' / ') } : { k: 'ok', t, go, list: [], s: okTxt };
    const oi = logOf(rows, D, 'oven'), mi = logOf(rows, D, 'metal'), fi = logOf(rows, D, 'freeze');
    const cfg = cfgOf(rows), P = prodCheck(rows, D, cfg);
    const nmOf = {}; (P.all || []).forEach(r => { if (r.key) nmOf[r.key] = r.name; }); const nm = c => short(nmOf[c] || c);
    /* v009 (2026-12-30): 「품목 빼기」로 뺀 품목(pmX off)이 items에 남아 계속 「입력 필요」로 막던 오류 — 살아 있는 줄이 하나도 없는 뺀 품목만 검사에서 제외(줄이 남아 있으면 그대로 검사) */
    const offItem = (g, c, live) => { const x = g && g.pmX && g.pmX[c]; return !!(x && x.off) && !live.some(r => r.code === c); };
    /* 오븐 (D1): 품목마다 시작·종료 줄, 모든 칸(시각·온도·시간·중심온도), 시작~종료 사이 2시간마다 측정 줄 */
    const ovItems = [], ovMiss = [];
    if (oi && !oi.skip) { const del = new Set(oi.del || []); const by = {};
      (oi.rows || []).forEach(r => { if (del.has(r.id) || !r.code) return; if (!(r.time || r.temp || r.min || r.core)) return; (by[r.code] = by[r.code] || []).push(r); });
      [...new Set([...(oi.items || []).filter(c => !offItem(oi, c, (oi.rows || []).filter(r => !del.has(r.id)))), ...Object.keys(by)])].forEach(c => { const rs = by[c] || []; if (rs[0] && rs[0].name) nmOf[c] = nmOf[c] || rs[0].name; ovItems.push(c); const w = [];
        if (!rs.some(r => r.tag === '시작')) w.push('시작 줄 없음'); if (!rs.some(r => r.tag === '종료')) w.push('종료 줄 없음');
        if (rs.some(r => !r.time || !r.temp || !r.min || !r.core)) w.push('빈칸 있음');
        const s0 = rs.find(r => r.tag === '시작'), e0 = rs.find(r => r.tag === '종료'), S1 = s0 && tmin(s0.time), E1 = e0 && tmin(e0.time);
        if (S1 != null && E1 != null && E1 > S1) { const mids = rs.filter(r => r.tag !== '시작' && r.tag !== '종료').map(r => tmin(r.time)).filter(x => x != null); const mm = [];
          for (let t = S1 + 120; t < E1; t += 120) if (!mids.some(m => Math.abs(m - t) <= 30)) mm.push(String(Math.floor(t / 60) % 24).padStart(2, '0') + ':' + String(t % 60).padStart(2, '0'));
          if (mm.length) w.push('2시간 측정 줄 빠짐(' + mm.join(', ') + ')'); }
        if (w.length) ovMiss.push(nm(c) + ' ' + w.join(', ')); }); }
    /* 금속검출 (D3): 품목마다 작업 전·제품 확인(공정품)·작업 후 줄 */
    const mtItems = [], mtMiss = [];
    if (mi && !mi.skip) { const del = new Set(mi.del || []); const rs = (mi.rows || []).filter(r => !del.has(r.id));
      const noc = k => rs.find(r => r.kind === k && !r.code && r.time) || rs.find(r => r.kind === k && !r.code);
      [...new Set([...(mi.items || []).filter(c => !offItem(mi, c, rs)), ...rs.filter(r => r.kind === 'item' && r.code).map(r => r.code)])].filter(c => !/^mix:/.test(c)).forEach((c, ix) => { mtItems.push(c);
        const it = rs.find(r => r.kind === 'item' && r.code === c && r.time) || rs.find(r => r.kind === 'item' && r.code === c); if (it && it.name) nmOf[c] = nmOf[c] || it.name;
        const pre = rs.find(r => r.kind === 'pre' && r.code === c) || (ix === 0 ? noc('pre') : rs.find(r => r.kind === 'pre' && !r.code && r.time));
        const post = rs.find(r => r.kind === 'post' && r.code === c) || (ix === 0 ? noc('post') : rs.find(r => r.kind === 'post' && !r.code && r.time)); const w = [];
        if (!pre || !pre.time || !pre.fe || !pre.sus) w.push('작업 전 점검');
        if (!it || !it.time || !it.fe || !it.sus || !it.p || !it.fep || !it.susp) w.push('제품 확인(공정품) 줄');
        if (rs.filter(r => r.kind === 'item' && r.code === c && r.time).length > 1) w.push('제품 확인 줄이 여러 개(1줄만 남기기)');
        if (!post || !post.time || !post.fe || !post.sus) w.push('작업 후 점검');
        if (w.length) mtMiss.push(nm(c) + ' ' + w.join(', ')); }); }
    /* 오븐 제품은 오븐 → 금속으로 끝: 한쪽만 있으면 다른 쪽이 빠진 것 */
    /* v007 (2026-12-18): 오븐 CCP가 없는 품목(육쪽마늘빵·마늘바게트 등 빵 입고 품목)은 금속만 하므로 「오븐 기록 없음」에서 뺌 — 12/17 「오븐 가열」이 계속 떠서 작업 종료가 막힘 */
    const ccpAt = c => { const sv = window.__ccpCtxD; window.__ccpCtxD = D; try { const it = (typeof prodItem === 'function' && prodItem(c)) || { code: c, name: nmOf[c] || '' }; return typeof ccpOf === 'function' ? (ccpOf(it) || {}) : null; } catch (e) { return null; } finally { window.__ccpCtxD = sv; } };
    const mtOv = mtItems.filter(c => { const o = ccpAt(c); return !o || o.oven; });
    if (!ovItems.length && mtOv.length) ovMiss.push('오븐 기록 없음 (금속검출한 품목: ' + mtOv.map(nm).join(', ') + ')');
    if (ovItems.length && !mtItems.length) mtMiss.push('금속검출 기록 없음 (오븐 품목: ' + ovItems.map(nm).join(', ') + ')');
    /* 생산작업일지 (K-HACCP) = 생산량 입력 */
    const heldKey = new Set(P.held.map(h => h.key)), okKey = new Set(P.ok.map(h => h.key)); const worked = [...new Set([...ovItems, ...mtItems])];
    const pMiss = P.held.map(h => h.nm + ' ' + h.why); const seen = new Set();
    const blankAdd = (c, n) => { if (okKey.has(c) || heldKey.has(c) || seen.has(c)) return; seen.add(c); pMiss.push(n + ' 생산량(박스·낱개) 빈칸'); };
    worked.forEach(c => blankAdd(c, nm(c))); P.blank.forEach(b => blankAdd(b.key, b.nm));
    const prodAny = worked.length || (P.all || []).length;
    /* 금속 통과 수량 = K-HACCP 생산작업일지 생산량 → 생산작업일지가 막힌 품목은 금속도 못 씀(같이 표시) */
    mtItems.filter(c => !okKey.has(c)).forEach(c => mtMiss.push(nm(c) + ' 통과 수량(생산량 입력부터)'));
    L.push(ent('오븐 가열 (D1)', 'oven', ovItems.length || ovMiss.length ? ovMiss : null, '품목 ' + ovItems.length + '개 시작·종료까지 입력됨', '오늘 기록 없음'));
    L.push(ent('생산작업일지 (생산량 입력)', 'qty', prodAny ? (P.none && !pMiss.length ? ['생산량 입력이 없습니다'] : pMiss) : null, '품목 ' + P.ok.length + '개 수량·소비기한 확인됨', '오늘 생산 기록 없음'));
    /* v004: 식품안전나라 기준과 다른 소비기한(생산작업일보 + ECOUNT 저장분) — 직접 수정 확인을 받은 줄은 통과 */
    { const dl = (P.diff || []).slice(); const ecR = lastOf(rows, 'ec2req~' + D);
      if (ecR && window.FSK) (inner(ecR).prod || []).forEach(p => { if (!p || !p.e || p.em || /직접 수정/.test(p.es || '')) return; let s = null; try { s = FSK.std(p.c, D); } catch (e) {} if (!s || s.k !== 'std' || p.e === s.v || FSK.isMan(p.c, D, p.e)) return; dl.push({ k: s.key, nm: short(p.n || p.c), v: p.e, s }); });
      const seen2 = new Set(), sd = x => String(x).slice(2).replace(/-/g, '.');
      (P.manl || []).forEach(x => dl.push({ k: x.k, nm: x.nm, v: x.v, s: x.s || { m: '?', v: x.e2 }, man: 1 }));
      const lst = dl.filter(x => { const k = x.k + '|' + x.v; if (seen2.has(k)) return false; seen2.add(k); return true; }).map(x => x.nm + ' ' + sd(x.v) + (x.man ? ' — 직접 수정(작업자 확인함) · 식품안전나라 ' : ' — 식품안전나라 ') + x.s.m + '개월(' + sd(x.s.v) + ')과 다름');
      if (lst.length) L.push(ent('소비기한 기준 확인', 'qty', lst, '', '', 'warn')); }
    L.push(ent('금속검출 (D3)', 'metal', mtItems.length || mtMiss.length ? mtMiss : null, '품목 ' + mtItems.length + '개 작업 전·제품·작업 후 입력됨', '오늘 기록 없음'));
    /* 크림배합 (D2) v007 (2026-12-18): 육쪽마늘빵처럼 배합 CCP 품목을 만든 날은 배합 줄(보관시작·배합량·품온·작업장온도·소진시간)이 다 있어야 K-HACCP D2가 자동으로 써짐 */
    { const xi = logOf(rows, D, 'mix'); const xr = []; if (xi && !xi.skip) { const del = new Set(xi.del || []); (xi.rows || []).forEach(r => { if (del.has(r.id) || !/^mix:/.test(String(r.code || ''))) return; if (!(r.start || r.kg || r.temp || r.room || r.end)) return; xr.push(r); }); }
      /* v008 (2026-12-18, 상무님 결정 P185): 마늘배합(마늘소스)은 CCP 아님 — 크림 줄만 D2 빈칸 점검, 마늘 줄은 배합량(kg, 생산작업일지용)만 확인 */
      const isGar = r => /마늘/.test(String(r.name || '')) && !/크림|빵|바게트/.test(String(r.name || ''));
      const xg = xr.filter(isGar); for (let i = xr.length - 1; i >= 0; i--) if (isGar(xr[i])) xr.splice(i, 1);
      const miss = []; const LB = { start: '보관시작', kg: '배합량', temp: '품온', room: '작업장온도', end: '소진시간' };
      xr.forEach(r => { const w = Object.keys(LB).filter(f => !String(r[f] || '').trim()).map(f => LB[f]); if (w.length) miss.push(short(r.name || '배합') + ' ' + (r.start || '') + ' ' + w.join('·') + ' 빈칸'); });
      const need = [...new Set([...worked, ...(P.all || []).filter(r => r.key && (Number(r.box) || Number(r.ea) || Number(r.np))).map(r => r.key)])].filter(c => { const o = ccpAt(c); return o && o.mix && !isGar({ name: nm(c) }); });
      if (need.length && !xr.length) miss.push('배합 기록 없음 (' + need.map(nm).join(', ') + ')');
      if (xr.length || need.length) L.push(ent('크림배합 (D2)', 'mix', miss, xr.length + '줄 소진시간까지 입력됨'));
      if (xg.length) { const gm = xg.filter(r => !String(r.kg || '').trim()).map(r => short(r.name || '마늘배합') + ' ' + (r.start || '') + ' 배합량 빈칸'); L.push(ent('마늘소스 배합 기록 (CCP 아님)', 'mix', gm, xg.length + '줄 · 냉동마늘 해동일지도 작성')); } }
    /* 급속냉동 (D4): 생지만. 급냉 전·후 시각·온도, 생지를 만들었는데 급냉 기록 없음 */
    { const fr = []; if (fi && !fi.skip) { const del = new Set(fi.del || []); (fi.rows || []).forEach(r => { if (!r.code || del.has(r.id) || !(r.t1 || r.v1 || r.t2 || r.v2)) return; if (D >= '2026-12-01' && !isRaw(r.name || nmOf[r.code])) return; fr.push(r); }); }
      const miss = []; fr.forEach(r => { const w = []; if (!r.t1 || !r.v1) w.push('급냉 전 시각·온도'); if (!r.t2 || !r.v2) w.push('급냉 후 시각·온도'); if (w.length) miss.push(short(r.name || nmOf[r.code] || r.code) + ' ' + w.join(', ')); });
      const rawMade = (P.all || []).filter(r => r.key && isRaw(r.name) && (Number(r.box) || Number(r.ea) || Number(r.np))).map(r => r.key);
      rawMade.forEach(c => { if (!fr.some(r => r.code === c)) miss.push(nm(c) + ' 급냉 기록 없음'); });
      if (fr.length || rawMade.length) L.push(ent('급속냉동 (D4 · 생지)', 'freeze', miss, fr.length + '줄 급냉 후까지 입력됨')); }
    /* ECOUNT 입력 (생산입고Ⅱ) */
    const ec = lastOf(rows, 'ec2req~' + D); const ET = 'ECOUNT 입력 (생산입고Ⅱ)';
    if (!ec) L.push(ent(ET, 'ec', prodAny ? ['아직 저장 안 함 — 생산량·원료 사용량·소비기한 저장'] : null, '', '오늘 생산 없음'));
    else { const n = inner(ec); const prod = n.prod || [], cons = n.cons || []; const noE = prod.filter(p => !p.e).map(p => short(p.n || p.c) + ' 소비기한 빈칸');
      if (!prod.length) L.push(ent(ET, 'ec', ['만든 제품이 비어 있음']));
      else if (noE.length) L.push(ent(ET, 'ec', noE));
      else if (!cons.length) L.push(ent(ET, 'ec', ['원료 사용량이 없음(조조는 배합표로 채우지 않음)'], '', '', 'warn'));
      else L.push(ent(ET, 'ec', [], hm(ec.ts) + ' 저장 · 제품 ' + prod.length + '개 · 원료 ' + cons.length + '줄')); }
    if (!who()) L.push(ent('작업자', 'who', ['작업자(서명)를 먼저 골라 주세요'], '', '', 'warn'));
    return L;
  }
  const blocking = L => L.filter(x => x.k === 'bad' || x.k === 'warn');
  const missCount = L => blocking(L).reduce((a, x) => a + Math.max(1, (x.list || []).length), 0);

  /* 진행 상태: 요청 줄 + 사무실 PC·조조가 남긴 상태 줄 + ec2done */
  function status(rows, D) {
    const pre = 'dayend~' + D + '~';
    const reqs = rows.filter(r => String(r.code || '').startsWith(pre) && !/~st~/.test(r.code)).sort((a, b) => a.ts < b.ts ? -1 : 1);
    let loc = []; try { loc = JSON.parse(localStorage.getItem('wonryo_dayend') || '[]').filter(x => x.d === D); } catch (e) {}
    const req = [...reqs.map(r => ({ ts: r.ts, by: inner(r).by })), ...loc].sort((a, b) => a.ts < b.ts ? -1 : 1).pop();
    if (!req) return null;
    const sts = rows.filter(r => String(r.code || '').startsWith(pre + 'st~')).map(r => Object.assign({ ts: r.ts }, inner(r))).filter(s => !s.req || s.req >= req.ts).sort((a, b) => a.ts < b.ts ? -1 : 1);
    const S2 = { req, recv: null, run: null, kh: null, ec: null };
    sts.forEach(s => { if (s.stage === 'recv' && !S2.recv) S2.recv = s; if (s.stage === 'run' || s.kh || s.ec) S2.run = S2.run || s; if (s.kh) S2.kh = Object.assign({ at: s.ts }, s.kh); if (s.ec) S2.ec = Object.assign({ at: s.ts }, s.ec); });
    const ed = lastOf(rows, 'ec2done~' + D); if (ed && (!S2.ec || S2.ec.st !== 'ok')) { const n = inner(ed); if (!S2.ec || ed.ts > S2.ec.at) S2.ec = { st: 'ok', msg: '전표 ' + (n.slip || '') + ' 입력', at: ed.ts }; }
    return S2;
  }
  const RES = { ok: ['ok', '완료', '#1B5E20'], hold: ['warn', '보류', '#8A3B00'], fail: ['bad', '확인 필요', '#B71C1C'], run: ['wait', '처리 중', '#0D47A1'], wait: ['wait', '대기', '#0D47A1'] };
  function stHtml(S2) {
    if (!S2) return '';
    const li = (k, lab, col, txt, tm) => '<li>' + SV[k] + '<span><em style="color:' + col + '">' + lab + '</em>' + E(txt) + (tm ? ' <span class="tm">' + tm + '</span>' : '') + '</span></li>';
    let h = '<div class="dend-st"><h4>오늘 작업 종료 진행 상황</h4><ol>';
    h += li('ok', '1. 조조에게 전달됨', '#1B5E20', S2.req.by ? '(' + S2.req.by + ')' : '', hm(S2.req.ts));
    h += S2.recv ? li('ok', '2. 사무실 PC 받음', '#1B5E20', S2.recv.msg || '', hm(S2.recv.ts)) : li('wait', '2. 사무실 PC 받는 중', '#0D47A1', '보통 2분 안에 받습니다', '');
    const done = (S2.kh && /ok|hold|fail/.test(S2.kh.st)) && (S2.ec && /ok|hold|fail/.test(S2.ec.st));
    if (S2.recv) h += S2.run ? li(done ? 'ok' : 'wait', done ? '3. 처리 끝' : '3. 처리 중', done ? '#1B5E20' : '#0D47A1', done ? '' : '조조가 K-HACCP·이카운트를 입력하고 있습니다', hm(S2.run.ts)) : li('wait', '3. 처리 대기', '#0D47A1', S2.recv.next || '조조가 곧 시작합니다', '');
    const one = (nm, o) => { if (!o) return li('none', nm, '#455A64', ' 대기', ''); const m = RES[o.st] || RES.wait; return li(m[0], nm + ' ' + m[1], m[2], o.msg ? ' · ' + o.msg : '', hm(o.at)); };
    h += one('4. K-HACCP 일지', S2.kh) + one('5. 이카운트 생산입고Ⅱ', S2.ec);
    return h + '</ol></div>';
  }

  const cardSub = S2 => { if (!S2) return '모든 입력을 끝냈으면 눌러 주세요. 누르면 ' + whenTxt(cfgOf(R.rows));
    const fin = S2.kh && S2.ec && /ok|hold|fail/.test(S2.kh.st) && /ok|hold|fail/.test(S2.ec.st);
    return hm(S2.req.ts) + ' 보냄 · ' + (fin ? '처리 끝 (아래 결과 확인)' : '진행 상황은 아래에서 확인') + ' · 더 고쳤으면 다시 누르세요'; };
  const cardHtml = S2 => '<button type="button" class="dend" data-dend="1"><span class="di">' + SV.flag + '</span><span><b>오늘 작업 종료</b><small>' + E(cardSub(S2)) + '</small></span></button>' + stHtml(S2);

  /* v003: 첫 화면 맨 위 「아직 안 쓴 것 N건」 띠 (같은 검사 함수, 누르면 목록 + 「지금 채우기」) */
  let missOpen = false;
  const LAB = { ok: ['완료', '#1B5E20'], bad: ['입력 필요', '#B71C1C'], warn: ['확인 필요', '#8A3B00'], none: ['오늘 없음', '#455A64'] };
  const liHtml = (x, fix) => '<li>' + SV[x.k] + '<span class="t"><em style="color:' + LAB[x.k][1] + '">[' + LAB[x.k][0] + ']</em>' + E(x.t) + '<small>' + E(x.s) + '</small></span>' + (fix && (x.k === 'bad' || x.k === 'warn') && x.go ? '<button type="button" class="dfix" data-dfix="' + E(x.go) + '">지금 채우기</button>' : '') + '</li>';
  function missHtml() {
    if (!R.at) return '<div class="dmiss n"><button type="button" class="dm-h" data-dmiss="1"><span class="dm-l">확인 중</span><span class="dm-t">아직 안 쓴 것 확인 중…</span></button></div>';
    const L = check(R.rows || [], D0()), B = blocking(L), n = missCount(L);
    if (!B.length) return '<div class="dmiss g"><button type="button" class="dm-h" data-dmiss="1"><span class="dm-l">완료</span><span class="dm-t">빠진 것 없음<small>오늘 기록이 모두 채워졌습니다. 다 끝났으면 아래 「오늘 작업 종료」를 눌러 주세요</small></span><span class="dm-a">' + (missOpen ? '접기 ▲' : '보기 ▼') + '</span></button>' + (missOpen ? '<div class="dm-b"><ul>' + L.map(x => liHtml(x, false)).join('') + '</ul></div>' : '') + '</div>';
    const red = B.some(x => x.k === 'bad');
    return '<div class="dmiss ' + (red ? 'r' : 'o') + '"><button type="button" class="dm-h" data-dmiss="1"><span class="dm-l">' + (red ? '입력 필요' : '확인 필요') + '</span><span class="dm-t">아직 안 쓴 것 ' + n + '건<small>' + E(B.map(x => x.t.replace(/\s*\(.*\)$/, '')).join(' · ')) + ' — 다 채워야 「오늘 작업 종료」가 됩니다</small></span><span class="dm-a">' + (missOpen ? '접기 ▲' : '눌러서 보기 ▼') + '</span></button>'
      + (missOpen ? '<div class="dm-b"><ul>' + B.map(x => liHtml(x, true)).join('') + '</ul></div>' : '') + '</div>';
  }
  function paintMiss() {
    try { if (!FLD.open || FLD.step !== 'home' || !isToday()) return; const box = document.getElementById('fld'); if (!box) return;
      const html = '<div class="dmiss-wrap">' + missHtml() + '</div>'; const old = box.querySelector('.dmiss-wrap'); if (old) { old.outerHTML = html; unzoom(); return; }
      const a = box.querySelector('.khsw') || box.querySelector('.fbr') || box.querySelector('.fsf-pk') || box.querySelector('.fsf');
      if (a) a.insertAdjacentHTML('beforebegin', html); else { const m = box.querySelector('.fpc-main') || box.querySelector('.fld-body') || box; m.insertAdjacentHTML('afterbegin', html); }
    } catch (e) {} finally { unzoom(); }
  }
  /* PC 화면은 본문 전체를 줄여(zoom 0.75 등) 보여 줌 → 띠만 원래 크기(글자 17px·버튼 54px 이상)로 되돌림 */
  function unzoom() { try { const w = document.querySelector('#fld .dmiss-wrap'); if (!w) return; let z = 1, el = w.parentElement; while (el && el !== document.documentElement) { const v = parseFloat(getComputedStyle(el).zoom); if (v > 0) z *= v; el = el.parentElement; }
      w.style.zoom = z < 0.98 ? String(Math.min(1.5, 1 / z)) : ''; } catch (e) {} }
  function paint() {
    paintMiss();
    try { if (!FLD.open || FLD.step !== 'home' || !isToday()) return; const box = document.getElementById('fld'); if (!box) return;
      const S2 = status(R.rows || [], D0()); const html = '<div class="dend-wrap">' + cardHtml(S2) + '</div>';
      const old = box.querySelector('.dend-wrap'); if (old) { old.outerHTML = html; return; }
      const a = box.querySelector('.ec2-go') || box.querySelector('.fkr') || box.querySelector('.fsf');
      if (a) a.insertAdjacentHTML('afterend', html); else { const f = box.querySelector('.fapp-foot'); if (f) f.insertAdjacentHTML('beforebegin', html); else box.insertAdjacentHTML('beforeend', html); }
    } catch (e) {}
  }
  function schedule() { clearTimeout(timer); timer = setTimeout(async () => { try { if (FLD.open && FLD.step === 'home' && isToday() && !document.hidden) { await pull(true); paint(); } } catch (e) {} schedule(); }, 60000); }

  /* 「지금 채우기」: 그 입력 화면으로 바로 (앱의 원래 버튼 동작을 그대로 씀) */
  function go(t) {
    ovClose(); missOpen = false;
    const box = document.getElementById('fld'); if (!box) return;
    const tap = (attr, val) => { const b = document.createElement('button'); b.type = 'button'; b.style.display = 'none'; b.setAttribute(attr, val); box.appendChild(b); try { b.click(); } finally { b.remove(); } };
    try {
      if (t === 'ec') { if (FLD.step !== 'home') { FLD.step = 'home'; fieldRender(); } const b = box.querySelector('[data-e2go]'); if (b) b.click(); else toast('첫 화면의 「ECOUNT 입력」을 눌러 주세요', 3500); return; }
      if (t === 'who') { const b = box.querySelector('.fld-top [data-f="who"]'); if (b) { b.click(); return; } FLD.step = 'who'; fieldRender(); return; }
      tap('data-fgo', t);   /* oven·metal·freeze = CCP 단계, qty = 생산량 입력(생산작업일보·소비기한) */
      try { box.scrollTop = 0; window.scrollTo(0, 0); } catch (e) {}
    } catch (e) { toast('화면을 열지 못했습니다 — 첫 화면에서 해당 단계를 눌러 주세요', 3500); }
  }

  /* 확인 창 */
  function ov(html) { let o = document.getElementById('dayend-ov'); if (!o) { o = document.createElement('div'); o.id = 'dayend-ov'; document.body.appendChild(o); o.addEventListener('click', onOv, true); } o.innerHTML = '<div class="box">' + html + '</div>'; }
  function ovClose() { const o = document.getElementById('dayend-ov'); if (o) o.remove(); }
  /* 막혔을 때 사무실에 한 줄(같은 날 같은 내용은 한 번) → 사무실 PC 감시가 이혜영 상무님 텔레그램으로 알림 */
  async function recordBlock(D, L) {
    const miss = blocking(L).flatMap(x => (x.list.length ? x.list : [x.s]).map(s => x.t + ': ' + s)).slice(0, 20); const sig = D + '|' + miss.join('|');
    let done = []; try { done = JSON.parse(localStorage.getItem('wonryo_dayendblk') || '[]'); } catch (e) {}
    if (done.includes(sig)) return;
    const ts = new Date().toISOString(), by = who();
    const row = { ts, week: '', code: 'dayendblk~' + D + '~' + ts, name: '오늘 작업 종료 막힘', kind: 'plog', note: JSON.stringify({ x: 'dayendblk', n: JSON.stringify({ d: D, by, miss, n: missCount(L), ver: VER }) }) };
    try { const sh = shareCfg(); await shareApi({ rows: [row], user: (S.settings && S.settings.reporter) || '', device: sh.device });
      localStorage.setItem('wonryo_dayendblk', JSON.stringify(done.filter(s => s.slice(0, 10) >= D).concat(sig).slice(-30))); } catch (e) {}
  }
  async function openCheck(opt) {
    const dry = !!(opt && opt.dry);   /* dry = 시험용(막힘 기록을 남기지 않음) */
    const D = D0(); if (!isToday()) { toast('지난 날짜는 조조에게 말로 요청해 주세요'); return; }
    ov('<div class="ld">오늘 기록을 다시 확인하고 있습니다…</div>');
    await pull(true);
    if (R.err && !(R.rows || []).length) { ov('<h3>인터넷 연결을 확인해 주세요</h3><p class="sub">공유 저장소를 읽지 못했습니다: ' + E(R.err) + '</p><div class="btns"><button type="button" class="b2" data-dx="close">닫기</button></div>'); return; }
    const L = check(R.rows || [], D), cfg = cfgOf(R.rows || []); const B = blocking(L), n = missCount(L);
    let h = '<h3>' + (B.length ? '아직 작업 종료를 할 수 없습니다' : '오늘 작업 종료 전 확인') + '</h3><p class="sub">' + D.slice(5).replace('-', '월 ') + '일 · 작업자 ' + E(who() || '선택 안 함') + ' · 사무실 PC와 같은 기준으로 확인했습니다</p><ul>';
    L.forEach(x => { h += liHtml(x, true); });
    h += '</ul>';
    if (B.length) h += '<div class="note r">아직 안 쓴 것이 ' + n + '건 있습니다. 「지금 채우기」를 눌러 모두 채운 뒤 다시 「오늘 작업 종료」를 눌러 주세요.<br>모두 [완료] 또는 [오늘 없음]이 되어야 종료됩니다. 빠진 내용은 이혜영 상무님께도 알려집니다.</div><div class="btns"><button type="button" class="b1" data-dx="close">닫고 채우기</button></div>';
    else h += '<div class="note g">빠진 곳이 없습니다. 보내면 사무실 PC가 2분 안에 받고, ' + E(whenTxt(cfg)) + '.</div><div class="btns"><button type="button" class="b1" data-dx="send">오늘 작업 종료 보내기</button><button type="button" class="b2" data-dx="close">취소</button></div>';
    ov(h); ovClose.L = L; missOpen = false; paint();
    if (B.length && !dry) recordBlock(D, L);
  }
  /* v006 출력용 글: 사무실 dashboard\kiosk_daily_print.js kdpData·kdpBuild와 같은 내용·양식 */
  function prData(D) {
    const L = (ccpS().logs || {}); const G = t => L[D + '|' + t] || null;
    const live = g => (g && g.rows || []).filter(r => !(g.del || []).includes(r.id));
    const has = (r, fs) => fs.some(f => r[f] !== '' && r[f] != null && String(r[f]).trim() !== '');
    const short = n => String(n || '').replace(/^(D|DB|Db)\./, '').replace(/^\[비상품\]\s*/, '').trim();
    const st = (type, sec, r) => { try { const x = ccpRowState(type, sec, r, D) || {}; return { bad: x.bad || [], miss: !!x.miss }; } catch (e) { return { bad: null, miss: false }; } };
    const sg = rows => [...new Set(rows.map(r => r.sg).filter(Boolean))].join('·');
    const note = g => { const a = []; if (g && g.dev && !/^이탈\s*내용\s*없음$/.test(g.dev.trim())) a.push('이탈내용: ' + g.dev); if (g && g.act && !/^특이\s*사항\s*없음$/.test(g.act.trim())) a.push('개선조치: ' + g.act); return a; };
    const S0 = x => (x === '' || x == null) ? '' : String(x).trim();
    const tmin = t => { const m = String(t || '').match(/^(\d{1,2}):(\d{2})/); return m ? (+m[1]) * 60 + (+m[2]) : 9999; };
    const out = {};
    let pr = live(G('prod')).filter(r => has(r, ['box', 'ea', 'np'])).map(r => ({ n: short(r.name), box: S0(r.box), ea: S0(r.ea), np: S0(r.np), kg: r.unit === 'kg' }));
    if (!pr.length) { try { const by = ccpProdByDate()[D] || {}; pr = Object.values(by).map(x => ({ n: short(x.name), box: x.ec ? String(Math.round(x.ec * 1000) / 1000) : '', ea: '', np: '', kg: false })); } catch (e) { } }
    out.prod = pr;
    { const g = G('oven'), rows = live(g).filter(r => has(r, ['time', 'temp', 'min', 'core']));
      if (rows.length) { const tagOrd = t => t === '시작' ? 0 : t === '종료' ? 2 : 1; const m = new Map(); rows.forEach(r => { const k = r.code || r.name; if (!m.has(k)) m.set(k, []); m.get(k).push(r); });
        out.oven = { sg: sg(rows), note: note(g), items: [...m.values()].map(rs => { rs.sort((a, b) => tmin(a.time) - tmin(b.time) || tagOrd(a.tag) - tagOrd(b.tag)); return { n: short(rs[0].name), rows: rs.map(r => Object.assign({ tag: S0(r.tag), time: S0(r.time), temp: S0(r.temp), min: S0(r.min), core: S0(r.core) }, st('oven', 'rows', r))) }; }) }; } }
    { const g = G('freeze'), rows = live(g).filter(r => has(r, ['t1', 'v1', 't2', 'v2']));
      if (rows.length) out.freeze = { sg: sg(rows), note: note(g), rows: rows.map(r => Object.assign({ n: short(r.name), t1: S0(r.t1), v1: S0(r.v1), t2: S0(r.t2), v2: S0(r.v2) }, st('freeze', 'rows', r))) }; }
    { const g = G('mix'), rows = live(g).filter(r => has(r, ['start', 'kg', 'temp', 'room', 'end']));
      if (rows.length) { const m = new Map(); rows.forEach(r => { if (!m.has(r.name)) m.set(r.name, []); m.get(r.name).push(r); });
        out.mix = { sg: sg(rows), note: note(g), items: [...m.entries()].map(([n, rs]) => { rs.sort((a, b) => tmin(a.start) - tmin(b.start)); return { n: short(n), rows: rs.map(r => Object.assign({ start: S0(r.start), kg: S0(r.kg), temp: S0(r.temp), room: S0(r.room), end: S0(r.end) }, st('mix', 'rows', r))) }; }) }; } }
    { const g = G('metal'), rows = live(g).filter(r => has(r, ['time', 'fe', 'sus', 'p', 'fep', 'susp'])), pass = (g && g.pass || []).filter(p => has(p, ['passed', 'det']));
      if (rows.length || pass.length) {
        const kOrd = k => k === 'pre' ? 0 : k === 'post' ? 2 : 1; const named = {};
        rows.forEach(r => { if (r.kind === 'item' && r.code) named[r.code] = r.name; }); pass.forEach(p => { if (p.code && !named[p.code]) named[p.code] = p.name; });
        const m = new Map(); rows.forEach(r => { const k = r.code || '_'; if (!m.has(k)) m.set(k, []); m.get(k).push(r); }); pass.forEach(p => { if (!m.has(p.code)) m.set(p.code, []); });
        out.metal = { sg: sg(rows), note: note(g), groups: [...m.entries()].map(([code, rs]) => { rs.sort((a, b) => kOrd(a.kind) - kOrd(b.kind) || tmin(a.time) - tmin(b.time)); const p = pass.find(x => x.code === code);
          return { n: short(named[code] || (code === '_' ? '공통' : code)), rows: rs.map(r => Object.assign({ kind: r.kind, time: S0(r.time), fe: S0(r.fe), sus: S0(r.sus), p: S0(r.p), fep: S0(r.fep), susp: S0(r.susp) }, st('metal', 'rows', r))), pass: p ? Object.assign({ passed: S0(p.passed), det: S0(p.det) }, st('metal', 'pass', p)) : null }; }) }; } }
    return out;
  }
  function prJudge(list) {
    if (!list.length || list.some(x => x.bad === null)) return null;
    const bads = [...new Set(list.flatMap(x => x.bad))];
    if (bads.length) return '@JUDGE 기준 이탈 확인|' + bads.join(', ');
    if (list.some(x => x.miss)) return '@JUDGE 빈칸 확인|입력 안 된 칸이 있습니다';
    return '@JUDGE 적합|한계기준 이탈 없음 (앱 검사 기준)';
  }
  function prBuild(D, d, by, ts) {
    const v = x => (x === '' || x == null) ? '-' : String(x).replace(/\|/g, '/');
    const kst = new Date(new Date(ts).getTime() + 9 * 3600e3).toISOString(); const hm0 = kst.slice(11, 16), md0 = (+kst.slice(5, 7)) + '/' + (+kst.slice(8, 10));
    const wd = '일월화수목금토'[new Date(D + 'T12:00:00Z').getUTCDay()];
    const [yy, mm, dd] = D.split('-').map(Number);
    const Lx = [`@DATE ${yy}년 ${mm}월 ${dd}일 (${wd})`, `@SUBT 오늘 작업 종료 ${hm0}` + (by ? ' · 작업자 ' + String(by).replace(/\|/g, '/') : '')];
    let n = 0;
    if (d.prod && d.prod.length) { n++; const kg = d.prod.some(r => r.kg); Lx.push(`@SEC 생산품목|${d.prod.length}건`, `@GRID 품목:46|박스${kg ? '^/kg' : ''}|낱개|비상품`); d.prod.forEach(r => Lx.push(`@ROW ${v(r.n)}|${v(r.box)}|${v(r.ea)}|${v(r.np)}`)); }
    const tail = (s, all) => { s.note.forEach(t => Lx.push('@NOTE ' + t)); const j = prJudge(all); if (j) Lx.push(j); };
    if (d.oven) { n++; Lx.push('@SEC 오븐 가열|CCP-1B'); if (d.oven.sg) Lx.push('@KV 기록|' + d.oven.sg); const all = [];
      d.oven.items.forEach(it => { Lx.push('@ITEM ' + it.n, '@GRID 구분:22|시각|온도^℃|시간^(분)|품온^℃'); it.rows.forEach(r => { all.push(r); Lx.push(`@ROW ${v(r.tag)}|${v(r.time)}|${v(r.temp)}|${v(r.min)}|${v(r.core)}`); }); });
      tail(d.oven, all); }
    if (d.freeze) { n++; Lx.push('@SEC 급속냉동|CCP-1B'); if (d.freeze.sg) Lx.push('@KV 기록|' + d.freeze.sg);
      const tm = s => { const m = String(s || '').match(/^(\d{1,2}):(\d{2})/); return m ? (+m[1]) * 60 + (+m[2]) : null; };
      const dur = r => { const a = tm(r.t1), b = tm(r.t2); if (a == null || b == null) return '-'; let x = b - a; if (x <= 0) x += 1440; return x >= 60 ? Math.floor(x / 60) + '시간' + (x % 60 ? ' ' + x % 60 + '분' : '') : x + '분'; };
      d.freeze.rows.forEach(r => { Lx.push('@ITEM ' + r.n, `@KV 냉동 전|${v(r.t1)}   ${r.v1 ? r.v1 + '℃' : '-'}`, `@KV 냉동 후|${v(r.t2)}   ${r.v2 ? r.v2 + '℃' : '-'}`, `@BIG 급냉 시간|${dur(r)}`); });
      tail(d.freeze, d.freeze.rows); }
    if (d.mix) { n++; Lx.push('@SEC 배합 (크림=CCP-1B · 마늘=기록)'); if (d.mix.sg) Lx.push('@KV 기록|' + d.mix.sg); const all = [];
      d.mix.items.forEach(it => { Lx.push('@ITEM ' + it.n, '@GRID 시작|배합^kg|품온^℃|작업장^℃|소진'); it.rows.forEach(r => { all.push(r); Lx.push(`@ROW ${v(r.start)}|${v(r.kg)}|${v(r.temp)}|${v(r.room)}|${v(r.end)}`); }); });
      tail(d.mix, all); }
    if (d.metal) { n++; Lx.push('@SEC 금속검출|CCP-2P'); if (d.metal.sg) Lx.push('@KV 기록|' + d.metal.sg); const all = [];
      const kn = k => k === 'pre' ? '작업 전' : k === 'post' ? '작업 후' : '제품';
      d.metal.groups.forEach(gp => { Lx.push('@ITEM ' + gp.n);
        if (gp.rows.length) { Lx.push('@GRID 구분:24|Fe|STS|제품만|제품^+Fe|제품^+STS');
          gp.rows.forEach(r => { all.push(r); const it = r.kind === 'item'; Lx.push(`@ROW ${kn(r.kind)}^${v(r.time)}|${v(r.fe)}|${v(r.sus)}|${it ? v(r.p) : '-'}|${it ? v(r.fep) : '-'}|${it ? v(r.susp) : '-'}`); });
          Lx.push('@NOTE 기준: 시편(Fe·STS) O = 검출 · 제품만 X = 미검출'); }
        if (gp.pass) { all.push(gp.pass); Lx.push(`@KV 통과량|${v(gp.pass.passed)}`, `@KV 검출량|${v(gp.pass.det)}`); } });
      tail(d.metal, all); }
    if (!n) Lx.push('@JUDGE 입력 없음|이 날짜에 키오스크 생산·CCP 입력이 없습니다');
    Lx.push('@SIGN 작성|확인', `@FOOT 「오늘 작업 종료」 자동 출력 · ${md0} ${hm0}`);
    return Lx.join('\n');
  }
  async function printMk(D, by, ts) {
    try { if (typeof sharePull === 'function') await Promise.race([Promise.resolve(sharePull()), new Promise(r => setTimeout(r, 6000))]); } catch (e) {}
    return prBuild(D, prData(D), by, ts);
  }
  async function send() {
    const D = D0(); await pull(true); const L = check(R.rows || [], D);
    if (blocking(L).length) { openCheck(); return; }   /* 그 사이 빈칸이 생겼으면 보내지 않음 */
    const ts = new Date().toISOString(); const by = who();
    ov('<div class="ld">조조에게 보내는 중…</div>');
    let pm = ''; try { pm = await printMk(D, by, ts); if (pm.length > 30000) pm = pm.slice(0, 30000); } catch (e) { pm = ''; }   /* v006: 사무실 포스뱅크 출력용 글 */
    const row = { ts, week: '', code: 'dayend~' + D + '~' + ts, name: '오늘 작업 종료', kind: 'plog', note: JSON.stringify({ x: 'dayend', n: JSON.stringify({ d: D, by, miss: [], ver: VER, pm }) }) };
    try { const sh = shareCfg(); await shareApi({ rows: [row], user: (S.settings && S.settings.reporter) || '', device: sh.device });
      try { const l = JSON.parse(localStorage.getItem('wonryo_dayend') || '[]').filter(x => x.d >= D).concat({ d: D, ts, by }).slice(-20); localStorage.setItem('wonryo_dayend', JSON.stringify(l)); } catch (e) {}
      ovClose(); toast('보냈습니다. ' + whenTxt(cfgOf(R.rows)), 3500); await pull(true); paint();
    } catch (x) { ov('<h3>보내지 못했습니다</h3><p class="sub">' + E((x && x.message) || x) + '<br>인터넷 연결을 확인하고 다시 눌러 주세요.</p><div class="btns"><button type="button" class="b2" data-dx="close">닫기</button></div>'); }
  }
  function onOv(e) { const f = e.target.closest && e.target.closest('[data-dfix]'); if (f) { e.preventDefault(); e.stopPropagation(); go(f.dataset.dfix); return; }
    const b = e.target.closest && e.target.closest('[data-dx]'); if (!b) return; e.preventDefault(); e.stopPropagation(); if (b.dataset.dx === 'close') ovClose(); else if (b.dataset.dx === 'send') send(); }
  document.addEventListener('click', e => { const t = e.target.closest && e.target.closest('#fld [data-dend], #fld [data-dmiss], #fld [data-dfix]'); if (!t) return; e.preventDefault(); e.stopPropagation();
    if (t.dataset.dend) openCheck(); else if (t.dataset.dmiss) { missOpen = !missOpen; paintMiss(); if (missOpen) pull(true).then(paintMiss); } else go(t.dataset.dfix); }, true);

  const tag = () => { try { const sm = document.querySelector('#fld .rqbar small'); if (sm && !sm.querySelector('.dend-ver')) sm.insertAdjacentHTML('beforeend', '<span class="dend-ver"> · 오늘 작업 종료 ' + VER + ' · ' + BUILT + '</span>'); } catch (e) {} };
  const _r = fieldRender; fieldRender = function () { const r = _r.apply(this, arguments); try { tag(); if (FLD.open && FLD.step === 'home' && isToday()) { paint(); pull(false).then(paint); } } catch (e) {} return r; };
  window.__dayEnd = { VER, BUILT, pull, check, status, blocking, missCount, open: openCheck, go, _R: () => R, printText: D => prBuild(D || D0(), prData(D || D0()), who(), new Date().toISOString()) };
  schedule();
  try { if (typeof FLD !== 'undefined' && FLD.open) fieldRender(); } catch (e) {}
})();
