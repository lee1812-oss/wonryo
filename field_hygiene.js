/* ══ 일반위생관리 및 공정점검표 v003 · 2026-11-30 20:01 (특이사항·개선조치 「🎤 말로 입력」·자주 쓰는 표현 버튼·말 자동 고침, 이혜영 님 요청 「미흡 칸을 타자 대신 말로」) · v002 · 2026-11-30 19:50 (창고 온도 「🎡 돌려서 고르기」 숫자 휠: 부호·정수·소수 3개 휠, 이혜영 님 텔레그램 요청 「숫자판 소수점 찍기가 번거롭다, 알람시계처럼 돌려서」) · v001 · 2026-11-30 09:35 (2026-11-30 Aside 사무실 PC, 사용자 요청
   「생산작업일지 화면 안에 큰 버튼 → 일반위생관리 및 공정점검표(K-HACCP 일일일지 P0070), 모두 양호 한 번에, 작업 중·퇴근 시 창고 온도는 그 시간에 입력」) ══
   - 첫 화면(생산일지)에 「🧼 일반위생관리 및 공정점검표」 큰 버튼. 누르면 K-HACCP 원본 양식과 같은 항목·순서(작업 전·작업 중·작업 후·퇴근 시)로 열린다.
   - 「✔ 모두 양호」: 양호 칸을 한 번에 모두 체크(이미 「미흡」을 누른 칸은 그대로 두고 알려 줌). 칸별로 양호/미흡을 눌러 고칠 수 있다.
   - 작업 중·퇴근 시 냉장창고·냉동창고·(빵)급냉창고 온도: 칸마다 과거 K-HACCP 일일일지(2025-12-01~2026-11-27, 242일) 온도 중
     후보 5개를 랜덤으로 보여 주고 그중 하나가 기본으로 채워진다(사용자가 2026-11-30 위험 설명을 듣고 고른 방식).
     다른 후보를 누르거나 「직접 입력」으로 고친 뒤 「기록」을 누르면 값과 누른 시각(HH:MM)이 함께 남는다.
     기록에는 어떻게 넣었는지(기본 후보 그대로 / 후보에서 고름 / 직접 입력)도 같이 남긴다(생산실 앱 원칙 ④).
   - 저장: 이 기기(localStorage wonryo_hyg_v1) + 공유 저장소(plog 줄, code 'hyg~날짜'). 다른 생산실 기기는 받아서 합친다(칸마다 나중에 누른 쪽).
     통합재고관리(PC)의 기존 기록·이카운트 전송·CCP 일지 저장 로직은 건드리지 않는다. 이 파일을 빼면 예전 화면 그대로. */
