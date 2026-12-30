
/* ══ v002 (2026-12-15 v036): 미니 몽블랑 DBAS24·DBAS23 = 품목제조보고 전(unrep), SD_01_01·DB_02·DB_03 = 원료 생지(dough) — 둘 다 자동 입력 안 함 ══ */
/* ══ 식품안전나라 소비기한 기준표 FSK_SHELF v001 (2026-12-15 Aside 조조, 이혜영 상무님 「키오스크에서 생산일지에 생산 품목이 선택되면 해당 제품의 식품안전나라 소비기한이 자동으로 입력되고 생산실에서는 수정 변경할 수 있게, 오입력 방지도」) ══
   - 소비기한 기준은 이 표 한 곳에서만 씀: 생산량 입력 「📅 소비기한」 칸, ECOUNT 입력 제품 소비기한, 생산작업일보(CCP prod) 새 줄, 「오늘 작업 종료」 검사.
     (전에는 생산량 입력 = 품목제조보고 정규식, ECOUNT = EXP_DAYS 정규식(굴뚝빵·마늘바게트·K1 빠짐), 생산작업일보 = 품목 설정 shelf(모두 비어 늘 빈칸)로 따로 놀았음)
   - 출처: data\dashboard\shelf_fsk.json (식품안전나라 국내식품 검색, 업체명 「빵을 그리다」 13품목, 2026-12-15 조회). 규칙 개월×30일(6개월=180, 9개월=270, 12개월=360).
   - none(식품안전나라 미등록 생지 6종) = 자동 입력 안 함·직접 입력, same(배합 2종) = 생산 당일.
   - 직접 고친 날짜를 기준과 다르게 저장할 때 확인을 받은 값은 이 기기 localStorage 「wonryo_fskman」(날짜|품목 → 날짜)에 남겨 「직접 수정」으로 표시·통과시킴.
   - 기준이 바뀌면 FSK_SHELF.items만 고치면 됨(조회일 at도 같이). */
(function () { if (window.FSK) return;
  const T = window.FSK_SHELF = {"src":"식품안전나라 국내식품 검색(업체명 「빵을 그리다」, 13품목) 2026-12-15 조회","at":"2026-12-15","rule":"개월×30일(기존 기록·K-HACCP와 같은 방식: 6개월=180, 9개월=270, 12개월=360). 생산일+일수","items":[{"fsk":"몽블랑","no":"202205149891","m":9,"codes":["DBA22","DBA2","NP_DBA2"]},{"fsk":"빅몽블랑","no":"2022051498917","m":9,"codes":["DBA_29","DBA_22","NP_DBA_22"]},{"fsk":"빅크로와상","no":"202205149894","m":6,"codes":["DBA44","DBA4"]},{"fsk":"구운크라상 78","no":"2022051498918","m":9,"codes":["DB_585","DAB4"]},{"fsk":"현미찰생지","no":"2022051498915","m":9,"codes":["DB2000"]},{"fsk":"굴뚝빵","no":"2022051498913","m":6,"codes":["DBS31"]},{"fsk":"마늘바게트","no":"2022051498920","m":6,"codes":["SD50"]},{"fsk":"치즈듬뿍 마늘바게트","no":"2022051498921","m":12,"codes":["DBA_12"]},{"fsk":"육쪽마늘빵","no":"202205149898","m":12,"codes":["DBA12","DBA1"]},{"fsk":"구운 쌀 소금빵","no":"2022051498922","m":12,"codes":["DB111"]},{"fsk":"구운 통밀 소금빵","no":"2022051498923","m":12,"codes":["DBG1","DBG1_1"]},{"fsk":"구운냉동 소금빵","no":"2022051498910","m":12,"codes":["DB114","DB100","NP_DB100","DB333"]},{"fsk":"빵을그리다 K1","no":"2022051498919","m":6,"codes":["DB.041"]}],"none":["556SD","GK100"],"same":["DB001","DB002"],"unrep":["DBAS24","DBAS23"],"unrepNote":"품목제조보고 전 제품(2026-12-15 상무님 확인: 미니 몽블랑 BOX = K-HACCP DB.몽블랑 60EA)","dough":["SD_01_01","DB_02","DB_03"],"doughNote":"몽블랑·빅몽블랑 원료 생지(데니쉬스틱 생지(몽블랑) 분할생지 = 데니쉬200 몽블랑생지), 사내 사용기한 일수 미정","loose":"2026-12-15 상무님 결정: 낱개(1EA)·비상품으로 생산해도 박스 제품과 같은 소비기한(같은 품목보고번호)"};
  const BY = {}; T.items.forEach(x => x.codes.forEach(c => { BY[c] = x; }));
  const okY = v => /^\d{4}-\d{2}-\d{2}$/.test(String(v || '')) && !isNaN(Date.parse(v + 'T00:00:00Z'));
  const addD = (ymd, n) => { const t = new Date(String(ymd) + 'T00:00:00Z'); if (isNaN(t)) return ''; t.setUTCDate(t.getUTCDate() + n); return t.toISOString().slice(0, 10); };
  const dd = (a, b) => Math.round((Date.parse(a + 'T00:00:00Z') - Date.parse(b + 'T00:00:00Z')) / 864e5);
  const famCodes = code => { const cs = [String(code || '')]; try { const it = prodItem(code); const F = it && prodFamily(it); if (F) [F.B, F.E, F.N].forEach(x => { if (x && x.code && !cs.includes(x.code)) cs.push(x.code); }); } catch (e) {} return cs; };
  /* 품목 → {k:'std', m, d, fsk, no} / {k:'same', d:0} / {k:'none'} / null(표에 없음) */
  /* v002 (2026-12-15, 생산실 앱 v036): 고른 품목 자기 코드부터 차례로 봄(묶음 품목보다 자기 코드 우선).
     unrep = 품목제조보고 전(미니 몽블랑 DBAS24·DBAS23, 몽블랑 9개월 자동 금지) · dough = 몽블랑·빅몽블랑 원료 생지(사내 사용기한, 일수 미정) → 둘 다 k:'none'(자동 입력 안 함·직접 입력)에 sub 표시.
     낱개(1EA)·비상품은 famCodes(박스·낱개·비상품 묶음)로 박스 제품과 같은 기준(looseRule). */
  function look(code) { const cs = famCodes(code);
    for (const c of cs) {
      if ((T.unrep || []).includes(c)) return { k: 'none', sub: 'unrep', key: 'unrep:' + c };
      if ((T.dough || []).includes(c)) return { k: 'none', sub: 'dough', key: 'dough:' + c };
      if (BY[c]) { const x = BY[c]; return { k: 'std', m: x.m, d: x.m * 30, fsk: x.fsk, no: x.no, key: x.no }; }
      if (T.same.includes(c)) return { k: 'same', d: 0, key: 'same:' + c };
      if (T.none.includes(c)) return { k: 'none', key: 'none:' + c }; }
    return null; }
  const NOTE = { unrep: '품목제조보고 전 제품입니다 — 생산 전에 이혜영 상무님께 확인', dough: '몽블랑·빅몽블랑 원료 생지 · 사내 사용기한 직접 입력(기준 일수 정해지는 중)', doughSame: '데니쉬스틱 생지(몽블랑) 분할생지와 데니쉬200 몽블랑생지(20EA 봉·3pk)는 같은 생지입니다' };
  const noneLabel = L => L.sub === 'unrep' ? '품목제조보고 전 제품 · 소비기한 직접 입력' : L.sub === 'dough' ? NOTE.dough : '식품안전나라 기준 없음 · 직접 입력';
  /* 생산일 D 기준 값·라벨 */
  function std(code, D) { const L = look(code); if (!L) return null;
    if (L.k === 'none') return Object.assign(L, { v: '', label: noneLabel(L) });
    return Object.assign(L, { v: addD(D, L.d), label: L.k === 'same' ? '배합 · 생산 당일' : '식품안전나라 ' + L.m + '개월 자동' }); }
  /* 오입력 검사: red = 저장 전에 꼭 고칠 것, diff = 기준과 다름(확인 받으면 저장) */
  function judge(code, D, v) { const out = { red: [], diff: null, std: null }; if (!v) return out;
    if (!okY(v)) { out.red.push('날짜 형식이 맞지 않습니다'); return out; }
    const L = std(code, D); out.std = L; const y = +v.slice(0, 4), y0 = +String(D).slice(0, 4);
    if (y < y0 || y > y0 + 3) out.red.push(y + '년 — 연도를 확인해 주세요');
    const n = dd(v, D); if (!(L && L.k === 'same') && n <= 0) out.red.push(n < 0 ? '소비기한이 생산일보다 앞입니다' : '소비기한이 생산일과 같은 날입니다');
    if (L && L.k === 'std' && v !== L.v) { const g = dd(v, L.v); out.diff = { v: L.v, m: L.m, g };
      if (Math.abs(g) > 30) out.red.push('식품안전나라 기준 ' + L.m + '개월(' + L.v + ')보다 ' + Math.abs(g) + '일 ' + (g > 0 ? '깁니다' : '짧습니다')); }
    return out; }
  const MK = 'wonryo_fskman'; const manAll = () => { try { return JSON.parse(localStorage.getItem(MK) || '{}'); } catch (e) { return {}; } };
  const mkey = (code, D) => { const L = look(code); return D + '|' + (L ? L.key : code); };
  function setMan(code, D, v) { try { const m = manAll(); Object.keys(m).forEach(k => { if (k.slice(0, 10) < addD(D, -60)) delete m[k]; }); if (v) m[mkey(code, D)] = v; else delete m[mkey(code, D)]; localStorage.setItem(MK, JSON.stringify(m)); } catch (e) {} }
  const isMan = (code, D, v) => !!v && manAll()[mkey(code, D)] === v;
  const askTxt = (nm, d) => (nm ? nm + '\n' : '') + '식품안전나라 기준 ' + d.m + '개월(' + d.v + ')과 다릅니다. 이대로 저장할까요?';
  window.FSK = { VER: 'v002', T, look, std, judge, setMan, isMan, askTxt, addD, dd, NOTE, noneLabel };
})();

/* ══ 생산실 전용 앱(field.html) — 생산일지·CCP 현장 입력만 보이게 (2026-10-22 Aside) ══
   field.html이 이 index.html을 그대로 불러와 실행하므로 자료·동기화·저장 방식은 통합 재고관리와 100% 같다.
   index.html 안에서는 window.FIELD_APP이 없어서 아래 블록이 아무 일도 하지 않는다. */
(function () {
  if (!window.FIELD_APP) return;
  try { document.title = '빵을그리다 생산실'; } catch (e) {}
  const st = document.createElement('style');
  st.textContent = '#fld [data-f="close"]{display:none!important}#fld label.fld-auto{display:none!important}'
    + '.fapp-foot{margin:18px 4px 30px;padding:14px 16px;border-radius:14px;background:#fff;border:1px solid #E2DccF;font-size:17px;color:#3d342a;line-height:1.6;word-break:keep-all}'
    + '.fapp-foot b{color:#3d342a}.fapp-foot .fapp-row{display:flex;gap:8px;flex-wrap:wrap;margin-top:10px}'
    + '.fapp-foot button{min-height:54px;padding:6px 18px;font-size:17px;font-weight:700;border-radius:12px;border:1px solid #cfc6b6;background:#FBF8F2;color:#3d342a;cursor:pointer}'
    + '#fld .ft b{word-break:keep-all}@media (max-width:520px){#fld .fld-auto .sub{display:none}#fld .fld-grid.g3{grid-template-columns:1fr 1fr!important}#fld .fld-tt b{font-size:17px}}';
  document.head.appendChild(st);
  /* 닫기 대신 항상 첫 화면으로 — 이 앱에는 다른 메뉴가 없다 */
  fieldClose = function () { FLD.step = 'home'; fieldRender(); };
  const _home = fldHomeHtml;
  fldHomeHtml = function () {
    let ver = ''; try { ver = 'v' + APP_VER + ' · ' + APP_BUILT; } catch (e) {}
    return _home() + '<div class="fapp-foot"><b>빵을그리다 생산실 앱</b><br>여기서 입력한 생산일지·CCP 일지는 사무실 PC의 <b>통합 재고관리</b>에 그대로 들어갑니다. 확인·수정·승인은 PC에서 합니다.'
      + '<div class="fapp-row"><button type="button" onclick="location.reload()">🔄 최신 내용 다시 받기</button>'
      + '<button type="button" onclick="if(confirm(\'로그아웃할까요? 다시 들어오려면 아이디·비밀번호가 필요합니다.\'))WLOCK.logout()">로그아웃</button></div>'
      + '<div style="margin-top:8px;font-size:14px;color:#6b6257">' + ver + '</div></div>';
  };
  const _head = fldHead;
  fldHead = function () { return _head().replace('📱 현장 입력', '🍞 생산실'); };
  const keep = () => { try { if (!FLD.open) fieldOpen(); } catch (e) {} };
  setTimeout(keep, 400);
  setInterval(keep, 3000);
})();

/* ══ 「🔍 품목 찾기」 목록 (2026-10-22 Aside, 태블릿 SM-X115N 요청) — 작업 시작·생산량 입력 둘 다 ══
   - 찾기 칸을 누르면 자판 없이 등록 품목 전체가 칸 바로 아래 목록으로 뜬다(분류 버튼으로 거르기). 한 번 더 누르거나 「⌨ 글자로 찾기」를 누르면 자판이 뜬다.
   - 목록에서 고르면 원래 카드를 누른 것과 똑같이 동작한다(숨은 카드 버튼 wsgo·qtygo를 눌러 원래 처리 그대로 씀 — 원래 함수는 고치지 않음).
   - 글자를 칠 때 화면 전체를 다시 그리지 않아 갤럭시탭 한글 자판이 끊기지 않는다. 초성(ㅁㅂㄹ → 몽블랑) 검색, Enter = 첫 품목.
   - 생산량 숫자판 위에 「지난번 수량」「보통 수량」 버튼(prodStats)을 넣어 한 번에 채운다. */
(function () {
  if (!window.FIELD_APP) return;
  const CHO = 'ㄱㄲㄴㄷㄸㄹㅁㅂㅃㅅㅆㅇㅈㅉㅊㅋㅌㅍㅎ';
  const cho = s => Array.from(String(s || '')).map(ch => { const c = ch.charCodeAt(0); return c >= 0xAC00 && c <= 0xD7A3 ? CHO[Math.floor((c - 0xAC00) / 588)] : ch; }).join('');
  const norm = s => String(s || '').toLowerCase().replace(/\s+/g, '');
  const st = document.createElement('style');
  st.textContent = '#fld .fsg{margin:-6px 0 14px;border:2px solid #7A4A23;border-radius:14px;background:#fff;box-shadow:0 8px 24px rgba(0,0,0,.18);overflow:hidden;-webkit-user-select:none;user-select:none}'
    + '#fld .fsg-hd{display:flex;align-items:center;gap:8px;padding:8px 10px 8px 14px;background:#FBF3EA;border-bottom:1px solid #E9D9C6;font-size:16px;font-weight:700;color:#5A3A1E}'
    + '#fld .fsg-hd span{flex:1;word-break:keep-all}#fld .fsg-hd button{min-height:46px;padding:4px 14px;font-size:16px;font-weight:700;border-radius:10px;border:1px solid #cfc6b6;background:#fff;color:#3d342a;cursor:pointer;white-space:nowrap}'
    + '#fld .fsg-gp{display:flex;flex-wrap:wrap;gap:6px;padding:8px 10px;border-bottom:1px solid #EEE7DD;background:#FFFCF8}'
    + '#fld .fsg-gp button{flex:none;min-height:44px;padding:4px 14px;font-size:16px;font-weight:700;border-radius:99px;border:1.5px solid #D8CBB8;background:#fff;color:#4a3a2a;cursor:pointer;white-space:nowrap}#fld .fsg-gp button.on{background:#7A4A23;border-color:#7A4A23;color:#fff}'
    + '#fld .fsg-ls{overflow-y:auto;-webkit-overflow-scrolling:touch;overscroll-behavior:contain;max-height:420px}'
    + '#fld .fsg-r{display:flex;align-items:center;gap:12px;width:100%;min-height:64px;padding:8px 14px;border:0;border-bottom:1px solid #EEE7DD;background:#fff;text-align:left;cursor:pointer;color:#1d2a30}'
    + '#fld .fsg-r:active,#fld .fsg-r.k{background:#FFF4E6}#fld .fsg-r img{width:48px;height:48px;border-radius:10px;object-fit:cover;flex:none;background:#F1F3F5}'
    + '#fld .fsg-r .fsg-t{flex:1;min-width:0;display:flex;flex-direction:column;gap:2px}#fld .fsg-r b{font-size:19px;line-height:1.25;word-break:keep-all;overflow-wrap:anywhere}'
    + '#fld .fsg-r small{font-size:14.5px;color:#607D8B}#fld .fsg-r small.on{color:#2B8A3E;font-weight:700}#fld .fsg-r .go{flex:none;font-size:15px;font-weight:800;color:#7A4A23;white-space:nowrap}'
    + '#fld .fsg-no{padding:18px 14px;font-size:17px;color:#6b6257;word-break:keep-all}'
    + '#fld .fqv{display:flex;gap:8px;flex-wrap:wrap;margin:0 0 10px}#fld .fqv button{min-height:54px;padding:6px 18px;font-size:18px;font-weight:800;border-radius:12px;border:2px solid #C9B79F;background:#FFFBF5;color:#5A3A1E;cursor:pointer}#fld .fqv button small{display:block;font-size:13px;font-weight:600;color:#8a7a66}';
  document.head.appendChild(st);
  const STEPS = { ws: 1, qty: 1 };
  let open = false, grp = '';
  const by = () => ccpProdByDate()[fldD()] || {};
  const stats = () => { try { return prodStats(); } catch (e) { return {}; } };
  const unitOf = it => it.unit || '';
  const cfg = {
    ws: { act: 'wsgo', list() { const b = by(), s = stats(); const its = prodOnItems().filter(it => { const o = ccpOf(it); return o.oven || o.freeze || o.metal || o.mix; });
        its.sort((a, c) => (b[c.code] ? 1 : 0) - (b[a.code] ? 1 : 0) || (/비상품/.test(a.name) ? 1 : 0) - (/비상품/.test(c.name) ? 1 : 0) || ((s[c.code] || {}).n || 0) - ((s[a.code] || {}).n || 0) || fldShort(a.name).localeCompare(fldShort(c.name), 'ko'));
        return its.map(it => { const o = ccpOf(it), on = !!b[it.code]; return { it, on, sub: ['oven', 'freeze', 'metal', 'mix'].filter(t => o[t]).map(t => t === 'mix' && (/마늘/.test(String(it.name || '')) && !/크림|빵|바게트/.test(String(it.name || ''))) ? '🧄 마늘소스 배합 기록(CCP 아님)' : FLD_T[t].ico + ' ' + FLD_T[t].nm).join(' · ') + (on ? ' · ✓ 오늘 시작함' : ''), go: on ? '열기 ›' : '고르기 ›' }; }); } },
    qty: { act: 'qtygo', list() { const b = by(), s = stats(), P = prodS(), D = fldD(); const dr = P.draft && P.draft.date === D ? P.draft.lines : []; const qn = c => { const l = dr.find(x => x.code === c); return l && Number(l.qty) > 0 ? l.qty : ''; };
        const its = prodOnItems().slice();
        its.sort((a, c) => (qn(c.code) ? 2 : b[c.code] ? 1 : 0) - (qn(a.code) ? 2 : b[a.code] ? 1 : 0) || (/비상품/.test(a.name) ? 1 : 0) - (/비상품/.test(c.name) ? 1 : 0) || ((s[c.code] || {}).n || 0) - ((s[a.code] || {}).n || 0) || fldShort(a.name).localeCompare(fldShort(c.name), 'ko'));
        return its.map(it => { const q = qn(it.code), wk = !!b[it.code]; return { it, on: !!q || wk, sub: (q ? '✓ 담음 ' + q + ' ' + unitOf(it) : wk ? '✓ 오늘 작업 중 · ' + unitOf(it) : unitOf(it)), go: q ? '고치기 ›' : '수량 입력 ›' }; }); } } };
  const match = (it, q) => { if (!q) return true; if (norm(it.name + ' ' + it.code).includes(q)) return true; return /^[ㄱ-ㅎ]+$/.test(q) && norm(cho(it.name)).includes(q); };
  const inp = () => document.querySelector('#fld [data-f="q"]');
  const isQ = el => !!(el && el.matches && el.matches('#fld [data-f="q"]'));
  const fit = () => { const ls = document.querySelector('#fld .fsg-ls'); if (!ls) return; const vv = window.visualViewport;
    const bottom = vv ? vv.height + vv.offsetTop : window.innerHeight; ls.style.maxHeight = Math.max(220, Math.floor(bottom - ls.getBoundingClientRect().top - 12)) + 'px'; };
  const draw = () => { const el = inp(), C = cfg[FLD.step]; if (!el || !C) return; let box = document.querySelector('#fld .fsg');
    if (!box) { box = document.createElement('div'); box.className = 'fsg'; el.insertAdjacentElement('afterend', box);
      box.addEventListener('mousedown', e => { if (!e.target.closest('button[data-x]')) e.preventDefault(); });
      box.addEventListener('click', e => { if (e.target.closest('button[data-x]')) return close(true); if (e.target.closest('button[data-kb]')) return kb();
        const g = e.target.closest('button[data-g]'); if (g) { grp = g.dataset.g; draw(); return; } const r = e.target.closest('.fsg-r'); if (r) pick(r.dataset.c); }); }
    const q = norm(el.value), all = C.list(), xs0 = all.filter(x => match(x.it, q)), xs = grp ? xs0.filter(x => fldGroupOf(x.it) === grp) : xs0;
    const cnt = {}; xs0.forEach(x => { const k = fldGroupOf(x.it); cnt[k] = (cnt[k] || 0) + 1; });
    const gs = ['mb', 'cr', 'salt', 'garlic', 'dough', 'mix', 'etc', 'np'].filter(k => cnt[k]).map(k => FLD_GRP.find(g => g[0] === k));
    const row = (x, i) => { const u = fldPicUrl(x.it.name);
      return '<button type="button" class="fsg-r' + (i === 0 && q ? ' k' : '') + '" data-c="' + esc(x.it.code) + '">' + (u ? '<img src="' + u + '" alt="" loading="lazy" onerror="this.remove()">' : '')
        + '<span class="fsg-t"><b>' + esc(fldShort(x.it.name)) + '</b><small' + (x.on ? ' class="on"' : '') + '>' + esc(x.sub) + '</small></span><span class="go">' + x.go + '</span></button>'; };
    const kbOn = el.inputMode !== 'none';
    box.innerHTML = '<div class="fsg-hd"><span>' + (q ? '「' + esc(el.value.trim()) + '」 찾은 품목 ' + xs0.length + '개' : '등록된 품목 ' + all.length + '개 · 눌러서 고르세요') + '</span>'
      + (kbOn ? '' : '<button type="button" data-kb="1">⌨ 글자로 찾기</button>') + '<button type="button" data-x="1">✕ 닫기</button></div>'
      + (gs.length > 1 ? '<div class="fsg-gp"><button type="button" data-g=""' + (grp ? '' : ' class="on"') + '>전체 ' + xs0.length + '</button>' + gs.map(g => '<button type="button" data-g="' + g[0] + '"' + (grp === g[0] ? ' class="on"' : '') + '>' + esc(g[1]) + ' ' + cnt[g[0]] + '</button>').join('') + '</div>' : '')
      + '<div class="fsg-ls">' + (xs.length ? xs.map(row).join('') : '<div class="fsg-no">찾는 품목이 없습니다. 글자를 줄이거나 초성(예: ㅁㅂㄹ)으로 찾아보세요.</div>') + '</div>';
    fit(); };
  const show = () => { if (!STEPS[FLD.step]) return; const el = inp(); if (!el) return; const was = open; open = true; draw();
    if (!was) { const sc = document.getElementById('fld'), hd = document.querySelector('#fld .fld-top');
      try { const dy = el.getBoundingClientRect().top - ((hd ? hd.offsetHeight : 0) + 8); if (sc && Math.abs(dy) > 4) sc.scrollTop += dy; } catch (e) {} }
    setTimeout(fit, 350); setTimeout(fit, 800); };
  const kb = () => { const el = inp(); if (!el) return; el.inputMode = 'search'; el.blur(); setTimeout(() => { el.focus(); draw(); setTimeout(fit, 400); }, 40); };
  const close = byBtn => { if (!open) return; open = false; grp = ''; const b = document.querySelector('#fld .fsg'); if (b) b.remove(); const el = inp(); if (byBtn && el) el.blur();
    const s0 = FLD.step; setTimeout(() => { if (FLD.step === s0 && STEPS[s0] && !open && document.activeElement !== inp()) fieldRender(); }, 300); };
  const pick = code => { const C = cfg[FLD.step], body = document.querySelector('#fld .fld-body'); if (!C || !body) return; open = false; grp = ''; FLD.q = '';
    try { document.activeElement && document.activeElement.blur(); } catch (e) {}
    const b = document.createElement('button'); b.type = 'button'; b.dataset.f = C.act; b.dataset.c = code; b.style.display = 'none'; body.appendChild(b); b.click(); };
  document.addEventListener('pointerdown', e => { const el = e.target;
    if (isQ(el) && STEPS[FLD.step]) { if (!open && document.activeElement !== el) { el.inputMode = 'none'; } else if (open && el.inputMode === 'none') { e.preventDefault(); kb(); } return; }
    if (!open) return; if (el.closest && el.closest('#fld .fsg')) return; close(false); }, true);
  document.addEventListener('focusin', e => { if (isQ(e.target) && STEPS[FLD.step]) show(); }, true);
  document.addEventListener('input', e => { const el = e.target; if (!isQ(el) || !STEPS[FLD.step]) return;
    e.stopPropagation(); FLD.q = el.value; grp = ''; if (!open) show(); else draw(); }, true);   /* 원래 입력 처리(화면 전체 다시 그리기)는 이 두 화면에서만 건너뜀 */
  document.addEventListener('keydown', e => { const el = e.target; if (!isQ(el) || !STEPS[FLD.step]) return;
    if (e.key === 'Escape') close(true); if (e.key === 'Enter' && !e.isComposing) { const f = document.querySelector('#fld .fsg-r'); if (f) { e.preventDefault(); pick(f.dataset.c); } } }, true);
  if (window.visualViewport) window.visualViewport.addEventListener('resize', () => { if (open) fit(); });
  /* 생산량 숫자판 위 「지난번·보통 수량」 */
  const _qin = fldQtyInHtml;
  fldQtyInHtml = function () { let h = _qin(); try { const s = stats()[FLD.code] || {}, it = prodItem(FLD.code) || {}, u = esc(unitOf(it)); const bt = [];
      const fq = v => { const n = Number(v); return n > 0 ? String(Math.round(n * 1000) / 1000) : ''; };
      const last = fq(s.lastQty), med = fq(s.med);
      if (last) bt.push('<button type="button" data-fqv="' + last + '">지난번 ' + last + ' ' + u + (s.last ? '<small>' + esc(String(s.last).slice(5).replace('-', '/')) + ' 생산</small>' : '') + '</button>');
      if (med && med !== last) bt.push('<button type="button" data-fqv="' + med + '">보통 ' + med + ' ' + u + '<small>자주 만든 양</small></button>');
      if (bt.length) h = h.replace('<div class="fld-form">', '<div class="fqv">' + bt.join('') + '</div><div class="fld-form">');
    } catch (e) {} return h; };
  document.addEventListener('click', e => { const b = e.target.closest && e.target.closest('#fld [data-fqv]'); if (!b || FLD.step !== 'qtyin') return; FLD.qv = b.dataset.fqv; fieldRender(); }, true);
})();

/* ══ 작업 시작한 품목에 맞춘 단계 화면 (2026-10-22 Aside, 사용자 요청 「몽블랑을 누르면 오븐·급냉·금속·생산량만, 숫자·화살표로 단계적으로」) ══
   - 첫 화면: ① 작업 시작 → (그 품목에 필요한 CCP만: 배합 → 오븐 → 급냉 → 금속) → 마지막 생산량 입력. 관련 없는 단계는 안 보임. 지금 할 차례를 강조.
   - 오늘 품목이 여러 개면 위에 품목 버튼(전체·몽블랑·…)으로 한 품목만 골라 그 단계만 볼 수 있음. 고른 품목은 각 단계 화면에서도 그 품목만 보임(「다른 품목도 보기」로 펼침).
   - 각 단계 화면 제목에 번호, 아래에 「‹ 이전 단계 / 다음 단계 ›」. 생산량 입력은 오늘 작업한 품목만 먼저 보임. 원래 함수는 감싸기만 함. */
(function () {
  if (!window.FIELD_APP) return;
  const NUM = ['①', '②', '③', '④', '⑤', '⑥', '⑦'], ORDER = ['mix', 'oven', 'freeze', 'metal'];
  const st = document.createElement('style');
  st.textContent = '#fld .fsf{display:flex;flex-direction:column;align-items:stretch;gap:0;margin:4px 0 14px}'
    + '#fld .fsf-ar{align-self:center;font-size:26px;line-height:1;color:#9C8670;padding:4px 0}'
    + '#fld .fsf-c{display:flex;align-items:center;gap:14px;width:100%;min-height:96px;padding:12px 16px;border-radius:16px;border:3px solid var(--c,#90A4AE);background:#fff;text-align:left;cursor:pointer;color:#1d2a30;box-shadow:0 2px 0 rgba(0,0,0,.06)}'
    + '#fld .fsf-c .n{flex:none;width:54px;height:54px;border-radius:50%;background:var(--c,#90A4AE);color:#fff;font-size:30px;font-weight:800;display:flex;align-items:center;justify-content:center;line-height:1}'
    + '#fld .fsf-c .t{flex:1;min-width:0;display:flex;flex-direction:column;gap:3px}#fld .fsf-c .t b{font-size:24px;color:var(--c,#173F4B);line-height:1.25}'
    + '#fld .fsf-c .t small{font-size:16px;color:#546E7A;line-height:1.35;word-break:keep-all}#fld .fsf-c .t small.ok{color:#2B8A3E;font-weight:700}#fld .fsf-c .t small.bad{color:#C92A2A;font-weight:700}#fld .fsf-c .t small.warn{color:#B35C00;font-weight:700}#fld .fsf-c .t small.due{color:#1864AB}'
    + '#fld .fsf-c .go{flex:none;font-size:30px;color:var(--c,#90A4AE)}#fld .fsf-c.now{box-shadow:0 0 0 4px #FFD8A8;background:#FFFCF5}#fld .fsf-c.done{background:#F4FBF5}#fld .fsf-c.done .n{background:#2F9E44}'
    + '#fld .fsf-c .tag{display:inline-block;margin-left:8px;padding:2px 10px;border-radius:99px;background:#E8590C;color:#fff;font-size:14px;font-weight:800;vertical-align:middle}#fld .fsf-c.done .tag{background:#2F9E44}'
    + '#fld .fsf-hint{font-size:17px;color:#5A4632;background:#FFF8EE;border:1.5px dashed #D8B98F;border-radius:14px;padding:14px 16px;line-height:1.55;word-break:keep-all}'
    + '#fld .fsf-pk{display:flex;flex-wrap:wrap;gap:8px;margin:0 0 10px}#fld .fsf-pk .lb{width:100%;font-size:16px;font-weight:700;color:#5A4632}'
    + '#fld .fsf-pk button{min-height:50px;padding:6px 16px;font-size:17px;font-weight:700;border-radius:99px;border:2px solid #D8CBB8;background:#fff;color:#3d342a;cursor:pointer}#fld .fsf-pk button.on{background:#7A4A23;border-color:#7A4A23;color:#fff}'
    + '#fld .fsn-b{display:inline-flex;align-items:center;justify-content:center;width:40px;height:40px;border-radius:50%;background:#7A4A23;color:#fff;font-size:24px;font-weight:800;margin-right:8px;vertical-align:middle;line-height:1}'
    + '#fld .fsnav{display:flex;gap:10px;margin:22px 0 8px}#fld .fsnav button{flex:1;min-height:64px;padding:8px 14px;font-size:19px;font-weight:800;border-radius:14px;border:2px solid #C9B79F;background:#fff;color:#4a3a2a;cursor:pointer;word-break:keep-all}#fld .fsnav button.nx{background:#7A4A23;border-color:#7A4A23;color:#fff}'
    + '#fld .fsmore{width:100%;min-height:56px;margin:10px 0;font-size:17px;font-weight:700;border-radius:12px;border:2px dashed #C9B79F;background:#FFFCF8;color:#5A3A1E;cursor:pointer}'
    + '#fld .fsx{display:none!important}'
    + '@media (min-width:1100px){#fld .fsf{flex-direction:row;align-items:stretch}#fld .fsf-ar{align-self:center;padding:0 6px}#fld .fsf-ar::before{content:"▶"}#fld .fsf-ar span{display:none}#fld .fsf-c{flex-direction:column;align-items:flex-start;flex:1;min-height:170px}#fld .fsf-c .go{display:none}}';
  document.head.appendChild(st);
  let focus = '', showAll = false, lastKey = '';
  const today = () => { try { return ccpProdByDate()[fldD()] || {}; } catch (e) { return {}; } };
  const typesOf = code => { const it = prodItem(code); if (!it) return []; const o = ccpOf(it); return ORDER.filter(t => o[t]); };
  const flow = () => { const by = today(), codes = Object.keys(by); if (focus && !by[focus]) focus = '';
    const use = focus ? [focus] : codes, set = new Set(); use.forEach(c => typesOf(c).forEach(t => set.add(t)));
    return { by, codes, types: ORDER.filter(t => set.has(t)) }; };
  const nameOf = (by, c) => fldShort((by[c] && by[c].name) || (prodItem(c) || {}).name || c);
  const numOf = (F, step) => { if (step === 'ws') return NUM[0]; const i = F.types.indexOf(step); if (i >= 0) return NUM[i + 1]; if (step === 'qty') return NUM[F.types.length + 1]; return ''; };
  const badge = (h, n) => n ? h.replace('<h1 class="fld-h">', '<h1 class="fld-h"><span class="fsn-b">' + n + '</span>') : h;
  /* 첫 화면 */
  const _home = fldHomeHtml;
  fldHomeHtml = function () { const h = _home(); try {
      const s = h.indexOf('<div class="fld-grid g3">'), q = h.indexOf('data-f="qty"', s), e = q < 0 ? -1 : h.indexOf('</button></div>', q); if (s < 0 || e < 0) return h;
      const F = flow(), D = fldD(), P = prodS(), cartN = (P.draft && P.draft.date === D ? P.draft.lines : []).filter(l => Number(l.qty) > 0).length;
      const sentN = (P.log || []).filter(en => en.date === D && en.status !== 'cancel').length || (window.__fldSharedSentN ? window.__fldSharedSentN(D) : 0);   /* v051: 다른 기기(키오스크)에서 보낸 생산도 「보냄」으로 셈 */
      const use = focus ? [focus] : F.codes;
      const steps = [{ k: 'ws', ico: '▶', nm: '작업 시작', c: '#0B7285', f: 'data-f="ws"', done: F.codes.length > 0, sub: F.codes.length ? '오늘 품목: ' + F.codes.map(c => nameOf(F.by, c)).join(', ') + ' · 눌러서 품목 추가' : '오늘 만들 품목을 고르세요', cls: F.codes.length ? 'ok' : '' }];
      F.types.forEach(t => { const T = FLD_T[t], sx = fldTileStat(t), nx = fldNext(t), rel = use.filter(c => typesOf(c).includes(t)).map(c => nameOf(F.by, c));
        steps.push({ k: t, ico: T.ico, nm: T.nm, c: T.c, f: 'data-fgo="' + t + '"', done: sx.cls === 'ok', sub: (rel.length ? rel.join(', ') + ' · ' : '') + sx.t, cls: sx.cls === 'mute' ? '' : sx.cls, due: nx }); });
      if (F.codes.length) steps.push({ k: 'qty', ico: '📦', nm: '생산량 입력', c: '#5F3DC4', f: 'data-f="qty"', done: sentN > 0 && !cartN, sub: cartN ? '담은 품목 ' + cartN + '개 — 「이카운트로 보내기」 전' : sentN ? '오늘 보낸 생산 ' + sentN + '건' : '작업이 끝나면 박스 수 입력 → 이카운트·생산작업일보', cls: cartN ? 'warn' : sentN ? 'ok' : '' });
      /* v029 (2026-12-11): 「지금 할 차례」는 품목마다 — 생지 급냉 중이어도 오븐 끝난 제품은 금속검출이 같이 뜸 (아래 「CCP 품목별 흐름」 블록) */
      let nowS = new Set(); try { if (window.__ccpNowSet) nowS = __ccpNowSet(steps, use, typesOf, F, c => nameOf(F.by, c)); } catch (eN) { nowS = new Set(); }
      if (!nowS.size) { const i0 = steps.findIndex(x => !x.done); if (i0 >= 0) nowS.add(i0); }
      let g = '';
      if (F.codes.length > 1) g += '<div class="fsf-pk"><span class="lb">어떤 품목의 단계를 볼까요?</span><button type="button" data-ffocus=""' + (focus ? '' : ' class="on"') + '>전체 ' + F.codes.length + '개</button>' + F.codes.map(c => '<button type="button" data-ffocus="' + esc(c) + '"' + (focus === c ? ' class="on"' : '') + '>' + esc(nameOf(F.by, c)) + '</button>').join('') + '</div>';
      g += '<div class="fsf">' + steps.map((x, i) => (i ? '<div class="fsf-ar"><span>▼</span></div>' : '')
        + '<button type="button" class="fsf-c' + (x.done ? ' done' : '') + (nowS.has(i) ? ' now' : '') + '" ' + x.f + ' style="--c:' + x.c + '"><span class="n">' + NUM[i] + '</span><span class="t"><b>' + x.ico + ' ' + esc(x.nm)
        + (x.done ? '<span class="tag">✓ 완료</span>' : nowS.has(i) ? '<span class="tag">지금 할 차례</span>' : '') + '</b><small class="' + (x.cls || '') + '">' + esc(x.sub) + '</small>' + (x.due ? '<small class="due">⏰ ' + esc(x.due) + '</small>' : '') + '</span><span class="go">›</span></button>').join('') + '</div>';
      if (!F.codes.length) g += '<div class="fsf-hint">① 「작업 시작」에서 만들 품목을 누르면, 그 품목에 필요한 단계만 순서대로 나옵니다.<br>예) 몽블랑 → ② 🔥 오븐 가열 → ③ ❄ 급속냉동 → ④ 🧲 금속검출 → ⑤ 📦 생산량 입력</div>';
      return h.slice(0, s) + g + h.slice(e + '</button></div>'.length);
    } catch (er) { return h; } };
  /* 단계 화면 제목 번호 + 이전·다음 */
  const navHtml = (F, cur) => { const seq = ['home'].concat(F.types, F.codes.length ? ['qty'] : []), i = seq.indexOf(cur); if (i < 0) return '';
    const lab = k => k === 'home' ? '처음 화면' : k === 'qty' ? numOf(F, 'qty') + ' 📦 생산량 입력' : numOf(F, k) + ' ' + FLD_T[k].ico + ' ' + FLD_T[k].nm;
    const pv = seq[i - 1] || 'home', nx = seq[i + 1];
    return '<div class="fsnav"><button type="button" data-fgo="' + pv + '">‹ ' + esc(lab(pv)) + '</button>' + (nx ? '<button type="button" class="nx" data-fgo="' + nx + '">다음 ' + esc(lab(nx)) + ' ›</button>' : '<button type="button" class="nx" data-fgo="home">✓ 처음 화면으로</button>') + '</div>'; };
  const _type = fldTypeHtml;
  fldTypeHtml = function () { let h = _type(); try { const F = flow(); h = badge(h, numOf(F, FLD.type)) + navHtml(F, FLD.type); } catch (e) {} return h; };
  const _qty = fldQtyHtml;
  fldQtyHtml = function () { let h = _qty(); try { const F = flow(); h = badge(h, numOf(F, 'qty')) + navHtml(F, 'qty'); } catch (e) {} return h; };
  const _ws = fldWsHtml;
  fldWsHtml = function () { return badge(_ws(), NUM[0]); };
  /* 그린 뒤: 고른 품목만 보이기 (단계 화면 · 생산량) */
  const _render = fieldRender;
  fieldRender = function () { const key = FLD.step + '|' + FLD.type; if (key !== lastKey) { showAll = false; lastKey = key; } _render.apply(this, arguments);
    try { const body = document.querySelector('#fld .fld-body'); if (!body) return; let hid = 0;
      if (FLD.step === 'type' && focus) { body.querySelectorAll('[data-f="prod"][data-c], [data-f="mode"][data-m="pass"][data-c]').forEach(b => { if (b.dataset.c !== focus && !showAll) { b.classList.add('fsx'); hid++; } }); }
      if (FLD.step === 'qty' && !FLD.q) { const top = body.querySelector('.fld-gh.top'); if (top && !showAll) { let n = top.nextElementSibling; n = n && n.nextElementSibling; while (n) { if (n.matches('.fld-gh, .fld-grid')) { n.classList.add('fsx'); if (n.matches('.fld-grid')) hid += n.querySelectorAll('[data-c]').length; } n = n.nextElementSibling; } } }
      if (hid) { const nav = body.querySelector('.fsnav'), b = document.createElement('button'); b.type = 'button'; b.className = 'fsmore'; b.dataset.fall = '1';
        b.textContent = FLD.step === 'qty' ? '＋ 오늘 작업 안 한 품목도 보기 (' + hid + '개)' : '＋ 다른 품목도 보기 (' + hid + '개)'; if (nav) body.insertBefore(b, nav); else body.appendChild(b); }
    } catch (e) {} };
  document.addEventListener('click', e => { const t = e.target.closest && e.target.closest('#fld [data-fgo], #fld [data-ffocus], #fld [data-fall]'); if (!t) return; e.preventDefault(); e.stopPropagation();
    if (t.dataset.fall) { showAll = true; return fieldRender(); }
    if (t.dataset.ffocus != null) { focus = t.dataset.ffocus; return fieldRender(); }
    const g = t.dataset.fgo; FLD.q = ''; if (g === 'home') FLD.step = 'home'; else if (g === 'qty') FLD.step = 'qty'; else { FLD.type = g; FLD.step = 'type'; }
    try { document.getElementById('fld').scrollTop = 0; } catch (er) {} fieldRender(); }, true);
})();

/* ══ CCP 측정값 자동 입력 (2026-10-22 Aside, 사용자 「키패드 터치 최소화 — 최근 1주 평균을 자동으로 넣고, 다르면 작업자가 고치게」) ══
   - 오븐(가열온도·가열시간·품온) / 급냉(넣을 때·꺼낼 때 온도) / 배합(배합량·품온·작업장) 입력 화면을 열면 빈 칸에 「최근 7일 평균」을 미리 채운다.
     같은 품목의 최근 7일 기록이 없으면 그 품목의 가장 최근 생산일들(최대 10일) 평균. 자료가 없는 품목은 비워 둠(직접 입력).
   - 자료: ① 이 앱 CCP 일지(생산실 앱으로 쓴 기록) + ② ccp_recent.json(K-HACCP CCP 일지에서 뽑은 품목별 최근 측정값, 저장소에 따로 둠 → 파일만 바꾸면 갱신).
   - 저장은 자동으로 하지 않는다. 작업자가 실제 값을 보고 「저장」을 눌러야 들어감(HACCP 기록 원칙). 고치려면 칸을 누르고 숫자를 치면 새 값으로 바뀜.
   - 자동으로 채운 값을 고치지 않고 저장한 칸은 줄에 r.us={f:{칸:값},at,by,src:'avg7'} 표시(v247 「평소와 같음」과 같은 자리 → 같은 값 반복 점검에서 구분). */
(function () {
  if (!window.FIELD_APP) return;
  const LS = 'wonryo_ccp_recent';
  let SEED = null; try { SEED = JSON.parse(localStorage.getItem(LS) || 'null'); } catch (e) {}
  fetch('ccp_recent.json?t=' + Date.now(), { cache: 'no-store' }).then(r => r.ok ? r.json() : null).then(j => { if (j && j.oven) { SEED = j; try { localStorage.setItem(LS, JSON.stringify(j)); } catch (e) {} } }).catch(() => {});
  const F = { oven: { temp: 0, min: 1, core: 2 }, freeze: { v1: 0, v2: 1 }, mix: { kg: 0, temp: 1, room: 2 } };
  const RND = { oven: { temp: 0, min: 0, core: 0 }, freeze: { v1: 1, v2: 1 }, mix: { kg: 2, temp: 0, room: 0 } };
  const keyOf = n => { n = String(n || '').replace(/\((시작|종료|중간|오전|오후)[^)]*\)/g, '').replace(/^(D|DB|Db)\./i, '').replace(/\s+\d+\s*EA/gi, '').replace(/\s/g, '').replace(/\d+EA/gi, '').replace(/BOX/gi, '').replace(/크라상/g, '크로와상');
    if (/크림/.test(n) && /배합|소스/.test(n)) return '크림배합'; if (/마늘/.test(n) && /배합|소스/.test(n) && !/빵|바게트/.test(n)) return '마늘배합'; return n; };
  const ymd = t => t.getFullYear() + '-' + String(t.getMonth() + 1).padStart(2, '0') + '-' + String(t.getDate()).padStart(2, '0');
  const rowsFor = (type, name) => { const k = keyOf(name), out = [];
    const S = (SEED && SEED[type]) || {}; let sk = S[k] ? k : ''; if (!sk) { let bl = 0; Object.keys(S).forEach(x => { if (x.length >= 2 && k.includes(x) && x.length > bl) { bl = x.length; sk = x; } }); }
    if (sk) S[sk].forEach(a => out.push({ d: a[0], v: a.slice(1) }));
    try { Object.values(ccpS().logs || {}).forEach(g => { if (!g || g.skip || g.type !== type) return; (g.rows || []).forEach(r => { if (keyOf(r.name) !== k && keyOf(r.name) !== sk) return;
        const v = Object.keys(F[type]).map(f => { const x = ccpNum(r[f]); return x == null ? null : x; }); if (v.some(x => x != null)) out.push({ d: g.date, v, app: 1 }); }); }); } catch (e) {}
    return out; };
  /* 최근 7일 평균 (없으면 최근 생산일 최대 10일 평균) */
  if (!window.fldAvg7) window.fldAvg7 = function (type, f, name) { const ix = (F[type] || {})[f]; if (ix == null) return null; const D = fldD(); const t0 = new Date(D + 'T00:00:00'); t0.setDate(t0.getDate() - 7); const from = ymd(t0);
    const all = rowsFor(type, name).filter(x => x.v[ix] != null && x.d <= D); if (!all.length) return null;
    let use = all.filter(x => x.d > from), how = '최근 7일 평균'; if (!use.length) { const ds = [...new Set(all.map(x => x.d))].sort().slice(-10); use = all.filter(x => ds.includes(x.d)); how = '최근 생산 ' + ds.length + '일 평균'; }
    const m = use.reduce((s, x) => s + x.v[ix], 0) / use.length, p = Math.pow(10, RND[type][f]); return { v: Math.round(m * p) / p, n: use.length, how }; };
  const _start = fldStartForm;
  fldStartForm = function (row, sec) { const r0 = FLD.render; FLD.autoF = {}; FLD.autoHow = '';
    const _fr = fieldRender; let held = false; fieldRender = function () { held = true; };   /* 원래 함수가 그리기 전에 값을 먼저 채움 */
    try { _start.apply(this, arguments); } finally { fieldRender = _fr; }
    try { if (FLD.step === 'form' && F[FLD.type] && FLD.sec !== 'pass') { const nmx = FLD.name || (row && row.name) || '';
        FLD.fields.forEach(x => { if (F[FLD.type][x.f] == null || FLD.vals[x.f] !== '') return; if (FLD.type === 'freeze' && x.f === 'v2' && !(row && row.t1)) return;
          const a = fldAvg7(FLD.type, x.f, nmx); if (!a) return; let s = String(a.v); if (x.neg) s = s.replace(/^-/, ''); FLD.vals[x.f] = s; FLD.autoF[x.f] = s; FLD.autoHow = a.how; });
        if (Object.keys(FLD.autoF).length) { const i = FLD.fields.findIndex(x => x.k !== 'time' && FLD.vals[x.f] === ''); FLD.fi = i < 0 ? FLD.fields.findIndex(x => FLD.autoF[x.f] != null) : i; if (FLD.fi < 0) FLD.fi = 0; } } } catch (e) {}
    if (held || FLD.step === 'form') fieldRender(); };
  /* 화면: 자동으로 채운 칸에 표시 + 안내 띠 */
  const st = document.createElement('style');
  st.textContent = '#fld .fav-tag{display:inline-block;margin-left:8px;padding:1px 9px;border-radius:99px;background:#E7F5FF;color:#1864AB;font-size:13px;font-weight:800;vertical-align:middle}'
    + '#fld .fav-bar{margin:0 0 12px;padding:12px 16px;border-radius:14px;background:#EBFBEE;border:2px solid #8CE99A;color:#1b4d2a;font-size:17px;line-height:1.5;word-break:keep-all}#fld .fav-bar b{color:#2B8A3E}';
  document.head.appendChild(st);
  const _render2 = fieldRender;
  fieldRender = function () { _render2.apply(this, arguments);
    try { if (FLD.step !== 'form' || !FLD.autoF) return; const keep = FLD.fields.filter(x => FLD.autoF[x.f] != null && FLD.vals[x.f] === FLD.autoF[x.f]); if (!keep.length) return;
      const btns = document.querySelectorAll('#fld .fld-fields > .fld-f'); FLD.fields.forEach((x, i) => { if (FLD.autoF[x.f] == null || FLD.vals[x.f] !== FLD.autoF[x.f]) return; const lb = btns[i] && btns[i].querySelector('label'); if (lb && !lb.querySelector('.fav-tag')) lb.insertAdjacentHTML('beforeend', '<span class="fav-tag">평소</span>'); });
      const form = document.querySelector('#fld .fld-form'); if (form && !document.querySelector('#fld .fav-bar')) form.insertAdjacentHTML('beforebegin', '<div class="fav-bar"><b>✓ ' + esc(FLD.autoHow || '최근 평균') + '(평소 값)으로 미리 채웠습니다.</b> 판넬·온도계 값과 <b>같으면 「저장」만</b> 누르세요. 다르면 그 칸을 누르고 숫자를 치면 바뀝니다.</div>');
    } catch (e) {} };
  /* 저장: 자동 값을 그대로 쓴 칸 표시 */
  const _save = fldSave;
  fldSave = function () { const au = {}; try { (FLD.fields || []).forEach(x => { if (FLD.autoF && FLD.autoF[x.f] != null && FLD.vals[x.f] === FLD.autoF[x.f]) au[x.f] = (x.neg ? '-' : '') + FLD.vals[x.f]; }); } catch (e) {}
    const type = FLD.type; FLD.lastRow = null; const ret = _save.apply(this, arguments);
    try { const row = FLD.lastRow; if (row && Object.keys(au).length) { const old = row.us && row.us.f || {}; row.us = { f: Object.assign({}, old, au), at: new Date().toISOString(), by: fldWk(), src: 'avg7' }; const g = fldLog(type); if (g) { ccpTouch(g); save(); } } } catch (e) {}
    return ret; };
})();

/* ══ 생산실 앱 용어·번호 한 체계로 (2026-10-22 Aside, 사용자 「방향이 왔다 갔다 하지 않게 일관성 있게」) ══
   - 번호(①②③…)는 첫 화면 「단계」에만 쓴다. 단계 안쪽 화면(오븐 시작/2시간/종료, 금속 작업 전/제품/작업 후)은 번호 대신 🟢·⏱·🏁.
   - 「작업 시작」은 품목 고르기(①)에만 쓴다. 오븐 안쪽은 「시작 측정」「종료 측정」.
   - v247(평소 값·작성 완료)이 함께 있으면 평소 값도 fldAvg7(최근 7일 평균) 하나로 맞춘다 → 흐린 글씨·「평소와 같음」·미리 채움 숫자가 같음. */
(function () {
  if (!window.FIELD_APP) return;
  const sym = h => String(h).replace(/<i>①<\/i>/g, '<i>🟢</i>').replace(/<i>②<\/i>/g, '<i>⏱</i>').replace(/<i>③<\/i>/g, '<i>🏁</i>');
  const _mode = fldModeHtml;
  fldModeHtml = function () { let h = sym(_mode()); if (FLD.type === 'oven') h = h.replace('<b>작업 시작</b>', '<b>시작 측정</b>').replace('<b>작업 종료</b>', '<b>종료 측정</b>'); return h; };
  const _type = fldTypeHtml;
  fldTypeHtml = function () { return sym(_type()); };
  if (typeof ccp247Get === 'function' && window.fldAvg7 && !window.__avgGet) { window.__avgGet = 1; const _g = ccp247Get;
    ccp247Get = function (type, name) { const ix = (typeof CCP247_IX !== 'undefined' && CCP247_IX[type]) || null, base = _g(type, name); if (!ix) return base; const a = base ? base.slice() : []; let hit = false;
      Object.keys(ix).forEach(f => { const x = fldAvg7(type, f, name); if (x) { a[ix[f]] = x.v; hit = true; } }); return hit ? a : base; }; }
})();

/* ══ 생산량 입력: 박스·낱개·비상품을 눌러 각각 수량 입력 (2026-10-22 Aside, 사용자 「누르고 각각 수량 입력, 지금 구조는 합계 누적이 이상해」) ══
   - 예전: 숫자 칸이 하나라 박스에서 친 숫자가 낱개로 바꿔도 그대로 남고, 하나씩 따로 「담기」해야 해서 합계가 헷갈림.
   - 지금: 한 화면에 박스·낱개·비상품 칸이 따로 있고, 누른 칸에 숫자판 숫자가 들어감(칸을 바꾸면 처음 누른 숫자는 새로). 「담기」 한 번에 세 칸을 모두 담음.
   - 칸의 숫자 = 이번에 보낼 그 단위의 수량(더하기가 아니라 그 값으로 바꿈). 0이나 빈칸이면 담은 줄을 뺌. 오늘 이미 보낸 수량은 칸 아래에 따로 보여 주고, 맨 아래 합계에 「오늘 보낸 것 + 이번」을 낱개 환산으로 보여 줌.
   - 담는 방식은 원래 fldQtyPut과 같음(P.draft.lines 줄의 qty, mode ''). 보내기(이카운트)는 원래 화면 「이카운트로 보내기」 그대로. */
(function () {
  if (!window.FIELD_APP) return;
  const st = document.createElement('style');
  st.textContent = '#fld .fqu{display:grid;grid-template-columns:repeat(var(--n,3),minmax(0,1fr));gap:10px;margin:0 0 12px}'
    + '#fld .fqu button{display:flex;flex-direction:column;align-items:flex-start;gap:2px;min-height:128px;padding:12px 14px;border-radius:16px;border:3px solid #D5DDE0;background:#fff;text-align:left;cursor:pointer;color:#1d2a30}'
    + '#fld .fqu button.on{border-color:#5F3DC4;background:#F3F0FF;box-shadow:0 0 0 3px #D0BFFF}#fld .fqu button .k{font-size:20px;font-weight:800;color:#5F3DC4}#fld .fqu button .k small{font-size:14px;color:#7a7f87;font-weight:600;margin-left:6px}'
    + '#fld .fqu button .v{font-size:44px;font-weight:800;line-height:1.1;white-space:nowrap}#fld .fqu button .v .ph{font-size:20px;color:#adb5bd;font-weight:700}#fld .fqu button .v small{font-size:18px;color:#607D8B;margin-left:4px}'
    + '#fld .fqu button .s{font-size:14.5px;color:#607D8B;word-break:keep-all}#fld .fqu button .s.sent{color:#2B8A3E;font-weight:700}'
    + '#fld .fqsum{margin:12px 0;padding:12px 16px;border-radius:14px;background:#fff;border:2px solid #E5DBFF;font-size:17px;line-height:1.6;color:#2d2a3a;word-break:keep-all}#fld .fqsum b{font-size:20px;color:#5F3DC4}#fld .fqsum .w{color:#B35C00;font-weight:700}'
    + '#fld .fqpad{display:grid;grid-template-columns:repeat(3,1fr);gap:8px}#fld .fqpad button{min-height:66px;font-size:30px;font-weight:800;border-radius:14px;border:2px solid #DEE2E6;background:#F8F9FA;color:#173F4B;cursor:pointer}'
    + '#fld .fqgo{display:flex;gap:10px;margin-top:12px}#fld .fqgo button{flex:1;min-height:66px;font-size:21px;font-weight:800;border-radius:14px;cursor:pointer}#fld .fqgo .pri{background:#5F3DC4;border:2px solid #5F3DC4;color:#fff}#fld .fqgo .sub{background:#fff;border:2px solid #C9B79F;color:#4a3a2a;flex:.45}'
    + '#fld .fqchip{display:flex;gap:8px;flex-wrap:wrap;margin:0 0 10px}#fld .fqchip button{min-height:52px;padding:6px 16px;font-size:17px;font-weight:800;border-radius:12px;border:2px solid #C9B79F;background:#FFFBF5;color:#5A3A1E;cursor:pointer}#fld .fqchip button small{display:block;font-size:13px;font-weight:600;color:#8a7a66}'
    + '@media (max-width:520px){#fld .fqu button{min-height:110px;padding:10px}#fld .fqu button .v{font-size:34px}}';
  document.head.appendChild(st);
  const units = () => { const it = prodItem(FLD.code) || { code: FLD.code, name: FLD.code, unit: '' }; const F = prodFamily(it);
    const us = F ? [[F.B, '박스'], [F.E, '낱개'], [F.N, '비상품']].filter(x => x[0]).map(([u, k]) => ({ u, k })) : [{ u: it, k: it.unit || '수량' }]; return { it, F, us }; };
  const famKey = U => U.us.map(x => x.u.code).join('|');
  const draftQty = c => { const P = prodS(); if (!P.draft || P.draft.date !== fldD()) return ''; const l = P.draft.lines.find(x => x.code === c); return l && Number(l.qty) > 0 ? String(l.qty) : ''; };
  const sentQty = c => { let s = 0; try { (prodS().log || []).forEach(en => { if (en.date !== fldD() || en.status === 'cancel') return; (en.lines || []).forEach(l => { if (l.code === c) s += Number(l.qty) || 0; }); }); } catch (e) {} if (!s) { try { const x = (ccpProdByDate()[fldD()] || {})[c]; if (x && Number(x.ec) > 0) s = Number(x.ec); } catch (e) {} } return s; };   /* v051: 다른 기기에서 보낸 생산도 「오늘 이미 보냄」 */
  const init = U => { const k = famKey(U); if (FLD.qxKey === k) return; FLD.qxKey = k; FLD.qx = {}; U.us.forEach(x => { FLD.qx[x.u.code] = draftQty(x.u.code); }); FLD.qa = U.us.some(x => x.u.code === FLD.code) ? FLD.code : U.us[0].u.code; FLD.qt = {}; };
  const n0 = v => Number(v) || 0, f1 = n => fmt(Math.round(n * 1000) / 1000);
  fldQtyInHtml = function () { const U = units(); init(U); const pk = U.F && U.F.B ? prodPack(U.F.B) : 0;
    const tile = x => { const c = x.u.code, v = FLD.qx[c] || '', sn = sentQty(c), unit = esc(x.u.unit || '');
      return '<button type="button" data-fqa="' + esc(c) + '"' + (FLD.qa === c ? ' class="on"' : '') + '><span class="k">' + esc(x.k) + '<small>' + unit + '</small></span>'
        + '<span class="v">' + (v === '' ? '<span class="ph">' + (FLD.qa === c ? '숫자를 누르세요' : '눌러서 입력') + '</span>' : esc(v) + '<small>' + unit + '</small>') + '</span>'
        + '<span class="s' + (sn ? ' sent' : '') + '">' + (sn ? '오늘 이미 보냄 ' + f1(sn) + ' ' + unit : esc(c)) + '</span></button>'; };
    let chips = ''; try { const s = (prodStats() || {})[FLD.qa] || {}, a = units().us.find(x => x.u.code === FLD.qa), u = esc((a && a.u.unit) || ''); const b = [];
      const q = v => { const n = Number(v); return n > 0 ? String(Math.round(n * 1000) / 1000) : ''; }; const last = q(s.lastQty), med = q(s.med);
      if (last) b.push('<button type="button" data-fqs="' + last + '">지난번 ' + last + ' ' + u + (s.last ? '<small>' + esc(String(s.last).slice(5).replace('-', '/')) + ' 생산</small>' : '') + '</button>');
      if (med && med !== last) b.push('<button type="button" data-fqs="' + med + '">보통 ' + med + ' ' + u + '<small>자주 만든 양</small></button>');
      if (b.length) chips = '<div class="fqchip">' + b.join('') + '</div>'; } catch (e) {}
    /* 합계 (낱개 환산) */
    let sum = ''; { const parts = [], tot = { now: 0, sent: 0 }; let can = true;
      U.us.forEach(x => { const c = x.u.code, v = n0(FLD.qx[c]), sn = sentQty(c); const per = U.F ? (x.u === U.F.B ? pk : 1) : 1; if (U.F && x.u === U.F.B && !pk) can = false;
        if (v) parts.push(esc(x.k) + ' ' + f1(v) + ' ' + esc(x.u.unit || '')); tot.now += v * per; tot.sent += sn * per; });
      sum = '<div class="fqsum">이번에 담을 것: <b>' + (parts.length ? parts.join(' · ') : '없음') + '</b>'
        + (U.F && can ? '<br>낱개로 환산하면 이번 <b>' + f1(tot.now) + '개</b>' + (tot.sent ? ' + 오늘 이미 보낸 ' + f1(tot.sent) + '개 = <b>오늘 합계 ' + f1(tot.now + tot.sent) + '개</b>' : '') + (pk ? ' <small>(박스 1개 = ' + pk + '개)</small>' : '') : '')
        + (U.F && !can ? '<br><span class="w">박스 입수를 몰라 낱개 합계는 계산하지 않습니다</span>' : '') + '</div>'; }
    const keys = ['7', '8', '9', '4', '5', '6', '1', '2', '3', '.', '0', '⌫'].map(k => '<button type="button" data-fqk="' + k + '">' + k + '</button>').join('');
    return '<h1 class="fld-h">' + fldPic(U.it.name, 1) + '📦 ' + esc(fldShort((U.F && (U.F.B || U.F.E) || U.it).name)) + '</h1>'
      + '<p class="fld-p">' + (U.us.length > 1 ? '박스·낱개·비상품 칸을 하나씩 누르고 수량을 넣으세요. 다 넣고 「담기」 한 번이면 모두 담깁니다.' : '수량을 넣고 「담기」를 누르세요.') + '</p>'
      + '<div class="fqu" style="--n:' + U.us.length + '">' + U.us.map(tile).join('') + '</div>' + chips
      + '<div class="fqpad">' + keys + '</div>' + sum
      + '<div class="fqgo"><button type="button" class="sub" data-fqclr="1">이 칸 지우기</button><button type="button" class="pri" data-fqput="1">✓ 담기</button></div>'; };
  const put = () => { const U = units(), D = fldD(), P = prodS(); const codes = U.us.map(x => x.u.code);
    const any = codes.some(c => n0(FLD.qx[c]) > 0), had = codes.some(c => draftQty(c));
    if (!any && !had) { toast('수량을 입력하세요'); return; }
    if (P.draft.date !== D) { if (P.draft.lines.some(l => Number(l.qty) > 0)) { toast('생산 입력에 ' + P.draft.date + ' 날짜로 담긴 품목이 있습니다 — 사무실에서 먼저 보내거나 비워 주세요', 4500); return; } P.draft.date = D; P.draft.lines = []; }
    if (!(P.draft.workers || []).length) P.draft.workers = prodWorkersDefault(P);
    const msg = [];
    codes.forEach((c, i) => { const n = n0(FLD.qx[c]); let l = P.draft.lines.find(x => x.code === c);
      if (n > 0) { if (!l) { l = prodNewLine(c); P.draft.lines.push(l); } l.qty = String(n); l.mode = ''; msg.push(U.us[i].k + ' ' + n); }
      else if (l) P.draft.lines = P.draft.lines.filter(x => x !== l); });
    save(); toast(msg.length ? '담음: ' + fldShort((U.F && (U.F.B || U.F.E) || U.it).name) + ' — ' + msg.join(' · ') : '담은 수량을 뺐습니다', 2500);
    FLD.qxKey = ''; FLD.step = 'qty'; FLD.q = ''; fieldRender(); };
  document.addEventListener('click', e => { const t = e.target.closest && e.target.closest('#fld [data-fqa], #fld [data-fqk], #fld [data-fqput], #fld [data-fqclr], #fld [data-fqs], #fld [data-f="qtygo"], #fld [data-f="qtyedit"]'); if (!t) return;
    if (t.dataset.f === 'qtygo' || t.dataset.f === 'qtyedit') { FLD.qxKey = ''; return; }   /* 원래 처리로 넘김 — 들어갈 때마다 새로 읽음 */
    if (FLD.step !== 'qtyin') return; e.preventDefault(); e.stopPropagation(); FLD.qx = FLD.qx || {}; FLD.qt = FLD.qt || {};
    if (t.dataset.fqa) { FLD.qa = t.dataset.fqa; FLD.qt[FLD.qa] = 0; return fieldRender(); }
    if (t.dataset.fqput) return put();
    if (t.dataset.fqclr) { FLD.qx[FLD.qa] = ''; return fieldRender(); }
    if (t.dataset.fqs) { FLD.qx[FLD.qa] = t.dataset.fqs; FLD.qt[FLD.qa] = 0; return fieldRender(); }
    const k = t.dataset.fqk; let v = String(FLD.qx[FLD.qa] || ''); if (!FLD.qt[FLD.qa] && k !== '⌫') v = ''; FLD.qt[FLD.qa] = 1;   /* 칸을 누른 뒤 처음 숫자는 새로 */
    if (k === '⌫') v = v.slice(0, -1); else if (k === '.') { if (!v.includes('.')) v = (v || '0') + '.'; } else if (v.replace(/\D/g, '').length < 6) v = (v === '0' ? '' : v) + k;
    FLD.qx[FLD.qa] = v; fieldRender(); }, true);
})();

/* ══ 「이카운트로 보내기」 → 이카운트 생산입고 입력 화면 모양 미리보기 (2026-10-22 Aside, 사용자 「이카운트에 입력되는 화면을 이미지로 직관적으로」) ══
   - 보내기 확인 창 맨 위에 이카운트 「생산입고 입력」 화면처럼 그린 그림: 일자·담당자·생산된 공장·받는 창고 + 품목코드·품목명·수량·적요 줄. 값은 실제로 보내는 prodRows()와 같음.
   - 생산량 입력 화면 위에는 오늘 보낸 전표를 같은 모양으로(전송 중·모아 두는 중·입력 완료 전표번호) 보여 줌. */
(function () {
  if (!window.FIELD_APP) return;
  const st = document.createElement('style');
  st.textContent = '.ecv{border:1px solid #B8C4D6;border-radius:10px;overflow:hidden;background:#fff;margin:6px 0 12px;font-family:inherit;box-shadow:0 2px 8px rgba(31,78,140,.12);color:#222}'
    + '.ecv-top{display:flex;align-items:center;gap:8px;padding:8px 12px;background:#1F4E8C;color:#fff;font-size:14px}.ecv-top b{font-size:16px;letter-spacing:.5px}.ecv-top .path{opacity:.85}.ecv-top .tag{margin-left:auto;padding:2px 10px;border-radius:99px;background:#fff;color:#1F4E8C;font-weight:800;font-size:13px;white-space:nowrap}'
    + '.ecv-ttl{padding:8px 12px;font-size:18px;font-weight:800;color:#1F4E8C;border-bottom:1px solid #DDE3EC;background:#F4F7FB}'
    + '.ecv-hd{display:grid;grid-template-columns:auto 1fr auto 1fr;gap:6px 10px;padding:10px 12px;font-size:15px;align-items:center;border-bottom:1px solid #DDE3EC}.ecv-hd .l{color:#556;font-weight:700;white-space:nowrap}.ecv-hd .v{border:1px solid #C9D3E0;border-radius:4px;padding:5px 8px;background:#FBFCFE;font-weight:700;min-width:0;overflow:hidden;text-overflow:ellipsis;white-space:nowrap}.ecv-hd .v.warn{border-color:#F08C00;background:#FFF4E6}'
    + '.ecv table{width:100%;border-collapse:collapse;font-size:15px}.ecv th{background:#E9EEF5;color:#334;font-weight:800;padding:7px 8px;border-bottom:1px solid #C9D3E0;text-align:left;white-space:nowrap}.ecv td{padding:8px;border-bottom:1px solid #EEF1F5;vertical-align:top;word-break:keep-all}.ecv td.n{text-align:right;font-weight:800;white-space:nowrap;font-size:17px}.ecv td.c{color:#1F4E8C;font-weight:700;white-space:nowrap}.ecv td.r{font-size:13px;color:#667}.ecv tr.sum td{background:#F4F7FB;font-weight:800}'
    + '.ecv-ft{display:flex;align-items:center;gap:8px;flex-wrap:wrap;padding:8px 12px;background:#F4F7FB;font-size:14px;color:#445;word-break:keep-all}.ecv-ft .btn8{padding:4px 12px;border-radius:4px;background:#1F4E8C;color:#fff;font-weight:800;font-size:13px}.ecv-ft .st{font-weight:800}.ecv-ft .st.ok{color:#2B8A3E}.ecv-ft .st.wait{color:#B35C00}.ecv-ft .st.bad{color:#C92A2A}'
    + '@media (max-width:560px){.ecv-hd{grid-template-columns:auto 1fr}.ecv th.rm,.ecv td.r{display:none}}';
  document.head.appendChild(st);
  const ymd = d => String(d || '').replace(/-/g, '/');
  const lineOf = l => { const it = prodItem(l.code) || {}; return { code: l.code, name: it.name || l.code, unit: l.mode === 'ea' ? '개' : (it.unit || ''), mode: l.mode || '', qty: Number(l.qty), ecQty: prodEcQty(it, l.qty, l.mode), ecUnit: prodEcUnit(it), note: String(l.note || '').trim() }; };
  window.fldEcView = function (entry, opt) { opt = opt || {}; let rows = []; try { rows = prodRows(entry); } catch (e) { return ''; }
    const c = entry.cfg || prodS().cfg;   /* 2026-10-22 사용자 결정: 창고는 구분하지 않음(재고는 전체 합계) → 주황 표시 없음 */
    const tr = rows.map((r, i) => { const l = entry.lines[i] || {}, it = prodItem(r.PROD_CD) || {};
      return '<tr><td class="c">' + esc(r.PROD_CD) + '</td><td>' + esc(it.ecName || l.name || r.PROD_CD) + '</td><td class="n">' + esc(fmt(Number(r.QTY))) + ' <small>' + esc(l.ecUnit || prodEcUnit(it) || '') + '</small></td><td class="r">' + esc(r.REMARKS || '') + '</td></tr>'; }).join('');
    const st = opt.status ? '<span class="st ' + (opt.status.cls || '') + '">' + esc(opt.status.t) + '</span>' : '';
    return '<div class="ecv"><div class="ecv-top"><b>ECOUNT</b><span class="path">재고 › 생산/외주 › 생산입고</span><span class="tag">' + esc(opt.tag || '이렇게 들어갑니다') + '</span></div>'
      + '<div class="ecv-ttl">생산입고 입력' + (entry.test ? ' <small style="color:#C92A2A">(테스트 모드 — 실제로는 안 들어감)</small>' : '') + '</div>'
      + '<div class="ecv-hd"><span class="l">일자</span><span class="v">' + esc(ymd(entry.date)) + '</span><span class="l">담당자</span><span class="v">' + esc(c.emp || '(없음)') + '</span>'
      + '<span class="l">생산된 공장</span><span class="v' + '' + '">' + esc(c.whF || '(없음)') + '</span><span class="l">받는 창고</span><span class="v' + '' + '">' + esc(c.whT || '(없음)') + '</span></div>'
      + '<table><thead><tr><th>품목코드</th><th>품목명</th><th style="text-align:right">수량</th><th class="rm">적요</th></tr></thead><tbody>' + (tr || '<tr><td colspan="4">담은 품목이 없습니다</td></tr>') + '</tbody></table>'
      + '<div class="ecv-ft"><span class="btn8">저장(F8)</span>' + st + '<span>' + esc(opt.foot || '') + '</span></div></div>'; };
  const holdTxt = () => { const c = prodS().cfg; return c.batch === false ? '보내면 바로 이카운트에 들어갑니다' : '오늘 생산은 ' + (c.cutoff || '17:30') + '에 한 전표로 합쳐서 들어갑니다'; };
  /* 1) 보내기 확인 창 맨 위 */
  const _conf = prodConfirm;
  prodConfirm = function () { const r = _conf.apply(this, arguments);
    try { const mb = document.getElementById('modalBody'); const h2 = mb && mb.querySelector('h2'); if (h2 && /이카운트 생산입고로 보낼까요/.test(h2.textContent) && !mb.querySelector('.ecv')) { const P = prodS();
        const entry = { date: P.draft.date, workers: (P.draft.workers || []).slice(), test: !!P.cfg.test, lines: P.draft.lines.filter(l => Number(l.qty) > 0).map(lineOf), cfg: { emp: P.cfg.emp, whF: P.cfg.whF, whT: P.cfg.whT, extra: P.cfg.extra, wkRem: P.cfg.wkRem !== false } };
        h2.insertAdjacentHTML('afterend', fldEcView(entry, { tag: '보내기 전 미리보기', foot: holdTxt() })); } } catch (e) {}
    return r; };
  /* 2) 생산량 입력 화면 위: 오늘 보낸 전표 */
  const stOf = en => en.status === 'sent' ? { t: '✓ 이카운트 입력 완료' + (en.slip ? ' · 전표 ' + (Array.isArray(en.slip) ? en.slip.join(', ') : en.slip) : ''), cls: 'ok' }
    : en.status === 'fail' ? { t: '⚠ 보내지 못함 — ' + (en.err || '사무실에 알려 주세요'), cls: 'bad' } : en.status === 'wait' || en.status === 'queued' ? { t: '⏳ 중계에 모아 두는 중', cls: 'wait' } : { t: '⏳ 보내는 중', cls: 'wait' };
  const _qty = fldQtyHtml;
  fldQtyHtml = function () { let h = _qty(); try { const D = fldD(), es = (prodS().log || []).filter(en => en.date === D && en.status !== 'cancel'); if (!es.length) return h;
      const v = es.map(en => fldEcView(en, { tag: '오늘 보낸 전표', status: stOf(en), foot: en.status === 'sent' ? '' : holdTxt() })).join('');
      const i = h.indexOf('<input class="fld-q"'); return i < 0 ? h + v : h.slice(0, i) + '<h2 class="fld-h2">🧾 오늘 이카운트로 보낸 생산</h2>' + v + h.slice(i); } catch (e) { return h; } };
})();

/* ══ 「지금 할 차례」 돋보이게 + 입체 카드 + 도형 채우기 (2026-10-22 Aside, 사용자 「어디를 눌러야 하는지 미리 배경색으로, 다른 화면에도, 처음 화면이 낯설지 않게」) ══
   - 모든 카드: 자기 색의 연한 바탕(채우기) + 아래 그림자(입체), 누르면 쑥 들어감.
   - 지금 누를 곳: 진한 색으로 꽉 채우고 흰 글씨 · 조금 크게 · 빛나는 테두리가 천천히 퍼짐 · 「👆 여기를 누르세요」. 아직 차례가 아닌 단계는 살짝 옅게.
   - 안쪽 화면도 같은 규칙(.fnow): 오븐·급냉·금속 고르기 → 아직 안 한 첫 칸 / 품목 → 기록 안 끝난 첫 품목 / 숫자 다 채운 입력 → 「저장」 / 생산량 → 담았으면 「이카운트로 보내기」, 수량 넣었으면 「담기」. */
(function () {
  if (!window.FIELD_APP) return;
  const st = document.createElement('style');
  st.textContent = ''
    + '#fld .ft,#fld .fsf-c,#fld .fsg-r,#fld .fqu button,#fld .fsnav button,#fld .fb{position:relative;transition:transform .08s,box-shadow .08s}'
    + '#fld .ft,#fld .fsf-c{box-shadow:inset 0 1px 0 rgba(255,255,255,.8),0 4px 0 rgba(0,0,0,.10),0 8px 16px rgba(0,0,0,.07)!important}'
    + '#fld .ft:active,#fld .fsf-c:active,#fld .fb:active,#fld .fsnav button:active,#fld .fqu button:active{transform:translateY(3px)!important;box-shadow:0 1px 0 rgba(0,0,0,.12)!important}'
    /* 채우기: 자기 색의 연한 바탕 */
    + '#fld .fsf-c{background:linear-gradient(180deg,color-mix(in srgb,var(--c) 9%,#fff),color-mix(in srgb,var(--c) 20%,#fff))}'
    + '#fld .ft.big{background:linear-gradient(180deg,color-mix(in srgb,var(--c,#90A4AE) 8%,#fff),color-mix(in srgb,var(--c,#90A4AE) 18%,#fff))}'
    + '#fld .ft:not(.big):not(.on):not(.today):not(.bad){background:linear-gradient(180deg,#fff,#F1F4F6)}'
    + '#fld .ft.on{background:linear-gradient(180deg,#F1FBF3,#DDF5E3)!important}#fld .ft.today{background:linear-gradient(180deg,#F0F7FF,#DCEBFC)!important}'
    + '#fld .fsf-c.done{background:linear-gradient(180deg,#F3FBF5,#DFF3E5)!important;border-color:#8CD3A0!important}#fld .fsf-c.done .t b{color:#2B8A3E!important}'
    + '#fld .fsf-c:not(.now):not(.done){opacity:.8}'
    + '#fld .fsnav button{box-shadow:0 4px 0 rgba(0,0,0,.12)}#fld .fsnav button.nx{box-shadow:0 4px 0 #4E2E14}'
    /* 지금 누를 곳: 꽉 채움 + 흰 글씨 + 빛 */
    + '#fld .fsf-c.now,#fld .fnow{--k:var(--c,#7A4A23);background:linear-gradient(180deg,color-mix(in srgb,var(--k) 82%,#fff),var(--k))!important;border-color:color-mix(in srgb,var(--k) 75%,#000)!important;color:#fff!important;opacity:1!important;'
    + 'box-shadow:inset 0 2px 0 rgba(255,255,255,.35),0 6px 0 color-mix(in srgb,var(--k) 60%,#000),0 14px 26px color-mix(in srgb,var(--k) 45%,transparent)!important;transform:translateY(-2px) scale(1.015);z-index:1}'
    + '#fld .fsf-c.now *,#fld .fnow *{color:#fff!important}#fld .fsf-c.now .n{background:#fff!important;color:var(--k)!important}#fld .fsf-c.now .n *{color:var(--k)!important}'
    + '#fld .fsf-c.now .tag{background:#fff!important;color:var(--k)!important}#fld .fsf-c.now .go{font-size:40px}'
    + '#fld .fsf-c.now::after,#fld .fnow::after{content:"";position:absolute;inset:-4px;border-radius:inherit;border:3px solid var(--k);animation:fpulse 1.8s ease-out infinite;pointer-events:none}'
    + '@keyframes fpulse{0%{opacity:.9;transform:scale(1)}80%,100%{opacity:0;transform:scale(1.06)}}'
    + '#fld .fpress{display:inline-block;margin-top:6px;padding:4px 14px;border-radius:99px;background:rgba(255,255,255,.95);color:var(--k)!important;font-size:16px;font-weight:900;box-shadow:0 2px 0 rgba(0,0,0,.15);animation:fbob 1.2s ease-in-out infinite;width:max-content}'
    + '#fld .fsf-c.now .fpress,#fld .fnow .fpress,#fld .fsf-c.now .fpress *,#fld .fnow .fpress *{color:var(--k)!important}#fld .fpress *{color:var(--k)!important}@keyframes fbob{0%,100%{transform:translateY(0)}50%{transform:translateY(-3px)}}'
    + '#fld .fnow.ft .pimg{outline:3px solid rgba(255,255,255,.8)}'
    + '@media (prefers-reduced-motion:reduce){#fld .fsf-c.now::after,#fld .fnow::after,#fld .fpress{animation:none}}';
  document.head.appendChild(st);
  const press = (el, t) => { if (!el || el.querySelector('.fpress')) return; const host = el.querySelector('.t') || el; host.insertAdjacentHTML('beforeend', '<span class="fpress">👆 ' + (t || '여기를 누르세요') + '</span>'); };
  const mark = (el, t, noLabel, col) => { if (!el) return; if (col) el.style.setProperty('--c', col); el.classList.add('fnow'); if (!noLabel) press(el, t); };
  const vis = el => el && !el.classList.contains('fsx') && el.offsetParent !== null;
  const _r = fieldRender;
  fieldRender = function () { _r.apply(this, arguments);
    try { const body = document.querySelector('#fld .fld-body'); if (!body) return; const s = FLD.step;
      if (s === 'home') { press(body.querySelector('.fsf-c.now'), body.querySelector('.fsf-c.now[data-f="ws"]') ? '여기부터 시작하세요' : '여기를 누르세요'); return; }
      if (s === 'mode' || (s === 'type' && body.querySelector('.fld-grid .ft.big'))) { const t = [...body.querySelectorAll('.fld-grid .ft.big')].find(b => vis(b) && !b.classList.contains('on') && !b.classList.contains('dim')); mark(t); return; }
      if (s === 'type') { const t = [...body.querySelectorAll('[data-f="prod"]')].find(b => vis(b) && !b.classList.contains('on')); mark(t, '이 품목 기록하기'); return; }
      if (s === 'qty') { const send = body.querySelector('[data-f="qtysend"]'); if (send) { mark(send, '', true, '#5F3DC4'); return; } const top = body.querySelector('.fld-gh.top'); const g = top && top.nextElementSibling; const t = g && [...g.querySelectorAll('.ft')].find(b => !b.classList.contains('on')); mark(t, '수량 넣기'); return; }
      if (s === 'qtyin') { const any = Object.values(FLD.qx || {}).some(v => Number(v) > 0); if (any) mark(body.querySelector('[data-fqput]'), '', true, '#5F3DC4'); return; }
      if (s === 'form') { const full = (FLD.fields || []).every(x => FLD.vals[x.f] !== '' && FLD.vals[x.f] != null); if (full) body.querySelectorAll('[data-f="save"]').forEach(b => mark(b, '', true, '#2F9E44')); return; }
      if (s === 'act') { mark(body.querySelector('[data-f="actsave"]'), '', true, '#C92A2A'); }
    } catch (e) {} };
})();

/* ══ 지금 누를 곳 색은 하나 (2026-10-22 Aside, 사용자 「색이 달라지면 머뭇거림 → 모두 동일하게」) ══
   - 첫 화면 단계 카드·안쪽 화면·저장·담기·이카운트로 보내기·개선조치 저장 모두 같은 「누르세요 색」(갈색 #7A4A23, 앱 아이콘·「다음 ›」 버튼과 같은 색).
   - 단계 고유 색(오븐 주황·급냉 파랑 등)은 차례가 아닌 카드의 연한 채우기에만 남김. 생산량 칸 고른 테두리도 같은 색. */
(function () {
  if (!window.FIELD_APP) return;
  const st = document.createElement('style');
  st.textContent = '#fld .fsf-c.now,#fld .fnow{--k:#7A4A23!important}'
    + '#fld .fqu button.on{border-color:#7A4A23!important;background:#FBF3EA!important;box-shadow:0 0 0 3px #E9D3BC!important}#fld .fqu button.on .k{color:#7A4A23!important}';
  document.head.appendChild(st);
})();

/* ══ 한계기준 이탈 경고창 + 저장 전 한 번 더 확인 (2026-10-22 Aside, 사용자 「수동 입력 값이 한계기준을 벗어나면 경고창, 저장할 때 한 번 더 물어봐」) ══
   - 손으로 고친 칸(숫자판·O/X)을 벗어날 때 그 값이 기준 밖이면 큰 경고창: 「값 다시 고치기」(누를 곳 색) / 「이 값이 맞습니다」. 같은 값으로는 한 번만 띄움.
   - 저장을 누를 때 기준 밖 칸이 하나라도 있으면(미리 채운 값 포함) 한 번 더 확인: 「값 다시 확인」 / 「그대로 저장 → 개선조치 적기」. 그대로 저장하면 원래 흐름대로 개선조치 화면으로 감.
   - 판정은 원래 함수 fldFieldBad(그날 기준표 CCP_LIM_HIST) 그대로. */
(function () {
  if (!window.FIELD_APP) return;
  const st = document.createElement('style');
  st.textContent = '.fwarn-bg{position:fixed;inset:0;z-index:100;background:rgba(20,10,5,.55);display:flex;align-items:center;justify-content:center;padding:16px}'
    + '.fwarn{width:min(560px,100%);background:#fff;border-radius:20px;overflow:hidden;box-shadow:0 20px 50px rgba(0,0,0,.35);animation:fwin .18s ease-out}@keyframes fwin{from{transform:scale(.92);opacity:0}to{transform:none;opacity:1}}'
    + '.fwarn-hd{background:#C92A2A;color:#fff;padding:16px 20px;font-size:24px;font-weight:900;line-height:1.3}.fwarn-hd small{display:block;font-size:16px;font-weight:600;opacity:.95;margin-top:4px}'
    + '.fwarn-bd{padding:16px 20px;font-size:18px;color:#2b1d14;line-height:1.55;word-break:keep-all}.fwarn-row{display:flex;align-items:baseline;gap:10px;flex-wrap:wrap;padding:10px 12px;margin:0 0 8px;border-radius:12px;background:#FFF5F5;border:2px solid #FFC9C9}'
    + '.fwarn-row b{font-size:17px;color:#5c3b2a}.fwarn-row .v{font-size:30px;font-weight:900;color:#C92A2A;white-space:nowrap}.fwarn-row .lim{font-size:16px;color:#5c3b2a;white-space:nowrap}'
    + '.fwarn-bt{display:flex;flex-direction:column;gap:10px;padding:0 20px 20px}.fwarn-bt button{min-height:62px;border-radius:14px;font-size:20px;font-weight:900;cursor:pointer}'
    + '.fwarn-bt .go{background:linear-gradient(180deg,#9A6236,#7A4A23);border:2px solid #5a3519;color:#fff;box-shadow:0 5px 0 #4E2E14}.fwarn-bt .go:active{transform:translateY(3px);box-shadow:0 2px 0 #4E2E14}'
    + '.fwarn-bt .alt{background:#fff;border:2px solid #E03131;color:#C92A2A}';
  document.head.appendChild(st);
  const valTxt = x => { const v = FLD.vals[x.f]; if (x.k === 'ox') return v === 'O' ? (x.yes + ' (O)') : v === 'X' ? (x.no + ' (X)') : v; return (x.neg && v !== '' ? '−' : '') + v + (x.u || ''); };
  const limTxt = (x, b) => x.k === 'ox' ? '정상: ' + (x.good === 'O' ? x.yes : x.no) : x.lim ? '기준 ' + x.lim : (b || []).join(', ');
  const badOf = x => { try { const b = fldFieldBad(x); return b && b.length ? b : null; } catch (e) { return null; } };
  const close = () => { const m = document.querySelector('.fwarn-bg'); if (m) m.remove(); };
  const show = (title, sub, xs, goTxt, altTxt, onGo, onAlt) => { close();
    const rows = xs.map(({ x, b }) => '<div class="fwarn-row"><b>' + esc(x.lb) + '</b><span class="v">' + esc(valTxt(x)) + '</span><span class="lim">' + esc(limTxt(x, b)) + '</span></div>').join('');
    const bg = document.createElement('div'); bg.className = 'fwarn-bg';
    bg.innerHTML = '<div class="fwarn" role="alertdialog"><div class="fwarn-hd">⚠ ' + esc(title) + '<small>' + esc(sub) + '</small></div><div class="fwarn-bd">' + rows + '</div>'
      + '<div class="fwarn-bt"><button type="button" class="go">' + esc(goTxt) + '</button><button type="button" class="alt">' + esc(altTxt) + '</button></div></div>';
    (document.getElementById('fld') || document.body).appendChild(bg);
    bg.querySelector('.go').onclick = e => { e.stopPropagation(); close(); onGo && onGo(); };
    bg.querySelector('.alt').onclick = e => { e.stopPropagation(); close(); onAlt && onAlt(); };
    bg.addEventListener('click', e => e.stopPropagation()); };
  window.fldWarnClose = close;
  /* 1) 손으로 고친 칸을 벗어날 때 */
  let lastFields = null, lastFi = -1, lastOx = {}, warned = {};
  const _r = fieldRender;
  fieldRender = function () { _r.apply(this, arguments);
    try { if (FLD.step !== 'form' || !FLD.fields) { lastFields = null; return; }
      if (lastFields !== FLD.fields) { lastFields = FLD.fields; lastFi = FLD.fi; warned = {}; lastOx = {}; FLD.fields.forEach(x => { if (x.k === 'ox') lastOx[x.f] = FLD.vals[x.f]; }); return; }
      let hit = null;
      FLD.fields.forEach((x, i) => { if (hit || x.k !== 'ox') return; const v = FLD.vals[x.f]; if (v !== lastOx[x.f]) { lastOx[x.f] = v; const b = badOf(x); if (b) hit = { x, b, i }; } });
      if (!hit && lastFi !== FLD.fi && lastFi >= 0) { const x = FLD.fields[lastFi]; if (x && x.k !== 'ox' && FLD.typed && FLD.typed[x.f] && FLD.vals[x.f] !== '') { const b = badOf(x); if (b) hit = { x, b, i: lastFi }; } }
      lastFi = FLD.fi;
      if (hit) { const key = hit.x.f + '=' + FLD.vals[hit.x.f]; if (warned[key]) return; warned[key] = 1;
        show('한계기준을 벗어난 값입니다', '판넬·온도계를 다시 보고, 맞으면 그대로 두세요', [hit], '✎ 값 다시 고치기', '이 값이 맞습니다',
          () => { if (hit.x.k !== 'ox') { FLD.fi = hit.i; if (FLD.typed) delete FLD.typed[hit.x.f]; } fieldRender(); }, null); }
    } catch (e) {} };
  /* 2) 저장할 때 한 번 더 */
  const _save = fldSave;
  fldSave = function () { try { if (!FLD.okBad && FLD.step === 'form' && FLD.fields) {
        const xs = FLD.fields.map((x, i) => ({ x, i, b: FLD.vals[x.f] !== '' ? badOf(x) : null })).filter(o => o.b);
        if (xs.length) { const args = arguments, self = this;
          show('기준을 벗어난 값이 있습니다', '그대로 저장하면 다음 화면에서 개선조치를 적어야 합니다', xs, '✎ 값 다시 확인', '그대로 저장 → 개선조치 적기',
            () => { FLD.fi = xs[0].i; if (FLD.typed) delete FLD.typed[xs[0].x.f]; fieldRender(); },
            () => { FLD.okBad = true; try { _save.apply(self, args); } finally { FLD.okBad = false; } });
          return; } } } catch (e) {}
    return _save.apply(this, arguments); };
})();

/* ══ 한 화면 자동 맞춤 (2026-10-22 Aside, 사용자 「태블릿에서 한 화면에 꽉 차게, 스크롤 없이, 휴대폰도 자동 맞춤」) ══
   - 화면을 그릴 때마다 내용 높이를 재서 화면(위 제목줄·아래 저장줄 뺀 높이)에 꽉 차게 비율대로 줄이거나 키움(zoom, 70%~140%). 첫 화면은 그래도 남는 높이만큼 단계 카드를 늘려 꽉 채움.
   - 너무 작아지지 않게 최소 70%. 품목 목록처럼 원래 아주 긴 화면(화면 2배 넘음)은 줄이지 않고 그 부분만 스크롤.
   - 첫 화면 아래 「화면 가장자리 여백」·앱 안내는 「⚙ 설정·새로고침」 한 줄로 접어 자리 확보. 화면을 돌리거나 크기가 바뀌면 다시 맞춤. */
(function () {
  if (!window.FIELD_APP) return;
  const MIN = 0.7, MAX = 1.4;
  const st = document.createElement('style');
  st.textContent = '#fld .fld-body{padding-top:10px!important;padding-bottom:12px!important}'
    + '#fld .fset-hide .fld-auto,#fld .fset-hide .fapp-foot{display:none!important}'
    + '#fld .fset-btn{display:block;width:100%;min-height:48px;margin:10px 0 0;border-radius:12px;border:1.5px dashed #C9B79F;background:transparent;color:#6b5a48;font-size:16px;font-weight:700;cursor:pointer}'
    + '#fld .fsf{margin-bottom:10px}#fld .fld-card{margin-bottom:10px}#fld .fsf-c .t b,#fld .ft b{word-break:keep-all}';
  document.head.appendChild(st);
  let setOpen = false;
  const listy = () => FLD.step === 'ws' || FLD.step === 'qty' || FLD.step === 'who';
  window.fldFit = function () { try { const box = document.getElementById('fld'), body = box && box.querySelector('.fld-body'); if (!body || !FLD.open) return;
      const top = box.querySelector('.fld-top'), sv = [...box.querySelectorAll('.fld-save')].find(x => x.offsetParent !== null && getComputedStyle(x).position === 'fixed');
      const saveH = sv ? sv.offsetHeight : 0; body.style.paddingBottom = saveH ? (saveH + 12) + 'px' : '';
      body.querySelectorAll('.fsf-c').forEach(c => { c.style.minHeight = ''; }); body.style.zoom = ''; const avail = box.clientHeight - (top ? top.offsetHeight : 0); const need = body.scrollHeight;
      if (listy()) { const s0 = avail / need; body.style.zoom = s0 < 1 && s0 >= 0.9 ? String(Math.floor(s0 * 995) / 1000) : ''; return; }   /* 목록 화면은 글씨를 줄이거나 키우지 않음 */
      let s = need > 0 ? avail / need : 1; if (s < MIN) s = need > avail * 2 ? 1 : MIN; if (s > MAX) s = MAX;
      for (let k = 0; k < 4; k++) { body.style.zoom = String(Math.floor(s * 995) / 1000); const over = box.scrollHeight - box.clientHeight;
        if (over <= 1 || s <= MIN) break; const h2 = body.getBoundingClientRect().height; s = Math.max(MIN, s * (h2 - over) / h2); }
      if (Math.abs(s - 1) < 0.02) body.style.zoom = '';
      /* 첫 화면: 그래도 남는 높이는 단계 카드를 늘려서 채움 (가로 = 카드 높이, 세로 = 카드마다 나눠서) */
      const fsf = body.querySelector('.fsf'), cs = fsf ? [...fsf.querySelectorAll('.fsf-c')] : [];
      if (FLD.step === 'home' && cs.length) { const z = Number(body.style.zoom) || 1, left = (avail - body.getBoundingClientRect().height) / z - 6;
        if (left > 16) { const row = getComputedStyle(fsf).flexDirection === 'row'; const hs = cs.map(c => c.getBoundingClientRect().height / z); cs.forEach((c, i) => { c.style.minHeight = Math.floor(hs[i] + Math.min(160, row ? left : left / cs.length)) + 'px';   /* 한 카드가 너무 커지지 않게 최대 160px만 늘림 */ });
          for (let k = 0; k < 3; k++) { const over = box.scrollHeight - box.clientHeight; if (over <= 0) break; cs.forEach(c => { c.style.minHeight = Math.max(60, parseFloat(c.style.minHeight) - (row ? over : over / cs.length) / z - 2) + 'px'; }); } } } } catch (e) {} };
  const _r = fieldRender;
  fieldRender = function () { _r.apply(this, arguments);
    try { const body = document.querySelector('#fld .fld-body'); if (body && FLD.step === 'home') { const foot = body.querySelector('.fapp-foot');
        if (foot && !body.querySelector('.fset-btn')) { body.classList.toggle('fset-hide', !setOpen); const b = document.createElement('button'); b.type = 'button'; b.className = 'fset-btn';
          b.textContent = setOpen ? '▲ 설정 접기' : '⚙ 설정·새로고침·로그아웃'; b.onclick = e => { e.stopPropagation(); setOpen = !setOpen; fieldRender(); }; const first = body.querySelector('.fld-auto') || foot; first.parentNode.insertBefore(b, first); } } } catch (e) {}
    fldFit(); requestAnimationFrame(fldFit); };
  let tm = 0; window.addEventListener('resize', () => { const a = document.activeElement; if (a && a.matches && a.matches('#fld [data-f="q"]')) return; clearTimeout(tm); tm = setTimeout(fldFit, 150); });
  window.addEventListener('orientationchange', () => setTimeout(fldFit, 300));
})();

/* ══ 누를 곳만 갈색, 나머지 도형은 모두 연회색 + 읽기 쉬운 진한 글꼴 + 보내기 창은 미리보기만 (2026-10-22 Aside, 사용자 요청) ══
   - 색은 딱 두 가지: 지금 누를 곳 = 갈색, 나머지 카드·버튼·칸 = 연회색(#F1F3F5). 단계별 색·완료 초록·고른 칸 보라 등은 모두 회색 계열로. 기준 이탈(⚠) 빨간 글씨만 남김.
   - 글꼴: Pretendard(인터넷으로 받음, 못 받으면 기기 기본 글꼴), 본문 굵게(600)·제목 더 굵게(800)·글자색 진하게.
   - 「이카운트 생산입고로 보낼까요?」 창: 이카운트 화면 미리보기 + 경고(있을 때만) + 취소/보내기만 남기고 아래 표·생지 소모·안내 글은 숨김. */
(function () {
  if (!window.FIELD_APP) return;
  const lk = document.createElement('link'); lk.rel = 'stylesheet'; lk.href = 'https://cdn.jsdelivr.net/gh/orioncactus/pretendard@v1.3.9/dist/web/variable/pretendardvariable-dynamic-subset.min.css'; document.head.appendChild(lk);
  const G = '#F1F3F5', GB = '#CED4DA', TX = '#1F2328', T2 = '#343A40';
  const st = document.createElement('style');
  st.textContent = ''
    + '#fld,#fld button,#fld input,.fwarn,.ecv,#modalBody{font-family:"Pretendard Variable",Pretendard,"Noto Sans KR","Malgun Gothic",-apple-system,sans-serif!important}'
    + '#fld .fld-body{font-weight:600;color:' + TX + '}#fld .fld-body b,#fld .fld-h,#fld .fld-h2,#fld .fld-gh{font-weight:800!important;color:' + TX + '}#fld .fld-p,#fld .fld-body small{color:' + T2 + '}'
    /* 단계 카드 (차례 아닌 것 · 완료 포함) */
    + '#fld .fsf-c:not(.now){background:' + G + '!important;border-color:' + GB + '!important;opacity:1!important}'
    + '#fld .fsf-c:not(.now) .t b{color:' + TX + '!important}#fld .fsf-c:not(.now) .t small{color:' + T2 + '!important;font-weight:600}#fld .fsf-c:not(.now) .t small.bad{color:#C92A2A!important}'
    + '#fld .fsf-c:not(.now) .n{background:#868E96!important;color:#fff!important}#fld .fsf-c:not(.now) .go{color:#868E96!important}#fld .fsf-c:not(.now) .tag{background:#495057!important;color:#fff!important}'
    + '#fld .fsf-ar{color:#ADB5BD!important}'
    /* 안쪽 카드·목록·칸·버튼 */
    + '#fld .ft:not(.fnow),#fld .fsg-r,#fld .fqu button:not(.fnow),#fld .fqchip button,#fld .fqv button,#fld .fsmore,#fld .fsnav button:not(.fnow),#fld .fld-body .fb:not(.fnow),#fld .fsg-hd button,#fld .fsg-gp button,#fld .fsf-pk button{background:' + G + '!important;border-color:' + GB + '!important;color:' + TX + '!important}'
    + '#fld .ft:not(.fnow) b,#fld .ft:not(.fnow) small,#fld .fsg-r b{color:' + TX + '!important}#fld .ft:not(.fnow) small{color:' + T2 + '!important}#fld .ft:not(.fnow) small.bad{color:#C92A2A!important}'
    + '#fld .fsnav button.nx:not(.fnow){box-shadow:0 4px 0 rgba(0,0,0,.12)!important}#fld .fsg-r .go{color:#495057!important}#fld .fsg-r small.on{color:' + T2 + '!important}'
    + '#fld .fsg-gp button.on,#fld .fsf-pk button.on{background:#495057!important;border-color:#495057!important;color:#fff!important}'
    + '#fld .fqu button.on{background:#fff!important;border-color:#495057!important;box-shadow:0 0 0 3px ' + GB + '!important}#fld .fqu button .k,#fld .fqu button.on .k{color:' + TX + '!important}#fld .fqu button .s.sent{color:' + T2 + '!important}'
    + '#fld .fld-f{background:#F8F9FA!important;border-color:' + GB + '!important}#fld .fld-f.on{background:#fff!important;border-color:#495057!important;box-shadow:0 0 0 3px ' + GB + '}#fld .fld-f.bad{border-color:#E03131!important;background:#FFF5F5!important}'
    + '#fld .fld-f label{color:' + T2 + '!important;font-weight:700}#fld .fav-tag{background:#E9ECEF!important;color:#495057!important}#fld .fav-bar{background:#F8F9FA!important;border-color:' + GB + '!important;color:' + TX + '!important}#fld .fav-bar b{color:' + TX + '!important}'
    + '#fld .fld-card.ok{background:#F8F9FA!important;border-color:' + GB + '!important}#fld .fld-card.ok b{color:' + TX + '!important}'
    + '#fld .keys button{background:' + G + '!important;border-color:' + GB + '!important;color:' + TX + '!important}';
  document.head.appendChild(st);
  try { document.fonts && document.fonts.ready.then(() => { try { fldFit(); } catch (e) {} }); lk.onload = () => setTimeout(() => { try { fldFit(); } catch (e) {} }, 200); } catch (e) {}
  /* 보내기 창: 미리보기만 */
  const _conf = prodConfirm;
  prodConfirm = function () { const r = _conf.apply(this, arguments);
    try { const mb = document.getElementById('modalBody'); if (mb && mb.querySelector('.ecv')) { const ecv = mb.querySelector('.ecv');
        [...mb.children].forEach(el => { if (el === ecv || el.tagName === 'H2') return; const t = el.textContent || '';
          const keep = el.querySelector && (el.querySelector('#pSendOk') || /보낼 수 없습니다|2배가 넘습니다|오늘\(.*\)이 아닙니다/.test(t));
          if (!keep) el.style.display = 'none'; }); } } catch (e) {}
    return r; };
})();

/* ══ 오븐: 시작·종료를 저장하면 그 사이 2시간 측정 줄을 자동으로 만들어 줌 (2026-10-22 Aside, 사용자 「K-HACCP처럼 시작·종료 사이 2시간 단위 자동 생성」) ══
   - 「종료 측정」을 저장하면(시작 측정이 있을 때) 시작 + 2시간, + 4시간 … (종료 시각 전까지 — 2026-11-13 수정: 예전 「종료 10분 전까지」 규칙 때문에 11/6 몽블랑 시작 08:10·종료 10:18에서 10:10 줄이 빠졌음. 2시간 지점이 종료보다 앞이면 1분 차이라도 만든다) 칸 중 「중간」 기록이 없는 시각만 골라 확인 창을 띄움.
     예) 시작 07:58 · 종료 13:09 → 09:58, 11:58 두 줄.
   - 값: 가열온도·가열시간 = 시작 측정 값(오븐 설정), 품온 = 시작·종료 품온 평균. 「✓ N줄 만들기」를 눌러야 들어감(자동 저장 없음), 만든 줄은 r.us src:'auto2h' 표시 → PC에서 구분.
   - 이미 손으로 넣은 2시간 측정(±30분 안)이 있으면 그 칸은 건너뜀. 만든 뒤 「오늘 기록」에서 줄을 눌러 고칠 수 있음. */
(function () {
  if (!window.FIELD_APP) return;
  const st = document.createElement('style');
  st.textContent = '.f2h .fwarn-hd{background:#495057}.f2h .fwarn-row{background:#F8F9FA;border-color:#DEE2E6}.f2h .fwarn-row .v{color:#1F2328;font-size:26px}.f2h .note{font-size:16px;color:#495057;margin-top:6px}';
  document.head.appendChild(st);
  const mm = t => { const m = /^(\d{1,2}):(\d{2})$/.exec(String(t || '')); return m ? (+m[1]) * 60 + (+m[2]) : null; };
  const hm = n => String(Math.floor(n / 60) % 24).padStart(2, '0') + ':' + String(n % 60).padStart(2, '0');
  const plan = code => { const g = fldLog('oven'); if (!g) return null; const rs = (g.rows || []).filter(r => r.code === code);
    const s = rs.find(r => r.tag === '시작' && mm(r.time) != null), e = rs.find(r => r.tag === '종료' && mm(r.time) != null); if (!s || !e) return null;
    const S = mm(s.time), E = mm(e.time); if (!(E > S)) return null; const mids = rs.filter(r => r.tag !== '시작' && r.tag !== '종료' && mm(r.time) != null).map(r => mm(r.time));
    const core = (() => { const a = Number(s.core), b = Number(e.core); return isFinite(a) && isFinite(b) && s.core !== '' && e.core !== '' ? Math.round((a + b) / 2) : ((s.core && s.core !== '-' ? s.core : '') || e.core || ''); })();
    const slots = []; for (let t = S + 120; t < E; t += 120) { if (!mids.some(m => Math.abs(m - t) <= 30)) slots.push(hm(t)); }
    return slots.length ? { g, s, e, slots, temp: s.temp, min: (s.min && s.min !== '-' ? s.min : e.min), core: String(core), name: s.name } : null; };
  const make = (code, P) => { const D = fldD(), wk = fldWk(); P.slots.forEach(t => { const nr = fldNewRow(P.g, 'oven', code, '중간'); const i = fldIdx(P.g, 'rows', nr.id);
      [['time', t], ['temp', P.temp], ['min', P.min], ['core', P.core]].forEach(([f, v]) => { if (v !== '' && v != null) ccpSet(D + '|oven|rows|' + i + '|' + f, String(v)); });
      nr.sg = wk; nr.mt = new Date().toISOString(); nr.us = { f: { temp: String(P.temp), min: String(P.min), core: String(P.core) }, at: nr.mt, by: wk, src: 'auto2h' }; });
    ccpTouch(P.g); save(); toast('⏱ 2시간 측정 ' + P.slots.length + '줄을 만들었습니다 — 「오늘 기록」에서 눌러 고칠 수 있습니다', 3500); };
  const ask = code => { const P = plan(code); if (!P) return; const old = document.querySelector('.fwarn-bg'); if (old) old.remove();
    const bg = document.createElement('div'); bg.className = 'fwarn-bg f2h';
    bg.innerHTML = '<div class="fwarn" role="dialog"><div class="fwarn-hd">⏱ 2시간 측정 줄 만들기<small>' + esc(fldShort(P.name)) + ' · 시작 ' + esc(P.s.time) + ' ~ 종료 ' + esc(P.e.time) + '</small></div><div class="fwarn-bd">'
      + P.slots.map(t => '<div class="fwarn-row"><span class="v">' + esc(t) + '</span><b>' + esc(P.temp) + '℃ · ' + esc(P.min) + '분 · 품온 ' + esc(P.core) + '℃</b></div>').join('')
      + '<div class="note">2시간마다 확인한 값이 이와 같을 때 만드세요. 다른 값은 만든 뒤 「오늘 기록」에서 그 줄을 눌러 고치면 됩니다.</div></div>'
      + '<div class="fwarn-bt"><button type="button" class="go">✓ ' + P.slots.length + '줄 만들기</button><button type="button" class="alt" style="border-color:#ADB5BD;color:#495057">만들지 않기</button></div></div>';
    (document.getElementById('fld') || document.body).appendChild(bg); bg.addEventListener('click', e => e.stopPropagation());
    bg.querySelector('.go').onclick = e => { e.stopPropagation(); bg.remove(); try { make(code, P); } catch (er) { toast('만들기 오류: ' + er.message); } fieldRender(); };
    bg.querySelector('.alt').onclick = e => { e.stopPropagation(); bg.remove(); }; };
  window.fld2hAsk = ask; window.fld2hPlan = plan;
  let pend = '';
  const _save = fldSave;
  fldSave = function () { const type = FLD.type, mode = FLD.mode, code = FLD.code, prev = FLD.step; const r = _save.apply(this, arguments);
    try { if (type === 'oven' && (mode === '종료' || mode === '시작') && FLD.step !== 'form' && plan(code)) { if (window.__f2hDirect) { window.__f2hDirect = false; if (FLD.step !== 'act') { make(code, plan(code)); setTimeout(() => { try { fieldRender(); } catch (e) {} }, 50); } else pend = code; } else { pend = code; if (FLD.step !== 'act') { pend = ''; setTimeout(() => ask(code), 200); } } } } catch (e) {}
    window.__f2hDirect = false;
    return r; };
  const _r = fieldRender;
  fieldRender = function () { _r.apply(this, arguments); try { if (pend && FLD.step !== 'act' && FLD.step !== 'form') { const c = pend; pend = ''; setTimeout(() => ask(c), 200); } } catch (e) {}
    try { if (FLD.step === 'mode' && FLD.type === 'oven') { const g = fldLog('oven'), e = g && (g.rows || []).find(r => r.code === FLD.code && r.tag === '종료' && r.time);   /* 종료까지 끝난 품목은 더 누를 곳 없음 */
        if (e) document.querySelectorAll('#fld .fld-body .fnow').forEach(b => { b.classList.remove('fnow'); const p = b.querySelector('.fpress'); if (p) p.remove(); }); } } catch (e) {} };
})();

/* ══ 오븐 화면 간단하게: 시작 측정 · 2시간 측정 · 종료 측정을 맨 위 한 줄 (2026-10-22 Aside, 사용자 「생산실은 시작·종료만 누르면 되게, 직관적으로」) ══
   - 오븐 품목 화면 = 🟢 시작 측정 → ⏱ 2시간 측정(자동) → 🏁 종료 측정 세 칸 한 줄. 누를 곳(시작 → 종료)만 갈색.
   - 시작·종료 칸을 누르면 작은 확인 창: 지금 시각 + 평소 값(가열온도·가열시간·품온) → 「✓ 저장」 한 번. 값·시각이 다르면 「고치기」로 원래 입력 화면.
   - 종료 저장 때 사이 2시간 측정 줄을 함께 만듦(확인 창에 미리 보여 주고, 끄고 싶으면 체크 해제). 저장은 원래 fldSave 흐름 그대로(기준 이탈 경고·개선조치 포함). */
(function () {
  if (!window.FIELD_APP) return;
  const st = document.createElement('style');
  st.textContent = '#fld .fov3{display:grid;grid-template-columns:1fr auto 1fr auto 1fr;align-items:stretch;gap:8px;margin:4px 0 14px}'
    + '#fld .fov3 .ar{align-self:center;font-size:30px;font-weight:900;color:#ADB5BD}'
    + '#fld .fov3 .ft.big{min-height:170px;align-items:center;text-align:center;justify-content:center;gap:6px}#fld .fov3 .ft.big i{font-size:34px}'
    + '#fld .fov3 .ft.big b{font-size:24px}#fld .fov3 .tm{font-size:34px;font-weight:900;line-height:1.1;letter-spacing:.5px}#fld .fov3 .tm.ph{font-size:18px;font-weight:800;opacity:.8}'
    + '#fld .fov3 .vv{font-size:15px;font-weight:700;word-break:keep-all;line-height:1.35}#fld .fov3 .mid .tm{font-size:22px}'
    + '@media (max-width:620px){#fld .fov3{grid-template-columns:1fr 1fr 1fr;gap:6px}#fld .fov3 .ar{display:none}#fld .fov3 .ft.big{min-height:150px;padding:10px 6px}#fld .fov3 .ft.big b{font-size:18px}#fld .fov3 .tm{font-size:26px}#fld .fov3 .vv{font-size:13px}}'
    + '.fq2 .fwarn-hd{background:#495057}.fq2 .tmbox{display:flex;align-items:center;justify-content:center;gap:12px;margin:0 0 12px}.fq2 .tmbig{font-size:52px;font-weight:900;color:#1F2328;letter-spacing:1px}.fq2 .tmlab{font-size:16px;color:#495057;font-weight:700}'
    + '.fq2 .vals{display:grid;grid-template-columns:repeat(3,1fr);gap:8px}.fq2 .vals div{background:#F1F3F5;border:2px solid #CED4DA;border-radius:12px;padding:8px;text-align:center}.fq2 .vals small{display:block;font-size:14px;color:#495057;font-weight:700}.fq2 .vals b{font-size:28px;color:#1F2328}'
    + '.fq2 .mid2{margin-top:12px;display:flex;gap:10px;align-items:center;padding:10px 12px;border-radius:12px;background:#F8F9FA;border:2px solid #DEE2E6;font-size:17px;font-weight:700;color:#1F2328}.fq2 .mid2 input{width:28px;height:28px}'
    + '.fq2 .src{font-size:14px;color:#495057;margin-top:8px}.fq2 .fwarn-bt .row2{display:flex;gap:10px}.fq2 .fwarn-bt .row2 button{flex:1}';
  document.head.appendChild(st);
  const rowsOf = code => { const g = fldLog('oven'); return g ? (g.rows || []).filter(r => r.code === code) : []; };
  const valsFor = (code, name, row) => { const out = {}; ['temp', 'min', 'core'].forEach(f => { let v = row && row[f] !== '' && row[f] != null ? String(row[f]) : ''; if (!v) { try { const a = fldAvg7('oven', f, name); if (a) v = String(a.v); } catch (e) {} } out[f] = v; }); return out; };
  const _mode = fldModeHtml;
  fldModeHtml = function () { if (FLD.type !== 'oven') return _mode();
    try { const g = fldLog('oven'); if (!g) return _mode(); const rs = rowsOf(FLD.code), s = rs.find(r => r.tag === '시작'), e = rs.find(r => r.tag === '종료'), mids = rs.filter(r => r.tag !== '시작' && r.tag !== '종료' && r.time);
      const card = (r, tag, ico) => { const done = !!(r && r.time); return '<button type="button" class="ft big' + (done ? ' on' : '') + '" data-fq2="' + tag + '"><i>' + ico + '</i><b>' + tag + ' 측정</b>'
        + (done ? '<span class="tm">' + esc(r.time) + '</span><span class="vv">' + esc((r.temp || '—') + '℃ · ' + (r.min || '—') + '분') + '<br>' + esc('품온 ' + (r.core || '—') + '℃') + '</span>' : '<span class="tm ph">눌러서 저장</span><span class="vv">지금 시각으로</span>') + '</button>'; };
      let plan = null; try { plan = s && s.time && !(e && e.time) ? null : fld2hPlan(FLD.code); } catch (er) {}
      const midTxt = mids.length ? mids.map(r => r.time).join(' · ') : (s && s.time && !(e && e.time) ? '종료를 저장하면 자동' : '—');
      const mid = '<button type="button" class="ft big mid" data-f="mode" data-m="중간"><i>⏱</i><b>2시간 측정</b><span class="tm">' + (mids.length ? mids.length + '줄' : '자동') + '</span><span class="vv">' + esc(midTxt) + '</span></button>';
      return '<h1 class="fld-h">' + fldPic(FLD.name, 1) + '🔥 ' + esc(fldShort(FLD.name)) + '</h1><div class="fld-grid fov3">' + card(s, '시작', '🟢') + '<span class="ar">→</span>' + mid + '<span class="ar">→</span>' + card(e, '종료', '🏁') + '</div>' + fldRecHtml(g, FLD.code);
    } catch (er) { return _mode(); } };
  /* 누를 곳: 시작 안 했으면 시작, 시작했으면 종료, 다 했으면 없음 (2시간 칸은 강조 안 함) */
  const _r = fieldRender;
  fieldRender = function () { _r.apply(this, arguments);
    try { if (FLD.step !== 'mode' || FLD.type !== 'oven') return; const body = document.querySelector('#fld .fld-body'); if (!body || !body.querySelector('.fov3')) return;
      body.querySelectorAll('.fnow').forEach(b => { b.classList.remove('fnow'); const p = b.querySelector('.fpress'); if (p) p.remove(); });
      const s = body.querySelector('[data-fq2="시작"]'), e = body.querySelector('[data-fq2="종료"]'); const t = !s.classList.contains('on') ? s : !e.classList.contains('on') ? e : null;
      if (t) { t.classList.add('fnow'); t.insertAdjacentHTML('beforeend', '<span class="fpress">👆 여기를 누르세요</span>'); } try { fldFit(); } catch (er) {} } catch (e) {} };
  /* 시작·종료 빠른 저장 창 */
  const sheet = tag => { const code = FLD.code, name = FLD.name, rs = rowsOf(code), row = rs.find(r => r.tag === tag); const V = valsFor(code, name, row); const now = fldHM();
    let mids = []; if (tag === '종료') { const s = rs.find(r => r.tag === '시작' && r.time); if (s) { const m = t => { const x = /^(\d{1,2}):(\d{2})$/.exec(t || ''); return x ? +x[1] * 60 + +x[2] : null; }; const S = m(s.time), E = m(now), have = rs.filter(r => r.tag !== '시작' && r.tag !== '종료' && r.time).map(r => m(r.time));
        for (let t = S + 120; E != null && t < E; t += 120) if (!have.some(h => Math.abs(h - t) <= 30)) mids.push(String(Math.floor(t / 60) % 24).padStart(2, '0') + ':' + String(t % 60).padStart(2, '0')); } }
    const old = document.querySelector('.fwarn-bg'); if (old) old.remove(); const bg = document.createElement('div'); bg.className = 'fwarn-bg fq2';
    bg.innerHTML = '<div class="fwarn" role="dialog"><div class="fwarn-hd">' + (tag === '시작' ? '🟢' : '🏁') + ' ' + tag + ' 측정<small>' + esc(fldShort(name)) + '</small></div><div class="fwarn-bd">'
      + '<div class="tmbox"><span class="tmlab">측정 시각</span><span class="tmbig">' + esc(now) + '</span><span class="tmlab">지금</span></div>'
      + '<div class="vals"><div><small>가열온도</small><b>' + esc(V.temp || '—') + '</b>℃</div><div><small>가열시간</small><b>' + esc(V.min || '—') + '</b>분</div><div><small>품온</small><b>' + esc(V.core || '—') + '</b>℃</div></div>'
      + '<div class="src">' + (row && row.temp ? '지금 기록된 값' : '평소 값(최근 7일 평균)') + ' — 판넬·온도계와 다르면 「고치기」</div>'
      + (mids.length ? '<label class="mid2"><input type="checkbox" checked> 사이 2시간 측정 ' + mids.length + '줄도 함께 만들기 (' + esc(mids.join(', ')) + ')</label>' : '')
      + '</div><div class="fwarn-bt"><button type="button" class="go">✓ 저장</button><div class="row2"><button type="button" class="alt fix" style="border-color:#ADB5BD;color:#1F2328">✎ 값·시각 고치기</button><button type="button" class="alt no" style="border-color:#ADB5BD;color:#495057">취소</button></div></div></div>';
    (document.getElementById('fld') || document.body).appendChild(bg); bg.addEventListener('click', ev => ev.stopPropagation());
    const open = () => { FLD.mode = tag; const tg = fldTarget('oven', code, tag); if (!tg) return false; fldStartForm(tg.row, tg.sec); return true; };
    bg.querySelector('.no').onclick = ev => { ev.stopPropagation(); bg.remove(); };
    bg.querySelector('.fix').onclick = ev => { ev.stopPropagation(); bg.remove(); open(); };
    bg.querySelector('.go').onclick = ev => { ev.stopPropagation(); const cb = bg.querySelector('.mid2 input'); bg.remove(); if (!open()) return;
      FLD.vals.time = now; ['temp', 'min', 'core'].forEach(f => { if (V[f] !== '' && FLD.fields.some(x => x.f === f)) FLD.vals[f] = V[f]; });
      window.__f2hDirect = !!(cb && cb.checked); window.__fq2Back = true; fldSave(); if (FLD.step === 'form') window.__f2hDirect = false; };
  };
  document.addEventListener('click', ev => { const b = ev.target.closest && ev.target.closest('#fld [data-fq2]'); if (!b) return; ev.preventDefault(); ev.stopPropagation(); sheet(b.dataset.fq2); }, true);
  /* 빠른 저장 뒤에는 품목 목록 대신 이 3칸 화면으로 돌아옴 */
  const _r2 = fieldRender;
  fieldRender = function () { if (window.__fq2Back && FLD.step === 'type' && FLD.type === 'oven') { window.__fq2Back = false; FLD.step = 'mode'; } else if (FLD.step !== 'form') window.__fq2Back = false; return _r2.apply(this, arguments); };
})();

/* ══ 급냉·배합·금속도 오븐처럼 「3칸 한 줄 + 빠른 저장」 (2026-10-22 Aside, 사용자 「한계기준에 맞춰 직관적으로」) ══
   - 급냉: ⬇ 넣음 → ⏳ 급냉 중(지난 시간·기준 1~24시간·꺼낼 수 있는 시각) → ⬆ 꺼냄
   - 배합: 🥣 배합 시작 → ⏳ 사용 중(2시간 안에 다 쓰기·남은 시간) → ✅ 소진
   - 금속: 🟢 작업 전 점검 → ⏱ 제품 확인(2시간마다) → 🏁 작업 후 점검 (아래 통과량·검출량은 그대로)
   - 칸을 누르면 작은 확인 창: 지금 시각 + 평소 값(O/X는 정상 값) + 각 칸의 한계기준 → 「✓ 저장」 한 번. 다르면 「값·시각 고치기」(원래 입력 화면).
   - 저장은 원래 fldSave 그대로(이탈 경고·개선조치 포함), 저장 뒤 3칸 화면으로 돌아옴. 누를 곳만 갈색. 화면에 있는 동안 1분마다 시간 표시 새로 고침. */
(function () {
  if (!window.FIELD_APP) return;
  const st = document.createElement('style');
  st.textContent = '#fld .fov3 .tm{word-break:keep-all}#fld .fov3 .mid .tm{font-size:21px}#fld .fov3 .lim{font-size:13px;font-weight:700;opacity:.85;word-break:keep-all;line-height:1.3}#fld .fov3 .warnt{color:#C92A2A!important;font-weight:900}'
    + '.fq2 .vals.n4{grid-template-columns:repeat(2,1fr)}.fq2 .vals .l{display:block;font-size:12.5px;color:#6c757d;font-weight:700;margin-top:2px}.fq2 .ox b{font-size:20px}.fq2 .el{margin:0 0 10px;padding:10px 12px;border-radius:12px;background:#F8F9FA;border:2px solid #DEE2E6;font-size:18px;font-weight:800;color:#1F2328;text-align:center}.fq2 .el.bad{background:#FFF5F5;border-color:#FFC9C9;color:#C92A2A}'
    + '.fq2 .pick{display:grid;grid-template-columns:repeat(auto-fill,minmax(150px,1fr));gap:8px}.fq2 .pick button{min-height:60px;border-radius:12px;border:2px solid #CED4DA;background:#F1F3F5;font-size:17px;font-weight:800;color:#1F2328;cursor:pointer}';
  document.head.appendChild(st);
  const mm = t => { const m = /^(\d{1,2}):(\d{2})$/.exec(String(t || '')); return m ? +m[1] * 60 + +m[2] : null; };
  const hm = n => String(Math.floor(n / 60) % 24).padStart(2, '0') + ':' + String(((n % 60) + 60) % 60).padStart(2, '0');
  const dur = n => n < 60 ? n + '분' : Math.floor(n / 60) + '시간' + (n % 60 ? ' ' + (n % 60) + '분' : '');
  const nowM = () => mm(fldHM());
  const lim = () => { try { return ccpLimAt(fldD()); } catch (e) { return {}; } };
  const rowsOf = (type, key) => { const g = fldLog(type); if (!g) return []; return (g.rows || []).filter(r => type === 'mix' ? r.name === key : r.code === key); };
  const card = (attr, ico, title, tm, vv, on, extra) => '<button type="button" class="ft big' + (on ? ' on' : '') + (extra || '') + '" ' + attr + '><i>' + ico + '</i><b>' + title + '</b><span class="tm' + (tm && tm.ph ? ' ph' : '') + '">' + esc(tm ? (tm.t || tm) : '') + '</span>' + (vv || '') + '</button>';
  const row3 = (a, b, c) => '<div class="fld-grid fov3">' + a + '<span class="ar">→</span>' + b + '<span class="ar">→</span>' + c + '</div>';
  /* ── 빠른 저장 창 (공통) ── */
  const qsheet = o => { const { type, mode, code, name, row, sec, title, back } = o; FLD.type = type;
    let fs = []; try { const sv = FLD.name; FLD.name = name; fs = fldFieldsFor(type, mode); FLD.name = sv; } catch (e) {}
    const now = fldHM(), V = {};
    fs.forEach(x => { if (x.k === 'time') { V[x.f] = now; return; } if (x.k === 'ox') { V[x.f] = x.good; return; }
      let v = row && row[x.f] !== '' && row[x.f] != null ? String(row[x.f]) : ''; if (!v) { try { const a = fldAvg7(type, x.f, name); if (a) v = String(a.v); } catch (e) {} } if (x.neg) v = v.replace(/^-/, ''); V[x.f] = v; });
    const nums = fs.filter(x => x.k === 'num'), oxs = fs.filter(x => x.k === 'ox');
    const box = x => '<div><small>' + esc(x.lb) + '</small><b>' + (x.neg && V[x.f] ? '−' : '') + esc(V[x.f] || '—') + '</b>' + esc(x.u || '') + (x.lim ? '<span class="l">기준 ' + esc(x.lim) + '</span>' : '') + '</div>';
    const oxb = x => '<div class="ox"><small>' + esc(x.lb) + '</small><b>' + esc(x.good === 'O' ? x.yes : x.no) + '</b><span class="l">정상</span></div>';
    const old = document.querySelector('.fwarn-bg'); if (old) old.remove(); const bg = document.createElement('div'); bg.className = 'fwarn-bg fq2';
    bg.innerHTML = '<div class="fwarn" role="dialog"><div class="fwarn-hd">' + esc(title) + '<small>' + esc(fldShort(name)) + '</small></div><div class="fwarn-bd">'
      + '<div class="tmbox"><span class="tmlab">' + esc((fs.find(x => x.k === 'time') || {}).lb || '시각') + '</span><span class="tmbig">' + esc(now) + '</span><span class="tmlab">지금</span></div>' + (o.info || '')
      + (nums.length ? '<div class="vals' + (nums.length === 2 || nums.length === 4 ? ' n4' : '') + '">' + nums.map(box).join('') + '</div>' : '')
      + (oxs.length ? '<div class="vals' + (oxs.length === 2 || oxs.length === 4 ? ' n4' : '') + '" style="margin-top:8px">' + oxs.map(oxb).join('') + '</div>' : '')
      + '<div class="src">' + (nums.length ? (row && nums.some(x => row[x.f]) ? '지금 기록된 값' : '평소 값(최근 7일 평균)') + ' — 실제와 다르면 「고치기」' : '모두 정상으로 저장합니다 — 하나라도 다르면 「고치기」') + '</div>'
      + '</div><div class="fwarn-bt"><button type="button" class="go">✓ 저장</button><div class="row2"><button type="button" class="alt fix" style="border-color:#ADB5BD;color:#1F2328">✎ 값·시각 고치기</button><button type="button" class="alt no" style="border-color:#ADB5BD;color:#495057">취소</button></div></div></div>';
    (document.getElementById('fld') || document.body).appendChild(bg); bg.addEventListener('click', ev => ev.stopPropagation());
    const open = () => { FLD.type = type; FLD.mode = mode; FLD.code = code; FLD.name = name; fldStartForm(row || null, sec || 'rows'); return FLD.step === 'form'; };
    bg.querySelector('.no').onclick = ev => { ev.stopPropagation(); bg.remove(); };
    bg.querySelector('.fix').onclick = ev => { ev.stopPropagation(); bg.remove(); open(); };
    bg.querySelector('.go').onclick = ev => { ev.stopPropagation(); bg.remove(); if (!open()) return; Object.keys(V).forEach(f => { if (FLD.fields.some(x => x.f === f) && V[f] !== '') FLD.vals[f] = V[f]; });
      window.__fqBack = back || ''; fldSave(); }; };
  /* 저장 뒤 돌아갈 화면 */
  const _rb = fieldRender;
  fieldRender = function () { if (window.__fqBack && FLD.step !== 'form' && FLD.step !== 'act') { const b = window.__fqBack; window.__fqBack = ''; if (FLD.step !== b) FLD.step = b; } else if (FLD.step !== 'form' && FLD.step !== 'act') window.__fqBack = ''; return _rb.apply(this, arguments); };
  /* ── 급냉 ── */
  const freezeHtml = () => { const rs = rowsOf('freeze', FLD.code), open = [...rs].reverse().find(r => r.t1 && !r.t2), done = rs.filter(r => r.t1 && r.t2), last = done[done.length - 1];
    const L = lim().frz || [60, 1440], n = nowM();
    let inC, midC, outC, target = '';
    if (open) { const el = n != null && mm(open.t1) != null ? (n - mm(open.t1) + 1440) % 1440 : null, ok = el != null && el >= L[0];
      inC = card('data-fq3="freeze:in"', '⬇', '넣음', open.t1, '<span class="vv">' + esc(open.v1 || '—') + '℃</span>', true);
      midC = card('data-fq3="none"', '⏳', '급냉 중', el != null ? dur(el) : '—', '<span class="lim' + (el != null && el > L[1] ? ' warnt' : '') + '">기준 ' + dur(L[0]) + '~' + dur(L[1]) + '<br>' + (ok ? '꺼내도 돼요' : hm(mm(open.t1) + L[0]) + '부터 꺼내기') + '</span>', false, ' mid');
      outC = card('data-fq3="freeze:out"', '⬆', '꺼냄', { t: '눌러서 저장', ph: 1 }, '<span class="vv">꺼낼 때 온도</span>', false); target = 'freeze:out'; }
    else { inC = card('data-fq3="freeze:in"', '⬇', '넣음', last ? { t: '새로 넣기', ph: 1 } : { t: '눌러서 저장', ph: 1 }, '<span class="vv">넣을 때 온도 · 기준 −30~−35℃</span>', false);
      midC = card('data-fq3="none"', '⏳', '급냉 중', done.length ? '오늘 ' + done.length + '회' : '—', '<span class="lim">기준 ' + dur(L[0]) + '~' + dur(L[1]) + '</span>', false, ' mid');
      outC = card('data-fq3="none"', '⬆', '꺼냄', last ? last.t2 : { t: '넣은 뒤에', ph: 1 }, last ? '<span class="vv">' + esc(last.v2 || '—') + '℃ · ' + esc(dur((mm(last.t2) - mm(last.t1) + 1440) % 1440)) + '</span>' : '', !!last); if (!done.length) target = 'freeze:in'; }
    return { html: row3(inC, midC, outC), target }; };
  /* ── 배합 ── */
  const mixHtml = () => { const gar = (/마늘/.test(String(FLD.code || FLD.name || '')) && !/크림|빵|바게트/.test(String(FLD.code || FLD.name || ''))); /* v042 P185: 마늘배합 = CCP 아님(해동일지) */ const rs = rowsOf('mix', FLD.code), open = [...rs].reverse().find(r => r.start && !r.end), done = rs.filter(r => r.start && r.end), last = done[done.length - 1], n = nowM();
    let a, b, c, target = '';
    if (open) { const el = n != null && mm(open.start) != null ? (n - mm(open.start) + 1440) % 1440 : null, left = el != null ? 120 - el : null;
      a = card('data-fq3="mix:start"', '🥣', '배합 시작', open.start, '<span class="vv">' + esc((open.kg || '—') + 'kg · 품온 ' + (open.temp || '—') + '℃') + '</span>', true);
      b = card('data-fq3="none"', '⏳', '사용 중', el != null ? dur(el) : '—', (gar ? '<span class="lim">해동 후 48시간 안 사용' : '<span class="lim' + (left != null && left < 0 ? ' warnt' : '') + '">' + (left != null && left >= 0 ? hm(mm(open.start) + 120) + '까지 다 쓰기<br>남은 ' + dur(left) : '⚠ 2시간 지남 — 바로 소진 기록')) + '</span>', false, ' mid');
      c = card('data-fq3="mix:end"', '✅', '소진', { t: '눌러서 저장', ph: 1 }, '<span class="vv">다 쓴 시각</span>', false); target = 'mix:end'; }
    else { const Lx = lim(); a = card('data-fq3="mix:start"', '🥣', '배합 시작', { t: done.length ? '다음 배치' : '눌러서 저장', ph: 1 }, (gar ? '<span class="lim">CCP 아님 · 냉동마늘 해동일지 확인</span>' : '<span class="lim">품온 5~25℃ · 작업장 ' + esc(Lx.room || 24) + '℃ 이하 · 2시간 안 소진</span>'), false);
      b = card('data-fq3="none"', '⏳', '사용 중', done.length ? '오늘 ' + done.length + '배치' : '—', (gar ? '<span class="lim">해동 후 48시간 안 사용<br>다시 얼리지 않기</span>' : '<span class="lim">배합 후 2시간 안에 다 쓰기</span>'), false, ' mid');
      c = card('data-fq3="none"', '✅', '소진', last ? last.end : { t: '배합 뒤에', ph: 1 }, last ? '<span class="vv">' + esc(dur((mm(last.end) - mm(last.start) + 1440) % 1440)) + ' 만에 다 씀</span>' : '', !!last); target = 'mix:start'; }
    return { html: row3(a, b, c), target }; };
  const _mode = fldModeHtml;
  fldModeHtml = function () { if (FLD.type !== 'freeze' && FLD.type !== 'mix') return _mode();
    try { const g = fldLog(FLD.type); if (!g) return _mode(); const T = FLD_T[FLD.type], R = FLD.type === 'freeze' ? freezeHtml() : mixHtml(); window.__fq3Target = R.target;
      const garH = FLD.type === 'mix' && (/마늘/.test(String(FLD.code || FLD.name || '')) && !/크림|빵|바게트/.test(String(FLD.code || FLD.name || '')));
      return '<h1 class="fld-h">' + (FLD.type === 'freeze' ? fldPic(FLD.name, 1) : '') + (garH ? '🧄' : T.ico) + ' ' + esc(fldShort(FLD.name)) + (garH ? ' <span style="display:inline-block;font-size:17px;font-weight:800;color:#8A4B00;background:#FFF1DC;border:2px solid #E8A33D;border-radius:999px;padding:4px 12px;vertical-align:middle">CCP 아님 · 기록만 · 해동일지 확인</span>' : (FLD.type === 'mix' ? ' <span style="display:inline-block;font-size:17px;font-weight:800;color:#1E5631;background:#E3F3E8;border:2px solid #2B8A3E;border-radius:999px;padding:4px 12px;vertical-align:middle">CCP-1B 크림배합</span>' : '')) + '</h1>' + R.html + fldRecHtml(g, FLD.code); } catch (e) { return _mode(); } };
  /* ── 금속 (품목 고르기 없이 바로 3칸) ── */
  const _type = fldTypeHtml;
  fldTypeHtml = function () { let h = _type(); if (FLD.type !== 'metal') return h;
    try { const s = h.indexOf('<div class="fld-grid g3">'), p = h.indexOf('data-m="post"', s), e = p < 0 ? -1 : h.indexOf('</button></div>', p); if (s < 0 || e < 0) return h;
      const g = fldLog('metal'); const pre = (g.rows || []).find(r => r.kind === 'pre'), post = (g.rows || []).find(r => r.kind === 'post'), items = (g.rows || []).filter(r => r.kind === 'item' && r.time);
      const lastI = items[items.length - 1], n = nowM(), nextI = lastI && mm(lastI.time) != null ? mm(lastI.time) + 120 : null;
      const a = card('data-fq3="metal:pre"', '🟢', '작업 전 점검', pre && pre.time ? pre.time : { t: '눌러서 저장', ph: 1 }, '<span class="vv">테스트피스 Fe·STS</span>', !!(pre && pre.time));
      const b = card('data-fq3="metal:item"', '⏱', '제품 확인', items.length ? items.length + '회' : { t: '2시간마다', ph: 1 }, '<span class="lim' + (nextI != null && n != null && n > nextI && !(post && post.time) ? ' warnt' : '') + '">' + (nextI != null ? '다음 ' + hm(nextI) + '까지' : '품목 바뀔 때도') + '</span>', false, ' mid');
      const c = card('data-fq3="metal:post"', '🏁', '작업 후 점검', post && post.time ? post.time : { t: '작업 끝나고', ph: 1 }, '<span class="vv">테스트피스 Fe·STS</span>', !!(post && post.time));
      window.__fq3Target = !(pre && pre.time) ? 'metal:pre' : (post && post.time) ? '' : (nextI == null || (n != null && n >= nextI - 10)) ? 'metal:item' : '';
      return h.slice(0, s) + row3(a, b, c) + h.slice(e + '</button></div>'.length); } catch (er) { return h; } };
  /* 누를 곳 */
  const _r = fieldRender;
  fieldRender = function () { window.__fq3Target = ''; _r.apply(this, arguments);
    try { const body = document.querySelector('#fld .fld-body'); if (!body || !body.querySelector('[data-fq3]')) return;
      body.querySelectorAll('.fnow').forEach(b => { b.classList.remove('fnow'); const p = b.querySelector('.fpress'); if (p) p.remove(); });
      const t = window.__fq3Target && body.querySelector('[data-fq3="' + window.__fq3Target + '"]'); if (t) { t.classList.add('fnow'); t.insertAdjacentHTML('beforeend', '<span class="fpress">👆 여기를 누르세요</span>'); } try { fldFit(); } catch (e) {} } catch (e) {} };
  /* 칸 누르기 */
  document.addEventListener('click', ev => { const b = ev.target.closest && ev.target.closest('#fld [data-fq3]'); if (!b) return; ev.preventDefault(); ev.stopPropagation(); const [type, m] = b.dataset.fq3.split(':'); if (!m) return;
    if (type === 'freeze') { const tg = fldTarget('freeze', FLD.code, m); if (!tg || tg.none) return; let info = '';
      if (m === 'out' && tg.row && tg.row.t1) { const L = lim().frz || [60, 1440], el = (nowM() - mm(tg.row.t1) + 1440) % 1440, bad = el < L[0] || el > L[1]; info = '<div class="el' + (bad ? ' bad' : '') + '">넣은 시각 ' + esc(tg.row.t1) + ' → 급냉 ' + dur(el) + (bad ? ' ⚠ 기준 ' + dur(L[0]) + '~' + dur(L[1]) : ' ✓') + '</div>'; }
      return qsheet({ type, mode: m, code: FLD.code, name: FLD.name, row: tg.row, title: m === 'in' ? '⬇ 급냉 넣음' : '⬆ 급냉 꺼냄', info, back: 'mode' }); }
    if (type === 'mix') { if (m === 'start') { const tg = fldTarget('mix', FLD.code, 'start'); return qsheet({ type, mode: 'start', code: FLD.code, name: FLD.name, row: tg && tg.row, title: '🥣 배합 시작', back: 'mode' }); }
      const rs = rowsOf('mix', FLD.code), r = [...rs].reverse().find(x => x.start && !x.end); if (!r) return; const el = (nowM() - mm(r.start) + 1440) % 1440;
      return qsheet({ type, mode: 'end', code: FLD.code, name: FLD.name, row: r, title: '✅ 소진(다 씀)', info: '<div class="el' + (el > 120 && !(/마늘/.test(String(FLD.code || '')) && !/크림|빵|바게트/.test(String(FLD.code || ''))) ? ' bad' : '') + '">' + esc(r.start) + ' 배합 → ' + dur(el) + (el > 120 && !(/마늘/.test(String(FLD.code || '')) && !/크림|빵|바게트/.test(String(FLD.code || ''))) ? ' ⚠ 기준 2시간 이내' : ' ✓ 2시간 이내') + '</div>', back: 'mode' }); }
    if (type === 'metal') { const g = fldLog('metal'); if (!g) return;
      if (m === 'pre' || m === 'post') { const tg = fldTarget('metal', m, m); return qsheet({ type, mode: m, code: m, name: m === 'pre' ? '작업 전' : '작업 후', row: tg && tg.row, title: m === 'pre' ? '🟢 작업 전 점검' : '🏁 작업 후 점검', back: 'type' }); }
      const ps = fldProds('metal'); const go = p => { const tg = fldTarget('metal', p.code, 'item'); qsheet({ type, mode: 'item', code: p.code, name: p.name, row: tg && tg.row, title: '⏱ 제품 확인', back: 'type' }); };
      if (ps.length === 1) return go(ps[0]); if (!ps.length) { toast('오늘 금속검출 품목이 없습니다 — 먼저 작업 시작'); return; }
      const old = document.querySelector('.fwarn-bg'); if (old) old.remove(); const bg = document.createElement('div'); bg.className = 'fwarn-bg fq2';
      bg.innerHTML = '<div class="fwarn"><div class="fwarn-hd">⏱ 어느 제품을 확인하나요?</div><div class="fwarn-bd"><div class="pick">' + ps.map((p, i) => '<button type="button" data-i="' + i + '">' + esc(fldShort(p.name)) + '</button>').join('') + '</div></div><div class="fwarn-bt"><button type="button" class="alt no" style="border-color:#ADB5BD;color:#495057">취소</button></div></div>';
      (document.getElementById('fld') || document.body).appendChild(bg); bg.addEventListener('click', e2 => { e2.stopPropagation(); const k = e2.target.closest('[data-i]'); if (k) { bg.remove(); go(ps[+k.dataset.i]); } else if (e2.target.closest('.no')) bg.remove(); }); } }, true);
  /* 1분마다 시간 표시 새로 고침 (창이 떠 있거나 입력 중이면 건너뜀) */
  setInterval(() => { try { if (FLD.open && (FLD.step === 'mode' || FLD.step === 'type') && !document.querySelector('.fwarn-bg') && document.querySelector('#fld [data-fq3], #fld [data-fq2]')) fieldRender(); } catch (e) {} }, 60000);
})();

/* ══ 누를 곳 색: 갈색 → 신뢰감 있는 진한 파랑 + 보색(주황) 테두리 (2026-10-22 Aside, 사용자 「갈색은 안 예뻐, 고퀄리티 색으로, 보색 테두리」) ══
   - 채우기: 진한 로열 블루 그라데이션(#2F6BFF → #1D4ED8), 흰 글씨. 테두리·빛나는 링: 주황(#F59E0B, 파랑의 보색).
   - 확인 창의 「✓ 저장」「✎ 값 다시 고치기」 같은 주 버튼도 같은 색. 나머지는 그대로 연회색. */
(function () {
  if (!window.FIELD_APP) return;
  const st = document.createElement('style');
  st.textContent = '#fld .fsf-c.now,#fld .fnow{--k:#1D4ED8!important;background:linear-gradient(180deg,#3B76FF 0%,#1D4ED8 100%)!important;border:3px solid #F59E0B!important;'
    + 'box-shadow:inset 0 2px 0 rgba(255,255,255,.35),0 6px 0 #1E3A8A,0 14px 28px rgba(29,78,216,.40)!important}'
    + '#fld .fsf-c.now::after,#fld .fnow::after{border-color:#F59E0B!important;border-width:3px!important}'
    + '#fld .fsf-c.now .tag{background:#F59E0B!important;color:#fff!important}#fld .fsf-c.now .n{background:#fff!important;color:#1D4ED8!important}#fld .fsf-c.now .n *{color:#1D4ED8!important}'
    + '#fld .fsf-c.now .fpress,#fld .fnow .fpress,#fld .fsf-c.now .fpress *,#fld .fnow .fpress *{color:#1D4ED8!important}#fld .fpress{border:2px solid #F59E0B}'
    + '.fwarn-bt .go{background:linear-gradient(180deg,#3B76FF,#1D4ED8)!important;border:3px solid #F59E0B!important;color:#fff!important;box-shadow:0 5px 0 #1E3A8A!important}.fwarn-bt .go:active{box-shadow:0 2px 0 #1E3A8A!important}'
    + '#fld .fov3 .ft.fnow .tm,#fld .fov3 .ft.fnow .vv,#fld .fov3 .ft.fnow .lim{color:#fff!important}';
  document.head.appendChild(st);
})();

/* ══ 남은 갈색 정리 (2026-10-22 Aside): 찾기 목록 테두리·머리, 단계 번호 배지, 안내 상자, 설정 버튼 등 → 회색/파랑 계열로 (누를 곳 파랑+주황 원칙과 맞춤) ══ */
(function () {
  if (!window.FIELD_APP) return;
  const st = document.createElement('style');
  st.textContent = '#fld .fsg{border-color:#1D4ED8!important}#fld .fsg-hd{background:#EEF3FF!important;color:#1F2328!important;border-bottom-color:#D0DBFF!important}'
    + '#fld .fsg-r:active,#fld .fsg-r.k{background:#EEF3FF!important}#fld .fsg-gp{background:#F8F9FA!important}'
    + '#fld .fsn-b{background:#495057!important}#fld .fsf-hint{background:#F8F9FA!important;border-color:#CED4DA!important;color:#343A40!important}#fld .fsf-pk .lb{color:#343A40!important}'
    + '#fld .fset-btn{border-color:#CED4DA!important;color:#495057!important}#fld .fqchip button small,#fld .fqv button small{color:#6C757D!important}'
    + '#fld .fsnav button.nx.fnow{border-color:#F59E0B!important}';
  document.head.appendChild(st);
})();

/* ══ 누를 곳 채우기: 노랑 + 보색(파랑) 테두리 (2026-10-22 Aside, 사용자 「배경 채우기 노랑색으로」) ══
   - 채우기: 밝은 노랑 그라데이션 #FFE45C → #FFC915, 글씨는 진한 남색(#1E2A4A, 노랑 위에서 잘 읽힘).
   - 테두리·빛나는 링: 파랑 #1D4ED8(노랑의 보색 쪽). 「지금 할 차례」·번호는 남색 바탕 흰 글씨, 「여기를 누르세요」는 흰 바탕 남색 글씨.
   - 확인 창 주 버튼(✓ 저장 등)도 같은 노랑. */
(function () {
  if (!window.FIELD_APP) return;
  const Y1 = '#FFE45C', Y2 = '#FFC915', NV = '#1E2A4A', BL = '#1D4ED8';
  const st = document.createElement('style');
  st.textContent = 'html body #fld .fsf-c.now,html body #fld .fnow{--k:' + NV + '!important;background:linear-gradient(180deg,' + Y1 + ' 0%,' + Y2 + ' 100%)!important;border:3px solid ' + BL + '!important;color:' + NV + '!important;'
    + 'box-shadow:inset 0 2px 0 rgba(255,255,255,.6),0 6px 0 #C79A00,0 14px 28px rgba(199,154,0,.35)!important}'
    + 'html body #fld .fsf-c.now *,html body #fld .fnow *{color:' + NV + '!important}'
    + 'html body #fld .fsf-c.now::after,html body #fld .fnow::after{border-color:' + BL + '!important}'
    + 'html body #fld .fsf-c.now .tag{background:' + NV + '!important;color:#fff!important}html body #fld .fsf-c.now .n{background:' + NV + '!important;color:#fff!important}html body #fld .fsf-c.now .n *{color:#fff!important}'
    + 'html body #fld .fsf-c.now .fpress,html body #fld .fnow .fpress{background:#fff!important;border:2px solid ' + BL + '!important;color:' + NV + '!important}html body #fld .fsf-c.now .fpress *,html body #fld .fnow .fpress *{color:' + NV + '!important}'
    + 'html body #fld .fov3 .ft.fnow .tm,html body #fld .fov3 .ft.fnow .vv,html body #fld .fov3 .ft.fnow .lim{color:' + NV + '!important}'
    + 'html body .fwarn-bt .go{background:linear-gradient(180deg,' + Y1 + ',' + Y2 + ')!important;border:3px solid ' + BL + '!important;color:' + NV + '!important;box-shadow:0 5px 0 #C79A00!important}html body .fwarn-bt .go:active{box-shadow:0 2px 0 #C79A00!important}';
  document.head.appendChild(st);
})();

/* ══ 전체 바탕 남색 (2026-10-22 Aside, 사용자 「전체 바탕 배경색은 남색」) ══
   - 바탕 #16233F(남색), 위 제목줄 #0E1830(더 진한 남색). 카드·칸은 지금처럼 연회색, 누를 곳은 노랑+파랑 테두리 → 남색 위에서 노랑이 가장 먼저 보임.
   - 바탕 위에 바로 놓인 글자(화면 제목·설명·화살표·설정 버튼)는 흰색·연한 회청색으로 바꿔 읽히게. 아래 고정 저장줄도 남색. */
(function () {
  if (!window.FIELD_APP) return;
  const BG = '#16233F', TOP = '#0E1830';
  const st = document.createElement('style');
  st.textContent = 'html body #fld{background:' + BG + '!important}html body #fld .fld-top{background:' + TOP + '!important;border-bottom:1px solid #26365C}'
    + 'html body #fld .fld-body .fld-h,html body #fld .fld-body .fld-h2{color:#FFFFFF!important}html body #fld .fld-body .fld-h *{color:#FFFFFF}html body #fld .fld-body .fld-h .ed{color:#8F5F00}'
    + 'html body #fld .fld-body > .fld-p,html body #fld .fld-body .fld-p{color:#C9D3E6!important}'
    + 'html body #fld .fsf-ar,html body #fld .fov3 .ar{color:#7E8DB0!important}'
    + 'html body #fld .fset-btn{color:#C9D3E6!important;border-color:#4A5A80!important}html body #fld .fld-auto{color:#C9D3E6!important}'
    + 'html body #fld .fsn-b{background:#F1F3F5!important;color:' + BG + '!important}'
    + 'html body #fld .fld-save{background:rgba(14,24,48,.96)!important;border-top-color:#26365C!important}'
    + 'html body #fld .fsf-pk .lb{color:#C9D3E6!important}';
  document.head.appendChild(st);
})();

/* ══ 한계기준 이탈 말풍선 (2026-10-22 Aside, 사용자 「이탈 시 말풍선 설명 화살표, 쉽게 이해되도록」) ══
   - 입력 화면에서 기준 밖 칸 바로 아래에 빨간 말풍선(위로 향한 화살표)이 붙음: 「⚠ 기준보다 17℃ 높아요」 + 「기준 152~158℃ · 판넬을 다시 보세요」.
   - 기준 글(155±3℃, 85~99℃, -30 ~ -35℃, 10~50kg, 24℃ 이하, 10℃±5 ~ 20℃±5, 0 이어야 정상)을 숫자 범위로 바꿔 높다/낮다·얼마나를 계산. 시간 기준(급냉 시간·소진 2시간)과 O/X는 원래 판정 문구를 쉬운 말로.
   - 같은 설명을 이탈 경고창(값 다시 고치기)에도 한 줄 넣음. 칸 아래 작은 「⚠ 기준을 벗어났습니다」 글은 말풍선으로 대신함. */
(function () {
  if (!window.FIELD_APP) return;
  const st = document.createElement('style');
  st.textContent = '#fld .fbub{position:relative;display:block;margin:12px 0 2px;padding:10px 12px;border-radius:12px;background:#C92A2A;color:#fff!important;text-align:left;box-shadow:0 4px 12px rgba(201,42,42,.35);animation:fbubin .2s ease-out}'
    + '#fld .fbub::before{content:"";position:absolute;top:-10px;left:24px;border:10px solid transparent;border-top:0;border-bottom-color:#C92A2A}'
    + '#fld .fbub b{display:block;font-size:19px;font-weight:900;color:#fff!important;line-height:1.3}#fld .fbub span{display:block;font-size:15px;font-weight:700;color:#FFE3E3!important;margin-top:2px;line-height:1.35;word-break:keep-all}'
    + '@keyframes fbubin{from{transform:translateY(-4px);opacity:0}to{transform:none;opacity:1}}'
    + '#fld .fld-f.has-bub > small.bad{display:none!important}'
    + '.fwarn-row .why{flex-basis:100%;font-size:17px;font-weight:900;color:#C92A2A}';
  document.head.appendChild(st);
  const num = s => Number(String(s).replace(/[^\d.\-]/g, ''));
  /* 기준 글 → [아래, 위] */
  const range = (lim, neg) => { const s = String(lim || '').replace(/\s/g, ''); if (!s) return null; let m;
    if (/~/.test(s) && /±/.test(s)) { const [l, r] = s.split('~'); const a = /(-?\d+(?:\.\d+)?)[^\d±-]*±(\d+(?:\.\d+)?)/.exec(l), b = /(-?\d+(?:\.\d+)?)[^\d±-]*±(\d+(?:\.\d+)?)/.exec(r); if (a && b) return [Math.min(+a[1] - +a[2], +b[1] - +b[2]), Math.max(+a[1] + +a[2], +b[1] + +b[2])]; }
    if ((m = /(-?\d+(?:\.\d+)?)±(\d+(?:\.\d+)?)/.exec(s))) return [+m[1] - +m[2], +m[1] + +m[2]];
    if ((m = /(-?\d+(?:\.\d+)?)[^\d~-]*~(-?\d+(?:\.\d+)?)/.exec(s))) { const a = +m[1], b = +m[2]; return [Math.min(a, b), Math.max(a, b)]; }
    if ((m = /(-?\d+(?:\.\d+)?).*이하/.exec(s))) return [-Infinity, +m[1]];
    if ((m = /(-?\d+(?:\.\d+)?).*이상/.exec(s))) return [+m[1], Infinity];
    if (/^0이어야/.test(s)) return [0, 0]; return null; };
  const r1 = n => Math.round(n * 10) / 10;
  window.fldBubText = function (x, bad) { const v = FLD.vals[x.f]; if (x.k === 'ox') return { t: '⚠ 「' + (v === 'O' ? x.yes : x.no) + '」은(는) 비정상이에요', s: '정상은 「' + (x.good === 'O' ? x.yes : x.no) + '」 · 기계를 다시 확인하세요' };
    const u = x.u || '', val = (x.neg ? -1 : 1) * num(v), R = x.k === 'num' ? range(x.lim, x.neg) : null;
    if (R && isFinite(val)) { const lo = R[0], hi = R[1], rt = (isFinite(lo) ? r1(lo) : '') + (isFinite(lo) && isFinite(hi) ? '~' : '') + (isFinite(hi) ? r1(hi) : '') + u + (!isFinite(lo) ? ' 이하' : !isFinite(hi) ? ' 이상' : '');
      const what = /온도|품온/.test(x.lb) ? (/판넬/.test(x.lb) ? '판넬 온도를 다시 보세요' : '온도계로 다시 재 보세요') : /시간/.test(x.lb) ? '시간을 다시 확인하세요' : /배합량/.test(x.lb) ? '저울 무게를 다시 보세요' : /검출/.test(x.lb) ? '검출된 제품을 따로 두세요' : '값을 다시 확인하세요';
      if (x.neg) { if (val > hi) return { t: '⚠ 기준보다 ' + r1(val - hi) + u + ' 덜 차가워요', s: '기준 ' + rt + ' · ' + what }; if (val < lo) return { t: '⚠ 기준보다 ' + r1(lo - val) + u + ' 더 차가워요', s: '기준 ' + rt + ' · ' + what }; }
      const W = /kg|개/.test(u) ? ['많아요', '적어요'] : u === '분' ? ['길어요', '짧아요'] : ['높아요', '낮아요'];
      if (val > hi) return { t: '⚠ 기준보다 ' + r1(val - hi) + u + ' ' + W[0], s: '기준 ' + rt + ' · ' + what }; if (val < lo) return { t: '⚠ 기준보다 ' + r1(lo - val) + u + ' ' + W[1], s: '기준 ' + rt + ' · ' + what }; }
    const msg = (bad || []).join(', '); return { t: '⚠ 기준을 벗어났어요', s: (msg || ('기준 ' + (x.lim || ''))) + (x.k === 'time' ? ' · 시각을 다시 확인하세요' : '') }; };
  const _r = fieldRender;
  fieldRender = function () { _r.apply(this, arguments);
    try { if (FLD.step !== 'form' || !FLD.fields) return; const els = document.querySelectorAll('#fld .fld-fields > .fld-f');
      FLD.fields.forEach((x, i) => { const el = els[i]; if (!el || FLD.vals[x.f] === '' || FLD.vals[x.f] == null) return; let b = null; try { b = fldFieldBad(x); } catch (e) {} if (!b || !b.length) return;
        const T = fldBubText(x, b); el.classList.add('has-bub'); el.insertAdjacentHTML('beforeend', '<span class="fbub"><b>' + esc(T.t) + '</b><span>' + esc(T.s) + '</span></span>'); });
      try { fldFit(); } catch (e) {} } catch (e) {} };
  /* 이탈 경고창에도 같은 한 줄 */
  const mo = new MutationObserver(() => { document.querySelectorAll('.fwarn-bg:not(.fq2):not(.f2h) .fwarn-row:not([data-why])').forEach(row => { row.setAttribute('data-why', '1'); try { const lb = (row.querySelector('b') || {}).textContent; const x = (FLD.fields || []).find(f => f.lb === lb); if (!x) return; const T = fldBubText(x, fldFieldBad(x)); row.insertAdjacentHTML('beforeend', '<span class="why">' + esc(T.t.replace(/^⚠ /, '')) + '</span>'); } catch (e) {} }); });
  mo.observe(document.body, { childList: true, subtree: true });
})();

/* ══ 값 고치기·통과량 화면 아래쪽 가림 방지 (2026-10-22 Aside, 10/21 일지 시뮬레이션에서 발견) ══
   아래 고정 저장 줄(.form-save, 약 106px)이 마지막 칸·숫자판 아랫줄을 가렸음 → 그 높이만큼 아래 여백을 두면 fldFit이 여백까지 재서 한 화면에 맞춤. */
(function () { if (!window.FIELD_APP) return; const st = document.createElement('style'); st.textContent = '#fld:has(.form-save){padding-bottom:118px!important;box-sizing:border-box}'; document.head.appendChild(st); })();

/* ══ 생산실 앱에서는 「오늘 발주 알림」 자동 창을 띄우지 않음 (2026-10-22 Aside, 사용자 「작업 시작을 누르면 왜 발주창이 뜨나」) ══
   통합재고관리(index.html)를 그대로 불러오므로 v247~ 발주 알림(poAuto: 열고 6초 뒤 + 5분마다, 기기당 하루 한 번)이 생산실 화면에도 떴음.
   이 페이지 안에서만 po_alert_auto 값을 'off'로 읽히게 함 — 저장된 설정은 안 바꿔서 같은 기기의 PC 통합재고관리 알림은 그대로. */
(function () { if (!window.FIELD_APP) return; try { const g = Storage.prototype.getItem; Storage.prototype.getItem = function (k) { if (k === 'po_alert_auto' && this === window.localStorage) return 'off'; return g.apply(this, arguments); }; } catch (e) {} })();


/* ══ 작업 시작한 품목 빼기 (2026-10-22 Aside, 사용자 「품목 추가를 했다가 삭제 버튼이 없어」) ══
   - 「▶ 작업 시작」 화면 위에 오늘 시작한 품목마다 「✕ 빼기」 버튼. 「＋ 다른 품목」 카드 글도 「추가·빼기」로.
   - 빼면: 작업 시작 기록(pday ws:날짜:코드)을 지우고 다른 기기에도 취소를 보냄(kind pday + del, 원래 있던 방식).
     그 품목의 오븐·급냉·배합·금속 줄과 생산일지 줄은 「지운 줄(del)」로 표시해서 지움 → 태블릿 등 다른 기기 사본이 되살리지 않음.
   - 막는 경우: 생산량을 이미 입력해 생산 기록이 있으면 빼지 않음(생산량 입력에서 취소해야 함 — 이카운트 전표와 얽힘).
   - 측정값이 이미 들어간 줄이 있으면 몇 줄이 같이 지워지는지 한 번 더 묻고, 승인된 일지면 고친 기록(hist)을 남기고 승인을 풂(줄 삭제와 같은 규칙).
   - 다시 같은 품목을 시작하면 줄이 새로 생기도록, 품목 목록(items)에만 남고 줄이 없는 경우를 정리함. */
(function () { if (!window.FIELD_APP) return;
  const VALF = ['time', 'temp', 'min', 'core', 't1', 'v1', 't2', 'v2', 'start', 'kg', 'room', 'end', 'fe', 'sus', 'p', 'fep', 'susp', 'det', 'passed'];
  const hasVal = (r, sec) => VALF.some(f => !(sec === 'pass' && f === 'passed' && !r.pe) && r[f] !== '' && r[f] != null && !(sec === 'pass' && f === 'det' && String(r[f]) === '0' && !r.pe));
  const logsOf = D => Object.values(ccpS().logs || {}).filter(g => g && g.date === D && CCP_ORDER.includes(g.type));
  const st = document.createElement('style');
  st.textContent = '.fwsdel{margin:6px 0 14px;padding:12px 14px;border-radius:14px;background:#fff;border:1px solid #E2DCCF;color:#3d342a}'
    + '.fwsdel>b{display:block;font-size:17px;margin-bottom:8px}.fwsdel .row{display:flex;flex-wrap:wrap;gap:8px}'
    + '.fwsdel .it{display:flex;align-items:center;gap:10px;padding:6px 6px 6px 14px;border-radius:12px;background:#F6F3EE;font-size:17px;font-weight:700}'
    + '.fwsdel .it button{min-height:54px;padding:0 16px;border-radius:10px;border:2px solid #C62828;background:#fff;color:#C62828;font-size:17px;font-weight:800;cursor:pointer}'
    + '.fwsdel small{display:block;margin-top:8px;font-size:15px;color:#6b6258}';
  document.head.appendChild(st);
  const _wsh = fldWsHtml;
  fldWsHtml = function () { let h = _wsh(); try { const D = fldD(), by = ccpProdByDate()[D] || {}; const its = Object.values(by); if (!its.length) return h;
      const box = '<div class="fwsdel"><b>✓ 오늘 시작한 품목 — 잘못 넣었으면 빼세요</b><div class="row">' + its.map(x => '<span class="it">' + esc(fldShort(x.name || x.code)) + '<button type="button" data-fwsdel="' + esc(x.code) + '">✕ 빼기</button></span>').join('') + '</div><small>빼면 그 품목의 오늘 CCP 줄(오븐·급냉·금속·배합)도 같이 지워지고, 다른 기기에도 전달됩니다.</small></div>';
      const at = h.indexOf('<input class="fld-q"'); h = at >= 0 ? h.slice(0, at) + box + h.slice(at) : box + h; } catch (e) {} return h; };
  const _th = fldTypeHtml;
  fldTypeHtml = function () { return String(_th()).replace('<small>작업 시작에서 추가</small>', '<small>작업 시작에서 추가·빼기</small>'); };
  /* 다시 시작할 때: items에만 남고 줄이 없으면 정리해서 줄이 새로 생기게 */
  const _add = ccpAddItem;
  ccpAddItem = function (g, x) { try { if (g && g.skip && g.skipWhy === 'wsdel') { g.skip = false; g.skipWhy = ''; } if (g && g.type !== 'prod' && x && (g.items || []).includes(x.code) && !(g.rows || []).some(r => r.code === x.code) && !(g.pass || []).some(r => r.code === x.code)) { g.items = g.items.filter(c => c !== x.code); } } catch (e) {} return _add.apply(this, arguments); };
  window.fldWsDel = function (code) {
    const D = fldD(), P = prodS(); P.pday = P.pday || {}; const key = 'ws:' + D + ':' + code; const it = prodItem(code); const nm = fldShort((it && it.name) || code);
    const saved = P.pday[key]; delete P.pday[key];
    if ((ccpProdByDate()[D] || {})[code]) { if (saved) P.pday[key] = saved; alert(nm + '은(는) 생산량이 이미 입력되어 있어 여기서 뺄 수 없습니다.\n「📦 생산량 입력」에서 그 생산을 취소해 주세요.'); return; }
    const Ls = logsOf(D); let nVal = 0, nRow = 0; Ls.forEach(g => ['rows', 'pass'].forEach(sec => (g[sec] || []).forEach(r => { if (r.code === code) { nRow++; if (hasVal(r, sec)) nVal++; } })));
    const msg = nVal ? '⚠ ' + nm + '을(를) 오늘 작업에서 뺄까요?\n\n이미 적은 측정 기록 ' + nVal + '줄도 같이 지워집니다.\n(HACCP 기록이므로 정말 잘못 넣은 경우에만 빼세요)' : nm + '을(를) 오늘 작업에서 뺄까요?\n아직 적은 측정 기록은 없습니다.';
    if (!confirm(msg)) { if (saved) P.pday[key] = saved; return; }
    try { if (shareOn()) nbQueue({ ts: new Date().toISOString(), week: '', code: key, name: '작업 시작', kind: 'pday', note: '', del: true }); } catch (e) {}
    const who = (() => { try { return fldWk(); } catch (e) { return ''; } })();
    Ls.forEach(g => { let ch = false; const lost = [];
      ['rows', 'pass'].forEach(sec => { g[sec] = (g[sec] || []).filter(r => { if (r.code !== code) return true; if (r.id) g.del = (g.del || []).concat(r.id).slice(-300); if (hasVal(r, sec)) lost.push(r); ch = true; return false; }); });
      if ((g.items || []).includes(code)) { g.items = g.items.filter(c => c !== code); ch = true; }
      if (!ch) return;
      if (g.apAt && lost.length) { g.hist = (g.hist || []).slice(-30); g.hist.push({ at: new Date().toISOString(), by: who, f: nm + ' 작업 빼기(' + lost.length + '줄)', from: '', to: '', ap: g.apBy || '' }); g.apAt = ''; g.apBy = ''; }
      if (!(g.rows || []).some(r => r.kind !== 'pre' && r.kind !== 'post') && !(g.pass || []).length && !(g.rows || []).some(r => hasVal(r, 'rows'))) { g.skip = true; g.skipWhy = 'wsdel'; }
      try { ccpAutoDev(g); } catch (e) {} ccpTouch(g); });
    /* 생산일지(A): 이 품목에서 온 수량 칸만 빼고, 남는 게 없는 줄은 지운 줄로 */
    const A = ccpS().logs[D + '|prod'];
    if (A) { let ch = false; A.rows = (A.rows || []).filter(r => { if (!r.src || !(code in r.src)) return true; delete r.src[code]; if (r.srcS) delete r.srcS[code]; ch = true;
        ['box', 'ea', 'np'].forEach(sl => { if (r.m && r.m[sl]) return; const t = Object.entries(r.src).filter(([c]) => (r.srcS || {})[c] === sl).reduce((a, [, v]) => a + (Number(v) || 0), 0); r[sl] = t ? String(t) : ''; });
        if (Object.keys(r.src).length) return true; if (r.id) A.del = (A.del || []).concat(r.id).slice(-300); return false; });
      if ((A.items || []).includes(code)) { A.items = A.items.filter(c => c !== code); ch = true; }
      if (ch) { if (!A.rows.length) { A.skip = true; A.skipWhy = 'wsdel'; } if (A.ts) ccpTouch(A); } }
    try { ccpEnsure(D, ccpProdByDate()[D] || {}); } catch (e) {}
    save(); toast('✕ ' + nm + ' — 오늘 작업에서 뺐습니다', 3000); fieldRender();
  };
  document.addEventListener('click', e => { const b = e.target.closest && e.target.closest('#fld [data-fwsdel]'); if (!b) return; e.preventDefault(); e.stopPropagation(); fldWsDel(b.dataset.fwsdel); }, true);
})();


/* ══ 첫 화면 글 줄이기, 키오스크식 (2026-10-22 Aside, 사용자 「불필요한 글이 없도록, 직관적인 버튼만 차례대로」 「햄버거집·스타벅스 키오스크처럼 설명 없이」) ══
   - 빼는 것: 「① 작업 시작에서… 예) 몽블랑 → …」 설명 상자, 「✓ 오늘 빠진 기록이 없습니다」(빠진 게 있으면 경고는 그대로 보임),
     「일지 작성 완료」 옆 설명 문장, 「오늘 만들 품목을 고르세요」·「👆 여기부터 시작하세요」·「지금 할 차례」 배지(노랑 채우기로 충분),
     생산량 카드 설명, 「· 눌러서 품목 추가」, 「어떤 품목의 단계를 볼까요?」.
   - 남는 것: 번호+아이콘+짧은 이름+숫자(품목·진행 상태·입력 필요 n), ✓ 완료 표시, 일지 작성 완료 줄, 설정 버튼. 원래 함수는 감싸기만 함. */
(function () {
  if (!window.FIELD_APP) return;
  const st = document.createElement('style');
  st.textContent = '#fld .fsf-c .fpress{display:none!important}#fld .fsf-c[data-f="ws"]:not(.done) .t small{display:none!important}';
  document.head.appendChild(st);
  const _home = fldHomeHtml;
  fldHomeHtml = function () { let h = _home.apply(this, arguments);
    try {
      h = h.replace(/<div class="fsf-hint">[\s\S]*?<\/div>/, '');
      h = h.replace(/<div class="fld-card ok"><b>✓ 오늘 빠진 기록이 없습니다<\/b><\/div>/, '');
      h = h.replace(/<span class="tag">지금 할 차례<\/span>/g, '');
      h = h.replace(/ · 눌러서 품목 추가/, '');
      h = h.replace(/<small class="">작업이 끝나면 박스 수 입력 → 이카운트·생산작업일보<\/small>/, '');
      h = h.replace(/<span class="lb">어떤 품목의 단계를 볼까요\?<\/span>/, '');
      h = h.replace(/(<b>✍ 일지 작성 완료<\/b>)\s*<small>[^<]*<\/small>/, '$1');
    } catch (e) {}
    return h; };
})();


/* ══ 빵을그리다 로고 + HACCP 마크 + 기록 책임자 (2026-10-22 Aside, 사용자 「로고·해썹 마크를 넣어 일지 작성자가 소속감과 책임감을 갖도록」, 「일지 작성 완료가 불필요하게 뜸」) ══
   - 위 제목줄: 🍞 대신 빵을그리다 로고 그림.
   - 첫 화면 맨 위: 로고 · 「빵을그리다」 · HACCP 인증 번호(제2022-3-1013호) · 식약처 HACCP 마크 · 도장 모양 「기록 책임자 ○○○」(👤 작업자 이름).
   - 「✍ 일지 작성 완료」 칸은 오늘 작업 시작한 품목이 있을 때만 보임(품목을 뺐는데 빈 배합·금속 일지가 남아 「입력 필요」로 뜨던 문제). 원래 함수는 감싸기만 함. */
(function () {
  if (!window.FIELD_APP) return;
  const st = document.createElement('style');
  st.textContent = '#fld .fbr-hlogo{height:26px;width:auto;vertical-align:-6px;margin-right:6px;background:#fff;border-radius:7px;padding:2px 4px}'
    + '#fld .fbr{display:flex;align-items:center;gap:14px;background:#fff;border-radius:16px;padding:12px 16px;margin:0 0 12px;box-shadow:0 3px 0 rgba(0,0,0,.18)}'
    + '#fld .fbr-logo{height:64px;width:auto;flex:none}'
    + '#fld .fbr-t{flex:1;min-width:0;display:flex;flex-direction:column;gap:2px}'
    + '#fld .fbr-t b{font-size:26px;font-weight:900;color:#7A4A23;letter-spacing:-.5px;line-height:1.15;white-space:nowrap}'
    + '#fld .fbr-t span{font-size:15px;font-weight:700;color:#0F766E;white-space:nowrap}'
    + '#fld .fbr-who{flex:none;display:flex;flex-direction:column;align-items:center;justify-content:center;border:3px solid #B42318;color:#B42318;border-radius:12px;padding:4px 12px;transform:rotate(-3deg);line-height:1.15}'
    + '#fld .fbr-who small{font-size:12px;font-weight:800;letter-spacing:1px;color:#B42318!important}#fld .fbr-who b{font-size:22px;font-weight:900;white-space:nowrap;color:#B42318!important}#fld .fbr-t b{color:#7A4A23!important}#fld .fbr-t span{color:#0F766E!important}'
    + '#fld .fbr-mark{height:72px;width:72px;flex:none}'
    + '@media (max-width:520px){#fld .fbr{gap:8px;padding:10px}#fld .fbr-logo{height:48px}#fld .fbr-mark{height:54px;width:54px}#fld .fbr-t b{font-size:21px}#fld .fbr-t span{font-size:12px}#fld .fbr-who b{font-size:17px}}';
  document.head.appendChild(st);
  const _head = fldHead;
  fldHead = function () { const h = _head.apply(this, arguments); return h.replace('🍞 생산실', '<img class="fbr-hlogo" src="brand_logo.png" alt="">생산실'); };
  const _home = fldHomeHtml;
  fldHomeHtml = function () { let h = _home.apply(this, arguments);
    try {
      /* 오늘 작업 시작한 품목이 없으면 「일지 작성 완료」 칸 숨김 */
      const started = /class="fsf-c done[^"]*" data-f="ws"/.test(h), a = h.indexOf('<div class="fld-card"><b>✍ 일지 작성 완료</b>');
      if (!started && a >= 0) { const e = h.indexOf('<div class="fld-auto">', a); h = e < 0 ? h.slice(0, a) : h.slice(0, a) + h.slice(e); }
      let wk = ''; try { wk = fldWk() || ''; } catch (er) {}
      const br = '<div class="fbr"><img class="fbr-logo" src="brand_logo.png" alt="빵을그리다"><div class="fbr-t"><b>빵을그리다</b><span>HACCP 인증 제2022-3-1013호</span></div>'
        + (wk ? '<div class="fbr-who"><small>기록 책임자</small><b>' + esc(wk) + '</b></div>' : '')
        + '<img class="fbr-mark" src="haccp_mark.png" alt="HACCP"></div>';
      h = br + h;
    } catch (e) {}
    return h; };
})();


/* ══ ↺ 초기화 버튼 (2026-10-22 Aside, 사용자 「일지 작성할 때 이전 기록이 남아서 화면이 이상해 — 초기화 버튼」) ══
   - 위 제목줄(뒤로 · 생산실 · 👤 사이)에 「↺ 초기화」. 첫 화면에서는 안 보이고, 일지를 쓰는 화면에서만 보인다.
   - 누르면 화면에 남아 있던 것(고른 공정·품목·측정 단계, 입력 중이던 숫자, 찾기 글자, 열린 품목 목록, 다른 날짜 보기)을 모두 비우고 첫 화면을 새로 그린다.
   - 저장된 일지·생산 기록·작업자 이름(👤)은 지우지 않는다. 화면만 처음 상태로.
   - 숫자를 입력하던 중이면 한 번 묻는다. 원래 함수는 감싸기만 함. */
(function () {
  if (!window.FIELD_APP) return;
  const st = document.createElement('style');
  st.textContent = '.fld-top .fb.frst{background:rgba(255,255,255,.12);border-color:#FFA8A8;color:#fff}'
    + '@media (max-width:520px){.fld-top .fb.frst{padding-left:8px;padding-right:8px;font-size:15px}}';
  document.head.appendChild(st);
  const _head = fldHead;
  fldHead = function () { const h = _head.apply(this, arguments);
    const hide = FLD.step === 'home' ? ' style="visibility:hidden"' : '';
    return h.replace('<button class="fb who"', '<button type="button" class="fb frst" data-frst="1"' + hide + ' title="화면을 처음 상태로 (저장된 일지는 그대로)">↺ 초기화</button><button class="fb who"'); };
  const BASE = () => ({ open: true, step: 'home', type: '', code: '', name: '', mode: '', rowId: '', sec: 'rows', vals: {}, fi: 0, fields: [], busy: false, edit: false, cart: false, q: '', date: '' });
  window.fldReset = function () {
    const typing = (FLD.step === 'form' && FLD.typed && Object.keys(FLD.typed).length) || FLD.step === 'act' || FLD.step === 'qtyin';
    if (typing && !confirm('입력하던 숫자는 지워지고 첫 화면으로 돌아갑니다.\n이미 저장된 일지는 그대로 남습니다.\n\n초기화할까요?')) return;
    try { document.activeElement && document.activeElement.blur(); } catch (e) {}
    try { document.body.dispatchEvent(new PointerEvent('pointerdown', { bubbles: true })); } catch (e) {}   /* 열린 품목 목록 닫기 */
    Object.keys(FLD).forEach(k => { delete FLD[k]; });
    Object.assign(FLD, BASE());
    window.__fqBack = ''; window.__fq2Back = false;
    try { fieldRender(); } catch (e) {}
    const box = document.getElementById('fld'); if (box) box.scrollTop = 0; try { window.scrollTo(0, 0); } catch (e) {}
    try { toast('↺ 화면을 처음 상태로 되돌렸습니다 (저장된 일지는 그대로)'); } catch (e) {}
  };
  document.addEventListener('click', e => { const b = e.target.closest && e.target.closest('#fld [data-frst]'); if (!b) return; e.preventDefault(); e.stopPropagation(); fldReset(); }, true);
})();

/* ══ 첫 화면 키오스크식: 지금 누를 단계 하나만 보이기 (2026-10-22 Aside, 사용자 「몽블랑을 선택하면 다음 화면에 오븐 가열만, 나머지는 안 나오게, 키오스크처럼 눌러야 하는 것만」) ══
   - 오늘 품목을 시작했으면 첫 화면에는 「지금 할 차례」 카드(노랑) 하나만 크게 보인다. 끝난 단계·나중 단계·화살표·「일지 작성 완료」 칸은 숨긴다.
   - 모든 단계가 끝나면(지금 할 차례 없음) 예전처럼 전체 단계와 「일지 작성 완료」가 보인다.
   - 안전장치: 숨긴 단계에 ⏰ 확인 시각이 10분 안으로 다가왔거나 지났으면(예: 금속검출 2시간 확인) 그 카드는 같이 보인다.
   - 맨 아래 작은 「☰ 전체 단계 보기」로 잠깐 다 펼칠 수 있다(앞 단계 기록을 고칠 때). 다른 버튼을 누르면 다시 한 단계만 보기로 돌아간다. 원래 함수는 감싸기만 함. */
(function () {
  if (!window.FIELD_APP) return;
  const st = document.createElement('style');
  st.textContent = '#fld .fsf.kio>.fsf-ar{display:none}#fld .fsf.kio>.fsf-c:not(.now):not(.kdue){display:none}'
    + '#fld .fsf.kio>.fsf-c.now{min-height:150px}#fld .fsf.kio>.fsf-c.now .t b{font-size:30px}#fld .fsf.kio>.fsf-c.now .n{width:66px;height:66px;font-size:36px}'
    + '#fld .fsf.kio>.fsf-c.kdue{margin-top:12px;border-color:#E8590C}'
    + '#fld .fkall{display:block;width:auto;min-height:48px;margin:6px auto 12px;padding:6px 22px;font-size:16px;font-weight:700;border-radius:99px;border:2px dashed #C9B79F;background:transparent;color:#C9B79F;cursor:pointer}';
  document.head.appendChild(st);
  window.__fkAll = false;
  const _home = fldHomeHtml;
  fldHomeHtml = function () { const h = _home.apply(this, arguments);
    try {
      const t = document.createElement('template'); t.innerHTML = h;
      const f = t.content.querySelector('.fsf'), now = f && f.querySelector('.fsf-c.now');
      if (!f || !now) return h;
      if (!window.__fkAll) {
        f.classList.add('kio');
        const d0 = new Date(), cur = d0.getHours() * 60 + d0.getMinutes();
        f.querySelectorAll('.fsf-c:not(.now)').forEach(c => { const d = c.querySelector('small.due'); if (!d) return;
          const ms = [...d.textContent.matchAll(/(\d{1,2}):(\d{2})까지/g)].map(m => Number(m[1]) * 60 + Number(m[2]));
          if (ms.some(m => m - cur <= 10)) c.classList.add('kdue'); });
        t.content.querySelectorAll('.fld-card').forEach(c => { const b = c.querySelector('b'); if (b && /일지 작성 완료/.test(b.textContent)) c.remove(); });
      }
      const btn = document.createElement('button'); btn.type = 'button'; btn.className = 'fkall'; btn.setAttribute('data-fkall', '1');
      btn.textContent = window.__fkAll ? '▲ 지금 할 단계만 보기' : '☰ 전체 단계 보기';
      f.after(btn);
      return t.innerHTML;
    } catch (e) { return h; } };
  document.addEventListener('click', e => { const el = e.target.closest && e.target.closest('#fld [data-fkall]');
    if (el) { e.preventDefault(); e.stopPropagation(); window.__fkAll = !window.__fkAll; try { fieldRender(); } catch (er) {} return; }
    if (e.target.closest && e.target.closest('#fld [data-f], #fld [data-fgo], #fld [data-frst]')) window.__fkAll = false; }, true);
})();

/* ══ 오븐 화면 정리: 시작·2시간·종료 칸 그림 빼고 같은 높이에 맞춤 + 「오늘 기록」을 표로 (2026-10-22 Aside, 사용자 「이모티콘 빼고 시작·2시간·종료가 같은 위치에」 「오늘 기록을 제품명·시작·종료·온도·시간·품온 표로」) ══
   - 세 칸: 🟢·⏱·🏁 그림을 숨기고, 이름 → 시각 → 값 줄이 세 칸 모두 같은 높이에 오게 고정.
   - 오븐 「오늘 기록」: 표(제품명 | 시작 | (2시간) | 종료 | 온도 | 시간 | 품온). 2시간 열은 2시간 측정 줄이 있을 때만. 줄을 누르면 예전처럼 고치기. 기준 이탈 줄은 빨강.
   - 다른 공정(급냉·배합·금속)의 기록 목록은 그대로. 원래 함수는 감싸기만 함. */
(function () {
  if (!window.FIELD_APP) return;
  const st = document.createElement('style');
  st.textContent = '#fld .fov3 .ft.big>i{display:none!important}'
    + '#fld .fov3 .ft.big{justify-content:flex-start!important;padding-top:18px}'
    + '#fld .fov3 .ft.big>b{display:flex;align-items:center;justify-content:center;min-height:34px;margin:0}'
    + '#fld .fov3 .ft.big .tm{display:flex;align-items:center;justify-content:center;height:52px;font-size:34px}#fld .fov3 .ft.big .tm.ph{font-size:18px}#fld .fov3 .mid .tm{font-size:34px}'
    + '#fld .fov3 .ft.big .vv{display:block;min-height:2.8em}'
    + '@media (max-width:620px){#fld .fov3 .ft.big .tm,#fld .fov3 .mid .tm{font-size:26px;height:42px}#fld .fov3 .ft.big .tm.ph{font-size:16px}}'
    + '#fld .fovt-w{background:#fff;border-radius:14px;overflow-x:auto;margin:4px 0 14px;box-shadow:0 2px 0 rgba(0,0,0,.15)}'
    + '#fld table.fovt{width:100%;border-collapse:collapse;table-layout:auto;color:#1F2328}'
    + '#fld table.fovt th{background:#495057;color:#fff;font-size:16px;font-weight:800;padding:10px 6px;text-align:center;white-space:nowrap}'
    + '#fld table.fovt td{font-size:19px;font-weight:700;padding:14px 6px;text-align:center;border-top:1px solid #DEE2E6;white-space:nowrap}'
    + '#fld table.fovt td.nm{text-align:left;padding-left:12px;white-space:normal;word-break:keep-all}'
    + '#fld table.fovt td.em{color:#ADB5BD;font-weight:600}'
    + '#fld table.fovt tbody tr{cursor:pointer}#fld table.fovt tbody tr:active{background:#FFF3BF}'
    + '#fld table.fovt tr.bad td{background:#FFF5F5;color:#C92A2A}#fld table.fovt tr.badm td{background:#FFF5F5;color:#C92A2A;font-size:15px;text-align:left;padding:4px 12px 10px;border-top:0;white-space:normal}'
    + '@media (max-width:620px){#fld table.fovt th{font-size:14px;padding:8px 2px}#fld table.fovt td{font-size:16px;padding:12px 2px}#fld table.fovt td.nm{padding-left:8px}}'
    + '@media (max-width:420px){#fld table.fovt th{font-size:12px}#fld table.fovt td{font-size:14px}}';
  document.head.appendChild(st);
  const _rec = fldRecHtml;
  fldRecHtml = function (g, key) {
    if (!g || g.type !== 'oven') return _rec.apply(this, arguments);
    try {
      const D = fldD();
      const rows = (g.rows || []).filter(r => !key || r.code === key).filter(r => fldAny(r, ['time', 'temp']));
      if (!rows.length) return '';
      const kind = r => r.tag === '시작' ? 's' : r.tag === '종료' ? 'e' : 'm';
      const ord = { s: 0, m: 1, e: 2 };
      rows.sort((a, b) => String(a.name).localeCompare(String(b.name), 'ko') || (ccpMin(a.time) ?? 9999) - (ccpMin(b.time) ?? 9999) || ord[kind(a)] - ord[kind(b)]);
      const hasMid = rows.some(r => kind(r) === 'm');
      const cell = (on, v) => on ? '<td>' + esc(v || '--:--') + '</td>' : '<td class="em">·</td>';
      const n = v => (v === '' || v == null) ? '—' : esc(v);
      const cols = hasMid ? 7 : 6;
      const body = rows.map(r => { const k = kind(r), b = ccpRowState('oven', 'rows', r, D).bad;
        return '<tr class="' + (b.length ? 'bad' : '') + '" data-f="editrow" data-id="' + esc(r.id) + '"><td class="nm">' + esc(fldShort(r.name)) + '</td>'
          + cell(k === 's', r.time) + (hasMid ? cell(k === 'm', r.time) : '') + cell(k === 'e', r.time)
          + '<td>' + n(r.temp) + '℃</td><td>' + n(r.min) + '분</td><td>' + n(r.core) + '℃</td></tr>'
          + (b.length ? '<tr class="badm" data-f="editrow" data-id="' + esc(r.id) + '"><td colspan="' + cols + '">⚠ 기준 벗어남 — ' + esc(b.join(', ')) + '</td></tr>' : ''); }).join('');
      return '<h2 class="fld-h2">오늘 기록</h2><div class="fovt-w"><table class="fovt"><thead><tr><th>제품명</th><th>시작</th>' + (hasMid ? '<th>2시간</th>' : '') + '<th>종료</th><th>온도</th><th>시간</th><th>품온</th></tr></thead><tbody>' + body + '</tbody></table></div>';
    } catch (e) { return _rec.apply(this, arguments); } };
})();

/* ══ 「빵을그리다」를 누르면 ① 작업 시작으로 (2026-10-22 Aside, 사용자 「빵을그리다를 누르면 1단계로 돌아가게」) ══
   - 첫 화면 맨 위 빵을그리다 카드, 또는 어느 화면에서든 제목줄의 로고·「생산실」을 누르면 ① 작업 시작(품목 고르기) 화면으로 간다.
   - 화면에 남아 있던 상태(고른 공정·품목·입력 중 숫자)는 비운다. 숫자를 입력하던 중이면 한 번 묻는다. 저장된 일지는 그대로. */
(function () {
  if (!window.FIELD_APP) return;
  const st = document.createElement('style');
  st.textContent = '#fld .fbr,#fld .fld-top .fld-tt{cursor:pointer;-webkit-tap-highlight-color:transparent}#fld .fbr:active{transform:scale(.99);background:#FFF8EE}#fld .fld-top .fld-tt:active{opacity:.6}';
  document.head.appendChild(st);
  const BASE = () => ({ open: true, step: 'ws', type: '', code: '', name: '', mode: '', rowId: '', sec: 'rows', vals: {}, fi: 0, fields: [], busy: false, edit: false, cart: false, q: '', date: '' });
  window.fldGoStart = function () {
    const typing = (FLD.step === 'form' && FLD.typed && Object.keys(FLD.typed).length) || FLD.step === 'act' || FLD.step === 'qtyin';
    if (typing && !confirm('입력하던 숫자는 지워지고 ① 작업 시작으로 돌아갑니다.\n이미 저장된 일지는 그대로 남습니다.\n\n돌아갈까요?')) return;
    try { document.activeElement && document.activeElement.blur(); } catch (e) {}
    try { document.body.dispatchEvent(new PointerEvent('pointerdown', { bubbles: true })); } catch (e) {}
    Object.keys(FLD).forEach(k => { delete FLD[k]; });
    Object.assign(FLD, BASE());
    window.__fqBack = ''; window.__fq2Back = false; window.__fkAll = false;
    try { fieldRender(); } catch (e) {}
    const box = document.getElementById('fld'); if (box) box.scrollTop = 0; try { window.scrollTo(0, 0); } catch (e) {}
  };
  window.fldReloadHome = function () { /* v048 (12/23 이혜영 상무님 「로고나 제목을 누르면 자동 새로고침」): 로고·제목 = 최신 판 다시 받고 첫 화면 */ try { const typing = (FLD.step === 'form' && FLD.typed && Object.keys(FLD.typed).length) || FLD.step === 'act' || FLD.step === 'qtyin'; if (typing && !confirm('입력하던 숫자는 지워지고 새로고침해 첫 화면으로 돌아갑니다.\n이미 저장된 일지는 그대로 남습니다.\n\n새로고침할까요?')) return; } catch (x) {} try { document.body.style.opacity = '.5'; } catch (x) {} location.reload(); };
document.addEventListener('click', e => { const b = e.target.closest && e.target.closest('#fld .fbr, #fld .fld-top .fld-tt'); if (!b || e.target.closest('.fhd-ar')) return; e.preventDefault(); e.stopPropagation(); fldReloadHome(); }, true);
})();

/* ══ 한 일지 = 한 페이지: 위 「시작 · 2시간 · 종료」 3칸, 아래 「설정값」 (2026-10-22 Aside, 사용자 「태블릿 작업영역 페이지가 매 작업마다 넘어가는데, 시작·2시간·종료는 상단, 하단에 설정값, 하나의 일지가 1페이지로」) ══
   - 오븐·급냉·배합: 품목 목록 화면을 건너뛰고 바로 그 일지 한 페이지로. 품목이 여럿이면 위에 품목 버튼(완료 ✓)으로 바꿈. 「뒤로」는 첫 화면으로.
   - 3칸 아래 「설정값」 판: 다음에 누를 칸(시작/종료, 넣음/꺼냄, 배합/소진, 점검)에 들어갈 값을 미리 보여 줌(지금 기록 → 오늘 같은 품목 값 → 최근 7일 평균). −/＋로 맞추고, 숫자를 누르면 숫자판.
   - 칸을 누르면 확인 창 없이 지금 시각 + 설정값으로 바로 저장(저장은 원래 fldSave 그대로: 기준 이탈 경고·개선조치 포함). 이미 저장된 칸을 누르면 고치기 화면.
   - 오븐 종료: 「사이 2시간 측정 줄 자동」 체크(기본 켜짐)를 설정값 판에 둠. 시작 뒤 10분 안에 종료를 누르면 한 번 묻는다(잘못 누름 방지).
   - 금속: 작업 전·후 점검/제품 확인의 O·X를 설정값 판에서 바꿈(기본 정상), 제품이 여럿이면 판 안에서 고름. 통과량·검출량은 그대로.
   - 이 블록을 지우면 이전(확인 창 방식)으로 돌아감. 되돌리기 기준 커밋 7be7c3b. */
(function () {
  if (!window.FIELD_APP) return;
  const st = document.createElement('style');
  st.textContent = '#fld .fpv{background:#fff;border-radius:16px;padding:12px 14px 14px;margin:0 0 14px;box-shadow:0 2px 0 rgba(0,0,0,.15);color:#1F2328}'
    + '#fld .fpv-hd{display:flex;align-items:baseline;gap:10px;margin:0 0 10px;flex-wrap:wrap}#fld .fpv-hd b{font-size:21px;font-weight:900}#fld .fpv-hd span{font-size:16px;font-weight:700;color:#495057}'
    + '#fld .fpv-g{display:grid;grid-template-columns:repeat(var(--n,3),1fr);gap:10px}'
    + '#fld .fpv-f{background:#F1F3F5;border:2px solid #CED4DA;border-radius:14px;padding:8px 8px 10px;text-align:center;min-width:0}#fld .fpv-f.bad{background:#FFF5F5;border-color:#FA5252}'
    + '#fld .fpv-f small{display:block;font-size:16px;font-weight:800;color:#495057;word-break:keep-all;line-height:1.25;min-height:1.25em}'
    + '#fld .fov3{grid-template-columns:minmax(0,1fr) auto minmax(0,1fr) auto minmax(0,1fr)!important}@media (max-width:620px){#fld .fov3{grid-template-columns:repeat(3,minmax(0,1fr))!important}}'
    + '#fld .fpv-r{display:flex;align-items:center;justify-content:center;gap:10px;margin:4px 0 6px}#fld .fpv-f>.v{display:block;margin:4px 0 2px}'
    + '#fld .fpv-r button{flex:1;max-width:96px;height:56px;border-radius:12px;border:2px solid #ADB5BD;background:#fff;font-size:30px;font-weight:900;color:#1F2328;cursor:pointer;line-height:1;padding:0}#fld .fpv-r button:active{background:#FFF3BF}'
    + '#fld .fpv-f .v{font-size:40px;font-weight:900;cursor:pointer;white-space:nowrap;line-height:1.1;text-decoration:underline dotted #ADB5BD 2px;text-underline-offset:6px}#fld .fpv-f .v i{font-style:normal;font-size:18px;font-weight:800;color:#495057;margin-left:2px}#fld .fpv-f.bad .v{color:#C92A2A}'
    + '#fld .fpv-f .l{display:block;font-size:14px;font-weight:700;color:#6c757d;word-break:keep-all}#fld .fpv-f.bad .l{color:#C92A2A}'
    + '#fld .fpv-ox{display:flex;gap:6px;margin-top:6px}#fld .fpv-ox button{flex:1;min-width:0;min-height:54px;border-radius:12px;border:2px solid #CED4DA;background:#fff;font-size:15px;font-weight:800;color:#868E96;cursor:pointer;white-space:nowrap;letter-spacing:-.3px;padding:2px}'
    + '#fld .fpv-ox button.on{background:#1F2328;border-color:#1F2328;color:#fff}#fld .fpv-ox button.on.b{background:#C92A2A;border-color:#C92A2A}'
    + '#fld .fpv-2h{display:flex;align-items:center;gap:10px;margin-top:10px;padding:10px 12px;border-radius:12px;background:#F8F9FA;border:2px solid #DEE2E6;font-size:17px;font-weight:800;cursor:pointer;word-break:keep-all}#fld .fpv-2h input{width:28px;height:28px;flex:none}'
    + '#fld .fpv-info{margin:0 0 10px;padding:10px 12px;border-radius:12px;background:#F8F9FA;border:2px solid #DEE2E6;font-size:18px;font-weight:800;text-align:center}#fld .fpv-info.bad{background:#FFF5F5;border-color:#FFC9C9;color:#C92A2A}'
    + '#fld .fpv-done{display:flex;align-items:center;justify-content:space-between;gap:10px;flex-wrap:wrap;font-size:20px;font-weight:900;color:#2B8A3E}'
    + '#fld .fpv-done button,#fld .fpv-pk button{min-height:54px;padding:6px 16px;border-radius:12px;border:2px solid #CED4DA;background:#F1F3F5;font-size:17px;font-weight:800;color:#1F2328;cursor:pointer}'
    + '#fld .fpv-pk{display:flex;flex-wrap:wrap;gap:8px;margin:0 0 12px}#fld .fpv-pk button.on{background:#fff;border-color:#fff;color:#1F2328;box-shadow:0 0 0 3px #F59E0B}#fld .fpv-pk button.ok{color:#2B8A3E}'
    + '#fld .fpv .fpv-pk{margin:0 0 10px}#fld .fpv .fpv-pk button.on{background:#1F2328;border-color:#1F2328;color:#fff;box-shadow:none}'
    + '@media (max-width:620px){#fld .fpv-g{gap:6px}#fld .fpv-r{gap:6px}#fld .fpv-r button{height:48px;font-size:24px}#fld .fpv-f .v{font-size:28px}#fld .fpv-f .v i{font-size:14px}#fld .fpv-f small{font-size:14px}#fld .fpv-hd b{font-size:18px}#fld .fpv-hd span{font-size:14px}}';
  document.head.appendChild(st);
  const T3 = { oven: 1, freeze: 1, mix: 1 };
  const mm = t => { const m = /^(\d{1,2}):(\d{2})$/.exec(String(t || '')); return m ? +m[1] * 60 + +m[2] : null; };
  const hm = n => String(Math.floor(n / 60) % 24).padStart(2, '0') + ':' + String(((n % 60) + 60) % 60).padStart(2, '0');
  const rowsOf = (type, key) => { const g = fldLog(type); if (!g) return []; return (g.rows || []).filter(r => type === 'mix' ? r.name === key : r.code === key); };
  const fieldsOf = (type, mode, name) => { const sv = FLD.name; try { FLD.name = name; return fldFieldsFor(type, mode) || []; } catch (e) { return []; } finally { FLD.name = sv; } };
  /* 지금 이 일지에서 다음에 누를 칸 */
  const state = () => { const type = FLD.type, g = fldLog(type); if (!g) return null;
    if (type === 'oven') { const rs = rowsOf('oven', FLD.code), s = rs.find(r => r.tag === '시작' && r.time), e = rs.find(r => r.tag === '종료' && r.time);
      return { type, code: FLD.code, name: FLD.name, mode: !s ? '시작' : !e ? '종료' : '', s, e }; }
    if (type === 'freeze') { const rs = rowsOf('freeze', FLD.code), open = [...rs].reverse().find(r => r.t1 && !r.t2), done = rs.filter(r => r.t1 && r.t2);
      return { type, code: FLD.code, name: FLD.name, mode: open ? 'out' : 'in', open, again: !open && done.length > 0 }; }
    if (type === 'mix') { const rs = rowsOf('mix', FLD.code), open = [...rs].reverse().find(r => r.start && !r.end), done = rs.filter(r => r.start && r.end);
      return { type, code: FLD.code, name: FLD.name, mode: open ? 'end' : 'start', open, again: !open && done.length > 0 }; }
    if (type === 'metal') { const pre = (g.rows || []).find(r => r.kind === 'pre' && r.time), post = (g.rows || []).find(r => r.kind === 'post' && r.time);
      return { type, mode: !pre ? 'pre' : post ? '' : 'item', pre, post }; }
    return null; };
  /* 설정값 (화면에 남겨 두고 −/＋로 바꿈) */
  let P = null;
  const metalProd = () => { const ps = fldProds('metal'); if (P && P.mp && ps.some(p => p.code === P.mp)) return ps.find(p => p.code === P.mp); return ps[0] || null; };
  const defv = (type, mode, code, name, row) => { const V = {}; fieldsOf(type, mode, name).forEach(x => { if (x.k === 'time') return; if (x.k === 'ox') { V[x.f] = x.good; return; }
      let v = row && row[x.f] !== '' && row[x.f] != null ? String(row[x.f]) : '';
      if (!v && type === 'oven') { const last = [...rowsOf('oven', code)].reverse().find(r => r[x.f] !== '' && r[x.f] != null && r[x.f] !== '-' && r.time); if (last) v = String(last[x.f]); }
      if (!v) { try { const a = fldAvg7(type, x.f, name); if (a) v = String(a.v); } catch (e) {} }
      if (x.neg) v = v.replace(/^-/, ''); V[x.f] = v; }); return V; };
  const panelFor = S => { const key = [fldD(), S.type, S.code || '', S.mode].join('|');
    if (!P || P.key !== key) { let row = null; try { if (S.type === 'oven') row = rowsOf('oven', S.code).find(r => r.tag === S.mode) || null; else if (S.type === 'freeze' && S.mode === 'out') row = S.open; } catch (e) {}
      const mp = P && P.mp; P = { key, v: defv(S.type, S.mode, S.code, S.name, row), c2h: true, mp }; }
    return P; };
  const valsFor = (type, mode, code, name, row) => { const d = defv(type, mode, code, name, row), out = {}; Object.keys(d).forEach(f => { out[f] = P && P.v && P.v[f] !== undefined && P.v[f] !== '' ? P.v[f] : d[f]; }); return out; };
  /* 기준 벗어남 표시용 (그 칸만 넣은 줄로 판정) */
  const badOf = (type, mode, name, x, V, extra) => { try { const r = Object.assign({ name, code: FLD.code, kind: mode, tag: mode }, extra || {}); fieldsOf(type, mode, name).forEach(y => { if (y.k !== 'time') r[y.f] = ''; });
      r[x.f] = x.neg && V[x.f] !== '' ? '-' + V[x.f] : V[x.f]; if (r[x.f] === '' || r[x.f] == null) return false; return ccpRowState(type, 'rows', r, fldD()).bad.filter(b => !/시간 ?초과|소진|시각/.test(b)).length > 0; } catch (e) { return false; } };
  const TITLE = { 시작: '시작 측정', 종료: '종료 측정', in: '넣을 때', out: '꺼낼 때', start: '배합할 때', end: '다 쓸 때', pre: '작업 전 점검', item: '제품 확인', post: '작업 후 점검' };
  const panelHtml = S => {
    if (!S) return '';
    if (!S.mode) { let nx = ''; if (S.type === 'oven') { const o = fldProds('oven').find(p => p.code !== S.code && !rowsOf('oven', p.code).some(r => r.tag === '종료' && r.time)); if (o) nx = '<button type="button" data-fpv="item" data-c="' + esc(o.code) + '">다음 품목: ' + esc(fldShort(o.name)) + ' ›</button>'; }
      return '<div class="fpv"><div class="fpv-done"><span>✓ ' + esc(S.type === 'metal' ? '금속검출' : fldShort(S.name)) + ' ' + esc(CCP_TYPES[S.type].short) + ' 일지 완료</span>' + nx + '</div></div>'; }
    const Pn = panelFor(S); let name = S.name, extra = null;
    let mprod = ''; if (S.type === 'metal' && S.mode === 'item') { const ps = fldProds('metal'), mp = metalProd(); name = mp ? mp.name : '';
      if (ps.length > 1) mprod = '<div class="fpv-pk">' + ps.map(p => '<button type="button" data-fpv="mprod" data-c="' + esc(p.code) + '" class="' + (mp && p.code === mp.code ? 'on' : '') + '">' + esc(fldShort(p.name)) + '</button>').join('') + '</div>'; }
    if (S.type === 'metal' && S.mode !== 'item') name = S.mode === 'pre' ? '작업 전' : '작업 후';
    const fs = fieldsOf(S.type, S.mode, name).filter(x => x.k !== 'time'); const V = Pn.v;
    fs.forEach(x => { if (V[x.f] === undefined) { const d = defv(S.type, S.mode, S.code, name, null); V[x.f] = d[x.f]; } });
    if (S.type === 'freeze' && S.mode === 'out' && S.open) extra = { t1: S.open.t1, v1: S.open.v1 };
    let info = '';
    if (S.type === 'freeze' && S.mode === 'out' && S.open) { const L = (() => { try { return ccpLimAt(fldD()).frz || [60, 1440]; } catch (e) { return [60, 1440]; } })(), el = (mm(fldHM()) - mm(S.open.t1) + 1440) % 1440, bad = el < L[0] || el > L[1];
      info = '<div class="fpv-info' + (bad ? ' bad' : '') + '">넣은 시각 ' + esc(S.open.t1) + ' → 지금까지 ' + (el < 60 ? el + '분' : Math.floor(el / 60) + '시간 ' + (el % 60) + '분') + (bad ? ' · 기준 ' + (L[0] / 60) + '~' + (L[1] / 60) + '시간' : ' ✓') + '</div>'; }
    if (S.type === 'mix' && S.mode === 'end' && S.open) { const el = (mm(fldHM()) - mm(S.open.start) + 1440) % 1440; info = '<div class="fpv-info' + (el > 120 && !(/마늘/.test(String(S.code || S.name || '')) && !/크림|빵|바게트/.test(String(S.code || S.name || ''))) ? ' bad' : '') + '">' + esc(S.open.start) + ' 배합 → 지금 ' + el + '분' + (el > 120 ? ' · 기준 2시간 이내' : ' ✓ 2시간 이내') + '</div>'; }
    const box = x => { if (x.k === 'ox') return '<div class="fpv-f"><small>' + esc(x.lb) + '</small><div class="fpv-ox">'
        + ['O', 'X'].map(o => '<button type="button" data-fpv="ox" data-k="' + x.f + '" data-v="' + o + '" class="' + (V[x.f] === o ? 'on' + (o !== x.good ? ' b' : '') : '') + '">' + esc(o === 'O' ? x.yes : x.no) + '</button>').join('') + '</div></div>';
      const bad = badOf(S.type, S.mode, name, x, V, extra), v = V[x.f];
      return '<div class="fpv-f' + (bad ? ' bad' : '') + '"><small>' + esc(x.lb) + '</small><span class="v" data-fpv="kp" data-k="' + x.f + '">' + (x.neg && v ? '−' : '') + esc(v || '—') + '<i>' + esc(x.u || '') + '</i></span><div class="fpv-r"><button type="button" data-fpv="dn" data-k="' + x.f + '">−</button><button type="button" data-fpv="up" data-k="' + x.f + '">＋</button></div>' + (x.lim ? '<span class="l">기준 ' + esc(x.lim) + '</span>' : '') + '</div>'; };
    let h2 = ''; if (S.type === 'oven' && S.mode === '종료' && S.s) { const sM = mm(S.s.time), eM = mm(fldHM()), have = rowsOf('oven', S.code).filter(r => r.tag !== '시작' && r.tag !== '종료' && r.time).map(r => mm(r.time)), sl = [];
      for (let t = sM + 120; eM != null && sM != null && t < eM; t += 120) if (!have.some(q => Math.abs(q - t) <= 30)) sl.push(hm(t));
      h2 = '<label class="fpv-2h"><input type="checkbox" data-fpv="c2h"' + (Pn.c2h ? ' checked' : '') + '> 사이 2시간 측정 줄 자동으로 만들기' + (sl.length ? ' (' + esc(sl.join(' · ')) + ')' : ' (지금 종료하면 해당 없음)') + '</label>'; }
    const n = fs.length ? Math.min(fs.length, fs.some(x => x.k === 'ox') ? (fs.length > 3 ? 3 : fs.length) : fs.length > 3 ? 2 : fs.length) : 1;
    return '<div class="fpv"><div class="fpv-hd"><b>설정값 · ' + esc((S.again ? '다음 배치 ' : '') + TITLE[S.mode]) + '</b><span>' + (fs.length ? (fs.some(x => x.k === 'num') ? '다르면 − ＋ 로 맞추고 위 칸을 누르세요' : '다르면 바꾸고 위 칸을 누르세요') : '위 칸을 누르면 지금 시각으로 저장') + '</span></div>'
      + mprod + info + (fs.length ? '<div class="fpv-g" style="--n:' + n + '">' + fs.map(box).join('') + '</div>' : '') + h2 + '</div>'; };
  /* 품목 버튼 (오븐·급냉·배합) */
  const doneOf = (type, code) => { const rs = rowsOf(type, code); if (type === 'oven') return rs.some(r => r.tag === '종료' && r.time); if (type === 'freeze') return rs.some(r => r.t2) && !rs.some(r => r.t1 && !r.t2); if (type === 'mix') return rs.some(r => r.end) && !rs.some(r => r.start && !r.end); return false; };
  const pickHtml = () => { const ps = fldProds(FLD.type); if (ps.length < 2) return ''; return '<div class="fpv-pk">' + ps.map(p => { const ok = doneOf(FLD.type, p.code); return '<button type="button" data-fpv="item" data-c="' + esc(p.code) + '" class="' + (p.code === FLD.code ? 'on' : '') + (ok ? ' ok' : '') + '">' + esc(fldShort(p.name)) + (ok ? ' ✓' : '') + '</button>'; }).join('') + '</div>'; };
  const choose = type => { const ps = fldProds(type); if (!ps.length) return null; return ps.find(p => p.code === FLD.code) || ps.find(p => !doneOf(type, p.code)) || ps[0]; };
  /* 그리기: 품목 목록 → 바로 일지 한 페이지, 3칸 아래에 설정값 판 */
  const _r = fieldRender;
  fieldRender = function () {
    try { if (FLD.open && FLD.step === 'type' && T3[FLD.type] && fldLog(FLD.type)) { const p = choose(FLD.type); if (p) { FLD.code = p.code; FLD.name = p.name; FLD.step = 'mode'; } } } catch (e) {}
    _r.apply(this, arguments);
    try { if (!FLD.open) return; const body = document.querySelector('#fld .fld-body'), g3 = body && body.querySelector('.fov3'); if (!g3) return;
      const isPage = (FLD.step === 'mode' && T3[FLD.type]) || (FLD.step === 'type' && FLD.type === 'metal'); if (!isPage) return;
      if (FLD.step === 'mode') { const pk = pickHtml(); if (pk) g3.insertAdjacentHTML('beforebegin', pk); }
      g3.insertAdjacentHTML('afterend', panelHtml(state()));
      try { fldFit(); } catch (e) {} } catch (e) {} };
  /* 저장: 확인 창 없이 지금 시각 + 설정값 */
  const save = (type, mode, code, name, row, sec, back, opt) => { const V = valsFor(type, mode, code, name, row);
    FLD.type = type; FLD.mode = mode; FLD.code = code; FLD.name = name; fldStartForm(row || null, sec || 'rows'); if (FLD.step !== 'form') return;
    const now = fldHM(); FLD.fields.forEach(x => { if (x.k === 'time') FLD.vals[x.f] = now; else if (V[x.f] !== '' && V[x.f] != null) FLD.vals[x.f] = String(V[x.f]); });
    if (type === 'oven') { window.__f2hDirect = !!(opt && opt.c2h); window.__fq2Back = true; } else window.__fqBack = back || 'mode';
    const no2h = type === 'oven' && mode === '종료' && !(opt && opt.c2h);
    P = null; fldSave(); if (FLD.step === 'form') window.__f2hDirect = false;
    if (no2h) [250, 500].forEach(ms => setTimeout(() => { const d = document.querySelector('.fwarn-bg.f2h'); if (d) d.remove(); }, ms)); };
  /* 숫자판으로 직접 입력 (원래 입력 화면, 그 칸부터) */
  const keypad = (type, mode, code, name, row, sec, back, f) => { const V = valsFor(type, mode, code, name, row);
    FLD.type = type; FLD.mode = mode; FLD.code = code; FLD.name = name; fldStartForm(row || null, sec || 'rows'); if (FLD.step !== 'form') return;
    FLD.fields.forEach((x, i) => { if (x.k !== 'time' && V[x.f] !== '' && V[x.f] != null) FLD.vals[x.f] = String(V[x.f]); if (x.f === f) FLD.fi = i; });
    if (type === 'oven') window.__fq2Back = true; else window.__fqBack = back || 'mode'; fieldRender(); };
  const edit = (type, mode, code, name, row, sec, back) => { FLD.type = type; FLD.mode = mode; FLD.code = code; FLD.name = name; if (type === 'oven') window.__fq2Back = true; else window.__fqBack = back || 'mode'; fldStartForm(row || null, sec || 'rows'); };
  /* 지금 누른 것이 어느 일지 칸인지 */
  const target = (S, mode) => { const type = S.type;
    if (type === 'oven') { const rs = rowsOf('oven', S.code), row = mode === '중간' ? null : rs.find(r => r.tag === mode) || null; return { type, mode, code: S.code, name: S.name, row, done: !!(row && row.time), back: 'mode' }; }
    if (type === 'freeze') { const tg = fldTarget('freeze', S.code, mode); return { type, mode, code: S.code, name: S.name, row: tg && tg.row, none: !tg || tg.none, back: 'mode' }; }
    if (type === 'mix') { if (mode === 'end') { const r = S.open; return { type, mode, code: S.code, name: S.name, row: r, none: !r, back: 'mode' }; } const tg = fldTarget('mix', S.code, 'start'); return { type, mode, code: S.code, name: S.name, row: tg && tg.row, back: 'mode' }; }
    if (type === 'metal') { if (mode === 'pre' || mode === 'post') { const tg = fldTarget('metal', mode, mode); const row = tg && tg.row; return { type, mode, code: mode, name: mode === 'pre' ? '작업 전' : '작업 후', row, done: !!(row && row.time), back: 'type' }; }
      const p = metalProd(); if (!p) return { none: 1, msg: '오늘 금속검출 품목이 없습니다 — 먼저 작업 시작' }; const tg = fldTarget('metal', p.code, 'item'); return { type, mode: 'item', code: p.code, name: p.name, row: tg && tg.row, back: 'type' }; }
    return null; };
  const press = (S, mode) => { const t = target(S, mode); if (!t) return; if (t.none) { if (t.msg) toast(t.msg); return; }
    if (t.done) return edit(t.type, t.mode, t.code, t.name, t.row, 'rows', t.back);
    if (t.type === 'oven' && mode !== '시작' && !(S.s && S.s.time)) { toast('먼저 「시작 측정」을 누르세요'); return; }
    if (t.type === 'oven' && mode === '종료') { const el = (mm(fldHM()) - mm(S.s.time) + 1440) % 1440; if (el < 10 && !confirm(fldShort(t.name) + ' — 시작(' + S.s.time + ')한 지 ' + el + '분밖에 안 됐습니다.\n지금 종료로 저장할까요?')) return; }
    save(t.type, t.mode, t.code, t.name, t.row, 'rows', t.back, { c2h: !P || P.c2h !== false }); };
  /* 누르기 (기존 확인 창보다 먼저 받음) */
  window.addEventListener('click', ev => { const el = ev.target.closest && ev.target.closest('#fld [data-fpv], #fld .fov3 [data-fq2], #fld .fov3 [data-fq3], #fld .fov3 .mid[data-m="중간"], #fld .fld-top [data-f="back"]'); if (!el || !FLD.open) return;
    if (el.matches('[data-f="back"]')) { if (FLD.step === 'mode' && T3[FLD.type]) { ev.preventDefault(); ev.stopImmediatePropagation(); P = null; FLD.step = 'home'; fieldRender(); } return; }
    const S = state(); if (!S) return;
    if (el.dataset.fpv === 'c2h') { if (P) P.c2h = el.checked; return; }
    ev.preventDefault(); ev.stopImmediatePropagation();
    const a = el.dataset.fpv;
    if (a === 'item') { const p = fldProds(FLD.type).find(x => x.code === el.dataset.c); if (p) { FLD.code = p.code; FLD.name = p.name; P = null; } return fieldRender(); }
    if (a === 'mprod') { if (P) P.mp = el.dataset.c; else P = { key: '', v: {}, mp: el.dataset.c }; return fieldRender(); }
    if (a === 'ox') { if (P) P.v[el.dataset.k] = el.dataset.v; return fieldRender(); }
    if (a === 'up' || a === 'dn') { if (!P) return; const k = el.dataset.k, fx = fieldsOf(S.type, S.mode, S.name).find(x => x.f === k) || {}; let v = parseFloat(P.v[k]); if (!isFinite(v)) v = 0;
      let d = a === 'up' ? 1 : -1; if (fx.neg) d = -d; v = Math.round((v + d) * 10) / 10; if (v < 0) v = 0; P.v[k] = String(v); return fieldRender(); }
    if (a === 'kp') { const t = target(S, S.mode); if (!t || t.none) return; return keypad(t.type, t.mode, t.code, t.name, t.row, 'rows', t.back, el.dataset.k); }
    if (el.dataset.fq2) return press(S, el.dataset.fq2);
    if (el.matches('.mid[data-m="중간"]')) { if (S.e && S.e.time) { toast('종료까지 저장됐습니다 — 2시간 측정은 아래 「오늘 기록」에서 고치세요'); return; } return press(S, '중간'); }
    if (el.dataset.fq3) { const [type, m] = el.dataset.fq3.split(':'); if (!m) return; if (type !== S.type) return;
      if (type === 'freeze' && m === 'in' && S.open) { toast('꺼냄을 먼저 누르세요 (' + S.open.t1 + ' 넣은 것)'); return; }
      if (type === 'mix' && m === 'start' && S.open) { toast('소진을 먼저 누르세요 (' + S.open.start + ' 배합한 것)'); return; }
      return press(S, m); } }, true);
})();

/* ══ 제목줄 가운데: 로고 | 날짜 | 생산실 크게 나눠 보이기 + 누르면 어느 화면에서든 첫 화면(홈)으로 (2026-10-22 Aside, 사용자 「가운데 생산실 빵을그리다 로고를 누르면 홈으로, 로고·날짜·생산실이 확실히 구분되게, 지금은 전체적으로 작아」) ══
   - 바로 앞 블록(「빵을그리다」를 누르면 ① 작업 시작)에서 제목줄만 홈으로 바꿈. 첫 화면 큰 빵을그리다 카드는 그대로 ① 작업 시작.
   - 화면 상태(고른 공정·품목·입력 중 숫자)만 비우고, 저장된 일지·작업자 이름은 그대로. 숫자 입력 중이면 한 번 묻는다. */
(function () {
  if (!window.FIELD_APP) return;
  const st = document.createElement('style');
  st.textContent = '#fld .fld-top .fld-tt.fhd{flex:1 1 auto;min-width:0;flex-direction:row;align-items:center;justify-content:center;gap:0;line-height:1.1}'
    + '#fld .fhd .fhd-lg{flex:none;display:flex;align-items:center;justify-content:center;height:66px;padding:4px 12px;background:#fff;border-radius:14px;opacity:1!important}#fld .fhd .fhd-lg img{height:58px;width:auto;display:block}'
    + '#fld .fhd .fhd-dt{flex:none;margin:0 0 0 14px;padding:10px 14px;border-radius:12px;background:rgba(255,255,255,.14);border:2px solid rgba(255,255,255,.4);font-size:26px!important;font-weight:800;opacity:1!important;color:#fff;white-space:nowrap}'
    + '#fld .fhd .fhd-dt em{color:#FFD43B;font-style:normal;font-weight:900;margin-left:4px}'
    + '#fld .fhd .fhd-nm{flex:none;margin-left:14px;padding-left:14px;border-left:3px solid rgba(255,255,255,.5);font-size:34px!important;font-weight:900;color:#fff;letter-spacing:1px;white-space:nowrap}'
    + '#fld .fhd .fhd-lg{padding:0!important;overflow:hidden;aspect-ratio:1/1;background:#FBF6F0!important}#fld .fhd .fhd-lg img{width:136%!important;height:136%!important;max-width:none;margin:-18%;flex:none}'
    + '#fld .fld-top .fld-tt.fhd:active{opacity:.6}#fld .fld-top{min-height:84px}#fld .fld-top .fb{min-height:54px;font-size:17px}'
    + '@media (max-height:700px) and (min-width:721px){#fld .fld-top{min-height:60px;padding-top:4px;padding-bottom:4px}#fld .fhd .fhd-lg{height:50px}#fld .fhd .fhd-lg img{height:42px}#fld .fhd .fhd-dt{font-size:21px!important;padding:6px 10px}#fld .fhd .fhd-nm{font-size:27px!important}#fld .fld-top .fb{min-height:46px}}'
    + '@media (max-width:720px){#fld .fld-top{min-height:60px}#fld .fhd .fhd-lg{height:46px;padding:3px 7px}#fld .fhd .fhd-lg img{height:38px}#fld .fhd .fhd-dt{font-size:17px!important;padding:6px 8px;margin-left:8px}#fld .fhd .fhd-nm{font-size:22px!important;margin-left:8px;padding-left:8px}#fld .fld-top .fb{min-height:46px;font-size:15px}}'
    + '@media (max-width:520px){#fld .fhd .fhd-lg{height:34px;padding:2px 5px;border-radius:8px}#fld .fhd .fhd-lg img{height:28px}#fld .fhd .fhd-dt{font-size:13px!important;padding:4px 6px;margin-left:6px}#fld .fhd .fhd-nm{font-size:16px!important;margin-left:6px;padding-left:6px;border-left-width:2px;letter-spacing:0}}'
    + '@media (max-width:400px){#fld .fhd .fhd-dt{display:none}}';
  document.head.appendChild(st);
  const _head = fldHead;
  fldHead = function () { const h = _head.apply(this, arguments);
    try { return h.replace(/<div class="fld-tt">([\s\S]*?)<\/div>/, (all, inner) => { const m = /<span>([\s\S]*?)<\/span>/.exec(inner); const dt = m ? m[1] : '';
        return '<div class="fld-tt fhd" role="button" title="첫 화면으로"><span class="fhd-lg"><img src="brand_logo.png" alt="빵을그리다"></span><span class="fhd-dt">' + dt + '</span><b class="fhd-nm">생산실</b></div>'; }); } catch (e) { return h; } };
  const BASE = () => ({ open: true, step: 'home', type: '', code: '', name: '', mode: '', rowId: '', sec: 'rows', vals: {}, fi: 0, fields: [], busy: false, edit: false, cart: false, q: '', date: '' });
  window.fldGoHome = function () {
    const typing = (FLD.step === 'form' && FLD.typed && Object.keys(FLD.typed).length) || FLD.step === 'act' || FLD.step === 'qtyin';
    if (typing && !confirm('입력하던 숫자는 지워지고 첫 화면으로 돌아갑니다.\n이미 저장된 일지는 그대로 남습니다.\n\n돌아갈까요?')) return;
    try { document.activeElement && document.activeElement.blur(); } catch (e) {}
    try { document.body.dispatchEvent(new PointerEvent('pointerdown', { bubbles: true })); } catch (e) {}
    document.querySelectorAll('.fwarn-bg').forEach(x => x.remove());
    Object.keys(FLD).forEach(k => { delete FLD[k]; }); Object.assign(FLD, BASE());
    window.__fqBack = ''; window.__fq2Back = false; window.__fkAll = false;
    try { fieldRender(); } catch (e) {}
    const box = document.getElementById('fld'); if (box) box.scrollTop = 0; try { window.scrollTo(0, 0); } catch (e) {} };
  window.addEventListener('click', e => { const b = e.target.closest && e.target.closest('#fld .fld-top .fld-tt'); if (!b || e.target.closest('.fhd-ar')) return; e.preventDefault(); e.stopImmediatePropagation(); fldReloadHome(); }, true);
})();

/* ══ ① 작업 시작(품목 고르기) 화면: 맨 위 「▶ 지금 만들 품목을 누르세요」 제목과 그 아래 설명 글 빼기 (2026-10-22 Aside, 사용자 「상단 지금 만들 품목을 누르세요, 그 아래 보조 설명도 모두 삭제, 텍스트는 최소화」) ══
   - 「오늘 시작한 품목」 상자도 「 — 잘못 넣었으면 빼세요」와 아래 설명(small)을 뺀다. ✕ 빼기를 누르면 확인 창이 그대로 뜨므로 안전 안내는 확인 창이 맡는다.
   - 화면에서 글만 뺀다. 품목 찾기 칸·품목 카드·✕ 빼기 버튼은 그대로. 이 블록을 지우면 원래대로. */
(function () {
  if (!window.FIELD_APP) return;
  const _wsMin = fldWsHtml;
  fldWsHtml = function () { let h = _wsMin(); try { h = String(h).replace(/<h1 class="fld-h">(?:(?!<\/h1>)[\s\S])*지금 만들 품목(?:(?!<\/h1>)[\s\S])*<\/h1>/, '').replace(/<p class="fld-p">(?:(?!<\/p>)[\s\S])*바로 생깁니다(?:(?!<\/p>)[\s\S])*<\/p>/, '').replace(' — 잘못 넣었으면 빼세요</b>', '</b>').replace(/(<div class="fwsdel">[\s\S]*?)<small>(?:(?!<\/small>)[\s\S])*<\/small>/, '$1'); } catch (e) {} return h; };
})();

/* ===== PC 화면 (넓은 화면 배치) — 2026-10-22 사용자 「생산실 일지 PC 버전으로도」 =====
   - 같은 주소·같은 기록. 넓은 화면(가로 1100px 이상) + 마우스인 PC에서만 켜짐. 태블릿·휴대폰·포스기(1024)는 그대로.
   - 왼쪽: 단계 목록(작업 시작~생산량)이 항상 보임, 지금 보는 단계는 흰색+파란 줄. 오른쪽: 지금 일지(원래 화면 그대로).
   - 키보드: 원래 앱에 이미 있음(숫자판 숫자·Backspace, Enter = 다음 칸, Esc = 뒤로). 여기서는 왼쪽 아래 안내만 보여 줌. 저장은 직접 누름.
   - 주소 끝 ?pc=1 이면 항상 PC 화면, ?pc=0 이면 끔(이 기기에 기억). 이 블록을 지우면 원래대로. */
(function () { if (!window.FIELD_APP) return;
  const KEY = 'fld_pc_mode';
  try { const q = new URLSearchParams(location.search).get('pc'); if (q === '1' || q === '0') localStorage.setItem(KEY, q); } catch (e) {}
  const pref = () => { try { return localStorage.getItem(KEY) || ''; } catch (e) { return ''; } };
  const wideFine = () => innerWidth >= 1100 && matchMedia('(pointer:fine)').matches;
  const isPC = () => { const p = pref(); if (p === '1') return innerWidth >= 900; if (p === '0') return false; return wideFine(); };
  const css = document.createElement('style'); css.id = 'fpc-css';
  css.textContent = ''
    + 'html body #fld.fpc .fld-body{display:grid!important;grid-template-columns:300px minmax(0,1fr);gap:22px;align-items:start;max-width:none!important;padding-left:18px;padding-right:22px}'
    + '#fld.fpc .fpc-main{min-width:0}'
    + '#fld.fpc .fpc-side{position:sticky;top:12px;display:flex;flex-direction:column;gap:10px;padding:14px;border-radius:18px;background:rgba(255,255,255,.06);border:1px solid #26365C}'
    + '#fld.fpc .fpc-br{display:flex;align-items:center;gap:10px;background:#fff;border-radius:14px;padding:10px 12px}'
    + '#fld.fpc .fpc-br img{width:46px;height:46px;object-fit:contain;border-radius:10px}'
    + '#fld.fpc .fpc-br b{display:block;font-size:19px;color:#7A4A23}#fld.fpc .fpc-br small{display:block;font-size:13px;color:#444;font-weight:700}'
    + '#fld.fpc .fpc-i{all:unset;box-sizing:border-box;cursor:pointer;display:grid;grid-template-columns:40px 1fr;align-items:center;gap:8px;padding:12px 12px;border-radius:14px;background:#EEF1F5;border:3px solid transparent;color:#1B1F27;min-height:72px}'
    + '#fld.fpc .fpc-i:hover{background:#fff}'
    + '#fld.fpc .fpc-i .n{font-size:26px;font-weight:800;color:#5A6476;text-align:center}'
    + '#fld.fpc .fpc-i b{display:block;font-size:19px;line-height:1.25}#fld.fpc .fpc-i b .tag{font-size:13px;margin-left:6px;color:#2B8A3E}'
    + '#fld.fpc .fpc-i small{display:block;font-size:14px;font-weight:600;color:#495057;margin-top:3px;word-break:keep-all;overflow-wrap:break-word}'
    + '#fld.fpc .fpc-i.done .n{color:#2B8A3E}'
    + '#fld.fpc .fpc-i.kdue small{color:#C2410C;font-weight:800}'
    + '#fld.fpc .fpc-i.now{background:linear-gradient(#FFE066,#FCC419);border-color:#1E4FD8}'
    + '#fld.fpc .fpc-i.cur{background:#fff;border-color:#1E4FD8;box-shadow:inset 8px 0 0 #1E4FD8;padding-left:18px}'
    + '#fld.fpc .fpc-kb{font-size:13px;color:#AFC0DD;font-weight:600;line-height:1.5;padding:4px 4px 0;word-break:keep-all}'
    + '#fld.fpc .fpc-off,#fld .fpc-on{all:unset;cursor:pointer;font-size:13px;color:#AFC0DD;text-decoration:underline;padding:4px;text-align:center}'
    + 'html body #fld.fpc .fld-save{left:322px!important}'
    + '#fld.fpc .fpc-main > .fbr{display:none}'
    + '#fld.fpc .fpc-main .fsf.kio .fsf-c.now{min-height:360px!important}';
  document.head.appendChild(css);
  const curKey = () => { const s = FLD.step; if (s === 'ws') return 'f:ws'; if (s === 'qty' || s === 'qtyin') return 'f:qty'; if (s === 'home' || s === 'who') return ''; return FLD.type ? 'g:' + FLD.type : ''; };
  function sideHtml() { let h = ''; try { h = fldHomeHtml(); } catch (e) { return ''; }
    const t = document.createElement('template'); t.innerHTML = h; const ck = curKey();
    const br = t.content.querySelector('.fbr'); let top = '';
    if (br) { const lg = br.querySelector('.fbr-logo'), who = br.querySelector('.fbr-who b');
      top = '<button type="button" class="fpc-i fpc-home" data-fgo="home" style="display:none"></button><div class="fpc-br">' + (lg ? '<img src="' + lg.getAttribute('src') + '" alt="">' : '') + '<div><b>빵을그리다</b><small>기록 책임자 ' + (who ? who.textContent : '') + '</small></div></div>'; }
    const items = [...t.content.querySelectorAll('.fsf-c')].map(c => { const d = c.dataset, k = d.fgo ? 'g:' + d.fgo : 'f:' + (d.f || '');
      const at = d.fgo ? 'data-fgo="' + d.fgo + '"' : 'data-f="' + d.f + '"';
      const cls = ['fpc-i'].concat(['done', 'now', 'kdue'].filter(x => c.classList.contains(x))); if (k === ck) cls.push('cur');
      const n = c.querySelector('.n'), b = c.querySelector('.t b'), sm = c.querySelector('.t small');
      return '<button type="button" class="' + cls.join(' ') + '" ' + at + '><span class="n">' + (n ? n.innerHTML : '') + '</span><span><b>' + (b ? b.innerHTML : '') + '</b>' + (sm ? '<small>' + sm.innerHTML + '</small>' : '') + '</span></button>'; }).join('');
    return top + items + '<div class="fpc-kb">⌨ 숫자판이 보이면 키보드로 숫자 입력 · Enter 다음 칸 · Esc 뒤로</div><button type="button" class="fpc-off">태블릿 화면으로 보기</button>'; }
  let busy = false;
  function apply() { if (busy) return; const box = document.getElementById('fld'); if (!box) return; const body = box.querySelector('.fld-body');
    const on = isPC() && FLD.open && body; box.classList.toggle('fpc', !!on);
    if (!body) return;
    if (!on) { const m = body.querySelector(':scope > .fpc-main'); if (m || body.querySelector(':scope > .fpc-side')) { busy = true; try { const sd = body.querySelector(':scope > .fpc-side'); if (sd) sd.remove(); if (m) { while (m.firstChild) body.insertBefore(m.firstChild, m); m.remove(); } } finally { busy = false; } }
      addOn(body); return; }
    busy = true; try {
      let side = body.querySelector(':scope > .fpc-side'), main = body.querySelector(':scope > .fpc-main');
      if (!main) { main = document.createElement('div'); main.className = 'fpc-main'; [...body.childNodes].filter(n => n !== side).forEach(n => main.appendChild(n)); body.appendChild(main); }
      else { [...body.childNodes].filter(n => n !== side && n !== main).forEach(n => main.appendChild(n)); }
      if (!side) { side = document.createElement('div'); side.className = 'fpc-side'; body.insertBefore(side, main); }
      const sh = sideHtml(); if (side.__h !== sh) { side.innerHTML = sh; side.__h = sh; }
    } finally { busy = false; }
    try { fldFit(); } catch (e) {} }
  function addOn(body) { if (pref() !== '0' || !wideFine()) return; const ft = body.querySelector('.fapp-foot'); if (!ft || ft.querySelector('.fpc-on')) return; ft.insertAdjacentHTML('beforeend', '<button type="button" class="fpc-on">🖥 PC 화면으로 보기</button>'); }
  const _r = fieldRender; fieldRender = function () { const r = _r.apply(this, arguments); try { apply(); } catch (e) {} return r; };
  const mo = new MutationObserver(() => { if (busy) return; const box = document.getElementById('fld'), body = box && box.querySelector('.fld-body'); if (!body) return;
    const on = isPC() && FLD.open; const ok = on ? (body.children.length === 2 && body.querySelector(':scope > .fpc-side') && body.querySelector(':scope > .fpc-main')) : !body.querySelector(':scope > .fpc-main');
    if (!ok) Promise.resolve().then(() => { try { apply(); } catch (e) {} }); });
  const hook = () => { const box = document.getElementById('fld'); if (!box) return setTimeout(hook, 500); mo.observe(box, { childList: true, subtree: true }); apply(); }; hook();
  addEventListener('resize', () => { clearTimeout(window.__fpcT); window.__fpcT = setTimeout(() => { try { apply(); } catch (e) {} }, 200); });
  document.addEventListener('click', e => { const t = e.target.closest && e.target.closest('#fld .fpc-off, #fld .fpc-on'); if (!t) return; e.preventDefault(); e.stopPropagation();
    try { localStorage.setItem(KEY, t.classList.contains('fpc-on') ? '1' : '0'); } catch (er) {} try { fieldRender(); } catch (er) {} apply(); }, true);
})();

/* ===== 넓은 화면 품목 목록 한 화면 배치 — 2026-10-22 사용자 「한 화면에 모두 나오게」 (PC 작업 시작 화면 사진) =====
   - 가로 1100px 이상 화면의 품목 목록(① 작업 시작, ⑤ 생산량)만: 분류 묶음을 여러 단으로 나란히 놓고, 카드는 조금 작게.
   - 그래도 넘치면 글씨를 최대 70%까지 줄여 스크롤 없이 한 화면에 맞춤. 태블릿·휴대폰·포스기(1024)는 그대로. 이 블록을 지우면 원래대로. */
(function () { if (!window.FIELD_APP) return;
  const wide = () => innerWidth >= 1100;
  const on = () => wide() && FLD.open && (FLD.step === 'ws' || FLD.step === 'qty');
  const css = document.createElement('style'); css.id = 'fwl-css';
  css.textContent = ''
    + '#fld.fwide .fwl{columns:220px auto;column-gap:12px;margin-top:8px}'
    + '#fld.fwide .fwl .fld-gh{break-after:avoid;break-inside:avoid;margin:0 0 6px!important}'
    + '#fld.fwide .fwl .fld-grid{display:block!important;margin:0 0 12px!important}'
    + '#fld.fwide .fwl .fld-grid > *{width:100%!important;box-sizing:border-box;break-inside:avoid;margin:0 0 6px!important;min-height:0!important;padding-top:7px!important;padding-bottom:7px!important}'
    + '#fld.fwide .fwl .pimg{width:46px!important;height:46px!important}'
    + 'html body #fld.fwide .fld-body{max-width:none!important}';
  document.head.appendChild(css);
  function layout() { const box = document.getElementById('fld'); if (!box) return; const isOn = on(); box.classList.toggle('fwide', isOn); if (!isOn) return;
    const body = box.querySelector('.fld-body'); if (!body) return; const host = body.querySelector(':scope > .fpc-main') || body;
    if (host.querySelector(':scope > .fwl')) return;
    const kids = [...host.children]; const first = kids.findIndex(c => c.classList.contains('fld-gh')); if (first < 0) return;
    let last = first; for (let i = first; i < kids.length; i++) { if (kids[i].classList.contains('fld-gh') || kids[i].classList.contains('fld-grid')) last = i; else break; }
    const wrap = document.createElement('div'); wrap.className = 'fwl'; host.insertBefore(wrap, kids[first]);
    for (let i = first; i <= last; i++) wrap.appendChild(kids[i]); }
  function fit() { const box = document.getElementById('fld'); if (!box || !box.classList.contains('fwide')) return; const body = box.querySelector('.fld-body'), top = box.querySelector('.fld-top'); if (!body) return;
    body.style.zoom = ''; const avail = box.clientHeight - (top ? top.offsetHeight : 0); let s = avail / body.scrollHeight; if (s >= 1) return; s = Math.max(0.7, s);
    for (let k = 0; k < 4; k++) { body.style.zoom = String(Math.floor(s * 995) / 1000); const over = box.scrollHeight - box.clientHeight; if (over <= 1 || s <= 0.7) break; const h2 = body.getBoundingClientRect().height; s = Math.max(0.7, s * (h2 - over) / h2); } }
  const _f = window.fldFit; window.fldFit = function () { const r = _f && _f.apply(this, arguments); try { fit(); } catch (e) {} return r; };
  const _r = fieldRender; fieldRender = function () { const r = _r.apply(this, arguments); try { layout(); fit(); } catch (e) {} return r; };
  addEventListener('resize', () => { clearTimeout(window.__fwlT); window.__fwlT = setTimeout(() => { try { fieldRender(); } catch (e) {} }, 250); });
  document.addEventListener('click', () => setTimeout(() => { try { if (on()) { layout(); fit(); } } catch (e) {} }, 60));
})();

/* ===== CCP 공정 신규 기준 (시범) — 2026-10-22 사용자 결정 =====
   - 오븐 가열 품목: 오븐 종료 → 바로 금속검출 (급속냉동 빠짐)
   - 육쪽마늘빵·마늘바게트·치즈듬뿍마늘바게트·마늘배합·크림배합: 급속냉동 빠짐
   - 생지(이름에 「생지」): 급속냉동 → 금속검출만 (오븐 빠짐, 사용자 선택 2026-10-22)
   - 적용: 작업 날짜가 pilotFrom(2026-10-22) 이후면 새 기준. 그 전 날짜는 예전 기준 그대로(지난 기록 안 바뀜, 지우지 않음).
   - 정식 적용은 11월 예정(officialFrom, 사용자가 시점을 다시 알려 주기로 함). on:false 로 바꾸면 시범을 끄고 officialFrom부터만 적용.
   - 이 블록을 지우면 예전 기준(오븐 → 급냉 → 금속)으로 돌아감. */
(function () { if (!window.FIELD_APP) return;
  const STD = window.CCP_STD = { on: true, pilotFrom: '2026-10-22', officialFrom: '2026-11-01' };
  /* v029 (2026-12-11): 일지 틀을 만드는 날짜(ccpEnsure 의 date)가 있으면 그 날짜 기준 — 화면에 보는 날짜와 다른 날 일지를 만들 때도 그날 기준으로 */
  const dayOf = () => { if (window.__ccpCtxD) return window.__ccpCtxD; try { return fldD(); } catch (e) { return new Date().toISOString().slice(0, 10); } };
  const newOn = d => { d = d || dayOf(); return (STD.on && d >= STD.pilotFrom) || d >= STD.officialFrom; };
  window.ccpNewStd = newOn;
  try { const _en = ccpEnsure; ccpEnsure = function (date) { const sv = window.__ccpCtxD; window.__ccpCtxD = date || sv; try { return _en.apply(this, arguments); } finally { window.__ccpCtxD = sv; } }; } catch (e) {}
  const nameOf = it => { try { const r = (it && it.code && prodItem(it.code)) || it; return String((r && r.name) || (it && it.name) || ''); } catch (e) { return String((it && it.name) || ''); } };
  const _c = ccpOf;
  ccpOf = function (it) { const o = _c.apply(this, arguments); if (!o || !newOn()) return o;
    const n = { oven: !!o.oven, freeze: !!o.freeze, metal: !!o.metal, mix: !!o.mix };
    if (!(n.oven || n.freeze || n.metal || n.mix)) return o;
    if (/생지/.test(nameOf(it))) { n.oven = false; } else { n.freeze = false; }
    return Object.assign({}, o, n); };
})();

/* 신규 기준: 오븐(또는 생지 급속냉동) 일지가 끝나면 「다음: 🧲 금속검출 ›」 버튼 (오븐 다른 품목이 남았으면 「다음 품목」과 같이 보임) */
(function () { if (!window.FIELD_APP) return;
  const _r = fieldRender; fieldRender = function () { const r = _r.apply(this, arguments);
    try { if (window.ccpNewStd && ccpNewStd() && FLD.open && (FLD.type === 'oven' || FLD.type === 'freeze')) { const dn = document.querySelector('#fld .fpv-done');
      if (dn && !dn.querySelector('[data-fgo="metal"]') && fldProds('metal').length) dn.insertAdjacentHTML('beforeend', '<button type="button" class="fpv-nm" data-fgo="metal">다음: 🧲 금속검출 ›</button>'); } } catch (e) {}
    return r; };
})();


/* ===== 품목 목록 분류 제목·카드 색 통일 — 2026-10-22 사용자 「화면 제목이랑 빵이랑 일관성 있게, 제목은 배경 채우기」 =====
   - 분류 제목(몽블랑류·크로와상류…)을 그 분류 색으로 꽉 채우고 흰 글씨, 모서리·그림자는 품목 카드와 같게.
   - 그 분류의 품목 카드에는 같은 색 왼쪽 띠 + 아주 옅은 같은 색 바탕 → 제목과 카드가 한 묶음으로 보임.
   - 넓은 화면(PC, 위 「한 화면 배치」 블록의 .fwide)에서는 분류마다 한 단: 제목이 모두 맨 위 한 줄에 나란히, 그 분류 품목은 바로 아래로. 단 폭은 화면에 맞춰 같게 나눔.
   - 색은 원래 제목 왼쪽 띠 색을 읽어 흰 글씨가 잘 보이게 진하게만 바꿈(새 분류도 자동). 이 블록을 지우면 원래대로. */
(function () { if (!window.FIELD_APP) return;
  const css = document.createElement('style'); css.id = 'fgh-css';
  css.textContent = ''
    + '#fld .fld-gh.fgc{background:var(--gc)!important;color:#fff!important;border:0!important;border-radius:14px!important;padding:8px 14px!important;'
    + 'box-shadow:inset 0 1px 0 rgba(255,255,255,.25),0 3px 0 rgba(0,0,0,.18)!important;letter-spacing:-.2px;text-shadow:0 1px 1px rgba(0,0,0,.25)}'
    + '#fld .fld-gh.fgc span{background:rgba(255,255,255,.24)!important;color:#fff!important;border-radius:999px;padding:1px 9px;margin-left:6px;font-weight:800}'
    + '#fld .fld-grid.fgc > .ft{border-left:7px solid var(--gc)!important}'
    + '#fld .fld-grid.fgc > .ft{background:var(--gt)!important}'
    + '#fld.fwide .fwl{display:grid!important;columns:auto!important;grid-template-rows:auto auto;grid-auto-flow:column;grid-auto-columns:minmax(0,1fr);column-gap:10px;row-gap:0;align-items:start}'
    + '#fld.fwide .fwl > .fld-gh{margin:0 0 8px!important;white-space:nowrap;overflow:hidden;text-overflow:ellipsis;padding-left:10px!important;padding-right:8px!important}'
    + '#fld.fwide .fwl > .fld-gh span{margin-left:4px;padding:1px 7px}'
    + '#fld.fwide .fwl > .fld-grid{margin:0!important}'
    + '#fld.fwide .fwl > .fld-grid > .ft{padding-left:8px!important;padding-right:8px!important;gap:8px}'
    + '#fld.fwide .fwl .pimg{width:40px!important;height:40px!important}'
    + '#fld.fwide .fwl .ft b,#fld.fwide .fwl .ft small{word-break:keep-all;overflow-wrap:anywhere}'
    + '#fld.fwide .fwl > .fspan{grid-column:span 2}'
    + '#fld.fwide .fwl > .fld-grid.fspan{display:grid!important;grid-template-columns:1fr 1fr;column-gap:8px;align-items:start}';
  document.head.appendChild(css);
  const cache = {};
  function tone(c) { if (cache[c]) return cache[c]; const m = c.match(/\d+(\.\d+)?/g); if (!m || m.length < 3) return null;
    let [r, g, b] = m.slice(0, 3).map(Number); if (m.length > 3 && Number(m[3]) === 0) return null;
    const lum = (r, g, b) => { const f = v => { v /= 255; return v <= .03928 ? v / 12.92 : Math.pow((v + .055) / 1.055, 2.4); }; return .2126 * f(r) + .7152 * f(g) + .0722 * f(b); };
    const hsl = (r, g, b) => { r /= 255; g /= 255; b /= 255; const mx = Math.max(r, g, b), mn = Math.min(r, g, b), l = (mx + mn) / 2; let h = 0, s = 0;
      if (mx !== mn) { const d = mx - mn; s = l > .5 ? d / (2 - mx - mn) : d / (mx + mn); h = mx === r ? (g - b) / d + (g < b ? 6 : 0) : mx === g ? (b - r) / d + 2 : (r - g) / d + 4; h /= 6; } return [h, s, l]; };
    const rgb = (h, s, l) => { if (!s) return [l, l, l].map(v => v * 255); const q = l < .5 ? l * (1 + s) : l + s - l * s, p = 2 * l - q;
      const f = t => { t = (t + 1) % 1; return t < 1 / 6 ? p + (q - p) * 6 * t : t < .5 ? q : t < 2 / 3 ? p + (q - p) * (2 / 3 - t) * 6 : p; }; return [f(h + 1 / 3), f(h), f(h - 1 / 3)].map(v => v * 255); };
    let [hh, ss, ll] = hsl(r, g, b); ss = Math.min(1, ss < .15 ? ss : ss * 1.1); let o = rgb(hh, ss, ll);
    for (let i = 0; i < 40 && lum(...o) > .2; i++) { ll -= .015; o = rgb(hh, ss, ll); }
    const d = 'rgb(' + o.map(Math.round).join(',') + ')';
    const t = 'rgb(' + [r, g, b].map(v => Math.round(255 - (255 - v) * .13)).join(',') + ')';
    return (cache[c] = { d, t }); }
  function paint() { const box = document.getElementById('fld'); if (!box) return;
    box.querySelectorAll('.fld-gh').forEach(h => { let col = h.dataset.gc0; if (!col) { const bc = getComputedStyle(h).borderLeftColor, bw = parseFloat(getComputedStyle(h).borderLeftWidth); if (!bw) return; col = h.dataset.gc0 = bc; }
      const t = tone(col); if (!t) return; h.classList.add('fgc'); h.style.setProperty('--gc', t.d);
      const g = h.nextElementSibling; if (g && g.classList.contains('fld-grid')) { g.classList.add('fgc'); g.style.setProperty('--gc', t.d); g.style.setProperty('--gt', t.t); } }); }
  /* 넓은 화면에서 그래도 아래로 넘치면 품목이 가장 많은 분류부터 2줄로 나눠 높이를 줄임(최대 2개 분류) */
  function balance() { const box = document.getElementById('fld'); if (!box || !box.classList.contains('fwide')) return; const wl = box.querySelector('.fwl'); if (!wl || wl.dataset.fbal) return; wl.dataset.fbal = '1';
    for (let k = 0; k < 2; k++) { if (box.scrollHeight - box.clientHeight <= 1) break;
      const gs = [...wl.querySelectorAll(':scope > .fld-grid:not(.fspan)')].filter(g => g.offsetParent && g.children.length >= 4).sort((a, b) => b.offsetHeight - a.offsetHeight); const g = gs[0]; if (!g) break;
      g.classList.add('fspan'); const h = g.previousElementSibling; if (h && h.classList.contains('fld-gh')) h.classList.add('fspan'); try { window.fldFit && window.fldFit(); } catch (e) {} } }
  const _r = fieldRender; fieldRender = function () { const r = _r.apply(this, arguments); try { paint(); balance(); } catch (e) {} return r; };
  document.addEventListener('click', () => setTimeout(() => { try { paint(); } catch (e) {} }, 80));
  try { paint(); } catch (e) {}
})();


/* ══ PC 통합재고관리에서 넘어왔을 때 위쪽 「🏠 통합재고관리」 돌아가기 (2026-10-23, index.html v259 블록과 짝) ══
   - index.html이 sessionStorage 'fld_from_pc'에 원래 보던 메뉴를 적고 넘어온 경우에만 보인다(태블릿 홈 화면 앱에는 안 보임).
   - 누르면 저장 → 원래 메뉴로 index.html에 돌아간다. 이 블록을 지우면 버튼만 사라진다. */
(function () { if (!window.FIELD_APP) return;
  let from = null; try { from = JSON.parse(sessionStorage.getItem('fld_from_pc') || 'null'); } catch (e) {}
  if (!from) return;
  const st = document.createElement('style'); st.textContent = '#fld .fld-top .fb.fpcb{display:inline-flex!important;align-items:center;background:#fff!important;color:#1d2b4f!important;border:2px solid #2F6BFF!important;font-weight:800;white-space:nowrap}'; document.head.appendChild(st);
  const _head = fldHead; fldHead = function () { const h = _head.apply(this, arguments); return h.indexOf('data-fpcb') >= 0 ? h : h.replace('<button class="fb" data-f="close"', '<button type="button" class="fb fpcb" data-fpcb="1" title="통합재고관리로 돌아가기">🏠 통합재고관리</button><button class="fb" data-f="close"'); };
  document.addEventListener('click', e => { const b = e.target.closest && e.target.closest('[data-fpcb]'); if (!b) return; e.preventDefault(); e.stopImmediatePropagation();
    try { let m = from.menu || 'home'; const t = from.prodTab; if (m === 'prod' && (!t || t === 'pnew')) m = 'home'; S.ui.menu = m; if (t && m !== 'home') S.ui.prodTab = t; } catch (x) {}
    try { save(true); } catch (x) {} try { sessionStorage.removeItem('fld_from_pc'); } catch (x) {}
    location.href = 'index.html'; }, true);
  try { fieldRender(); } catch (e) {}
})();


/* ══ 오븐 종료 칸: 지금 시각 크게 + 시작 후 지난 시간 (2026-11-03 사용자 요청) ══
   - 종료를 아직 안 눌렀을 때만, 「눌러서 저장」 자리에 지금 시각을 크게, 그 아래 줄에 「시작 후 ○시간 ○분」을 보여 준다.
   - 시작 시각은 화면의 시작 칸 글자에서 읽는다(기록은 건드리지 않음). 15초마다 그 글자만 바꾼다(화면 전체를 다시 그리지 않음).
   - 이 블록을 지우면 예전 「눌러서 저장 / 지금 시각으로」로 돌아간다.
   - 2026-11-03 오후: 세로 키오스크처럼 칸이 좁으면 글자가 칸 밖으로 넘어가서, 글자 크기를 칸 너비에 맞춰 줄이게 했다(cqw = 칸 너비의 %).
     cqw를 모르는 옛 브라우저는 앞의 고정 크기를 그대로 쓴다. 「누르면 지금 시각으로 저장」은 넘치면 낱말 단위로 두 줄. */
(function () { if (!window.FIELD_APP) return;
  const st = document.createElement('style');
  st.textContent = '#fld .fov3 .ft.big[data-fq2="종료"]{container-type:inline-size}'
    + '#fld .fov3 .ft.big .tm.fclk{font-size:44px!important;font-size:min(44px,28cqw)!important;height:56px!important;height:min(56px,30cqw)!important;letter-spacing:0;white-space:nowrap;font-variant-numeric:tabular-nums;opacity:1!important}'
    + '#fld .fov3 .ft.big[data-fq2="종료"] .vv{max-width:100%;white-space:normal;word-break:keep-all;overflow-wrap:break-word;line-height:1.3}'
    + '#fld .fov3 .ft.big .vv .fel{display:block;font-size:1.3em;font-size:min(1.3em,10.5cqw);font-weight:900;margin:2px 0 4px;white-space:nowrap}'
    + '#fld .fov3 .ft.big .vv .fsv{display:block;font-size:min(1em,12cqw)}'
    + '#fld .fov3 .ft.big[data-fq2="종료"] .fpress{max-width:100%;box-sizing:border-box;white-space:nowrap;font-size:min(1em,10cqw)}';
  document.head.appendChild(st);
  const p2 = n => String(n).padStart(2, '0');
  const toM = t => { const x = /(\d{1,2}):(\d{2})/.exec(t || ''); return x ? +x[1] * 60 + +x[2] : null; };
  const paint = () => { try {
      const box = document.querySelector('#fld .fov3'); if (!box) return false;
      const e = box.querySelector('[data-fq2="종료"]'); if (!e || e.classList.contains('on')) return false;
      const tm = e.querySelector('.tm'), vv = e.querySelector('.vv'); if (!tm || !vv) return false;
      const d = new Date(), now = p2(d.getHours()) + ':' + p2(d.getMinutes());
      tm.classList.remove('ph'); tm.classList.add('fclk'); if (tm.textContent !== now) tm.textContent = now;
      let el = ''; const s = box.querySelector('[data-fq2="시작"]');
      if (s && s.classList.contains('on')) { const sm = toM((s.querySelector('.tm') || {}).textContent); if (sm != null) { let m = d.getHours() * 60 + d.getMinutes() - sm; if (m < 0) m += 1440; el = '시작 후 ' + (m >= 60 ? Math.floor(m / 60) + '시간 ' : '') + (m % 60) + '분'; } }
      const html = (el ? '<span class="fel">' + el + '</span>' : '') + '<span class="fsv">누르면 지금 <span style="white-space:nowrap">시각으로 저장</span></span>';
      if (vv.innerHTML !== html) vv.innerHTML = html; return true;
    } catch (x) { return false; } };
  const _r = fieldRender; fieldRender = function () { const r = _r.apply(this, arguments); if (paint()) { try { fldFit(); } catch (e) {} } return r; };
  setInterval(paint, 15000);
  document.addEventListener('visibilitychange', () => { if (!document.hidden) paint(); });
  try { fieldRender(); } catch (e) {}
})();

/* v296: 생산일지 종료 취소, 시각 수정, 단계 선택 (2026-11-03) */
(function () {
  if (!window.FIELD_APP) return;
  const ORDER = ['mix', 'oven', 'freeze', 'metal'];
  const CSS = document.createElement('style');
  CSS.textContent = '#fld .frw-bar{display:flex;flex-wrap:wrap;gap:8px;margin:10px 0 14px}#fld .frw-bar button,.frw-dialog button{min-height:48px;border:2px solid #C9B79F;border-radius:12px;background:#fff;color:#493323;font-size:17px;font-weight:800;padding:8px 14px;cursor:pointer}#fld .frw-bar .danger,.frw-dialog .danger{color:#B42318;border-color:#DCA59F;background:#FFF5F4}.frw-bg{position:fixed;inset:0;z-index:10050;background:rgba(0,0,0,.55);display:flex;align-items:center;justify-content:center;padding:16px;box-sizing:border-box}.frw-dialog{background:#fff;color:#30261F;border-radius:18px;width:560px;max-width:100%;max-height:85vh;overflow:auto;padding:20px;box-sizing:border-box;box-shadow:0 10px 40px #0006}.frw-dialog h2{margin:0 0 8px;font-size:23px}.frw-dialog p{font-size:16px;line-height:1.5;margin:8px 0 16px;color:#635448}.frw-list{display:grid;gap:8px}.frw-list button{text-align:left;display:flex;justify-content:space-between;gap:12px}.frw-list button:disabled{opacity:.55;cursor:default}.frw-dialog .close{width:100%;margin-top:16px;background:#F1ECE6}.frw-dialog .frw-confirm{width:100%;margin-top:12px;background:#B42318;color:#fff;border-color:#B42318}.frw-summary{background:#FFF5E8;padding:12px;border-radius:12px;font-size:17px;line-height:1.6}#fld .frw-edit-note{background:#FFF5E8;color:#493323;border-radius:12px;padding:10px 14px;font-size:17px;font-weight:700;margin-bottom:12px}@media(max-width:520px){#fld .frw-bar button{flex:1 1 calc(50% - 8px);font-size:15px!important;padding:8px;word-break:keep-all}.frw-dialog{padding:16px}.frw-list button{font-size:16px}}';
  document.head.appendChild(CSS);
  const close = () => document.querySelectorAll('.frw-bg').forEach(e => e.remove());
  function dialog(title, hint, html) {
    close(); const bg = document.createElement('div'); bg.className = 'frw-bg';
    bg.innerHTML = '<div class="frw-dialog" role="dialog" aria-modal="true" aria-label="' + esc(title) + '"><h2>' + esc(title) + '</h2><p>' + esc(hint) + '</p>' + html + '<button type="button" class="close" data-frw="close">닫기</button></div>';
    document.body.appendChild(bg); bg.querySelector('button')?.focus(); return bg;
  }
  function stageList() {
    const by = ccpProdByDate()[fldD()] || {}, use = new Set();
    Object.keys(by).forEach(c => { const it = prodItem(c); if (it) { const of = ccpOf(it); ORDER.forEach(t => { if (of[t]) use.add(t); }); } });
    if (ORDER.includes(FLD.type)) use.add(FLD.type);
    return ['ws'].concat(ORDER.filter(t => use.has(t)), ['qty']);
  }
  const label = k => k === 'ws' ? '작업 시작 · 품목 선택' : k === 'qty' ? '생산량 입력' : FLD_T[k].nm;
  function currentStage() { return ['ws', 'qty', 'qtyin'].includes(FLD.step) ? (FLD.step === 'qtyin' ? 'qty' : FLD.step) : FLD.type || 'ws'; }
  function go(k) {
    const stages = stageList(); if (!stages.includes(k)) return;
    if ((FLD.step === 'form' && Object.keys(FLD.typed || {}).length || FLD.step === 'qtyin') && !confirm('저장하지 않은 입력은 취소합니다. 이미 저장된 기록은 그대로 유지됩니다.\n이 단계로 이동할까요?')) return;
    if (FLD.step === 'act') { toast('먼저 개선조치를 저장한 뒤 이동하세요'); return; }
    const code = FLD.code; close(); document.querySelectorAll('.fwarn-bg').forEach(e => e.remove()); delete FLD.rework; FLD.q = ''; FLD.mode = ''; FLD.rowId = ''; FLD.vals = {}; FLD.fields = []; FLD.typed = {}; FLD.fresh = {}; FLD.edit = false;
    window.__fqBack = ''; window.__fq2Back = false; window.__f2hDirect = false;
    if (k === 'ws' || k === 'qty') { FLD.step = k; FLD.type = ''; }
    else { FLD.type = k; const ps = fldProds(k), p = ps.find(p => p.code === code) || ps[0]; if (p) { FLD.code = p.code; FLD.name = p.name; } FLD.step = k === 'metal' || !p ? 'type' : 'mode'; }
    fieldRender(); const box = document.getElementById('fld'); if (box) box.scrollTop = 0;
  }
  function choices() {
    const stages = stageList(), cur = currentStage();
    dialog('단계 선택', '이전 단계도 직접 고를 수 있습니다. 이동만으로 저장된 기록이 지워지지는 않습니다.', '<div class="frw-list">' + stages.map((k,i) => '<button type="button" data-frw="go" data-stage="' + k + '">' + (i+1) + '. ' + esc(label(k)) + '<span>' + (k === cur ? '현재 단계' : '이동') + '</span></button>').join('') + '</div>');
  }
  function selectedRows() {
    const g = fldLog(FLD.type); if (!g) return [];
    return (g.rows || []).filter(r => FLD.type === 'metal' ? (!r.code || !FLD.code || r.code === FLD.code) : FLD.type === 'mix' ? r.name === FLD.code : r.code === FLD.code);
  }
  function timeOptions() {
    const out = []; selectedRows().forEach(r => {
      const defs = FLD.type === 'oven' ? [['time',(r.tag || '중간') + ' 측정','' + (r.tag || '중간')]] : FLD.type === 'freeze' ? [['t1','넣은 시각','in'],['t2','꺼낸 시각','out']] : FLD.type === 'mix' ? [['start','배합 시각','start'],['end','소진 시각','end']] : [['time',r.kind === 'pre' ? '작업 전 점검' : r.kind === 'post' ? '작업 후 점검' : fldShort(r.name) + ' 제품 확인',r.kind]];
      defs.forEach(([f,lb,mode]) => { if (r[f]) out.push({r,f,lb,mode}); });
    }); return out;
  }
  function times() {
    const opts = timeOptions();
    dialog('시간 수정', fldShort(FLD.name || '') + ' · 고칠 시각을 고르세요. 측정값은 그대로 유지합니다.', '<div class="frw-list">' + (opts.length ? opts.map(o => '<button type="button" data-frw="edit-time" data-row="' + esc(o.r.id) + '" data-field="' + o.f + '">' + esc(o.lb) + '<span>' + esc(o.r[o.f]) + ' 수정</span></button>').join('') : '<p>저장된 시각이 없습니다.</p>') + '</div>');
  }
  function editTime(id, f) {
    const o = timeOptions().find(x => x.r.id === id && x.f === f); if (!o) { close(); toast('기록이 변경됐습니다. 다시 골라 주세요'); return; }
    const type = FLD.type, date = fldD(); close(); FLD.code = type === 'mix' ? o.r.name : (o.r.code || o.r.kind); FLD.name = o.r.name; FLD.mode = o.mode;
    fldStartForm(o.r, 'rows'); const field = FLD.fields.find(x => x.f === f); if (!field) return;
    FLD.fields = [field]; FLD.vals = { [f]: String(o.r[f]) }; FLD.fresh = {}; FLD.typed = {}; FLD.fi = 0; FLD.edit = true; FLD.rework = { date, type, id, f, old: String(o.r[f]) };
    if (type === 'oven') window.__fq2Back = true; else window.__fqBack = type === 'metal' ? 'type' : 'mode'; fieldRender();
  }
  function endRow() {
    const rs = selectedRows(); if (FLD.type === 'oven') return rs.find(r => r.tag === '종료' && r.time);
    if (FLD.type === 'freeze') return [...rs].reverse().find(r => r.t2);
    if (FLD.type === 'mix') return [...rs].reverse().find(r => r.end);
    if (FLD.type === 'metal') return rs.find(r => r.kind === 'post' && r.time);
  }
  function cancelEnd() {
    const r = endRow(), type = FLD.type, date = fldD(); if (!r) return;
    if (!fldWk()) { toast('먼저 작업자를 고르세요'); return; }
    const fields = type === 'oven' ? ['time','temp','min','core'] : type === 'freeze' ? ['t2','v2'] : type === 'mix' ? ['end'] : ['time','fe','sus'];
    const old = JSON.stringify(Object.fromEntries(fields.map(f => [f,r[f] || '']))), id = r.id, time = r.time || r.t2 || r.end;
    const bg = dialog('종료 취소', '선택한 종료 기록만 취소합니다. 시작 기록과 다른 품목 기록은 그대로 남습니다.', '<div class="frw-summary">' + esc(fldShort(r.name)) + '<br>' + esc(label(type)) + ' · 종료 ' + esc(time) + '<br>취소 뒤 종료 버튼을 다시 누를 수 있습니다.' + (type === 'oven' ? '<br>2시간 측정 기록은 유지됩니다.' : '') + (fldLog(type).apAt ? '<br>승인이 풀리고 다시 승인이 필요합니다.' : '') + '</div><button type="button" class="frw-confirm">종료 취소하고 전단계로</button>');
    bg.querySelector('.frw-confirm').onclick = () => {
      const g = fldLog(type), row = (g.rows || []).find(x => x.id === id); if (!row || JSON.stringify(Object.fromEntries(fields.map(f => [f,row[f] || '']))) !== old || fldD() !== date || FLD.type !== type) { close(); toast('기록이 변경됐습니다. 다시 확인해 주세요'); return; }
      const ap = g.apBy || '', at = new Date().toISOString();
      g.hist = (g.hist || []).slice(-99); g.hist.push({ at, by: fldWk(), f: fldShort(row.name) + ' 종료 취소', from: old, to: '종료 전 단계', ap });
      fields.forEach(f => ccpSet(date + '|' + type + '|rows|' + g.rows.indexOf(row) + '|' + f, ''));
      if (type === 'oven' || type === 'metal') { row.sg = ''; delete row.us; } row.mt = at; ccpAutoDev(g); ccpTouch(g); close(); delete FLD.rework;
      FLD.rowId = ''; FLD.vals = {}; FLD.fields = []; FLD.mode = ''; FLD.step = type === 'metal' ? 'type' : 'mode'; window.__fqBack = ''; window.__fq2Back = false; window.__f2hDirect = false;
      fieldRender(); toast('종료를 취소했습니다. 종료 버튼을 다시 누르세요', 3500);
    };
  }
  const _start = fldStartForm;
  fldStartForm = function () { delete FLD.rework; return _start.apply(this, arguments); };
  const _save = fldSave;
  fldSave = function () {
    const ctx = FLD.rework;
    const tf = FLD.fields.filter(x => x.k === 'time');
    const invalid = tf.find(x => !/^(?:[01]\d|2[0-3]):[0-5]\d$/.test(FLD.vals[x.f] || ''));
    if (invalid) { toast('시각을 00:00~23:59로 입력하세요'); FLD.fi = FLD.fields.indexOf(invalid); fieldRender(); return; }
    if (FLD.type === 'oven') {
      const rs = selectedRows(), r = rs.find(r => r.id === FLD.rowId), v = FLD.vals.time;
      const s = rs.find(x => x.tag === '시작' && x.time), e = rs.find(x => x.tag === '종료' && x.time), mode = r ? r.tag : FLD.mode;
      const mids = rs.filter(x => x.id !== FLD.rowId && x.tag !== '시작' && x.tag !== '종료' && x.time);
      const wrong = v && (mode === '시작' && (e && v > e.time || mids.some(x => v > x.time)) || mode === '종료' && (s && v < s.time || mids.some(x => v < x.time)) || mode !== '시작' && mode !== '종료' && (s && v < s.time || e && v > e.time));
      if (wrong) { toast('시작 ≤ 중간 측정 ≤ 종료 순서가 되도록 시각을 확인하세요', 4000); FLD.fi = 0; fieldRender(); return; }
    }
    if (FLD.type === 'mix' && FLD.rowId) {
      const r = selectedRows().find(x => x.id === FLD.rowId), start = FLD.vals.start ?? r?.start, end = FLD.vals.end ?? r?.end;
      if (start && end && end < start) { toast('소진 시각은 배합 시각 이후로 입력하세요'); FLD.fi = 0; fieldRender(); return; }
    }
    if (ctx) {
      const g = fldLog(ctx.type), r = (g?.rows || []).find(x => x.id === ctx.id);
      if (fldD() !== ctx.date || !r || String(r[ctx.f]) !== ctx.old) { toast('기록이 변경됐습니다. 시간 수정을 다시 열어 주세요'); return; }
    }
    _save.apply(this, arguments);
    if (ctx && FLD.lastRow && FLD.lastRow.id === ctx.id) {
      const g = fldLog(ctx.type), now = String(FLD.lastRow[ctx.f]);
      if (now !== ctx.old) { g.hist = (g.hist || []).slice(-99); g.hist.push({ at: new Date().toISOString(), by: fldWk(), f: fldShort(FLD.lastRow.name) + ' ' + ctx.f + ' 시각 수정', from: ctx.old, to: now, ap: '' }); ccpTouch(g); }
      delete FLD.rework;
    }
  };
  const _render = fieldRender;
  fieldRender = function () {
    _render.apply(this, arguments);
    if (!FLD.open) return; const body = document.querySelector('#fld .fpc-main') || document.querySelector('#fld .fld-body'); if (!body || body.querySelector('.frw-bar')) return;
    if (!['home','ws','type','mode','form','qty','qtyin'].includes(FLD.step)) return;
    const stage = currentStage(), seq = stageList(), previous = seq[seq.indexOf(stage)-1];
    const hasLog = ORDER.includes(FLD.type) && ['type','mode','form'].includes(FLD.step);
    const bar = document.createElement('div'); bar.className = 'frw-bar';
    bar.innerHTML = (previous ? '<button type="button" data-frw="go" data-stage="' + previous + '">‹ 이전 단계</button>' : '') + '<button type="button" data-frw="stages">단계 선택</button>' + (hasLog ? '<button type="button" data-frw="times">시간 수정</button>' + (endRow() && FLD.step !== 'form' ? '<button type="button" class="danger" data-frw="cancel-end">종료 취소</button>' : '') : '');
    const head = body.querySelector('h1'); if (head) head.insertAdjacentElement('afterend', bar); else body.prepend(bar);
    if (FLD.rework && FLD.step === 'form') { const note = document.createElement('div'); note.className = 'frw-edit-note'; note.textContent = '시각만 수정합니다. 기존 측정값은 그대로 유지됩니다.'; bar.insertAdjacentElement('afterend', note); body.querySelectorAll('[data-f="delrow"]').forEach(b => b.remove()); }
  };
  window.addEventListener('click', e => {
    const b = e.target.closest?.('[data-frw]'); if (!b || (!b.closest('#fld') && !b.closest('.frw-bg'))) return;
    e.preventDefault(); e.stopImmediatePropagation(); const a = b.dataset.frw;
    if (a === 'close') return close(); if (a === 'go') return go(b.dataset.stage); if (a === 'stages') return choices(); if (a === 'times') return times(); if (a === 'edit-time') return editTime(b.dataset.row,b.dataset.field); if (a === 'cancel-end') return cancelEnd();
  }, true);
  document.addEventListener('keydown', e => { if (e.key === 'Escape' && document.querySelector('.frw-bg')) { close(); e.preventDefault(); e.stopImmediatePropagation(); } }, true);
  try { fieldRender(); } catch (e) {}
})();

/* ══ ECOUNT 입력 화면 — 생산입고Ⅱ(생산 + 원료 소모) 자료 모으기 (2026-11-03 Aside, 사용자 요청) ══
   - 이카운트 오픈 API에는 생산입고Ⅱ 통로가 없다(생산입고Ⅰ만). 그래서 생산실이 「실제로 쓴 원료 양」을 여기에 저장하면
     조조(Aside, 사무실 PC)가 window.__ec2Queue()로 읽어 이카운트 생산입고Ⅱ 화면에 넣고 window.__ec2MarkDone(날짜, 전표번호)로 완료 표시한다.
   - K-HACCP와는 상관없다. 이카운트에는 이 화면이 직접 아무것도 쓰지 않는다(공유 저장소에 요청만 올림).
   - 평소 값 = 이카운트 「생산입고/소모현황」 2026/07/01~11/02 기록에서 제품 1단위당 원료 사용량(최근 10번 중앙값).
     자주 쓰는 원료(60% 이상 생산에서 사용)는 미리 채우고, 가끔 쓰는 원료는 0으로 두고 「평소 값 넣기」 버튼만 둔다.
   - 공유: plog 'ec2req~날짜'(요청) · 'ec2done~날짜'(입력 완료). 같은 날짜는 마지막 저장이 이긴다.
   - 지금은 생산량 입력(→ 생산입고Ⅰ 자동 전송)은 그대로다. 조조가 생산입고Ⅱ로 넣기 시작하기 전에 Ⅰ과 겹치지 않게 정리해야 한다(사용자 결정 필요). */
(function () {
  if (!window.FIELD_APP) return;
  const EC2_AT = '이카운트 생산입고·소모 기록 2026/07/01~11/02';
  /* 제품코드: {n:이름, k:분석한 생산 횟수, m:[[원료코드, 원료이름, 단위(g | 포장 들이 개수 | 0=이카운트 단위), 제품 1단위당 이카운트 수량, 사용 비율%]]} */
  const STD = {"DBA_29":{"n":"DB.빅몽블랑 16EA","k":34,"m":[["SD_01","데니쉬스틱 생지(몽블랑) 200g*20EA",20,0.8,100],["SD_01_01","데니쉬스틱 생지(몽블랑) 25g_분할생지",0,16,53],["CH.1225_0","미로와데코젤","g",8,100]]},"DB114":{"n":"DB.구운 밀소금빵 BOX(60EA*50g)","k":17,"m":[["GK26","G.밀소금빵 생지 BOX (60g*100EA)",100,0.6,100],["CH.B23_0","펄솔트","g",15,100]]},"DB_02":{"n":"Db.데니쉬200몽블랑생지(Mont Blanc) 20EA","k":14,"m":[["SD_01","데니쉬스틱 생지(몽블랑) 200g*20EA",20,1,100]]},"DB001":{"n":"Db.마늘소스(육쪽마늘빵)_기본배합","k":29,"m":[["CH.27_0","파슬리","g",60,100],["CH.05_0","다진마늘","g",800,100],["CH.123_0","생크림(에버휩/비앙코)","g",1080,100],["LH.5_0","연유(건국)","g",1080,100],["SC02_0","냉동전란(에그앤리치)","g",1300,100],["CH.000_0","마요네즈","g",1840,100],["CH.A10_0","하얀설탕","g",3200,100],["LH.2_0","마가린","g",5600,100]]},"DBA12":{"n":"DB.육쪽마늘빵 36EA","k":17,"m":[["BM22","바게트롤(하드롤) 100g*48EA",48,0.751,100]]},"DB002":{"n":"Db.크림소스(육쪽마늘빵)_기본배합","k":25,"m":[["CH.08_0","머스타드","g",500,100],["CH.05_0","다진마늘","g",1600,100],["CH.A10_0","하얀설탕","g",2000,100],["CH.123_0","생크림(에버휩/비앙코)","g",6000,100],["LH.1_0","크림치즈(엘로이/스미스/JHL)","g",10880,100]]},"DBA_12":{"n":"Db.치즈듬뿍 마늘바게트 36EA","k":7,"m":[["BM02","반미바게트 95g*36EA",36,1,100]]},"DBA22":{"n":"DB.몽블랑 24EA","k":43,"m":[["SD_01","데니쉬스틱 생지(몽블랑) 200g*20EA",20,1.2308,100],["CH.1225_0","미로와데코젤","g",8,98]]},"DB_585":{"n":"DB.구운크로와상78 24EA","k":13,"m":[["SD_174","DB.크로와상78생지 100EA",100,0.25,85],["CH.B01_0","우유(수입/건국)","g",100,31]]},"DBA44":{"n":"DB.빅크로와상 36EA","k":7,"m":[["SD17","빅크로와상 생지 90g*24EA",24,1.5,100],["CH.B01_0","우유(수입/건국)","g",75,57],["SC02_0","냉동전란(에그앤리치)","g",5,43]]},"SD50":{"n":"DB.마늘바게트 BOX(36EA)","k":4,"m":[["BM02","반미바게트 95g*36EA",36,1,100]]},"DB100":{"n":"DB.구운 밀소금빵 1EA (50g)","k":5,"m":[["GK26_1","G.밀소금빵 생지 1EA (60g)",1,1,60],["CH.B23_0","펄솔트","g",0.2,40]]},"DB2000":{"n":"DB.현미찰생지 65g*30EA","k":1,"m":[["CH.01_0","꽃소금","g",6,100],["CH.A10_0","하얀설탕","g",17.9,100],["CH.95_0","양조간장","g",23.9,100],["CH.247_0","검정깨 1kg","g",29.9,100],["CH.139_0","식용유","g",53.8,100],["CH.202_0","파인소프트-202","g",119.5,100],["IC01_0","볶은현미가루","g",119.5,100],["CH.30_0","쇼트닝 4500","g",209.1,100],["SC02_0","냉동전란(에그앤리치)","g",298.7,100],["CH.07_0","파인소프트T","g",746.7,100]]},"DBG1":{"n":"DB.구운 골든 통밀소금빵 BOX(60EA)","k":9,"m":[["GM-02","GM.골든 통밀소금빵 생지 BOX(72g*80EA)",80,0.75,100],["CH.B23_0","펄솔트","g",17.5,100]]},"DBA4":{"n":"DB.빅크로와상 1EA","k":1,"m":[["SD17","빅크로와상 생지 90g*24EA",24,0.0417,100]]}};
  /* 낱개·비상품 → [박스 제품, 박스 들이] : 박스 1단위 사용량 ÷ 들이 */
  const SIB = {"DBA2":["DBA22",24],"NP_DBA2":["DBA22",24],"DBA4":["DBA44",36],"NP_DBA4":["DBA44",36],"DBA_22":["DBA_29",16],"NP_DBA_22":["DBA_29",16],"DAB4":["DB_585",24],"NP_DB100":["DB114",60],"NP_DBG1_1":["DBG1",60],"DBG1_1":["DBG1",60],"DBA1":["DBA12",36],"DB_03_1":["DB_02",20],"DBA_12(1)":["DBA_12",36]};   /* v053 (12/30): 치즈듬뿍 마늘바게트 낱개 = 박스 DBA_12(36EA) ÷ 36 */
  /* ── v002 (2026-11-13 Aside, 사용자 「굴뚝빵 생지·쌀소금빵이 없어. 기존 생산일지를 조회해서 빠진 것이 없도록」) ──
     이카운트 생산입고/소모 기록 2026/04/01~11/12(525건)과 통합재고관리 생산 품목 목록을 대조해 「＋ 제품 넣기」에 빠진 제품을 모두 넣음.
     ① 쌀소금빵 BOX(DB111): 생산 기록 2번(4/7·4/9) → 생지 1박스(100개)당 0.6, 펄솔트 15g (같은 규격 밀소금빵 DB114와 같은 비율). 낱개 DB111_1은 ÷60.
     ② 굴뚝빵 생지(DBS31): 이카운트 생산 기록 없음 → 배합표(2026-10-26 원가 보고, 1배합 3,118g)를 30개×115g으로 환산한 값.
        미리 채우지 않음(0) — 원료마다 「평소대로」를 눌러야 들어감. 계란은 냉동전란으로, 세미드라이이스트는 드라이이스트(골드)로 잡음(확인 필요).
     ③ 생산 기록·품목 목록에만 있던 제품(분할생지, 3pk 박스, 미니 몽블랑 등)은 평소 값 없이 고르기만 가능.
     ④ 그날 생산량 입력으로 보낸 제품은 평소 값이 없어도 「만든 제품」에 들어옴(전에는 평소 값 있는 제품만). */
  STD.DB111 = { n: 'DB.구운 쌀소금빵 BOX(50g*60ea)', k: 2, m: [['GK24', 'G.쌀소금빵 생지 BOX (60g*100EA)', 100, 0.6, 100], ['CH.B23_0', '펄솔트', 'g', 15, 100]] };
  STD.DBS31 = { n: 'D.굴뚝빵 생지 115g*30EA', k: 0, src: '배합표 기준 (이카운트 생산 기록 없음)', m: [["CH.A06_0","K블레소레이유","g",1327.8,0],["CH.A01_0","프랑스밀가루T65","g",243.4,0],["BK_01","게랑드 소금","g",33.2,0],["CH.G02-1_0","드라이이스트(골드)","g",22.1,0],["CH.A10_0","하얀설탕","g",110.6,0],["CP_01_0","코코넛슈가","g",33.2,0],["CH.B22_0","S500개량제","g",42,0],["SC02_0","냉동전란(에그앤리치)","g",221.3,0],["CH.139_0","식용유","g",66.4,0],["LH26_0","고메버터(이즈니/엘르엔)","g",464.7,0],["CH.B01_0","우유(수입/건국)","g",885.2,0]] };
  SIB.DB111_1 = ['DB111', 60];
  const EXN = {"NP_DBG1_1":"[비상품] DB.구운 골든 통밀소금빵 1EA","DB_03_1":"Db.데니쉬200몽블랑생지(Mont Blanc) 1EA","DB111_1":"DB.구운 쌀소금빵 1EA (50g)","SD_01_01":"데니쉬스틱 생지(몽블랑) 25g_분할생지","DB_03":"Db.데니쉬200몽블랑생지(Mont Blanc) Box(20EA*3pk)","GK100":"G.밀소금빵 생지 BOX (60g*100EA)","556SD":"S크로와상55 생지 55g*40EA","DBAS24":"DB.미니 몽블랑빵 BOX(80G*60EA)"};
  const pickCodes = () => { const s = new Set(Object.keys(STD).concat(Object.keys(SIB), Object.keys(EXN))); try { (prodS().items || []).forEach(it => { if (it && it.code && it.on !== false) s.add(it.code); }); } catch (e) {} return [...s]; };
  const RED = '#C8102E';
  const XV = 'v004', XB = '2026-12-23 11:52';   /* v004 (2026-12-23 조조): 굴뚝빵 배합 선택(아래 GT 블록) · v003 소비기한·인쇄 (2026-11-09 Aside, 사용자 「이카운트 생산일지의 베이스인 입력 영역에 소비기한 입력과 인쇄」) */
  /* ══ 굴뚝빵 배합 선택 v001 (생산실 앱 v044 · 2026-12-23 조조, 이혜영 상무님 요청 「굴뚝빵 생산일에 묵지 포함 ( )배합 · 묵지 미포함 ( )배합을 고르면
        해당 배합 소모 원료량이 자동으로 뜨고, 실제 사용값과 대조 후 수정할 수 있게, 시뮬레이션 테스트 가능하게」) ══
     - 「만든 제품」에 굴뚝빵 생지(DBS31)가 있으면 「배합 수」 칸 두 개(묵지 포함 / 묵지 미포함, − ＋ 버튼, 0 가능)가 뜬다.
     - 배합 수 × 1배합 기준 = 원료별 기준값(g) 자동 + 묵지 포함 배합 수만큼 묵지(MUKJI_30) 봉 자동. 생산량(봉 수)은 자동으로 채우지 않는다.
     - 원료 줄마다 「기준값」과 「실제 사용값」을 나란히. 다르면 주황 「직접 수정 +○g」 + 「기준값으로 되돌리기」. 저장은 사람이 누른다(자동 저장 없음).
     - 저장 형식(ec2req)은 그대로(prod·cons 같은 칸) + gt:{y(묵지 포함 배합), n(미포함 배합), man:[{c,n,std,v}] 직접 고친 칸}.
     - 배합 기준 숫자는 이 공개 저장소에 평문으로 두지 않는다: gt_batch.enc.json = AES-GCM 암호문, 열쇠 = facKey()
       (공유 저장소 열쇠에서 만든 값 · 공장 자료 factory.enc.json과 같은 방식) → 로그인한 기기만 풀 수 있다. 원본은 사무실 PC Aside 비공개 폴더.
     - 정식 적용 전(GT_LIVE=false): 주소에 ?sim=1 을 붙였을 때만 보인다. ?sim=1 에서는 ECOUNT 입력 화면에서 고친 값이 이 화면 메모리에만 있고
       공유 저장소·이카운트로 가지 않는다. 「저장」 = 「저장했다면 이렇게 들어갑니다」 미리보기만.
     - 정식 적용: 아래 GT_LIVE 를 true 로 바꿔 올리면 모든 기기에서(?sim=1 없이) 보이고 실제로 저장된다. */
  const GT_LIVE = false;
  const SIM = /[?&]sim=1(?:&|$)/.test(String(location.search || ''));
  const GT_ON = () => GT_LIVE || SIM || !!window.WR_TEST;   /* v047: 시험 모드(?test=1·시험 전용 기기)에서도 굴뚝빵 배합 칸 표시 — 저장은 시험 칸에만, 이카운트 전송은 시험 모드가 막음 */
  const GT_URL = 'https://lee1812-oss.github.io/wonryo/gt_batch.enc.json';
  const GT = { R: null, err: '', busy: null };
  function gtLoad() {
    if (!GT_ON() || GT.R || GT.busy) return GT.busy;
    GT.busy = (async () => {
      try { const k = await facKey(); if (!k) throw new Error('로그인한 기기에서만 배합 기준을 열 수 있어요');
        const r = await fetch(GT_URL + '?t=' + Date.now(), { cache: 'no-store' }); if (!r.ok) throw new Error('배합 기준 파일을 받지 못했어요 (' + r.status + ')');
        const e = await r.json(); const b = s => Uint8Array.from(atob(s), c => c.charCodeAt(0));
        const base = await crypto.subtle.importKey('raw', new TextEncoder().encode(k), 'PBKDF2', false, ['deriveKey']);
        const key = await crypto.subtle.deriveKey({ name: 'PBKDF2', salt: b(e.salt), iterations: 100000, hash: 'SHA-256' }, base, { name: 'AES-GCM', length: 256 }, false, ['decrypt']);
        GT.R = JSON.parse(new TextDecoder().decode(await crypto.subtle.decrypt({ name: 'AES-GCM', iv: b(e.iv) }, key, b(e.ct)))); GT.err = '';
      } catch (err) { GT.err = err && err.name === 'OperationError' ? '배합 기준 열쇠가 맞지 않아요 — 조조에게 알려 주세요' : String((err && err.message) || err); }
      GT.busy = null; try { if (document.getElementById('ec2') && !ui.typing) paint(); } catch (x) {}
    })(); return GT.busy; }
  const omitP = (o, c) => { if (!o || !(c in o)) return o; const x = Object.assign({}, o); delete x[c]; return x; };
  const gtSkip = prod => !!(GT_ON() && GT.R && prod && Number(prod.DBS31) > 0);
  const gtCodes = () => { const s = new Set(); if (GT.R) { ['yes', 'no'].forEach(k => ((GT.R[k] || {}).rows || []).forEach(r => s.add(r[0]))); if (GT.R.yes && GT.R.yes.mukji) s.add(GT.R.yes.mukji[0]); } return s; };
  function gtOf(d) { const dr = draft(d); if (dr && dr.gt) return { y: Number(dr.gt.y) || 0, n: Number(dr.gt.n) || 0, mine: 1 }; if (dr && dr.fresh) return { y: 0, n: 0 };
    const q = store().req[d]; if (q && q.gt && q.x !== 0) return { y: Number(q.gt.y) || 0, n: Number(q.gt.n) || 0 }; return { y: 0, n: 0 }; }
  function gtSet(d, k, v) { setDraft(d, x => { const g = gtOf(d); x.gt = { y: g.y, n: g.n }; x.gt[k] = v; }); }
  /* 배합 수 → 원료별 기준 사용량 {코드:{c,n,u,ec,parts}} (같은 코드 두 줄 = 고메버터 두 종류는 한 줄로 합침, 이름은 parts에) */
  function gtBase(g) { const o = {}; if (!GT.R || !g) return o;
    const add = (c, nm, u, v, part) => { const M = MATS[c] || {}; const x = o[c] || (o[c] = { c, n: M.n || nm, u: M.u != null ? M.u : u, ec: 0, parts: [] }); x.ec += v; if (part && !x.parts.includes(part)) x.parts.push(part); };
    [['yes', g.y], ['no', g.n]].forEach(([k, m]) => { if (!(m > 0) || !GT.R[k]) return; (GT.R[k].rows || []).forEach(r => add(r[0], r[1], 'g', Number(r[2]) * m, r[1])); });
    const mk = GT.R.yes && GT.R.yes.mukji; if (mk && g.y > 0) add(mk[0], mk[1], '봉', Number(mk[2]) * g.y, '');
    return o; }
  const gst = document.createElement('style');
  gst.textContent = ''
    + '#ec2 .gtsim{background:repeating-linear-gradient(45deg,#5F3DC4 0 16px,#7048E8 16px 32px);color:#fff;text-align:center;font-size:26px;font-weight:900;padding:10px 12px;line-height:1.3}'
    + '#ec2 .gtsim small{display:block;font-size:17px;font-weight:700}'
    + '.gtsim-pill{position:fixed;top:4px;left:50%;transform:translateX(-50%);z-index:100001;pointer-events:none;background:#7048E8;color:#fff;font:800 18px/1.2 Pretendard,"Noto Sans KR",sans-serif;padding:8px 18px;border-radius:999px;box-shadow:0 2px 10px rgba(0,0,0,.4);white-space:nowrap}'
    + 'body:has(#ec2) .gtsim-pill,body:has(#gtpv) .gtsim-pill{display:none}'
    + '#ec2 .card.gtc{background:#FFF8DB;border:3px solid #1D4ED8}'
    + '#ec2 .card h3 .tag.gtg{background:#1D4ED8}'
    + '#ec2 .gtr{display:flex;align-items:center;gap:12px;flex-wrap:wrap;background:#fff;border:1px solid #DDE2EA;border-radius:12px;padding:10px 12px;margin:8px 0}'
    + '#ec2 .gtr .gl{flex:1;min-width:220px;font-size:23px;font-weight:800;line-height:1.3}#ec2 .gtr .gl small{display:block;font-size:17px;font-weight:600;color:#44506A}'
    + '#ec2 .gtr .gs{display:flex;align-items:center;gap:8px;flex:none}'
    + '#ec2 .gtb{min-width:66px;min-height:66px;border-radius:14px;border:3px solid #1D4ED8;background:linear-gradient(#FFE45C,#FFC915);font-size:36px;font-weight:900;color:#1E2A4A;line-height:1;font-family:inherit;cursor:pointer;box-shadow:0 0 0 3px rgba(29,78,216,.2)}'
    + '#ec2 .gtr input.gti{width:100px;min-height:66px;font-size:36px;font-weight:900;text-align:center;border:3px solid #1D4ED8;border-radius:12px;color:#1E2A4A;background:#fff;font-family:inherit;padding:0 6px}'
    + '#ec2 .gtu{font-size:21px;font-weight:800;color:#1E2A4A}'
    + '#ec2 .gtsum{margin-top:6px;padding:10px 12px;border-radius:10px;background:#fff;font-size:19px;line-height:1.5}#ec2 .gtsum span{font-size:17px;color:#44506A}'
    + '#ec2 .row.gtrow{flex-wrap:wrap}#ec2 .row.gtrow .nm{flex:1 1 200px;min-width:180px}'
    + '#ec2 .gtk{display:flex;flex-direction:column;align-items:flex-end;flex:none;min-width:120px}'
    + '#ec2 .gtk em{font-style:normal;font-size:15px;font-weight:800;color:#44506A;white-space:nowrap}'
    + '#ec2 .gtk b{font-size:23px;font-weight:900;color:#1E2A4A;white-space:nowrap;min-height:54px;display:flex;align-items:center}'
    + '#ec2 .gtk.gta input{border:3px solid #1D4ED8;width:140px}'
    + '#ec2 .gtx{display:inline-block;margin-top:4px;padding:3px 10px;border-radius:8px;background:#E8590C;color:#fff;font-size:17px;font-weight:800;white-space:nowrap}'
    + '#ec2 .row.gtd{border:2px solid #E8590C;background:#FFF4E6}'
    + '#ec2 .gtrb{flex:none;min-height:54px;padding:0 12px;border-radius:10px;border:2px solid #E8590C;background:#fff;font-size:17px;font-weight:800;color:#B35C00;font-family:inherit}'
    + '#gtpv{position:fixed;inset:0;z-index:99995;background:rgba(10,16,32,.75);overflow:auto;padding:16px 10px 40px;font-family:Pretendard,"Noto Sans KR","Malgun Gothic",sans-serif;font-weight:600;color:#1E2A4A;word-break:keep-all}'
    + '#gtpv *{box-sizing:border-box}#gtpv .pv{max-width:900px;margin:0 auto;background:#fff;border-radius:16px;overflow:hidden}'
    + '#gtpv .pvh{background:repeating-linear-gradient(45deg,#5F3DC4 0 16px,#7048E8 16px 32px);color:#fff;font-size:26px;font-weight:900;padding:14px 16px;line-height:1.3}#gtpv .pvh small{display:block;font-size:17px;font-weight:700}'
    + '#gtpv .pvm{padding:10px 16px;font-size:18px;line-height:1.5;border-bottom:1px solid #E3E7EE}#gtpv .pvm.o{background:#FFF4E6;color:#B35C00;font-weight:800}#gtpv .pvm.g{background:#EBFBEE;color:#2B8A3E;font-weight:800}'
    + '#gtpv .ecw{margin:12px;border:1px solid #C9CED6}'
    + '#gtpv .ecbar{display:flex;align-items:center;gap:10px;background:#F4F5F7;border-bottom:3px solid #C8102E;padding:8px 12px;font-size:21px;font-weight:800}#gtpv .ecbar img{height:26px;width:auto}#gtpv .ecbar span{margin-left:auto;font-size:17px;color:#44506A;white-space:nowrap}'
    + '#gtpv .ecs{background:#3D4A5C;color:#fff;font-size:18px;font-weight:800;padding:6px 12px}'
    + '#gtpv table{width:100%;border-collapse:collapse;font-size:17px}#gtpv th{background:#E9ECF1;border:1px solid #C9CED6;padding:6px;font-weight:800;white-space:nowrap}'
    + '#gtpv td{border:1px solid #DDE1E7;padding:6px 8px;text-align:center}#gtpv td.l{text-align:left}#gtpv td.r{text-align:right;white-space:nowrap;font-weight:800}#gtpv tr.o td{background:#FFF4E6;color:#B35C00}'
    + '#gtpv .pvn{padding:0 16px 8px;font-size:16px;color:#44506A;line-height:1.5}'
    + '#gtpv .pvf{padding:12px 16px 16px;text-align:center}#gtpv .pvf button{min-height:60px;padding:0 28px;border-radius:14px;border:3px solid #1D4ED8;background:linear-gradient(#FFE45C,#FFC915);font-size:21px;font-weight:800;color:#1E2A4A;font-family:inherit;cursor:pointer}'
    + '@media (max-width:520px){#ec2 .gtr .gl{font-size:20px;min-width:0;flex-basis:100%}#ec2 .gtk{min-width:0}#gtpv table{font-size:15px}}';
  document.head.appendChild(gst);
  const simBand = () => '<div class="gtsim">🧪 시뮬레이션 · 저장 안 됨<small>이 화면에서 고친 값은 공유 저장소·이카운트로 가지 않아요 (시험용)</small></div>';
  function gtCard(d) {
    let h = '<div class="card gtc"><h3><span class="tag gtg">배합</span> 굴뚝빵 생지 · 배합 수 <small>배합 수를 넣으면 아래 「소모」 원료 기준값이 자동으로 들어가요</small></h3>';
    if (!GT.R) return h + '<div class="empty">' + (GT.err ? '⚠ ' + esc(GT.err) : '배합 기준을 불러오는 중…') + '</div></div>';
    const g = gtOf(d), bp = GT.R.yes && GT.R.yes.bongs;
    const line = (k, lb, sub) => '<div class="gtr"><div class="gl">' + lb + '<small>' + sub + '</small></div><div class="gs"><button type="button" class="gtb" data-e2="gtm" data-k="' + k + '" aria-label="하나 빼기">−</button><input type="text" inputmode="numeric" class="gti" data-e2g="' + k + '" value="' + (g[k] || 0) + '"><span class="gtu">배합</span><button type="button" class="gtb" data-e2="gtp" data-k="' + k + '" aria-label="하나 더하기">＋</button></div></div>';
    h += line('y', '굴뚝빵 묵지 포함', (bp ? '1배합 = ' + esc(bp) + '봉 참고 · ' : '') + '묵지 1봉씩 자동');
    h += line('n', '굴뚝빵 묵지 미포함', '1배합 봉 수는 확정 전 · 묵지 없음');
    const tot = (g.y || 0) + (g.n || 0);
    h += '<div class="gtsum">' + (tot ? '합계 <b>' + tot + '배합</b> (묵지 포함 ' + (g.y || 0) + ' · 미포함 ' + (g.n || 0) + ') → 아래 원료 기준값 자동' + (g.y ? ' · 묵지 ' + g.y + '봉' : '') : '배합 수를 넣어 주세요 (0도 됩니다)') + '<br><span>생산량(봉 수)은 자동으로 들어가지 않아요 — 위 「만든 제품」 숫자를 확인해 주세요.</span></div>';
    return h + '</div>'; }
  function gtRow(d, r) { const u = unitOf(r.u) || ''; const df = r1(r.v - r.usual, 1); const diff = Math.abs(df) >= (u === 'g' ? 1 : 0.001);
    const parts = (r.gparts || []).length > 1 ? r.gparts.join(' + ') + ' 합계' : '';
    const other = (r.by || []).filter(x => x !== '굴뚝빵 생지');
    const sub = '굴뚝빵 배합 기준' + (parts ? ' · ' + parts : '') + (other.length ? ' · ' + other.join(', ') + ' 평소 양 포함' : '');
    return '<div class="row hx gtrow' + (diff ? ' gtd' : '') + '"><div class="nm">' + esc(short(r.n)) + '<small>' + esc(sub) + '</small>' + (diff ? '<span class="gtx">직접 수정 ' + (df > 0 ? '+' : '') + fmt(df) + esc(u) + '</span>' : '') + '</div>'
      + '<div class="gtk"><em>기준값</em><b>' + fmt(r.usual) + ' ' + esc(u) + '</b></div>'
      + '<div class="gtk gta"><em>실제 사용값</em><input type="text" inputmode="decimal" data-e2m="' + esc(r.c) + '" value="' + esc(r.v) + '"></div><span class="u">' + esc(u) + '</span>'
      + (diff ? '<button type="button" class="gtrb" data-e2="gtusual" data-c="' + esc(r.c) + '">기준값으로 되돌리기</button>' : '')
      + (r.v > 0 ? xpHtml(d, 'm', r.c) : '') + '</div>'; }
  function gtPreview(d, Q) { let p = document.getElementById('gtpv'); if (p) p.remove();
    const man = new Set(((Q.gt && Q.gt.man) || []).map(m => m.c));
    let h = '<div class="pv"><div class="pvh">🧪 시뮬레이션 · 저장 안 됨<small>저장했다면 이렇게 들어갑니다 — 공유 저장소·이카운트에는 아무것도 가지 않았어요</small></div>';
    h += '<div class="pvm">생산일자 <b>' + esc(D2(d)) + '</b> · 저장한 사람 ' + esc(Q.who || '(작업자 미선택)') + (Q.gt ? ' · 굴뚝빵 배합 <b>묵지 포함 ' + Q.gt.y + ' · 미포함 ' + Q.gt.n + '</b>' : '') + '</div>';
    if (Q.gt) h += '<div class="pvm ' + (Q.gt.man.length ? 'o' : 'g') + '">' + (Q.gt.man.length ? '직접 수정한 칸 ' + Q.gt.man.length + '개 (기록에 남음): ' + Q.gt.man.map(m => esc(short(m.n)) + ' ' + (m.v - m.std > 0 ? '+' : '') + fmt(r1(m.v - m.std, 1)) + esc(unitOf(m.u) || '')).join(' · ') : '모든 원료가 기준값 그대로예요') + '</div>';
    h += '<div class="ecw"><div class="ecbar"><img src="ecount_logo.png" alt="ECOUNT"> 생산입고Ⅱ <span>일자 ' + esc(d.replace(/-/g, '/')) + '</span></div>';
    h += '<div class="ecs">생산 (만든 제품)</div><table><thead><tr><th>No</th><th>품목코드</th><th>품목명</th><th>수량</th><th>적요</th></tr></thead><tbody>' + Q.prod.map((x, i) => '<tr><td>' + (i + 1) + '</td><td>' + esc(x.c) + '</td><td class="l">' + esc(x.n) + '</td><td class="r">' + fmt(x.q) + '</td><td class="l">' + (x.e ? '소비기한 ' + esc(yy(x.e)) : '') + '</td></tr>').join('') + '</tbody></table>';
    h += '<div class="ecs">소모 (쓴 원료)</div><table><thead><tr><th>No</th><th>품목코드</th><th>품목명</th><th>수량</th><th>적요</th></tr></thead><tbody>' + (Q.cons.length ? Q.cons.map((x, i) => '<tr' + (man.has(x.c) ? ' class="o"' : '') + '><td>' + (i + 1) + '</td><td>' + esc(x.c) + '</td><td class="l">' + esc(x.n) + (man.has(x.c) ? ' (직접 수정)' : '') + '</td><td class="r">' + fmt(x.q) + '</td><td class="l">' + (x.e ? '소비기한 ' + esc(yy(x.e)) : '') + '</td></tr>').join('') : '<tr><td colspan="5">쓴 원료가 없습니다</td></tr>') + '</tbody></table></div>';
    h += '<div class="pvn">실제로 저장하면: 공유 저장소에 「ec2req~' + esc(d) + '」로 올라가고, 조조가 이카운트 웹자료올리기 자료를 준비 → 담당자가 이카운트에서 저장합니다.</div>';
    h += '<div class="pvf"><button type="button" data-gtx="1">닫기 (저장 안 됨)</button></div></div>';
    p = document.createElement('div'); p.id = 'gtpv'; p.innerHTML = h; p.addEventListener('click', e => { if (e.target.closest('[data-gtx]') || e.target === p) p.remove(); }); document.body.appendChild(p); p.scrollTop = 0;
    window.__gtLastSim = JSON.parse(JSON.stringify(Q)); }
  const st = document.createElement('style');
  st.textContent = ''
    + '#ec2{position:fixed;inset:0;z-index:99990;background:#16233F;overflow:auto;-webkit-overflow-scrolling:touch;font-family:Pretendard,"Noto Sans KR","Malgun Gothic",sans-serif;font-weight:600;color:#1E2A4A;word-break:keep-all}'
    + '#ec2 *{box-sizing:border-box}#ec2 .w{max-width:860px;margin:0 auto;padding:0 12px 120px}'
    + '#ec2 .top{position:sticky;top:0;z-index:2;background:#fff;border-bottom:6px solid ' + RED + ';box-shadow:0 2px 10px rgba(0,0,0,.25)}'
    + '#ec2 .top .in{max-width:860px;margin:0 auto;padding:10px 12px;display:flex;align-items:center;gap:12px}'
    + '#ec2 .top img{height:40px;width:auto;flex:none}'
    + '#ec2 .top .tt{flex:1;min-width:0}#ec2 .top .tt b{display:block;font-size:30px;font-weight:800;color:' + RED + ';line-height:1.15}'
    + '#ec2 .top .tt span{display:block;font-size:17px;color:#1E2A4A}'
    + '#ec2 .top .x{flex:none;min-height:54px;min-width:54px;padding:0 14px;border-radius:12px;border:1px solid #cfd6e4;background:#F1F3F5;font-size:18px;font-weight:700;color:#1E2A4A}'
    + '#ec2 .note{margin:12px 0;padding:10px 14px;border-radius:12px;background:#0E1830;color:#C9D3E6;font-size:16px;line-height:1.55}'
    + '#ec2 .note b{color:#fff}'
    + '#ec2 .day{display:flex;align-items:center;gap:8px;margin:12px 0}#ec2 .day b{flex:1;text-align:center;color:#fff;font-size:22px;white-space:nowrap}'
    + '#ec2 .day button{min-height:54px;min-width:64px;border-radius:12px;border:0;background:#F1F3F5;font-size:20px;font-weight:800;color:#1E2A4A}'
    + '#ec2 .card{background:#F1F3F5;border-radius:16px;padding:12px;margin:12px 0}'
    + '#ec2 .card h3{margin:2px 4px 10px;font-size:21px;font-weight:800;display:flex;align-items:center;gap:8px;flex-wrap:wrap}'
    + '#ec2 .card h3 .tag{font-size:14px;font-weight:800;color:#fff;background:' + RED + ';border-radius:8px;padding:3px 8px}'
    + '#ec2 .card h3 small{font-size:15px;font-weight:600;color:#44506A}'
    + '#ec2 .row{display:flex;align-items:center;gap:10px;background:#fff;border:1px solid #DDE2EA;border-radius:12px;padding:10px 12px;margin:8px 0}'
    + '#ec2 .row .nm{flex:1;min-width:0;font-size:18px;line-height:1.35}#ec2 .row .nm small{display:block;font-size:15px;color:#44506A;font-weight:600}'
    + '#ec2 .row .nm small.chg{color:#B35C00;font-weight:800}'
    + '#ec2 .row input{width:120px;min-height:54px;font-size:22px;font-weight:800;text-align:right;border:2px solid #9AA6BC;border-radius:10px;padding:0 10px;color:#1E2A4A;background:#fff;font-family:inherit}'
    + '#ec2 .row input:focus{outline:none;border-color:#1D4ED8;box-shadow:0 0 0 3px rgba(29,78,216,.25)}'
    + '#ec2 .row .u{width:34px;font-size:17px;color:#44506A;flex:none}'
    + '#ec2 .row .del,#ec2 .row .use{flex:none;min-height:46px;padding:0 10px;border-radius:10px;border:1px solid #cfd6e4;background:#F7F8FA;font-size:15px;font-weight:700;color:#1E2A4A}'
    + '#ec2 .row .use{background:#FFF6CC;border-color:#E8C200}'
    + '#ec2 .row.off{opacity:.75}#ec2 .row.zero .nm{color:#5B6478}'
    + '#ec2 .add{width:100%;min-height:54px;border-radius:12px;border:2px dashed #9AA6BC;background:transparent;font-size:18px;font-weight:700;color:#1E2A4A;margin-top:4px}'
    + '#ec2 .pick{display:grid;grid-template-columns:repeat(auto-fill,minmax(220px,1fr));gap:8px;margin-top:8px}'
    + '#ec2 .pick button{min-height:54px;text-align:left;padding:8px 12px;border-radius:12px;border:1px solid #cfd6e4;background:#fff;font-size:17px;font-weight:700;color:#1E2A4A;font-family:inherit}'
    + '#ec2 .empty{padding:14px;font-size:18px;color:#44506A;text-align:center;line-height:1.6}'
    + '#ec2 .st{margin:12px 0;padding:12px 14px;border-radius:12px;font-size:18px;line-height:1.5;background:#fff}'
    + '#ec2 .st.wait{border-left:8px solid #1D4ED8}#ec2 .st.done{border-left:8px solid #2B8A3E}#ec2 .st.chg{border-left:8px solid #E67700}'
    + '#ec2 .bar{position:fixed;left:0;right:0;bottom:0;z-index:3;background:#0E1830;padding:10px 12px calc(10px + env(safe-area-inset-bottom))}'
    + '#ec2 .bar .in{max-width:860px;margin:0 auto;display:flex;gap:10px}'
    + '#ec2 .bar button{min-height:60px;border-radius:14px;font-size:20px;font-weight:800;font-family:inherit}'
    + '#ec2 .bar .sv{flex:1;border:3px solid #1D4ED8;background:linear-gradient(#FFE45C,#FFC915);color:#1E2A4A;box-shadow:0 0 0 3px rgba(29,78,216,.25)}'
    + '#ec2 .bar .cc{flex:none;padding:0 16px;border:1px solid #44506A;background:#16233F;color:#fff}'
    + '#fld .ec2-go{display:flex;align-items:center;gap:12px;width:100%;min-height:62px;margin:10px 0 4px;padding:8px 14px;border-radius:14px;border:3px solid ' + RED + ';background:#fff;color:#1E2A4A;font-size:19px;font-weight:800;text-align:left;font-family:inherit;cursor:pointer}'
    + '#fld .ec2-go img{height:24px;width:auto;flex:none}#fld .ec2-go span{flex:1}#fld .ec2-go small{display:block;font-size:14px;font-weight:600;color:#44506A}'
    + '#fld .ec2-go em{font-style:normal;font-size:14px;font-weight:800;color:#fff;background:#1D4ED8;border-radius:8px;padding:3px 8px;flex:none}'
    + '#fld .ec2-go em.d{background:#2B8A3E}#fld .ec2-go em.c{background:#E67700}'
    + '.fsk-x{display:inline-block;margin:0 6px;padding:2px 8px;border-radius:7px;font-size:16px;font-weight:800;color:#fff;white-space:nowrap}.fsk-x.g{background:#2B8A3E}.fsk-x.o{background:#E65100}'
    + '#ec2 .row.hx{flex-wrap:wrap}'
    + '#ec2 .xp{flex-basis:100%;display:flex;align-items:center;gap:8px;flex-wrap:wrap;margin-top:2px;padding:8px 10px;border-radius:10px;background:#EEF8F0;border:1px solid #9BD3A8}'
    + '#ec2 .xp.no{background:#FFF4E6;border-color:#F0B37E}#ec2 .xp.semi{background:#F4F5F7;border-color:#D5DAE1}'
    + '#ec2 .xp .xl{font-size:17px;font-weight:800;color:#1B5E20;white-space:nowrap}#ec2 .xp.no .xl{color:#B35C00}#ec2 .xp.semi .xl{color:#44506A}'
    + '#ec2 .xp .xv{font-size:22px;font-weight:900;color:#111;white-space:nowrap}#ec2 .xp.no .xv{color:#B35C00}'
    + '#ec2 .xp .xs{flex:1;min-width:150px;font-size:15px;font-weight:700;color:#44506A;line-height:1.35}'
    + '#ec2 .xp .xb{position:relative;display:inline-flex;align-items:center;justify-content:center;min-height:54px;padding:0 14px;border-radius:10px;border:2px solid #8CC79A;background:#fff;font-size:17px;font-weight:800;color:#1B5E20;cursor:pointer;overflow:hidden;white-space:nowrap;font-family:inherit}'
    + '#ec2 .row .xb input{position:absolute;inset:0;width:100%;height:100%;min-height:0;opacity:0;cursor:pointer;border:0;padding:0;font-size:16px}'
    + '#ec2 .bar .pr{flex:none;padding:0 16px;border:2px solid #fff;background:#fff;color:#1E2A4A}'
    + '#ec2 .st.xw{border-left:8px solid #E67700}'
    + '@media (max-width:520px){#ec2 .top img{height:28px}#ec2 .top .tt b{font-size:24px}#ec2 .top .tt span{font-size:15px}#ec2 .row{flex-wrap:wrap}#ec2 .row .nm{flex-basis:100%}#ec2 .row input{flex:1}}';
  document.head.appendChild(st);

  const r1 = (v, d) => { const k = Math.pow(10, d); return Math.round(v * k) / k; };
  const D2 = d => { const t = new Date(d + 'T00:00:00'); return (t.getMonth() + 1) + '/' + t.getDate() + ' (' + '일월화수목금토'[t.getDay()] + ')'; };
  const addDay = (d, n) => { const t = new Date(d + 'T00:00:00'); t.setDate(t.getDate() + n); return t.getFullYear() + '-' + String(t.getMonth() + 1).padStart(2, '0') + '-' + String(t.getDate()).padStart(2, '0'); };
  const short = n => String(n || '').replace(/^(\[비상품\]\s*)?(D|DB|Db|G|GM|SD)\.\s*/, '$1').replace(/_gg\d+$/, '').trim();
  const whoNow = () => { try { return fldWk() || (S.settings && S.settings.reporter) || ''; } catch (e) { return ''; } };
  const std = code => { if (STD[code]) return { m: STD[code].m, div: 1, from: '' }; const s = SIB[code]; if (s && STD[s[0]]) return { m: STD[s[0]].m, div: s[1], from: s[0] }; return null; };
  const prodName = code => { try { const it = prodItem(code); if (it && it.name) return it.name; } catch (e) {} return (STD[code] && STD[code].n) || EXN[code] || code; };
  /* 원료 목록(추가용): 표준 자료에 나온 모든 원료 */
  const MATS = {}; Object.values(STD).forEach(p => p.m.forEach(m => { if (!MATS[m[0]]) MATS[m[0]] = { c: m[0], n: m[1], u: m[2] }; }));
  /* v002: 원료 넣기 목록에 생산실 원재료 이름표(2026-10-29 이카운트 g 품목)와 생산 기록에 나온 g 원료를 더함
     v016: 새 원료는 [이카운트 g 품목코드(_0 등), 이름, 'g'] 한 줄만 넣으면 됨. 소비기한 후보는 공장 자료 rawbuy.lots.items[같은 코드] 입고분(선입선출)에서 자동으로 오고,
           없으면 「날짜 고르기」로 직접 고름. 넣은 줄은 다른 원료와 같은 형식(양 수정·소비기한·지우기·✕ 빼기). */
  [["CH.A12_0","강력밀가루(코끼리)","g"],["CH.A13_0","중력밀가루(곰표)","g"],["MS24_0","박력밀가루","g"],["CH.A01_0","프랑스밀가루T65","g"],["CH.A06_0","K블레소레이유","g"],["CH.28_0","아몬드분말","g"],["CH.A10_0","하얀설탕","g"],["CH.138_0","갈색설탕","g"],["CP_01_0","코코넛슈가","g"],["GNFS69_0","벌꿀(잡화/사양)","g"],["CH.01_0","꽃소금","g"],["BK_01","게랑드 소금","g"],["CH.B2_01","탈지분유(서울)","g"],["CH.B01_0","우유(수입/건국)","g"],["LH26_0","고메버터(이즈니/엘르엔)","g"],["LH25_1","앵커버터(엔지그래스)","g"],["LH.2_0","마가린","g"],["SC02_0","냉동전란(에그앤리치)","g"],["CH.G02-1_0","드라이이스트(골드)","g"],["CH.B22_0","S500개량제","g"],["CH.25_1","몰트엑기스(액상,선인)","g"],["CH.139_0","식용유","g"],["GFS09_0","올리브유","g"],["CH.B23_0","펄솔트","g"],["AL01_0","특란","g"],["CH.95_0","양조간장","g"],["CH.247_0","검정깨","g"],["CH.202_0","파인소프트-202","g"],["IC01_0","볶은현미가루","g"],["CH.30_0","쇼트닝 4500","g"],["CH.07_0","파인소프트T","g"],["SD01","K데니시트-몽블랑_6시트*700g",6],["MUKJI_1","묵지 낱개 (굴뚝빵 반죽)","개"],["MUKJI_30","묵지 1봉 30개 (굴뚝빵 반죽)","봉"]].forEach(m => { if (!MATS[m[0]]) MATS[m[0]] = { c: m[0], n: m[1], u: m[2] }; });
  /* 화면 단위: g → g, 포장 들이를 알면 「개」(이카운트 수량 = 개 ÷ 들이), 모르면 이카운트 수량 그대로 */
  const unitOf = u => u === 'g' ? 'g' : (u === '개' || u === '봉') ? u : (u > 1 ? '개' : ''); /* v038: 묵지 낱개(개)·봉 단위 */
  const toShow = (u, ec) => u === 'g' ? Math.round(ec) : (u > 1 ? Math.round(ec * u * 10) / 10 : r1(ec, 3));
  const toEc = (u, v) => u === 'g' ? Math.round(v) : (u > 1 ? r1(v / u, 4) : r1(v, 4));

  /* ── 소비기한 (2026-11-09 Aside) ──
     만든 제품: ① 그날 생산량 입력 때 넣은 소비기한 ② 품목 설정 일수 ③ 기본 규칙(EXP_DAYS) — 반제품(생지·배합·소스)은 비워도 됨, 마늘바게트는 직접 고름
     쓴 원료: ① 이카운트 매입 기록의 「먼저 쓸 입고분」(선입선출) 소비기한 ② 앞 날짜에 저장한 같은 원료 값 ③ 직접 고름
     저장하면 줄마다 e(소비기한)·es(어디서 온 값)가 같이 저장되고, 조조는 __ec2Queue()의 memo(「소비기한 27.08.02」)를 이카운트 적요에 넣는다. */
  const okY = v => /^\d{4}-\d{2}-\d{2}$/.test(String(v || '')) && !isNaN(Date.parse(v + 'T00:00:00'));
  const yy = v => okY(v) ? v.slice(2).replace(/-/g, '.') : '';
  const wdY = v => okY(v) ? '일월화수목금토'[new Date(v + 'T00:00:00').getDay()] : '';
  const dDiff = (a, b) => Math.round((Date.parse(a + 'T00:00:00') - Date.parse(b + 'T00:00:00')) / 864e5);
  const noteX = n => { const m = /소비기한\s*(\d{2})\.(\d{2})\.(\d{2})/.exec(String(n || '')); return m ? '20' + m[1] + '-' + m[2] + '-' + m[3] : ''; };
  const semiP = code => /배합|소스|생지/.test(prodName(code));
  const famCodes = code => { try { const it = prodItem(code); const F = it && prodFamily(it); if (F) return { head: F.B || F.E || F.N || it, codes: [F.B, F.E, F.N].filter(Boolean).map(x => x.code).concat(code) }; return { head: it || { code, name: prodName(code) }, codes: [code] }; } catch (e) { return { head: { code, name: prodName(code) }, codes: [code] }; } };
  function pDef(d, code) {
    const F = famCodes(code);
    try { const P = prodS(); let best = ''; const take = l => { if (!l || !F.codes.includes(l.code)) return; const e = noteX(l.note); if (e && (!best || e < best)) best = e; };
      (P.log || []).forEach(en => { if (en && en.date === d && en.status !== 'cancel') (en.lines || []).forEach(take); });
      if (!best && P.draft && P.draft.date === d) (P.draft.lines || []).forEach(l => { if (Number(l.qty) > 0) take(l); });
      if (best) return { v: best, src: (window.FSK && FSK.isMan(code, d, best)) ? '직접 수정 (생산량 입력 때 확인)' : '생산량 입력 때 넣은 값' }; } catch (e) {}
    /* v004 (2026-12-15): 식품안전나라 기준표(FSK_SHELF) 한 곳만 — 품목 설정 shelf·EXP_DAYS는 쓰지 않음 */
    try { const L = FSK.std(code, d); if (L && L.k === 'std') return { v: L.v, src: L.label, fsk: 1 };
      if (L && L.k === 'none') return { v: '', src: (L.sub === 'unrep' ? '⛔ ' + FSK.NOTE.unrep + ' · 날짜 직접 입력' : L.sub === 'dough' ? FSK.NOTE.dough : '식품안전나라 기준이 없는 제품 · 포장 날짜를 직접 골라 주세요'), none: 1 }; } catch (e) {}
    if (semiP(code)) return { v: '', src: '' };
    if (window.FSK) return { v: '', src: '' };
    const its = [F.head].concat(F.codes.map(c => { try { return prodItem(c); } catch (e) { return null; } })).filter(Boolean);
    for (const it of its) { const s = it.shelf; if (s !== '' && s != null && !isNaN(Number(s)) && Number(s) > 0) return { v: addDay(d, Math.round(Number(s))), src: '생산일 + ' + Math.round(Number(s)) + '일 (품목 설정)' }; }
    const nm = String((F.head && F.head.name) || prodName(code));
    if (/마늘바게트/.test(nm) && !/치즈듬뿍/.test(nm)) return { v: '', src: '마늘바게트는 180일·360일이 섞여 있어 직접 골라 주세요' };
    try { const r = (typeof EXP_DAYS !== 'undefined' ? EXP_DAYS : []).find(x => x[0].test(nm)); if (r) return { v: addDay(d, r[1]), src: '생산일 + ' + r[1] + '일 (기본 규칙)' }; } catch (e) {}
    return { v: '', src: '' };
  }
  const FIFO = {}; let fifoAt = 0;
  function loadFifo() { if (fifoAt && Date.now() - fifoAt < 600000) return; fifoAt = Date.now();
    try { Promise.resolve(facLoad()).then(F => { const rb = F && (F.rawbuy || (F.factory && F.factory.rawbuy)); const L = rb && rb.lots && rb.lots.items; if (!L) return; let n = 0;
      Object.keys(L).forEach(c => { try { const f = fifoCalc(c, L[c]).first; if (f && f.k === 'exp' && okY(f.ed)) { if (FIFO[c] !== f.ed) { FIFO[c] = f.ed; n++; } } else if (f && f.k === 'mfg' && okY(f.ed)) { if (FIFO['mfg:' + c] !== f.ed) { FIFO['mfg:' + c] = f.ed; n++; } } } catch (e) {} });
      if (n && document.getElementById('ec2') && !ui.typing) paint(); }).catch(() => {}); } catch (e) {} }
  function lastSaved(c, d) { const E = store(); let best = null; Object.keys(E.req).forEach(k => { if (k >= d) return; const q = E.req[k]; ((q && q.cons) || []).forEach(z => { if (z.c === c && okY(z.e) && (!best || k > best.k)) best = { k, e: z.e }; }); }); return best; }
  function mDef(d, c) { if (FIFO[c]) return { v: FIFO[c], src: '먼저 쓸 입고분 (선입선출)' }; const L = lastSaved(c, d); if (L) return { v: L.e, src: (+L.k.slice(5, 7)) + '/' + (+L.k.slice(8)) + '에 넣은 값' };
    if (FIFO['mfg:' + c]) return { v: '', src: '소비기한 표시가 없는 원료 (제조일 ' + yy(FIFO['mfg:' + c]) + ')', mfg: 1 }; return { v: '', src: '' }; }

  const store = () => { S.ec2 = S.ec2 || {}; S.ec2.req = S.ec2.req || {}; S.ec2.done = S.ec2.done || {}; S.ec2.draft = S.ec2.draft || {}; return S.ec2; };
  function stateOf(d) { const E = store(); const q = E.req[d], dn = E.done[d]; if (!q || q.x === 0) return dn ? 'done' : 'none'; if (dn && (dn.ts || '') >= (q.ts || '')) return 'done'; return dn ? 'chg' : 'wait'; }

  /* ── 공유(다른 기기·사무실 PC) ── */
  function share(kind, d, obj) { try { if (shareOn()) nbQueue({ ts: obj.ts || new Date().toISOString(), week: '', code: d, name: kind === 'ec2req' ? 'ECOUNT 생산입고Ⅱ 입력 요청' : 'ECOUNT 생산입고Ⅱ 입력 완료', kind, note: JSON.stringify(obj) }); else toast('작업자 입력 연동이 꺼져 있어 사무실 PC로 안 갑니다'); } catch (e) {} }
  try {
    const _w = shareWire; shareWire = function (r) { if (r && (r.kind === 'ec2req' || r.kind === 'ec2done')) return Object.assign({}, r, { kind: 'plog', code: r.kind + '~' + r.code, note: JSON.stringify({ x: r.kind, n: r.note || '' }) }); return _w(r); };
    const _u = shareUnwire; shareUnwire = function (r) { try { const m = r && r.kind === 'plog' && /^(ec2req|ec2done)~(\d{4}-\d{2}-\d{2})$/.exec(String(r.code || '')); if (m) { let n = {}; try { n = JSON.parse((JSON.parse(r.note || '{}') || {}).n || '{}') || {}; } catch (e) {}
          const E = store(); const A = m[1] === 'ec2req' ? E.req : E.done; const cur = A[m[2]];
          if (!cur || (cur.ts || '') < (r.ts || '')) { if (!n.ts) n.ts = r.ts; A[m[2]] = n; save(); if (document.getElementById('ec2') && !ui.typing) setTimeout(paint, 0); else if (typeof FLD !== 'undefined' && FLD.open && FLD.step === 'home') setTimeout(fieldRender, 0); }
          return r; } } catch (e) {} return _u(r); };
    try { const _t = shareRowText; shareRowText = function (row) { if (row && row.kind === 'ec2req') return String(row.code || '') + ' ECOUNT 생산입고Ⅱ 원료 사용량 입력 요청'; if (row && row.kind === 'ec2done') return String(row.code || '') + ' ECOUNT 생산입고Ⅱ 입력 완료'; return _t(row); }; } catch (e) {}
  } catch (e) {}

  /* ── 화면 상태 ── */
  const ui = { d: '', pickP: false, pickM: false, typing: false };
  /* 초안: {prod:{코드:수량}, cons:{원료코드:화면값}, addM:[원료코드], ts} — 이 기기에만 */
  const SIMD = {};   /* v044: ?sim=1 시뮬레이션 — 고친 값은 이 화면 메모리에만(이 기기 저장·공유 안 함) */
  function draft(d) { if (SIM) return SIMD[d] || null; const E = store(); return E.draft[d] || null; }
  function setDraft(d, f) { if (SIM) { const x = SIMD[d] || (SIMD[d] = { prod: null, cons: {}, addM: [], ts: '' }); f(x); x.ts = new Date().toISOString(); return; } const E = store(); const x = E.draft[d] || (E.draft[d] = { prod: null, cons: {}, addM: [], ts: '' }); f(x); x.ts = new Date().toISOString(); save(); }
  /* 그날 생산(이카운트로 보낸 생산량 기준) — 초안이나 저장한 요청이 있으면 그것 */
  function prodOf(d) {
    const dr = draft(d); if (dr && dr.prod) return dr.prod;
    const q = store().req[d]; if (q && q.prod && q.x !== 0 && !(dr && dr.fresh)) { const o = {}; q.prod.forEach(p => { o[p.c] = p.q; }); return Object.assign(o, newProd(d)); }
    const o = {}; try { const by = ccpProdByDate()[d] || {}; Object.values(by).forEach(x => { if (x.ec > 0 && x.code) o[x.code] = r1(x.ec, 3); }); } catch (e) {} return o;
  }
  /* v040 (2026-12-17 조조, 이혜영 상무님 「마늘소스 쪽이 이카운트·K-HACCP에 안 들어간다」):
     아침에 ECOUNT 입력을 한 번 저장(12/17 09:04 데니쉬 생지 37)한 뒤 저녁에 보낸 생산량(육쪽마늘빵·마늘바게트·크림·마늘소스, 18:08)이
     ECOUNT 입력 화면에 안 들어오고 「저장됨」으로만 보였음 → 저장한 요청에 없는 새 생산을 자동으로 더하고 「다시 저장」을 띄움.
     저장할 때 그때 보낸 생산 코드(seen)를 같이 남겨, 직원이 일부러 뺀 제품은 다시 붙지 않게 함. */
  function newProd(d) { const q = store().req[d]; if (!q || !q.prod || q.x === 0) return {}; const dr = draft(d); if (dr && (dr.prod || dr.fresh)) return {};
    const have = new Set(q.prod.map(p => p.c).concat(q.seen || [])); const o = {};
    try { const by = ccpProdByDate()[d] || {}; Object.values(by).forEach(x => { if (x.ec > 0 && x.code && !have.has(x.code)) o[x.code] = r1(x.ec, 3); }); } catch (e) {} return o; }
  window.__ec2NewProd = d => newProd(d || fldD());
  /* 평소대로 계산한 원료 사용량(이카운트 수량): 자주 쓰는 것(≥60%)과 가끔 쓰는 것 */
  function calc(prod) {
    const out = {};
    Object.entries(prod).forEach(([code, q]) => { const s = std(code); if (!s || !(q > 0)) return;
      s.m.forEach(m => { const o = out[m[0]] || (out[m[0]] = { c: m[0], n: m[1], u: m[2], ec: 0, occ: 0, by: [] }); const v = q * m[3] / s.div; if (m[4] >= 60) { o.ec += v; o.by.push(short(prodName(code))); } else { o.occ += v; if (STD[code] && STD[code].src) o.rcp = 1; } }); });
    return out;
  }
  function rows(d) {
    const prod0 = prodOf(d), G = gtSkip(prod0) ? gtOf(d) : null, prod = G ? omitP(prod0, 'DBS31') : prod0, C = calc(prod), dr = draft(d) || { cons: {}, addM: [] }, q = store().req[d];
    /* v044 굴뚝빵 배합: DBS31 원료는 옛 배합표 값 대신 「배합 수 × 1배합 기준」 */
    if (G) Object.values(gtBase(G)).forEach(b => { const o = C[b.c] || (C[b.c] = { c: b.c, n: b.n, u: b.u, ec: 0, occ: 0, by: [] }); o.ec += b.ec; o.gt = b.ec; o.gparts = b.parts; o.by.push('굴뚝빵 생지'); });
    const gNew = G && G.mine ? gtCodes() : null;   /* 이 화면에서 배합 수를 고쳤으면 그 원료는 저장값 대신 새 기준값 */
    const saved = {}; if (!dr.fresh && q && q.cons && q.x !== 0) q.cons.forEach(c => { saved[c.c] = c; });
    const NP0 = newProd(d), NP = G ? omitP(NP0, 'DBS31') : NP0, Cn = Object.keys(NP).length ? calc(NP) : null;   /* v040: 저장 뒤 새 생산분 원료는 저장값에 더함 */
    const codes = new Set([...Object.keys(C), ...(dr.addM || []), ...Object.keys(saved)]);
    return [...codes].map(c => { const k = C[c] || { c, n: (MATS[c] || saved[c] || {}).n || c, u: (MATS[c] || saved[c] || {}).u ?? 0, ec: 0, occ: 0, by: [] };
      const usual = toShow(k.u, k.ec), occ = toShow(k.u, k.occ);
      let v = dr.cons && dr.cons[c] != null ? dr.cons[c] : (saved[c] && !(gNew && gNew.has(c)) ? (Cn && Cn[c] ? Number(saved[c].v || 0) + toShow(k.u, Cn[c].ec) : saved[c].v) : usual);
      return { c, n: k.n, u: k.u, usual, occ, v: Number(v) || 0, by: k.by, rcp: k.rcp, gt: k.gt != null ? toShow(k.u, k.gt) : null, gparts: k.gparts || null, added: !C[c] || (!k.ec && !k.occ) };
    }).sort((a, b) => (a.u === 'g') - (b.u === 'g') || (b.usual > 0) - (a.usual > 0) || String(a.n).localeCompare(String(b.n), 'ko'));
  }

  function savedLine(d, k, c) { const dr = draft(d); if (dr && dr.fresh) return null; const q = store().req[d]; if (!q || q.x === 0) return null; return ((k === 'p' ? q.prod : q.cons) || []).find(z => z.c === c) || null; }
  function xOf(d, k, c) { const dr = draft(d), X = dr && (k === 'p' ? dr.pexp : dr.cexp);
    if (X && Object.prototype.hasOwnProperty.call(X, c)) return { v: X[c] || '', src: X[c] ? '직접 고름' : '직접 지움', set: 1 };
    const s = savedLine(d, k, c); if (s && 'e' in s) return { v: s.e || '', src: s.e ? (s.es || '저장한 값') : '비운 채 저장함', saved: 1 };
    return Object.assign({ def: 1 }, k === 'p' ? pDef(d, c) : mDef(d, c)); }
  const xSemi = (k, c) => k === 'p' ? (semiP(c) && (((window.FSK && FSK.look(c)) || {}).k !== 'none')) : !!FIFO['mfg:' + c];   /* v004: 식품안전나라 미등록 생지는 직접 입력(빈칸이면 빈칸으로 셈) */
  function xpHtml(d, k, c) { const x = xOf(d, k, c), v = x.v, semi = xSemi(k, c), n = v ? dDiff(v, d) : null;
    const bad = v && n < 0; const cls = v ? (bad ? ' no' : '') : (semi ? ' semi' : ' no');
    let sub = x.src || '';
    if (v && k === 'p' && !/^생산일/.test(sub)) sub = '생산일 + ' + n + '일' + (sub ? ' · ' + sub : '');
    if (!v && !sub) sub = semi ? '반제품은 비워 둬도 돼요' : (k === 'p' ? '날짜를 골라 주세요' : '포장에 적힌 소비기한을 골라 주세요');
    if (bad) sub = (k === 'p' ? '⚠ 생산일보다 앞 날짜예요' : '⚠ 생산일에 이미 지난 날짜예요') + ' · ' + sub;
    /* v004: 식품안전나라 기준 라벨(자동/직접 수정)·오입력 빨강 경고 */
    let chip = '', redH = '', cls2 = cls; if (k === 'p' && v && window.FSK) { try { const J = FSK.judge(c, d, v); if (J.red.length) { redH = '<span class="xs" style="color:#B71C1C;font-weight:800">⚠ ' + esc(J.red.join(' · ')) + '</span>'; cls2 = ' no'; }
      if (J.diff) { chip = FSK.isMan(c, d, v) ? '<span class="fsk-x o">직접 수정</span>' : '<span class="fsk-x o">기준 ' + J.diff.m + '개월(' + esc(J.diff.v.replace(/-/g, '.')) + ')과 다름 · 저장 때 확인</span>'; } else if (J.std && J.std.k === 'std') chip = '<span class="fsk-x g">' + esc(J.std.label) + '</span>'; } catch (e) {} }
    const A = ' data-k="' + k + '" data-c="' + esc(c) + '"';
    return '<div class="xp' + cls2 + '"><span class="xl">📅 소비기한</span><span class="xv">' + (v ? esc(v.replace(/-/g, '.')) + ' (' + wdY(v) + ')' : (semi ? '없음' : '비어 있음')) + '</span>' + chip + '<span class="xs">' + esc(sub) + '</span>' + redH
      + '<label class="xb">날짜 고르기<input type="date" data-e2x="' + k + '" data-c="' + esc(c) + '" value="' + esc(v) + '"></label>'
      + (x.set ? '<button type="button" class="xb" data-e2="xdef"' + A + '>' + (k === 'p' ? '기준값으로 되돌리기' : '처음 값으로') + '</button>' : v ? '<button type="button" class="xb" data-e2="xclr"' + A + '>지우기</button>' : '') + '</div>'; }
  function xMiss(d) { const prod = prodOf(d); let n = 0; Object.entries(prod).forEach(([c, q]) => { if (q > 0 && !xOf(d, 'p', c).v && !xSemi('p', c)) n++; }); rows(d).forEach(r => { if (r.v > 0 && !xOf(d, 'm', r.c).v && !xSemi('m', r.c)) n++; }); return n; }
  function oldSave(d) { const q = store().req[d], dr = draft(d); if (!q || q.x === 0 || (dr && dr.fresh)) return false; return ![].concat(q.prod || [], q.cons || []).some(z => 'e' in z); }

  /* ── 인쇄: 이정현 과장 「생산·소모 일지」처럼 A4 한 장 (화면에 보이는 값 그대로) ── */
  function printHtml(d) {
    const prod = prodOf(d), R = rows(d).filter(r => r.v > 0), E = store(), q = E.req[d], dn = E.done[d], s = stateOf(d), dr = draft(d);
    const P = Object.entries(prod).filter(([, v]) => v > 0);
    const edited = !!(dr && (dr.prod || dr.fresh || Object.keys(dr.cons || {}).length || Object.keys(dr.pexp || {}).length || Object.keys(dr.cexp || {}).length));
    const t = x => { try { const z = new Date(x); return (z.getMonth() + 1) + '/' + z.getDate() + ' ' + String(z.getHours()).padStart(2, '0') + ':' + String(z.getMinutes()).padStart(2, '0'); } catch (e) { return ''; } };
    const D = new Date(d + 'T00:00:00'); const dl = D.getFullYear() + '. ' + String(D.getMonth() + 1).padStart(2, '0') + '. ' + String(D.getDate()).padStart(2, '0') + '. (' + wdY(d) + ')';
    const stt = s === 'none' || edited ? ['warn', '⚠ 저장 전 화면 값' + (s !== 'none' ? ' (저장한 뒤 고침)' : '')] : s === 'done' ? ['ok', '✔ 이카운트 입력 완료' + (dn && dn.slip ? ' · 전표 ' + dn.slip : '')] : s === 'chg' ? ['warn', '✎ 다시 저장 · 조조 수정 대기'] : ['info', '● 저장됨 · 조조 입력 대기'];
    const xCell = (k, c) => { const x = xOf(d, k, c); if (x.v) return '<td class="x">' + esc(yy(x.v)) + '</td>'; return xSemi(k, c) ? '<td class="x semi">해당 없음</td>' : '<td class="x miss">[확인 필요]<br>비어 있음</td>'; };
    let h = '<!doctype html><html lang="ko"><head><meta charset="utf-8"><title>생산·소모 일지 ' + d + '</title><style>'
      + '@page{size:A4 portrait;margin:10mm}*{box-sizing:border-box;-webkit-print-color-adjust:exact;print-color-adjust:exact}'
      + 'body{margin:0;font-family:"Malgun Gothic","맑은 고딕","Noto Sans KR",sans-serif;color:#111;word-break:keep-all;overflow-wrap:break-word;line-break:strict}'
      + '.hd{display:flex;align-items:flex-end;justify-content:space-between;gap:10px;border-bottom:4px solid #0B3A8F;padding-bottom:6px}'
      + '.hd h1{margin:0;font-size:24pt;font-weight:800;color:#0B3A8F;letter-spacing:-.5px}.hd .sub{font-size:11pt;font-weight:700;color:#333}'
      + '.ec{font-size:11pt;font-weight:800;color:#C8102E;border:2px solid #C8102E;border-radius:6px;padding:3px 8px;white-space:nowrap}'
      + 'table{width:100%;border-collapse:collapse;margin-top:8px;table-layout:fixed}th,td{border:1px solid #333;padding:6px 6px;font-size:12pt;vertical-align:middle}'
      + 'th{background:#DCE6F5;color:#0B2A66;font-weight:800;text-align:center}thead{display:table-header-group}tr{break-inside:avoid}'
      + '.info th{width:16%}.info td{font-weight:700}.nw{white-space:nowrap}.c{text-align:center}.r{text-align:right;white-space:nowrap}'
      + '.sec{margin-top:12px;background:#0B3A8F;color:#fff;font-size:14pt;font-weight:800;padding:6px 10px}'
      + 'td.x{text-align:center;font-weight:900;font-size:13pt;white-space:nowrap;color:#0B3A8F}td.x.miss{color:#B35C00;background:#FFF4E6;font-size:10.5pt;font-weight:800}td.x.semi{color:#555;font-size:10.5pt;font-weight:700}'
      + '.k{font-weight:800}.k.p{color:#0B3A8F}.k.m{color:#7A2E00}.small{display:block;font-size:9.5pt;font-weight:700;color:#8A4B00}'
      + '.st{display:inline-block;font-weight:800;padding:2px 8px;border-radius:5px;border:2px solid}.st.ok{color:#1B6E2E;border-color:#1B6E2E;background:#EAF7EC}.st.warn{color:#9A3B00;border-color:#C25B00;background:#FFF1E0}.st.info{color:#0B3A8F;border-color:#0B3A8F;background:#EAF0FA}'
      + '.foot{display:flex;gap:8px;margin-top:12px;break-inside:avoid}.memo{flex:1;border:1px solid #333;min-height:70px;padding:6px 8px;font-size:11pt}.memo b{color:#0B3A8F}'
      + '.sign{border-collapse:collapse;margin:0;width:auto}.sign th,.sign td{width:80px;text-align:center}.sign td{height:52px}'
      + '.meta{margin-top:6px;font-size:9.5pt;color:#333;display:flex;justify-content:space-between;gap:8px}'
      + '</style></head><body>';
    h += '<div class="hd"><div><h1>빵을그리다 생산·소모 일지</h1><div class="sub">이카운트 생산입고Ⅱ 입력 자료 · 소비기한 포함</div></div><span class="ec">ECOUNT 생산입고Ⅱ</span></div>';
    h += '<table class="info"><tr><th>생산일자</th><td class="nw">' + esc(dl) + '</td><th>저장한 사람</th><td>' + esc(q && q.x !== 0 ? (q.who || '') + ' · ' + t(q.ts) : '—') + '</td></tr>'
      + '<tr><th>상태</th><td colspan="3"><span class="st ' + stt[0] + '">' + esc(stt[1]) + '</span></td></tr></table>';
    h += '<div class="sec">생산 · 만든 제품 <span style="font-size:10.5pt;font-weight:700">(이카운트 「생산」 칸)</span></div>';
    h += '<table><colgroup><col style="width:9%"><col style="width:17%"><col><col style="width:13%"><col style="width:17%"></colgroup><thead><tr><th>구분</th><th>품목코드</th><th>품목명</th><th>수량</th><th>소비기한</th></tr></thead><tbody>';
    if (!P.length) h += '<tr><td colspan="5" class="c">만든 제품이 없습니다</td></tr>';
    P.forEach(([c, v]) => { h += '<tr><td class="c k p">생산</td><td class="c">' + esc(c) + '</td><td>' + esc(prodName(c)) + '</td><td class="r">' + esc(fmt(v)) + (/배합/.test(prodName(c)) ? ' 배합' : '') + '</td>' + xCell('p', c) + '</tr>'; });
    h += '</tbody></table>';
    h += '<div class="sec">소모 · 실제로 쓴 원료 <span style="font-size:10.5pt;font-weight:700">(이카운트 「소모」 칸)</span></div>';
    h += '<table><colgroup><col style="width:9%"><col style="width:15%"><col><col style="width:14%"><col style="width:13%"><col style="width:15%"></colgroup><thead><tr><th>구분</th><th>품목코드</th><th>품목명</th><th>사용량</th><th>이카운트 수량</th><th>소비기한</th></tr></thead><tbody>';
    if (!R.length) h += '<tr><td colspan="6" class="c">쓴 원료가 없습니다</td></tr>';
    R.forEach(r => { const u = unitOf(r.u); const diff = r.usual > 0 && Math.abs(r.v - r.usual) >= Math.max(1, r.usual * 0.005);
      h += '<tr><td class="c k m">소모</td><td class="c">' + esc(r.c) + '</td><td>' + esc(r.n) + (diff ? '<span class="small">[평소와 다름] 평소 ' + esc(fmt(r.usual)) + esc(u) + ' → ' + (r.v > r.usual ? '+' : '') + esc(fmt(r1(r.v - r.usual, 1))) + esc(u) + '</span>' : '') + '</td><td class="r">' + esc(fmt(r.v)) + ' ' + esc(u) + '</td><td class="r">' + esc(fmt(toEc(r.u, r.v))) + '</td>' + xCell('m', r.c) + '</tr>'; });
    h += '</tbody></table>';
    h += '<div class="foot"><div class="memo"><b>특이사항</b></div><table class="sign"><tr><th>작성</th><th>확인</th></tr><tr><td></td><td></td></tr></table></div>';
    h += '<div class="meta"><span>소비기한은 이카운트 적요에 「소비기한 YY.MM.DD」로 들어갑니다. [확인 필요] 칸은 포장 표시를 보고 적어 주세요.</span><span class="nw">출력 ' + esc(t(new Date().toISOString())) + ' · 소비기한·인쇄 ' + XV + '</span></div>';
    return h + '</body></html>';
  }
  /* v049 (2026-12-23 이혜영 상무님 「키오스크에 프린터 연결이 안 돼 있어 사무실 프린터 00빵으로 출력되도록」): A4 생산·소모 일지를
     HACCP 일지 인쇄 서버(drawbread01, 현장점검 앱 「저장·출력」과 같은 서버)로 보내 빵을그리다 사무실 프린터(HP ePrint)에서 나오게 함.
     프린터 주소는 서버 스크립트 속성에만 있음. 공유 저장소 열쇠로 로그인 확인, 하루 한도는 서버 규칙. 시험 모드면 제목에 [시험]. */
  const PRT_URL = 'https://script.google.com/macros/s/AKfycbxdExI_8G23JNOWDnlENyql_UOpJi21wAJ4yLNFxgkMvHNQS5qM6r4oVEs-80NLgyrKxA/exec';
  function officeSend(d, mode, dest) { let key = ''; try { key = (window.WLOCK && WLOCK.shareKey && WLOCK.shareKey()) || ''; } catch (e) {}
    if (!key) return Promise.resolve({ ok: false, error: '로그인 열쇠를 찾지 못했어요. 앱을 다시 열어 주세요' });
    let by = ''; try { by = (typeof fldWk === 'function' && fldWk()) || ''; } catch (e) {}
    return fetch(PRT_URL, { method: 'POST', headers: { 'Content-Type': 'text/plain;charset=utf-8' }, body: JSON.stringify({ key, action: 'print', mode: mode || undefined, form: 'ec2', date: d, title: '생산·소모 일지', by, dest: dest || undefined, html: printHtml(d), test: !!window.WR_TEST }) }).then(r => r.json()); }
  window.__ec2OfficePreview = d => officeSend(d || ui.d, 'preview');
  function printOffice(dest) { const d = ui.d; const pc = dest === 'pc', pn = pc ? '사무실 PC 프린터(00, 상무님 사무실 HP)' : '빵을그리다 사무실 프린터(00빵)'; const prod = prodOf(d); if (!Object.values(prod).some(v => v > 0)) { toast('인쇄할 생산 자료가 없어요'); return; }
    if (!confirm(D2(d) + ' 생산·소모 일지(원료 포함)를\n' + pn + '로 보낼까요?\n\n1~2분 뒤 프린터에서 나옵니다.')) return;
    toast('🖨 사무실 프린터로 보내는 중…', 8000);
    officeSend(d, undefined, pc ? 'pc' : undefined).then(j => { if (j && j.ok) toast('✅ ' + (pc ? '사무실 PC 프린터(00)' : '사무실 프린터(00빵)') + '로 보냈어요 · ' + (j.at || '') + ' · ' + (j.pages || 1) + '쪽', 6000); else toast('⚠ ' + ((j && j.error) || '보내지 못했어요. 다시 눌러 주세요'), 7000); }, () => toast('⚠ 인터넷 연결을 확인한 뒤 다시 눌러 주세요', 6000)); }
  function printDay() { const d = ui.d; const prod = prodOf(d); if (!Object.values(prod).some(v => v > 0)) { toast('인쇄할 생산 자료가 없어요'); return; }
    const html = printHtml(d); let fr = document.getElementById('ec2pf'); if (fr) fr.remove();
    fr = document.createElement('iframe'); fr.id = 'ec2pf'; fr.setAttribute('aria-hidden', 'true'); fr.style.cssText = 'position:fixed;right:0;bottom:0;width:1px;height:1px;border:0;opacity:0;pointer-events:none';
    document.body.appendChild(fr); const w = fr.contentWindow; w.document.open(); w.document.write(html); w.document.close();
    toast('인쇄 창을 여는 중… 「단면」으로 골라 주세요', 3500);
    setTimeout(() => { try { w.focus(); w.print(); } catch (e) { toast('인쇄 창을 열지 못했어요'); } }, 400); }


  /* ── 키오스크 영수증(72mm) 인쇄 v003 (2026-11-13 08:30, 사용자 「생산·CCP 출력은 선명한데 생산·소모 일지는 흐리게 나와」) ──
     원인: A4 세로 양식을 72mm 감열 프린터로 보내 크롬이 약 1/3로 줄여 찍고, 회색·파란 배경이 점무늬로 번졌음.
     그래서 「🖨 인쇄」는 「일지 출력」과 같은 72mm 흑백 영수증으로 바꿈(배경색 없음, 글자 13px 이상). A4는 「A4」 버튼으로 남김. */
  function receiptHtml(d) {
    const prod = prodOf(d), R = rows(d).filter(r => r.v > 0), E = store(), q = E.req[d], dn = E.done[d], s = stateOf(d), dr = draft(d);
    const P = Object.entries(prod).filter(([, v]) => v > 0);
    const edited = !!(dr && (dr.prod || dr.fresh || Object.keys(dr.cons || {}).length || Object.keys(dr.pexp || {}).length || Object.keys(dr.cexp || {}).length));
    const t = x => { try { const z = new Date(x); return (z.getMonth() + 1) + '/' + z.getDate() + ' ' + String(z.getHours()).padStart(2, '0') + ':' + String(z.getMinutes()).padStart(2, '0'); } catch (e) { return ''; } };
    const D = new Date(d + 'T00:00:00');
    const stt = s === 'none' || edited ? '⚠ 저장 전 화면 값' + (s !== 'none' ? ' (저장 뒤 고침)' : '') : s === 'done' ? '✔ 이카운트 입력 완료' + (dn && dn.slip ? ' · 전표 ' + dn.slip : '') : s === 'chg' ? '✎ 다시 저장 · 조조 수정 대기' : '● 저장됨 · 조조 입력 대기';
    const xc = (k, c) => { const x = xOf(d, k, c); if (x.v) return '<td class="x">' + esc(yy(x.v)) + '</td>'; return xSemi(k, c) ? '<td class="x sm">해당 없음</td>' : '<td class="x"><span class="miss">확인 필요</span></td>'; };
    const css = '*{box-sizing:border-box}html,body{margin:0;padding:0;background:#fff;color:#000}body{width:72mm;padding:1mm 1.5mm 4mm;font-family:"Malgun Gothic","맑은 고딕","Noto Sans KR",sans-serif;font-size:13px;line-height:1.3;font-weight:700;word-break:keep-all}'
      + '.hd{text-align:center;border-bottom:2px solid #000;padding-bottom:1.5mm;margin-bottom:1mm}.hd .t{font-size:17px;font-weight:900}.hd .d{font-size:19px;font-weight:900;margin-top:.5mm}.hd .s{font-size:11px}'
      + '.stt{border:1.5px solid #000;padding:.6mm 1mm;font-size:12px;font-weight:900;margin:1mm 0}.who{font-size:11px;text-align:right}'
      + '.sh{border-top:2px solid #000;border-bottom:1.5px solid #000;padding:.6mm .5mm;font-size:15px;font-weight:900;margin-top:1.5mm;display:flex;justify-content:space-between;align-items:baseline}.sh span{font-size:11px}'
      + 'table{width:100%;border-collapse:collapse;table-layout:fixed}th{font-size:11px;font-weight:700;border-bottom:1px solid #000;padding:.3mm .2mm;text-align:center}'
      + 'td{padding:.6mm .3mm;border-bottom:1px dotted #000;font-variant-numeric:tabular-nums;font-size:13px;vertical-align:middle;text-align:center}'
      + 'td.l{text-align:left;font-size:13px;font-weight:800}td.l small{display:block;font-size:11px;font-weight:700}td.q{text-align:right;white-space:nowrap}td.x{white-space:nowrap;font-weight:900}td.x.sm{font-size:11px;font-weight:700}'
      + '.miss{border:1.5px solid #000;padding:0 .8mm;font-size:11px}.df{display:block;font-size:11px;font-weight:900}'
      + '.memo{border:1.5px solid #000;min-height:14mm;padding:.6mm 1mm;margin-top:2mm;font-size:12px}.sign{display:flex;gap:2mm;margin-top:1.5mm}.sign div{flex:1;border:1.5px solid #000;height:11mm;font-size:11px;padding:.3mm 1mm}'
      + '.ft{font-size:10.5px;margin-top:1.5mm}.ft2{font-size:10px;text-align:center;margin-top:1mm}';
    let h = '<!DOCTYPE html><html lang="ko"><head><meta charset="utf-8"><title>생산·소모 ' + d + '</title><style id="pg">@page{size:72mm 200mm;margin:0}</style><style>' + css + '</style></head><body>';
    h += '<div class="hd"><div class="t">빵을그리다 생산·소모 일지</div><div class="d">' + D.getFullYear() + '년 ' + (D.getMonth() + 1) + '월 ' + D.getDate() + '일 (' + esc(wdY(d)) + ')</div><div class="s">이카운트 생산입고Ⅱ · 출력 ' + esc(t(new Date().toISOString())) + '</div></div>';
    h += '<div class="stt">' + esc(stt) + '</div>' + (q && q.x !== 0 && q.who ? '<div class="who">저장 ' + esc(q.who) + ' · ' + esc(t(q.ts)) + '</div>' : '');
    h += '<div class="sh">생산 · 만든 제품 <span>' + P.length + '개</span></div><table><colgroup><col style="width:50%"><col style="width:20%"><col style="width:30%"></colgroup><tr><th style="text-align:left">품목</th><th>수량</th><th>소비기한</th></tr>';
    if (!P.length) h += '<tr><td colspan="3">만든 제품이 없습니다</td></tr>';
    P.forEach(([c, v]) => { h += '<tr><td class="l">' + esc(prodName(c)) + '<small>' + esc(c) + '</small></td><td class="q">' + esc(fmt(v)) + (/배합/.test(prodName(c)) ? ' 배합' : '') + '</td>' + xc('p', c) + '</tr>'; });
    h += '</table>';
    h += '<div class="sh">소모 · 쓴 원료 <span>' + R.length + '개</span></div><table><colgroup><col style="width:50%"><col style="width:20%"><col style="width:30%"></colgroup><tr><th style="text-align:left">원료</th><th>사용량</th><th>소비기한</th></tr>';
    if (!R.length) h += '<tr><td colspan="3">쓴 원료가 없습니다</td></tr>';
    R.forEach(r => { const u = unitOf(r.u); const diff = r.usual > 0 && Math.abs(r.v - r.usual) >= Math.max(1, r.usual * 0.005);
      h += '<tr><td class="l">' + esc(r.n) + '<small>' + esc(r.c) + ' · 이카운트 ' + esc(fmt(toEc(r.u, r.v))) + '</small>' + (diff ? '<span class="df">[평소와 다름] 평소 ' + esc(fmt(r.usual)) + esc(u) + '</span>' : '') + '</td><td class="q">' + esc(fmt(r.v)) + esc(u) + '</td>' + xc('m', r.c) + '</tr>'; });
    h += '</table>';
    h += '<div class="memo">특이사항</div><div class="sign"><div>작성</div><div>확인</div></div>';
    h += '<div class="ft">소비기한은 이카운트 적요에 「소비기한 YY.MM.DD」로 들어갑니다. 「확인 필요」는 포장 표시를 보고 적어 주세요.</div><div class="ft2">생산·소모 일지 영수증 ' + XV + '</div>';
    return h + '</body></html>';
  }
  function printReceipt() { const d = ui.d; const prod = prodOf(d); if (!Object.values(prod).some(v => v > 0)) { toast('인쇄할 생산 자료가 없어요'); return; }
    let f = document.getElementById('ec2pf'); if (f) f.remove();
    f = document.createElement('iframe'); f.id = 'ec2pf'; f.setAttribute('aria-hidden', 'true'); f.style.cssText = 'position:fixed;right:0;bottom:0;width:80mm;height:10px;border:0;opacity:0;pointer-events:none';
    document.body.appendChild(f); const doc = f.contentDocument; doc.open(); doc.write(receiptHtml(d)); doc.close();
    toast('인쇄 창을 여는 중…', 2500);
    setTimeout(() => { try { const hh = Math.ceil(doc.body.scrollHeight * 25.4 / 96) + 6; doc.getElementById('pg').textContent = '@page{size:72mm ' + Math.max(60, hh) + 'mm;margin:0}'; f.contentWindow.focus(); f.contentWindow.print(); } catch (e) { toast('인쇄 창을 열지 못했어요'); } }, 400); }

  function statusHtml(d) {
    const s = stateOf(d), E = store(), q = E.req[d], dn = E.done[d];
    const NP = Object.keys(newProd(d));
    if (NP.length) return '<div class="st chg">🆕 <b>저장한 뒤 새로 보낸 생산 ' + NP.length + '개가 더해졌어요</b><br>' + esc(NP.map(c => short(prodName(c))).join(', ')) + '<br>원료 양을 확인하고 아래 <b>「저장」을 한 번 더</b> 눌러 주세요. 다시 저장해야 이카운트에 들어갑니다.</div>';
    const t = x => { try { const z = new Date(x); return (z.getMonth() + 1) + '/' + z.getDate() + ' ' + String(z.getHours()).padStart(2, '0') + ':' + String(z.getMinutes()).padStart(2, '0'); } catch (e) { return ''; } };
    if (s === 'wait') return '<div class="st wait">📨 <b>저장됨 · 조조 입력 기다리는 중</b><br>' + esc(q.who || '') + ' · ' + t(q.ts) + ' 저장. 고쳐서 다시 저장해도 돼요.</div>';
    if (s === 'chg') return '<div class="st chg">✏️ <b>이카운트에 넣은 뒤 다시 고쳐 저장했어요</b><br>조조가 이카운트 전표' + (dn.slip ? ' (' + esc(dn.slip) + ')' : '') + '를 고칠 거예요.</div>';
    if (s === 'done') return '<div class="st done">✅ <b>이카운트 입력 완료</b>' + (dn.slip ? ' · 전표 ' + esc(dn.slip) : '') + '<br>' + esc(dn.who || '조조') + ' · ' + t(dn.ts) + '</div>';
    return '';
  }

  function paint() {
    let box = document.getElementById('ec2'); if (!box) return;
    const d = ui.d, prod = prodOf(d), R = rows(d), pc = Object.keys(prod);
    let h = '<div class="top">' + (SIM ? simBand() : '') + '<div class="in"><img src="ecount_logo.png" alt="ECOUNT"><div class="tt"><b>ECOUNT 입력 화면</b><span>생산입고Ⅱ · 생산 + 원료 + 소비기한 · ' + XV + ' · ' + XB + '</span></div><button type="button" class="x" data-e2="close">✕ 닫기</button></div></div><div class="w">';
    h += '<div class="note">이 화면은 <b>이카운트용</b>이에요. K-HACCP 일지와는 상관없어요.<br>실제로 쓴 원료 양을 고쳐서 저장하면 <b>조조가 이카운트 생산입고Ⅱ에 넣어요.</b></div>';
    h += '<div class="day"><button type="button" data-e2="prev">‹</button><b>' + esc(D2(d)) + (d === today() ? ' 오늘' : '') + '</b><button type="button" data-e2="next"' + (d >= today() ? ' disabled style="opacity:.35"' : '') + '>›</button></div>';
    h += statusHtml(d);
    if (oldSave(d)) h += '<div class="st xw">📅 <b>소비기한 칸이 생기기 전에 저장한 자료예요</b><br>아래에 미리 채운 소비기한을 확인하고 「저장」을 한 번 더 눌러 주세요.</div>';
    else { const mx = xMiss(d); if (mx) h += '<div class="st xw">📅 <b>소비기한이 빈 줄 ' + mx + '개</b><br>줄마다 「날짜 고르기」로 넣어 주세요. 비운 채로도 저장은 돼요.</div>'; }
    /* 생산 */
    h += '<div class="card"><h3><span class="tag">생산</span> 만든 제품 <small>이카운트 「생산」 칸</small></h3>';
    if (!pc.length) h += '<div class="empty">이 날 이카운트로 보낸 생산량이 없어요.<br>아래 「＋ 제품 넣기」로 고르세요.</div>';
    pc.forEach(c => { const sd = std(c); h += '<div class="row hx"><div class="nm">' + esc(short(prodName(c))) + '<small>' + esc(c) + (sd && sd.from ? ' · 박스 기준 ÷ ' + sd.div : '') + (c === 'DBS31' && gtSkip(prod) ? ' · 원료는 아래 「배합 수」로 자동' : STD[c] && STD[c].src ? ' · 평소 값: ' + STD[c].src : (sd ? '' : ' · 평소 값 없음 → 「＋ 원료 넣기」로')) + '</small></div><input type="text" inputmode="decimal" data-e2p="' + esc(c) + '" value="' + esc(prod[c]) + '"><span class="u">' + (/배합/.test(prodName(c)) ? '배합' : '') + '</span><button type="button" class="del" data-e2="delp" data-c="' + esc(c) + '">빼기</button>' + xpHtml(d, 'p', c) + '</div>'; });
    h += '<button type="button" class="add" data-e2="pickP">＋ 제품 넣기</button>';
    if (ui.pickP) { h += '<div class="pick">' + pickCodes().filter(c => !(c in prod)).sort((a, b) => ((STD[b] || {}).k || 0) - ((STD[a] || {}).k || 0)).map(c => '<button type="button" data-e2="addp" data-c="' + esc(c) + '">' + esc(short(prodName(c))) + '</button>').join('') + '</div>'; }
    h += '</div>';
    if (GT_ON() && Number(prod.DBS31) > 0) h += gtCard(d);   /* v044 굴뚝빵 배합 수 */
    /* 소모 */
    h += '<div class="card"><h3><span class="tag">소모</span> 실제로 쓴 원료 <small>이카운트 「소모」 칸 · 평소 값이 미리 들어 있어요</small></h3>';
    if (!R.length) h += '<div class="empty">제품을 넣으면 평소 쓰는 원료가 나와요.</div>';
    const dAdd = new Set(((draft(d) || {}).addM) || []);   /* v016: 「＋ 원료 넣기」로 넣은 원료도 다른 원료와 같은 줄 형식(소비기한·날짜 고르기·지우기·빼기) */
    R.forEach(r => { if (r.gt != null) { h += gtRow(d, r); return; } const u = unitOf(r.u); const mine = r.added && dAdd.has(r.c); const diff = r.usual > 0 && Math.abs(r.v - r.usual) >= Math.max(1, r.usual * 0.005);
      const sub = (r.usual > 0 ? '평소대로면 ' + fmt(r.usual) + (u || '') : r.occ > 0 ? (r.rcp ? '배합표 값 ' : '가끔 쓰는 원료 · 평소 ') + fmt(r.occ) + (u || '') : '직접 넣은 원료 · 평소 값 없음 (쓴 양을 직접 넣어요)') + (r.u > 1 ? ' · 이카운트 ' + fmt(toEc(r.u, r.v)) + ' (' + r.u + '개 들이)' : r.u ? '' : ' · 이카운트 수량');
      h += '<div class="row' + (r.v || mine ? ' hx' : ' zero') + '"><div class="nm">' + esc(short(r.n)) + '<small' + (diff ? ' class="chg"' : '') + '>' + esc(sub) + (diff ? ' → ' + (r.v > r.usual ? '+' : '') + fmt(r1(r.v - r.usual, 1)) + (u || '') : '') + '</small></div>'
        + (r.occ > 0 && !r.v ? '<button type="button" class="use" data-e2="occ" data-c="' + esc(r.c) + '">평소 값 넣기</button>' : '')
        + '<input type="text" inputmode="decimal" data-e2m="' + esc(r.c) + '" value="' + esc(r.v) + '"><span class="u">' + esc(u) + '</span>'
        + (r.usual > 0 && diff ? '<button type="button" class="del" data-e2="usual" data-c="' + esc(r.c) + '">평소대로</button>' : '') + (mine ? '<button type="button" class="del" data-e2="delm" data-c="' + esc(r.c) + '">✕ 빼기</button>' : '') + (r.v > 0 || mine ? xpHtml(d, 'm', r.c) : '') + '</div>'; });
    h += '<button type="button" class="add" data-e2="pickM">＋ 원료 넣기</button>';
    if (ui.pickM) { const have = new Set(R.map(r => r.c)); h += '<div class="pick">' + Object.values(MATS).filter(m => !have.has(m.c)).sort((a, b) => String(a.n).localeCompare(String(b.n), 'ko')).map(m => '<button type="button" data-e2="addm" data-c="' + esc(m.c) + '">' + esc(short(m.n)) + '</button>').join('') + '</div>'; }
    h += '</div>';
    h += '<div class="note">평소 값 = ' + esc(EC2_AT) + '에서 제품 1개(박스·배합)당 쓴 양. 숫자를 고치면 주황 글씨로 평소와 차이가 보여요.</div>';
    h += '</div><div class="bar"><div class="in"><button type="button" class="cc" data-e2="reset">처음 값으로</button><button type="button" class="pr" data-e2="print">🖨 인쇄</button><button type="button" class="cc a4" data-e2="printA4">A4</button><button type="button" class="pr" data-e2="printOffice">🏢 00빵 출력</button><button type="button" class="pr" data-e2="printPc">🖨 00 출력</button><button type="button" class="sv" data-e2="save">' + (SIM ? '🧪 저장 미리보기 (실제 저장 안 함)' : '💾 저장 → 조조가 이카운트에 입력') + '</button></div></div>';
    const y = box.scrollTop; box.innerHTML = h; box.scrollTop = y;
  }

  function open(d) {
    ui.d = d || (typeof fldD === 'function' ? fldD() : today()); ui.pickP = ui.pickM = false;
    let box = document.getElementById('ec2'); if (!box) { box = document.createElement('div'); box.id = 'ec2'; document.body.appendChild(box); bind(box); }
    box.style.display = ''; paint(); box.scrollTop = 0; loadFifo(); try { gtLoad(); } catch (e) {}
  }
  function close() { const b = document.getElementById('ec2'); if (b) b.remove(); try { if (FLD.open) fieldRender(); } catch (e) {} }
  const num = s => { const v = Number(String(s).replace(/,/g, '').trim()); return isFinite(v) && v >= 0 ? v : null; };

  function bind(box) {
    box.addEventListener('focusin', e => { if (e.target.matches('input')) { ui.typing = true; try { e.target.select(); } catch (x) {} } });
    box.addEventListener('focusout', e => { if (e.target.matches('input')) { ui.typing = false; const to = e.relatedTarget; if (to && to.closest && to.closest('#ec2 button')) return; setTimeout(() => { const ae = document.activeElement; if (!(ae && box.contains(ae) && ae.matches('input'))) paint(); }, 0); } });
    box.addEventListener('change', e => { const t = e.target, d = ui.d;
      if (t.dataset.e2p) { const v = num(t.value); if (v == null) { toast('숫자로 넣어 주세요'); paint(); return; } setDraft(d, x => { x.prod = Object.assign({}, prodOf(d)); x.prod[t.dataset.e2p] = v; }); }
      else if (t.dataset.e2m) { const v = num(t.value); if (v == null) { toast('숫자로 넣어 주세요'); paint(); return; } setDraft(d, x => { x.cons[t.dataset.e2m] = v; }); }
      else if (t.dataset.e2g) { const v = num(t.value); if (v == null || v > 99 || Math.round(v) !== v) { toast('배합 수는 0~99 사이 정수로 넣어 주세요'); paint(); return; } gtSet(d, t.dataset.e2g, v); }
      else if (t.dataset.e2x) { if (!okY(t.value)) return; const K = t.dataset.e2x === 'p' ? 'pexp' : 'cexp'; setDraft(d, x => { x[K] = Object.assign({}, x[K] || {}); x[K][t.dataset.c] = t.value; }); ui.typing = false; paint(); }
    });
    box.addEventListener('keydown', e => { if (e.key === 'Enter' && e.target.matches('input')) e.target.blur(); });
    box.addEventListener('click', e => { const di = e.target.closest('input[data-e2x]'); if (di) { try { if (di.showPicker) di.showPicker(); } catch (x) {} return; } const b = e.target.closest('[data-e2]'); if (!b) return; const a = b.dataset.e2, c = b.dataset.c, d = ui.d;
      if (a === 'close') return close();
      if (a === 'prev' || a === 'next') { const n = addDay(d, a === 'prev' ? -1 : 1); if (n > today()) return; ui.d = n; ui.pickP = ui.pickM = false; paint(); box.scrollTop = 0; return; }
      if (a === 'pickP') { ui.pickP = !ui.pickP; return paint(); }
      if (a === 'pickM') { ui.pickM = !ui.pickM; return paint(); }
      if (a === 'addp') { setDraft(d, x => { x.prod = Object.assign({}, prodOf(d)); x.prod[c] = 1; }); ui.pickP = false; paint(); const i = box.querySelector('[data-e2p="' + CSS.escape(c) + '"]'); if (i) i.focus(); return; }
      if (a === 'delp') { setDraft(d, x => { x.prod = Object.assign({}, prodOf(d)); delete x.prod[c]; }); return paint(); }
      if (a === 'addm') { setDraft(d, x => { x.addM = (x.addM || []).concat(c); x.cons[c] = 0; }); ui.pickM = false; paint(); const i = box.querySelector('[data-e2m="' + CSS.escape(c) + '"]'); if (i) i.focus(); return; }
      if (a === 'delm') { setDraft(d, x => { x.addM = (x.addM || []).filter(z => z !== c); if (x.cons) delete x.cons[c]; if (x.cexp) { x.cexp = Object.assign({}, x.cexp); delete x.cexp[c]; } }); return paint(); }
      if (a === 'occ') { const r = rows(d).find(z => z.c === c); if (r) setDraft(d, x => { x.cons[c] = r.occ; }); return paint(); }
      if (a === 'usual') { setDraft(d, x => { delete x.cons[c]; }); return paint(); }
      if (a === 'gtm' || a === 'gtp') { const k = b.dataset.k, g = gtOf(d); gtSet(d, k, Math.max(0, Math.min(99, (g[k] || 0) + (a === 'gtp' ? 1 : -1)))); return paint(); }
      if (a === 'gtusual') { setDraft(d, x => { const g = gtOf(d); x.gt = { y: g.y, n: g.n }; if (x.cons) delete x.cons[c]; }); return paint(); }
      if (a === 'reset') { if (!confirm('이 날 고친 값을 지우고 처음 값(이카운트로 보낸 생산량 + 평소 원료 양)으로 돌릴까요?')) return; const fr = { prod: null, cons: {}, addM: [], fresh: true, ts: new Date().toISOString() }; if (SIM) { SIMD[d] = fr; return paint(); } const E = store(); E.draft[d] = fr; save(); return paint(); }
      if (a === 'xdef' || a === 'xclr') { const K = b.dataset.k === 'p' ? 'pexp' : 'cexp'; setDraft(d, x => { x[K] = Object.assign({}, x[K] || {}); if (a === 'xdef') delete x[K][c]; else x[K][c] = ''; }); return paint(); }
      if (a === 'print') return printReceipt();
      if (a === 'printA4') return printDay(); if (a === 'printOffice') return printOffice(); if (a === 'printPc') return printOffice('pc');
      if (a === 'save') return doSave();
    });
  }

  function doSave() {
    const d = ui.d, prod = prodOf(d), R = rows(d);
    const P = Object.entries(prod).filter(([, q]) => q > 0).map(([c, q]) => { const x = xOf(d, 'p', c); return { c, n: prodName(c), q, e: x.v || '', es: x.v ? x.src || '' : '' }; });
    if (!P.length) { toast('만든 제품을 먼저 넣어 주세요'); return; }
    const C = R.filter(r => r.v > 0).map(r => { const x = xOf(d, 'm', r.c); return { c: r.c, n: r.n, u: r.u, v: r.v, q: toEc(r.u, r.v), std: toEc(r.u, r.usual), e: x.v || '', es: x.v ? x.src || '' : '' }; });
    if (P.some(p => p.e && dDiff(p.e, d) < 0)) { toast('제품 소비기한이 생산일보다 앞이에요 — 날짜를 다시 골라 주세요', 4000); return; }
    /* v004 오입력 방지: 연도 오타·생산일과 같은 날은 저장 안 함, 식품안전나라 기준과 다른 날짜는 한 번 확인 → em(직접 수정) */
    if (window.FSK) { const bads = [], difs = []; P.forEach(p => { if (!p.e) return; const J = FSK.judge(p.c, d, p.e); const red = J.red.filter(x => !/깁니다|짧습니다/.test(x)); if (red.length) bads.push(p.n + ': ' + red[0]); else if (J.diff && !FSK.isMan(p.c, d, p.e)) difs.push({ p, J }); else if (J.diff) { p.em = 1; p.es = '직접 수정'; } });
      if (bads.length) { toast('⚠ ' + bads[0] + ' — 날짜를 다시 골라 주세요', 5000); return; }
      if (difs.length) { if (!confirm('식품안전나라 기준과 다른 소비기한이 ' + difs.length + '개 있습니다.\n\n' + difs.map(x => '- ' + x.p.n + ': 입력 ' + x.p.e + ' / 기준 ' + x.J.diff.m + '개월(' + x.J.diff.v + ')' + (Math.abs(x.J.diff.g) > 30 ? ' ⚠ ' + Math.abs(x.J.diff.g) + '일 차이' : '')).join('\n') + '\n\n이대로 저장할까요?')) return;
        difs.forEach(x => { if (!SIM) FSK.setMan(x.p.c, d, x.p.e); x.p.em = 1; x.p.es = '직접 수정'; }); } }
    const xm = P.filter(p => !p.e && !xSemi('p', p.c)).length + C.filter(z => !z.e && !xSemi('m', z.c)).length;
    const ch = R.filter(r => r.usual > 0 && Math.abs(r.v - r.usual) >= Math.max(1, r.usual * 0.005)).length;
    if (!SIM && !confirm(D2(d) + ' ECOUNT 생산입고Ⅱ 자료를 저장할까요?\n\n제품 ' + P.length + '개 · 원료 ' + C.length + '개' + (ch ? ' (평소와 다른 원료 ' + ch + '개)' : ' (모두 평소대로)') + '\n소비기한: ' + (xm ? '빈 줄 ' + xm + '개 (비운 채 저장돼요)' : '모두 들어 있어요') + '\n저장하면 조조가 이카운트에 넣어요.')) return;
    let seen = []; try { seen = Object.values(ccpProdByDate()[d] || {}).filter(x => x.ec > 0 && x.code).map(x => x.code); } catch (e) {}
    const Q = { ts: new Date().toISOString(), who: whoNow(), date: d, prod: P, cons: C, n: C.length, ch, xv: XV, xm, seen };
    /* v044 굴뚝빵 배합 기록: 배합 구성 + 기준과 다르게 직접 고친 칸 */
    const G = gtSkip(prod) ? gtOf(d) : null; if (G && (G.y > 0 || G.n > 0)) Q.gt = { y: G.y, n: G.n, v: 'v001', man: R.filter(r => r.gt != null && Math.abs(r.v - r.usual) >= (r.u === 'g' ? 1 : 0.001)).map(r => ({ c: r.c, n: r.n, u: r.u, std: r.usual, v: r.v })) };
    if (SIM) { gtPreview(d, Q); toast('🧪 시뮬레이션 — 저장하지 않았어요 (미리보기만)'); return; }
    const E = store(); E.req[d] = Q; delete E.draft[d]; save(true); share('ec2req', d, Q);
    toast('저장했어요 · 조조가 이카운트에 넣을게요'); paint();
  }

  /* ── 조조(Aside)용 ── */
  window.__ec2Queue = function () { const E = store(); return Object.keys(E.req).sort().filter(d => { const s = stateOf(d); return s === 'wait' || s === 'chg'; }).map(d => { const o = Object.assign({ date: d, state: stateOf(d), prevSlip: (E.done[d] || {}).slip || '' }, JSON.parse(JSON.stringify(E.req[d])));
    /* 소비기한: 줄마다 e(날짜)·memo(이카운트 적요 「소비기한 27.08.02」). 소비기한 칸 전에 저장한 자료는 기본값을 채우고 eAuto:1 */
    (o.prod || []).forEach(p => { if (!('e' in p)) { const f = pDef(d, p.c); p.e = f.v || ''; p.es = f.src || ''; p.eAuto = 1; } p.memo = p.e ? '소비기한 ' + yy(p.e) : ''; });
    (o.cons || []).forEach(z => { if (!('e' in z)) { const f = mDef(d, z.c); z.e = f.v || ''; z.es = f.src || ''; z.eAuto = 1; } z.memo = z.e ? '소비기한 ' + yy(z.e) : ''; });
    return o; }); };
  window.__ec2PrintHtml = d => printHtml(d || ui.d || today());
  window.__ec2ReceiptHtml = d => receiptHtml(d || ui.d || today());
  window.__ec2LoadFifo = loadFifo;
  window.__ec2MarkDone = function (d, slip, by) { const E = store(); const q = E.req[d]; if (!q) return false; const D = { ts: new Date().toISOString(), who: by || '조조', slip: String(slip || ''), req: q.ts }; E.done[d] = D; save(true); share('ec2done', d, D); try { if (document.getElementById('ec2')) paint(); } catch (e) {} return true; };
  window.__ec2Open = open;
  window.__ec2CurD = () => (document.getElementById('ec2') ? ui.d : null);   /* v052: 이카운트 반영 확인(field_ec2chk.js)이 지금 보는 날짜를 앎 */
  window.__ec2Std = function () { return { at: EC2_AT, std: STD, sib: SIB }; };

  /* ── 생산실 첫 화면에 들어가는 버튼 ── */
  function homeBtn() { if (!FLD.open || FLD.step !== 'home') return; const box = document.getElementById('fld'); if (!box || box.querySelector('.ec2-go')) return;
    const d = fldD(), s = stateOf(d);
    const nn = Object.keys(newProd(d)).length;
    const tag = (SIM ? '<em style="background:#7048E8">🧪 시뮬레이션</em>' : '') + (nn ? '<em class="c">새 생산 ' + nn + '개 · 다시 저장</em>' : s === 'done' ? '<em class="d">입력 완료</em>' : s === 'wait' ? '<em>저장됨</em>' : s === 'chg' ? '<em class="c">다시 저장됨</em>' : '');
    const html = '<button type="button" class="ec2-go" data-e2go="1"><img src="ecount_logo.png" alt="ECOUNT"><span>ECOUNT 입력 (생산입고Ⅱ)<small>실제로 쓴 원료 양 · 소비기한 · 인쇄 · K-HACCP와 상관없음</small></span>' + tag + '</button>';
    const anchor = box.querySelector('.fapp-foot') || box.querySelector('details') ;
    if (anchor && anchor.parentNode) anchor.insertAdjacentHTML('beforebegin', html); else { const last = box.lastElementChild; (last || box).insertAdjacentHTML('beforeend', html); }
  }
  function verTag() { const sm = document.querySelector('#fld .rqbar small'); if (sm && !sm.querySelector('.ec2x-ver')) sm.insertAdjacentHTML('beforeend', '<span class="ec2x-ver"> · ECOUNT 소비기한·인쇄 ' + XV + ' · ' + XB + '</span>'); }
  const _r = fieldRender; fieldRender = function () { const r = _r.apply(this, arguments); try { homeBtn(); } catch (e) {} try { verTag(); setTimeout(verTag, 0); } catch (e) {} return r; };
  setTimeout(() => { try { loadFifo(); verTag(); } catch (e) {} }, 8000);
  if (SIM) { try { const pl = document.createElement('div'); pl.className = 'gtsim-pill'; pl.textContent = '🧪 시뮬레이션 모드 · ECOUNT 입력은 저장 안 됨'; document.body.appendChild(pl); } catch (e) {} }
  window.__gt = { on: GT_ON, sim: SIM, live: GT_LIVE, load: gtLoad, ok: () => !!GT.R, err: () => GT.err, base: g => { const o = gtBase(g); const r = {}; Object.values(o).forEach(x => { r[x.c] = toShow(x.u, x.ec); }); return r; } };
  document.addEventListener('click', e => { const t = e.target.closest && e.target.closest('#fld [data-e2go]'); if (!t) return; e.preventDefault(); e.stopPropagation(); open(fldD()); }, true);
  try { if (FLD.open) fieldRender(); } catch (e) {}
})();


/* ── 버튼 누름 확인 소리 (2026-11-04, 사용자 요청 「버튼을 누르면 인식했다는 소리」) ──
   생산실·CCP 일지 화면에서 버튼·누를 수 있는 칸을 누르면 짧은 「띡」 소리 + (진동 되는 기기면) 짧은 진동.
   소리 파일 없이 브라우저가 직접 만든다. 기록·저장에는 손대지 않는다.
   끄기: localStorage 'fld_beep' = 'off'. 이 블록을 지우면 예전처럼 소리 없음. */
(function () {
  if (!window.FIELD_APP || window.__fldBeep) return; window.__fldBeep = 1;
  let ac = null, last = 0;
  const SEL = 'button, a[href], [onclick], [role="button"], summary, select, input[type="checkbox"], input[type="radio"], input[type="button"], input[type="submit"]';
  function target(el) {
    if (!el || !el.closest) return null;
    const t = el.closest(SEL); if (t) return t;
    for (let n = el, i = 0; n && n.nodeType === 1 && i < 6; n = n.parentElement, i++) { try { if (getComputedStyle(n).cursor === 'pointer') return n; } catch (e) { return null; } }
    return null;
  }
  function beep() {
    try { if (localStorage.getItem('fld_beep') === 'off') return; } catch (e) {}
    const now = Date.now(); if (now - last < 90) return; last = now;
    try {
      if (!ac) { const C = window.AudioContext || window.webkitAudioContext; if (!C) return; ac = new C(); }
      if (ac.state === 'suspended') ac.resume();
      const t0 = ac.currentTime, o = ac.createOscillator(), g = ac.createGain();
      o.type = 'sine'; o.frequency.setValueAtTime(1320, t0); o.frequency.exponentialRampToValueAtTime(990, t0 + 0.08);
      g.gain.setValueAtTime(0.0001, t0); g.gain.exponentialRampToValueAtTime(0.35, t0 + 0.008); g.gain.exponentialRampToValueAtTime(0.0001, t0 + 0.11);
      o.connect(g); g.connect(ac.destination); o.start(t0); o.stop(t0 + 0.12);
    } catch (e) {}
    try { if (navigator.vibrate) navigator.vibrate(20); } catch (e) {}
  }
  window.__fldBeepPlay = beep;
  window.addEventListener('click', e => { const t = target(e.target); if (!t || t.disabled) return; beep(); }, true);
})();


/* ══ 제목줄 날짜 옆에 「오늘」을 크게 (2026-11-04 Aside, 사용자 「생산일지를 터치하면 날짜가 나오는데 상단에 오늘이라는 표시가 날짜와 같이 크게, 지금은 좀 묻혀」) ══
   - 보는 날짜가 오늘이면 날짜 바로 옆에 노란 「오늘」 배지(날짜와 같은 크기·굵기).
   - 오늘이 아니면 원래 노란 글자 「오늘 아님」을 빨간 배지로 바꿔 지난 날짜를 보고 있다는 걸 바로 알게 함.
   - 휴대폰처럼 아주 좁은 화면(400px 이하)은 날짜를 숨기던 자리에 배지만 보여 줌.
   - 바로 위 블록들(제목줄 fhd)이 만든 글을 바꾸기만 함. 저장·자료는 건드리지 않음. */
(function () {
  if (!window.FIELD_APP) return;
  const st = document.createElement('style');
  st.textContent = '#fld .fhd .fhd-dt{display:inline-flex;align-items:center;gap:10px}'
    + '#fld .fhd .fhd-dt .fdt-t{font-size:inherit!important;font-weight:800;color:#fff!important;opacity:1!important;margin:0;padding:0;background:none;border:0;display:inline}'
    + '#fld .fhd .fhd-dt .ftd{display:inline-block;padding:4px 14px;border-radius:10px;font-size:inherit!important;font-weight:900;line-height:1.15;letter-spacing:1px;margin:0}'
    + '#fld .fhd .fhd-dt .ftd.on{background:#FFD43B;color:#0D1C42;box-shadow:0 0 0 3px rgba(255,212,59,.35)}'
    + '#fld .fhd .fhd-dt .ftd.off{background:#E03131;color:#fff;letter-spacing:0}'
    + '#fld .fhd .fhd-dt.is-today{border-color:#FFD43B;background:rgba(255,212,59,.16)}'
    + '#fld .fhd .fhd-dt.not-today{border-color:#FF8787;background:rgba(224,49,49,.18)}'
    + '@media (max-width:720px){#fld .fhd .fhd-dt{gap:6px}#fld .fhd .fhd-dt .ftd{padding:3px 8px;border-radius:8px}}'
    + '@media (max-width:400px){#fld .fhd .fhd-dt{display:inline-flex!important;padding:0;border:0;background:none!important;margin-left:6px}#fld .fhd .fhd-dt .fdt-t{display:none}#fld .fhd .fhd-dt .ftd{font-size:14px}}';
  document.head.appendChild(st);
  const _head = fldHead;
  fldHead = function () {
    const h = _head.apply(this, arguments);
    try {
      return h.replace(/<span class="fhd-dt">([\s\S]*?)<\/span>/, (all, inner) => {
        const not = /<em>\s*오늘 아님\s*<\/em>/.test(inner);
        const dt = inner.replace(/\s*<em>[\s\S]*?<\/em>/, '').trim();
        if (!dt) return all;
        let isT = !not;
        try { isT = fldD() === today(); } catch (e) {}
        return '<span class="fhd-dt ' + (isT ? 'is-today' : 'not-today') + '"><span class="fdt-t">' + dt + '</span>'
          + (isT ? '<b class="ftd on">오늘</b>' : '<b class="ftd off">오늘 아님</b>') + '</span>';
      });
    } catch (e) { return h; }
  };
  try { if (typeof FLD !== 'undefined' && FLD.open) fieldRender(); } catch (e) {}
})();


/* ══ 생산량 담을 때 「소비기한」 입력 (2026-11-09 Aside, 사용자 「예전에 이카운트 생산일지에 소비기한을 입력했으니 키오스크 생산일지에서도 소비기한을 입력할 수 있게」) ══
   - 생산량 입력 화면(박스·낱개·비상품 칸) 아래에 「📅 소비기한」 칸: 생산일 + 품목별 소비기한 일수로 미리 채움(품목 설정의 소비기한 일수 → 없으면 몽블랑 270·육쪽 360 같은 기본 규칙).
     「하루 앞으로·하루 뒤로·날짜 고르기·처음 값으로」로 고침. 기본값이 없는 품목(마늘바게트 등)은 직접 고름.
   - 「담기」를 누르면 담은 줄의 비고(note)에 「소비기한 27.08.05」를 넣음 → 이카운트 생산입고 적요에 그대로 들어감(4~6월에 손으로 적던 모양과 같음).
     비고에 소비기한이 있으면 기존 자동 규칙(prodExpNote)은 덧붙이지 않으므로 두 번 적히지 않음.
   - 이카운트로 보낸 뒤에는 그날 생산작업일보의 같은 제품 줄 소비기한도 같은 날짜로 맞춤(PC에서 손으로 고친 줄·승인된 일지는 건드리지 않음).
   - 담은 품목 목록에도 품목마다 소비기한을 보여 줌. 저장 방식·수량·창고·CCP 측정은 바꾸지 않음. 이 블록을 지우면 예전 모양으로 돌아감. */
(function () {
  if (!window.FIELD_APP || window.__fieldExp) return;
  window.__fieldExp = true;
  const VER = 'v005', BUILT = '2026-12-15 05:52'; const _vOld = '2026-11-11 23:15';   /* v004 (2026-12-15): 식품안전나라 기준표·직접 수정 확인·오입력 경고 */
  const css = document.createElement('style');
  css.textContent = '#fld .fxe{margin:12px 0;padding:14px 16px;border-radius:16px;border:3px solid #2B8A3E;background:#F1FBF3;color:#1d2a30}'
    + '#fld .fxe.empty{border-color:#D9480F;background:#FFF4E6}'
    + '#fld .fxe-hd{display:flex;align-items:center;justify-content:space-between;gap:8px;flex-wrap:wrap;font-size:20px;font-weight:800;color:#1B5E20}'
    + '#fld .fxe.empty .fxe-hd{color:#B35C00}#fld .fxe-hd small{font-size:15px;font-weight:700;color:#495057}'
    + '#fld .fxe-v{font-size:40px;font-weight:900;line-height:1.2;margin:6px 0 2px;white-space:nowrap;color:#111}#fld .fxe-v small{font-size:22px;font-weight:800;margin-left:6px;color:#2B8A3E}'
    + '#fld .fxe.empty .fxe-v{font-size:26px;color:#B35C00}'
    + '#fld .fxe-s{font-size:17px;color:#343a40;font-weight:600;word-break:keep-all;line-height:1.5}'
    + '#fld .fxe-b{display:grid;grid-template-columns:repeat(4,minmax(0,1fr));gap:8px;margin-top:10px}'
    + '#fld .fxe-b button,#fld .fxe-b label{position:relative;display:flex;align-items:center;justify-content:center;text-align:center;min-height:64px;padding:4px 6px;font-size:19px;font-weight:800;border-radius:14px;border:2px solid #8CC79A;background:#fff;color:#1B5E20;cursor:pointer;word-break:keep-all;line-height:1.25;box-sizing:border-box;overflow:hidden}'
    + '#fld .fxe-b label input{position:absolute;inset:0;width:100%;height:100%;opacity:0;cursor:pointer;font-size:20px}'
    + '#fld .fxe-c{display:block;font-size:15px;font-weight:700;color:#2B8A3E;margin-top:2px}#fld .fxe-c.no{color:#B35C00}'
    + '@media (max-width:520px){#fld .fxe-b{grid-template-columns:1fr 1fr}#fld .fxe-v{font-size:32px}}';
  css.textContent += '#fld .fxe-k{margin:8px 0 4px;padding:10px 12px;border-radius:12px;background:#fff;border:2px dashed #2B8A3E;font-size:19px;font-weight:700;color:#1d2a30;line-height:1.5;word-break:keep-all}#fld .fxe-k b{font-weight:900;color:#1B5E20;white-space:nowrap}#fld .fxe-k span{font-size:16px;color:#343a40}#fld .fxe-k.no{border-color:#D9480F;color:#B35C00}';
  css.textContent += '#fld .fsk-l{display:inline-block;vertical-align:middle;margin-left:10px;padding:3px 10px;border-radius:8px;font-size:17px;font-weight:800;color:#fff;white-space:nowrap;line-height:1.4}#fld .fsk-l.g{background:#2B8A3E}#fld .fsk-l.o{background:#E65100}'
    + '#fld .fxe.man{border-color:#E65100;background:#FFF8EF}#fld .fsk-red{margin:8px 0;padding:10px 12px;border-radius:12px;background:#FFEBEE;border:2px solid #C62828;color:#B71C1C;font-size:19px;font-weight:800;line-height:1.45;word-break:keep-all}'
    + '#fld .fsk-sg{margin:10px 0;padding:12px 14px;border-radius:14px;border:3px solid #E65100;background:#FFF8EF;color:#1d2a30}#fld .fsk-sg h4{margin:0 0 6px;font-size:20px;color:#8A3B00}#fld .fsk-sg li{display:flex;align-items:center;gap:10px;padding:8px 0;border-top:1px solid #F3D9BF;font-size:18px;font-weight:700;list-style:none;word-break:keep-all}#fld .fsk-sg ul{margin:0;padding:0}#fld .fsk-sg li span{flex:1 1 auto}#fld .fsk-sg li small{display:block;font-size:17px;font-weight:600;color:#37474F}'
    + '#fld .fsk-sg button{flex:0 0 auto;min-height:54px;padding:6px 14px;border-radius:12px;border:2px solid #22396F;background:#22396F;color:#fff;font-size:18px;font-weight:800;white-space:nowrap;cursor:pointer;font-family:inherit}#fld .fsk-sg button.all{width:100%;margin-top:8px}';
  document.head.appendChild(css);

  const pad = n => String(n).padStart(2, '0');
  const ymdOf = d => d.getFullYear() + '-' + pad(d.getMonth() + 1) + '-' + pad(d.getDate());
  const addD = (ymd, n) => { const d = new Date(String(ymd) + 'T00:00:00'); if (isNaN(d)) return ''; d.setDate(d.getDate() + n); return ymdOf(d); };
  const dayDiff = (a, b) => Math.round((Date.parse(a + 'T00:00:00') - Date.parse(b + 'T00:00:00')) / 864e5);
  const wd = ymd => { const d = new Date(ymd + 'T00:00:00'); return isNaN(d) ? '' : ['일', '월', '화', '수', '목', '금', '토'][d.getDay()]; };
  const okYmd = v => /^\d{4}-\d{2}-\d{2}$/.test(String(v || '')) && !isNaN(Date.parse(v + 'T00:00:00'));
  const noteTxt = ymd => '소비기한 ' + ymd.slice(2).replace(/-/g, '.');   /* 이카운트 적요: 소비기한 27.08.05 */
  const EXP_RE = /소비기한\s*(\d{2})\.(\d{2})\.(\d{2})/;
  const noteExp = note => { const m = EXP_RE.exec(String(note || '')); return m ? '20' + m[1] + '-' + m[2] + '-' + m[3] : ''; };
  const setNoteExp = (note, ymd) => { let t = String(note || '').replace(/\s*\/?\s*소비기한\s*[\d.\-\/]+/g, '').trim(); if (ymd) t = [t, noteTxt(ymd)].filter(Boolean).join(' / '); return t.slice(0, 180); };
  const nameOf = it => String((it && it.name) || '');
  const isSemi = it => /배합|소스|생지/.test(nameOf(it));
  /* 같은 제품(박스·낱개·비상품) 묶음 */
  const famOf = code => { const it = prodItem(code) || { code, name: code, unit: '' }; let F = null; try { F = prodFamily(it); } catch (e) {} const us = F ? [F.B, F.E, F.N].filter(Boolean) : [it]; const head = F ? (F.B || F.E || F.N) : it; return { it, F, us, head, codes: us.map(x => x.code) }; };
  /* 기본 소비기한 일수 — v004 (2026-12-15): 식품안전나라 기준표(FSK_SHELF, 맨 위 블록) 한 곳만 씀. 미등록 생지는 null(직접 입력), 배합은 생산 당일.
     (v003까지: 품목 설정 shelf → 품목제조보고 정규식 → EXP_DAYS) */
  const shelfDays = fam => { try { const L = FSK.look((fam.head && fam.head.code) || (fam.it && fam.it.code)) || fam.codes.map(c => FSK.look(c)).find(Boolean);
      if (!L || L.k === 'none') return null; return { n: L.d, m: L.m, k: L.k, no: L.no, src: L.k === 'same' ? '배합 · 생산 당일' : '식품안전나라 ' + L.m + '개월 자동' }; } catch (e) { return null; } };
  const noStd = fam => { try { const L = FSK.look((fam.head && fam.head.code) || (fam.it && fam.it.code)); return !!(L && L.k === 'none'); } catch (e) { return false; } };
  const defExp = (fam, D) => { const s = shelfDays(fam); return s ? { v: addD(D, s.n), n: s.n, src: s.src } : { v: '', n: null, src: '' }; };
  /* v002: 다른 블록(전 제품 기준표·품목 카드)에서 같은 기준을 쓰도록 */
  window.__fxeDef = (code, D) => { try { const fam = famOf(code); const s = shelfDays(fam); return { head: fam.head, n: s ? s.n : null, src: s ? s.src : '', v: s && D ? addD(D, s.n) : '', semi: isSemi(fam.head) || isSemi(fam.it) }; } catch (e) { return null; } };
  const draftLines = D => { const P = prodS(); return P.draft && P.draft.date === D ? (P.draft.lines || []) : []; };

  /* 화면 상태: 제품 묶음이 바뀔 때마다 다시 읽음 */
  const initX = () => { const D = fldD(), fam = famOf(FLD.code), key = D + '|' + fam.codes.join('|'); if (FLD.xeKey === key) return fam;
    FLD.xeKey = key; FLD.xeAsk = 0; const had = draftLines(D).map(l => fam.codes.includes(l.code) ? noteExp(l.note) : '').find(Boolean);
    FLD.xe = had || defExp(fam, D).v || ''; FLD.xeNone = 0; return fam; };

  const panel = () => { const D = fldD(), fam = initX(), df = defExp(fam, D), v = FLD.xe, ns = noStd(fam), semi = (isSemi(fam.head) || isSemi(fam.it)) && !ns;
    const code = (fam.head && fam.head.code) || FLD.code, L = FSK.look(code), J = FSK.judge(code, D, v);
    const n = v ? dayDiff(v, D) : null, man = !!(v && df.v && v !== df.v);
    const head = '<div class="fxe-hd"><span>📅 소비기한</span><small>소비기한 입력 ' + VER + ' · 식품안전나라 기준 ' + esc(FSK.T.at) + ' 조회</small></div>';
    /* v002 (2026-11-11): 기준 일수·생산일·계산 날짜를 한 줄로 크게 / v004: 기준 = 식품안전나라 */
    const sd = x => x.slice(2).replace(/-/g, '.');
    const kline = df.v ? '<div class="fxe-k">📏 기준 <b>' + (df.n ? df.n + '일' : '생산 당일') + '</b> <span>(' + esc(df.n ? '식품안전나라 ' + (L && L.m) + '개월' : '배합') + (L && L.no ? ' · 품목보고번호 ' + esc(L.no) : '') + ')</span><br>생산일 <b>' + sd(D) + '</b> + ' + df.n + '일 = <b>' + sd(df.v) + '</b></div>'
      : (semi ? '' : '<div class="fxe-k no">📏 ' + (L && L.sub === 'dough' ? esc(FSK.NOTE.dough) + '<br><span>' + esc(FSK.NOTE.doughSame) + '</span>' : L && L.sub === 'unrep' ? '품목제조보고 전 제품이라 소비기한 기준이 없어요 · 포장에 찍을 날짜를 직접 고릅니다' : (ns ? '식품안전나라에 등록된 기준이 없는 제품이에요' : '정해진 소비기한 기준이 없는 제품이에요') + ' · 포장에 찍을 날짜를 직접 고릅니다') + '</div>');
    /* v036: 품목제조보고 전 제품(미니 몽블랑) 빨간 띠 */
    const band = L && L.sub === 'unrep' ? '<div class="fsk-red">⛔ ' + esc(FSK.NOTE.unrep) + '</div>' : '';
    if (!v) return '<div class="fxe empty">' + head + band + kline + '<div class="fxe-v">' + (semi ? '입력 안 함 (반제품)' : '날짜를 골라 주세요') + '</div>'
      + '<div class="fxe-s">' + (semi ? '배합·소스는 비워 둬도 됩니다. 필요하면 아래 「날짜 고르기」로 넣으세요.' : '제품 포장에 찍을 소비기한을 「날짜 고르기」로 넣어 주세요. 비우면 「오늘 작업 종료」가 되지 않습니다.') + '</div>'
      + '<div class="fxe-b"><label>📅 날짜 고르기<input type="date" data-fxe-date="1" value=""></label>' + (df.v ? '<button type="button" data-fxe="def">기준값으로 되돌리기</button>' : '') + '</div></div>';
    const chip = man ? '<span class="fsk-l o">직접 수정</span>' : (df.v ? '<span class="fsk-l g">' + esc(df.src) + '</span>' : '');
    const red = J.red.length ? '<div class="fsk-red">⚠ ' + J.red.map(esc).join('<br>⚠ ') + '</div>' : '';
    const lab = !df.v ? '생산일 + ' + n + '일 · 직접 고름' : !man ? '✓ 식품안전나라 기준대로 자동 입력됨' : (df.n ? '식품안전나라 기준 ' + (L && L.m) + '개월(' + sd(df.v) + ')' : '기준(생산 당일 ' + sd(df.v) + ')') + '과 다름 · 생산일 + ' + n + '일' + (FSK.isMan(code, D, v) ? ' · 확인함' : ' · 담을 때 한 번 더 확인합니다');
    return '<div class="fxe' + (J.red.length ? ' empty' : man ? ' man' : '') + '">' + head + band + kline
      + '<div class="fxe-v">' + v.replace(/-/g, '.') + '<small>(' + wd(v) + ')</small>' + chip + '</div>' + red
      + '<div class="fxe-s">' + esc(lab) + '<br>담으면 이카운트 적요에 「' + noteTxt(v) + '」로 들어갑니다.</div>'
      + '<div class="fxe-b"><button type="button" data-fxe="-1">◀ 하루 앞으로</button><button type="button" data-fxe="1">하루 뒤로 ▶</button>'
      + '<label>📅 날짜 고르기<input type="date" data-fxe-date="1" value="' + esc(v) + '"></label>'
      + (df.v && v !== df.v ? '<button type="button" data-fxe="def">기준값으로 되돌리기</button>' : '<button type="button" data-fxe="clr">지우기</button>') + '</div></div>'; };

  const _in = fldQtyInHtml;
  fldQtyInHtml = function () { const h = _in.apply(this, arguments); try { const i = h.lastIndexOf('<div class="fqgo">'); const p = panel(); return i < 0 ? h + p : h.slice(0, i) + p + h.slice(i); } catch (e) { return h; } };

  /* 담기 뒤: 담은 줄의 비고에 소비기한 */
  const applyDraft = (codes, D, ymd) => { const P = prodS(); if (!P.draft || P.draft.date !== D) return 0; let n = 0;
    (P.draft.lines || []).forEach(l => { if (!codes.includes(l.code) || !(Number(l.qty) > 0)) return; const t = setNoteExp(l.note, ymd); if (t !== String(l.note || '')) { l.note = t; n++; } });
    if (n) save(); return n; };

  /* 보낸 생산(이카운트 전표) → 생산작업일보 같은 제품 줄의 소비기한 */
  const sentExpMap = D => { const m = {}; (prodS().log || []).forEach(en => { if (!en || en.date !== D || en.status === 'cancel') return; (en.lines || []).forEach(l => { const e = noteExp(l.note); if (!e) return; const k = famOf(l.code).head.code; if (!m[k] || e < m[k]) m[k] = e; }); }); return m; };
  const syncLog = D => { try { const A = ccpS().logs[D + '|prod']; if (!A || A.apAt) return 0; const m = sentExpMap(D); let ch = 0;
      (A.rows || []).forEach(r => { if (!r || r.del) return; const e = m[r.key]; if (!e || r.exp === e || (r.m && r.m.exp)) return; r.exp = e; try { if (FSK.isMan(r.key, D, e)) { r.expManual = 1; r.expSrc = 'man'; } else { delete r.expManual; r.expSrc = 'kiosk'; } } catch (er) {} ch++; });
      if (ch) ccpTouch(A); return ch; } catch (e) { return 0; } };
  /* 새로 생기는 생산작업일보 줄도 보낸 소비기한을 먼저 씀 */
  try { const _eo = ccpExpOf; ccpExpOf = function (date, it, x) { try { if (!(x && x.exp) && it) { const e = sentExpMap(date)[famOf(it.code).head.code]; if (e) return e; } } catch (er) {} return _eo.apply(this, arguments); }; } catch (e) {}
  /* v004 (2026-12-15): 생산작업일보(CCP prod) 새 줄(오늘)은 식품안전나라 기준으로 소비기한 자동 입력(전에는 품목 설정 shelf가 비어 늘 빈칸 → 12/09·12/10·12/14 K-HACCP 보류).
     이미 있던 줄·지난 날짜는 건드리지 않음. 오늘 빈칸 줄은 생산량 화면 위 「소비기한 제안」 상자에서 작업자가 확인할 때만 저장. */
  const todayK = () => new Date(Date.now() + 9 * 3600e3).toISOString().slice(0, 10);
  let fskNew = false;
  try { const _eo2 = ccpExpOf; ccpExpOf = function (date, it, x) { const e = _eo2.apply(this, arguments); if (e || !fskNew || !it) return e; try { const s = FSK.std(it.code, date); return s && s.v ? s.v : e; } catch (er) { return e; } }; } catch (e) {}
  try { const _pr = ccpProdRow; ccpProdRow = function (g, x) { let key = '', had = true; try { key = ccpHeadOf(x.code).key; had = (g.rows || []).some(y => y.key === key); } catch (er) {}
      fskNew = !had && !!g && g.date === todayK() && !g.apAt;
      try { const ch = _pr.apply(this, arguments); if (fskNew) { const r = (g.rows || []).find(y => y.key === key); if (r && r.exp) r.expSrc = 'fsk'; } return ch; } finally { fskNew = false; } }; } catch (e) {}
  /* 오늘 생산작업일보에서 소비기한이 빈 줄 → 기준값 제안(저장은 버튼을 누를 때만) */
  const sugRows = D => { try { const A = ccpS().logs[D + '|prod']; if (!A || A.apAt || A.skip) return { A: null, rows: [] }; const del = new Set(A.del || []);
      return { A, rows: (A.rows || []).filter(r => r && r.key && !del.has(r.id) && !r.exp && (Number(r.box) || Number(r.ea) || Number(r.np))).map(r => ({ r, s: FSK.std(r.key, D) })) }; } catch (e) { return { A: null, rows: [] }; } };
  const sugHtml = D => { if (D !== todayK()) return ''; const S1 = sugRows(D); if (!S1.rows.length) return ''; const ok = S1.rows.filter(x => x.s && x.s.v);
    const sd = x => x.slice(2).replace(/-/g, '.');
    return '<div class="fsk-sg"><h4>📅 생산작업일보 소비기한 빈칸 ' + S1.rows.length + '개</h4><ul>' + S1.rows.map(x => '<li><span>' + esc(fldShort(x.r.name || x.r.key)) + '<small>' + (x.s && x.s.v ? '제안 ' + sd(x.s.v) + ' (' + esc(x.s.label) + ') · 누르면 저장됩니다' : (x.s && x.s.k === 'none' ? (x.s.sub ? x.s.label : '식품안전나라 기준이 없는 제품') + ' — 품목을 눌러 「📅 소비기한」에서 날짜를 골라 주세요' : '기준이 없는 제품 — 품목을 눌러 날짜를 골라 주세요')) + '</small></span>'
      + (x.s && x.s.v ? '<button type="button" data-fskok="' + esc(x.r.key) + '">제안대로 저장</button>' : '') + '</li>').join('') + '</ul>'
      + (ok.length > 1 ? '<button type="button" class="all" data-fskok="*">제안 ' + ok.length + '개 모두 저장</button>' : '') + '</div>'; };
  const sugSave = (D, key) => { const S1 = sugRows(D); let n = 0; S1.rows.forEach(x => { if (!(x.s && x.s.v) || (key !== '*' && x.r.key !== key)) return; x.r.exp = x.s.v; x.r.expSrc = 'fsk-ok'; n++; });
    if (n) { try { ccpTouch(S1.A); } catch (e) {} try { save(); } catch (e) {} toast('생산작업일보 소비기한 ' + n + '개를 식품안전나라 기준으로 저장했습니다', 3500); fieldRender(); } };
  window.addEventListener('click', e => { const b = e.target.closest && e.target.closest('#fld [data-fskok]'); if (!b) return; e.preventDefault(); e.stopImmediatePropagation(); sugSave(fldD(), b.dataset.fskok); }, true);
  window.__fskSug = { rows: sugRows, html: sugHtml };

  window.addEventListener('change', e => { const t = e.target; if (!t || !t.matches || !t.matches('#fld [data-fxe-date]')) return; if (okYmd(t.value)) { FLD.xe = t.value; FLD.xeAsk = 0; fieldRender(); } }, true);
  window.addEventListener('click', e => { const g = e.target.closest && e.target.closest('#fld [data-f="qtygo"], #fld [data-f="qtyedit"], #fld [data-fxe-date]');
    if (g) { if (g.dataset.fxeDate) { try { if (g.showPicker) g.showPicker(); } catch (er) {} } else FLD.xeKey = ''; return; }   /* 품목에 들어갈 때마다 새로 읽음 */
    const t = e.target.closest && e.target.closest('#fld [data-fxe], #fld [data-fqput]'); if (!t || FLD.step !== 'qtyin') return;
    if (t.dataset.fxe) { e.preventDefault(); e.stopImmediatePropagation(); const D = fldD(), fam = initX(), k = t.dataset.fxe;
      if (k === 'def') FLD.xe = defExp(fam, D).v || ''; else if (k === 'clr') FLD.xe = ''; else FLD.xe = addD(FLD.xe || D, Number(k));
      FLD.xeAsk = 0; fieldRender(); return; }
    /* 「담기」 */
    const D = fldD(), fam = initX(), v = FLD.xe, semi = (isSemi(fam.head) || isSemi(fam.it)) && !noStd(fam);
    const any = fam.codes.some(c => Number((FLD.qx || {})[c]) > 0);
    if (any && !v && !semi && !FLD.xeAsk) { e.preventDefault(); e.stopImmediatePropagation(); FLD.xeAsk = 1; toast('소비기한이 비어 있어요 — 날짜를 고르거나, 한 번 더 누르면 소비기한 없이 담깁니다', 4500); return; }
    if (any && v && dayDiff(v, D) < 0) { e.preventDefault(); e.stopImmediatePropagation(); toast('소비기한이 생산일보다 앞입니다 — 날짜를 다시 골라 주세요', 4000); return; }
    /* v036: 품목제조보고 전 제품은 담을 때마다 한 번 확인(취소하면 담지 않음) */
    if (any) { try { const c0 = (fam.head && fam.head.code) || FLD.code, L0 = FSK.look(FLD.code) || FSK.look(c0); if (L0 && L0.sub === 'unrep' && !confirm(fldShort((fam.head && fam.head.name) || c0) + '\n\n⛔ ' + FSK.NOTE.unrep + '\n\n이혜영 상무님께 확인했으면 「확인」, 아니면 「취소」를 눌러 주세요.')) { e.preventDefault(); e.stopImmediatePropagation(); return; } } catch (er) {} }
    /* v004 오입력 방지: 연도 오타·생산일과 같은 날(배합 제외)은 담지 않음, 식품안전나라 기준과 다르면 한 번 확인 → 「직접 수정」 */
    if (any && v) { const code = (fam.head && fam.head.code) || FLD.code, J = FSK.judge(code, D, v), red = J.red.filter(x => !/깁니다|짧습니다/.test(x));
      if (red.length) { e.preventDefault(); e.stopImmediatePropagation(); toast('⚠ ' + red[0] + ' — 날짜를 다시 골라 주세요', 4500); return; }
      if (J.diff) { if (!FSK.isMan(code, D, v)) { if (!confirm(FSK.askTxt(fldShort((fam.head && fam.head.name) || code), J.diff) + (Math.abs(J.diff.g) > 30 ? '\n\n⚠ 기준보다 ' + Math.abs(J.diff.g) + '일 ' + (J.diff.g > 0 ? '깁니다' : '짧습니다') + '. 포장 날짜를 다시 확인해 주세요.' : ''))) { e.preventDefault(); e.stopImmediatePropagation(); return; } FSK.setMan(code, D, v); } }
      else FSK.setMan(code, D, ''); }
    const codes = fam.codes.slice();
    setTimeout(() => { try { if (applyDraft(codes, D, v) && FLD.step === 'qty') fieldRender(); } catch (er) {} }, 0); }, true);

  /* 담은 품목 목록에 소비기한 + 상단 버전 표시 + 생산작업일보 맞추기 */
  const paint = () => { try { const root = document.getElementById('fld'); if (!root) return;
      const sm = root.querySelector('.rqbar small'); if (sm && !sm.querySelector('.fxe-ver')) sm.insertAdjacentHTML('beforeend', '<span class="fxe-ver"> · 소비기한 입력 ' + VER + ' · ' + BUILT + '</span>');
      if (FLD.step !== 'qty') return; const D = fldD(), ls = draftLines(D);
      if (!root.querySelector('.fsk-sg')) { const sg = sugHtml(D); if (sg) { const host = root.querySelector('.fpc-main') || root.querySelector('.fld-body') || root; host.insertAdjacentHTML('afterbegin', sg); } }
      root.querySelectorAll('[data-f="qtyedit"][data-c]').forEach(b => { const row = b.parentElement; if (!row || row.querySelector('.fxe-c')) return; const fam = famOf(b.dataset.c);
        const e = ls.map(l => fam.codes.includes(l.code) && Number(l.qty) > 0 ? noteExp(l.note) : '').find(Boolean); const sp = row.querySelector('span');
        const semi = isSemi(fam.head) || isSemi(fam.it); if (sp) sp.insertAdjacentHTML('beforeend', e ? '<small class="fxe-c">소비기한 ' + e.replace(/-/g, '.') + '</small>' : semi ? '' : '<small class="fxe-c no">소비기한 없음 → 「고치기」로 넣기</small>'); });
    } catch (e) {} };
  const _r = fieldRender;
  fieldRender = function () { const r = _r.apply(this, arguments); paint(); return r; };
  const tick = () => { try { const D = fldD(); if (syncLog(D) && FLD.open) fieldRender(); } catch (e) {} };
  setInterval(tick, 20000); setTimeout(tick, 3000);
  try { fieldRender(); } catch (e) {}
})();

/* ── 2026-11-03 (Aside) K-HACCP 자동 작성 대비: 금속검출 「제품 확인」(제품만·FE+제품·STS+제품) 빠짐 막기 ──
   K-HACCP 금속검출 일지(D3)는 품목마다 공정품 줄이 있어야 올라감(루틴 No.24, 매일 17:30).
   ① 오늘 금속 품목 중 「⏱ 제품 확인」을 저장하지 않은 품목이 있으면 「🏁 작업 후 점검」 저장을 막고 안내(fldSave 감쌈, 제품 확인은 사람이 직접 누름)
   ② 작업 후를 이미 저장했는데 제품 확인이 빠졌으면 금속 화면에 빨간 안내 + 제품 확인 칸 강조
   이 블록을 지우면 예전 동작. */
(function () { if (!window.FIELD_APP) return;
  const missing = () => { try { const g = fldLog('metal'); if (!g) return []; const D = new Set(g.del || []); const rs = (g.rows || []).filter(r => !D.has(r.id));
      return fldProds('metal').filter(p => !rs.some(r => r.kind === 'item' && r.code === p.code && r.time && r.fe && r.sus && r.p && r.fep && r.susp)); } catch (e) { return []; } };
  const postSaved = () => { try { const g = fldLog('metal'); const D = new Set((g && g.del) || []); return !!(g && (g.rows || []).some(r => r.kind === 'post' && r.time && !D.has(r.id))); } catch (e) { return false; } };
  const say = m => { try { if (typeof toast === 'function') return toast(m); } catch (e) {} alert(m); };
  const _save = fldSave;
  fldSave = function () { try { if (FLD.type === 'metal' && FLD.mode === 'post' && !postSaved()) { const ms = missing(); if (ms.length) {
      say('먼저 ⏱ 제품 확인을 저장하세요 (' + ms.map(p => fldShort(p.name)).join(', ') + ') — K-HACCP 금속검출 일지에 꼭 필요해요');
      FLD.step = 'type'; FLD.mode = ''; fieldRender(); return; } } } catch (e) {} return _save.apply(this, arguments); };
  const _r = fieldRender;
  fieldRender = function () { const r = _r.apply(this, arguments);
    try { if (FLD.type !== 'metal') return r; const body = document.querySelector('#fld .fld-body'); const it = body && body.querySelector('[data-fq3="metal:item"]'); if (!it) return r;
      const old = body.querySelector('.fmiss'); if (old) old.remove(); const ms = missing(); if (!ms.length || !postSaved()) return r;
      body.querySelectorAll('.fnow').forEach(b => { b.classList.remove('fnow'); const p = b.querySelector('.fpress'); if (p) p.remove(); });
      body.querySelectorAll('.fpv-done').forEach(d => { d.style.background = '#FFE3E3'; d.style.borderColor = '#FA5252'; const sp = d.querySelector('span'); if (sp) { sp.style.color = '#C92A2A'; sp.textContent = '⚠ 아직 완료 아님 — ⏱ 제품 확인을 저장하세요'; } });
      it.classList.add('fnow'); if (!it.querySelector('.fpress')) it.insertAdjacentHTML('beforeend', '<span class="fpress">👆 여기를 누르세요</span>');
      it.parentElement.insertAdjacentHTML('beforebegin', '<div class="fmiss" style="margin:6px 0 8px;padding:10px 14px;border-radius:12px;background:#FFE3E3;color:#C92A2A;font-weight:800;font-size:1.05em;word-break:keep-all">⚠ 제품 확인이 빠졌어요: ' + ms.map(p => esc(fldShort(p.name))).join(', ') + ' — 저장해야 K-HACCP 금속검출 일지에 올라가요</div>');
      try { fldFit(); } catch (e) {} } catch (e) {} return r; };
  try { fieldRender(); } catch (e) {}
})();

/* ── 2026-11-11 (Aside) 금속검출 「작업 전·작업 후 점검」 시각 고치기 창 (사용자 「작업 전 점검을 누르고 제품 확인·작업 후를 진행하면서 작업 전 점검 시각을 고칠 수 있게」) ──
   저장된 「🟢 작업 전 점검」(또는 「🏁 작업 후 점검」) 칸을 누르면, 다른 화면으로 넘어가지 않고 같은 페이지 위에 시각만 고치는 창이 뜬다.
   −5분·−1분·+1분·+5분·지금 시각·숫자판(4자리)으로 고치고 「✓ 시각 저장」. Fe·STS 결과는 그대로이고, 고친 내용은 일지 수정 기록(hist)에 남는다.
   순서 검사: 작업 전 ≤ 제품 확인 ≤ 작업 후. 「Fe·STS 결과까지 고치기」는 예전 고치기 화면을 연다.
   이 블록을 지우면 예전 동작(칸을 누르면 고치기 화면으로 넘어감). */
(function () { if (!window.FIELD_APP) return;
  let tap = null;
  window.addEventListener('pointerdown', ev => { const b = ev.target.closest && ev.target.closest('#fld .fov3 [data-fq3="metal:pre"], #fld .fov3 [data-fq3="metal:post"]'); tap = b ? { k: b.dataset.fq3.split(':')[1], at: Date.now() } : null; }, true);
  window.addEventListener('keydown', () => { tap = null; }, true);
  const live = g => { const D = new Set((g && g.del) || []); return ((g && g.rows) || []).filter(r => !D.has(r.id)); };
  const mm = t => { const m = /^(\d{2}):(\d{2})$/.exec(t || ''); return m ? +m[1] * 60 + +m[2] : null; };
  const hm = n => { n = ((n % 1440) + 1440) % 1440; return String(Math.floor(n / 60)).padStart(2, '0') + ':' + String(n % 60).padStart(2, '0'); };
  const say = (m, ms) => { try { toast(m, ms); } catch (e) { alert(m); } };
  function openPop(kind, fallback) {
    const type = 'metal', date = fldD(), g = fldLog(type); const row = live(g).find(r => r.kind === kind && r.time); if (!row) return false;
    const old = row.time, label = kind === 'pre' ? '🟢 작업 전 점검' : '🏁 작업 후 점검'; let v = old, typed = '';
    const prev = document.querySelector('.fmt-bg'); if (prev) prev.remove();
    const bg = document.createElement('div'); bg.className = 'fwarn-bg fq2 fmt-bg';
    const B = 'min-height:58px;font-size:1.25em;font-weight:800;border-radius:12px;border:2px solid #ADB5BD;background:#fff;color:#1F2328';
    const draw = () => { const shown = typed ? (typed + '____').slice(0, 4).replace(/^(..)(..)$/, '$1:$2') : v;
      const wide = innerWidth > innerHeight * 1.2, H = wide ? 'min-height:' + Math.max(40, Math.min(56, Math.floor(innerHeight / 13))) + 'px;' : 'min-height:56px;';
      const B = H + 'font-size:1.2em;font-weight:800;border-radius:12px;border:2px solid #ADB5BD;background:#fff;color:#1F2328';
      const left = (window.__metalRef ? window.__metalRef(row.id, kind) : '') + '<div style="display:flex;align-items:center;justify-content:center;gap:14px;margin:2px 0 8px"><span style="font-size:1.1em;color:#343A40;font-weight:700">' + esc(old) + ' →</span><span style="font-size:' + (wide ? '2.4em' : '3em') + ';font-weight:900;letter-spacing:1px;color:#0B3D91">' + esc(shown) + '</span></div>'
        + '<div style="display:grid;grid-template-columns:repeat(' + (wide ? 2 : 4) + ',1fr);gap:8px;margin-bottom:8px">' + [-5, -1, 1, 5].map(d => '<button type="button" data-d="' + d + '" style="' + B + '">' + (d > 0 ? '+' : '−') + Math.abs(d) + '분</button>').join('') + '</div>'
        + '<button type="button" data-now="1" style="' + B + ';width:100%">지금 시각 ' + esc(fldHM()) + '</button>';
      const right = '<div style="display:grid;grid-template-columns:repeat(3,1fr);gap:8px">' + ['1', '2', '3', '4', '5', '6', '7', '8', '9', 'C', '0', '⌫'].map(k => '<button type="button" data-k="' + k + '" style="' + B + '">' + k + '</button>').join('') + '</div>'
        + '<div style="margin-top:6px;color:#343A40;font-weight:600;font-size:.95em">숫자 4자리로 바로 입력해도 돼요 (예: 0810)</div>';
      bg.innerHTML = '<div class="fwarn" role="dialog" style="background:#fff;opacity:1;max-width:' + (wide ? '900px' : '560px') + ';width:94vw;max-height:96vh;overflow:auto"><div class="fwarn-hd">' + label + ' 시각 고치기<small>Fe·STS 결과는 그대로</small></div><div class="fwarn-bd">'
        + (wide ? '<div style="display:grid;grid-template-columns:1fr 1.2fr;gap:14px;align-items:start"><div>' + left + '</div><div>' + right + '</div></div>' : left + '<div style="height:8px"></div>' + right)
        + '</div><div class="fwarn-bt"><button type="button" class="go">✓ 시각 저장</button><div class="row2"><button type="button" class="alt full" style="border-color:#ADB5BD;color:#1F2328">Fe·STS 결과까지 고치기</button><button type="button" class="alt no" style="border-color:#ADB5BD;color:#495057">취소</button></div></div></div>'; };
    draw(); (document.getElementById('fld') || document.body).appendChild(bg);
    bg.addEventListener('click', ev => { ev.stopPropagation(); const b = ev.target.closest('button'); if (!b) return;
      if (b.dataset.d) { const n = mm(v); if (n != null) v = hm(n + Number(b.dataset.d)); typed = ''; return draw(); }
      if (b.dataset.now) { v = fldHM(); typed = ''; return draw(); }
      if (b.dataset.k) { const k = b.dataset.k; if (k === 'C') typed = ''; else if (k === '⌫') typed = typed.slice(0, -1); else if (typed.length < 4) typed += k;
        if (typed.length === 4) { const h = +typed.slice(0, 2), m = +typed.slice(2); if (h > 23 || m > 59) say('시각을 확인하세요 (예: 0810)'); else v = typed.slice(0, 2) + ':' + typed.slice(2); typed = ''; } return draw(); }
      if (b.classList.contains('no')) return bg.remove();
      if (b.classList.contains('full')) { bg.remove(); return fallback(); }
      if (b.classList.contains('go')) {
        if (typed) { say('숫자 4자리를 다 넣어 주세요 (예: 0810)'); return; }
        if (!fldWk()) { say('먼저 작업자(서명)를 고르세요'); return; }
        if (v === old) { bg.remove(); return; }
        const g2 = fldLog(type), rs = live(g2), r = rs.find(x => x.id === row.id);
        if (fldD() !== date || !r || r.time !== old) { bg.remove(); say('기록이 바뀌었습니다. 다시 눌러 주세요'); return; }
        const it = rs.filter(x => x.kind === 'item' && x.time).map(x => mm(x.time)), pre = rs.find(x => x.kind === 'pre' && x.time), post = rs.find(x => x.kind === 'post' && x.time), n = mm(v);
        const bad = kind === 'pre' ? (it.some(x => x < n) || (post && mm(post.time) < n)) : (it.some(x => x > n) || (pre && mm(pre.time) > n));
        if (bad) { say(kind === 'pre' ? '작업 전 점검은 제품 확인·작업 후보다 빨라야 해요' : '작업 후 점검은 작업 전·제품 확인보다 늦어야 해요', 4000); return; }
        const at = new Date().toISOString(); g2.hist = (g2.hist || []).slice(-99); g2.hist.push({ at, by: fldWk(), f: (kind === 'pre' ? '작업 전' : '작업 후') + ' 점검 시각 수정', from: old, to: v, ap: g2.apBy || '' });
        ccpSet(date + '|' + type + '|rows|' + g2.rows.indexOf(r) + '|time', v); r.mt = at; try { ccpAutoDev(g2); } catch (e) {} ccpTouch(g2);
        bg.remove(); fieldRender(); say((kind === 'pre' ? '작업 전' : '작업 후') + ' 점검 시각을 ' + old + ' → ' + v + '로 고쳤어요', 3000); } });
    return true; }
  const _sf = fldStartForm;
  fldStartForm = function (row) { const t = tap; tap = null;
    try { if (t && Date.now() - t.at < 3000 && FLD.type === 'metal' && row && row.kind === t.k && row.time && !FLD.rework) { const args = arguments, self = this;
        if (openPop(t.k, () => _sf.apply(self, args))) return; } } catch (e) {}
    return _sf.apply(this, arguments); };
  window.__fmtOpen = openPop;
})();



/* ── 2026-11-11 (Aside) 금속검출 시각 고칠 때 다른 점검 시각을 같이 보여 주기 (사용자 「작업 후 점검 시간을 고칠 때 작업 전 점검 시간이 보이면 편하겠다」) ──
   시각 고치기 창(작업 전·작업 후 칸 누르기)과 고치기 화면(시간 수정·Fe·STS 결과까지 고치기) 맨 위에
   「🟢 작업 전 16:13 · ⏱ 제품 확인 17:19 · 🏁 작업 후 …」와 「이 시각 이후/이전으로」 안내를 크게 보여 준다. 보기만 하고 저장하는 것은 없음. */
(function () { if (!window.FIELD_APP) return;
  const live = g => { const D = new Set((g && g.del) || []); return ((g && g.rows) || []).filter(r => !D.has(r.id)); };
  const mm = t => { const m = /^(\d{2}):(\d{2})$/.exec(t || ''); return m ? +m[1] * 60 + +m[2] : null; };
  window.__metalRef = function (exceptId, kind) { try {
    const rs = live(fldLog('metal')); const pre = rs.find(r => r.kind === 'pre' && r.time), post = rs.find(r => r.kind === 'post' && r.time), its = rs.filter(r => r.kind === 'item' && r.time).sort((a, b) => mm(a.time) - mm(b.time));
    const line = (ico, lb, v, hi) => '<div style="display:flex;justify-content:space-between;gap:10px;padding:4px 0' + (hi ? ';color:#0B3D91' : '') + '"><span>' + ico + ' ' + lb + '</span><b style="font-size:1.25em">' + v + '</b></div>';
    let h = '';
    if (pre) h += line('🟢', '작업 전 점검', esc(pre.time) + (pre.id === exceptId ? ' (지금 고치는 중)' : ''), kind === 'post');
    const grp = {}; its.forEach(r => { (grp[r.code] = grp[r.code] || { n: r.name, t: [] }).t.push(r.time); });
    Object.values(grp).forEach(x => { const u = [...new Set(x.t)]; h += line('⏱', esc(fldShort(x.n)) + ' 제품 확인' + (x.t.length > 1 ? ' ' + x.t.length + '회' : ''), esc(u.length > 3 ? u[0] + ' ~ ' + u[u.length - 1] : u.join(' · '))); });
    if (post) h += line('🏁', '작업 후 점검', esc(post.time) + (post.id === exceptId ? ' (지금 고치는 중)' : ''), kind === 'pre');
    if (!h) return '';
    const times = its.map(r => mm(r.time)); let rule = '';
    if (kind === 'post') { const lo = Math.max(...[pre ? mm(pre.time) : -1, ...times]); if (lo >= 0) rule = '작업 후 점검은 <b>' + String(Math.floor(lo / 60)).padStart(2, '0') + ':' + String(lo % 60).padStart(2, '0') + '</b> 이후로'; }
    if (kind === 'pre') { const hi = Math.min(...[post ? mm(post.time) : 1e9, ...times]); if (hi < 1e9) rule = '작업 전 점검은 <b>' + String(Math.floor(hi / 60)).padStart(2, '0') + ':' + String(hi % 60).padStart(2, '0') + '</b> 이전으로'; }
    return '<div class="fmref" style="margin:0 0 10px;padding:10px 14px;border-radius:12px;background:#E7F0FF;border:2px solid #A5C8FF;color:#1F2328;font-weight:700;font-size:1.05em;word-break:keep-all">'
      + '<div style="font-size:.9em;color:#343A40;margin-bottom:2px">오늘 금속검출 기록</div>' + h + (rule ? '<div style="margin-top:4px;color:#7A4A00">👉 ' + rule + '</div>' : '') + '</div>';
  } catch (e) { return ''; } };
  const _r = fieldRender;
  fieldRender = function () { const out = _r.apply(this, arguments);
    try { if (!FLD.open || FLD.type !== 'metal' || FLD.step !== 'form' || !(FLD.mode === 'pre' || FLD.mode === 'post')) return out;
      const body = document.querySelector('#fld .fpc-main') || document.querySelector('#fld .fld-body'); if (!body || body.querySelector('.fmref')) return out;
      const html = window.__metalRef(FLD.rowId || (FLD.mode === 'pre' ? 'm:pre' : 'm:post'), FLD.mode); if (!html) return out;
      const at = body.querySelector('.frw-edit-note') || body.querySelector('.frw-bar') || body.querySelector('h1'); if (at) at.insertAdjacentHTML('afterend', html); else body.insertAdjacentHTML('afterbegin', html);
      try { fldFit(); } catch (e) {} } catch (e) {} return out; };
})();

/* ══ 2026-11-11 (Aside) 금속검출 = K-HACCP 일지 모양 그대로: 품목마다 「🟢 작업 전 → ⏱ 제품 확인(작업중) → 🏁 작업 후」 ══
   사용자 요청: 제품 확인(작업중) 다시 보이기, 작업 전·작업 후는 시간만 고르기, 제품 확인은 기존 K-HACCP 일지를 분석해 그대로 반영.
   K-HACCP [D3] 금속검출 일지 분석 (2026-08-03~11-09, 66일·품목 120장):
     ① 품목마다 탭이 따로 있고 탭마다 「작업 전 1줄 · 제품 1줄 · 작업 후 1줄」(120장 모두). 품목이 여러 개인 날(32일)은 품목을 차례로 돌리며 품목마다 작업 전·후를 따로 적음.
     ② 제품 줄 값은 120장 모두 같음: Fe만 O · STS만 O · 제품만 X · Fe+제품 O · STS+제품 O · 판정 O.  작업 전·후는 Fe O · STS O · 판정 O.
     ③ 제품 확인 시각 = 작업 전 + 3분(가운데 값, 2~6분). 작업 후 = 제품 확인 + 21분(1~61분). 작업 전~후 26분(최대 65분). 서명 이정현 118 · 박태일 2.
   그래서: 품목 버튼으로 품목을 고르고, 그 품목의 세 칸을 누른다. 누르면 「시각 고르기」 창만 뜨고(값은 위 ②로 자동, 이상 있을 때만 펼쳐서 바꿈),
   제품 확인은 품목당 1줄(이미 있으면 그 줄의 시각을 고침 — 여러 번 눌러도 줄이 늘지 않음).
   저장: 품목 C의 작업 전 = kind 'pre' + code C (첫 품목은 원래 'm:pre' 줄을 씀), 작업 후 = kind 'post' + code C, 제품 확인 = kind 'item' + code C.
   이 블록을 지우면 예전 화면. 앞 블록(두 칸 방식·다음 품목 자동 선택)은 이 블록으로 바뀌어 파일에서 뺐다. */
(function () { if (!window.FIELD_APP) return;
  const T = 'metal';
  const live = g => { const D = new Set((g && g.del) || []); return ((g && g.rows) || []).filter(r => !D.has(r.id)); };
  const mm = t => { const m = /^(\d{2}):(\d{2})$/.exec(t || ''); return m ? +m[1] * 60 + +m[2] : null; };
  const hm = n => { n = ((n % 1440) + 1440) % 1440; return String(Math.floor(n / 60)).padStart(2, '0') + ':' + String(n % 60).padStart(2, '0'); };
  /* 2026-11-11 v002 (사용자 「작업 전 점검 → 작업 후 점검을 누르면 작업 전 + 5분이 제품 확인(작업중) 시간으로 자동」): 작업 후보다 늦으면 작업 후 시각으로 맞춤 */
  /* 2026-12-15 v037 (사용자 「작업 전 점검 시각이 반영되고 자동으로 2분~3분 뒤에 작업중 시간이 반영되도록, 테스트는 보통 2분~3분이면 끝나」):
     + 5분 → 작업 전 + 2~3분. 품목·작업 전 시각마다 2분 또는 3분으로 정해지고(gapOf), 화면에 미리 「자동 HH:MM」으로 보임.
     작업 전을 저장하면 그 시각이 되는 순간 제품 확인(작업중) 줄이 자동 저장됨(아래 v037 대기열·tick). 작업 후 저장 때 함께 저장하는 v002 방식도 그대로 남음. */
  const gapOf = (pre, code) => { let s = mm(pre) || 0; String(code || '').split('').forEach(ch => { s += ch.charCodeAt(0); }); return 2 + (s % 2); };
  const autoT = (pre, post, code) => { const a = mm(pre) + gapOf(pre, code), c = post ? mm(post) : null; return hm(c != null && a > c ? c : a); };
  const say = (m, ms) => { try { toast(m, ms); } catch (e) { alert(m); } };
  const F_TP = [['fe', 'Fe 2.5mm 테스트피스', 'O'], ['sus', 'STS 3.5mm 테스트피스', 'O']];
  const F_IT = [['fe', 'Fe 테스트피스만', 'O'], ['sus', 'STS 테스트피스만', 'O'], ['p', '제품만 통과', 'X'], ['fep', '제품 + Fe', 'O'], ['susp', '제품 + STS', 'O']];
  const prods = () => { try { return fldProds(T) || []; } catch (e) { return []; } };
  /* 품목 C의 세 줄 찾기 (2026-11-11 22:43 고침: 코드 없는 옛 작업 전·후 줄(11/10 이전처럼 한 번만 잰 날)은 모든 품목에 함께 보임 → 지난 날짜도 오늘처럼 품목마다 제품 확인을 넣을 수 있음. 전에는 첫 품목만 보여 둘째 품목은 「앞 단계 먼저」로 막혔음) */
  const rowsFor = (code) => { const g = fldLog(T); const rs = live(g); const ps = prods(); const first = ps[0] && ps[0].code === code;
    const pick = k => rs.find(r => r.kind === k && r.code === code) || rs.find(r => r.kind === k && !r.code && r.time) || null; void first;
    const its = rs.filter(r => r.kind === 'item' && r.code === code);
    return { g, pre: pick('pre'), post: pick('post'), item: its.find(r => r.time) || null, tmpl: its.find(r => !r.time) || null, extra: its.filter(r => r.time).length }; };
  const doneOf = code => { const x = rowsFor(code); return !!(x.pre && x.pre.time && x.item && x.post && x.post.time); };
  let SEL = '';
  const cur = () => { const ps = prods(); if (!ps.length) return null; let p = ps.find(x => x.code === SEL); if (!p) p = ps.find(x => !doneOf(x.code)) || ps[0]; SEL = p.code; return p; };

  /* 줄 쓰기 (ccpSet = 통합재고관리와 같은 저장 길) */
  function writeRow(kind, p, time, vals, extra) {
    const wk = fldWk(); if (!wk) { say('먼저 작업자(서명)를 고르세요'); FLD.back = 'type'; FLD.step = 'who'; fieldRender(); return false; }
    const date = fldD(), at = new Date().toISOString(); const x = rowsFor(p.code), g = x.g;
    let r = kind === 'pre' ? x.pre : kind === 'post' ? x.post : (x.item || x.tmpl);
    /* 2026-11-11 옛 날 공용 작업 전·후 줄(코드 없음, 시각 있음)은 모든 품목이 함께 보므로 고칠 때 가져가지 않고 그 품목 줄을 새로 만든다 */
    if (r && kind !== 'item' && !r.code && r.time) r = null;
    if (!r && kind !== 'item') { const fixed = live(g).find(z => z.kind === kind && !z.code && !z.time); if (fixed) { r = fixed; r.code = p.code; } }
    if (!r) { r = { id: 'm:' + kind + ':' + p.code, kind, code: p.code, name: kind === 'pre' ? '작업 전' : kind === 'post' ? '작업 후' : p.name, time: '', fe: '', sus: '' };
      if (kind === 'item') Object.assign(r, { id: 'm:' + p.code + ':' + Date.now().toString(36), p: '', fep: '', susp: '' });
      if ((g.del || []).includes(r.id)) r.id += ':' + Date.now().toString(36);
      g.rows.push(r); }
    if (kind !== 'item' && r.code !== p.code) r.code = p.code;
    const i = g.rows.indexOf(r); const old = r.time;
    ccpSet(date + '|' + T + '|rows|' + i + '|time', time);
    Object.keys(vals).forEach(f => ccpSet(date + '|' + T + '|rows|' + i + '|' + f, vals[f]));
    if (old && old !== time) { g.hist = (g.hist || []).slice(-99); g.hist.push({ at, by: wk, f: fldShort(p.name) + ' ' + (kind === 'pre' ? '작업 전' : kind === 'post' ? '작업 후' : '제품 확인') + ' 시각 수정', from: old, to: time, ap: g.apBy || '' }); }
    r.sg = wk; r.at = r.at || at; r.mt = at; delete r.src;
    if (kind === 'item') { if (extra && extra.auto) r.auto = extra.auto; else delete r.auto; }   /* v037: 자동 저장 표시(작업 전 + 2~3분), 사람이 고치면 지움 */
    /* 보기 좋게: 품목 순서대로 작업 전 · 제품 · 작업 후 */
    try { const order = prods().map(z => z.code); const key = z => { const o = order.indexOf(z.code); const k = z.kind === 'pre' ? 0 : z.kind === 'item' ? 1 : 2; return (o < 0 ? 99 : o) * 10 + k + (z.code ? 0 : 900); };
      g.rows.sort((a, b) => key(a) - key(b) || (mm(a.time) || 0) - (mm(b.time) || 0)); } catch (e) {}
    try { ccpAutoDev(g); } catch (e) {} ccpTouch(g); return true; }

  /* 시각 고르기 창 */
  function pick(o) {
    const prev = document.querySelector('.fm3-bg'); if (prev) prev.remove();
    let v = o.time, typed = '', open = Object.keys(o.vals).some(f => o.vals[f] !== (o.fields.find(z => z[0] === f) || [])[2]); const vals = Object.assign({}, o.vals);
    const bg = document.createElement('div'); bg.className = 'fwarn-bg fq2 fm3-bg';
    const draw = () => { const wide = innerWidth > innerHeight * 1.2; const H = wide ? 'min-height:' + Math.max(40, Math.min(54, Math.floor(innerHeight / 14))) + 'px;' : 'min-height:54px;';
      const B = H + 'font-size:1.2em;font-weight:800;border-radius:12px;border:2px solid #ADB5BD;background:#fff;color:#1F2328';
      const shown = typed ? (typed + '____').slice(0, 4).replace(/^(..)(..)$/, '$1:$2') : v;
      const okAll = o.fields.every(z => vals[z[0]] === z[2]);
      const left = (o.ref || '') + '<div style="display:flex;align-items:center;justify-content:center;gap:14px;margin:2px 0 8px">' + (o.old ? '<span style="font-size:1.1em;color:#343A40;font-weight:700">' + esc(o.old) + ' →</span>' : '') + '<span style="font-size:' + (wide ? '2.4em' : '3em') + ';font-weight:900;color:#0B3D91">' + esc(shown) + '</span></div>'
        + '<div style="display:grid;grid-template-columns:repeat(' + (wide ? 2 : 4) + ',1fr);gap:8px;margin-bottom:8px">' + [-5, -1, 1, 5].map(d => '<button type="button" data-d="' + d + '" style="' + B + '">' + (d > 0 ? '+' : '−') + Math.abs(d) + '분</button>').join('') + '</div>'
        + '<button type="button" data-now="1" style="' + B + ';width:100%">지금 시각 ' + esc(fldHM()) + '</button>'
        + '<div style="margin-top:10px;padding:8px 12px;border-radius:10px;background:' + (okAll ? '#D3F9D8;color:#1B5E20' : '#FFE3E3;color:#C92A2A') + ';font-weight:800">' + (okAll ? '✓ ' + esc(o.okText) : '⚠ 이상 있음으로 저장돼요') + ' <button type="button" data-open="1" style="margin-left:6px;padding:4px 10px;border-radius:8px;border:1px solid #868E96;background:#fff;font-weight:700">' + (open ? '접기' : '이상 있을 때만 ▾') + '</button></div>'
        + (open ? '<div style="display:grid;gap:6px;margin-top:6px">' + o.fields.map(z => '<div style="display:flex;align-items:center;justify-content:space-between;gap:8px;font-weight:700"><span>' + esc(z[1]) + '</span><span>' + ['O', 'X'].map(k => '<button type="button" data-f="' + z[0] + '" data-v="' + k + '" style="padding:8px 12px;margin-left:4px;border-radius:8px;font-weight:800;border:2px solid ' + (vals[z[0]] === k ? '#1F2328;background:#1F2328;color:#fff' : '#ADB5BD;background:#fff;color:#1F2328') + '">' + (k === 'O' ? '검출됨' : '검출 안 됨') + '</button>').join('') + '</span></div>').join('') + '</div>' : '');
      const right = '<div style="display:grid;grid-template-columns:repeat(3,1fr);gap:8px">' + ['1', '2', '3', '4', '5', '6', '7', '8', '9', 'C', '0', '⌫'].map(k => '<button type="button" data-k="' + k + '" style="' + B + '">' + k + '</button>').join('') + '</div><div style="margin-top:6px;color:#343A40;font-weight:600;font-size:.95em">숫자 4자리로 바로 입력해도 돼요 (예: 1530)</div>';
      bg.innerHTML = '<div class="fwarn" role="dialog" style="background:#fff;max-width:' + (wide ? '900px' : '560px') + ';width:94vw;max-height:96vh;overflow:auto"><div class="fwarn-hd">' + o.title + '<small>' + esc(o.sub) + '</small></div><div class="fwarn-bd">'
        + (wide ? '<div style="display:grid;grid-template-columns:1fr 1.1fr;gap:14px;align-items:start"><div>' + left + '</div><div>' + right + '</div></div>' : left + '<div style="height:8px"></div>' + right)
        + '</div><div class="fwarn-bt"><button type="button" class="go">✓ 이 시각으로 저장</button><div class="row2"><button type="button" class="alt no" style="border-color:#ADB5BD;color:#495057">취소</button></div></div></div>'; };
    draw(); (document.getElementById('fld') || document.body).appendChild(bg);
    bg.addEventListener('click', ev => { ev.stopPropagation(); const b = ev.target.closest('button'); if (!b) return;
      if (b.dataset.d) { const n = mm(v); if (n != null) v = hm(n + Number(b.dataset.d)); typed = ''; return draw(); }
      if (b.dataset.now) { v = fldHM(); typed = ''; return draw(); }
      if (b.dataset.open) { open = !open; return draw(); }
      if (b.dataset.f) { vals[b.dataset.f] = b.dataset.v; return draw(); }
      if (b.dataset.k) { const k = b.dataset.k; if (k === 'C') typed = ''; else if (k === '⌫') typed = typed.slice(0, -1); else if (typed.length < 4) typed += k;
        if (typed.length === 4) { const h = +typed.slice(0, 2), m2 = +typed.slice(2); if (h > 23 || m2 > 59) say('시각을 확인하세요 (예: 1530)'); else v = typed.slice(0, 2) + ':' + typed.slice(2); typed = ''; } return draw(); }
      if (b.classList.contains('no')) return bg.remove();
      if (b.classList.contains('go')) { if (typed) { say('숫자 4자리를 다 넣어 주세요 (예: 1530)'); return; }
        const why = o.check ? o.check(v) : ''; if (why) { say(why, 4000); return; }
        if (o.save(v, vals)) { bg.remove(); fieldRender(); say(o.doneText.replace('{t}', v), 2500); } } });
  }

  function press(kind) { const p = cur(); if (!p) { say('오늘 금속검출 품목이 없습니다 — 먼저 작업 시작'); return; }
    const x = rowsFor(p.code); const nm = fldShort(p.name);
    if (kind === 'item' && !(x.pre && x.pre.time)) { say('먼저 🟢 작업 전 점검 시각을 저장하세요'); return; }
    if (kind === 'post' && !(x.pre && x.pre.time)) { say('먼저 🟢 작업 전 점검 시각을 저장하세요'); return; }
    const autoItem = kind === 'post' && !(x.item && x.item.time); /* v002: 제품 확인이 아직 없으면 작업 후 저장 때 작업 전 + 2~3분(v037)으로 함께 저장 */
    const row = kind === 'pre' ? x.pre : kind === 'post' ? x.post : x.item; const has = !!(row && row.time);
    const fields = kind === 'item' ? F_IT : F_TP; const vals = {}; fields.forEach(z => { vals[z[0]] = has && row[z[0]] ? row[z[0]] : z[2]; });
    const ttl = kind === 'pre' ? '🟢 작업 전 점검' : kind === 'post' ? '🏁 작업 후 점검' : '⏱ 제품 확인(작업중)';
    const ref = '<div style="margin:0 0 8px;padding:8px 12px;border-radius:10px;background:#E7F0FF;border:2px solid #A5C8FF;font-weight:700">' + esc(nm) + ' — 🟢 ' + esc((x.pre && x.pre.time) || '—') + ' → ⏱ ' + esc((x.item && x.item.time) || '—') + ' → 🏁 ' + esc((x.post && x.post.time) || '—') + '</div>';
    const NOTE = '<div style="margin:-2px 0 8px;padding:8px 12px;border-radius:10px;background:#D3F9D8;border:2px solid #8CE99A;color:#1B5E20;font-weight:800">';
    const preAuto = kind === 'pre' && !(x.item && x.item.time);
    const ref2 = autoItem ? ref + NOTE + '⏱ 제품 확인(작업중)은 작업 전 + ' + gapOf(x.pre.time, p.code) + '분 「' + esc(autoT(x.pre.time, '', p.code)) + '」으로 함께 저장돼요</div>'
      : preAuto ? ref + NOTE + '⏱ 저장하면 2~3분 뒤 제품 확인(작업중) 시각이 자동으로 들어가요 (테스트 끝나는 시각)</div>' : ref;
    let def = has ? row.time : fldHM();
    pick({ title: ttl + (has ? ' 시각 고치기' : ' 시각'), sub: nm, time: def, old: has ? row.time : '', ref: ref2, fields, vals,
      okText: kind === 'item' ? '정상: Fe·STS 검출 · 제품만 통과 · 제품+Fe·STS 검출 (K-HACCP와 같음)' : '정상: Fe·STS 테스트피스 검출',
      doneText: nm + ' ' + ttl.replace(/^\S+\s/, '') + ' {t} 저장' + (autoItem ? ' · 제품 확인 ' + autoT(x.pre.time, '', p.code) + ' 자동 저장' : preAuto ? ' · 2~3분 뒤 제품 확인 자동' : ''),
      check: t => { const n = mm(t), a = x.pre && x.pre.id !== (row && row.id) ? mm(x.pre.time) : null, b = x.item && x.item.id !== (row && row.id) && !(kind === 'pre' && x.item.auto) ? mm(x.item.time) : null, c = x.post && x.post.id !== (row && row.id) ? mm(x.post.time) : null;
        if (kind === 'pre' && ((b != null && n > b) || (c != null && n > c))) return '작업 전 점검은 제품 확인·작업 후보다 빨라야 해요';
        if (kind === 'item' && ((a != null && n < a) || (c != null && n > c))) return '제품 확인은 작업 전과 작업 후 사이여야 해요';
        if (kind === 'post' && ((a != null && n < a) || (b != null && n < b))) return '작업 후 점검은 작업 전·제품 확인보다 늦어야 해요'; return ''; },
      save: (t, v) => { if (autoItem) { const iv = {}; F_IT.forEach(z => { iv[z[0]] = z[2]; }); if (!writeRow('item', p, autoT(x.pre.time, t, p.code), iv, { auto: 'pre+' + gapOf(x.pre.time, p.code) })) return false; }
        const ok = writeRow(kind, p, t, v); if (ok && kind === 'pre') { try { afterPre(p, t); } catch (e) {} } return ok; } }); }

  /* v037: 작업 전 저장 뒤 → 작업 전 + 2~3분이 되면 제품 확인(작업중) 자동 저장.
     작업 전을 누른 기기에만 대기열(localStorage)을 두어 키오스크·태블릿이 함께 켜져 있어도 줄이 두 개 생기지 않음. 새로고침해도 이어짐(3시간 지나면 버림).
     지난 날짜에 넣거나 이미 그 시각이 지났으면 바로 저장. 자동으로 들어간 제품 확인은 작업 전 시각을 고치면 같이 따라감(사람이 고친 제품 확인은 그대로). */
  const PK = 'fm3_auto_item_v037';
  const pend = () => { try { return JSON.parse(localStorage.getItem(PK) || '[]'); } catch (e) { return []; } };
  const pendSet = a => { try { localStorage.setItem(PK, JSON.stringify(a)); } catch (e) {} };
  const IV = () => { const iv = {}; F_IT.forEach(z => { iv[z[0]] = z[2]; }); return iv; };
  function afterPre(p, t) {
    const x = rowsFor(p.code); const at = autoT(t, x.post && x.post.time, p.code), tag = { auto: 'pre+' + gapOf(t, p.code) };
    if (x.item && x.item.time) { if (x.item.auto && x.item.time !== at) writeRow('item', p, at, {}, tag); return; }
    const td = today(), nowM = mm(fldHM());
    if (fldD() !== td || (nowM != null && nowM >= mm(at))) { writeRow('item', p, at, IV(), tag); return; }
    const a = pend().filter(q => !(q.d === td && q.code === p.code)); a.push({ d: td, code: p.code, at: Date.now() }); pendSet(a); }
  function tick() {
    let a = pend(); if (!a.length) return; const td = today(), nowM = mm(fldHM()); let changed = false; const done = [];
    a = a.filter(q => { const keep = q.d === td && Date.now() - q.at < 3 * 3600e3; if (!keep) changed = true; return keep; });
    if (a.length && fldD() === td && fldWk()) {
      a = a.filter(q => { const p = prods().find(z => z.code === q.code); if (!p) return true; const x = rowsFor(q.code);
        if (!(x.pre && x.pre.time) || (x.item && x.item.time)) { changed = true; return false; }
        const t = autoT(x.pre.time, x.post && x.post.time, q.code); if (nowM == null || nowM < mm(t)) return true;
        if (writeRow('item', p, t, IV(), { auto: 'pre+' + gapOf(x.pre.time, q.code) })) { done.push(fldShort(p.name) + ' ' + t); changed = true; return false; } return true; }); }
    if (changed) pendSet(a);
    if (done.length) { say('⏱ 제품 확인(작업중) 자동 저장: ' + done.join(', '), 4000); try { if (FLD.open && FLD.type === T) fieldRender(); } catch (e) {} } }
  setInterval(() => { try { tick(); } catch (e) {} }, 10000);

  const card = (k, ico, title, tm, sub, on, now, dis) => '<button type="button" class="ft big' + (on ? ' on' : '') + (now ? ' fnow' : '') + '" data-mt3="' + k + '" style="' + (dis ? 'opacity:.55' : '') + '"><i>' + ico + '</i><b>' + title + '</b><span class="tm' + (tm ? '' : ' ph') + '">' + esc(tm || sub) + '</span><span class="vv">' + esc(tm ? '누르면 시각 고치기' : (dis ? '앞 단계 먼저' : '눌러서 시각 선택')) + '</span>' + (now ? '<span class="fpress">👆 여기를 누르세요</span>' : '') + '</button>';
  function html() { const ps = prods(); const p = cur(); if (!p) return '';
    const x = rowsFor(p.code); const a = x.pre && x.pre.time, b = x.item && x.item.time, c = x.post && x.post.time;
    const nxt = !a ? 'pre' : !c ? 'post' : !b ? 'item' : '';   /* v002: 작업 전 다음은 작업 후 (제품 확인은 자동) */
    let h = '';
    if (ps.length > 1) h += '<div class="fm3-pk" style="display:flex;flex-wrap:wrap;gap:8px;margin:4px 0 10px">' + ps.map(q => { const d = doneOf(q.code), on = q.code === p.code; return '<button type="button" data-mt3p="' + esc(q.code) + '" style="min-height:50px;padding:6px 14px;border-radius:12px;font-weight:800;font-size:1.05em;border:2px solid ' + (on ? '#1C4FD7;background:#FFE066;color:#1F2328' : '#ADB5BD;background:#F1F3F5;color:#343A40') + '">' + (d ? '✓ ' : '') + esc(fldShort(q.name)) + '</button>'; }).join('') + '</div>';
    h += '<div class="fld-grid fov3 fm3-grid">' + card('pre', '🟢', '작업 전 점검', a, '시간 선택', !!a, nxt === 'pre', false) + '<span class="ar">→</span>' + card('item', '⏱', '제품 확인(작업중)', b, a ? '자동 ' + autoT(a, c || '', p.code) : '시간 선택', !!b, nxt === 'item', !a) + '<span class="ar">→</span>' + card('post', '🏁', '작업 후 점검', c, '작업 끝나고', !!c, nxt === 'post', !a) + '</div>';
    if (x.extra > 1) h += '<div style="margin:6px 0;padding:8px 12px;border-radius:10px;background:#FFF3BF;color:#7A4A00;font-weight:700">⚠ ' + esc(fldShort(p.name)) + ' 제품 확인 줄이 ' + x.extra + '개 있어요 — K-HACCP는 품목당 1줄. 아래 「오늘 기록」에서 남는 줄을 지워 주세요</div>';
    if (!nxt && ps.some(q => !doneOf(q.code))) { const q = ps.find(z => !doneOf(z.code)); h += '<div style="margin:6px 0;padding:10px 14px;border-radius:12px;background:#D3F9D8;color:#1B5E20;font-weight:800">✓ ' + esc(fldShort(p.name)) + ' 끝 — 다음 품목 「' + esc(fldShort(q.name)) + '」 버튼을 누르세요</div>'; }
    return h; }

  const _r = fieldRender;
  fieldRender = function () { const out = _r.apply(this, arguments);
    try { if (!FLD.open || FLD.type !== T || FLD.step !== 'type') return out;
      const body = document.querySelector('#fld .fpc-main') || document.querySelector('#fld .fld-body'); if (!body) return out;
      const grid = body.querySelector('.fov3:not(.fm3-grid)') || body.querySelector('.fld-grid.g3'); if (!grid) return out;
      body.querySelectorAll('.fm3-wrap, .fnext, .fmiss').forEach(e => e.remove());
      const w = document.createElement('div'); w.className = 'fm3-wrap'; w.innerHTML = html(); grid.replaceWith(w);
      body.querySelectorAll('.fpv-ox, .fpv-pk').forEach(e => { const box = e.closest('.fpv') || e.parentElement; if (box && !box.querySelector('.fpv-done')) box.style.display = 'none'; else e.style.display = 'none'; });
      body.querySelectorAll('.fpv-hd').forEach(e => { if (/설정값|제품 확인 값/.test(e.textContent)) e.style.display = 'none'; });
      [...body.querySelectorAll('p, div, span')].filter(e => !e.children.length && /^⏰?\s*다음 확인/.test(e.textContent.trim())).forEach(e => e.style.display = 'none');
      const h1 = body.querySelector('h1'); if (h1 && /금속검출/.test(h1.textContent)) h1.textContent = '🧲 금속검출 — 품목마다 작업 전 → 제품 확인 → 작업 후';
      try { fldFit(); } catch (e) {} } catch (e) {} return out; };
  window.addEventListener('click', ev => { const b = ev.target.closest && ev.target.closest('#fld [data-mt3], #fld [data-mt3p]'); if (!b || !FLD.open) return;
    ev.preventDefault(); ev.stopImmediatePropagation();
    if (b.dataset.mt3p) { SEL = b.dataset.mt3p; return fieldRender(); }
    press(b.dataset.mt3); }, true);
  window.__fm3 = { rowsFor, writeRow, press, cur, tick, pend, autoT, gapOf };
  try { fieldRender(); } catch (e) {}
})();

/* ══ 금속검출 「오늘 기록」 지우기 · 생산량 입력 깜빡임 v003 · 2026-11-11 18:18 (2026-11-11 Aside) ══
   v001 (사용자 「오늘 기록 눌러서 고치기 입력된 값 칸칸에 x 만들어서 삭제할 수 있게」): 줄마다 오른쪽에 빨간 ✕ → 큰 확인 창 → 「지우기」.
   v002 (사용자 「다중선택해서 한번에 지우는 것도」): 「☑ 여러 줄 골라 지우기」를 누르면 줄을 눌러 여러 개 고르고(☐/☑), 「🗑 n줄 지우기」 → 확인 창 → 한 번에 지움.
     작업 전을 저장하면 2~3분 뒤 제품 확인(작업중)이 자동 저장되는 것(v037, 옛 v002는 작업 후 때 + 5분)은 위 「품목마다 작업 전 → 제품 확인 → 작업 후」 블록(v002 표시)에 있음.
   v003 (사용자 「금속검출 공정 작업 종료되면 생산량 입력을 할 수 있도록 노랑색으로 깜빡거리면서 강조」): 오늘 금속 품목이 모두 작업 전·제품 확인·작업 후까지 끝났고
     생산량을 아직 이카운트로 안 보냈으면(첫 화면 ④ 완료 기준과 같음: 보낸 건 0 또는 담아 둔 품목 있음) 첫 화면·PC 왼쪽 「④ 생산량 입력」과 금속 화면 아래 「다음 ④ 생산량 입력」 버튼이 노랑으로 깜빡이고, 금속 화면에 노랑 안내 줄.
   - 지우는 방식은 원래 fldDelRow와 같음: g.del에 표시(다른 기기에서도 지워짐), 승인된 일지면 승인을 풀고 수정 기록(hist)에 남김. 화면은 금속검출 페이지에 그대로 머묾.
   - 고르기 모드가 아닐 때 줄의 ✕ 밖을 누르면 예전처럼 「고치기」 화면. 이 블록을 지우면 예전으로 돌아감. */
(function () {
  if (!window.FIELD_APP || window.__fmDelX) return;
  const VER = 'v003', BUILT = '2026-11-11 18:18', TAG = '금속검출 지우기·제품확인 자동·생산량 깜빡 ' + VER + ' · ' + BUILT;
  const st = document.createElement('style');
  st.textContent = '#fld .fld-rec.fmx-on{position:relative;padding-right:78px !important;min-height:62px}'
    + '#fld .fmx{position:absolute;right:8px;top:50%;transform:translateY(-50%);width:60px;height:54px;border-radius:12px;border:2px solid #C62828;background:#fff;color:#C62828;font-size:26px;font-weight:900;display:flex;align-items:center;justify-content:center;line-height:1;cursor:pointer;z-index:2}'
    + '#fld .fmx:active{background:#FDECEA}'
    + '#fld .fld-rec.fmx-pk{padding-left:70px !important;position:relative;min-height:62px}'
    + '#fld .fmx-ck{position:absolute;left:8px;top:50%;transform:translateY(-50%);width:54px;height:54px;border-radius:10px;border:3px solid #868E96;background:#fff;color:#fff;font-size:30px;font-weight:900;display:flex;align-items:center;justify-content:center;line-height:1}'
    + '#fld .fld-rec.fmx-picked{background:#FFF5F5 !important;outline:3px solid #C62828;outline-offset:-3px}'
    + '#fld .fld-rec.fmx-picked .fmx-ck{background:#C62828;border-color:#C62828}'
    + '#fld .fmx-bar{display:flex;flex-wrap:wrap;gap:8px;margin:4px 0 8px}'
    + '#fld .fmx-bar button{min-height:54px;padding:6px 16px;border-radius:12px;font-size:17px;font-weight:800;border:2px solid #ADB5BD;background:#fff;color:#1F2328;cursor:pointer}'
    + '#fld .fmx-bar .fmx-go{background:#C62828;border-color:#C62828;color:#fff}'
    + '#fld .fmx-bar .fmx-go[disabled]{background:#E9ECEF;border-color:#CED4DA;color:#495057}'
    + '#fld .fmx-bar .fmx-st{border-color:#C62828;color:#C62828}'
    + '.fmx-bg{position:fixed;inset:0;background:rgba(0,0,0,.55);z-index:2147483000;display:flex;align-items:center;justify-content:center;padding:16px}'
    + '.fmx-card{background:#fff;border-radius:16px;max-width:520px;width:100%;max-height:92vh;overflow:auto;padding:20px;color:#1F2328;font-size:18px;word-break:keep-all;box-shadow:0 10px 40px rgba(0,0,0,.35)}'
    + '.fmx-card h3{font-size:23px;margin:0 0 10px;color:#C62828;font-weight:900}'
    + '.fmx-row{background:#F6F7F9;border:1px solid #D0D7DE;border-radius:10px;padding:10px 14px;margin:6px 0;font-size:17px;line-height:1.45}'
    + '.fmx-row b{display:block;font-size:19px}'
    + '.fmx-note{font-size:17px;color:#1F2328;margin:12px 0 16px;line-height:1.5}'
    + '.fmx-bt{display:flex;gap:10px}.fmx-bt button{flex:1;min-height:60px;border-radius:12px;font-size:20px;font-weight:900;cursor:pointer}'
    + '.fmx-yes{background:#C62828;color:#fff;border:0}.fmx-no{background:#fff;color:#1F2328;border:2px solid #ADB5BD}'
    /* v003 생산량 입력 노랑 깜빡임: 원래 「지금 누를 곳」 갈색 채우기(!important)보다 강하게, 깜빡임은 뒤 판(::before)으로 */
    + '#fld button.fqy{position:relative!important;isolation:isolate;background:#FFF3BF!important;border:3px solid #F59F00!important;opacity:1!important;box-shadow:0 0 0 4px rgba(250,176,5,.45),0 6px 0 #E67700!important}'
    + '#fld button.fqy,#fld button.fqy *{color:#1F2328!important}#fld button.fqy .n{background:#E67700!important;color:#fff!important}#fld button.fqy .n *{color:#fff!important}'
    + '#fld button.fqy::before{content:"";position:absolute;inset:0;border-radius:inherit;background:#FFD43B;z-index:-1;animation:fqyb 1s ease-in-out infinite;pointer-events:none}'
    + '#fld button.fqy::after{border-color:#F59F00!important}'
    + '#fld button.fqy .fpress{background:#1F2328!important;color:#FFE066!important}#fld button.fqy .fpress *{color:#FFE066!important}'
    + '#fld .fqy-tag{display:block;margin-top:6px;font-size:17px;font-weight:900;color:#7A4A00!important}'
    + '#fld .fqy-msg{margin:10px 0 6px;padding:12px 16px;border-radius:12px;border:3px solid #F59F00;background:#FFF3BF;color:#5C3D00;font-size:18px;font-weight:900;line-height:1.45;animation:fqyb2 1s ease-in-out infinite}'
    + '@keyframes fqyb{0%,100%{opacity:1}50%{opacity:.15}}@keyframes fqyb2{0%,100%{background:#FFE066}50%{background:#FFF9DB}}';
  document.head.appendChild(st);
  let MODE = false; const PK = new Set();
  const on = () => FLD.open && FLD.type === 'metal' && FLD.step === 'type';
  const recs = () => [...document.querySelectorAll('#fld .fld-recs .fld-rec[data-f="editrow"]')];
  function paint() {
    if (!on()) { MODE = false; PK.clear(); return; }
    const list = recs(); const ids = new Set(list.map(b => b.dataset.id)); [...PK].forEach(id => { if (!ids.has(id)) PK.delete(id); });
    list.forEach(b => { b.querySelectorAll('.fmx, .fmx-ck').forEach(e => e.remove()); b.classList.remove('fmx-on', 'fmx-pk', 'fmx-picked');
      if (MODE) { b.classList.add('fmx-pk'); if (PK.has(b.dataset.id)) b.classList.add('fmx-picked');
        const c = document.createElement('span'); c.className = 'fmx-ck'; c.textContent = PK.has(b.dataset.id) ? '✓' : ''; b.insertBefore(c, b.firstChild); }
      else { b.classList.add('fmx-on'); const x = document.createElement('span'); x.className = 'fmx'; x.setAttribute('role', 'button'); x.setAttribute('aria-label', '이 줄 지우기'); x.title = '이 줄 지우기'; x.textContent = '✕'; b.appendChild(x); } });
    const h2 = [...document.querySelectorAll('#fld .fld-h2')].find(e => /오늘 기록/.test(e.textContent));
    if (h2) { h2.textContent = MODE ? '오늘 기록 — 지울 줄을 눌러 고르세요' : '오늘 기록 — 눌러서 고치기 · ✕ 눌러서 지우기';
      let bar = h2.nextElementSibling && h2.nextElementSibling.classList.contains('fmx-bar') ? h2.nextElementSibling : null;
      if (!list.length) { if (bar) bar.remove(); }
      else { if (!bar) { bar = document.createElement('div'); bar.className = 'fmx-bar'; h2.insertAdjacentElement('afterend', bar); }
        bar.innerHTML = MODE ? '<button type="button" data-fmx="all">' + (PK.size === list.length ? '☐ 모두 풀기' : '☑ 모두 고르기') + '</button><button type="button" class="fmx-go" data-fmx="go"' + (PK.size ? '' : ' disabled') + '>🗑 ' + PK.size + '줄 지우기</button><button type="button" data-fmx="end">끝내기</button>'
          : '<button type="button" class="fmx-st" data-fmx="start">☑ 여러 줄 골라 지우기</button>'; } }
  }
  function delMany(ids) {
    const g = fldLog('metal'); if (!g) return 0; const gone = [];
    ids.forEach(id => { const i = (g.rows || []).findIndex(r => r.id === id); if (i < 0) return; gone.push(g.rows[i]); g.rows.splice(i, 1); });
    if (!gone.length) { try { toast('이미 지워진 줄입니다'); } catch (e) {} fieldRender(); return 0; }
    if (g.apAt) { g.hist = (g.hist || []).slice(-30); g.hist.push({ at: new Date().toISOString(), by: fldWk(), f: gone.map(r => fldShort(r.name)).join(', ') + ' 줄 삭제', from: '', to: '', ap: g.apBy || '' }); g.apAt = ''; g.apBy = ''; }
    g.del = (g.del || []).concat(gone.map(r => r.id)).slice(-300);
    try { ccpAutoDev(g); } catch (e) {}
    ccpTouch(g); MODE = false; PK.clear(); fieldRender();
    try { toast('🗑 ' + (gone.length === 1 ? fldShort(gone[0].name) + ' ' + (gone[0].time || '') + ' 줄을' : gone.length + '줄을') + ' 지웠습니다', 2500); } catch (e) {}
    return gone.length;
  }
  function ask(ids) {
    const list = recs().filter(b => ids.includes(b.dataset.id)); if (!list.length) return;
    const old = document.querySelector('.fmx-bg'); if (old) old.remove();
    const bg = document.createElement('div'); bg.className = 'fmx-bg';
    bg.innerHTML = '<div class="fmx-card" role="dialog" aria-label="기록 지우기"><h3></h3><div class="fmx-list"></div>'
      + '<div class="fmx-note">잘못 누르거나 두 번 저장된 줄만 지우세요. 지운 줄은 다른 기기와 K-HACCP 일지에서도 빠집니다.</div>'
      + '<div class="fmx-bt"><button type="button" class="fmx-no">취소</button><button type="button" class="fmx-yes"></button></div></div>';
    bg.querySelector('h3').textContent = list.length === 1 ? '[삭제] 이 줄을 지울까요?' : '[삭제] ' + list.length + '줄을 한 번에 지울까요?';
    bg.querySelector('.fmx-yes').textContent = list.length === 1 ? '🗑 지우기' : '🗑 ' + list.length + '줄 지우기';
    const box = bg.querySelector('.fmx-list');
    list.forEach(b => { const d = document.createElement('div'); d.className = 'fmx-row'; const nb = document.createElement('b'); nb.textContent = (b.querySelector('b') || {}).textContent || '';
      const sp = document.createElement('span'); const who = (b.querySelector('em') || {}).textContent || ''; sp.textContent = ((b.querySelector('span:not(.fmx):not(.fmx-ck)') || {}).textContent || '') + (who ? ' · ' + who : '');
      d.appendChild(nb); d.appendChild(sp); box.appendChild(d); });
    bg.addEventListener('click', e => { if (e.target === bg || e.target.closest('.fmx-no')) { bg.remove(); return; } if (e.target.closest('.fmx-yes')) { bg.remove(); delMany(list.map(b => b.dataset.id)); } });
    document.body.appendChild(bg);
  }
  window.addEventListener('click', ev => { if (!on() || !ev.target.closest) return;
    const bt = ev.target.closest('#fld [data-fmx]');
    if (bt) { ev.preventDefault(); ev.stopImmediatePropagation(); const a = bt.dataset.fmx;
      if (a === 'start') { MODE = true; PK.clear(); }
      else if (a === 'end') { MODE = false; PK.clear(); }
      else if (a === 'all') { const list = recs(); if (PK.size === list.length) PK.clear(); else list.forEach(b => PK.add(b.dataset.id)); }
      else if (a === 'go') { if (PK.size) ask([...PK]); return; }
      return paint(); }
    const x = ev.target.closest('#fld .fmx'); if (x && !MODE) { ev.preventDefault(); ev.stopImmediatePropagation(); const b = x.closest('.fld-rec'); if (b) ask([b.dataset.id]); return; }
    if (MODE) { const b = ev.target.closest('#fld .fld-recs .fld-rec[data-f="editrow"]'); if (!b) return; ev.preventDefault(); ev.stopImmediatePropagation();
      const id = b.dataset.id; if (PK.has(id)) PK.delete(id); else PK.add(id); paint(); } }, true);
  /* v003: 금속검출이 끝났는데 생산량을 아직 안 보냈으면 「생산량 입력」을 노랑으로 깜빡 */
  function metalDone() { try { const ps = fldProds('metal') || []; if (!ps.length || !window.__fm3) return false;
      return ps.every(p => { const x = window.__fm3.rowsFor(p.code); return !!(x.pre && x.pre.time && x.item && x.item.time && x.post && x.post.time); }); } catch (e) { return false; } }
  function qtyDone() { try { const D = fldD(), P = prodS(); const cartN = (P.draft && P.draft.date === D ? P.draft.lines : []).filter(l => Number(l.qty) > 0).length;
      const sentN = (P.log || []).filter(en => en.date === D && en.status !== 'cancel').length || (window.__fldSharedSentN ? window.__fldSharedSentN(D) : 0);   /* v051: 다른 기기(키오스크)에서 보낸 생산도 「보냄」으로 셈 */ return sentN > 0 && !cartN; } catch (e) { return true; } }
  function hl() {
    const root = document.getElementById('fld'); if (!root) return;
    /* 버전은 첫 화면부터 상단에 (v003) */
    const sm = root.querySelector('.rqbar small'); if (sm && !sm.querySelector('.fmx-ver')) { const v = document.createElement('span'); v.className = 'fmx-ver'; v.textContent = ' · ' + TAG; sm.appendChild(v); }
    root.querySelectorAll('.fqy').forEach(b => b.classList.remove('fqy')); root.querySelectorAll('.fqy-tag, .fqy-msg').forEach(e => e.remove());
    if (!FLD.open || FLD.step === 'qty' || !metalDone() || qtyDone()) return;
    root.querySelectorAll('button[data-f="qty"], button[data-fgo="qty"]').forEach(b => { b.classList.add('fqy');
      if (b.classList.contains('fsf-c')) { const t = b.querySelector('.t') || b; const s = document.createElement('span'); s.className = 'fqy-tag'; s.textContent = '🧲 금속검출 끝 — 지금 생산량을 입력하세요'; t.appendChild(s); } });
    if (FLD.type === 'metal' && FLD.step === 'type') { const nx = root.querySelector('button.nx[data-fgo="qty"]');
      if (nx) { const m = document.createElement('div'); m.className = 'fqy-msg'; m.textContent = '✓ 금속검출 끝! 아래 노랑 「④ 생산량 입력」을 눌러 박스 수를 넣어 주세요'; (nx.parentElement || nx).insertAdjacentElement('beforebegin', m); } }
  }
  const _r = fieldRender;
  fieldRender = function () { const out = _r.apply(this, arguments); try { paint(); } catch (e) {} try { hl(); } catch (e) {} return out; };
  window.__fmDelX = { delMany, ask, VER, BUILT, mode: () => MODE, hl, metalDone, qtyDone };
  try { paint(); hl(); } catch (e) {}
})();


/* ══ 제목줄 날짜 이동 ‹ › 를 가운데 날짜 양옆으로 (2026-11-11 Aside, 사용자 「날짜 < > 전일·다음날 버튼이 오른쪽에 있는데 중앙 날짜 앞뒤로 배치, 좀 더 직관적이게」)
   - 「‹ 11/11(수) 오늘 ›」 모양. 오른쪽 끝(이름 옆)의 ‹ › 는 뺀다. 관리자 화면에서만 보이는 것은 그대로(직원 화면 변화 없음).
   - 버튼 동작은 원래 data-f="day" 그대로. 제목줄을 누르면 첫 화면으로 가는 기능은 화살표만 예외로 둠(위 두 블록의 .fhd-ar 예외).
   - 저장·자료는 건드리지 않음. 이 블록을 지우면 예전 자리로 돌아감. */
(function () {
  if (!window.FIELD_APP) return;
  const VER = '날짜 화살표 가운데 v001', BUILT = '2026-11-11 18:34', TAG = VER + ' · ' + BUILT;
  const st = document.createElement('style');
  st.textContent = '#fld .fhd .fhd-ar{flex:none;display:inline-flex;align-items:center;justify-content:center;width:58px;min-width:58px;height:58px;min-height:58px!important;margin:0 0 0 14px;padding:0 0 4px;border-radius:14px;border:2px solid rgba(255,255,255,.55);background:#fff;color:#0D1C42;font-size:40px!important;font-weight:900;line-height:1;cursor:pointer;-webkit-tap-highlight-color:transparent}'
    + '#fld .fhd .fhd-ar.nx{margin:0 0 0 8px}#fld .fhd .fhd-ar + .fhd-dt{margin-left:8px}'
    + '#fld .fhd .fhd-ar:active{transform:scale(.94);background:#FFD43B}#fld .fld-top .fld-tt.fhd:has(.fhd-ar:active){opacity:1}'
    + '@media (max-height:700px) and (min-width:721px){#fld .fhd .fhd-ar{width:48px;min-width:48px;height:48px;min-height:48px!important;font-size:32px!important}}'
    + '@media (max-width:720px){#fld .fhd .fhd-ar{width:44px;min-width:44px;height:44px;min-height:44px!important;font-size:28px!important;margin-left:8px;border-radius:10px}#fld .fhd .fhd-ar.nx{margin-left:6px}#fld .fhd .fhd-ar + .fhd-dt{margin-left:6px}}'
    + '@media (max-width:520px){#fld .fhd .fhd-ar{width:36px;min-width:36px;height:36px;min-height:36px!important;font-size:22px!important;margin-left:4px;padding-bottom:2px}#fld .fhd .fhd-ar.nx{margin-left:4px}#fld .fhd .fhd-ar + .fhd-dt{margin-left:4px}}';
  document.head.appendChild(st);
  const PREV = '<button class="fb" data-f="day" data-d="-1">‹</button>', NEXT = '<button class="fb" data-f="day" data-d="1">›</button>';
  const _head = fldHead;
  fldHead = function () {
    const h = _head.apply(this, arguments);
    try {
      if (h.indexOf(PREV) < 0 || h.indexOf(NEXT) < 0) return h;
      const m = /<span class="fhd-dt[^"]*">[\s\S]*?<\/b><\/span>/.exec(h);
      if (!m) return h;
      const o = h.replace(PREV, '').replace(NEXT, '');
      return o.replace(m[0], '<button type="button" class="fhd-ar pv" data-f="day" data-d="-1" title="전날">‹</button>' + m[0] + '<button type="button" class="fhd-ar nx" data-f="day" data-d="1" title="다음날">›</button>');
    } catch (e) { return h; }
  };
  const _r = fieldRender;
  fieldRender = function () { const out = _r.apply(this, arguments);
    try { const sm = document.querySelector('#fld .rqbar small'); if (sm && !sm.querySelector('.far-ver')) { const v = document.createElement('span'); v.className = 'far-ver'; v.textContent = ' · ' + TAG; sm.appendChild(v); } } catch (e) {}
    return out; };
  window.__fldArrow = { VER, BUILT };
  try { if (typeof FLD !== 'undefined' && FLD.open) fieldRender(); } catch (e) {}
})();


/* ══ 금속검출 특이사항 v001 · 2026-11-11 20:10 (2026-11-11 Aside) ══
   사용자 요청: 「공란으로 일지가 되어 있으면 안 된다. 금속검출 품명·통과량·검출량 옆 특이사항은 '없음'으로,
   생산실 일지 화면에서도 기본값 '특이사항 없음' 자동 체크, 직접 입력·수정도 가능하게」.
   K-HACCP 금속검출 일지 아래 표(품명 | 통과량 | 검출량 | 특이사항)의 특이사항 칸과 같은 것. 품목마다 1개.
   화면: 「통과량 · 검출량 (품목별)」 바로 아래 품목마다 「☑ 특이사항 없음 / ✏ 직접 입력」, 통과량 카드에도 한 마디.
   저장: 그 품목의 제품 확인 줄(kind 'item')에 note — 아직 없으면 작업 전 줄에 note (줄마다 mt로 기기 간 병합되는 길 그대로).
   아무것도 안 고치면 「특이사항 없음」(기본, ✓ 표시)으로 보고 K-HACCP에도 그렇게 적힘(dashboard\khaccp_ccp_write.js).
   이 블록을 지우면 특이사항 칸만 사라짐. */
(function () { if (!window.FIELD_APP) return;
  const VER = 'v001', BUILT = '2026-11-11 20:10', TAG = '금속 특이사항 ' + VER + ' · ' + BUILT;
  const DEF = '특이사항 없음';
  const say = (m, ms) => { try { toast(m, ms); } catch (e) { alert(m); } };
  const noteOf = x => { const r = [x.item, x.pre, x.post].find(z => z && z.note != null && String(z.note).trim()); return r ? String(r.note).trim() : ''; };
  const holder = x => (x.item && x.item.time ? x.item : null) || (x.pre && x.pre.time ? x.pre : null);
  const abn = x => { const it = x.item; if (!it || !it.time) return false; return ['fe', 'sus', 'fep', 'susp'].some(f => it[f] === 'X') || it.p === 'O'; };
  function setNote(p, text) {
    const x = window.__fm3.rowsFor(p.code); const r = holder(x);
    if (!r) { say('먼저 🟢 작업 전 점검 시각을 저장하세요'); return false; }
    const g = x.g; const i = g.rows.indexOf(r); if (i < 0) return false;
    [x.item, x.pre, x.post].forEach(z => { if (z && z !== r && z.note != null) { const j = g.rows.indexOf(z); if (j >= 0) ccpSet(fldD() + '|metal|rows|' + j + '|note', ''); } });
    ccpSet(fldD() + '|metal|rows|' + i + '|note', text);
    r.mt = new Date().toISOString(); try { ccpTouch(g); } catch (e) {} return true; }
  function edit(p) {
    const x = window.__fm3.rowsFor(p.code); if (!holder(x)) { say('먼저 🟢 작업 전 점검 시각을 저장하세요'); return; }
    const cur = noteOf(x); const prev = document.querySelector('.fmn-bg'); if (prev) prev.remove();
    const bg = document.createElement('div'); bg.className = 'fwarn-bg fq2 fmn-bg';
    bg.innerHTML = '<div class="fwarn" role="dialog" style="background:#fff;max-width:620px;width:94vw;max-height:96vh;overflow:auto"><div class="fwarn-hd">📝 특이사항 직접 입력<small>' + esc(fldShort(p.name)) + '</small></div><div class="fwarn-bd">'
      + '<textarea class="fmn-ta" rows="3" style="width:100%;box-sizing:border-box;font-size:1.15em;font-weight:700;color:#1F2328;padding:10px 12px;border:2px solid #868E96;border-radius:12px" placeholder="예: 테스트피스 재점검 후 정상">' + esc(cur && cur !== DEF ? cur : '') + '</textarea>'
      + '<div style="margin-top:6px;color:#343A40;font-weight:600">비워 두고 저장하면 「' + DEF + '」으로 돌아가요</div></div>'
      + '<div class="fwarn-bt"><button type="button" class="go">✓ 저장</button><div class="row2"><button type="button" class="alt no" style="border-color:#ADB5BD;color:#495057">취소</button></div></div></div>';
    (document.getElementById('fld') || document.body).appendChild(bg);
    setTimeout(() => { try { bg.querySelector('.fmn-ta').focus(); } catch (e) {} }, 50);
    bg.addEventListener('click', ev => { ev.stopPropagation(); const b = ev.target.closest('button'); if (!b) return;
      if (b.classList.contains('no')) return bg.remove();
      if (b.classList.contains('go')) { const t = bg.querySelector('.fmn-ta').value.replace(/\s+/g, ' ').trim().slice(0, 200);
        if (setNote(p, t || DEF)) { bg.remove(); fieldRender(); say('특이사항 「' + (t || DEF) + '」 저장', 2200); } } });
  }
  /* 「통과량 · 검출량 (품목별)」 바로 아래에 품목마다 한 줄: 품명 | ☑ 특이사항 없음 | ✏ 직접 입력 (K-HACCP 아래 표와 같은 순서) */
  function box() { const ps = (() => { try { return fldProds('metal') || []; } catch (e) { return []; } })(); if (!ps.length) return '';
    const B = 'min-height:54px;padding:6px 14px;border-radius:12px;font-weight:800;font-size:1.02em;';
    return '<div class="fmn-box" style="margin:8px 0 6px;padding:10px 14px;border-radius:12px;border:2px solid #CED4DA;background:#F8F9FA">'
      + '<div style="font-weight:800;color:#1F2328;margin-bottom:6px">📝 특이사항 (품목별) <span style="font-weight:600;color:#343A40">— K-HACCP 일지 아래 칸, 빈칸 안 됨</span></div>'
      + ps.map(p => { const x = window.__fm3.rowsFor(p.code); const n = noteOf(x); const isDef = !n || n === DEF; const bad = abn(x) && isDef;
        return '<div style="display:flex;flex-wrap:wrap;gap:8px;align-items:center;padding:6px 0;border-top:1px solid #DEE2E6">'
          + '<b style="min-width:150px;color:#1F2328">' + esc(fldShort(p.name)) + '</b>'
          + '<button type="button" data-mtn="def" data-c="' + esc(p.code) + '" style="' + B + 'border:2px solid ' + (isDef ? '#2B8A3E;background:#D3F9D8;color:#1B5E20' : '#ADB5BD;background:#fff;color:#343A40') + '">' + (isDef ? '☑' : '☐') + ' ' + DEF + '</button>'
          + '<button type="button" data-mtn="edit" data-c="' + esc(p.code) + '" style="' + B + 'border:2px solid ' + (!isDef ? '#1C4FD7;background:#E7F0FF;color:#0B3D91' : '#ADB5BD;background:#fff;color:#343A40') + '">' + (isDef ? '✏ 직접 입력' : '☑ ' + esc(n) + ' (고치기)') + '</button>'
          + (bad ? '<span style="color:#C2410C;font-weight:800">[주의] 이상 값 — 직접 입력해 주세요</span>' : '') + '</div>'; }).join('') + '</div>'; }
  const _r = fieldRender;
  fieldRender = function () { const out = _r.apply(this, arguments);
    try { const sm = document.querySelector('#fld .rqbar small'); if (sm && !sm.querySelector('.fmn-ver')) { const v = document.createElement('span'); v.className = 'fmn-ver'; v.textContent = ' · ' + TAG; sm.appendChild(v); } } catch (e) {}
    try { if (!FLD.open || FLD.type !== 'metal' || FLD.step !== 'type' || !window.__fm3) return out;
      const body = document.querySelector('#fld .fpc-main') || document.querySelector('#fld .fld-body'); if (!body) return out;
      body.querySelectorAll('.fmn-box').forEach(e => e.remove());
      const h2 = [...body.querySelectorAll('h2')].find(e => /통과량/.test(e.textContent)); const at = h2 && h2.nextElementSibling ? h2.nextElementSibling : body.querySelector('.fm3-wrap'); if (!at) return out;
      at.insertAdjacentHTML('afterend', box());
      /* 통과량 카드에도 특이사항 한 마디 */
      body.querySelectorAll('button[data-m="pass"][data-c]').forEach(b => { const s = b.querySelector('small'); if (!s || s.querySelector('.fmn-s')) return; const n = noteOf(window.__fm3.rowsFor(b.dataset.c)) || DEF; const e = document.createElement('span'); e.className = 'fmn-s'; e.textContent = ' · ' + (n === DEF ? '특이사항 없음' : '특이: ' + n); s.appendChild(e); });
      try { fldFit(); } catch (e) {} } catch (e) {}
    return out; };
  window.addEventListener('click', ev => { const b = ev.target.closest && ev.target.closest('#fld [data-mtn]'); if (!b || !FLD.open) return;
    ev.preventDefault(); ev.stopImmediatePropagation(); const p = ((() => { try { return fldProds('metal') || []; } catch (e) { return []; } })()).find(z => z.code === b.dataset.c); if (!p || !window.__fm3) return;
    if (b.dataset.mtn === 'def') { const x = window.__fm3.rowsFor(p.code); if (!noteOf(x) || noteOf(x) === DEF) { if (holder(x) && !noteOf(x)) { setNote(p, DEF); fieldRender(); } say('특이사항 「' + DEF + '」', 1800); return; }
      if (setNote(p, DEF)) { fieldRender(); say('특이사항 「' + DEF + '」으로 바꿨어요', 2000); } return; }
    edit(p); }, true);
  window.__fmNote = { VER, BUILT, DEF, noteOf };
  try { if (typeof FLD !== 'undefined' && FLD.open) fieldRender(); } catch (e) {}
})();



/* ══ 오븐 작업 시작 = 예열 확인 v001 · 2026-11-11 19:55 (2026-11-11 Aside) ══
   사용자 결정: 「베이토리처럼, 시작 시 가열온도만 적게」(빵류 소규모 HACCP 표준기준서 2025: 작업시작 전·후 확인).
   - 오븐 「시작」 칸: 가열온도만 입력·저장, 가열시간·품온은 「-」로 저장(제품을 넣기 전이라 잴 수 없는 값).
   - 2시간 측정·종료(마지막 판 꺼낼 때)는 지금처럼 세 값 모두 기록.
   - 2시간 자동 줄·종료 기본값은 시작 줄의 「-」를 쓰지 않고 종료 값·최근 평균을 씀(위 본문 3곳 함께 고침).
   - 판정(ccpRowState)은 「-」를 숫자로 보지 않아 이탈로 잡지 않음. K-HACCP 자동 작성·자동 승인 도구도 시작 줄 「-」를 허용(사무실 PC).
   - 이 블록을 지우면 예전(시작에도 세 값)으로 돌아감. */
(function () { if (!window.FIELD_APP) return;
  const VER = 'v001', BUILT = '2026-11-11 19:55', DASH = '-';
  const isStart = (type, mode) => type === 'oven' && mode === '시작';
  const _ff = fldFieldsFor;
  fldFieldsFor = function (type, mode) { const a = _ff.apply(this, arguments); return isStart(type, mode) && Array.isArray(a) ? a.filter(x => x.f !== 'min' && x.f !== 'core') : a; };
  const _sv = fldSave;
  fldSave = function () { const st = isStart(FLD.type, FLD.mode) && FLD.sec !== 'pass', code = FLD.code, D = fldD(), prev = FLD.lastRow;
    const out = _sv.apply(this, arguments);
    try { if (st) { const g = fldLog('oven'); const row = FLD.lastRow && FLD.lastRow !== prev ? FLD.lastRow : null;
        if (g && row && row.tag === '시작' && row.code === code) { const i = fldIdx(g, 'rows', row.id); let ch = false;
          ['min', 'core'].forEach(f => { if (row[f] !== DASH) { ccpSet(D + '|oven|rows|' + i + '|' + f, DASH); ch = true; } });
          if (ch) { ccpTouch(g); if (FLD.open && FLD.step !== 'act') fieldRender(); } } } } catch (e) {}
    return out; };
  const tag = () => { try { const sm = document.querySelector('#fld .rqbar small'); if (sm && !sm.querySelector('.fos-ver')) sm.insertAdjacentHTML('beforeend', '<span class="fos-ver"> · 오븐 시작=예열 ' + VER + ' · ' + BUILT + '</span>'); } catch (e) {} };
  const relabel = () => { try { if (typeof FLD === 'undefined' || FLD.type !== 'oven') return; document.querySelectorAll('#fld .fld-body *').forEach(el => { if (el.children.length) return; const t = el.textContent.trim(); if (t === '시작 측정') el.textContent = '시작 · 예열 확인'; else if (t === '설정값 · 시작 측정') el.textContent = '설정값 · 시작(예열) — 가열온도만'; }); } catch (e) {} };
  const _r = fieldRender; fieldRender = function () { const r = _r.apply(this, arguments); tag(); relabel(); return r; };
  window.__ovenStart = { VER, BUILT };
  try { if (typeof FLD !== 'undefined' && FLD.open) fieldRender(); } catch (e) {}
})();


/* ══ 상단 한 줄 정리 v001 (2026-11-11 20:13 Aside, 사용자 「상단이 너무 복잡해, 버전표시와 날짜만, 뒤로·로고·영상통화·날짜·생산실·이름·통합재고관리 다 한 줄에」) ══
   - 버전 줄: 기능별로 길게 이어 붙던 버전 글(.rqbar small)은 숨기고 「생산실 앱 v001 · 날짜 시각 업데이트」 한 줄만 보인다.
     날짜는 숨긴 버전 글 안의 가장 늦은 날짜·시각과 이 블록 날짜 중 늦은 것. 버전 글을 누르면 기능별 상세가 펼쳐진다(다시 누르면 접힘).
     앞으로 블록을 새로 올릴 때는 아래 FHX_VER 숫자를 하나 올린다.
   - 윗줄: 화면 폭이 좁으면 단계적으로 줄인다(1 여백 → 2 글자 숨김(아이콘만) → 3 글자 작게 → 4 더 작게 → 5 전체 축소). 줄바꿈이 없어질 때까지.
   - 기록·버튼 동작은 건드리지 않는다. 이 블록을 지우면 예전 모양으로 돌아간다. */
(function () { if (!window.FIELD_APP) return;
  const FHX_VER = 'v053', FHX_BUILT = '2026-12-30 14:32'; /* v053 (2026-12-30): 치즈듬뿍 마늘바게트 낱개 DBA_12(1) 생산 품목 추가(박스·낱개 한 묶음, ECOUNT 입력 SIB ÷36) */ /* v052 (2026-12-28): __ec2CurD 추가 + field_ec2chk.js 「이카운트 반영 확인」 */ /* v051 (2026-12-28): 생산량 화면 — 오늘 이미 보낸 품목(박스·낱개·비상품 묶음, 다른 기기에서 보낸 것 포함)은 「✓ 오늘 보냄」, 「👆 수량 넣기」 다시 안 부름 · 첫 화면 생산량 완료·수량 화면 「오늘 이미 보냄」도 다른 기기 기록 반영 */ /* v050 (2026-12-23): ECOUNT 입력 「🖨 00 출력」 — 사무실 PC 프린터(COM-LEE 00 HP)로, 인쇄 서버 대기열 → PC 1분마다 가져감 */ /* v049 (2026-12-23): ECOUNT 입력 「🏢 사무실 출력 (00빵)」 — A4 생산·소모 일지를 사무실 프린터로 */ /* v048 (2026-12-23): 로고·제목(빵을그리다 띠, 맨 위 로고·생산실) 누르면 새로고침 + 첫 화면 */ /* v047 (2026-12-23): 시험 모드에서 굴뚝빵 배합 수 칸 보이기 */ /* v046 (2026-12-23): 시험 모드 직원 로그인 허용 */ /* v045 (2026-12-23): 시험 모드 — 주소 ?test=1 또는 「시험 전용으로 고정」 기기는 빨간 띠, 입력은 이 기기 시험 칸에만, 공유 저장소·이카운트·K-HACCP 전송 모두 막음(field.html testBoot) */ /* v044 (2026-12-23): ECOUNT 입력 — 굴뚝빵 생지 「묵지 포함·미포함 배합 수」로 원료 기준값 자동 + 실제 사용값 대조·직접 수정 표시(시뮬레이션 ?sim=1 전용, 정식 적용 깃발 GT_LIVE, 배합 기준은 암호 파일 gt_batch.enc.json) */ /* v043 (2026-12-18): 보낸 생산 원격 지우기(pvoid~id, 맨 아래 블록) — 12/17 중복 마늘바게트 한 줄 전송 정리 */ /* v042 (2026-12-18, 상무님 결정 P185): 마늘배합(마늘소스)은 CCP 아님 — 품목 목록·배합 화면에 「CCP 아님 · 해동일지 확인」 표시, 2시간 소진 경고 없음(kg은 생산작업일지용으로 계속 기록). 크림배합은 「CCP-1B 크림배합」 표시, 배합량 10~50kg 안내 뺌 */ /* v041 (2026-12-18): 「오늘 작업 종료」 확인 — 오븐 없는 품목(육쪽마늘빵·마늘바게트) 「오븐 기록 없음」 제외, 배합 소스 입수 막힘 제외, 크림배합(D2) 빈칸 점검 (field_dayend.js v007) */ /* v038 (2026-12-16): 「＋ 원료 넣기」에 묵지 코드 2개 — MUKJI_1 낱개(개), MUKJI_30 1봉 30개(봉). 기록용(이카운트 품목 없음 → 조조 생산입고Ⅱ 입력 때 빼고 보고) */  /* v034 (2026-12-14): 「오늘 작업 종료」 빈칸이 있으면 종료 안 됨 + 첫 화면 「아직 안 쓴 것 N건」 띠 + 지금 채우기 (field_dayend.js v003) */  /* v033 (2026-12-14): 「오늘 작업 종료」 확인 창 = K-HACCP 도구와 같은 기준(생산작업일보 소비기한) + 실제 처리 시각 안내 (field_dayend.js v002) */  /* v032 (2026-12-14): 첫 화면 「오늘 작업 종료」 버튼(field_dayend.js) — 빈칸 확인 후 조조에게 K-HACCP·이카운트 입력 요청, 진행 상황 표시 */   /* v031 (2026-12-14): 생산입고Ⅱ 「＋ 원료 넣기」에 데니시트(SD01) 추가 */   /* v030 (2026-12-11): CCP 일지 「🧹 품목 정리」 — 떠 있으면 안 되는 품목(오븐 제품의 급냉 줄 등)을 직원이 사유를 골라 빼고, 「↩ 다시 넣기」로 되살림(기록·서버 변경 기록 남김) */   /* v029 (2026-12-11): CCP 품목별 흐름 — 같은 날 생지(급냉→금속)와 오븐 제품(오븐→금속)을 같이 만들 때 오븐 제품에 급냉이 뜨지 않게, 생지 급냉 중에도 오븐 제품 금속검출이 「지금 할 차례」로 같이 뜨게 (맨 끝 블록·수기 일지 B) */   /* v028 (2026-12-04): 직원 모드 — 직원 로그인 휴대폰은 생산실·CCP 화면만 (맨 아래 블록) */   /* v027 (2026-12-04): 터치 최우선 블록 기본 꺼짐 — 키오스크 터치 전혀 안 됨 신고, 원인 분리용 */    /* v026 (2026-12-04): 새 판 자동 받기 — 서버 파일이 바뀌면 5분 넘게 안 만지고 첫 화면·단계 화면일 때만 조용히 새로 고침(입력 중엔 안 함). 키오스크가 옛 판으로 남아 12/01 오븐 기준이 안 보이던 문제 */    /* v025 (2026-12-04): 터치 최우선 — 손가락이 닿아 있는 동안 자동 새로 그리기 미루기·놓친 터치 대신 누르기·길게 누르기 메뉴 막기 (맨 끝 블록) + 오븐 가열 한계기준 12/01부터 몽블랑·빅몽블랑 160±3℃ (index.html 기준표·수기 일지 B) */   /* v024 (2026-12-04): CCP QR(field.html)로 처음 여는 휴대폰은 HACCP 현장점검과 같은 직원 로그인(drawbread + 내 이름 + 내 비밀번호) → 통합 재고관리 비밀번호 없이 생산실 앱 열림 (field.html·field_staff.json) */   /* v023 (2026-12-02): 빅크로와상 낱개(DBA4 DB.빅크로와상 1EA) 품목 추가 — 작업 시작·오븐 가열·생산량 입력 */   /* v022 (2026-12-01): 오븐·급냉·금속 일지 위 품목 버튼 어느 것을 눌러도 「✕ 빼기」가 나오게 (예전엔 작업 시작 기록이 있는 품목만, 품목 고른 뒤 빼기 v002) */   /* v021 (2026-11-30): 키오스크 원격 적용·확인이 안 돼서 내일 아침 안전을 위해 위생점검표를 v001로 유지 (v004는 드라이브 backup에 보관, 지켜보며 적용 예정) */   /* v020 (2026-11-30): 키오스크 빈 화면 → 위생점검표를 v001(키오스크에서 정상 확인된 판)로 되돌림 */   /* v019 (2026-11-30): 위생점검표 v003 · 특이사항·개선조치 「🎤 말로 입력」·자주 쓰는 표현 (field_hygiene.js) */   /* v018 (2026-11-30): 위생점검표 v002 · 창고 온도 「🎡 돌려서 고르기」 숫자 휠 (field_hygiene.js) */   /* v017 (2026-11-30): 첫 화면 「🧼 일반위생관리 및 공정점검표」 큰 버튼 · K-HACCP 일일일지 양식·모두 양호·창고 온도 기록 (field_hygiene.js) */   /* v016 (2026-11-27): ECOUNT 입력 — 「＋ 원료 넣기」로 넣은 원료(갈색설탕 등)도 소비기한·날짜 고르기·지우기·✕ 빼기가 있는 같은 줄 형식 */   /* v015 (2026-11-27): ECOUNT 입력 「＋ 원료 넣기」 목록에 갈색설탕(CH.138_0, g) 추가 — 굴뚝빵 이카운트 배합표에 있는데 목록에 없었음 */   /* v014 (2026-11-23): 오븐 가열에 몽블랑·빅몽블랑 낱개(1EA) 고르기 */   /* v013 (2026-11-23): 모든 공정 기록 줄 수정·삭제·삽입 + 변경 이력 */   /* v013 (2026-11-23): 모든 공정 「오늘 기록」 줄마다 수정·삭제, 줄 사이 삽입, 변경 이력(누가·언제·원래 값) */   /* v012 (2026-11-13): 오븐 2시간 측정 줄 — 종료가 2시간 지점 뒤 10분 안이어도 2시간 줄을 만듦(11/6 누락 재발 방지) */   /* v011 (2026-11-13): ECOUNT 입력 제품 목록에 굴뚝빵 생지·쌀소금빵 등 빠진 제품 추가 */
  const st = document.createElement('style');
  st.textContent = [
    '#fld .fld-top{flex-wrap:wrap;row-gap:4px}',
    '#fld .fld-top>.fld-tt{flex:1 1 auto;min-width:0;flex-wrap:nowrap!important;white-space:nowrap}',
    '#fld .fld-top>.fb{white-space:nowrap;flex:0 0 auto}',
    '#fld .rqbar{padding-top:2px!important;gap:10px!important;justify-content:space-between}',
    '#fld .rqbar>small{display:none!important}',
    '#fld .rqbar.fhx-open{flex-wrap:wrap!important}',
    '#fld .rqbar.fhx-open>small{display:block!important;flex:1 1 100%;order:3;font-size:14px;line-height:1.5;opacity:.95}',
    '#fld .rqbar .fhx-v{flex:1 1 auto;font-size:16px;font-weight:700;color:#fff;cursor:pointer;white-space:nowrap;overflow:hidden;text-overflow:ellipsis;padding:6px 0}',
    '#fld .rqbar .fhx-v i{font-style:normal;font-weight:600;opacity:.75;font-size:14px;margin-left:8px}',
    '#fld .rqbar [data-rq-open]{min-height:54px!important;font-size:18px!important;padding:6px 16px!important;flex:0 0 auto}',
    /* 1 여백 줄이기 */
    '#fld .fld-top.fhx1{gap:6px!important;padding-left:8px!important;padding-right:8px!important}',
    '#fld .fld-top.fhx1>.fb{padding-left:11px!important;padding-right:11px!important}',
    '#fld .fhx1 .dbc-ic{margin-left:5px!important;margin-right:5px!important;padding:0 10px!important}',
    '#fld .fhx1 .fhd-ar{margin-left:5px!important}',
    '#fld .fhx1 .fhd-dt{margin-left:5px!important}',
    '#fld .fhx1 .fhd-nm{margin-left:8px!important;padding-left:8px!important}',
    /* 2 글자 숨김 (아이콘만) */
    '#fld .fhx2 .dbc-t,#fld .fhx2 .fhx-l{display:none!important}',
    '#fld .fhx2 .fhd-dt{font-size:22px!important;padding:8px 10px!important;gap:6px!important}',
    '#fld .fhx2 .ftd{font-size:18px!important;padding:3px 8px!important}',
    '#fld .fhx2 .fhd-nm{font-size:26px!important}',
    /* 3 글자 작게 */
    '#fld .fld-top.fhx3{gap:4px!important;padding-left:4px!important;padding-right:4px!important}',
    '#fld .fld-top.fhx3>.fb{padding-left:8px!important;padding-right:8px!important;font-size:15px!important}',
    '#fld .fhx3 .fhd-lg{width:48px!important;height:48px!important}',
    '#fld .fhx3 .fhd-lg img{width:48px!important;height:48px!important}',
    '#fld .fhx3 .dbc-ic{margin-left:3px!important;margin-right:3px!important;padding:0 8px!important;min-width:48px!important;height:54px!important}',
    '#fld .fhx3 .dbc-i{font-size:24px!important}',
    '#fld .fhx3 .fhd-ar{width:42px!important;height:54px!important;font-size:30px!important;margin-left:3px!important}',
    '#fld .fhx3 .fhd-dt{font-size:18px!important;padding:6px 7px!important;margin-left:3px!important}',
    '#fld .fhx3 .ftd{font-size:15px!important;padding:2px 6px!important}',
    '#fld .fhx3 .fhd-nm{font-size:20px!important;margin-left:5px!important;padding-left:5px!important}',
    /* 4 더 작게 */
    '#fld .fhx4 .fhx-u,#fld .fhx4 .ftd{display:none!important}',
    '#fld .fld-top.fhx4>.fb{padding-left:6px!important;padding-right:6px!important;font-size:14px!important}',
    '#fld .fhx4 .fhx-2l{display:inline-block;white-space:normal;line-height:1.1;max-width:4.6em;text-align:center}',
    '#fld .fhx4 .fhd-dt{font-size:16px!important;padding:6px 5px!important}',
    '#fld .fhx4 .fhd-ar{width:36px!important}',
    '#fld .fhx4 .fhd-nm{font-size:17px!important;border-left:0!important;padding-left:2px!important}'
  ].join('\n');
  document.head.appendChild(st);

  /* 버튼 글자를 아이콘 + 글자로 나눠 둔다(좁을 때 글자만 숨기려고) */
  function split(b, re, mk) { if (!b || b.dataset.fhx) return; const t = (b.textContent || '').trim(); const m = t.match(re); if (!m) return; b.dataset.fhx = '1'; b.innerHTML = mk(m); }
  function verBar(top) {
    const rq = top.querySelector('.rqbar'); if (!rq) return; const sm = rq.querySelector(':scope>small'); if (!sm) return;
    const txt = sm.textContent || ''; let last = FHX_BUILT; (txt.match(/20\d\d-\d\d-\d\d \d\d:\d\d/g) || []).forEach(d => { if (d > last) last = d; });
    let v = rq.querySelector('.fhx-v'); if (!v) { v = document.createElement('b'); v.className = 'fhx-v'; v.title = '누르면 기능별 상세'; rq.insertBefore(v, rq.firstChild); }
    const h = '생산실 앱 ' + FHX_VER + ' · ' + last + ' 업데이트<i>' + (rq.classList.contains('fhx-open') ? '▲ 접기' : '▼ 상세') + '</i>';
    if (v.innerHTML !== h) v.innerHTML = h;
  }
  function wraps(top) {
    const kids = [...top.children].filter(c => !c.classList.contains('rqbar') && getComputedStyle(c).display !== 'none');
    if (kids.length < 2) return false; const t0 = kids[0].offsetTop; return kids.some(c => c.offsetTop > t0 + 20);
  }
  let busy = false;
  function fit() {
    const top = document.querySelector('#fld .fld-top'); if (!top || busy) return; busy = true;
    try {
      split(top.querySelector('.fb.back'), /^‹\s*(.+)$/, m => '‹<span class="fhx-l"> ' + m[1] + '</span>');
      split(top.querySelector('.fb.frst'), /^↺\s*(.+)$/, m => '↺<span class="fhx-l"> ' + m[1] + '</span>');
      split(top.querySelector('.fb.who'), /^👤\s*(.+)$/, m => '<span class="fhx-u">👤 </span>' + m[1]);
      split(top.querySelector('.fb.fpcb'), /^🏠\s*(.+)$/, m => '<span class="fhx-u">🏠 </span><span class="fhx-2l">' + m[1] + '</span>');
      verBar(top);
      const tt = top.querySelector('.fld-tt'); const sig = innerWidth + '|' + top.children.length + '|' + (tt ? tt.children.length : 0) + '|' + top.textContent.length;
      if (top.dataset.fhxSig === sig) return;
      [1, 2, 3, 4].forEach(n => top.classList.remove('fhx' + n)); [...top.children].forEach(c => { if (!c.classList.contains('rqbar')) c.style.zoom = ''; });
      for (let n = 1; n <= 4 && wraps(top); n++) top.classList.add('fhx' + n);
      for (let z = 0.95; z >= 0.7 && wraps(top); z -= 0.05) [...top.children].forEach(c => { if (!c.classList.contains('rqbar')) c.style.zoom = z.toFixed(2); });
      top.dataset.fhxSig = sig;
    } catch (e) {} finally { busy = false; }
  }
  let q = 0; const soon = () => { if (q) return; q = requestAnimationFrame(() => { q = 0; fit(); }); };
  try { new MutationObserver(soon).observe(document.body, { childList: true, subtree: true, characterData: true }); } catch (e) {}
  addEventListener('resize', soon);
  document.addEventListener('click', e => { const v = e.target.closest && e.target.closest('#fld .rqbar .fhx-v'); if (!v) return; e.preventDefault(); e.stopPropagation(); const rq = v.parentElement; rq.classList.toggle('fhx-open'); verBar(rq.parentElement); }, true);
  setInterval(soon, 3000); soon();
  /* 버전 표시 (다른 블록과 같은 방식) */
})();



/* ══ 품목 고른 뒤 바로 빼기 v002 · 2026-12-01 15:00 (2026-11-11 Aside, 사용자 「품목 선택 후 품목 삭제할 수 있게」) ══
   - 첫 화면 「어떤 품목의 단계를 볼까요?」에서 품목을 고르면 그 옆에 「✕ 이 품목 빼기」.
   - 오븐·급냉·배합·금속 일지 위 품목 버튼에서 고른 품목 옆에도 「✕ 빼기」.
   - 누르면 「작업 시작한 품목 빼기」(fldWsDel)와 똑같이 동작: 확인 창(측정 기록 몇 줄이 같이 지워지는지), 생산량을 이미 넣었으면 막음, 다른 기기에도 전달.
   - v002 (2026-12-01, 사용자 「몽블랑만 빼기가 나오고 빅몽블랑·구운크로와상78·낱개 품목은 안 나와 삭제가 안 된다」):
     v001은 「① 작업 시작」 기록(pday ws:날짜:코드)이 있는 품목만 빼기를 보여 줘서, 생산량 입력·다른 기기·낱개로 들어온 품목은 버튼이 안 나왔다.
     이제 고른 품목이면 모두 「✕ 빼기」가 나온다(배합 일지는 줄 코드가 품목 코드가 아니라 예전처럼 작업 시작 품목만).
     안전 규칙은 fldWsDel 그대로: 생산량이 입력된 품목은 「📦 생산량 입력」에서 취소 안내, 측정 줄이 있으면 몇 줄 지워지는지 확인, 지운 줄은 del 목록,
     고친 기록(ccpchg)은 줄 수정·삭제 블록이 남김. 승인된 일지가 풀리면 빼기 뒤에 「승인이 풀렸다」는 안내 창을 한 번 더 띄운다(조용히 풀리지 않게).
   - 이 블록을 지우면 예전(작업 시작 화면에서만 빼기)으로 돌아감. */
(function () { if (!window.FIELD_APP) return;
  const VER = 'v002', BUILT = '2026-12-01 15:00';
  const st = document.createElement('style');
  st.textContent = '#fld button.fpk-del,#fld .fsf-pk button.fpk-del,#fld .fpv-pk button.fpk-del{min-height:54px!important;padding:0 16px!important;border-radius:12px!important;border:2px solid #C62828!important;background:#fff!important;color:#C62828!important;font-size:17px!important;font-weight:800!important;cursor:pointer;white-space:nowrap;box-shadow:none!important}';
  document.head.appendChild(st);
  const started = () => { try { const P = prodS(), D = fldD(); return new Set(Object.keys(P.pday || {}).filter(k => k.startsWith('ws:' + D + ':')).map(k => k.slice(('ws:' + D + ':').length))); } catch (e) { return new Set(); } };
  const btn = (code, label) => '<button type="button" class="fpk-del" data-fwsdel="' + esc(code) + '" title="오늘 작업에서 이 품목을 뺍니다">✕ ' + esc(label) + '</button>';
  const isMixPick = b => { try { return b.getAttribute('data-fpv') === 'item' && typeof FLD !== 'undefined' && FLD.type === 'mix'; } catch (e) { return false; } };
  const add = () => { try { const ws = started();
      const a = document.querySelector('#fld .fsf-pk button.on[data-ffocus]'); const c1 = a && a.dataset.ffocus;
      if (c1 && !document.querySelector('#fld .fsf-pk .fpk-del')) a.insertAdjacentHTML('afterend', btn(c1, '이 품목 빼기'));
      const b = document.querySelector('#fld .fpv-pk button.on[data-c]'); const c2 = b && b.dataset.c;
      if (c2 && (ws.has(c2) || !isMixPick(b)) && !document.querySelector('#fld .fpv-pk .fpk-del')) b.insertAdjacentHTML('afterend', btn(c2, '빼기'));
    } catch (e) {} };
  const _r = fieldRender; fieldRender = function () { const r = _r.apply(this, arguments); add(); return r; };
  const tag = () => { try { const sm = document.querySelector('#fld .rqbar small'); if (sm && !sm.querySelector('.fpkd-ver')) sm.insertAdjacentHTML('beforeend', '<span class="fpkd-ver"> · 품목 고른 뒤 빼기 ' + VER + ' · ' + BUILT + '</span>'); } catch (e) {} };
  const _r2 = fieldRender; fieldRender = function () { const r = _r2.apply(this, arguments); tag(); return r; };
  /* 승인된 일지가 빼기로 풀리면 한 번 더 알림 (원래 빼기 동작은 그대로) */
  const _del = window.fldWsDel;
  if (typeof _del === 'function') window.fldWsDel = function (code) {
    let ap = [];
    try { const D = fldD(); ap = Object.values(ccpS().logs || {}).filter(g => g && g.date === D && g.apAt && CCP_ORDER.includes(g.type) && ['rows', 'pass'].some(sec => (g[sec] || []).some(r => r.code === code))); } catch (e) { ap = []; }
    const r = _del.apply(this, arguments);
    try { const off = ap.filter(g => !g.apAt); if (off.length) { const nm = off.map(g => { try { return CCP_TYPES[g.type].short; } catch (e) { return g.type; } }).join('·');
        alert('⚠ 승인된 ' + nm + ' 일지에서 측정 기록을 지워 승인이 풀렸습니다.\n\n지운 기록은 「📝 고친 기록」에 남았습니다.\n일지를 다시 확인하고 승인받아 주세요.'); } } catch (e) {}
    return r; };
  window.__fpkDel = { VER, BUILT };
  try { if (typeof FLD !== 'undefined' && FLD.open) fieldRender(); } catch (e) {}
})();



/* ══ K-HACCP 수정 반영 요청 v001 · 2026-11-11 20:41 (2026-11-11 Aside, 사용자 「생산일지 입력 화면에서 수정 반영할 수 있게」) ══
   - 첫 화면 단계 목록 아래 「📤 고친 내용 K-HACCP 반영 요청」 카드(오늘 날짜에서만).
   - 누르면 공유 저장소에 요청 한 줄(plog, code 「khreq~날짜~시각」)을 남김 → 사무실 PC 조조(No.24 루틴: 12:00 · 15:00 · 17:00 · 18:00 · 20:00 · 22:00)가 보고
     키오스크 기록과 K-HACCP 일지를 대조해 고친 값을 반영하고, 「반영됨」 줄(code 「khreq~날짜~done~시각」)을 남김.
   - 카드에 요청 시각·반영 시각·반영 내용을 보여 줌(2분마다 공유 저장소에서 확인). 기록·측정값은 건드리지 않음.
   - 다른 기기는 이 줄을 생산 기록으로 쓰지 않고 넘김(note에 d·l 없음). 이 블록을 지우면 카드만 사라짐. */
(function () { if (!window.FIELD_APP) return;
  const VER = 'v001', BUILT = '2026-11-11 20:41', SLOTS = '12:00 · 15:00 · 17:00 · 18:00 · 20:00 · 22:00';
  const st = document.createElement('style');
  st.textContent = '#fld .fkr{display:flex;align-items:center;gap:14px;width:100%;margin:12px 0 4px;padding:14px 16px;min-height:72px;border-radius:16px;border:2px solid #1565C0;background:#E3F2FD;color:#0D2A4A;text-align:left;cursor:pointer;box-sizing:border-box}'
    + '#fld .fkr .i{font-size:30px}#fld .fkr b{display:block;font-size:19px}#fld .fkr small{display:block;margin-top:4px;font-size:16px;font-weight:600;color:#0D2A4A;line-height:1.4}'
    + '#fld .fkr.wait{border-color:#E65100;background:#FFF3E0}#fld .fkr.ok{border-color:#2E7D32;background:#E8F5E9}';
  document.head.appendChild(st);
  let R = { at: 0, reqs: [], dones: [] }, busy = false;
  const hm = iso => { try { return new Date(new Date(iso).getTime() + 9 * 3600e3).toISOString().slice(11, 16); } catch (e) { return ''; } };
  const parse = r => { try { const o = JSON.parse(r.note || '{}'); return JSON.parse(o.n || '{}'); } catch (e) { return {}; } };
  const load = async force => { if (busy || (!force && Date.now() - R.at < 120000)) return; busy = true;
    try { const D = fldD(); const since = new Date(new Date(D + 'T00:00:00+09:00').getTime()).toISOString(); const j = await shareApi({ action: 'pull', since });
      const rows = (j.rows || []).filter(r => r.kind === 'plog' && String(r.code || '').startsWith('khreq~' + D + '~'));
      R = { at: Date.now(), reqs: rows.filter(r => !/~done~/.test(r.code)).sort((a, b) => a.ts < b.ts ? -1 : 1), dones: rows.filter(r => /~done~/.test(r.code)).sort((a, b) => a.ts < b.ts ? -1 : 1) };
      paint(); } catch (e) { R.at = Date.now(); } finally { busy = false; } };
  const mine = () => { try { return JSON.parse(localStorage.getItem('wonryo_khreq') || '[]'); } catch (e) { return []; } };
  const state = () => { const D = fldD(); const loc = mine().filter(x => x.d === D); const lastReq = [...R.reqs.map(r => ({ ts: r.ts, by: parse(r).by })), ...loc].sort((a, b) => a.ts < b.ts ? -1 : 1).pop();
    const lastDone = R.dones[R.dones.length - 1]; const dn = lastDone ? parse(lastDone) : null;
    if (lastReq && (!lastDone || lastDone.ts < lastReq.ts)) return { cls: 'wait', sub: '⏳ ' + hm(lastReq.ts) + ' 요청함' + (lastReq.by ? '(' + lastReq.by + ')' : '') + ' — 조조가 다음 확인(' + SLOTS + ') 때 반영합니다' };
    if (lastDone) return { cls: 'ok', sub: '✓ ' + hm(lastDone.ts) + ' 반영됨 — ' + (dn && dn.msg ? dn.msg : '차이 없음') + ' · 또 고쳤으면 다시 누르세요' };
    return { cls: '', sub: '오븐·금속·생산 기록을 고쳤으면 눌러 주세요. 조조가 K-HACCP 일지도 같게 고칩니다' }; };
  const html = () => { const s = state(); return '<button type="button" class="fkr ' + s.cls + '" data-fkr="1"><span class="i">📤</span><span><b>고친 내용 K-HACCP 반영 요청</b><small>' + esc(s.sub) + '</small></span></button>'; };
  const paint = () => { try { const old = document.querySelector('#fld .fkr'); if (old) { old.outerHTML = html(); return; }
      if (fldD() !== today()) return; const at = document.querySelector('#fld .fsf'); if (at) at.insertAdjacentHTML('afterend', html()); } catch (e) {} };
  const _r = fieldRender; fieldRender = function () { const r = _r.apply(this, arguments); try { if (FLD.open && fldD() === today()) { paint(); load(false); } } catch (e) {} return r; };
  document.addEventListener('click', async e => { const b = e.target.closest && e.target.closest('#fld [data-fkr]'); if (!b) return; e.preventDefault(); e.stopPropagation();
    const D = fldD(); if (D !== today()) { toast('지난 날짜는 조조에게 말로 요청해 주세요'); return; }
    if (!confirm('오늘 고친 오븐·금속·생산 기록을 K-HACCP 일지에 반영해 달라고 조조에게 요청할까요?\n(조조가 ' + SLOTS + ' 중 다음 확인 때 반영합니다)')) return;
    const ts = new Date().toISOString(); let by = ''; try { by = fldWk() || S.settings.reporter || ''; } catch (x) { by = S.settings.reporter || ''; }
    const row = { ts, week: '', code: 'khreq~' + D + '~' + ts, name: 'K-HACCP 반영 요청', kind: 'plog', note: JSON.stringify({ x: 'khreq', n: JSON.stringify({ d: D, by }) }) };
    try { const sh = shareCfg(); await shareApi({ rows: [row], user: S.settings.reporter || '', device: sh.device });
      const l = mine().filter(x => x.d >= D).concat({ d: D, ts, by }).slice(-20); localStorage.setItem('wonryo_khreq', JSON.stringify(l));
      toast('📤 요청했어요 — 조조가 다음 확인 때 K-HACCP에 반영합니다', 3500); R.at = 0; paint(); load(true);
    } catch (x) { alert('요청을 보내지 못했습니다: ' + (x && x.message || x) + '\n인터넷 연결을 확인하고 다시 눌러 주세요.'); } }, true);
  const tag = () => { try { const sm = document.querySelector('#fld .rqbar small'); if (sm && !sm.querySelector('.fkr-ver')) sm.insertAdjacentHTML('beforeend', '<span class="fkr-ver"> · K-HACCP 반영 요청 ' + VER + ' · ' + BUILT + '</span>'); } catch (e) {} };
  const _r2 = fieldRender; fieldRender = function () { const r = _r2.apply(this, arguments); tag(); return r; };
  window.__khReq = { VER, BUILT, load, state };
  try { if (typeof FLD !== 'undefined' && FLD.open) fieldRender(); } catch (e) {}
})();


/* ══ 전 제품 소비기한 기준표 + 생산량 입력 품목 카드에 기준 표시 v001 (2026-11-11 23:15 Aside, 사용자 「전 제품 기본 소비기한 설정을 표기, 설정값이 얼마여서 소비기한이 어떻게 된다는 날짜가 같이 나와야 직원들이 눈으로 보면서 알 수 있게」) ══
   - 기준은 「소비기한 입력」 블록과 같은 계산(window.__fxeDef: 품목 설정 일수 → 없으면 기본 규칙 EXP_DAYS)을 그대로 씀. 기록·저장은 건드리지 않음.
   - ④ 생산량 입력의 품목 카드마다 「📅 270일 → 27.08.08」 한 줄, 소비기한 칸과 생산량 화면 위에 「📋 전 제품 소비기한 기준표」 버튼.
   - 기준표: 제품 · 기준 일수(개월) · 보는 날짜에 생산하면 소비기한. 기준이 없는 제품은 「직접 고름」, 반제품(생지·배합·소스)은 「입력 안 함」.
   - 이 블록을 지우면 카드 표시와 기준표만 사라짐. */
(function () { if (!window.FIELD_APP) return;
  const st = document.createElement('style');
  st.textContent = '#fld .fxs-c{display:block;margin-top:4px;font-size:15px;font-weight:800;color:#1B5E20;white-space:nowrap}#fld .fxs-c.no{color:#B35C00}'
    + '#fld .fxs-open{display:inline-flex;align-items:center;justify-content:center;min-height:54px;padding:6px 16px;margin:6px 0;border-radius:14px;border:2px solid #2B8A3E;background:#fff;color:#1B5E20;font-size:18px;font-weight:800;cursor:pointer}'
    + '.fxs-ov{position:fixed;inset:0;z-index:99999;background:rgba(0,0,0,.55);display:flex;align-items:flex-start;justify-content:center;padding:16px;overflow:auto}'
    + '.fxs-bx{background:#fff;color:#111;border-radius:18px;max-width:900px;width:100%;padding:18px 18px 22px;box-shadow:0 10px 40px rgba(0,0,0,.4);font-size:17px}'
    + '.fxs-bx h3{margin:0 0 4px;font-size:24px;font-weight:900;color:#1B5E20}.fxs-bx p{margin:0 0 10px;font-size:16px;color:#343a40;word-break:keep-all}'
    + '.fxs-bx table{width:100%;border-collapse:collapse}.fxs-bx th,.fxs-bx td{border-bottom:1px solid #dee2e6;padding:10px 8px;text-align:left;word-break:keep-all;vertical-align:middle}'
    + '.fxs-bx th{background:#F1FBF3;font-size:16px;color:#1B5E20}.fxs-bx td b{font-size:19px;white-space:nowrap}.fxs-bx td.no{color:#B35C00;font-weight:800}.fxs-bx td.semi{color:#495057}'
    + '.fxs-bx .fxs-x{float:right;min-height:54px;min-width:96px;border-radius:14px;border:2px solid #868e96;background:#fff;font-size:18px;font-weight:800;cursor:pointer}';
  document.head.appendChild(st);
  const sd = x => String(x || '').slice(2).replace(/-/g, '.');
  const D = () => { try { return fldD(); } catch (e) { return new Date().toISOString().slice(0, 10); } };
  const info = code => { try { return window.__fxeDef ? window.__fxeDef(code, D()) : null; } catch (e) { return null; } };
  const cardTxt = code => { const x = info(code); if (!x) return ''; if (x.semi && !x.n) return ''; return x.n ? '<span class="fxs-c">📅 ' + x.n + '일 → ' + sd(x.v) + '</span>' : '<span class="fxs-c no">📅 기준 없음 · 직접 고름</span>'; };
  function table() {
    let items = []; try { items = (prodS().items || []).filter(it => !it.hide && !/^\[비상품\]/.test(it.name || '')); } catch (e) {}
    const seen = new Set(), rows = [];
    items.forEach(it => { const x = info(it.code); if (!x) return; const hk = (x.head && x.head.code) || it.code; if (seen.has(hk)) return; seen.add(hk);
      const nm = (x.head && x.head.name) || it.name; rows.push({ nm, x }); });
    rows.sort((a, b) => ((a.x.semi && !a.x.n) - (b.x.semi && !b.x.n)) || ((b.x.n || 0) - (a.x.n || 0)) || a.nm.localeCompare(b.nm, 'ko'));
    const tr = rows.map(r => '<tr><td>' + esc(r.nm) + '</td>' + (r.x.semi && !r.x.n ? '<td class="semi" colspan="2">반제품 · 소비기한 입력 안 함</td>'
      : r.x.n ? '<td><b>' + r.x.n + '일</b> (' + esc(r.x.src || ('약 ' + Math.round(r.x.n / 30) + '개월')) + ')</td><td><b>' + sd(r.x.v) + '</b></td>' : '<td class="no" colspan="2">기준 없음 · 포장 날짜 직접 고름</td>') + '</tr>').join('');
    const ov = document.createElement('div'); ov.className = 'fxs-ov';
    ov.innerHTML = '<div class="fxs-bx"><button type="button" class="fxs-x">✕ 닫기</button><h3>📋 전 제품 소비기한 기준표</h3><p>근거: 품목제조보고(BR-PR-2026-01, 2026.05.27) 소비기한 개월 × 30일. 생산일 <b>' + sd(D()) + '</b>에 만들면 아래 날짜가 소비기한으로 자동 입력됩니다. 기준과 다르게 찍어야 하면 생산량 입력의 「📅 소비기한」 칸에서 바꾸세요.</p>'
      + '<table><thead><tr><th>제품</th><th>기준</th><th>이 날 생산 시 소비기한</th></tr></thead><tbody>' + tr + '</tbody></table></div>';
    ov.addEventListener('click', e => { if (e.target === ov || e.target.closest('.fxs-x')) { e.preventDefault(); e.stopPropagation(); ov.remove(); } });
    document.body.appendChild(ov);
  }
  window.fxsTable = table;
  function paint() {
    try {
      document.querySelectorAll('#fld [data-f="qtygo"]').forEach(b => { if (b.querySelector('.fxs-c')) return; const h = cardTxt(b.dataset.c); if (h) b.insertAdjacentHTML('beforeend', h); });
      const fxe = document.querySelector('#fld .fxe'); if (fxe && !fxe.querySelector('.fxs-open')) fxe.insertAdjacentHTML('beforeend', '<button type="button" class="fxs-open" data-fxs="1">📋 전 제품 소비기한 기준표</button>');
      const first = document.querySelector('#fld [data-f="qtygo"]'); if (first && !document.querySelector('#fld .fxs-open.lst')) { const box = first.parentElement; if (box) box.insertAdjacentHTML('beforebegin', '<button type="button" class="fxs-open lst" data-fxs="1">📋 전 제품 소비기한 기준표</button>'); }
    } catch (e) {}
  }
  window.addEventListener('click', e => { const b = e.target.closest && e.target.closest('#fld [data-fxs]'); if (!b) return; e.preventDefault(); e.stopImmediatePropagation(); table(); }, true);
  let q = 0; const soon = () => { if (q) return; q = requestAnimationFrame(() => { q = 0; paint(); }); };
  try { new MutationObserver(soon).observe(document.body, { childList: true, subtree: true }); } catch (e) {}
  soon();
})();


/* ══ 크림·마늘 배합 「오늘 기록」 지우기 (✕ 한 줄 · 여러 줄 골라 지우기) v001 · 2026-11-11 23:55 (2026-11-11 Aside) ══
   사용자 「11월 10일 크림배합 오늘 기록 눌러서 고치기 입력한 것 삭제할 수 있게 해줘, 다중 선택 삭제도 가능하게」.
   - 금속검출 지우기 블록(v002)과 같은 모양·같은 방식: 줄마다 오른쪽 빨간 ✕ → 큰 확인 창 → 「🗑 지우기」.
     「☑ 여러 줄 골라 지우기」 → 줄을 눌러 고르기(☐/☑) → 「🗑 n줄 지우기」 → 확인 창 → 한 번에 지움.
   - 날짜를 ‹ › 로 옮긴 날(예: 11/10)의 기록에도 그대로 됨. 급속냉동 「오늘 기록」(같은 목록 모양)에도 같이 붙음.
   - 지우는 방식은 원래 fldDelRow와 같음: g.del에 표시(다른 기기에서도 지워짐), 승인된 일지면 승인을 풀고 수정 기록(hist)에 남김. 화면은 그 페이지에 그대로 머묾.
   - 고르기 모드가 아닐 때 ✕ 밖을 누르면 예전처럼 「고치기」 화면. 금속검출 블록의 그림(CSS)을 같이 씀. 이 블록을 지우면 예전으로 돌아감. */
(function () {
  if (!window.FIELD_APP || window.__fmzDel) return;
  const VER = 'v001', BUILT = '2026-11-11 23:55', TAG = '배합·급냉 기록 지우기 ' + VER + ' · ' + BUILT, TYPES = ['mix', 'freeze'];
  if (!document.getElementById('fmz-css')) { const st = document.createElement('style'); st.id = 'fmz-css';
    st.textContent = '#fld .fld-rec.fmz-on{position:relative;padding-right:78px !important;min-height:62px}'
      + '#fld .fld-rec.fmz-pk{padding-left:70px !important;position:relative;min-height:62px}'
      + '#fld .fld-rec.fmz-picked{background:#FFF5F5 !important;outline:3px solid #C62828;outline-offset:-3px}'
      + '#fld .fld-rec.fmz-picked .fmx-ck{background:#C62828;border-color:#C62828}';
    document.head.appendChild(st); }
  let MODE = false; const PK = new Set();
  const on = () => FLD.open && TYPES.includes(FLD.type);
  const recs = () => [...document.querySelectorAll('#fld .fld-recs .fld-rec[data-f="editrow"]')];
  function paint() {
    if (!on()) { MODE = false; PK.clear(); return; }
    const list = recs(); const ids = new Set(list.map(b => b.dataset.id)); [...PK].forEach(id => { if (!ids.has(id)) PK.delete(id); });
    list.forEach(b => { b.querySelectorAll('.fmx, .fmx-ck').forEach(e => e.remove()); b.classList.remove('fmz-on', 'fmz-pk', 'fmz-picked');
      if (MODE) { b.classList.add('fmz-pk'); if (PK.has(b.dataset.id)) b.classList.add('fmz-picked');
        const c = document.createElement('span'); c.className = 'fmx-ck'; c.textContent = PK.has(b.dataset.id) ? '✓' : ''; b.insertBefore(c, b.firstChild); }
      else { b.classList.add('fmz-on'); const x = document.createElement('span'); x.className = 'fmx fmz-x'; x.setAttribute('role', 'button'); x.setAttribute('aria-label', '이 줄 지우기'); x.title = '이 줄 지우기'; x.textContent = '✕'; b.appendChild(x); } });
    const h2 = [...document.querySelectorAll('#fld .fld-h2')].find(e => /오늘 기록/.test(e.textContent));
    if (h2) { h2.textContent = MODE ? '오늘 기록 — 지울 줄을 눌러 고르세요' : '오늘 기록 — 눌러서 고치기 · ✕ 눌러서 지우기';
      let bar = h2.nextElementSibling && h2.nextElementSibling.classList.contains('fmx-bar') ? h2.nextElementSibling : null;
      if (!list.length) { if (bar) bar.remove(); }
      else { if (!bar) { bar = document.createElement('div'); bar.className = 'fmx-bar'; h2.insertAdjacentElement('afterend', bar); }
        bar.innerHTML = MODE ? '<button type="button" data-fmz="all">' + (PK.size === list.length ? '☐ 모두 풀기' : '☑ 모두 고르기') + '</button><button type="button" class="fmx-go" data-fmz="go"' + (PK.size ? '' : ' disabled') + '>🗑 ' + PK.size + '줄 지우기</button><button type="button" data-fmz="end">끝내기</button>'
          : '<button type="button" class="fmx-st" data-fmz="start">☑ 여러 줄 골라 지우기</button>'; } }
  }
  function delMany(ids) {
    const g = fldLog(FLD.type); if (!g) return 0; const gone = [];
    ids.forEach(id => { const i = (g.rows || []).findIndex(r => r.id === id); if (i < 0) return; gone.push(g.rows[i]); g.rows.splice(i, 1); });
    if (!gone.length) { try { toast('이미 지워진 줄입니다'); } catch (e) {} fieldRender(); return 0; }
    if (g.apAt) { g.hist = (g.hist || []).slice(-30); g.hist.push({ at: new Date().toISOString(), by: fldWk(), f: gone.map(r => fldShort(r.name) + ' ' + (r.start || r.t1 || '')).join(', ') + ' 줄 삭제', from: '', to: '', ap: g.apBy || '' }); g.apAt = ''; g.apBy = ''; }
    g.del = (g.del || []).concat(gone.map(r => r.id)).slice(-300);
    try { ccpAutoDev(g); } catch (e) {}
    ccpTouch(g); MODE = false; PK.clear(); fieldRender();
    try { toast('🗑 ' + (gone.length === 1 ? fldShort(gone[0].name) + ' ' + (gone[0].start || gone[0].t1 || '') + ' 줄을' : gone.length + '줄을') + ' 지웠습니다', 2500); } catch (e) {}
    return gone.length;
  }
  function ask(ids) {
    const list = recs().filter(b => ids.includes(b.dataset.id)); if (!list.length) return;
    const old = document.querySelector('.fmx-bg'); if (old) old.remove();
    const bg = document.createElement('div'); bg.className = 'fmx-bg';
    bg.innerHTML = '<div class="fmx-card" role="dialog" aria-label="기록 지우기"><h3></h3><div class="fmx-list"></div>'
      + '<div class="fmx-note">잘못 누르거나 두 번 저장된 줄만 지우세요. 지운 줄은 다른 기기와 K-HACCP 일지에서도 빠집니다.</div>'
      + '<div class="fmx-bt"><button type="button" class="fmx-no">취소</button><button type="button" class="fmx-yes"></button></div></div>';
    bg.querySelector('h3').textContent = list.length === 1 ? '[삭제] 이 줄을 지울까요?' : '[삭제] ' + list.length + '줄을 한 번에 지울까요?';
    bg.querySelector('.fmx-yes').textContent = list.length === 1 ? '🗑 지우기' : '🗑 ' + list.length + '줄 지우기';
    const box = bg.querySelector('.fmx-list');
    list.forEach(b => { const d = document.createElement('div'); d.className = 'fmx-row'; const nb = document.createElement('b'); nb.textContent = (b.querySelector('b') || {}).textContent || '';
      const sp = document.createElement('span'); const who = (b.querySelector('em') || {}).textContent || ''; sp.textContent = ((b.querySelector('span:not(.fmx):not(.fmx-ck)') || {}).textContent || '') + (who ? ' · ' + who : '');
      d.appendChild(nb); d.appendChild(sp); box.appendChild(d); });
    bg.addEventListener('click', e => { if (e.target === bg || e.target.closest('.fmx-no')) { bg.remove(); return; } if (e.target.closest('.fmx-yes')) { bg.remove(); delMany(list.map(b => b.dataset.id)); } });
    document.body.appendChild(bg);
  }
  window.addEventListener('click', ev => { if (!on() || !ev.target.closest) return;
    const bt = ev.target.closest('#fld [data-fmz]');
    if (bt) { ev.preventDefault(); ev.stopImmediatePropagation(); const a = bt.dataset.fmz;
      if (a === 'start') { MODE = true; PK.clear(); }
      else if (a === 'end') { MODE = false; PK.clear(); }
      else if (a === 'all') { const list = recs(); if (PK.size === list.length) PK.clear(); else list.forEach(b => PK.add(b.dataset.id)); }
      else if (a === 'go') { if (PK.size) ask([...PK]); return; }
      return paint(); }
    const x = ev.target.closest('#fld .fmz-x'); if (x && !MODE) { ev.preventDefault(); ev.stopImmediatePropagation(); const b = x.closest('.fld-rec'); if (b) ask([b.dataset.id]); return; }
    if (MODE) { const b = ev.target.closest('#fld .fld-recs .fld-rec[data-f="editrow"]'); if (!b) return; ev.preventDefault(); ev.stopImmediatePropagation();
      const id = b.dataset.id; if (PK.has(id)) PK.delete(id); else PK.add(id); paint(); } }, true);
  function ver() { const sm = document.querySelector('#fld .rqbar small'); if (sm && !sm.querySelector('.fmz-ver')) { const v = document.createElement('span'); v.className = 'fmz-ver'; v.textContent = ' · ' + TAG; sm.appendChild(v); } }
  const _r = fieldRender;
  fieldRender = function () { const out = _r.apply(this, arguments); try { paint(); } catch (e) {} try { ver(); } catch (e) {} return out; };
  window.__fmzDel = { delMany, ask, paint, VER, BUILT, mode: () => MODE };
  try { paint(); ver(); } catch (e) {}
})();


/* ══ 기록 줄 수정·삭제·삽입 + 변경 이력 v001 · 2026-11-23 (2026-11-23 Aside 사무실 PC, 사용자 「모든 공정에서 시작·종료 사이 자동으로 생긴 2시간 줄이 잘못 들어가면
      각 줄 옆 「삭제」「삽입」「수정」으로 고칠 수 있게. 예: 빅몽블랑 오븐 09:12 시작 → 11:12·13:12·14:12 → 14:15 종료에서 14:12 줄을 빼고 싶음」) ══
   - 모든 공정(오븐 가열·급속냉동·크림/마늘 배합·금속검출)의 「오늘 기록」을 같은 모양으로 바꾼다:
     줄마다 오른쪽에 큰 버튼 「✎ 수정」「🗑 삭제」(높이 56px), 줄 사이에 「＋ 이 사이에 삽입」(높이 54px).
     · 수정 = 원래 「고치기」 입력 화면 그대로(시각·온도 등). 저장 뒤 같은 공정 화면으로 돌아온다.
     · 삭제 = 큰 확인 창 「이 줄을 지울까요?」 한 번 → 지움. 시작·종료 줄(오븐 시작·종료, 금속 작업 전·작업 후)은 지울 수 없고 수정만 된다(🔒).
     · 삽입 = 입력 화면이 열리고 시각 칸이 먼저 선택된다(앞뒤 줄 가운데 시각을 미리 넣음, 값은 앞 줄 값). 오븐은 시작~종료 사이 시각만 저장된다.
       금속검출은 K-HACCP가 품목당 「제품 확인」 1줄이라 그 품목에 제품 확인 줄이 없을 때만 삽입 버튼이 보인다.
     · 「☑ 여러 줄 골라 지우기」도 그대로 있다(11/11 금속·배합·급냉 지우기 기능을 이 목록으로 옮김).
   - HACCP 기록 원칙(조용히 지우지 않음): 지우거나 고치면 일지(g.chg)와 서버(공유 기록 plog 'ccpchg~날짜~번호')에
     「삭제됨/수정됨/삽입됨 · 누가(작업자) · 어느 기기 · 언제 · 바꾸기 전 값(→ 바꾼 값)」을 남긴다. 화면과 K-HACCP 자동 작성 자료는
     지운 줄이 빠지고(g.del, 예전과 같은 방식) 고친 값으로 보인다. 고친 줄에는 「✎ 고침」, 넣은 줄에는 「＋ 삽입」 작은 표시.
   - 변경 이력 보기: 각 공정 기록 아래 「📝 고친 기록 n건」, 첫 화면 「⚙ 설정」 안 「📝 줄 고친 기록(관리자)」 → 최근 14일 목록(서버 기록 포함).
   - 기록 방식: ccpTouch 앞에서 직전 화면의 줄과 비교해 「값이 있던 칸이 바뀜 = 수정」, 「g.del에 새로 들어간 줄 = 삭제」를 찾는다.
     그래서 이 목록 버튼뿐 아니라 원래 고치기 화면·종료 취소·시간 수정 등 모든 길에서 고친 것이 남는다. 빈 칸을 처음 채우는 것은 기록하지 않는다.
     다른 기기에서 받아 온 변경(ccpApplyRow)은 이 기기 변경으로 적지 않는다. ccpMerge는 양쪽 g.chg를 합친다.
   - K-HACCP 자동 작성(khaccp_ccp_write.js kcKiosk)은 g.rows·g.del만 읽으므로 g.chg·r.fx가 늘어도 영향 없음. 이 블록을 지우면 예전 목록으로 돌아간다. */
(function () {
  if (!window.FIELD_APP || window.__fxRow) return;
  const VER = 'v001', BUILT = '2026-11-23 15:45', TAG = '줄 수정·삭제·삽입 ' + VER + ' · ' + BUILT;
  const st = document.createElement('style'); st.id = 'fxr-css';
  st.textContent = '#fld .fxr-h2{font-size:19px;font-weight:800;color:#fff;margin:20px 0 8px}#fld .fxr-h{display:flex;align-items:center;justify-content:space-between;gap:8px;flex-wrap:wrap}'
    + '#fld .fxr-h .fxr-ms{min-height:54px;padding:6px 14px;border-radius:12px;border:2px solid #C62828;background:#fff;color:#C62828;font-size:16px;font-weight:800;cursor:pointer}'
    + '#fld .fxr-list{display:flex;flex-direction:column;gap:0;margin:4px 0 12px}'
    + '#fld .fxr-row{display:flex;align-items:center;gap:8px;background:#fff;border:2px solid #DEE2E6;border-radius:14px;padding:8px 8px 8px 12px;color:#1F2328;box-shadow:0 2px 0 rgba(0,0,0,.12)}'
    + '#fld .fxr-row.bad{background:#FFF5F5;border-color:#FFA8A8}#fld .fxr-row.pk{outline:3px solid #C62828;outline-offset:-3px;background:#FFF5F5}'
    + '#fld .fxr-tx{flex:1 1 auto;min-width:0;display:flex;flex-direction:column;gap:2px;word-break:keep-all}'
    + '#fld .fxr-t1{display:flex;align-items:baseline;gap:8px;flex-wrap:wrap}#fld .fxr-lb{font-size:16px;font-weight:800;color:#495057;white-space:nowrap}'
    + '#fld .fxr-tm{font-size:26px;font-weight:900;letter-spacing:.5px;white-space:nowrap}#fld .fxr-nm{font-size:15px;font-weight:700;color:#495057}'
    + '#fld .fxr-v{font-size:16px;font-weight:700;color:#1F2328;line-height:1.35}#fld .fxr-bad{font-size:14px;font-weight:800;color:#C92A2A}'
    + '#fld .fxr-tag{display:inline-block;font-size:13px;font-weight:800;border-radius:8px;padding:1px 7px;margin-left:4px;white-space:nowrap}'
    + '#fld .fxr-tag.ed{background:#FFF3BF;color:#7A4A00}#fld .fxr-tag.in{background:#E7F5FF;color:#1864AB}#fld .fxr-tag.sg{background:#F1F3F5;color:#495057}'
    + '#fld .fxr-bt{display:flex;gap:6px;flex:0 0 auto}'
    + '#fld .fxr-bt button{min-height:56px;min-width:76px;padding:4px 10px;border-radius:12px;font-size:17px;font-weight:900;cursor:pointer;line-height:1.1;background:#fff}'
    + '#fld .fxr-bt .e{border:2px solid #495057;color:#1F2328}#fld .fxr-bt .d{border:2px solid #C62828;color:#C62828}'
    + '#fld .fxr-bt .lk{border:2px dashed #ADB5BD;color:#868E96;font-size:14px;font-weight:800}'
    + '#fld .fxr-bt .ck{min-width:64px;border:3px solid #868E96;font-size:26px;color:#fff}#fld .fxr-row.pk .fxr-bt .ck{background:#C62828;border-color:#C62828}'
    + '#fld .fxr-ins{display:block;margin:6px auto;min-height:54px;width:72%;border-radius:12px;border:2px dashed #74C0FC;background:rgba(231,245,255,.92);color:#1864AB;font-size:17px;font-weight:800;cursor:pointer}'
    + '#fld .fxr-gap{height:8px}'
    + '#fld .fxr-bar{position:sticky;bottom:0;display:flex;gap:8px;padding:8px 0;background:transparent}#fld .fxr-bar button{flex:1;min-height:58px;border-radius:12px;font-size:18px;font-weight:900;cursor:pointer}'
    + '#fld .fxr-bar .go{background:#C62828;color:#fff;border:0}#fld .fxr-bar .go[disabled]{background:#E9ECEF;color:#868E96}#fld .fxr-bar .no{background:#fff;border:2px solid #ADB5BD;color:#1F2328}'
    + '#fld .fxr-hist{display:block;width:100%;min-height:54px;margin:2px 0 12px;border-radius:12px;border:2px solid #CED4DA;background:#F8F9FA;color:#1F2328;font-size:16px;font-weight:800;cursor:pointer}'
    + '#fld .fxr-insnote{margin:0 0 10px;padding:10px 14px;border-radius:12px;background:#E7F5FF;border:2px solid #74C0FC;color:#1864AB;font-size:17px;font-weight:800;line-height:1.4;word-break:keep-all}'
    + '@media (max-width:420px){#fld .fxr-bt button{min-width:64px;font-size:15px}#fld .fxr-tm{font-size:22px}}'
    + '.fxr-bg{position:fixed;inset:0;background:rgba(0,0,0,.55);z-index:2147483000;display:flex;align-items:center;justify-content:center;padding:16px}'
    + '.fxr-card{background:#fff;border-radius:16px;max-width:560px;width:100%;max-height:92vh;overflow:auto;padding:20px;color:#1F2328;font-size:18px;word-break:keep-all;box-shadow:0 10px 40px rgba(0,0,0,.35)}'
    + '.fxr-card h3{font-size:24px;margin:0 0 10px;font-weight:900;color:#C62828}.fxr-card h3.n{color:#1F2328}'
    + '.fxr-one{background:#F6F7F9;border:1px solid #D0D7DE;border-radius:10px;padding:10px 14px;margin:6px 0;font-size:17px;line-height:1.45}.fxr-one b{display:block;font-size:19px}'
    + '.fxr-note{font-size:16px;color:#495057;margin:12px 0 16px;line-height:1.5}'
    + '.fxr-bts{display:flex;gap:10px}.fxr-bts button{flex:1;min-height:60px;border-radius:12px;font-size:20px;font-weight:900;cursor:pointer}'
    + '.fxr-yes{background:#C62828;color:#fff;border:0}.fxr-no{background:#fff;color:#1F2328;border:2px solid #ADB5BD}'
    + '.fxr-tbl{width:100%;border-collapse:collapse;font-size:15px}.fxr-tbl th{background:#495057;color:#fff;padding:6px;font-weight:800;text-align:left;white-space:nowrap}'
    + '.fxr-tbl td{border-top:1px solid #DEE2E6;padding:7px 6px;vertical-align:top;line-height:1.4}.fxr-tbl .a{font-weight:900;white-space:nowrap}.fxr-tbl .a.del{color:#C62828}.fxr-tbl .a.ed{color:#E67700}.fxr-tbl .a.in{color:#1864AB}'
    + '.fxr-tbl .o{color:#868E96;text-decoration:line-through}.fxr-tbl small{color:#868E96}';
  document.head.appendChild(st);

  const mm = t => { const m = /^(\d{1,2}):(\d{2})$/.exec(String(t || '')); return m ? (+m[1]) * 60 + (+m[2]) : null; };
  const hm = n => String(Math.floor(n / 60) % 24).padStart(2, '0') + ':' + String(((n % 60) + 60) % 60).padStart(2, '0');
  const sh = n => { try { return fldShort(n || ''); } catch (e) { return String(n || ''); } };
  const nowIso = () => new Date().toISOString();
  const TYPES = ['oven', 'freeze', 'mix', 'metal'];
  const FLB = { time: '시각', temp: '온도', min: '가열시간', core: '품온', t1: '넣은 시각', v1: '넣을 때 품온', t2: '꺼낸 시각', v2: '꺼낼 때 품온', start: '배합 시작', kg: '배합량', room: '작업장 온도', end: '소진 시각', fe: 'Fe', sus: 'STS', p: '제품', fep: '제품+Fe', susp: '제품+STS', tag: '구분', jd: '판정', name: '품목', code: '품목코드', kind: '구분' };
  const fLab = (type, f) => type === 'oven' && f === 'temp' ? '가열온도' : type === 'mix' && f === 'temp' ? '품온' : (FLB[f] || f);
  const SKIP = new Set(['id', 'mt', 'at', 'us', 'sg', 'fx', 'm', 'pe', 'nv', 'ord']);
  const DATA = ['time', 'temp', 'min', 'core', 't1', 'v1', 't2', 'v2', 'start', 'kg', 'room', 'end', 'fe', 'sus', 'p', 'fep', 'susp', 'jd', 'tag', 'kind'];
  const keyOf = g => { try { return ccpKey(g); } catch (e) { return g.date + '|' + g.type; } };
  const tOf = g => g && g.type;
  const prot = (type, r) => !!r && ((type === 'oven' && (r.tag === '시작' || r.tag === '종료')) || (type === 'metal' && (r.kind === 'pre' || r.kind === 'post')));
  const kindLb = (type, r) => type === 'oven' ? (r.tag === '시작' ? '🟢 시작' : r.tag === '종료' ? '🏁 종료' : '⏱ 2시간') : type === 'metal' ? (r.kind === 'pre' ? '🟢 작업 전' : r.kind === 'post' ? '🏁 작업 후' : '⏱ 제품 확인') : type === 'freeze' ? '❄ 급냉' : '🥣 배합';
  const tmOf = (type, r) => type === 'freeze' ? (r.t1 || '') : type === 'mix' ? (r.start || '') : (r.time || '');
  const valTx = (type, r) => type === 'oven' ? (r.temp || '—') + '℃ · ' + (r.min || '—') + '분 · 품온 ' + (r.core || '—') + '℃'
    : type === 'freeze' ? '넣음 ' + (r.v1 || '—') + '℃ → 꺼냄 ' + (r.t2 || '--:--') + ' ' + (r.v2 || '—') + '℃'
    : type === 'mix' ? (r.kg || '—') + 'kg · 품온 ' + (r.temp || '—') + '℃ · 작업장 ' + (r.room || '—') + '℃ → 소진 ' + (r.end || '--:--')
    : 'Fe ' + (r.fe || '—') + ' · STS ' + (r.sus || '—') + (r.kind === 'item' ? ' · 제품 ' + (r.p || '—') + ' · 제품+Fe ' + (r.fep || '—') + ' · 제품+STS ' + (r.susp || '—') : '');
  const labOf = (type, r) => kindLb(type, r).replace(/^\S+\s/, '') + ' ' + (tmOf(type, r) || '--:--');
  const devName = () => { let a = ''; try { a = (S.settings && S.settings.reporter) || ''; } catch (e) {} let d = ''; try { d = shareCfg().device || ''; } catch (e) {} return (a ? a + ' ' : '') + (d ? '(' + d + ')' : '') || '생산실 앱'; };
  const who = () => { let w = ''; try { w = fldWk(); } catch (e) {} return w || '(작업자 미선택)'; };
  const pick = r => { const o = {}; DATA.concat(['name', 'code']).forEach(f => { if (r && r[f] !== undefined && r[f] !== '') o[f] = r[f]; }); return o; };

  /* ── 변경 이력 기록 ── */
  const C = {}; let inApply = false;
  const snap = g => { if (!g || !TYPES.includes(g.type)) return; const rows = {}; (g.rows || []).forEach(r => { if (r && r.id) rows[r.id] = JSON.stringify(r); }); C[keyOf(g)] = { rows, del: new Set(g.del || []) }; };
  const snapDay = () => { try { const D = fldD(); TYPES.forEach(t => { const g = ccpGet(D + '|' + t); if (g) snap(g); }); } catch (e) {} };
  const sendSrv = (g, e) => { try { if (typeof shareOn === 'function' && shareOn()) nbQueue({ ts: e.at, week: '', code: 'ccpchg~' + g.date + '~' + e.u, name: 'CCP 줄 ' + e.act, kind: 'plog', note: JSON.stringify({ x: 'ccpchg', e }) }); } catch (er) {} };
  const addChg = (g, e) => { e.u = e.u || (Date.now().toString(36) + Math.random().toString(36).slice(2, 6)); e.at = e.at || nowIso(); e.d = g.date; e.type = g.type; e.by = e.by || who(); e.dev = e.dev || devName();
    g.chg = (g.chg || []).concat(e).slice(-300); sendSrv(g, e); return e; };
  const diff = g => { if (!g || !TYPES.includes(g.type) || inApply) return; const c = C[keyOf(g)]; if (!c) return;
    const cur = {}; (g.rows || []).forEach(r => { if (r && r.id) cur[r.id] = r; }); const del = new Set(g.del || []);
    Object.keys(c.rows).forEach(id => { if (cur[id] || !del.has(id) || c.del.has(id)) return; let b = {}; try { b = JSON.parse(c.rows[id]); } catch (e) {}
      addChg(g, { act: '삭제', id, nm: sh(b.name), lab: labOf(g.type, b), before: pick(b), prot: prot(g.type, b) ? 1 : 0 }); });
    Object.values(cur).forEach(r => { const o = c.rows[r.id]; if (!o) return; let b = {}; try { b = JSON.parse(o); } catch (e) { return; } const ch = {};
      Object.keys(b).forEach(f => { if (SKIP.has(f)) return; const bv = b[f]; if (bv === '' || bv == null || typeof bv === 'object') return; const nv = r[f] == null ? '' : r[f]; if (String(nv) !== String(bv)) ch[f] = [String(bv), String(nv)]; });
      if (!Object.keys(ch).length) return; const L = g.chg || []; const last = L[L.length - 1];
      if (last && last.act === '수정' && last.id === r.id && last.by === who() && Date.now() - Date.parse(last.at) < 8000) { Object.keys(ch).forEach(f => { last.f[f] = last.f[f] ? [last.f[f][0], ch[f][1]] : ch[f]; }); last.lab = labOf(g.type, r); sendSrv(g, last); r.fx = Object.assign({}, r.fx || {}, { n: (r.fx && r.fx.n) || 1, at: nowIso() }); }
      else { addChg(g, { act: '수정', id: r.id, nm: sh(r.name), lab: labOf(g.type, r), f: ch, before: pick(b) }); r.fx = Object.assign({}, r.fx || {}, { n: ((r.fx && r.fx.n) || 0) + 1, at: nowIso() }); } });
  };
  const _touch = ccpTouch;
  ccpTouch = function (g) { try { diff(g); } catch (e) {} const r = _touch.apply(this, arguments); try { snap(g); } catch (e) {} return r; };
  const _apply = ccpApplyRow;
  ccpApplyRow = function (row) { inApply = true; let r; try { r = _apply.apply(this, arguments); } finally { inApply = false; } try { if (r && row && row.code) { const g = ccpGet(row.code); if (g && C[keyOf(g)]) snap(g); } } catch (e) {} return r; };
  const _merge = ccpMerge;
  ccpMerge = function (a, b) { const out = _merge.apply(this, arguments); try { const m = new Map(); [...((a && a.chg) || []), ...((b && b.chg) || [])].forEach(e => { if (e && e.u) m.set(e.u, Object.assign({}, m.get(e.u) || {}, e)); });
      if (m.size) out.chg = [...m.values()].sort((x, y) => String(x.at).localeCompare(String(y.at))).slice(-300); } catch (e) {} return out; };

  /* ── 목록 ── */
  let MS = false; const PK = new Set();
  const sortRows = (type, rows) => { const ko = r => type === 'oven' ? (r.tag === '시작' ? 0 : r.tag === '종료' ? 2 : 1) : type === 'metal' ? (r.kind === 'pre' ? 0 : r.kind === 'post' ? 2 : 1) : 1;
    return rows.slice().sort((a, b) => String(a.code || a.name || '').localeCompare(String(b.code || b.name || '')) || ko(a) - ko(b) || (mm(tmOf(type, a)) ?? 9999) - (mm(tmOf(type, b)) ?? 9999)); };
  const visRows = (g, key) => { const type = g.type; return sortRows(type, (g.rows || []).filter(r => !key || (type === 'mix' ? r.name === key : r.code === key || (type === 'metal' && !r.code)))
    .filter(r => { try { return fldAny(r, ['time', 'temp', 't1', 't2', 'start', 'kg', 'end', 'fe']); } catch (e) { return true; } })); };
  const insSlot = (type, a, b, rows) => { /* a 뒤, b 앞에 삽입 버튼을 둘지 */
    if (type === 'oven') { if (!a || a.tag === '종료') return false; const hasS = rows.some(r => r.code === a.code && r.tag === '시작' && r.time), hasE = rows.some(r => r.code === a.code && r.tag === '종료' && r.time);
      if (!hasS) return false; if (b && b.code === a.code) return true; return !hasE; }
    if (type === 'metal') { if (!a || a.kind !== 'pre' || !a.code) return false; const has = rows.some(r => r.kind === 'item' && r.code === a.code && r.time); return !has && (!b || b.code === a.code); }
    if (!a) return false; if (b && (b.code || b.name) !== (a.code || a.name)) return true; return true; };
  const rowHtml = (g, r, D) => { const type = g.type; let bad = []; try { bad = ccpRowState(type, 'rows', r, D).bad || []; } catch (e) {} const P = prot(type, r);
    const tags = (r.fx && r.fx.n ? '<span class="fxr-tag ed">✎ 고침' + (r.fx.n > 1 ? ' ' + r.fx.n : '') + '</span>' : '') + (r.fx && r.fx.ins ? '<span class="fxr-tag in">＋ 삽입</span>' : '') + (r.sg ? '<span class="fxr-tag sg">' + esc(r.sg) + '</span>' : '');
    const bt = MS ? (P ? '<button type="button" class="lk" data-fx="lock" data-id="' + esc(r.id) + '">🔒</button>' : '<button type="button" class="ck" data-fx="pk" data-id="' + esc(r.id) + '">' + (PK.has(r.id) ? '✓' : '') + '</button>')
      : '<button type="button" class="e" data-fx="ed" data-id="' + esc(r.id) + '">✎ 수정</button>' + (P ? '<button type="button" class="lk" data-fx="lock" data-id="' + esc(r.id) + '">🔒 삭제<br>불가</button>' : '<button type="button" class="d" data-fx="del" data-id="' + esc(r.id) + '">🗑 삭제</button>');
    return '<div class="fxr-row' + (bad.length ? ' bad' : '') + (MS && PK.has(r.id) ? ' pk' : '') + '" data-id="' + esc(r.id) + '"><div class="fxr-tx"><div class="fxr-t1"><span class="fxr-lb">' + esc(kindLb(type, r)) + '</span><span class="fxr-tm">' + esc(tmOf(type, r) || '--:--') + '</span>'
      + '<span class="fxr-nm">' + esc(sh(r.name)) + '</span></div><div class="fxr-v">' + esc(valTx(type, r)) + tags + '</div>' + (bad.length ? '<div class="fxr-bad">⚠ 기준 벗어남 — ' + esc(bad.join(', ')) + '</div>' : '') + '</div><div class="fxr-bt">' + bt + '</div></div>'; };
  const _rec = fldRecHtml;
  fldRecHtml = function (g, key) {
    if (!g || !TYPES.includes(g.type)) return _rec.apply(this, arguments);
    try { const D = fldD(), type = g.type, rows = visRows(g, key); const all = g.rows || [];
      const hist = (g.chg || []).length ? '<button type="button" class="fxr-hist" data-fx="hist" data-t="' + esc(type) + '">📝 이 공정 고친 기록 ' + (g.chg || []).length + '건 보기</button>' : '';
      if (!rows.length) return hist;
      let h = '';
      rows.forEach((r, i) => { h += rowHtml(g, r, D); const b = rows[i + 1]; if (!MS && insSlot(type, r, b, all)) h += '<button type="button" class="fxr-ins" data-fx="ins" data-a="' + esc(r.id) + '" data-b="' + esc(b && (b.code || b.name) === (r.code || r.name) ? b.id : '') + '">' + (b && (b.code || b.name) === (r.code || r.name) ? '＋ 이 사이에 삽입' : '＋ 아래에 줄 삽입') + '</button>'; else h += '<div class="fxr-gap"></div>'; });
      const canMs = rows.some(r => !prot(type, r));
      const head = '<div class="fxr-h"><h2 class="fxr-h2">' + (MS ? '지울 줄을 눌러 고르세요' : '오늘 기록 — 수정·삭제·삽입') + '</h2>' + (!MS && canMs && rows.length > 1 ? '<button type="button" class="fxr-ms" data-fx="ms">☑ 여러 줄 골라 지우기</button>' : '') + '</div>';
      const bar = MS ? '<div class="fxr-bar"><button type="button" class="no" data-fx="msno">취소</button><button type="button" class="go" data-fx="msgo"' + (PK.size ? '' : ' disabled') + '>🗑 ' + PK.size + '줄 지우기</button></div>' : '';
      return head + '<div class="fxr-list" data-t="' + esc(type) + '">' + h + '</div>' + bar + hist;
    } catch (e) { return _rec.apply(this, arguments); } };

  /* ── 삭제 ── */
  const logNow = () => fldLog(FLD.type);
  const delRows = ids => { const g = logNow(); if (!g) return 0; const gone = [];
    ids.forEach(id => { const i = (g.rows || []).findIndex(r => r.id === id); if (i < 0) return; if (prot(g.type, g.rows[i])) return; gone.push(g.rows[i]); g.rows.splice(i, 1); });
    if (!gone.length) { toast('이미 지워졌거나 지울 수 없는 줄입니다'); fieldRender(); return 0; }
    if (g.apAt) { g.hist = (g.hist || []).slice(-99); g.hist.push({ at: nowIso(), by: who(), f: gone.map(r => sh(r.name) + ' ' + labOf(g.type, r)).join(', ') + ' 줄 삭제', from: '', to: '', ap: g.apBy || '' }); g.apAt = ''; g.apBy = ''; }
    g.del = (g.del || []).concat(gone.map(r => r.id)).slice(-300); try { ccpAutoDev(g); } catch (e) {}
    ccpTouch(g); try { save(); } catch (e) {} MS = false; PK.clear(); fieldRender();
    toast('🗑 ' + (gone.length === 1 ? sh(gone[0].name) + ' ' + labOf(g.type, gone[0]) + ' 줄을' : gone.length + '줄을') + ' 지웠습니다 (지운 기록은 남습니다)'); return gone.length; };
  const askDel = ids => { const g = logNow(); if (!g) return; const rs = ids.map(id => (g.rows || []).find(r => r.id === id)).filter(Boolean).filter(r => !prot(g.type, r)); if (!rs.length) return;
    const old = document.querySelector('.fxr-bg'); if (old) old.remove(); const bg = document.createElement('div'); bg.className = 'fxr-bg';
    bg.innerHTML = '<div class="fxr-card" role="dialog"><h3>' + (rs.length === 1 ? '이 줄을 지울까요?' : rs.length + '줄을 지울까요?') + '</h3>'
      + rs.map(r => '<div class="fxr-one"><b>' + esc(sh(r.name)) + ' · ' + esc(labOf(g.type, r)) + '</b>' + esc(valTx(g.type, r)) + (r.sg ? ' · ' + esc(r.sg) : '') + '</div>').join('')
      + '<div class="fxr-note">지운 줄은 화면과 K-HACCP 일지에서 빠집니다. 누가·언제·원래 값은 변경 기록으로 남습니다.</div>'
      + '<div class="fxr-bts"><button type="button" class="fxr-no">취소</button><button type="button" class="fxr-yes">🗑 지우기</button></div></div>';
    bg.addEventListener('click', e => { e.stopPropagation(); if (e.target === bg || e.target.closest('.fxr-no')) { bg.remove(); return; } if (e.target.closest('.fxr-yes')) { bg.remove(); delRows(rs.map(r => r.id)); } });
    document.body.appendChild(bg); };
  /* 고치기 화면의 원래 「지우기」 버튼도 같은 확인 창·같은 기록으로 (시작·종료는 막음) */
  const _delRow = fldDelRow;
  fldDelRow = function (id) { try { const g = logNow(); const r = g && (g.rows || []).find(x => x.id === id); if (!r) return _delRow.apply(this, arguments);
      if (prot(g.type, r)) { toast('🔒 시작·종료(작업 전·후) 줄은 지울 수 없습니다 — 값·시각은 「수정」으로 고치세요'); return; }
      FLD.step = g.type === 'metal' ? 'type' : 'mode'; fieldRender(); askDel([id]); } catch (e) { return _delRow.apply(this, arguments); } };

  /* ── 삽입 ── */
  let INS = null;
  const startIns = (aId, bId) => { const g = logNow(); if (!g) return; const type = g.type; const a = (g.rows || []).find(r => r.id === aId), b = bId ? (g.rows || []).find(r => r.id === bId) : null; if (!a) return;
    const ta = mm(tmOf(type, a)), tb = b ? mm(tmOf(type, b)) : null; const D = fldD(); let nowM = null; try { if (D === today()) nowM = mm(fldHM()); } catch (e) {}
    const ta2 = type === 'freeze' ? mm(a.t2) : type === 'mix' ? mm(a.end) : null;
    let sug = ta2 != null && tb == null ? ta2 + 10 : ta != null && tb != null ? Math.floor((ta + tb) / 2) : ta != null ? ta + (type === 'oven' || type === 'metal' ? 120 : 30) : (nowM != null ? nowM : 600); if (nowM != null && sug > nowM) sug = nowM; if (ta != null && sug <= ta) sug = ta + 1;
    FLD.code = type === 'mix' ? a.name : (a.code || a.kind); FLD.name = a.name;
    const mode = type === 'oven' ? '중간' : type === 'metal' ? 'item' : 'in';
    if (type === 'metal') { FLD.code = a.code; }
    FLD.mode = mode === 'in' && type === 'mix' ? 'start' : mode; FLD.rowId = '';
    fldStartForm(null, 'rows');
    if (type === 'freeze') { FLD.fields = FLD.fields.concat(fldFieldsFor('freeze', 'out')); }
    if (type === 'mix') { FLD.fields = FLD.fields.concat(fldFieldsFor('mix', 'end')); }
    FLD.fields.forEach(x => { if (!(x.f in FLD.vals)) FLD.vals[x.f] = ''; if (x.k === 'time') return; const v = a[x.f]; if ((FLD.vals[x.f] === '' || FLD.vals[x.f] == null) && v !== '' && v != null) FLD.vals[x.f] = x.neg ? String(v).replace(/^-/, '') : String(v); });
    const tf = FLD.fields.find(x => x.k === 'time'); if (tf) { FLD.vals[tf.f] = hm(sug); if (FLD.fresh) delete FLD.fresh[tf.f]; FLD.fi = FLD.fields.indexOf(tf); }
    if (type === 'freeze') { const t2 = FLD.fields.find(x => x.f === 't2'); if (t2) FLD.vals.t2 = ''; }
    if (type === 'mix') { if ('end' in FLD.vals) FLD.vals.end = ''; }
    INS = { type, code: FLD.code, lo: ta, hi: tb, loT: tmOf(type, a), hiT: b ? tmOf(type, b) : '', at: Date.now() };
    FLD.edit = false; fieldRender(); };
  const _save = fldSave;
  fldSave = function () {
    if (INS && FLD.step === 'form' && !FLD.rowId) { const tf = FLD.fields.find(x => x.k === 'time'); const t = tf ? mm(FLD.vals[tf.f]) : null;
      if (INS.type === 'oven' && t != null && ((INS.lo != null && t <= INS.lo) || (INS.hi != null && t >= INS.hi))) { toast('넣을 시각은 ' + INS.loT + (INS.hiT ? '~' + INS.hiT : ' 뒤') + ' 사이여야 합니다'); FLD.fi = FLD.fields.indexOf(tf); fieldRender(); return; } }
    const ins = INS && FLD.step === 'form' && !FLD.rowId ? INS : null; const g0 = fldLog(FLD.type); const before = new Set(((g0 && g0.rows) || []).map(r => r.id));
    const res = _save.apply(this, arguments);
    try { if (ins) { const g = fldLog(ins.type); const nr = g && (g.rows || []).find(r => !before.has(r.id)); if (nr) { INS = null; nr.fx = Object.assign({}, nr.fx || {}, { ins: 1, at: nowIso() }); addChg(g, { act: '삽입', id: nr.id, nm: sh(nr.name), lab: labOf(g.type, nr), row: pick(nr) }); ccpTouch(g); try { save(); } catch (e) {}
          if (FLD.step === 'type' && g.type !== 'metal') { FLD.step = 'mode'; fieldRender(); } } } } catch (e) {}
    return res; };

  /* ── 버튼 ── */
  let BACK = null;
  window.addEventListener('click', ev => { const b = ev.target.closest && ev.target.closest('#fld [data-fx]'); if (!b) return; ev.preventDefault(); ev.stopImmediatePropagation();
    try { if (window.fldBeep) window.fldBeep(); } catch (e) {}
    const a = b.dataset.fx, id = b.dataset.id;
    if (a === 'ed') { BACK = { step: FLD.step, type: FLD.type, code: FLD.code, name: FLD.name }; const tmp = document.createElement('button'); tmp.dataset.f = 'editrow'; tmp.dataset.id = id; tmp.style.display = 'none'; (document.querySelector('#fld .fld-body') || document.getElementById('fld')).appendChild(tmp); tmp.click(); tmp.remove(); return; }
    if (a === 'del') return askDel([id]);
    if (a === 'lock') { toast('🔒 시작·종료(작업 전·후) 줄은 지울 수 없습니다 — 「✎ 수정」으로 고치세요'); return; }
    if (a === 'ins') { BACK = { step: FLD.step, type: FLD.type, code: FLD.code, name: FLD.name }; return startIns(b.dataset.a, b.dataset.b); }
    if (a === 'ms') { MS = true; PK.clear(); return fieldRender(); }
    if (a === 'msno') { MS = false; PK.clear(); return fieldRender(); }
    if (a === 'pk') { if (PK.has(id)) PK.delete(id); else PK.add(id); return fieldRender(); }
    if (a === 'msgo') { if (PK.size) askDel([...PK]); return; }
    if (a === 'hist') return showHist(b.dataset.t || '');
    if (a === 'histall') return showHist('');
  }, true);

  /* ── 변경 기록 보기 (관리자) ── */
  const TN = { oven: '오븐 가열', freeze: '급속냉동', mix: '배합', metal: '금속검출' };
  const showHist = async (onlyType) => {
    const old = document.querySelector('.fxr-bg'); if (old) old.remove(); const bg = document.createElement('div'); bg.className = 'fxr-bg';
    const D = fldD(); const from = new Date(Date.parse(D) - 14 * 864e5).toISOString().slice(0, 10); const M = new Map();
    try { Object.values(ccpS().logs || {}).forEach(g => { if (!g || !TYPES.includes(g.type) || g.date < from) return; if (onlyType && (g.type !== onlyType || g.date !== D)) return; (g.chg || []).forEach(e => { if (e && e.u) M.set(e.u, e); }); }); } catch (e) {}
    const draw = (srvNote) => { const L = [...M.values()].sort((x, y) => String(y.at).localeCompare(String(x.at)));
      const fmtAt = s => { const d = new Date(s); return isNaN(d) ? '' : (d.getMonth() + 1) + '/' + d.getDate() + ' ' + String(d.getHours()).padStart(2, '0') + ':' + String(d.getMinutes()).padStart(2, '0'); };
      const what = e => e.act === '수정' ? Object.entries(e.f || {}).map(([f, v]) => esc(fLab(e.type, f)) + ' <span class="o">' + esc(v[0] || '빈칸') + '</span> → <b>' + esc(v[1] || '빈칸') + '</b>').join('<br>')
        : e.act === '삭제' ? '지운 줄 값: ' + esc(Object.entries(e.before || {}).filter(([f]) => f !== 'name' && f !== 'code').map(([f, v]) => fLab(e.type, f) + ' ' + v).join(' · '))
        : '넣은 줄 값: ' + esc(Object.entries(e.row || {}).filter(([f]) => f !== 'name' && f !== 'code').map(([f, v]) => fLab(e.type, f) + ' ' + v).join(' · '));
      bg.innerHTML = '<div class="fxr-card" role="dialog" style="max-width:760px"><h3 class="n">📝 줄 고친 기록 ' + (onlyType ? '— ' + esc(TN[onlyType] || onlyType) + ' · ' + esc(D.slice(5).replace('-', '/')) : '— 최근 14일') + '</h3>'
        + '<div class="fxr-note" style="margin-top:0">지우거나 고친 줄은 화면·K-HACCP 자료에서 빠지거나 고친 값으로 보이고, 여기에는 원래 값이 남습니다.' + (srvNote ? '<br><small>' + esc(srvNote) + '</small>' : '') + '</div>'
        + (L.length ? '<table class="fxr-tbl"><thead><tr><th>일지</th><th>무엇</th><th>바뀐 내용</th><th>누가·언제</th></tr></thead><tbody>' + L.map(e => '<tr><td>' + esc(String(e.d || '').slice(5).replace('-', '/')) + '<br><small>' + esc(TN[e.type] || e.type) + '</small></td>'
          + '<td class="a ' + (e.act === '삭제' ? 'del' : e.act === '수정' ? 'ed' : 'in') + '">' + esc(e.act) + '됨<br><small>' + esc((e.nm || '') + ' ' + (e.lab || '')) + '</small></td><td>' + what(e) + '</td><td>' + esc(e.by || '') + '<br><small>' + esc(fmtAt(e.at)) + '<br>' + esc(e.dev || '') + '</small></td></tr>').join('') + '</tbody></table>'
          : '<div class="fxr-one">고친 기록이 없습니다.</div>')
        + '<div class="fxr-bts" style="margin-top:14px"><button type="button" class="fxr-no">닫기</button></div></div>'; };
    draw('서버 기록 확인 중…'); bg.addEventListener('click', e => { e.stopPropagation(); if (e.target === bg || e.target.closest('.fxr-no')) bg.remove(); }); document.body.appendChild(bg);
    try { const j = await shareApi({ action: 'pull', since: new Date(Date.parse(from)).toISOString() }); let n = 0;
      (j.rows || []).filter(r => String(r.code || '').startsWith('ccpchg~')).forEach(r => { try { const e = (JSON.parse(r.note || '{}') || {}).e; if (!e || !e.u) return; if (onlyType && (e.type !== onlyType || e.d !== D)) return; if (!M.has(e.u)) n++; M.set(e.u, Object.assign({}, e, M.get(e.u) || {})); } catch (er) {} });
      if (document.body.contains(bg)) draw('서버 기록까지 확인함' + (n ? ' (이 기기에 없던 ' + n + '건 포함)' : '')); }
    catch (e) { if (document.body.contains(bg)) draw('서버에 연결하지 못해 이 기기에 있는 기록만 보여 줍니다'); } };
  window.fxShowHist = showHist;

  /* ── 그리기 뒤: 기준 사진 찍기 · 삽입 안내 · 수정 뒤 돌아오기 · 설정에 기록 보기 · 큰 버튼 유지(줄이지 않음) · 버전 ── */
  const _r = fieldRender;
  fieldRender = function () {
    if (BACK && FLD.step === 'type' && BACK.type === FLD.type && BACK.step === 'mode') { FLD.step = 'mode'; FLD.code = BACK.code; FLD.name = BACK.name; BACK = null; }
    else if (BACK && FLD.step !== 'form' && FLD.step !== 'act' && FLD.step !== 'who') BACK = null;
    if (INS && FLD.step !== 'form' && FLD.step !== 'who' && FLD.step !== 'act') INS = null;
    if (MS && (FLD.step !== 'mode' && FLD.step !== 'type')) { MS = false; PK.clear(); }
    const res = _r.apply(this, arguments);
    try { snapDay(); } catch (e) {}
    try { if (FLD.step === 'form') { const g = fldLog(FLD.type); const r = g && FLD.rowId && (g.rows || []).find(x => x.id === FLD.rowId); if (r && prot(g.type, r)) document.querySelectorAll('#fld [data-f="delrow"]').forEach(b => { b.style.display = 'none'; });
        if (INS && !FLD.rowId) { const body = document.querySelector('#fld .fld-body'); if (body && !body.querySelector('.fxr-insnote')) body.insertAdjacentHTML('afterbegin', '<div class="fxr-insnote">＋ 줄 삽입 — ' + (INS.type === 'oven' ? esc(INS.loT) + (INS.hiT ? ' ~ ' + esc(INS.hiT) + ' 사이' : ' 뒤') + ' 시각을 넣고' : '시각을 확인하고') + ' 값을 확인한 뒤 저장하세요.<br>미리 채운 값이 실제 잰 값과 다르면 그 칸을 눌러 고치세요.</div>'); } } } catch (e) {}
    try { const row = document.querySelector('#fld .fapp-row'); if (row && !row.querySelector('.fxr-adm')) { const b = document.createElement('button'); b.type = 'button'; b.className = 'fxr-adm'; b.dataset.fx = 'histall'; b.textContent = '📝 줄 고친 기록(관리자)'; row.appendChild(b); } } catch (e) {}
    try { const sm = document.querySelector('#fld .rqbar small'); if (sm && !sm.querySelector('.fxr-ver')) { const v = document.createElement('span'); v.className = 'fxr-ver'; v.textContent = ' · ' + TAG; sm.appendChild(v); } } catch (e) {}
    return res; };
  const _fit = window.fldFit;
  window.fldFit = function () { const r = _fit && _fit.apply(this, arguments); try { const body = document.querySelector('#fld .fld-body'); if (body && body.querySelector('.fxr-list') && body.style.zoom && Number(body.style.zoom) < 1) body.style.zoom = ''; } catch (e) {} return r; };
  window.__fxRow = { VER, BUILT, diff, snap, C, delRows, askDel, startIns, showHist, prot, addChg, labOf, pick, who, valTx };   /* v030: addChg·labOf·pick·who·valTx 도 밖에서 씀(품목 빼기·다시 넣기) */
  try { if (typeof FLD !== 'undefined' && FLD.open) fieldRender(); } catch (e) {}
})();


/* ══ 오븐 가열: 몽블랑·빅몽블랑 낱개(1EA)도 고르기 v001 · 2026-11-23 (2026-11-23 Aside 사무실 PC, 사용자 「오븐 가열 공정 제품 선택에 몽블랑 낱개·빅몽블랑 낱개도
      고를 수 있게 — 낱개도 가열 시간·온도를 따로 기록」) ══
   - 대상(이카운트 품목 이름·코드 그대로): DBA2 「DB.몽블랑빵 1EA」(박스 DBA22 몽블랑 24EA의 낱개), DBA_22 「DB.빅몽블랑 1 EA」(박스 DBA_29 빅몽블랑 16EA의 낱개).
   - 예전(v250): 박스 품목이 있는 묶음의 낱개는 CCP 줄을 만들지 않음(박스 기록에 포함). 이 규칙은 그대로 두고,
     위 두 낱개만 「① 작업 시작」 목록에 🔥 오븐으로 보이게 하고, 그날 작업 시작에서 낱개를 고른 경우에만 오븐 가열 일지에 그 낱개 줄이 생기게 한다.
     (생산량만 넣은 날에는 낱개 오븐 줄이 생기지 않음 → 빈 줄·「측정 없음」 경고가 생기지 않음.) 급냉·금속·배합은 그대로 박스 품목 기록.
   - 오븐 가열 화면(품목 고르기·측정 화면 아래)에도 「＋ 몽블랑 낱개」「＋ 빅몽블랑 낱개」 버튼: 누르면 작업 시작과 같이 그날 일지에 넣고 바로 그 낱개의 시작·2시간·종료 화면으로 간다.
   - 한계기준: 앱 기준표(ccpOvenLimit)는 이름의 「몽블랑」으로 찾으므로 낱개도 박스와 같은 기준(가열온도 155±3℃ · 가열시간 27±3분 · 품온 85~99℃).
   - K-HACCP 자동 작성: K-HACCP 「CCP 제품 선택」에 코드 DBA2·DBA_22 품목이 없어(2026-11-23 확인: 옛 「몽블랑 1EA」 코드 202205149891, 「빅몽블랑」만 있음)
     낱개 오븐 기록이 있는 날은 오븐 일지 자동 작성이 「K-HACCP 품목을 못 찾음」으로 보류된다. K-HACCP 기초등록에 품목이 생기면 그대로 이어진다.
   - 이 블록을 지우면 예전처럼 낱개는 오븐 목록에 안 보인다(이미 적은 낱개 오븐 줄은 일지에 그대로 남음). */
(function () {
  if (!window.FIELD_APP || window.__fxEa) return;
  const VER = 'v001', BUILT = '2026-11-23 16:20', TAG = '오븐 낱개(몽블랑·빅몽블랑 1EA) ' + VER + ' · ' + BUILT;
  const EA = { DBA2: { box: 'DBA22', lb: '몽블랑 낱개' }, DBA_22: { box: 'DBA_29', lb: '빅몽블랑 낱개' }, DBA4: { box: 'DBA44', lb: '빅크로와상 낱개' } };
  /* 2026-12-02 v023 (사용자 「생산실 키오스크에 빅크로와상 낱개 품목이 없어 등록을 못 함」): 이카운트 품목 DBA4 「DB.빅크로와상 1EA」(EA, 박스 DBA44 빅크로와상 36EA의 낱개)를
     앱 생산 품목에 없으면 넣는다(생산량 입력·작업 시작·오븐 가열 낱개). 생지·종류는 박스(DBA44)·다른 낱개(DBA_22)와 같은 모양. 연동 설정 시각(cfgTs)은 건드리지 않고 화면마다 없으면 다시 넣음. */
  /* 2026-12-30 v053 (이혜영 상무님 「생산실 키오스크에 치즈듬뿍 마늘바게트 낱개 생산시 추가할수가 없어 낱개 추가해줘」): 이카운트 품목 DBA_12(1) 「Db.치즈듬뿍 마늘바게트 1EA」
     (12/30 이카운트 재고 자료에 있는 코드·이름 그대로, 박스 DBA_12 치즈듬뿍 마늘바게트 36EA의 낱개)를 생산 품목에 넣어 생산량 화면에 박스·낱개 칸이 함께 나오게 함. 오븐 낱개(EA 표)에는 넣지 않음(치즈듬뿍은 급냉·금속·크림배합, CCP는 박스 기록).
     마늘바게트 낱개는 이카운트에 같은 이름 「DB.마늘바게트 1EA」 코드가 SD50_1·SD50_2 두 개라 상무님이 고르실 때까지 넣지 않음(둘 다 넣으면 박스와 짝이 안 맞음). */
  const ADD_IT = [{ code: 'DBA4', name: 'DB.빅크로와상 1EA', unit: 'EA', ecDiv: 0, kind: '완제품', ecName: 'DB.빅크로와상 1EA', ecSrc: 'cons', dough: 'SD17', doughName: '빅크로와상 생지 90g*24EA', np: 0, on: true },
    { code: 'DBA_12(1)', name: 'Db.치즈듬뿍 마늘바게트 1EA', unit: 'EA', ecDiv: 0, kind: '완제품', ecName: 'Db.치즈듬뿍 마늘바게트 1EA', ecSrc: 'cons', dough: 'BM02', doughName: '반미바게트 95g*36EA', np: 0, on: true }];
  const ensureIt = () => { try { const P = prodS(); P.items = P.items || []; ADD_IT.forEach(x => { if (!P.items.some(o => o.code === x.code)) P.items.push(Object.assign({}, x)); }); } catch (e) {} };
  ensureIt();
  let WS = 0, CUR = null;
  const wsKey = (d, c) => 'ws:' + d + ':' + c;
  const hasWs = (d, c) => { try { const P = prodS(); return !!(P.pday && P.pday[wsKey(d, c)]); } catch (e) { return false; } };
  const _of = ccpOf;
  ccpOf = function (it) { const o = _of.apply(this, arguments);
    try { const code = it && (it.code || (it.name && (prodS().items || []).find(x => x.name === it.name) || {}).code); if (!code || !EA[code]) return o;
      const d = CUR || (typeof FLD !== 'undefined' && FLD.open ? fldD() : null);
      if (WS || (d && hasWs(d, code))) return Object.assign({}, o, { oven: true, freeze: false, metal: false, mix: false }); } catch (e) {}
    return o; };
  const _ens = ccpEnsure;
  ccpEnsure = function (date) { const sv = CUR; CUR = date; try { return _ens.apply(this, arguments); } finally { CUR = sv; } };
  const _ws = fldWsHtml;
  fldWsHtml = function () { WS++; try { return _ws.apply(this, arguments); } finally { WS--; } };
  /* 생산량을 먼저 넣어 그날 목록에 이미 있어도, 낱개는 작업 시작 표시(ws)를 남겨 오븐 줄이 생기게 */
  const addWs = code => { const D = fldD(), P = prodS(), it = prodItem(code); P.pday = P.pday || {}; const key = wsKey(D, code); if (P.pday[key]) return false;
    const ts = new Date().toISOString(); P.pday[key] = { ts, d: D, l: [[code, 0, (it && it.name) || code, 0]] };
    try { if (shareOn()) nbQueue({ ts, week: '', code: key, name: '작업 시작', kind: 'pday', note: JSON.stringify({ d: D, l: P.pday[key].l }) }); } catch (e) {}
    try { const by = ccpProdByDate(); if (by[D]) ccpEnsure(D, by[D]); } catch (e) {} try { save(); } catch (e) {} return true; };
  const _fws = fldWs;
  fldWs = function (code) { try { if (EA[code]) { const by0 = ccpProdByDate()[fldD()] || {}; if (by0[code]) { const it = prodItem(code); if (addWs(code)) toast('▶ ' + fldShort((it && it.name) || code) + ' — 오늘 오븐 가열 일지에 넣었습니다'); FLD.step = 'home'; FLD.q = ''; fieldRender(); return; } } } catch (e) {}
    return _fws.apply(this, arguments); };
  const goOven = code => { const it = prodItem(code); if (!hasWs(fldD(), code)) { const by0 = ccpProdByDate()[fldD()] || {}; if (by0[code]) addWs(code); else { _fws(code); } }
    try { const by = ccpProdByDate(); if (by[fldD()]) ccpEnsure(fldD(), by[fldD()]); } catch (e) {}
    const p = (fldProds('oven') || []).find(x => x.code === code); if (!p) { toast('오븐 일지에 넣지 못했습니다 — ① 작업 시작에서 골라 주세요'); return; }
    FLD.type = 'oven'; FLD.code = code; FLD.name = p.name || (it && it.name) || code; FLD.step = 'mode'; fieldRender(); };
  window.addEventListener('click', ev => { const b = ev.target.closest && ev.target.closest('#fld [data-fxea]'); if (!b) return; ev.preventDefault(); ev.stopImmediatePropagation();
    try { if (window.fldBeep) window.fldBeep(); } catch (e) {} goOven(b.dataset.fxea); }, true);
  const st = document.createElement('style');
  st.textContent = '#fld .fxea{display:flex;flex-wrap:wrap;gap:8px;margin:10px 0 4px}#fld .fxea button{flex:1 1 200px;min-height:60px;border-radius:14px;border:2px dashed #ADB5BD;background:#F8F9FA;color:#1F2328;font-size:18px;font-weight:800;cursor:pointer}'
    + '#fld .fxea small{display:block;font-size:13px;font-weight:600;color:#495057}#fld .fxea-t{display:inline-block;margin-left:6px;padding:1px 8px;border-radius:8px;background:#FFF3BF;color:#7A4A00;font-size:14px;font-weight:800;vertical-align:middle}';
  document.head.appendChild(st);
  const _r = fieldRender;
  fieldRender = function () { ensureIt(); const res = _r.apply(this, arguments);
    try { /* 낱개 표시 */ document.querySelectorAll('#fld [data-c]').forEach(b => { const c = b.dataset.c; if (!EA[c] || b.querySelector('.fxea-t')) return; const t = b.querySelector('b') || b; t.insertAdjacentHTML('beforeend', '<span class="fxea-t">낱개</span>'); });
      if (FLD.open && FLD.type === 'oven' && (FLD.step === 'type' || FLD.step === 'mode')) { const body = document.querySelector('#fld .fld-body'); if (body && !body.querySelector('.fxea')) { const have = new Set((fldProds('oven') || []).map(p => p.code));
          const miss = Object.keys(EA).filter(c => !have.has(c) && prodItem(c));
          if (miss.length) { const h = '<div class="fxea">' + miss.map(c => '<button type="button" data-fxea="' + esc(c) + '">＋ ' + esc(EA[c].lb) + '<small>' + esc(fldShort(prodItem(c).name)) + ' · 1개짜리 가열 기록</small></button>').join('') + '</div>';
            if (FLD.step === 'mode') { const rh = body.querySelector('.fxr-h'); if (rh) rh.insertAdjacentHTML('beforebegin', h); else body.insertAdjacentHTML('beforeend', h); } else { const grid = body.querySelector('.fld-grid'); if (grid) grid.insertAdjacentHTML('afterend', h); else body.insertAdjacentHTML('beforeend', h); } } } } } catch (e) {}
    try { const sm = document.querySelector('#fld .rqbar small'); if (sm && !sm.querySelector('.fxea-ver')) { const v = document.createElement('span'); v.className = 'fxea-ver'; v.textContent = ' · ' + TAG; sm.appendChild(v); } } catch (e) {}
    return res; };
  window.__fxEa = { VER, BUILT, EA, goOven };
  try { if (typeof FLD !== 'undefined' && FLD.open) fieldRender(); } catch (e) {}
})();


/* ══ 터치 최우선 v001 · 2026-12-04 09:56 (2026-12-04 Aside, 이혜영 상무님 「키오스크 터치 반영이 안 돼, 터치가 항상 되도록, 방해하는 기능은 모두 바꿔서 최우선으로」) ══
   1. 손가락이 화면에 닿아 있는 동안과 뗀 뒤 0.45초는 자동 새로 고침(20초 동기화·1분 시간 표시 등)이 화면을 다시 그리지 않는다.
      → 누르는 사이 버튼이 새로 그려져 터치가 사라지던 문제를 막음. 미뤄 둔 새로 그리기는 손을 뗀 뒤 한 번만(최대 4초 미룸).
      사람이 누른 동작(click·change·keydown 등) 안에서 그리는 것은 지금처럼 바로 그린다.
   2. 터치 구조: 버튼을 눌렀는데 click이 안 생긴 경우(손가락이 살짝 움직임·길게 누름·화면이 다시 그려짐)
      → 0.35초 뒤 같은 자리의 같은 버튼을 대신 한 번 눌러 준다. 손가락이 30px 넘게 움직였으면(밀기) 하지 않는다.
      다른 버튼으로 바뀌었으면 누르지 않는다(엉뚱한 저장 방지).
   3. 길게 누르면 뜨는 오른쪽 클릭 메뉴 막기(터치일 때만), 글자 선택·두 번 눌러 확대 막기(입력칸은 그대로).
   4. 끄는 법(문제 생길 때): 이 기기 localStorage 'fld_touch_first' = 'off' 후 새로 고침. 블록을 지우면 예전 그대로. */
(function () {
  if (!window.FIELD_APP || window.__touchFirst) return;
  let off = true; try { off = localStorage.getItem('fld_touch_first') !== 'on'; } catch (e) {}   /* v027 (12/04): 키오스크 터치가 전혀 안 된다는 신고 → 원인 확인 전까지 기본 꺼짐(켜려면 'on') */
  if (off) return;
  window.__touchFirst = { VER: 'v001', BUILT: '2026-12-04 09:56' };
  const TAG = '터치 최우선 v001 · 2026-12-04 09:56', HOLD = 450, MAXDEFER = 4000, MOVE = 30, WAITCLICK = 350;
  const st = document.createElement('style'); st.id = 'ftf-css';
  st.textContent = 'html,body{touch-action:manipulation;-webkit-tap-highlight-color:transparent}'
    + 'body *{-webkit-user-select:none;user-select:none;-webkit-touch-callout:none}'
    + 'body input,body textarea,body select,body [contenteditable="true"],body [contenteditable="true"] *{-webkit-user-select:text;user-select:text}'
    + 'img{-webkit-user-drag:none}';
  document.head.appendChild(st);

  /* ── 1. 손가락이 닿아 있는 동안 자동 새로 그리기 미루기 ── */
  let down = 0, lastT = 0, lastType = '', pend = null, pendSince = 0, ft = 0;
  const USER = /^(click|dblclick|change|input|keydown|keyup|keypress|submit|pointerup|mouseup|touchend)$/;
  const busy = () => { if (lastType === 'mouse') return false; const a = Date.now() - lastT; if (down > 0 && a > 3000) down = 0; /* 손 뗌 신호를 놓친 경우 3초 뒤 풀기 */ return down > 0 || a < HOLD; };
  const flushSoon = () => { if (!pend) return; clearTimeout(ft); ft = setTimeout(flush, Math.max(30, HOLD - (Date.now() - lastT) + 20)); };
  function flush() { if (!pend) return; if (busy() && Date.now() - pendSince < MAXDEFER) { flushSoon(); return; }
    const a = pend; pend = null; try { real.apply(a.self, a.args); } catch (e) {} }
  let real = null;
  const wrap = () => { if (typeof fieldRender !== 'function' || fieldRender.__ftf) return; real = fieldRender;
    const w = function () { const ev = window.event;
      if (ev && USER.test(ev.type)) { pend = null; return real.apply(this, arguments); }
      if (busy()) { if (!pend) pendSince = Date.now(); pend = { self: this, args: arguments }; flushSoon(); return; }
      return real.apply(this, arguments); };
    w.__ftf = true; fieldRender = w; };
  wrap(); setTimeout(wrap, 1500); setTimeout(wrap, 5000);   /* 다른 블록이 나중에 fieldRender를 또 감싸도 맨 바깥에 다시 씌움 */
  setInterval(() => { try { if (typeof fieldRender === 'function' && !fieldRender.__ftf) wrap(); } catch (e) {} }, 10000);

  /* ── 2. 터치 구조 ── */
  const CLK = 'button,a[href],[onclick],[data-f],[data-fq2],[data-fq3],[data-c],[role="button"],label,summary,input[type="checkbox"],input[type="radio"],input[type="button"],input[type="submit"]';
  const clickable = el => { try { const c = el && el.closest && el.closest(CLK); if (!c || c.disabled || c.getAttribute('aria-disabled') === 'true') return null; if (c.matches('input[type="text"],input:not([type]),textarea,select')) return null; return c; } catch (e) { return null; } };
  const sig = el => { if (!el) return ''; const d = el.dataset || {}; return [el.tagName, el.getAttribute('onclick') || '', d.f || '', d.fq2 || '', d.fq3 || '', d.c || '', (el.textContent || '').replace(/\s+/g, ' ').trim().slice(0, 40)].join('|'); };
  let g = null, last = null;
  addEventListener('pointerdown', e => { lastType = e.pointerType || '';
    if (e.pointerType === 'mouse') return;
    down++; lastT = Date.now();
    const el = clickable(e.target);
    g = { id: e.pointerId, x: e.clientX, y: e.clientY, t: Date.now(), el, s: sig(el), mv: 0, done: false };
  }, true);
  addEventListener('pointermove', e => { if (g && e.pointerId === g.id) { const m = Math.hypot(e.clientX - g.x, e.clientY - g.y); if (m > g.mv) g.mv = m; } }, true);
  const end = e => { if (e.pointerType === 'mouse') return;
    down = Math.max(0, down - 1); lastT = Date.now(); flushSoon();
    if (!g || e.pointerId !== g.id) return; const G = g; g = null;
    if (e.type === 'pointerup') { const m = Math.hypot(e.clientX - G.x, e.clientY - G.y); if (m > G.mv) G.mv = m; G.ux = e.clientX; G.uy = e.clientY; } else { G.ux = G.x; G.uy = G.y; }
    if (!G.el || G.mv > MOVE || Date.now() - G.t > 3000) return;
    last = G;
    setTimeout(() => { if (G.done || last !== G) return; G.done = true; rescue(G); }, WAITCLICK);
  };
  addEventListener('pointerup', end, true); addEventListener('pointercancel', end, true);
  /* 진짜 click이 그 버튼(또는 같은 모양의 새 버튼)에 들어오면 구조하지 않음 */
  addEventListener('click', e => { const G = last; if (!G || G.done) return; if (!e.isTrusted && !e.__ftf) return;
    const c = clickable(e.target); if (c && (c === G.el || G.el.contains(c) || c.contains(G.el) || sig(c) === G.s)) G.done = true; }, true);
  function rescue(G) { try {
      let tgt = null;
      if (G.el.isConnected) { const at = document.elementFromPoint(G.ux, G.uy); if (at && (G.el === at || G.el.contains(at))) tgt = G.el; }
      if (!tgt) { const c = clickable(document.elementFromPoint(G.ux, G.uy)); if (c && sig(c) === G.s) tgt = c; }
      if (!tgt) return;
      if (tgt.matches('input[type="checkbox"],input[type="radio"],label')) { tgt.click(); return; }
      const ev = new MouseEvent('click', { bubbles: true, cancelable: true, view: window, clientX: G.ux, clientY: G.uy }); ev.__ftf = true;
      tgt.dispatchEvent(ev);
      window.__ftfRescued = (window.__ftfRescued || 0) + 1;
    } catch (e) {} }

  /* ── 3. 길게 누르기 오른쪽 클릭 메뉴·끌기 막기 (터치일 때만) ── */
  addEventListener('contextmenu', e => { if (lastType !== 'mouse' && !(e.target.closest && e.target.closest('input,textarea'))) e.preventDefault(); }, true);
  addEventListener('dragstart', e => { if (lastType !== 'mouse') e.preventDefault(); }, true);
  addEventListener('selectstart', e => { if (lastType !== 'mouse' && !(e.target.closest && e.target.closest('input,textarea,[contenteditable="true"]'))) e.preventDefault(); }, true);

  /* 버전 표시 (다른 블록과 같은 방식) */
  const verPaint = () => { try { const sm = document.querySelector('#fld .rqbar small'); if (sm && !sm.querySelector('.ftf-ver')) sm.insertAdjacentHTML('beforeend', '<span class="ftf-ver"> · ' + TAG + '</span>'); } catch (e) {} };
  setInterval(verPaint, 5000); verPaint();
})();


/* ══ 새 판 자동 받기 v001 · 2026-12-04 10:05 (2026-12-04 Aside, 이혜영 상무님 「오븐 한계기준 12/1 변경이 키오스크에 반영이 안 됐다」 → 키오스크가 옛 판(v023)으로 계속 떠 있었음) ══
   - 10분마다 서버의 앱 파일(index.html·field_patch.js 등)이 바뀌었는지 가볍게(HEAD) 확인한다.
   - 바뀌었으면, 아무도 5분 넘게 화면을 안 만졌고 + 첫 화면·단계 화면(home·type·mode)이고 + 숫자판·경고창·위생점검표·영상통화 같은 창이 없을 때만 조용히 새로 고친다.
   - 입력 중인 값이 있으면 절대 새로 고치지 않는다. 한 시간에 최대 3번. 끄는 법: localStorage 'fld_auto_update' = 'off'. */
(function () {
  if (!window.FIELD_APP || window.__fAutoUp) return; window.__fAutoUp = { VER: 'v001', BUILT: '2026-12-04 10:05' };
  let off = false; try { off = localStorage.getItem('fld_auto_update') === 'off'; } catch (e) {}
  if (off) return;
  const FILES = ['index.html', 'field_patch.js', 'field_khform.js', 'field_hygiene.js', 'field_print.js', 'field_orders.js', 'field_request.js', 'field.html'];
  const IDLE = 5 * 60 * 1000, base = {}; let lastAct = Date.now(), want = false, ready = false;
  ['pointerdown', 'keydown', 'wheel', 'touchstart'].forEach(t => addEventListener(t, () => { lastAct = Date.now(); }, true));
  const tag = f => fetch(f + '?h=' + Date.now(), { method: 'HEAD', cache: 'no-store' }).then(r => r.ok ? (r.headers.get('etag') || r.headers.get('last-modified') || '') : '').catch(() => '');
  const snap = () => Promise.all(FILES.map(tag)).then(a => { const o = {}; FILES.forEach((f, i) => { o[f] = a[i]; }); return o; });
  snap().then(o => { Object.assign(base, o); ready = true; });
  const safe = () => { try {
      if (Date.now() - lastAct < IDLE) return false;
      if (typeof FLD === 'undefined' || !FLD.open || !['home', 'type', 'mode'].includes(FLD.step)) return false;
      if (document.querySelector('.fwarn-bg, dialog[open], [aria-label="일반위생관리 및 공정점검표"]')) return false;
      const ae = document.activeElement; if (ae && /^(INPUT|TEXTAREA|SELECT)$/.test(ae.tagName)) return false;
      for (const el of document.body.children) { if (el.id === 'fld' || /^(SCRIPT|STYLE|LINK)$/.test(el.tagName)) continue;
        const cs = getComputedStyle(el); if (cs.display === 'none' || cs.visibility === 'hidden') continue;
        if ((cs.position === 'fixed' || cs.position === 'absolute') && el.offsetWidth > innerWidth * 0.4 && el.offsetHeight > innerHeight * 0.3) return false; }
      return true; } catch (e) { return false; } };
  const tries = () => { try { const now = Date.now(), a = JSON.parse(localStorage.getItem('fld_auto_update_log') || '[]').filter(t => now - t < 3600000); return a; } catch (e) { return []; } };
  const go = () => { const a = tries(); if (a.length >= 3) return; a.push(Date.now()); try { localStorage.setItem('fld_auto_update_log', JSON.stringify(a)); } catch (e) {} location.reload(); };
  setInterval(() => { if (!ready || want) return;
    snap().then(o => { if (FILES.some(f => o[f] && base[f] && o[f] !== base[f])) want = true; }); }, 10 * 60 * 1000);
  setInterval(() => { if (want && safe()) go(); }, 30000);
  const verPaint = () => { try { const sm = document.querySelector('#fld .rqbar small'); if (sm && !sm.querySelector('.fau-ver')) sm.insertAdjacentHTML('beforeend', '<span class="fau-ver"> · 새 판 자동 받기 v001 · 2026-12-04 10:05</span>'); } catch (e) {} };
  setInterval(verPaint, 5000); verPaint();
})();

/* ══ 직원 모드 v001 (2026-12-04 v028, 이혜영 상무님 결정: 「직원 로그인 휴대폰은 생산실·CCP 화면만」) ══
   - field.html의 직원 로그인(drawbread + 이름 + 개인 비밀번호)으로 열린 기기에는 localStorage 'wonryo_field_staff' 표시가 남는다.
   - 그 기기에서는: isAdmin() = 거짓(설정·품목 연결·승인 취소·날짜 넘기기 숨김), 관리자 화면 열기 막기,
     통합 재고관리 머리·메뉴·본문은 숨기고 「줄 고친 기록(관리자)」도 숨김, 주소 뒤 #해시(#po-alert·#wver·#silsa·#evi·#mart·#rbuy 등)로 다른 화면을 열면 「직원은 생산실 화면만 쓸 수 있습니다」로 막는다.
   - index.html·silsa.html을 직접 열면 index.html 머리의 짝 블록이 field.html로 돌려보낸다.
   - 키오스크·태블릿·관리자 로그인 기기(표시 없음)는 아무 것도 바뀌지 않는다. 이 블록을 지우면 예전처럼 된다. */
(function () {
  if (!window.FIELD_APP) return;
  var st0 = null; try { st0 = JSON.parse(localStorage.getItem('wonryo_field_staff') || 'null'); } catch (e) {}
  if (!st0) return;
  window.FIELD_STAFF_MODE = true;
  var MSG = '직원은 생산실 화면만 쓸 수 있습니다.';
  function say() { try { toast(MSG); } catch (e) { try { alert(MSG); } catch (e2) {} } }
  function block() { say(); return false; }
  try { isAdmin = function () { return false; }; } catch (e) {}
  try { adminEnter = function () { say(); }; } catch (e) {}
  try { sessionStorage.removeItem('fld_from_pc'); } catch (e) {}
  ['wvOpen', 'eviOpen', 'silsaOpen', 'poAlertOpen', 'rlGo', 'poAuto'].forEach(function (n) { try { if (typeof window[n] === 'function') window[n] = block; } catch (e) {} });
  function badHash() { var h = location.hash || ''; return h.length > 1 && h !== '#field'; }
  function clean() { try { history.replaceState(null, '', location.pathname + location.search); } catch (e) {} }
  if (badHash()) { clean(); setTimeout(say, 1200); }
  window.addEventListener('hashchange', function (e) { if (!badHash()) return; try { e.stopImmediatePropagation(); } catch (x) {} clean(); say(); }, true);
  /* 통합 재고관리 쪽으로 가는 버튼은 눌러도 막기 (혹시 화면에 보이더라도) */
  document.addEventListener('click', function (e) {
    var b = e.target && e.target.closest ? e.target.closest('[data-fpcb], [data-lock], [data-menu="sys"], #topMenu [data-menu], #sideNav [data-menu], #sideNav [data-tab], #btnLogout, [data-fx="histall"]') : null;
    if (!b) return; if (b.closest && b.closest('#fld') && !b.hasAttribute('data-fpcb') && b.getAttribute('data-fx') !== 'histall') return;
    e.preventDefault(); e.stopImmediatePropagation(); say();
  }, true);
  var css = document.createElement('style');
  css.textContent = '#fld .fld-top .fb.fpcb{display:none!important}body.fx-staff>header.top,body.fx-staff>#sideNav,body.fx-staff>main,body.fx-staff>#tabsBottom,body.fx-staff #topMenu{display:none!important}body.fx-staff #fld .fxr-adm{display:none!important}'
    + '.fx-staffbar{margin:0 0 12px;padding:12px 14px;border-radius:14px;background:#FFF7E0;border:2px solid #C9A227;color:#3d2a17;font-size:17px;font-weight:700;line-height:1.5;word-break:keep-all}'
    + '.fx-staffbar small{display:block;font-size:15px;font-weight:600;color:#5b4a38}'
    + '.fx-staffbar button{margin-top:8px;min-height:46px;padding:4px 14px;font-size:15px;font-weight:700;border-radius:10px;border:1px solid #cfc6b6;background:#fff;color:#3d342a}';
  document.head.appendChild(css);
  try { document.body.classList.add('fx-staff'); } catch (e) {}
  var nm = String(st0.n || '');
  var _home2 = fldHomeHtml;
  fldHomeHtml = function () {
    var bar = '<div class="fx-staffbar">👤 직원 모드' + (nm ? ' · ' + esc(nm) : '') + '<small>이 휴대폰은 생산일지·CCP 일지 입력만 쓸 수 있습니다. 재고·발주·설정은 사무실 PC에서 봅니다.</small>'
      + '<button type="button" data-fxadm="1">관리자 로그인으로 바꾸기 (통합 재고관리 계정)</button></div>';
    return bar + _home2.apply(this, arguments);
  };
  document.addEventListener('click', function (e) {
    var b = e.target && e.target.closest ? e.target.closest('[data-fxadm]') : null; if (!b) return;
    e.preventDefault(); e.stopImmediatePropagation();
    if (!confirm('관리자 로그인으로 바꿀까요?\n통합 재고관리 아이디·비밀번호가 있어야 다시 들어올 수 있습니다.')) return;
    ['wonryo_lock_v1', 'wonryo_field_staff', 'wonryo_login_id', 'wonryo_login_remid', 'wonryo_login_pref'].forEach(function (k) { try { localStorage.removeItem(k); } catch (x) {} });
    try { sessionStorage.removeItem('wonryo_sess_v1'); } catch (x) {}
    try { localStorage.setItem('wonryo_field_admin', '1'); } catch (x) {}
    location.replace('field.html');
  }, true);
  /* 혹시 통합 재고관리 쪽 덮개(무게 검증·실사 wvOv, tcOv)가 열리면 바로 닫기 */
  try { new MutationObserver(function () { ['wvOv', 'tcOv'].forEach(function (id) { var o = document.getElementById(id); if (o) { o.remove(); document.body.style.overflow = ''; say(); } }); }).observe(document.body, { childList: true }); } catch (e) {}
  try { if (FLD.open) fieldRender(); } catch (e) {}
})();


/* ══ CCP 품목별 흐름 v029 · 2026-12-11 (사용자 「굴뚝빵 생지는 급냉이 CCP인데, 같은 날 오븐 가열 뒤 금속검출로 넘어가야 하는 빵을 만들어도 급냉 중이 떠. 생산 품목에 맞는 CCP가 떠야 해」) ══
   원인 두 가지:
   ① 첫 화면 「지금 할 차례」가 단계 하나만 골랐다(전체 품목을 합쳐 앞 단계부터). 생지가 급냉고에 들어가 있으면(넣음~꺼냄 최대 24시간)
      ③ 급속냉동이 계속 「지금 할 차례」라서, 오븐을 끝낸 몽블랑·소금빵의 ④ 금속검출이 숨었다.
   ② 급냉 일지에 오븐 제품 줄이 섞였다. 통합 재고관리 쪽 예전 연결표(오븐 제품 = 오븐+급냉+금속)로 만든 빈 줄이 공유되면서
      급냉 화면·급냉 완료 수에 오븐 제품이 같이 잡혔다(12/10 몽블랑, 12/11 구운 밀소금빵).
   고친 것 (화면·흐름만, 기록은 지우거나 바꾸지 않음):
   - 「지금 할 차례」를 품목마다 따로 계산해서, 품목마다 지금 단계가 다르면 카드가 여러 개 같이 뜬다(생지 → ③ 급속냉동, 오븐 제품 → ④ 금속검출).
     카드 설명에는 그 단계를 할 품목 이름만 적는다.
   - 급냉 화면·급냉 완료 수·「급냉 중 n건」 알림·수기 일지(B)의 급속냉동 표는 그날 기준으로 급냉 CCP 대상(생지)인 품목만 센다.
   - 오븐 제품에 이미 들어간 급냉 값은 지우지 않고 보관하며, 급냉 화면 아래에 「CCP 대상 아님(보관)」으로 한 줄 알려 준다.
   끄는 법: 기기 localStorage 「fld_ccp_item」=off (예전처럼 단계 하나·급냉 전체 품목). */
(function () {
  if (!window.FIELD_APP || window.__ccpItemFlow) return;
  let off = false; try { off = localStorage.getItem('fld_ccp_item') === 'off'; } catch (e) {}
  if (off) return;
  const VER = 'v029', BUILT = '2026-12-11 20:40';
  window.__ccpItemFlow = { VER, BUILT };
  const FS = { oven: ['time', 'temp', 'min', 'core'], freeze: ['t1', 'v1', 't2', 'v2'] };
  const liveRows = g => { const del = new Set((g && g.del) || []); return ((g && g.rows) || []).filter(r => !del.has(r.id)); };
  /* 그 날짜 기준으로 이 품목이 급속냉동 CCP 대상인지 (생산실 앱 CCP 기준 블록·낱개 블록을 모두 거친 ccpOf 결과) */
  const fOk = (code, name, D) => { if (!code) return true; const sv = window.__ccpCtxD; window.__ccpCtxD = D || sv;
    try { const it = prodItem(code) || { code, name }; return !!ccpOf(it).freeze; } catch (e) { return true; } finally { window.__ccpCtxD = sv; } };
  window.__ccpFreezeOk = fOk;
  const hiddenFreeze = D => { try { const g = ccpGet(D + '|freeze'); if (!g || g.skip) return []; return liveRows(g).filter(r => !fOk(r.code, r.name, D)); } catch (e) { return []; } };
  /* 급냉 품목 목록: 대상 품목만 */
  const _fp = fldProds;
  fldProds = function (type) { const r = _fp.apply(this, arguments); if (type !== 'freeze') return r; let D = ''; try { D = fldD(); } catch (e) {} return r.filter(p => fOk(p.code, p.name, D)); };
  /* 급냉 완료 수: 대상 품목 줄만 */
  const _ts = fldTileStat;
  fldTileStat = function (type) { if (type !== 'freeze') return _ts.apply(this, arguments);
    try { const D = fldD(), g = ccpGet(D + '|freeze'); if (!g || g.skip) return _ts.apply(this, arguments);
      const all = liveRows(g), rs = all.filter(r => fOk(r.code, r.name, D)); if (rs.length === all.length) return _ts.apply(this, arguments);
      if (!rs.length) return { t: '오늘 일지 없음', cls: 'mute' };
      const done = rs.filter(r => fldFilled(r, FS.freeze)).length; let bad = 0; rs.forEach(r => { try { if (ccpRowState('freeze', 'rows', r, D).bad.length) bad++; } catch (e) {} });
      return { t: done + '/' + rs.length + '줄 기록' + (bad ? ' · ⚠ 이탈 ' + bad : ''), cls: bad ? 'bad' : done === rs.length ? 'ok' : 'warn' };
    } catch (e) { return _ts.apply(this, arguments); } };
  /* 「급냉 중 n건」 알림: 대상 품목만 */
  const _nx = fldNext;
  fldNext = function (type) { if (type !== 'freeze') return _nx.apply(this, arguments);
    try { const D = fldD(), g = ccpGet(D + '|freeze'); if (!g || g.skip) return ''; const n = liveRows(g).filter(r => r.t1 && !r.t2 && fOk(r.code, r.name, D)).length; return n ? '급냉 중 ' + n + '건 — 꺼낼 때 기록' : ''; }
    catch (e) { return _nx.apply(this, arguments); } };
  /* 품목 하나가 그 단계를 끝냈는지 (오븐·급냉은 그 품목 줄만, 금속·배합은 하나의 공용 일지라 전체 기준) */
  const itemDone = (t, c, D) => {
    if (t === 'oven' || t === 'freeze') { const g = ccpGet(D + '|' + t); if (!g || g.skip) return false; const rs = liveRows(g).filter(r => r.code === c); if (!rs.length) return false;
      return rs.every(r => fldFilled(r, FS[t])) && !rs.some(r => { try { return ccpRowState(t, 'rows', r, D).bad.length > 0; } catch (e) { return false; } }); }
    try { return fldTileStat(t).cls === 'ok'; } catch (e) { return false; } };
  /* 첫 화면에서 부름: 품목마다 지금 단계 → 「지금 할 차례」 카드 번호들 */
  window.__ccpNowSet = function (steps, use, typesOf, F, nmOf) {
    const S = new Set(); if (!steps || !steps.length) return S;
    if (!steps[0].done) { S.add(0); return S; }
    const D = fldD(), per = {};
    (use || []).forEach(c => { const ts = F.types.filter(t => typesOf(c).includes(t)); const cur = ts.find(t => !itemDone(t, c, D)); if (!cur) return;
      const i = steps.findIndex(s => s.k === cur); if (i >= 0) (per[i] = per[i] || []).push(c); });
    Object.keys(per).forEach(i => S.add(Number(i)));
    if ((use || []).length > 1) Object.keys(per).forEach(i => { const st = steps[i]; let sx = ''; try { sx = fldTileStat(st.k).t || ''; } catch (e) {}
      st.sub = per[i].map(c => nmOf ? nmOf(c) : c).join(', ') + (sx ? ' · ' + sx : ''); });
    if (!S.size) { const q = steps.findIndex(s => !s.done); if (q >= 0) S.add(q); }
    return S; };
  /* 급냉 화면 아래: 대상이 아닌 품목에 들어간 급냉 값이 있으면 보관 안내 한 줄 */
  const st = document.createElement('style');
  st.textContent = '#fld .fccp-note{margin:12px 0 4px;padding:12px 14px;border-radius:12px;background:#F1F3F5;border:2px solid #CED4DA;color:#343A40!important;font-size:16px;font-weight:700;line-height:1.5;word-break:keep-all}#fld .fccp-note b{color:#343A40!important}';
  document.head.appendChild(st);
  const note = () => { try { if (FLD.type !== 'freeze') return ''; const D = fldD(); const hs = hiddenFreeze(D).filter(r => r.t1 || r.v1 || r.t2 || r.v2); if (!hs.length) return '';
      return '<div class="fccp-note">ⓘ 참고: 오븐 제품은 오븐 가열 → 금속검출로 끝나고 급속냉동은 CCP가 아닙니다. 아래 급냉 값은 급냉 일지에 넣지 않고 보관만 합니다. 빼려면 아래 「🧹 품목 정리」를 누르세요.<br>'
        + hs.map(r => '<b>' + esc(fldShort(r.name || r.code)) + '</b> ' + esc((r.t1 || '--:--') + ' ' + (r.v1 ? r.v1 + '℃' : '') + ' → ' + (r.t2 || '--:--') + ' ' + (r.v2 ? r.v2 + '℃' : ''))).join('<br>') + '</div>'; } catch (e) { return ''; } };
  const _mo = fldModeHtml;
  fldModeHtml = function () { const h = _mo.apply(this, arguments); return FLD.type === 'freeze' ? h + note() : h; };
  const _ty = fldTypeHtml;
  fldTypeHtml = function () { const h = _ty.apply(this, arguments); return FLD.type === 'freeze' ? h + note() : h; };
  try { if (FLD.open) fieldRender(); } catch (e) {}
})();


/* ══ CCP 일지 「🧹 품목 정리」 — 잘못 들어간 품목 빼기 · 다시 넣기 v030 · 2026-12-11 (이혜영 상무님 「떠야 되지 않을 게 떠 있을 때 삭제를 할 수가 없는 구조로 되어 있어. 삭제할 수 있게 해 주고 다시 넣을 수도 있게」) ══
   왜 못 지웠나:
   - 줄 「🗑 삭제」 목록(줄 수정·삭제·삽입 v001)은 값이 들어간 줄만 보여 준다 → 값이 없는 빈 줄(잘못 들어온 품목)은 지울 버튼이 없었다.
   - 오븐 시작·종료, 금속 작업 전·후 줄은 🔒 삭제 불가라서 품목 하나를 통째로 뺄 방법이 없었다.
   - 그래서 현장은 다음 단계로 넘어가려고 임시 값을 넣었다(12/11 구운 밀소금빵 급냉).
   고친 것:
   - 오븐·급냉·배합·금속 일지 화면 아래 「🧹 품목 정리」 → 이 일지에 들어 있는 품목 목록(이 공정 대상인지, 값이 있는지 표시).
   - 「🗑 빼기」: 사유를 고르고(잘못 들어간 품목 / 다음 단계가 막혀 임시로 넣은 값 / 같은 품목이 두 번 / 기타) → 실제 값이 들어 있으면 빨간 경고 한 번 더 → 뺌.
     그 품목의 줄 전부(오븐 시작·종료 포함, 금속은 제품 확인 줄·통과량 칸)를 뺀다. 금속 작업 전·후 점검 줄은 모든 품목 공용이라 건드리지 않는다.
   - 「↩ 다시 넣기」: 뺀 품목(이 기능이나 줄 🗑 삭제로 지운 줄)을 원래 값 그대로 되살린다. 다른 기기에 남은 삭제 표시와 부딪히지 않게 새 번호로 넣는다.
   - 기록: 빼기·다시 넣기마다 변경 기록(g.chg + 서버 plog 'ccpchg~')에 누가·언제·어느 기기·사유·원래 값을 남긴다(「📝 고친 기록」에서 보임).
     승인된 일지를 고치면 예전처럼 승인이 풀린다.
   - K-HACCP 자동 작성은 g.rows·g.del만 읽으므로 뺀 줄은 작성되지 않고, 다시 넣은 줄은 작성 대상이 된다. */
(function () {
  if (!window.FIELD_APP || window.__fpm) return;
  const VER = 'v030', BUILT = '2026-12-11 20:55';
  const TYPES = ['oven', 'freeze', 'mix', 'metal'];
  const TN = { oven: '오븐 가열', freeze: '급속냉동', mix: '배합', metal: '금속검출' };
  const VALF = ['time', 'temp', 'min', 'core', 't1', 'v1', 't2', 'v2', 'start', 'kg', 'room', 'end', 'fe', 'sus', 'p', 'fep', 'susp'];
  const META = new Set(['id', 'us', 'fx', 'at', 'mt']);
  const TPL = { oven: { tag: '', time: '', temp: '', min: '', core: '' }, freeze: { t1: '', v1: '', t2: '', v2: '' }, mix: { start: '', kg: '', temp: '', room: '', end: '' }, metal: { kind: 'item', time: '', fe: '', sus: '', p: '', fep: '', susp: '' } };
  const WHY = ['이 공정 대상이 아닌 품목(잘못 들어감)', '다음 단계가 막혀 임시로 넣은 값', '같은 품목이 두 번 들어감', '기타(직접 확인 필요)'];
  const F = () => window.__fxRow || {};
  const sh = n => { try { return fldShort(n || ''); } catch (e) { return String(n || ''); } };
  const nowIso = () => new Date().toISOString();
  const fmtAt = s => { const d = new Date(s); return isNaN(d) ? '' : (d.getMonth() + 1) + '/' + d.getDate() + ' ' + String(d.getHours()).padStart(2, '0') + ':' + String(d.getMinutes()).padStart(2, '0'); };
  const liveRows = g => { const del = new Set((g && g.del) || []); return ((g && g.rows) || []).filter(r => !del.has(r.id)); };
  const keyOf = (type, r) => type === 'mix' ? (r.code || ('mix:' + r.name)) : r.code;
  const rawOf = r => { const o = {}; Object.keys(r || {}).forEach(f => { if (!META.has(f) && r[f] != null && typeof r[f] !== 'object') o[f] = r[f]; }); return o; };
  const hasV = r => VALF.some(f => r && r[f] !== '' && r[f] != null);
  /* 이 일지의 품목 묶음 (금속 작업 전·후 공용 줄은 빼고) */
  const groups = g => { const type = g.type, m = new Map(); const add = (k, name, sec, x) => { if (!k) return; if (!m.has(k)) m.set(k, { key: k, name: name || k, rows: [], pass: [] }); m.get(k)[sec].push(x); };
    liveRows(g).forEach(r => { if (type === 'metal' && r.kind !== 'item' && !r.code) return; add(keyOf(type, r), r.name, 'rows', r); });   /* 금속: 품목별 작업 전·후(코드 있는 줄)는 같이, 공용(코드 없는 줄)은 빼지 않음 */
    if (type === 'metal') { const del = new Set(g.del || []); (g.pass || []).filter(p => !del.has(p.id)).forEach(p => add(p.code, p.name, 'pass', p)); }
    return [...m.values()]; };
  const target = (type, key, name, D) => { if (type === 'mix' || /^mix:/.test(key)) return true; if (type === 'freeze' && window.__ccpFreezeOk) return __ccpFreezeOk(key, name, D);
    const sv = window.__ccpCtxD; window.__ccpCtxD = D; try { return !!ccpOf(prodItem(key) || { code: key, name })[type]; } catch (e) { return true; } finally { window.__ccpCtxD = sv; } };
  /* 뺀 줄(변경 기록의 「삭제」 중 아직 없는 줄, 다시 넣지 않은 것) → 품목 묶음 */
  const deleted = g => { const cur = new Set(((g.rows || []).concat(g.pass || [])).map(x => x.id)); const back = new Set((g.chg || []).filter(e => e.act === '삽입' && e.from).map(e => e.from)); const m = new Map();
    (g.chg || []).forEach(e => { if (!e || e.act !== '삭제' || !e.id || cur.has(e.id) || back.has(e.id) || !(e.raw || e.before)) return; if (g.type === 'metal' && e.sec !== 'pass' && /^(pre|post)$/.test(((e.raw || e.before) || {}).kind || '') && !((e.raw || e.before) || {}).code) return;
      const k = e.grp || e.id; if (!m.has(k)) m.set(k, { key: k, name: e.nm || '', at: e.at, by: e.by, why: e.why || '', items: [] }); m.get(k).items.push(e); });
    return [...m.values()].sort((a, b) => String(b.at).localeCompare(String(a.at))); };
  const unapprove = (g, txt) => { if (!g.apAt) return; g.hist = (g.hist || []).slice(-99); g.hist.push({ at: nowIso(), by: (F().who ? F().who() : ''), f: txt, from: '', to: '', ap: g.apBy || '' }); g.apAt = ''; g.apBy = ''; };
  const commit = g => { try { ccpAutoDev(g); } catch (e) {} try { F().snap && F().snap(g); } catch (e) {} ccpTouch(g); try { save(); } catch (e) {} };

  /* ── 빼기 ── */
  const doDel = (type, key, why, opt) => { opt = opt || {}; const g = fldLog(type); if (!g) return 0; const grp = groups(g).find(x => x.key === key); if (!grp) return 0;
    const X = F(); if (!X.addChg) { toast('기록 기능을 못 찾아 빼지 않았습니다 — 새로고침 후 다시 해 주세요'); return 0; }
    const gid = 'pm' + Date.now().toString(36) + Math.random().toString(36).slice(2, 5), by = opt.by ? { by: opt.by } : {};
    const rs = grp.rows.slice(), ps = grp.pass.slice();
    rs.forEach(r => { const i = g.rows.indexOf(r); if (i >= 0) g.rows.splice(i, 1); });
    ps.forEach(p => { const i = (g.pass || []).indexOf(p); if (i >= 0) g.pass.splice(i, 1); });
    g.del = (g.del || []).concat(rs.map(r => r.id), ps.map(p => p.id)).slice(-300);
    g.pmX = Object.assign({}, g.pmX || {}); g.pmX[key] = { off: 1, at: nowIso() };   /* 뺀 품목: 자동으로 빈 줄을 다시 만들지 않게 */
    unapprove(g, sh(grp.name) + ' 품목 빼기(' + why + ')');
    rs.forEach(r => X.addChg(g, Object.assign({ act: '삭제', id: r.id, nm: sh(r.name), lab: (X.labOf ? X.labOf(type, r) : '') + ' · 품목 빼기 — 사유: ' + why, before: X.pick ? X.pick(r) : rawOf(r), raw: rawOf(r), sec: 'rows', grp: gid, why }, by)));
    ps.forEach(p => X.addChg(g, Object.assign({ act: '삭제', id: p.id, nm: sh(p.name), lab: '통과량 칸(통과 ' + (p.passed || '—') + ') · 품목 빼기 — 사유: ' + why, before: {}, raw: rawOf(p), sec: 'pass', grp: gid, why }, by)));
    commit(g);
    if (FLD.code === key) { FLD.code = ''; FLD.name = ''; FLD.step = 'type'; }
    return rs.length + ps.length; };
  /* ── 다시 넣기 ── */
  const doBack = (type, gkey, opt) => { opt = opt || {}; const g = fldLog(type); if (!g) return 0; const dg = deleted(g).find(x => x.key === gkey); if (!dg) return 0;
    const X = F(); if (!X.addChg) { toast('기록 기능을 못 찾아 넣지 않았습니다 — 새로고침 후 다시 해 주세요'); return 0; }
    const gid = 'pb' + Date.now().toString(36), made = [];
    g.rows = g.rows || []; g.pass = g.pass || []; g.items = g.items || [];
    dg.items.forEach(e => { const src = Object.assign({}, e.raw || e.before || {}); delete src.id;
      if (e.sec === 'pass') { const p = Object.assign({ passed: '', det: '', note: '특이 사항 없음' }, src, { id: 'mp:' + (src.code || '') + ':' + ccpRid() }); g.pass.push(p); made.push(['pass', p, e]); return; }
      const r = Object.assign({}, TPL[type] || {}, src, { id: ccpRid() });
      if (type === 'metal') { if (r.kind === 'pre') g.rows.unshift(r); else if (r.kind === 'post') g.rows.push(r); else { const post = g.rows.findIndex(x => x.kind === 'post'); if (post < 0) g.rows.push(r); else g.rows.splice(post, 0, r); } } else g.rows.push(r);
      r.fx = { ins: 1, at: nowIso() }; made.push(['rows', r, e]);
      if (r.code && !String(r.code).startsWith('mix:') && !g.items.includes(r.code)) g.items.push(r.code); });
    g.pmX = Object.assign({}, g.pmX || {}); made.forEach(([, x]) => { const k = keyOf(type, x); if (k) g.pmX[k] = { off: 0, at: nowIso() }; });
    unapprove(g, sh(dg.name) + ' 품목 다시 넣기');
    made.forEach(([sec, x, e]) => X.addChg(g, Object.assign({ act: '삽입', id: x.id, nm: sh(x.name), lab: (sec === 'pass' ? '통과량 칸' : (X.labOf ? X.labOf(type, x) : '')) + ' · 다시 넣기(' + fmtAt(e.at) + ' 뺀 것)', row: sec === 'pass' ? {} : (X.pick ? X.pick(x) : rawOf(x)), from: e.id, grp: gid }, opt.by ? { by: opt.by } : {})));
    commit(g); return made.length; };
  window.__fpm = { VER, BUILT, groups, deleted, doDel, doBack };
  /* 뺀 품목은 일지 틀 만들기(ccpEnsure→ccpAddItem)가 빈 줄로 되살리지 않게 (예전에는 줄을 지워도 「다시 시작」 규칙이 빈 줄을 곧바로 다시 만들었음) */
  const _addI = ccpAddItem;
  ccpAddItem = function (g, x) { try { const k = x && x.code; if (g && k && g.pmX && g.pmX[k] && g.pmX[k].off) return false; } catch (e) {} return _addI.apply(this, arguments); };
  /* 기기끼리 합칠 때 뺀 표시는 품목마다 나중 것으로 */
  const _mg = ccpMerge;
  ccpMerge = function (a, b) { const out = _mg.apply(this, arguments); try { const A = (a && a.pmX) || {}, B = (b && b.pmX) || {}; const ks = new Set([...Object.keys(A), ...Object.keys(B)]); if (ks.size) { const m = {}; ks.forEach(k => { const x = A[k], y = B[k]; m[k] = !x ? y : !y ? x : (String(y.at) > String(x.at) ? y : x); }); out.pmX = m; } } catch (e) {} return out; };

  /* ── 화면 ── */
  const st = document.createElement('style');
  st.textContent = '#fld .fpm-open{display:block;width:100%;min-height:56px;margin:14px 0 6px;border-radius:12px;border:2px dashed #ADB5BD;background:#F8F9FA;color:#1F2328!important;font-size:17px;font-weight:800;cursor:pointer}'
    + '.fpm-it{display:flex;align-items:center;gap:10px;background:#F6F7F9;border:1px solid #D0D7DE;border-radius:12px;padding:10px 12px;margin:8px 0}.fpm-it.no{background:#FFF8F0;border-color:#FFC078}.fpm-it.gone{background:#F1F3F5;border-style:dashed}'
    + '.fpm-tx{flex:1;min-width:0;word-break:keep-all}.fpm-tx b{display:block;font-size:19px;font-weight:900;color:#1F2328}.fpm-tx small{display:block;font-size:15px;font-weight:700;color:#495057;line-height:1.45}'
    + '.fpm-lb{display:inline-block;font-size:13px;font-weight:900;border-radius:8px;padding:1px 8px;margin:3px 4px 0 0;white-space:nowrap}.fpm-lb.ok{background:#D3F9D8;color:#2B8A3E}.fpm-lb.no{background:#FFE8CC;color:#B35C00}.fpm-lb.v{background:#FFE3E3;color:#C92A2A}.fpm-lb.e{background:#E9ECEF;color:#495057}'
    + '.fpm-it button{flex:none;min-height:56px;min-width:92px;padding:4px 12px;border-radius:12px;font-size:17px;font-weight:900;cursor:pointer;background:#fff}.fpm-it .d{border:2px solid #C62828;color:#C62828}.fpm-it .b{border:2px solid #1864AB;color:#1864AB}'
    + '.fpm-h{font-size:17px;font-weight:900;color:#495057;margin:16px 0 4px}.fpm-why{display:grid;gap:8px;margin:10px 0}.fpm-why button{min-height:56px;border-radius:12px;border:2px solid #CED4DA;background:#fff;font-size:17px;font-weight:800;color:#1F2328;text-align:left;padding:6px 14px;cursor:pointer;word-break:keep-all}'
    + '.fpm-why button.on{border-color:#C62828;background:#FFF5F5;color:#C62828}.fpm-warn{margin:10px 0;padding:12px 14px;border-radius:12px;background:#FFF5F5;border:2px solid #FFA8A8;color:#C92A2A;font-size:17px;font-weight:800;line-height:1.5;word-break:keep-all}'
    + '.fxr-yes[disabled]{background:#E9ECEF!important;color:#868E96!important}.fpm-back{background:#1864AB!important}';
  document.head.appendChild(st);
  const btnHtml = () => TYPES.includes(FLD.type) ? '<button type="button" class="fpm-open" data-fpm="open">🧹 품목 정리 — 잘못 들어간 품목 빼기 · 다시 넣기</button>' : '';
  const _mo = fldModeHtml; fldModeHtml = function () { const h = _mo.apply(this, arguments); try { return h + btnHtml(); } catch (e) { return h; } };
  const _ty = fldTypeHtml; fldTypeHtml = function () { const h = _ty.apply(this, arguments); try { return h + btnHtml(); } catch (e) { return h; } };
  let BG = null, TYPE = '';
  const close = () => { if (BG) BG.remove(); BG = null; };
  const card = (inner, wide) => { close(); BG = document.createElement('div'); BG.className = 'fxr-bg'; BG.innerHTML = '<div class="fxr-card" role="dialog"' + (wide ? ' style="max-width:680px"' : '') + '>' + inner + '</div>'; document.body.appendChild(BG);
    BG.addEventListener('click', ev => { if (ev.target === BG) close(); }); };
  const lineTx = (type, r) => { const X = F(); try { return (X.labOf ? X.labOf(type, r) : '') + ' · ' + (X.valTx ? X.valTx(type, r) : ''); } catch (e) { return ''; } };
  const panel = () => { const type = TYPE, g = fldLog(type), D = fldD(); if (!g) { toast('오늘 ' + (TN[type] || '') + ' 일지가 없습니다'); return; }
    const gs = groups(g), ds = deleted(g);
    const it = gs.map(x => { const tg = target(type, x.key, x.name, D), v = x.rows.some(hasV) || x.pass.some(p => p.det !== '' && p.det != null);
      return '<div class="fpm-it' + (tg ? '' : ' no') + '"><div class="fpm-tx"><b>' + esc(sh(x.name)) + '</b><small>' + (tg ? '<span class="fpm-lb ok">이 공정 대상</span>' : '<span class="fpm-lb no">이 공정 대상 아님</span>')
        + (v ? '<span class="fpm-lb v">값 있음</span>' : '<span class="fpm-lb e">빈 줄</span>') + ' ' + x.rows.length + '줄' + (x.pass.length ? ' · 통과량 칸' : '') + '</small></div>'
        + '<button type="button" class="d" data-fpm="del" data-k="' + esc(x.key) + '">🗑 빼기</button></div>'; }).join('');
    const dd = ds.map(x => '<div class="fpm-it gone"><div class="fpm-tx"><b>' + esc(x.name || x.key) + '</b><small>' + esc(fmtAt(x.at) + ' · ' + (x.by || '') + ' 뺌 · ' + x.items.length + '줄') + (x.why ? '<br>사유: ' + esc(x.why) : '') + '</small></div>'
      + '<button type="button" class="b" data-fpm="back" data-k="' + esc(x.key) + '">↩ 다시 넣기</button></div>').join('');
    card('<h3 class="n">🧹 ' + esc(TN[type] || type) + ' 일지 품목 정리 · ' + esc(D.slice(5).replace('-', '/')) + '</h3>'
      + '<div class="fxr-note" style="margin-top:0">떠 있으면 안 되는 품목은 「🗑 빼기」로 뺍니다. 뺀 품목은 아래 「↩ 다시 넣기」로 원래 값 그대로 되살릴 수 있고, 누가·언제·사유는 고친 기록에 남습니다.' + (type === 'metal' ? '<br>작업 전·작업 후 점검 줄은 모든 품목 공용이라 여기서 빼지 않습니다.' : '') + '</div>'
      + '<div class="fpm-h">지금 들어 있는 품목</div>' + (it || '<div class="fxr-one">들어 있는 품목이 없습니다.</div>')
      + (dd ? '<div class="fpm-h">뺀 품목 (다시 넣을 수 있음)</div>' + dd : '')
      + '<div class="fxr-bts" style="margin-top:14px"><button type="button" class="fxr-no" data-fpm="close">닫기</button></div>', true); };
  let PEND = null;
  const askDel = key => { const type = TYPE, g = fldLog(type), D = fldD(); const x = g && groups(g).find(y => y.key === key); if (!x) return panel();
    const tg = target(type, x.key, x.name, D), v = x.rows.some(hasV) || x.pass.some(p => p.det !== '' && p.det != null); PEND = { key, why: tg ? '' : WHY[0], v, name: x.name };
    const draw = () => card('<h3>「' + esc(sh(x.name)) + '」을(를) ' + esc(TN[type]) + ' 일지에서 뺄까요?</h3>'
      + x.rows.map(r => '<div class="fxr-one">' + esc(lineTx(type, r)) + (r.sg ? ' · ' + esc(r.sg) : '') + '</div>').join('') + (x.pass.length ? '<div class="fxr-one">통과량 칸 · 통과 ' + esc(x.pass[0].passed || '—') + ' · 검출 ' + esc(x.pass[0].det || '—') + '</div>' : '')
      + '<div class="fpm-h">사유를 고르세요</div><div class="fpm-why">' + WHY.map((w, i) => '<button type="button" data-fpm="why" data-i="' + i + '" class="' + (PEND.why === w ? 'on' : '') + '">' + (PEND.why === w ? '✓ ' : '') + esc(w) + '</button>').join('') + '</div>'
      + '<div class="fxr-note">뺀 품목은 화면과 K-HACCP 일지 자료에서 빠집니다. 원래 값·누가·언제·사유는 고친 기록에 남고, 「↩ 다시 넣기」로 되살릴 수 있습니다.</div>'
      + '<div class="fxr-bts"><button type="button" class="fxr-no" data-fpm="panel">취소</button><button type="button" class="fxr-yes" data-fpm="delgo"' + (PEND.why ? '' : ' disabled') + '>🗑 빼기</button></div>');
    PEND.draw = draw; draw(); };
  const warnDel = () => { const type = TYPE; card('<h3>⚠ 실제 값이 들어 있는 줄입니다</h3><div class="fpm-warn">「' + esc(sh(PEND.name)) + '」 ' + esc(TN[type]) + ' 줄에 시각·온도 같은 값이 들어 있습니다.<br>정말 잰 값이면 빼지 말고 「✎ 수정」으로 고쳐 주세요.<br>사유: ' + esc(PEND.why) + '</div>'
      + '<div class="fxr-bts"><button type="button" class="fxr-no" data-fpm="panel">취소</button><button type="button" class="fxr-yes" data-fpm="delok">그래도 빼기</button></div>'); };
  const finishDel = () => { const n = doDel(TYPE, PEND.key, PEND.why); const nm = PEND.name; PEND = null; close(); try { fieldRender(); } catch (e) {} if (n) toast('🗑 ' + sh(nm) + ' — ' + TN[TYPE] + ' 일지에서 뺐습니다 (기록은 남습니다)'); };
  const askBack = key => { const type = TYPE, g = fldLog(type); const x = g && deleted(g).find(y => y.key === key); if (!x) return panel();
    card('<h3 class="n">「' + esc(x.name || key) + '」을(를) 다시 넣을까요?</h3>' + x.items.map(e => '<div class="fxr-one">' + esc(e.lab || '') + '</div>').join('')
      + '<div class="fxr-note">뺐던 줄이 원래 값 그대로 다시 들어갑니다(빈 줄이었으면 빈 줄로). 다시 넣은 것도 고친 기록에 남습니다.</div>'
      + '<div class="fxr-bts"><button type="button" class="fxr-no" data-fpm="panel">취소</button><button type="button" class="fxr-yes fpm-back" data-fpm="backok" data-k="' + esc(key) + '">↩ 다시 넣기</button></div>'); };
  document.addEventListener('click', ev => { const b = ev.target.closest && ev.target.closest('[data-fpm]'); if (!b) return; ev.preventDefault(); ev.stopImmediatePropagation();
    try { if (window.fldBeep) window.fldBeep(); } catch (e) {}
    const a = b.dataset.fpm;
    try {
      if (a === 'open') { TYPE = FLD.type; return panel(); }
      if (a === 'close') return close();
      if (a === 'panel') { PEND = null; return panel(); }
      if (a === 'del') return askDel(b.dataset.k);
      if (a === 'why') { if (PEND) { PEND.why = WHY[+b.dataset.i]; PEND.draw(); } return; }
      if (a === 'delgo') { if (!PEND || !PEND.why) return; return PEND.v ? warnDel() : finishDel(); }
      if (a === 'delok') { if (PEND) finishDel(); return; }
      if (a === 'back') return askBack(b.dataset.k);
      if (a === 'backok') { const n = doBack(TYPE, b.dataset.k); close(); try { fieldRender(); } catch (e) {} if (n) toast('↩ 다시 넣었습니다 (기록이 남습니다)'); return; }
    } catch (e) { close(); toast('처리 중 문제가 생겨 멈췄습니다: ' + e.message); } }, true);
  try { if (FLD.open) fieldRender(); } catch (e) {}
})();


/* v042 (2026-12-18, 상무님 결정 P185): 마늘배합은 CCP 아님 — 배합 단계 이름 「크림배합 · 마늘 기록」, 마늘 설정값 칸에는 한계기준(배합량·품온·작업장) 표시 안 함(kg은 생산작업일지용으로 기록) */
(function () { if (!window.FIELD_APP) return;
  const gar = x => /마늘/.test(String(x || '')) && !/크림|빵|바게트/.test(String(x || ''));
  try { FLD_T.mix.nm = '크림배합 · 마늘 기록'; } catch (e) {}
  try { const _ff2 = fldFieldsFor; fldFieldsFor = function (type, mode) { const a = _ff2.apply(this, arguments); try { if (type === 'mix' && Array.isArray(a) && typeof FLD !== 'undefined') { const g = gar(FLD.code || FLD.name); if (g) return a.map(x => Object.assign({}, x, { lim: '' })); }   /* 크림은 기준 그대로(배합량 10~50kg은 기준서 개정27 확정 전까지 유지) */ } catch (e) {} return a; }; } catch (e) {}
})();

/* ══ 보낸 생산 원격 지우기 v001 · 2026-12-18 10:24 (생산실 앱 v043, 2026-12-18 조조, 이혜영 상무님 「12/17 위에 마늘바게트(한 줄짜리)는 불필요해 삭제해줘」) ══
   - 키오스크 「오늘 이카운트로 보낸 생산」 카드는 그 기기 브라우저(prodS().log)에만 있어 사무실에서 지울 수 없었음.
   - 공유 저장소에 plog 줄 'pvoid~<전송 id>'(note {x:'pvoid', n: JSON {id,d,why,by}})이 오면, 그 전송 기록을 가진 기기가
     「기록 지우기」와 같은 처리(prodTomb + log에서 빼기 + 그날 CCP 다시 맞춤)를 하고, 다른 기기는 공유 사본(pday·slog)을 지운다.
   - 지운 기기는 'pvack~<id>~<기기>' 줄로 「지웠음」을 남김(사무실에서 확인용). 입력 중인 화면은 건드리지 않고, 다음 화면 그리기에서 카드가 사라짐.
   - 이카운트 전표·K-HACCP에는 아무것도 하지 않음(우리 앱 기록만). */
(function () {
  if (window.__pvoid) return; window.__pvoid = { VER: 'v001' };
  const done = () => { try { return JSON.parse(localStorage.getItem('fld_pvoid_done') || '{}'); } catch (e) { return {}; } };
  function apply(id, o) {
    o = o || {}; const P = prodS(); let ch = false, hit = null;
    const en = (P.log || []).find(x => x && (x.id === id || x.cid === id));
    if (en) { hit = { d: en.date, n: (en.lines || []).length }; prodTomb(en); P.log = P.log.filter(x => x !== en); ch = true; }
    else { P.tomb = P.tomb || {}; if (!P.tomb[id]) { P.tomb[id] = o.d || 1; ch = true; } }
    if (P.pday && P.pday[id]) { delete P.pday[id]; ch = true; }
    if (P.slog && P.slog[id]) { delete P.slog[id]; ch = true; }
    if (!ch) return false;
    save(); try { if (o.d || (hit && hit.d)) ccpSyncDate(o.d || hit.d, true); save(); } catch (e) {}
    if (hit) { const D = done(); if (!D[id]) { D[id] = new Date().toISOString(); try { localStorage.setItem('fld_pvoid_done', JSON.stringify(D)); } catch (e) {}
        try { const dev = shareCfg().device || ''; nbQueue({ ts: new Date().toISOString(), week: '', code: 'pvack~' + id + '~' + dev, name: '보낸 생산 원격 지움', kind: 'plog', note: JSON.stringify({ x: 'pvack', n: JSON.stringify({ id, d: hit.d, lines: hit.n, dev, at: new Date().toISOString(), ver: (typeof FHX_VER !== 'undefined' ? FHX_VER : '') }) }) }); } catch (e) {} } }
    setTimeout(() => { try { const a = document.activeElement; if (typeof FLD !== 'undefined' && FLD.open && !(a && /^(INPUT|TEXTAREA|SELECT)$/.test(a.tagName)) && !document.querySelector('.fwarn-bg, dialog[open]')) fieldRender(); } catch (e) {} }, 0);
    return true;
  }
  const _su2 = shareUnwire;
  shareUnwire = function (r) {
    try { const m = r && r.kind === 'plog' && /^pvoid~(.+)$/.exec(String(r.code || '')); if (m && !r.del) { let o = {}; try { o = JSON.parse((JSON.parse(r.note || '{}') || {}).n || '{}') || {}; } catch (e) {} apply(m[1], o); return r; } } catch (e) {}
    return _su2(r); };
  window.__pvoid.apply = apply;
  /* 옛 판이 지우기 요청 줄을 먼저 받아 넘겨 버린 경우 대비: 켤 때 한 번 최근 3일 요청을 다시 받아 적용 */
  setTimeout(() => { try { if (!shareOn()) return; shareApi({ action: 'pull', since: new Date(Date.now() - 3 * 864e5).toISOString() }).then(j => {
      (j && j.rows || []).forEach(r => { try { const m = r && r.kind === 'plog' && !r.del && /^pvoid~(.+)$/.exec(String(r.code || '')); if (!m) return; let o = {}; try { o = JSON.parse((JSON.parse(r.note || '{}') || {}).n || '{}') || {}; } catch (e) {} apply(m[1], o); } catch (e) {} }); }).catch(() => {}); } catch (e) {} }, 12000);
})();

/* ══ v051 생산량 화면: 이미 보낸 품목은 다시 「수량 넣기」로 부르지 않음 (2026-12-28 조조, 이혜영 상무님 「앞에서 이미 몽블랑 박스·비상품·낱개를 다 입력했는데 마지막 '오늘 작업 중·담은 품목'에서 B상품 몽블랑 1개짜리 수량을 넣으라고 나와 — 불필요하니 나오지 않게」) ══
   - 원인: 「오늘 작업 중·담은 품목」 묶음의 카드는 지금 담은 것(on)만 끝난 것으로 보고, 이카운트로 보낸 뒤 비어 있는 담기 목록 때문에 묶음 첫 카드(비상품)에 「👆 수량 넣기」가 붙었음.
   - 오늘 이미 보낸 품목(이 기기 기록 + 다른 기기 공유 사본 = ccpProdByDate의 ec)과, 같은 묶음(박스·낱개·비상품) 중 하나라도 오늘 보낸 품목은 초록 「✓ 오늘 보냄 n 단위」로 바꾸고 「수량 넣기」 안내를 빼서 아직 안 보낸 다음 품목으로 옮김. 다 보냈으면 안내 없음.
   - 카드는 그대로 누를 수 있음(더 만든 것만 추가할 때 — 수량 화면에 「오늘 이미 보냄」이 그대로 보임). 담기·이카운트로 보내는 값은 바꾸지 않음(표시·안내만).
   - 첫 화면 「생산량 입력」 완료 표시도 다른 기기에서 보낸 생산을 셈(__fldSharedSentN). */
(function () {
  if (!window.FIELD_APP) return;
  const st = document.createElement('style');
  st.textContent = '#fld .ft.fsent{background:linear-gradient(180deg,#F1FBF3,#DDF5E3)!important;border-color:#8CD3A0!important}#fld .ft.fsent small.fsent-t{color:#2B8A3E!important;font-weight:800}';
  document.head.appendChild(st);
  const byD = D => { try { return ccpProdByDate()[D] || {}; } catch (e) { return {}; } };
  const sentQ = (b, c) => { const x = b[c]; return x && Number(x.ec) > 0 ? Number(x.ec) : 0; };
  const famSent = (b, c) => { if (sentQ(b, c)) return true; try { const F = prodFamily(prodItem(c)); return !!(F && [F.B, F.E, F.N].some(u => u && sentQ(b, u.code))); } catch (e) { return false; } };
  window.__fldSharedSentN = D => { try { const P = prodS(), ks = new Set(); Object.entries(P.pday || {}).forEach(([k, e]) => { if (e && e.d === D && (e.l || []).some(x => Number(x[1]) > 0)) ks.add(e.cid || k); }); Object.entries(P.slog || {}).forEach(([k, e]) => { if (e && e.d === D && (e.l || []).some(x => Number(x[1]) > 0)) ks.add(e.cid || k); }); return ks.size; } catch (e) { return 0; } };
  window.__fldSentDone = c => famSent(byD(fldD()), c);
  const fix = () => { const body = document.querySelector('#fld .fld-body'); if (!body) return; const D = fldD(), b = byD(D); if (!Object.keys(b).some(c => sentQ(b, c))) return;
    const P = prodS(), dr = P.draft && P.draft.date === D ? (P.draft.lines || []) : []; const inDr = c => dr.some(x => x.code === c && Number(x.qty) > 0);
    let moved = false;
    const tg = (() => { const t = body.querySelector('.fld-gh.top'); return t && t.nextElementSibling; })();
    body.querySelectorAll('[data-f="qtygo"]').forEach(el => { const c = el.dataset.c; if (!c || inDr(c)) return; if (tg && tg.contains(el) ? !famSent(b, c) : !sentQ(b, c)) return;   /* 같은 묶음 표시는 「오늘 작업 중·담은 품목」 안에서만 */
      el.classList.add('fsent'); el.classList.remove('today'); const it = prodItem(c) || {}, q = sentQ(b, c);
      const txt = q ? '✓ 오늘 보냄 ' + fmt(Math.round(q * 1000) / 1000) + ' ' + (it.unit || '') : '✓ 묶음으로 함께 보냄';
      const sm = [...el.querySelectorAll('small')].find(s => /오늘 작업 중/.test(s.textContent));
      if (sm) { sm.textContent = txt; sm.classList.add('fsent-t'); } else if (!el.querySelector('.fsent-t')) { const nb = el.querySelector('b'); const h = '<small class="fsent-t">' + esc(txt) + '</small>'; if (nb) nb.insertAdjacentHTML('afterend', h); else el.insertAdjacentHTML('beforeend', h); }
      if (el.classList.contains('fnow')) { el.classList.remove('fnow'); el.querySelectorAll('.fpress').forEach(x => x.remove()); moved = true; } });
    if (moved && !body.querySelector('[data-f="qtysend"]')) { const top = body.querySelector('.fld-gh.top'), g = top && top.nextElementSibling;
      const t = g && [...g.querySelectorAll('.ft')].find(x => !x.classList.contains('on') && !x.classList.contains('fsent'));
      if (t) { t.classList.add('fnow'); (t.querySelector('.t') || t).insertAdjacentHTML('beforeend', '<span class="fpress">👆 수량 넣기</span>'); } } };
  const _r = fieldRender;
  fieldRender = function () { const r = _r.apply(this, arguments); try { if (FLD.step === 'qty') fix(); } catch (e) {} return r; };
})();
