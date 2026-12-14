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
  const VER = 'v002', BUILT = '2026-12-14 21:45';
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
    '#dayend-ov .ld{padding:30px 0;text-align:center;font-size:20px;font-weight:700;color:#22396F}'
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
     기준: 소비기한 빈칸(지난 기록 기준 일수가 있는 품목은 사무실이 채움), 기준이 섞인 품목의 다른 소비기한, 생산일 이전 소비기한, 입수 모름, 자릿수·불량 수량 */
  const normK = s => String(s || '').replace(/\s+/g, '').replace(/^D[B]?\./, '').replace(/\(.*?\)$/, '');
  function prodCheck(rows, D, cfg) {
    let L = {}; try { L = (S.ccp && S.ccp.logs) || {}; } catch (e) {}
    let g = L[D + '|prod'] || null; const sv = lastOf(rows, 'ccp~' + D + '|prod'); if (sv) { const n = inner(sv); if (n && (!g || (n.ts && (!g.ts || n.ts > g.ts)))) g = n; }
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
    if (!X || !X.some(r => Number(r.box) || Number(r.ea) || Number(r.np))) return { none: true, held: [], ok: [] };
    const shelf = cfg.shelf || []; const pat = r => shelf.find(p => p.c === r.key) || shelf.find(p => normK(p.n) === normK(r.name));
    const addD = (d, n) => { const t = new Date(d + 'T00:00:00Z'); t.setUTCDate(t.getUTCDate() + n); return t.toISOString().slice(0, 10); };
    const held = [], ok = [];
    X.forEach(r => { const box = Number(r.box) || 0, ea = Number(r.ea) || 0, np = Number(r.np) || 0; if (!box && !ea && !np) return;
      const nm = short(r.name || r.key), why = []; let exp = r.exp; const pt = pat(r);
      if (pt && pt.d != null) { const e2 = addD(D, pt.d); if (!exp) exp = e2; else if (exp !== e2) { if (pt.m) { held.push({ key: r.key, nm, why: '소비기한 ' + exp + '이 지난 기록(' + e2 + ')과 다름 — 상무님 확인 필요' }); return; } exp = e2; } }
      const kg = /kg/i.test(r.unit), qty = kg ? box : (box ? box * r.pack : 0) + ea + np, bad = np || Number(r.bad) || 0;
      if (box && !kg && !r.pack) why.push('입수(박스당 개수) 모름');
      if (!exp) why.push('소비기한 빈칸'); else if (exp <= D && !/배합|소스/.test(r.name || '')) why.push('소비기한이 생산일 이전');
      if (qty > 20000 || box > 2000) why.push('수량 자릿수 확인');
      if (bad > Math.max(qty, 1)) why.push('불량이 생산량보다 많음');
      if (why.length) held.push({ key: r.key, nm, why: why.join(', ') }); else ok.push({ key: r.key, nm }); });
    return { none: false, held, ok };
  }

  async function pull(force) {
    if (busy) return R; if (!force && Date.now() - R.at < 60000) return R; busy = true;
    try { const D = D0(); const since = new Date(new Date(D + 'T00:00:00+09:00').getTime()).toISOString();
      const j = await shareApi({ action: 'pull', since }); R = { at: Date.now(), rows: (j.rows || []).filter(r => r && !r.del) };
    } catch (e) { R.at = Date.now(); R.err = (e && e.message) || String(e); } finally { busy = false; }
    return R;
  }
  const lastOf = (rows, code) => rows.filter(r => r.code === code).sort((a, b) => a.ts < b.ts ? -1 : 1).pop();

  /* 오늘 기록 점검 (사무실 PC 감시 프로그램과 같은 기준) */
  function check(rows, D) {
    const L = [];
    const ov = lastOf(rows, 'ccp~' + D + '|oven'), oi = ov ? inner(ov) : null;
    if (!oi || oi.skip || !(oi.items || []).length) L.push({ k: 'none', t: '오븐 가열 (D1)', s: '오늘 기록 없음' });
    else { const del = oi.del || []; const rs = (oi.rows || []).filter(r => del.indexOf(r.id) < 0); const miss = [];
      (oi.items || []).forEach(c => { if (!rs.some(r => r.code === c && r.tag === '종료' && r.time)) { const n = (rs.find(r => r.code === c) || {}).name || c; miss.push(short(n)); } });
      L.push(miss.length ? { k: 'bad', t: '오븐 가열 (D1)', s: '종료 기록 없음: ' + miss.join(', ') } : { k: 'ok', t: '오븐 가열 (D1)', s: '품목 ' + oi.items.length + '개 종료까지 입력됨' }); }
    const cfg = cfgOf(rows), P = prodCheck(rows, D, cfg); const heldKey = new Set(P.held.map(h => h.key)), okKey = new Set(P.ok.map(h => h.key));
    if (P.none) L.push({ k: 'bad', t: '생산작업일지 (K-HACCP)', s: '생산량 입력이 없습니다 — 「생산량 입력」을 먼저 해 주세요' });
    else if (P.held.length) L.push({ k: 'bad', t: '생산작업일지 (K-HACCP)', s: P.held.map(h => h.nm + ' ' + h.why).join(' / ') + ' — 「생산량 입력」(생산작업일보) 화면에서 채워 주세요' });
    else L.push({ k: 'ok', t: '생산작업일지 (K-HACCP)', s: '품목 ' + P.ok.length + '개 수량·소비기한 확인됨' });
    const mt = lastOf(rows, 'ccp~' + D + '|metal'), mi = mt ? inner(mt) : null;
    if (!mi || mi.skip) L.push({ k: 'none', t: '금속검출 (D3)', s: '오늘 기록 없음' });
    else { const del = mi.del || []; const rs = (mi.rows || []).filter(r => del.indexOf(r.id) < 0); const items = mi.items || []; const miss = [];
      const posts = rs.filter(r => r.kind === 'post' && r.time);
      items.forEach(c => { const n = short((rs.find(r => r.code === c && r.name && r.kind === 'item') || {}).name || c);
        if (!rs.some(r => r.kind === 'item' && r.code === c && r.time)) miss.push(n + ' 제품 확인');
        else if (rs.some(r => r.kind === 'pre' && r.code === c) && !posts.some(r => !r.code || r.code === c)) miss.push(n + ' 작업 후 점검');
        /* 금속 통과 수량은 K-HACCP 생산작업일지 생산량에서 채워짐 → 그 품목 생산작업일지가 막히면 금속도 못 씀 */
        if (heldKey.has(c)) miss.push(n + ' 통과 수량(위 생산작업일지부터)'); else if (!P.none && !okKey.has(c) && !heldKey.has(c) && !/^mix:/.test(c)) miss.push(n + ' 생산량 없음(통과 수량 못 채움)'); });
      if (!posts.length && !miss.some(x => /작업 후/.test(x))) miss.push('작업 후 점검');
      L.push(miss.length ? { k: 'bad', t: '금속검출 (D3)', s: '빠진 줄: ' + miss.join(', ') } : { k: 'ok', t: '금속검출 (D3)', s: '작업 전·제품·작업 후 입력됨' }); }
    const fz = lastOf(rows, 'ccp~' + D + '|freeze'), fi = fz ? inner(fz) : null;
    if (fi && !fi.skip) { const del = fi.del || []; const fr = (fi.rows || []).filter(r => r.code && del.indexOf(r.id) < 0 && (r.t1 || r.v1 || r.t2 || r.v2));
      if (fr.length) { const open = fr.filter(r => !r.t2 || !r.v2); L.push(open.length ? { k: 'bad', t: '급속냉동 (D4)', s: '급냉 후 시각·온도 없음: ' + [...new Set(open.map(r => short(r.name || r.code)))].join(', ') } : { k: 'ok', t: '급속냉동 (D4)', s: fr.length + '줄 급냉 후까지 입력됨' }); } }
    const ec = lastOf(rows, 'ec2req~' + D);
    if (!ec) L.push({ k: 'bad', t: 'ECOUNT 입력 (생산입고Ⅱ)', s: '아직 저장 안 함 — 생산량·원료 사용량·소비기한을 저장해 주세요' });
    else { const n = inner(ec); const prod = n.prod || [], cons = n.cons || []; const noE = prod.filter(p => !p.e).map(p => short(p.n || p.c));
      if (!prod.length) L.push({ k: 'bad', t: 'ECOUNT 입력 (생산입고Ⅱ)', s: '만든 제품이 비어 있음' });
      else if (noE.length) L.push({ k: 'bad', t: 'ECOUNT 입력 (생산입고Ⅱ)', s: '소비기한 빈칸(이카운트 적요): ' + noE.join(', ') });
      else if (!cons.length) L.push({ k: 'warn', t: 'ECOUNT 입력 (생산입고Ⅱ)', s: '원료 사용량이 없음 — 조조는 배합표로 채우지 않고 보류합니다' });
      else L.push({ k: 'ok', t: 'ECOUNT 입력 (생산입고Ⅱ)', s: hm(ec.ts) + ' 저장 · 제품 ' + prod.length + '개 · 원료 ' + cons.length + '줄' }); }
    if (!who()) L.push({ k: 'warn', t: '작업자', s: '작업자를 먼저 골라 주세요' });
    return L;
  }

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

  function paint() {
    try { if (!FLD.open || FLD.step !== 'home' || !isToday()) return; const box = document.getElementById('fld'); if (!box) return;
      const S2 = status(R.rows || [], D0()); const html = '<div class="dend-wrap">' + cardHtml(S2) + '</div>';
      const old = box.querySelector('.dend-wrap'); if (old) { old.outerHTML = html; return; }
      const a = box.querySelector('.ec2-go') || box.querySelector('.fkr') || box.querySelector('.fsf');
      if (a) a.insertAdjacentHTML('afterend', html); else { const f = box.querySelector('.fapp-foot'); if (f) f.insertAdjacentHTML('beforebegin', html); else box.insertAdjacentHTML('beforeend', html); }
    } catch (e) {}
  }
  function schedule() { clearTimeout(timer); timer = setTimeout(async () => { try { if (FLD.open && FLD.step === 'home' && isToday() && !document.hidden) { await pull(true); paint(); } } catch (e) {} schedule(); }, 60000); }

  /* 확인 창 */
  function ov(html) { let o = document.getElementById('dayend-ov'); if (!o) { o = document.createElement('div'); o.id = 'dayend-ov'; document.body.appendChild(o); o.addEventListener('click', onOv, true); } o.innerHTML = '<div class="box">' + html + '</div>'; }
  function ovClose() { const o = document.getElementById('dayend-ov'); if (o) o.remove(); }
  async function openCheck() {
    const D = D0(); if (!isToday()) { toast('지난 날짜는 조조에게 말로 요청해 주세요'); return; }
    ov('<div class="ld">오늘 기록을 다시 확인하고 있습니다…</div>');
    await pull(true);
    if (R.err && !(R.rows || []).length) { ov('<h3>인터넷 연결을 확인해 주세요</h3><p class="sub">공유 저장소를 읽지 못했습니다: ' + E(R.err) + '</p><div class="btns"><button type="button" class="b2" data-dx="close">닫기</button></div>'); return; }
    const L = check(R.rows || [], D), cfg = cfgOf(R.rows || []); const bad = L.filter(x => x.k === 'bad' || x.k === 'warn');
    let h = '<h3>오늘 작업 종료 전 확인</h3><p class="sub">' + D.slice(5).replace('-', '월 ') + '일 · 작업자 ' + E(who() || '선택 안 함') + ' · 사무실 PC와 같은 기준으로 확인했습니다</p><ul>';
    const lab = { ok: ['완료', '#1B5E20'], bad: ['입력 필요', '#B71C1C'], warn: ['확인', '#8A3B00'], none: ['오늘 없음', '#455A64'] };
    L.forEach(x => { h += '<li>' + SV[x.k] + '<span class="t"><em style="color:' + lab[x.k][1] + '">[' + lab[x.k][0] + ']</em>' + E(x.t) + '<small>' + E(x.s) + '</small></span></li>'; });
    h += '</ul>';
    if (bad.length) h += '<div class="note w">입력 필요가 ' + bad.length + '개 있습니다. 빈칸이 있는 일지는 조조가 K-HACCP·이카운트에 옮기지 않고 「보류」로 알려 드립니다. 먼저 채우고 보내 주세요.<br>보내면 사무실 PC가 2분 안에 받고, ' + E(whenTxt(cfg)) + '.</div><div class="btns"><button type="button" class="b1" data-dx="close">돌아가서 채우기</button><button type="button" class="b3" data-dx="send">빈칸 있는 채로 보내기</button></div>';
    else h += '<div class="note g">빠진 곳이 없습니다. 보내면 사무실 PC가 2분 안에 받고, ' + E(whenTxt(cfg)) + '.</div><div class="btns"><button type="button" class="b1" data-dx="send">오늘 작업 종료 보내기</button><button type="button" class="b2" data-dx="close">취소</button></div>';
    ov(h); ovClose.L = L;
  }
  async function send() {
    const D = D0(); const L = ovClose.L || []; const ts = new Date().toISOString(); const by = who();
    const miss = L.filter(x => x.k === 'bad' || x.k === 'warn').map(x => x.t + ': ' + x.s).slice(0, 12);
    const row = { ts, week: '', code: 'dayend~' + D + '~' + ts, name: '오늘 작업 종료', kind: 'plog', note: JSON.stringify({ x: 'dayend', n: JSON.stringify({ d: D, by, miss, ver: VER }) }) };
    ov('<div class="ld">조조에게 보내는 중…</div>');
    try { const sh = shareCfg(); await shareApi({ rows: [row], user: (S.settings && S.settings.reporter) || '', device: sh.device });
      try { const l = JSON.parse(localStorage.getItem('wonryo_dayend') || '[]').filter(x => x.d >= D).concat({ d: D, ts, by }).slice(-20); localStorage.setItem('wonryo_dayend', JSON.stringify(l)); } catch (e) {}
      ovClose(); toast('보냈습니다. ' + whenTxt(cfgOf(R.rows)), 3500); await pull(true); paint();
    } catch (x) { ov('<h3>보내지 못했습니다</h3><p class="sub">' + E((x && x.message) || x) + '<br>인터넷 연결을 확인하고 다시 눌러 주세요.</p><div class="btns"><button type="button" class="b2" data-dx="close">닫기</button></div>'); }
  }
  function onOv(e) { const b = e.target.closest && e.target.closest('[data-dx]'); if (!b) return; e.preventDefault(); e.stopPropagation(); if (b.dataset.dx === 'close') ovClose(); else if (b.dataset.dx === 'send') send(); }
  document.addEventListener('click', e => { const b = e.target.closest && e.target.closest('#fld [data-dend]'); if (!b) return; e.preventDefault(); e.stopPropagation(); openCheck(); }, true);

  const tag = () => { try { const sm = document.querySelector('#fld .rqbar small'); if (sm && !sm.querySelector('.dend-ver')) sm.insertAdjacentHTML('beforeend', '<span class="dend-ver"> · 오늘 작업 종료 ' + VER + ' · ' + BUILT + '</span>'); } catch (e) {} };
  const _r = fieldRender; fieldRender = function () { const r = _r.apply(this, arguments); try { tag(); if (FLD.open && FLD.step === 'home' && isToday()) { paint(); pull(false).then(paint); } } catch (e) {} return r; };
  window.__dayEnd = { VER, BUILT, pull, check, status, open: openCheck, _R: () => R };
  schedule();
  try { if (typeof FLD !== 'undefined' && FLD.open) fieldRender(); } catch (e) {}
})();