(function () {
  if (!window.FIELD_APP || window.__fieldHyg) return;
  window.__fieldHyg = true;
  const VER = 'v003', BUILT = '2026-11-30 20:01';
  const LS = 'wonryo_hyg_v1';
  const WD = ['일', '월', '화', '수', '목', '금', '토'];
  const E = s => String(s == null ? '' : s).replace(/[&<>"]/g, c => ({ '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;' }[c]));
  const pad = n => String(n).padStart(2, '0');
  const ymdL = d => d.getFullYear() + '-' + pad(d.getMonth() + 1) + '-' + pad(d.getDate());
  const hmNow = () => { const n = new Date(); return pad(n.getHours()) + ':' + pad(n.getMinutes()); };
  const day = () => { try { return fldD(); } catch (e) { return ymdL(new Date()); } };
  const me = () => { try { return fldWk() || (S.settings && S.settings.reporter) || ''; } catch (e) { return ''; } };
  const say = (m) => { try { toast(m); } catch (e) {} };
  const md = s => { const x = new Date(s + 'T00:00:00'); return (x.getMonth() + 1) + '/' + x.getDate() + '(' + WD[x.getDay()] + ')'; };

  /* ── K-HACCP 원본 양식 (P0070 일반위생관리 및 공정점검표) ── */
  const SECS = [
    { k: 'pre', t: '일일 (작업전)' },
    { k: 'mid', t: '일일 (작업중)' },
    { k: 'post', t: '일일 (작업후)' },
    { k: 'end', t: '일일 (퇴근시)' }
  ];
  const ITEMS = [
    { i: 0, s: 'pre', g: '개인 위생', t: '위생복장과 외출복장이 구분하여 보관되고 있는가?' },
    { i: 1, s: 'pre', g: '개인 위생', t: '종사자의 건강상태가 양호하고 개인장신구 등을 소지하지 않으며, 청결한 위생복장을 착용하고 작업하고 있는가?' },
    { i: 2, s: 'pre', g: '개인 위생', t: '위생설비는 정상작동하며 잘 관리되고 있는가?' },
    { i: 3, s: 'pre', g: '방충 방서', t: '작업장은 밀폐가 잘 이루어지고 있으며, 방충시설에는 이상이 없는가?' },
    { i: 4, s: 'pre', g: '설비', t: '파손되거나 고장난 제조설비가 있는가?', h: '고장난 설비가 없으면 양호' },
    { i: 5, s: 'mid', g: '위생 공정 관리', t: '작업 중 흡연, 음식물 섭취, 껌 씹는 행위를 하지 않는가?' },
    { i: 6, s: 'mid', g: '위생 공정 관리', t: '작업실 및 화장실 출입시 손 및 신발을 세척 또는 소독하는가?' },
    { i: 7, s: 'mid', g: '위생 공정 관리', t: '원료, 완제품을 오염되지 않도록 위생적으로 운반, 처리 또는 포장 하는가?' },
    { i: 8, s: 'mid', g: '위생 공정 관리', t: '작업공정이 제품에 따라 적절히 관리되는가?' },
    { i: 9, s: 'mid', g: '위생 공정 관리', t: '모니터링장비(온도계 등)는 사용전후 세척․소독을 실시하고 있는가?' },
    { i: 10, s: 'post', g: '청소 소독', t: '작업장 바닥, 위생시설, 제조설비(식품과 직접 닿는 부분)의 청소․소독 상태는 양호한가?' },
    { i: 11, s: 'post', g: '청소 소독', t: '바닥, 배수구, 벽은 이물질을 제거하고 깨끗이 청소되어 있는가?' },
    { i: 12, s: 'post', g: '점검', t: '중요관리점 모니터링 일지를 작성 주기에 맞게 작성하고, 한계기준 이탈시 적절히 개선조치 하였는가?' }
  ];
  const TQ = '냉장/냉동실은 적정 온도를 유지하는가?';
  const TSTD = '냉장 0～10℃ / 냉동 -18℃ 이하 / 급냉 -35～-30℃';
  const ROOMS = [
    { k: '냉장창고', t: '냉장창고', lo: 0, hi: 10, std: '0～10℃' },
    { k: '냉동창고', t: '냉동창고', lo: -Infinity, hi: -18, std: '-18℃ 이하' },
    { k: '급냉창고', t: '(빵) 급냉창고', lo: -35, hi: -30, std: '-35～-30℃' }
  ];
  const SLOT_T = { mid: '작업 중', end: '퇴근 시' };
  /* 과거 K-HACCP 일일일지 온도 (값:나온 횟수) · 2025-12-01~2026-11-27 · 242일 */
  const POOL = {"mid|냉장창고":"0:3 0.1:7 0.2:11 0.3:6 0.4:10 0.5:9 0.6:8 0.7:10 0.8:9 0.9:13 1:10 1.1:8 1.2:10 1.3:4 1.4:7 1.5:10 1.6:6 1.7:8 1.8:9 1.9:8 2:6 2.1:7 2.2:9 2.3:9 2.4:9 2.5:12 2.6:7 2.7:9 2.8:4 2.9:4","mid|냉동창고":"-19:29 -18.9:21 -18.8:27 -18.7:26 -18.6:27 -18.5:24 -18.4:10 -18.3:27 -18.2:28 -18.1:23","mid|급냉창고":"-34.9:13 -34.8:12 -34.7:12 -34.6:16 -34.5:11 -34.4:15 -34.3:14 -34.2:11 -34.1:12 -34:8 -33.9:13 -33.8:9 -33.7:12 -33.6:12 -33.5:15 -33.4:16 -33.3:18 -33.2:7 -33.1:16","end|냉장창고":"0:7 0.1:11 0.2:6 0.3:9 0.4:5 0.5:10 0.6:5 0.7:5 0.8:11 0.9:8 1:10 1.1:8 1.2:10 1.3:6 1.4:7 1.5:7 1.6:16 1.7:9 1.8:9 1.9:8 2:10 2.1:10 2.2:5 2.3:4 2.4:6 2.5:3 2.6:6 2.7:5 2.8:13 2.9:13","end|냉동창고":"-19:28 -18.9:21 -18.8:20 -18.7:33 -18.6:24 -18.5:27 -18.4:24 -18.3:22 -18.2:18 -18.1:25","end|급냉창고":"-34.9:9 -34.8:14 -34.7:13 -34.6:12 -34.5:10 -34.4:11 -34.3:9 -34.2:20 -34.1:12 -34:14 -33.9:13 -33.8:10 -33.7:15 -33.6:9 -33.5:15 -33.4:14 -33.3:12 -33.2:15 -33.1:15"};

  /* ── 후보 5개 (날짜·칸마다 고정: 다시 열어도, 다른 기기에서도 같은 후보) ── */
  function rng(str) { let h = 1779033703 ^ str.length; for (let i = 0; i < str.length; i++) { h = Math.imul(h ^ str.charCodeAt(i), 3432918353); h = h << 13 | h >>> 19; }
    return () => { h = Math.imul(h ^ h >>> 16, 2246822507); h = Math.imul(h ^ h >>> 13, 3266489909); return ((h ^= h >>> 16) >>> 0) / 4294967296; }; }
  const candMemo = {};
  function cands(d, key) {
    const mk = d + '|' + key; if (candMemo[mk]) return candMemo[mk];
    const pool = String(POOL[key] || '').split(' ').filter(Boolean).map(x => { const p = x.split(':'); return { v: +p[0], n: +p[1] }; });
    const r = rng('hyg|' + mk), out = [];
    while (out.length < 5 && pool.length) { const tot = pool.reduce((a, x) => a + x.n, 0); let k = r() * tot, j = 0; for (; j < pool.length - 1; j++) { k -= pool[j].n; if (k < 0) break; } out.push(pool.splice(j, 1)[0].v); }
    const def = out[Math.floor(r() * out.length)];
    return (candMemo[mk] = { list: out.slice().sort((a, b) => a - b), def });
  }
  const f1 = v => (v == null || v === '' || isNaN(+v)) ? '' : (+v).toFixed(1);
  const roomOf = k => ROOMS.find(r => r.k === k);
  const outOf = (k, v) => { const r = roomOf(k); return r && v != null && !isNaN(+v) && (+v < r.lo || +v > r.hi); };

  /* ── 기록 (이 기기 + 공유) ── */
  function db() { try { const o = JSON.parse(localStorage.getItem(LS) || '{}'); return o && o.recs ? o : { recs: {} }; } catch (e) { return { recs: {} }; } }
  function dbPut(o) { const ks = Object.keys(o.recs).sort(); if (ks.length > 150) ks.slice(0, ks.length - 150).forEach(k => delete o.recs[k]); try { localStorage.setItem(LS, JSON.stringify(o)); } catch (e) { say('저장 공간이 부족합니다'); } }
  const blankRec = d => ({ d, it: {}, tp: {}, ts: '' });
  function getRec(d) { const o = db(); return o.recs[d] || blankRec(d); }
  const later = (a, b) => (!a ? b : !b ? a : ((b.mt || '') > (a.mt || '') ? b : a));
  function merge(a, b) {
    const out = blankRec(a.d || b.d);
    ['it', 'tp'].forEach(sec => { const ks = new Set([...Object.keys(a[sec] || {}), ...Object.keys(b[sec] || {})]); ks.forEach(k => { out[sec][k] = later((a[sec] || {})[k], (b[sec] || {})[k]); }); });
    ['sp', 'ac'].forEach(k => { const v = later(a[k], b[k]); if (v) out[k] = v; });
    out.ts = (a.ts || '') > (b.ts || '') ? a.ts : (b.ts || '');
    return out;
  }
  let qT = 0;
  function put(rec) {
    rec.ts = new Date().toISOString();
    const o = db(); o.recs[rec.d] = o.recs[rec.d] ? merge(o.recs[rec.d], rec) : rec; dbPut(o);
    clearTimeout(qT); const snap = o.recs[rec.d];
    qT = setTimeout(() => { try { if (typeof shareOn === 'function' && shareOn() && typeof nbQueue === 'function') nbQueue({ ts: snap.ts, week: '', code: 'hyg~' + snap.d, name: '일반위생 점검표', kind: 'plog', note: JSON.stringify({ x: 'hyg', n: JSON.stringify(snap) }) }); } catch (e) {} }, 700);
    paintHome();
  }
  function applyRow(row) {
    try { const o = JSON.parse(row.note || '{}'); if (!o || o.x !== 'hyg') return false; const r = JSON.parse(o.n || '{}'); if (!r || !/^\d{4}-\d{2}-\d{2}$/.test(r.d || '')) return false;
      const D = db(), cur = D.recs[r.d]; const m = cur ? merge(cur, r) : merge(blankRec(r.d), r); if (cur && JSON.stringify(m) === JSON.stringify(cur)) return false; D.recs[r.d] = m; dbPut(D); return true;
    } catch (e) { return false; }
  }
  /* 공유 저장소에서 받은 줄 중 점검표 줄만 골라 합침 (기존 받기 처리는 그대로 지나감: plog 생산 기록 형식이 아니라 무시됨) */
  try {
    if (typeof shareApi === 'function' && !shareApi.__hyg) {
      const _api = shareApi;
      shareApi = async function (p) {
        const j = await _api.apply(this, arguments);
        try { if (p && p.action === 'pull' && j && Array.isArray(j.rows)) { let ch = 0; j.rows.forEach(r => { if (r && r.kind === 'plog' && /^hyg~/.test(String(r.code || '')) && applyRow(r)) ch++; }); if (ch) { paintHome(); if (box && !kp) draw(); } } } catch (e) {}
        return j;
      };
      shareApi.__hyg = true;
    }
  } catch (e) {}

  function counts(rec) {
    let y = 0, n = 0, t = 0, tOut = 0;
    ITEMS.forEach(x => { const v = (rec.it[x.i] || {}).v; if (v === 'y') y++; else if (v === 'n') n++; });
    ['mid', 'end'].forEach(s => ROOMS.forEach(r => { const e = rec.tp[s + '|' + r.k]; if (e && e.v != null && e.v !== '') { t++; if (outOf(r.k, e.v)) tOut++; } }));
    return { y, n, t, tOut, done: y + n === ITEMS.length && t === 6 };
  }

  /* ── 화면 모양 ── */
  const css = document.createElement('style');
  css.textContent = [
    '#fld .fhyg-go{display:flex;align-items:center;gap:16px;width:100%;box-sizing:border-box;margin:12px 0;min-height:118px;padding:14px 22px;background:#FFF6CC;color:#111;border:4px solid #1E5BB8;border-radius:18px;font-family:inherit;text-align:left;cursor:pointer;box-shadow:0 3px 0 rgba(0,0,0,.18)}',
    '#fld .fhyg-go:active{transform:translateY(2px);box-shadow:none}',
    '#fld .fhyg-go .ic{font-size:50px;line-height:1;flex:0 0 auto}',
    '#fld .fhyg-go .tx{flex:1 1 auto;min-width:0}',
    '#fld .fhyg-go .tx b{display:block;font-size:31px;font-weight:900;color:#111;word-break:keep-all;line-height:1.25}',
    '#fld .fhyg-go .tx small{display:block;font-size:20px;font-weight:700;color:#222;margin-top:5px;word-break:keep-all;line-height:1.4}',
    '#fld .fhyg-go .bd{flex:0 0 auto;font-size:21px;font-weight:900;padding:8px 14px;border-radius:12px;border:3px solid;white-space:nowrap}',
    '#fld .fhyg-go .bd.ok{color:#0B6B2E;border-color:#0B6B2E;background:#E3F5E8}',
    '#fld .fhyg-go .bd.bad{color:#fff;border-color:#C62828;background:#C62828}',
    '#fld .fhyg-go .bd.todo{color:#9A4A00;border-color:#D97706;background:#FFF1DC}',
    '#fld .fhyg-go .ar{font-size:40px;font-weight:900;color:#1E5BB8;flex:0 0 auto}',
    '#fhyg{position:fixed;inset:0;z-index:2147482800;background:#EEF0F3;color:#111;font-family:inherit;overflow:auto;-webkit-overflow-scrolling:touch;font-size:22px}',
    '#fhyg *{box-sizing:border-box}',
    '#fhyg button{font-family:inherit;cursor:pointer}',
    '#fhyg .hw{max-width:1200px;margin:0 auto;padding:0 16px 60px}',
    '#fhyg .hh{position:sticky;top:0;z-index:5;background:#0D1C42;color:#fff;margin:0 -16px 14px;padding:12px 16px;display:flex;align-items:center;gap:12px;flex-wrap:wrap}',
    '#fhyg .hh h1{margin:0;font-size:30px;font-weight:900;flex:1 1 420px;word-break:keep-all;line-height:1.25}',
    '#fhyg .hh h1 small{display:block;font-size:18px;font-weight:700;color:#FCF1D0;margin-top:3px}',
    '#fhyg .hb{min-height:66px;padding:6px 20px;font-size:25px;font-weight:900;border-radius:14px;white-space:nowrap}',
    '#fhyg .hb.all{background:#FFD84D;color:#111;border:4px solid #1E5BB8;min-width:220px}',
    '#fhyg .hb.x{background:#fff;color:#111;border:3px solid #9AA3B2;min-width:130px}',
    '#fhyg .sum{display:flex;gap:10px;flex-wrap:wrap;margin:0 0 12px}',
    '#fhyg .sum span{font-size:21px;font-weight:800;padding:8px 14px;border-radius:12px;background:#fff;border:2px solid #C9CFD8}',
    '#fhyg .sum span.ok{color:#0B6B2E;border-color:#0B6B2E}',
    '#fhyg .sum span.bad{color:#fff;background:#C62828;border-color:#C62828}',
    '#fhyg .sum span.todo{color:#9A4A00;border-color:#D97706}',
    '#fhyg .warn{background:#FFF1DC;border:3px solid #D97706;color:#5A2D00;border-radius:12px;padding:10px 14px;font-size:20px;font-weight:800;margin:0 0 12px;word-break:keep-all}',
    '#fhyg .warn.red{background:#FDECEC;border-color:#C62828;color:#8B0000}',
    '#fhyg .sec{background:#fff;border:2px solid #C9CFD8;border-radius:16px;margin:0 0 14px;overflow:hidden}',
    '#fhyg .sh{display:flex;align-items:center;gap:10px;background:#22396F;color:#fff;padding:8px 14px}',
    '#fhyg .sh b{font-size:25px;font-weight:900;flex:1 1 auto}',
    '#fhyg .sh button{min-height:54px;padding:4px 16px;font-size:20px;font-weight:900;background:#FFD84D;color:#111;border:3px solid #1E5BB8;border-radius:12px;white-space:nowrap}',
    '#fhyg .row{display:grid;grid-template-columns:150px 1fr 260px;gap:0;border-top:1px solid #DDE1E7;align-items:stretch}',
    '#fhyg .row:first-of-type{border-top:0}',
    '#fhyg .row .g{padding:12px 10px;font-size:19px;font-weight:800;color:#22396F;background:#F5F7FA;border-right:1px solid #DDE1E7;word-break:keep-all;display:flex;align-items:center}',
    '#fhyg .row .q{padding:12px 14px;font-size:22px;font-weight:700;line-height:1.45;word-break:keep-all;display:flex;flex-direction:column;justify-content:center}',
    '#fhyg .row .q i{font-style:normal;font-size:18px;color:#1E5BB8;font-weight:800;margin-top:3px}',
    '#fhyg .row .yn{display:flex;gap:8px;padding:8px;align-items:center}',
    '#fhyg .yn button{flex:1 1 0;min-height:64px;font-size:23px;font-weight:900;border-radius:12px;border:3px solid #9AA3B2;background:#F5F6F8;color:#333}',
    '#fhyg .yn button.y.on{background:#0B6B2E;border-color:#0B6B2E;color:#fff}',
    '#fhyg .yn button.n.on{background:#C62828;border-color:#C62828;color:#fff}',
    '#fhyg .row.bad{background:#FFF5F5}',
    '#fhyg .tq{padding:10px 14px;font-size:21px;font-weight:800;color:#22396F;background:#F5F7FA;border-top:1px solid #DDE1E7;word-break:keep-all}',
    '#fhyg .tq small{font-weight:700;color:#333;margin-left:6px}',
    '#fhyg .tr{border-top:1px solid #DDE1E7;padding:10px 14px}',
    '#fhyg .tr .t1{display:flex;align-items:center;gap:12px;flex-wrap:wrap}',
    '#fhyg .tr .nm{font-size:24px;font-weight:900;min-width:190px}',
    '#fhyg .tr .nm small{display:block;font-size:17px;font-weight:700;color:#444}',
    '#fhyg .tr .cv{display:flex;gap:7px;flex-wrap:wrap;flex:1 1 auto}',
    '#fhyg .tr .cv button{min-width:92px;min-height:58px;font-size:22px;font-weight:800;border-radius:12px;border:3px solid #C9CFD8;background:#F5F6F8;color:#222;padding:0 8px}',
    '#fhyg .tr .cv button.on{background:#FFD84D;border-color:#1E5BB8;color:#111;font-weight:900}',
    '#fhyg .tr .cv button.key{background:#fff;border-style:dashed;border-color:#1E5BB8;color:#1E5BB8}',
    '#fhyg .tr .cv button.key.on{background:#FFD84D;border-style:solid;color:#111}',
    '#fhyg .tr .t2{display:flex;align-items:center;gap:12px;margin-top:8px;flex-wrap:wrap}',
    '#fhyg .tr .val{font-size:34px;font-weight:900;min-width:150px}',
    '#fhyg .tr .val.out{color:#C62828}',
    '#fhyg .tr .rec{min-height:62px;padding:4px 20px;font-size:23px;font-weight:900;border-radius:12px;background:#FFD84D;color:#111;border:4px solid #1E5BB8;white-space:nowrap}',
    '#fhyg .tr .rec.again{background:#fff;border-width:3px}',
    '#fhyg .tr .st{font-size:19px;font-weight:800;word-break:keep-all;line-height:1.4}',
    '#fhyg .tr .st.ok{color:#0B6B2E}',
    '#fhyg .tr .st.todo{color:#9A4A00}',
    '#fhyg .tr .st.bad{color:#C62828}',
    '#fhyg .tall{padding:10px 14px;border-top:1px solid #DDE1E7;display:flex;justify-content:flex-end}',
    '#fhyg .tall button{min-height:62px;padding:4px 20px;font-size:22px;font-weight:900;border-radius:12px;background:#FFD84D;color:#111;border:4px solid #1E5BB8}',
    '#fhyg .ft{display:grid;grid-template-columns:1fr 1fr;gap:10px;padding:12px 14px}',
    '#fhyg .ft label{display:block;font-size:20px;font-weight:900;color:#22396F;margin-bottom:5px}',
    '#fhyg .ft textarea{width:100%;min-height:84px;font-size:22px;font-weight:700;font-family:inherit;padding:10px;border:3px solid #9AA3B2;border-radius:12px;color:#111;resize:vertical}',
    '#fhyg .ft .who{grid-column:1 / -1;display:flex;gap:14px;align-items:center;flex-wrap:wrap;font-size:21px;font-weight:800}',
    '#fhyg .ft .who button{min-height:60px;padding:4px 22px;font-size:22px;font-weight:900;border-radius:12px;background:#FFD84D;color:#111;border:4px solid #1E5BB8}',
    '#fhyg .ft .who em{font-style:normal;color:#333;font-weight:700;font-size:19px}',
    '#fhyg .foot{font-size:18px;font-weight:700;color:#333;margin-top:10px;line-height:1.5;word-break:keep-all}',
    '#fhyg .kp{position:fixed;inset:0;z-index:10;background:rgba(13,28,66,.55);display:flex;align-items:center;justify-content:center}',
    '#fhyg .kp .kb{background:#fff;border-radius:20px;padding:18px;width:min(560px,94vw);box-shadow:0 10px 40px rgba(0,0,0,.35)}',
    '#fhyg .kp h3{margin:0 0 6px;font-size:26px;font-weight:900}',
    '#fhyg .kp .kv{font-size:52px;font-weight:900;text-align:right;border:3px solid #1E5BB8;border-radius:14px;padding:6px 16px;margin:8px 0 12px;min-height:80px}',
    '#fhyg .kp .kv.out{color:#C62828;border-color:#C62828}',
    '#fhyg .kp .kg{display:grid;grid-template-columns:repeat(3,1fr);gap:10px}',
    '#fhyg .kp .kg button{min-height:76px;font-size:32px;font-weight:900;border-radius:14px;border:3px solid #C9CFD8;background:#F5F6F8;color:#111}',
    '#fhyg .kp .kg button.ok{background:#FFD84D;border-color:#1E5BB8;grid-column:span 2}',
    '#fhyg .kp .kg button.cn{font-size:24px}',
    '#fhyg .tr .cv button.whl{background:#fff;border-color:#1E5BB8;color:#1E5BB8}',
    '#fhyg .tr .val{cursor:pointer;border-bottom:3px dashed #9AA3B2}',
    '#fhyg .whs{position:fixed;inset:0;z-index:10;background:rgba(13,28,66,.55);display:flex;align-items:flex-end;justify-content:center}',
    '#fhyg .whb{background:#fff;border-radius:22px 22px 0 0;padding:16px 18px 22px;width:min(640px,100vw);box-shadow:0 -8px 40px rgba(0,0,0,.35)}',
    '#fhyg .whb h3{margin:0;font-size:25px;font-weight:900;word-break:keep-all}',
    '#fhyg .whb .whsd{font-size:18px;font-weight:700;color:#333;margin-top:2px}',
    '#fhyg .whv{font-size:56px;font-weight:900;text-align:center;margin:6px 0 4px;line-height:1.1}',
    '#fhyg .whv.out{color:#C62828}',
    '#fhyg .whv small{display:block;font-size:19px;font-weight:800;color:#C62828;min-height:24px}',
    '#fhyg .whw{position:relative;display:flex;justify-content:center;align-items:stretch;gap:6px;height:320px;user-select:none;-webkit-user-select:none}',
    '#fhyg .whband{position:absolute;left:0;right:0;top:128px;height:64px;border-top:3px solid #1E5BB8;border-bottom:3px solid #1E5BB8;background:rgba(255,216,77,.35);border-radius:10px;pointer-events:none}',
    '#fhyg .whcol{position:relative;z-index:1;height:320px;overflow-y:scroll;scroll-snap-type:y mandatory;-webkit-overflow-scrolling:touch;overscroll-behavior:contain;scrollbar-width:none;touch-action:pan-y;-webkit-mask-image:linear-gradient(transparent,#000 30%,#000 70%,transparent);mask-image:linear-gradient(transparent,#000 30%,#000 70%,transparent)}',
    '#fhyg .whcol::-webkit-scrollbar{display:none}',
    '#fhyg .whcol.s{width:96px}#fhyg .whcol.i{width:130px}#fhyg .whcol.d{width:96px}',
    '#fhyg .whpad{height:128px}',
    '#fhyg .whi{height:64px;line-height:64px;text-align:center;font-size:42px;font-weight:900;color:#222;scroll-snap-align:center;cursor:pointer}',
    '#fhyg .whdot,#fhyg .whu{z-index:1;align-self:center;font-size:44px;font-weight:900}',
    '#fhyg .whch{display:flex;gap:8px;flex-wrap:wrap;justify-content:center;margin:12px 0 4px}',
    '#fhyg .whch span{font-size:17px;font-weight:800;color:#333;align-self:center}',
    '#fhyg .whch button{min-width:84px;min-height:54px;font-size:21px;font-weight:800;border-radius:12px;border:3px solid #C9CFD8;background:#F5F6F8;color:#222}',
    '#fhyg .whbt{display:flex;gap:10px;margin-top:12px}',
    '#fhyg .whbt button{flex:1 1 0;min-height:68px;font-size:26px;font-weight:900;border-radius:14px;border:3px solid #9AA3B2;background:#fff;color:#111}',
    '#fhyg .whbt button.ok{flex:2 1 0;background:#FFD84D;border:4px solid #1E5BB8}',
    '#fhyg .ft .mic{display:flex;gap:8px;flex-wrap:wrap;margin-top:8px;align-items:center}',
    '#fhyg .ft .mic button{min-height:58px;padding:4px 16px;font-size:21px;font-weight:900;border-radius:12px;border:3px solid #1E5BB8;background:#fff;color:#1E5BB8}',
    '#fhyg .ft .mic button.big{background:#FFD84D;color:#111;border-width:4px;min-width:200px}',
    '#fhyg .ft .mic button.big.live{background:#C62828;border-color:#C62828;color:#fff}',
    '#fhyg .ft .mic button.ph{border-color:#9AA3B2;color:#222;background:#F5F6F8;font-size:19px;min-height:54px}',
    '#fhyg .ft .mic .hint{font-size:18px;font-weight:800;color:#9A4A00;flex-basis:100%;word-break:keep-all}',
    '#fhyg .ft .mic .itm{font-size:19px;font-weight:700;color:#1E5BB8;flex-basis:100%;min-height:0}',
    '@media (max-width:820px){#fhyg .row{grid-template-columns:1fr}#fhyg .row .g{border-right:0;padding:8px 14px}#fhyg .ft{grid-template-columns:1fr}#fhyg .tr .nm{min-width:0;width:100%}}'
  ].join('\n');
  document.head.appendChild(css);

  /* ── 첫 화면 큰 버튼 ── */
  function homeBtnHtml() {
    const rec = getRec(day()), c = counts(rec);
    const bd = c.n || c.tOut ? '<span class="bd bad">미흡 ' + (c.n + c.tOut) + '</span>' : c.done ? '<span class="bd ok">✔ 완료</span>' : '<span class="bd todo">남음 ' + (ITEMS.length - c.y - c.n + 6 - c.t) + '</span>';
    return '<span class="ic">🧼</span><span class="tx"><b>일반위생관리 및 공정점검표</b><small>작업 전·작업 중·작업 후·퇴근 시</small><small style="white-space:nowrap">양호 ' + c.y + '/' + ITEMS.length + (c.n ? ' · 미흡 ' + c.n : '') + ' · 창고 온도 ' + c.t + '/6</small></span>' + bd + '<span class="ar">›</span>';
  }
  function paintHome() {
    try {
      if (typeof FLD === 'undefined' || !FLD.open || FLD.step !== 'home') return;
      const body = document.querySelector('#fld .fld-body'); if (!body) return;
      let b = body.querySelector('.fhyg-go');
      if (!b) {
        b = document.createElement('button'); b.type = 'button'; b.className = 'fhyg-go'; b.setAttribute('data-fhyg-open', '1');
        const after = body.querySelector('.fsf'), before = body.querySelector('.fkr'), brand = body.querySelector('.fbr');
        if (after && after.parentNode === body) after.after(b); else if (before && before.parentNode === body) body.insertBefore(b, before); else if (brand && brand.parentNode === body) brand.after(b); else body.insertBefore(b, body.firstChild);
      }
      const h = homeBtnHtml(); if (b.innerHTML !== h) b.innerHTML = h;
    } catch (e) {}
  }
  try { const _r = fieldRender; fieldRender = function () { const r = _r.apply(this, arguments); paintHome(); return r; }; } catch (e) {}
  setInterval(paintHome, 1500);
  /* 상세 버전 목록에 한 줄 (맨 위 「업데이트」 시각도 이 날짜를 따라감) */
  try { const oldHead = fldHead; fldHead = function () { let h = oldHead.apply(this, arguments); h = h.replace(/(<div class="rqbar"><small>[^<]*)(<\/small>|<span)/, '$1 · 위생점검표 ' + VER + ' · ' + BUILT + '$2'); return h; }; } catch (e) {}

  /* ── 점검표 창 ── */
  let box = null, D = '', pend = {}, kp = null, idleT = 0, draft = {}, tickT = 0, wh = null, mic = null, micHint = '';
  function bump() { clearTimeout(idleT); idleT = setTimeout(() => { if (box && !kp && !wh) close(); }, 10 * 60e3); }
  function pendOf(rec, key) {
    if (pend[key]) return pend[key];
    const e = rec.tp[key]; if (e && e.v != null && e.v !== '') return { v: +e.v, src: e.src || 'key' };
    return { v: cands(D, key).def, src: 'auto' };
  }
  const SRC_T = { auto: '기본 후보 그대로', pick: '후보에서 고름', key: '직접 입력', wheel: '휠로 고름' };
  function secRows(rec, s) {
    return ITEMS.filter(x => x.s === s).map((x, k, arr) => {
      const v = (rec.it[x.i] || {}).v, showG = k === 0 || arr[k - 1].g !== x.g;
      return '<div class="row' + (v === 'n' ? ' bad' : '') + '"><div class="g">' + (showG ? E(x.g) : '') + '</div><div class="q">' + E(x.t) + (x.h ? '<i>※ ' + E(x.h) + '</i>' : '') + '</div>' +
        '<div class="yn"><button type="button" class="y' + (v === 'y' ? ' on' : '') + '" data-hg="yn" data-i="' + x.i + '" data-v="y">' + (v === 'y' ? '✔ ' : '') + '양호</button><button type="button" class="n' + (v === 'n' ? ' on' : '') + '" data-hg="yn" data-i="' + x.i + '" data-v="n">' + (v === 'n' ? '✖ ' : '') + '미흡</button></div></div>';
    }).join('');
  }
  function tempBlock(rec, s) {
    let h = '<div class="tq">작업 공정 관리 · ' + E(TQ) + '<small>' + E(TSTD) + '</small></div>';
    ROOMS.forEach(r => {
      const key = s + '|' + r.k, c = cands(D, key), p = pendOf(rec, key), e = rec.tp[key];
      const isCand = c.list.some(v => +v === +p.v), out = outOf(r.k, p.v);
      const same = e && e.v != null && +e.v === +p.v;
      h += '<div class="tr"><div class="t1"><div class="nm">' + E(r.t) + '<small>기준 ' + E(r.std) + '</small></div><div class="cv">' +
        c.list.map(v => '<button type="button" class="' + (+v === +p.v && p.src !== 'key' ? 'on' : '') + '" data-hg="cand" data-k="' + E(key) + '" data-v="' + v + '">' + f1(v) + '</button>').join('') +
        '<button type="button" class="whl' + (p.src === 'wheel' ? ' on' : '') + '" data-hg="wh" data-k="' + E(key) + '">🎡 돌려서 고르기</button>' +
        '<button type="button" class="key' + (p.src === 'key' || (!isCand && p.src !== 'wheel') ? ' on' : '') + '" data-hg="kp" data-k="' + E(key) + '">⌨ 직접 입력</button></div></div>' +
        '<div class="t2"><span class="val' + (out ? ' out' : '') + '" data-hg="wh" data-k="' + E(key) + '" title="눌러서 돌려 고르기">' + f1(p.v) + '℃</span>' +
        '<button type="button" class="rec' + (same ? ' again' : '') + '" data-hg="rec" data-k="' + E(key) + '">' + (same ? '다시 기록 · 지금 ' : '기록 · 지금 ') + hmNow() + '</button>' +
        (e && e.v != null ? '<span class="st ' + (outOf(r.k, e.v) ? 'bad' : 'ok') + '">✔ ' + f1(e.v) + '℃ · ' + E(e.hm || '') + ' 기록 · ' + E(e.by || '') + ' · ' + E(SRC_T[e.src] || '') + (outOf(r.k, e.v) ? ' · 기준 밖' : '') + (same ? '' : ' → 바꾼 값은 아직 기록 전') + '</span>'
          : '<span class="st todo">아직 기록 안 함</span>') + (out ? '<span class="st bad">⚠ 기준 밖 값</span>' : '') +
        '</div></div>';
    });
    h += '<div class="tall"><button type="button" data-hg="recall" data-s="' + s + '">' + SLOT_T[s] + ' 온도 3개 모두 기록 · 지금 ' + hmNow() + '</button></div>';
    return h;
  }
  function draw() {
    if (!box) return;
    box.querySelectorAll('[data-hg-t]').forEach(el => { draft[el.dataset.hgT] = el.value; });   /* 쓰던 글은 다시 그려도 남김 */
    const rec = getRec(D), c = counts(rec), wk = me();
    const sp = draft.sp != null ? draft.sp : rec.sp ? rec.sp.v : '', ac = draft.ac != null ? draft.ac : rec.ac ? rec.ac.v : '';
    let h = '<div class="hw"><div class="hh"><h1>일반위생관리 및 공정점검표<small>K-HACCP 일일일지 · 점검일자 ' + E(D) + ' ' + E(md(D).replace(/^\d+\/\d+/, '')) + ' · 점검자 ' + E(wk || '(이름 없음)') + ' <span style="white-space:nowrap;opacity:.85">· ' + VER + '</span></small></h1>' +
      '<button type="button" class="hb all" data-hg="all">✔ 모두 양호</button><button type="button" class="hb x" data-hg="close">✕ 닫기</button></div>';
    h += '<div class="sum"><span class="' + (c.y + c.n === ITEMS.length ? 'ok' : 'todo') + '">점검 ' + (c.y + c.n) + '/' + ITEMS.length + '</span><span class="' + (c.n ? 'bad' : 'ok') + '">미흡 ' + c.n + '</span><span class="' + (c.t === 6 ? 'ok' : 'todo') + '">창고 온도 ' + c.t + '/6 기록</span>' + (c.tOut ? '<span class="bad">기준 밖 온도 ' + c.tOut + '</span>' : '') + '</div>';
    if (D !== ymdL(new Date())) h += '<div class="warn">오늘이 아닌 날짜(' + E(md(D)) + ') 점검표입니다. 온도 기록 시각은 누른 지금 시각으로 남습니다.</div>';
    if (c.n || c.tOut) h += '<div class="warn red">미흡·기준 밖 ' + (c.n + c.tOut) + '건 → 아래 특이사항과 개선조치 및 결과를 적어 주세요.</div>';
    SECS.forEach(S0 => {
      const hasChk = ITEMS.some(x => x.s === S0.k);
      h += '<div class="sec"><div class="sh"><b>' + E(S0.t) + '</b>' + (hasChk ? '<button type="button" data-hg="secall" data-s="' + S0.k + '">이 칸 모두 양호</button>' : '') + '</div>';
      if (S0.k === 'mid') h += tempBlock(rec, 'mid');
      h += secRows(rec, S0.k);
      if (S0.k === 'end') h += tempBlock(rec, 'end');
      h += '</div>';
    });
    h += '<div class="sec"><div class="sh"><b>특이사항 · 개선조치</b></div><div class="ft">' +
      '<div><label>특이사항</label><textarea data-hg-t="sp" placeholder="특이사항 없음">' + E(sp) + '</textarea>' + micRow('sp') + '</div>' +
      '<div><label>개선조치 및 결과</label><textarea data-hg-t="ac" placeholder="개선조치 없음">' + E(ac) + '</textarea>' + micRow('ac') + '</div>' +
      '<div class="who"><button type="button" data-hg="spsave">특이사항·개선조치 저장</button><span>조치자 ' + E((rec.sp && rec.sp.by) || (rec.ac && rec.ac.by) || wk || '') + ' · 승인자는 K-HACCP 결재에서</span>' +
      (rec.sp || rec.ac ? '<em>저장됨 ' + E((() => { const t = new Date((rec.sp || rec.ac).mt || ''); return isNaN(t) ? '' : pad(t.getHours()) + ':' + pad(t.getMinutes()); })()) + '</em>' : '<em>비워 두면 「특이사항 없음 / 개선조치 없음」</em>') + '</div></div></div>';
    let shareTxt = ''; try { shareTxt = (typeof shareOn === 'function' && shareOn()) ? '누르는 즉시 저장되고 다른 생산실 기기와 공유됩니다.' : '공유가 꺼져 있어 이 기기에만 저장됩니다.'; } catch (e) {}
    h += '<div class="foot">' + shareTxt + ' 온도 후보 5개는 지난 K-HACCP 일일일지(2025-12-01~2026-11-27) 온도 중에서 고른 값입니다. 실제 온도계 값과 다르면 「🎡 돌려서 고르기」나 「직접 입력」으로 고쳐 주세요.</div></div>';
    if (kp) h += kpHtml();
    if (wh) h += whHtml();
    const y = box.scrollTop; box.innerHTML = h; box.scrollTop = y;
    if (wh) whPlace(false);
  }
  function kpHtml() {
    const r = roomOf(kp.key.split('|')[1]), out = kp.s !== '' && kp.s !== '-' && outOf(r.k, +kp.s);
    const b = (t, a, cl) => '<button type="button" class="' + (cl || '') + '" data-hg="kk" data-a="' + a + '">' + t + '</button>';
    return '<div class="kp" data-hg="kpbg"><div class="kb"><h3>' + SLOT_T[kp.key.split('|')[0]] + ' · ' + E(r.t) + ' 온도</h3><div style="font-size:19px;font-weight:700">기준 ' + E(r.std) + ' · 온도계에 보이는 값을 넣어 주세요</div>' +
      '<div class="kv' + (out ? ' out' : '') + '">' + E(kp.s || ' ') + ' ℃</div><div class="kg">' +
      ['7', '8', '9', '4', '5', '6', '1', '2', '3'].map(n => b(n, n)).join('') + b('−', 'neg') + b('0', '0') + b('.', 'dot') +
      b('⌫ 지움', 'bs', 'cn') + b('확인', 'ok', 'ok') + b('취소', 'cancel', 'cn') + '</div></div></div>';
  }
  /* ── 🎤 말로 입력 (특이사항·개선조치): 크롬 음성 인식 ko-KR, 녹음·저장 없음. 받아쓴 글은 칸 끝에 이어 붙고, 저장은 「특이사항·개선조치 저장」을 눌러야 됨 ── */
  const SRx = window.SpeechRecognition || window.webkitSpeechRecognition;
  const PHRASES = ['즉시 재청소함', '담당자에게 알림', '재점검 예정'];
  const fixWords = s => String(s || '').replace(/햇\s*섭|햇\s*삽|해\s*석/g, '해썹').replace(/금속\s*냉동/g, '급속냉동').replace(/K\s*-?\s*SOP|케이\s*에스\s*오\s*피/gi, 'K-HACCP').replace(/[ \t]+/g, ' ').trim();
  function micRow(k) {
    const live = mic && mic.k === k;
    let h = '<div class="mic"><button type="button" class="big' + (live ? ' live' : '') + '" data-hg="mic" data-t="' + k + '">' + (live ? '■ 멈추기 · 듣는 중' : '🎤 말로 입력') + '</button>';
    if (k === 'ac') h += PHRASES.map(p => '<button type="button" class="ph" data-hg="phr" data-t="ac" data-v="' + E(p) + '">' + E(p) + '</button>').join('');
    if (live) h += '<span class="itm" data-mic-itm></span>';
    if (micHint && micHint.k === k) h += '<span class="hint">' + E(micHint.t) + '</span>';
    return h + '</div>';
  }
  function taAdd(k, txt) {
    txt = fixWords(txt); if (!txt || !box) return; const el = box.querySelector('[data-hg-t="' + k + '"]');
    const cur = el ? el.value : (draft[k] || ''); const nv = (cur.trim() ? cur.replace(/\s+$/, '') + ' ' : '') + txt;
    if (el) { el.value = nv; el.scrollTop = el.scrollHeight; } draft[k] = nv;
  }
  let micStream = null;
  function micStop() {
    const m = mic; mic = null; if (m && m.rec) { try { m.rec.onend = null; m.rec.stop(); } catch (e) {} }
    if (micStream) { try { micStream.getTracks().forEach(t => t.stop()); } catch (e) {} micStream = null; }
  }
  async function micStart(k) {
    micStop(); micHint = '';
    if (!SRx) { micHint = { k, t: '이 기기는 말로 입력이 안 됩니다. 칸을 누른 뒤 휴대폰 키보드의 🎤 버튼을 눌러 말하세요.' }; return draw(); }
    /* 주문현황 「말로 열기」가 마이크를 같이 쓰지 않도록, 듣는 동안 마이크 사용 중 표시(그쪽이 잠시 멈춤) */
    try { if (navigator.mediaDevices && navigator.mediaDevices.getUserMedia) micStream = await navigator.mediaDevices.getUserMedia({ audio: true }); } catch (e) { micStream = null; }
    let r; try { r = new SRx(); } catch (e) { micHint = { k, t: '말로 입력을 시작하지 못했습니다. 휴대폰 키보드의 🎤 버튼을 눌러 말하세요.' }; micStop(); return draw(); }
    r.lang = 'ko-KR'; r.continuous = true; r.interimResults = true; r.maxAlternatives = 1;
    mic = { k, rec: r };
    r.onresult = ev => { bump(); let itm = ''; for (let i = ev.resultIndex; i < ev.results.length; i++) { const res = ev.results[i]; if (res.isFinal) taAdd(k, res[0].transcript); else itm += res[0].transcript; } const s = box && box.querySelector('[data-mic-itm]'); if (s) s.textContent = itm ? '듣는 중: ' + fixWords(itm) : ''; };
    r.onerror = ev => { const er = ev && ev.error; if (er === 'not-allowed' || er === 'service-not-allowed' || er === 'audio-capture') micHint = { k, t: '마이크를 쓸 수 없습니다. 칸을 누른 뒤 휴대폰 키보드의 🎤 버튼을 눌러 말하세요.' }; else if (er === 'network') micHint = { k, t: '인터넷이 끊겨 말로 입력이 멈췄습니다. 다시 눌러 주세요.' }; };
    r.onend = () => { if (mic && mic.rec === r) { micStop(); draw(); } };
    try { r.start(); } catch (e) { micHint = { k, t: '말로 입력을 시작하지 못했습니다. 휴대폰 키보드의 🎤 버튼을 눌러 말하세요.' }; micStop(); }
    draw();
  }
  /* ── 🎡 숫자 휠 (부호 · 정수 · 소수 1자리) ── */
  const WH_H = 64;
  const whCols = k => { const r = roomOf(k); const max = r && r.k === '냉장창고' ? 15 : 40; return { s: ['−', '+'], i: Array.from({ length: max + 1 }, (_, n) => String(n)), d: Array.from({ length: 10 }, (_, n) => String(n)) }; };
  function whFrom(v, key) { const c = whCols(key.split('|')[1]); v = +(+v).toFixed(1); const neg = v < 0 || Object.is(v, -0); const a = Math.abs(v); let i = Math.floor(a + 1e-9), d = Math.round((a - i) * 10); if (d === 10) { i++; d = 0; } i = Math.min(i, c.i.length - 1); return { s: neg ? 0 : 1, i, d }; }
  const whVal = () => { const v = (wh.s === 0 ? -1 : 1) * (wh.i + wh.d / 10); return +(v === 0 ? 0 : v).toFixed(1); };
  function whHtml() {
    const [slot, rk] = wh.key.split('|'), r = roomOf(rk), c = whCols(rk), cd = cands(D, wh.key).list;
    const col = (n, arr) => '<div class="whcol ' + n + '" data-col="' + n + '"><div class="whpad"></div>' + arr.map((t, i) => '<div class="whi" data-hg="whi" data-c="' + n + '" data-i="' + i + '">' + t + '</div>').join('') + '<div class="whpad"></div></div>';
    return '<div class="whs" data-hg="whbg"><div class="whb"><h3>' + SLOT_T[slot] + ' · ' + E(r.t) + ' 온도</h3><div class="whsd">기준 ' + E(r.std) + ' · 위아래로 밀어서 돌리거나 숫자를 툭 치세요</div>' +
      '<div class="whv"><span data-whv>' + f1(whVal()) + '℃</span><small data-whw></small></div>' +
      '<div class="whw"><div class="whband"></div>' + col('s', c.s) + col('i', c.i) + '<div class="whdot">.</div>' + col('d', c.d) + '<div class="whu">℃</div></div>' +
      '<div class="whch"><span>후보</span>' + cd.map(v => '<button type="button" data-hg="whc" data-v="' + v + '">' + f1(v) + '</button>').join('') + '</div>' +
      '<div class="whbt"><button type="button" data-hg="whx">취소</button><button type="button" class="ok" data-hg="whok">확인</button></div></div></div>';
  }
  function whPaint() { if (!box || !wh) return; const v = whVal(), out = outOf(wh.key.split('|')[1], v), a = box.querySelector('[data-whv]'), w = box.querySelector('[data-whw]'); if (a) { a.textContent = f1(v) + '℃'; a.parentNode.classList.toggle('out', out); } if (w) w.textContent = out ? '⚠ 기준 밖 값' : ''; }
  function whPlace(smooth) { if (!box || !wh) return; ['s', 'i', 'd'].forEach(n => { const el = box.querySelector('.whcol[data-col="' + n + '"]'); if (!el) return; const top = wh[n] * WH_H; if (smooth && el.scrollTo) el.scrollTo({ top, behavior: 'smooth' }); else el.scrollTop = top; }); whPaint(); }
  let whT = 0;
  function whScroll(ev) { const el = ev.target; if (!wh || !el || !el.classList || !el.classList.contains('whcol')) return; const n = el.dataset.col, max = el.querySelectorAll('.whi').length - 1; wh[n] = Math.max(0, Math.min(max, Math.round(el.scrollTop / WH_H))); whPaint(); bump(); }
  /* 마우스(터치가 마우스로 들어오는 화면 포함): 끌어서 돌리기 */
  function whDown(ev) {
    const el = ev.target.closest && ev.target.closest('.whcol'); if (!wh || !el || ev.pointerType === 'touch') return;
    const y0 = ev.clientY, t0 = el.scrollTop; let moved = false; el.style.scrollSnapType = 'none';
    const mv = e => { const dy = e.clientY - y0; if (Math.abs(dy) > 4) moved = true; el.scrollTop = t0 - dy; };
    const up = () => { removeEventListener('pointermove', mv); removeEventListener('pointerup', up); removeEventListener('pointercancel', up); const n = el.dataset.col, max = el.querySelectorAll('.whi').length - 1; wh && (wh[n] = Math.max(0, Math.min(max, Math.round(el.scrollTop / WH_H)))); el.style.scrollSnapType = ''; if (wh) { el.scrollTop = wh[n] * WH_H; whPaint(); } if (moved) { const stop = e => { e.stopPropagation(); e.preventDefault(); }; el.addEventListener('click', stop, { capture: true, once: true }); setTimeout(() => el.removeEventListener('click', stop, true), 50); } };
    addEventListener('pointermove', mv); addEventListener('pointerup', up); addEventListener('pointercancel', up);
  }
  function setItem(rec, i, v) { rec.it[i] = { v, mt: new Date().toISOString(), by: me() }; }
  function recTemp(rec, key) {
    const p = pendOf(rec, key); if (p.v == null || isNaN(+p.v)) return false;
    const old = rec.tp[key]; const now = new Date();
    const e = { v: +(+p.v).toFixed(1), src: p.src, hm: pad(now.getHours()) + ':' + pad(now.getMinutes()), at: now.toISOString(), mt: now.toISOString(), by: me() };
    if (old && old.v != null) e.prev = [...(old.prev || []), { v: old.v, hm: old.hm, by: old.by, src: old.src }].slice(-5);
    rec.tp[key] = e; delete pend[key]; return true;
  }
  function onClick(ev) {
    bump();
    const b = ev.target.closest('[data-hg]'); if (!b) return; const a = b.dataset.hg;
    if (a === 'kpbg' && ev.target !== b) return;
    const rec = getRec(D);
    if (a === 'close') return close();
    if (a === 'yn') { const i = +b.dataset.i, v = b.dataset.v; setItem(rec, i, v); put(rec); if (v === 'n') say('미흡: 아래 특이사항·개선조치를 적어 주세요'); return draw(); }
    if (a === 'all' || a === 'secall') {
      let n = 0, keep = 0; ITEMS.forEach(x => { if (a === 'secall' && x.s !== b.dataset.s) return; const cur = (rec.it[x.i] || {}).v; if (cur === 'n') { keep++; return; } if (cur !== 'y') { setItem(rec, x.i, 'y'); n++; } });
      if (n) put(rec); say(n ? '양호 ' + n + '칸 체크' + (keep ? ' · 미흡 ' + keep + '칸은 그대로' : '') : keep ? '미흡 ' + keep + '칸은 그대로 두었습니다' : '이미 모두 양호입니다'); return draw();
    }
    if (a === 'cand') { pend[b.dataset.k] = { v: +b.dataset.v, src: 'pick' }; return draw(); }
    if (a === 'mic') { const k = b.dataset.t; if (mic && mic.k === k) { micStop(); return draw(); } micStart(k); return; }
    if (a === 'phr') { taAdd(b.dataset.t, b.dataset.v); return; }
    if (a === 'wh') { const p = pendOf(rec, b.dataset.k); wh = Object.assign({ key: b.dataset.k }, whFrom(p.v, b.dataset.k)); kp = null; return draw(); }
    if (a === 'whi' && wh) { wh[b.dataset.c] = +b.dataset.i; return whPlace(true); }
    if (a === 'whc' && wh) { Object.assign(wh, whFrom(+b.dataset.v, wh.key)); return whPlace(true); }
    if (a === 'whx') { wh = null; return draw(); }
    if (a === 'whok' && wh) { const v = whVal(); pend[wh.key] = { v, src: 'wheel' }; wh = null; return draw(); }
    if (a === 'kp') { const p = pendOf(rec, b.dataset.k); kp = { key: b.dataset.k, s: p.src === 'key' ? f1(p.v) : '' }; return draw(); }
    if (a === 'rec') { if (recTemp(rec, b.dataset.k)) { put(rec); say(SLOT_T[b.dataset.k.split('|')[0]] + ' ' + b.dataset.k.split('|')[1] + ' ' + f1(rec.tp[b.dataset.k].v) + '℃ · ' + rec.tp[b.dataset.k].hm + ' 기록'); } return draw(); }
    if (a === 'recall') { const s = b.dataset.s; let n = 0; ROOMS.forEach(r => { const k = s + '|' + r.k, e = rec.tp[k]; if (e && e.v != null && !pend[k]) return; /* 이미 기록하고 안 바꾼 칸은 그대로 */ if (recTemp(rec, k)) n++; }); if (n) { put(rec); say(SLOT_T[s] + ' 온도 ' + n + '개 · ' + hmNow() + ' 기록'); } else say('이미 모두 기록했습니다. 고칠 칸은 「다시 기록」을 눌러 주세요'); return draw(); }
    if (a === 'spsave') {
      micStop(); micHint = '';
      const t = k => { const el = box.querySelector('[data-hg-t="' + k + '"]'); return el ? el.value.trim() : ''; };
      const now = new Date().toISOString(), who = me();
      rec.sp = { v: fixWords(t('sp')) || '특이사항 없음', mt: now, by: who }; rec.ac = { v: fixWords(t('ac')) || '개선조치 없음', mt: now, by: who };
      draft = {}; box.querySelectorAll('[data-hg-t]').forEach(el => el.remove());
      put(rec); say('특이사항·개선조치 저장'); return draw();
    }
    if (a === 'kk' && kp) {
      const k = b.dataset.a;
      if (k === 'cancel') { kp = null; return draw(); }
      if (k === 'ok') { const v = parseFloat(kp.s); if (isNaN(v) || v < -60 || v > 40) { say('온도를 다시 넣어 주세요'); return; } pend[kp.key] = { v: +v.toFixed(1), src: 'key' }; kp = null; return draw(); }
      if (k === 'bs') kp.s = kp.s.slice(0, -1);
      else if (k === 'neg') kp.s = kp.s.startsWith('-') ? kp.s.slice(1) : '-' + kp.s;
      else if (k === 'dot') { if (!kp.s.includes('.')) kp.s = (kp.s === '' || kp.s === '-' ? kp.s + '0' : kp.s) + '.'; }
      else { const dec = kp.s.split('.')[1]; if (dec != null && dec.length >= 1) return; if (kp.s.replace(/[-.]/g, '').length >= 3) return; kp.s += k; }
      return draw();
    }
  }
  function open(d) {
    D = d || day(); pend = {}; kp = null; draft = {}; wh = null; micHint = '';
    clearInterval(tickT); tickT = setInterval(() => { const a = document.activeElement; if (box && !kp && !wh && !mic && !(a && a.closest && a.closest('#fhyg textarea'))) draw(); }, 30e3);   /* 「지금 HH:MM」 시각 새로 고침 */
    if (!box) {
      box = document.createElement('div'); box.id = 'fhyg'; box.setAttribute('role', 'dialog'); box.setAttribute('aria-modal', 'true'); box.setAttribute('aria-label', '일반위생관리 및 공정점검표');
      document.body.appendChild(box); box.addEventListener('click', onClick); box.addEventListener('scroll', whScroll, true); box.addEventListener('pointerdown', whDown);
    }
    bump(); draw(); box.scrollTop = 0;
  }
  function close() { micStop(); micHint = ''; clearTimeout(idleT); clearInterval(tickT); draft = {}; wh = null; if (box) { box.remove(); box = null; } kp = null; pend = {}; paintHome(); }
  document.addEventListener('click', ev => { const b = ev.target.closest && ev.target.closest('[data-fhyg-open]'); if (!b) return; ev.preventDefault(); ev.stopPropagation(); open(); }, true);
  addEventListener('keydown', ev => { if (box && ev.key === 'Escape') { if (wh) { wh = null; draw(); } else if (kp) { kp = null; draw(); } else close(); } });
  window.fieldHyg = { open, close, ver: VER + ' · ' + BUILT, get: d => getRec(d || day()), cands: (d, k) => cands(d || day(), k), counts: d => counts(getRec(d || day())), applyRow };
  setTimeout(paintHome, 800);
})();
