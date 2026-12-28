/* ══ 이카운트 반영 확인 v001 (생산실 앱 v052 · 2026-12-28 조조, 이혜영 상무님 요청
      「최종 반영이 안 되었을 때는 내가 사무실에 있는 키오스크에서 동일한 값의 상태에서 확인할 수 있도록」) ══
   - 키오스크 「ECOUNT 입력」(ec2req)이 이카운트에 아직 안 들어간 날(최근 10일)을 첫 화면 「ECOUNT 입력」 버튼 위에 띠로 보여 준다.
   - 띠를 누르면 그 날의 ① 왜 아직 안 들어갔는지(조조 점검 결과) ② 키오스크에 저장된 값 그대로 ③ 조조가 이카운트에 넣으려고 나눈 값(붙여넣기 자료)
     ④ 이카운트 자동 입력 결과를 한 화면에 보여 준다. 「ECOUNT 입력 화면에서 고치기」로 바로 그 날 입력 화면을 연다.
   - ECOUNT 입력 화면 맨 위에도 그 날이 아직 안 들어갔으면 같은 띠가 뜬다.
   - 자료: 공유 저장소 plog
       ec2chk~날짜 = 조조(사무실 PC, aside_tools\ecount_prod2_prep\prod2_prep.js v005~)가 붙여넣기 자료를 만들 때 남긴 점검 결과
       ec2run~날짜 = 조조 자동 입력(prod2_auto.js v002~, 루틴 No.44 21:00) 결과
     둘 다 reqTs(키오스크 저장 시각)가 지금 ec2req와 같을 때만 「같은 값」으로 본다. 다르면 「다시 저장됨 — 21:00에 다시 점검」.
   - 이 화면은 보기만 한다. 공유 저장소·이카운트에 아무것도 쓰지 않는다. 지우려면 field.html의 field_ec2chk.js 불러오기 줄과 a[9]를 빼면 된다. */
(function () {
  if (!window.FIELD_APP) return;
  const VER = 'v002', BUILT = '2026-12-28 20:20';   /* v002: 박스·낱개·비상품 묶음 통합 표시(상무님 「통합으로 보면 된다」) */
  const DAYS = 10;
  const E = s => String(s == null ? '' : s).replace(/[&<>"]/g, c => ({ '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;' }[c]));
  const inner = r => { try { const o = JSON.parse(r.note || '{}'); return typeof o.n === 'string' ? JSON.parse(o.n || '{}') : (o.n || {}); } catch (e) { return {}; } };
  const kst = iso => { const t = Date.parse(iso || ''); return isFinite(t) ? new Date(t + 9 * 3600e3) : null; };
  const hm = iso => { const d = kst(iso); return d ? String(d.getUTCMonth() + 1).padStart(2, '0') + '/' + String(d.getUTCDate()).padStart(2, '0') + ' ' + String(d.getUTCHours()).padStart(2, '0') + ':' + String(d.getUTCMinutes()).padStart(2, '0') : ''; };
  const today = () => new Date(Date.now() + 9 * 3600e3).toISOString().slice(0, 10);
  const WK = '일월화수목금토';
  const dd = d => { const t = new Date(d + 'T00:00:00Z'); return d.slice(5, 7) + '/' + d.slice(8) + ' (' + WK[t.getUTCDay()] + ')'; };
  const fmt = n => { const v = Number(n); return isFinite(v) ? v.toLocaleString('ko-KR', { maximumFractionDigits: 3 }) : E(n); };
  const UNIT = u => u === 'g' ? 'g' : (Number(u) > 0 ? '개' : '');

  const C = { at: 0, rows: [], busy: null, err: '' };
  async function pull(force) {
    if (C.busy) return C.busy;
    if (!force && C.at && Date.now() - C.at < 120000) return;
    C.busy = (async () => {
      try { const since = new Date(Date.parse(today() + 'T00:00:00+09:00') - (DAYS + 1) * 86400000).toISOString();
        const j = await shareApi({ action: 'pull', since }); C.rows = (j.rows || []).filter(r => r && !r.del && /^(ec2req|ec2done|ec2chk|ec2run)~/.test(String(r.code || ''))); C.at = Date.now(); C.err = ''; }
      catch (e) { C.err = '공유 저장소를 못 읽음'; }
      finally { C.busy = null; } })();
    return C.busy;
  }
  const last = code => C.rows.filter(r => r.code === code).sort((a, b) => String(a.ts) < String(b.ts) ? -1 : 1).pop();

  /* 날짜 하나의 상태 */
  function dayState(d) {
    const rq = last('ec2req~' + d); if (!rq) return null;
    const q = inner(rq); const reqTs = q.ts || rq.ts;
    const dn = last('ec2done~' + d); const done = dn ? inner(dn) : null;
    const ck = last('ec2chk~' + d); const chk = ck ? inner(ck) : null;
    const rn = last('ec2run~' + d); const run = rn ? inner(rn) : null;
    const same = o => o && (o.reqTs || '') === (reqTs || '');
    const S = { d, q, reqTs, done, chk: same(chk) ? chk : null, oldChk: chk && !same(chk) ? chk : null, run: same(run) ? run : null };
    if (done && (done.req === reqTs || String(done.ts || '') >= String(reqTs || ''))) { S.k = 'ok'; S.lab = '이카운트 반영 완료'; S.msg = '전표 ' + (done.slip || '') + ' · ' + (done.who || ''); return S; }
    if (done) { S.k = 'bad'; S.lab = '이카운트 저장 뒤 키오스크 다시 저장됨'; S.msg = '전표 ' + (done.slip || '') + '를 고쳐야 할 수 있습니다(이혜영 상무님 확인)'; return S; }
    const checks = (S.chk && S.chk.checks) || [];
    if (S.run && S.run.st === 'fail') { S.k = 'bad'; S.lab = '이카운트 자동 입력 실패'; S.msg = S.run.why || ''; return S; }
    if (checks.length) { S.k = 'bad'; S.lab = '반영 안 됨 · 확인 필요 ' + checks.length + '건'; S.msg = '자동 입력이 이 날을 건너뜁니다'; return S; }
    if (S.run && S.run.st === 'hold') { S.k = 'bad'; S.lab = '반영 안 됨 · 자동 입력이 건너뜀'; S.msg = S.run.why || ''; return S; }
    if (S.chk) { S.k = 'wait'; S.lab = '이카운트 반영 대기'; S.msg = '점검 통과 · 자동 입력(월~토 21:00)을 기다리는 중'; return S; }
    S.k = 'wait'; S.lab = '이카운트 반영 대기 · 조조 점검 전'; S.msg = S.oldChk ? '키오스크가 다시 저장됨 — 21:00에 다시 점검합니다' : '21:00에 점검하고 입력합니다'; return S;
  }
  function openDays() {
    const t = today(); const ds = [...new Set(C.rows.filter(r => /^ec2req~/.test(r.code)).map(r => r.code.slice(7)))].filter(d => d <= t).sort().reverse();
    return ds.map(dayState).filter(s => s && s.k !== 'ok');
  }

  /* 화면 모양 */
  const COL = { bad: ['#B71C1C', '#FFEBEE'], wait: ['#0D47A1', '#E3F2FD'], ok: ['#1B5E20', '#E8F5E9'] };
  const css = `
.e2k-wrap{margin:8px 0}.e2k-bar{display:flex;align-items:center;gap:12px;width:100%;min-height:58px;border-radius:12px;padding:10px 14px;border:3px solid;cursor:pointer;text-align:left;font:inherit;font-size:18px;font-weight:700;line-height:1.35;word-break:keep-all}
.e2k-bar .l{flex:none;border-radius:8px;color:#fff;padding:4px 10px;font-size:16px;white-space:nowrap}.e2k-bar .t{flex:1}.e2k-bar small{display:block;font-size:15px;font-weight:600;color:#222}.e2k-bar .a{flex:none;font-size:16px;white-space:nowrap;text-decoration:underline}
#e2k{position:fixed;inset:0;z-index:99990;background:rgba(0,0,0,.55);display:flex;align-items:stretch;justify-content:center}
#e2k .pn{background:#fff;color:#111;width:min(1100px,100%);overflow:auto;padding:18px 20px 90px;font-size:18px;line-height:1.5;word-break:keep-all;position:relative}
#e2k h2{font-size:25px;margin:0 0 4px}#e2k h3{font-size:20px;margin:18px 0 6px;padding-left:10px;border-left:6px solid #22396F}
#e2k .st{display:inline-block;border-radius:8px;color:#fff;padding:4px 12px;font-size:18px;font-weight:800}#e2k .sub{font-size:15px;color:#333}
#e2k ol{margin:6px 0;padding-left:26px}#e2k li{margin:4px 0}#e2k li.w{color:#B71C1C;font-weight:700}
#e2k table{border-collapse:collapse;width:100%;font-size:17px;margin:4px 0}#e2k th,#e2k td{border:1px solid #9aa4b1;padding:6px 8px;vertical-align:top}#e2k th{background:#E8EDF3;color:#17324F;text-align:left;white-space:nowrap}
#e2k td.n{text-align:right;white-space:nowrap;font-weight:700}#e2k td.c{white-space:nowrap;color:#333;font-size:15px}#e2k tr.x td{background:#FFEBEE;color:#B71C1C;font-weight:700}
#e2k .pb{border:2px solid #cfd6df;border-radius:10px;padding:8px 10px;margin:8px 0}#e2k .pb.x{border-color:#B71C1C;background:#FFF5F5}#e2k .pb b{font-size:19px}
#e2k .ft{position:fixed;left:0;right:0;bottom:0;display:flex;gap:10px;justify-content:center;padding:10px;background:#fff;border-top:2px solid #cfd6df}
#e2k .ft button{min-height:58px;min-width:180px;border-radius:12px;font:inherit;font-size:19px;font-weight:800;padding:0 18px;cursor:pointer}
#e2k .go{background:#FFD54F;border:3px solid #1565C0;color:#111}#e2k .cl{background:#ECEFF1;border:2px solid #90A4AE;color:#111}
#e2k .nt{font-size:15px;color:#333;margin-top:10px}`;
  function addCss() { if (document.getElementById('e2k-css')) return; const s = document.createElement('style'); s.id = 'e2k-css'; s.textContent = css; document.head.appendChild(s); }

  const barHtml = (S, inEc2) => { const c = COL[S.k] || COL.wait; return '<button type="button" class="e2k-bar" data-e2k="' + E(S.d) + '" style="border-color:' + c[0] + ';background:' + c[1] + ';color:' + c[0] + '"><span class="l" style="background:' + c[0] + '">' + (S.k === 'bad' ? '확인 필요' : '대기') + '</span><span class="t">' + (inEc2 ? '이 날은 ' : dd(S.d) + ' ') + E(S.lab) + '<small>' + E(S.msg) + '</small></span><span class="a">눌러서 보기 ›</span></button>'; };

  /* 확인 필요 문장을 쉬운 말로 */
  function plain(x, N) {
    const nm = c => (N && N[c]) ? N[c] + ' (' + c + ')' : c;
    let m;
    if ((m = /^작업지\(생산 기록\)에 (\S+) 있음/.exec(x))) return '생산 기록(작업지)에는 「' + nm(m[1]) + '」이 있는데, ECOUNT 입력에는 없습니다. 실제로 만들었으면 ECOUNT 입력에 넣고, 안 만들었으면 작업지에서 빼 주세요.';
    if ((m = /^(\S+) 소모 원료 0줄/.exec(x))) return '「' + nm(m[1]) + '」에 나눠 넣을 원료가 한 줄도 없습니다. 이 제품만 원료 없이 들어갈 수 없어 이 날 전체를 넣지 않았습니다.';
    if (/생산 수량이 없음/.test(x)) return 'ECOUNT 입력에 만든 제품 수량이 없습니다.';
    if (/원료 소모가 없음/.test(x)) return 'ECOUNT 입력에 쓴 원료가 없습니다. 조조는 배합표로 대신 채우지 않습니다.';
    if (/묵지 기록 없음/.test(x)) return '굴뚝빵을 만들었는데 묵지 사용 기록이 없습니다(1배합당 묵지 1봉).';
    return x;
  }

  function panelHtml(S) {
    const c = COL[S.k] || COL.wait; const q = S.q || {}; const K = S.chk; const N = (K && K.names) || {};
    (q.prod || []).forEach(p => { if (p && p.c && p.n && !N[p.c]) N[p.c] = p.n; });
    let h = '<div class="pn"><h2>' + dd(S.d) + ' 이카운트 생산입고Ⅱ 반영 확인</h2>';
    h += '<div><span class="st" style="background:' + c[0] + '">' + E(S.lab) + '</span></div>';
    h += '<div class="sub">키오스크 저장 ' + E(hm(S.reqTs)) + (q.who ? ' · ' + E(q.who) : '') + (K ? ' · 조조 점검 ' + E(K.gen || hm(K.ts)) : ' · 조조 점검 아직 안 함') + '</div>';
    /* ① 왜 */
    h += '<h3>1. 왜 아직 이카운트에 안 들어갔나요</h3><ol>';
    if (S.done && S.k === 'bad') h += '<li class="w">이카운트에 전표 ' + E(S.done.slip || '') + '로 저장한 뒤(' + E(hm(S.done.ts)) + ') 키오스크가 다시 저장됐습니다(' + E(hm(S.reqTs)) + '). 이카운트 전표와 지금 키오스크 값이 다를 수 있습니다.</li>';
    if (S.run && S.run.st === 'fail') h += '<li class="w">자동 입력 중 문제: ' + E(S.run.why || '') + ' (' + E(hm(S.run.ts)) + ')</li>';
    const ch = (K && K.checks) || [];
    ch.forEach(x => { h += '<li class="w">' + E(plain(x, N)) + '</li>'; });
    if (S.run && S.run.st === 'hold' && !ch.length) h += '<li class="w">' + E(S.run.why || '') + '</li>';
    if (!ch.length && !(S.run && /fail|hold/.test(S.run.st)) && !(S.done && S.k === 'bad')) h += '<li>' + E(S.msg) + '</li>';
    ((K && K.flags) || []).forEach(x => { h += '<li>참고: ' + E(x) + '</li>'; });
    h += '</ol>';
    /* ② 키오스크 값 그대로 */
    h += '<h3>2. 키오스크 「ECOUNT 입력」에 저장된 값 (그대로)</h3><table><thead><tr><th>만든 제품</th><th>코드</th><th>수량</th></tr></thead><tbody>';
    (q.prod || []).forEach(p => { h += '<tr><td>' + E(p.n || '') + '</td><td class="c">' + E(p.c) + '</td><td class="n">' + fmt(p.q) + '</td></tr>'; });
    if (!(q.prod || []).length) h += '<tr class="x"><td colspan="3">만든 제품 없음</td></tr>';
    h += '</tbody></table><table><thead><tr><th>쓴 원료</th><th>코드</th><th>키오스크 입력</th><th>이카운트 수량</th></tr></thead><tbody>';
    (q.cons || []).forEach(z => { h += '<tr><td>' + E(z.n || '') + '</td><td class="c">' + E(z.c) + '</td><td class="n">' + fmt(z.v) + ' ' + UNIT(z.u) + '</td><td class="n">' + fmt(z.q) + '</td></tr>'; });
    if (!(q.cons || []).length) h += '<tr class="x"><td colspan="4">쓴 원료 없음</td></tr>';
    h += '</tbody></table>';
    /* ③ 조조가 나눈 값 */
    h += '<h3>3. 조조가 이카운트에 넣으려고 제품별로 나눈 값 (붙여넣기 자료)</h3>';
    if (!K) h += '<div class="pb">' + (S.oldChk ? '키오스크가 조조 점검 뒤에 다시 저장돼서, 예전 점검 값은 보여 주지 않습니다. 21:00에 지금 값으로 다시 나눕니다.' : '아직 조조가 이 날 자료를 만들지 않았습니다(21:00에 만듭니다).') + '</div>';
    else (K.plan || []).forEach(p => { const m = !(p.cons || []).length && p.mem; const x = !(p.cons || []).length && !m; h += '<div class="pb' + (x ? ' x' : '') + '"><b>' + E(p.n || N[p.c] || p.c) + '</b> <span class="c">' + E(p.c) + '</span> · 수량 <b>' + fmt(p.q) + '</b>' + (x ? ' — <b style="color:#B71C1C">원료 줄 없음 → 이 제품은 넣을 수 없음</b>' : '') + (m ? ' — <b style="color:#1B5E20">생산 수량만 넣음 · 원료는 「' + E(N[p.mem] || p.mem) + '」 줄에 함께(묶음 통합)</b>' : '');
      if (!x) { h += '<table><tbody>'; p.cons.forEach(z => { h += '<tr><td>' + E(z.n || '') + '</td><td class="c">' + E(z.c) + '</td><td class="n">' + fmt(z.q) + '</td></tr>'; }); h += '</tbody></table>'; }
      h += '</div>'; });
    /* ④ 상태 */
    h += '<h3>4. 이카운트 상태</h3><ol>';
    if (S.done) h += '<li>전표 ' + E(S.done.slip || '') + ' · ' + E(S.done.who || '') + ' · ' + E(hm(S.done.ts)) + '</li>';
    if (S.run) h += '<li>자동 입력 ' + E(hm(S.run.ts)) + ': ' + E(S.run.st === 'ok' ? '저장·대조 일치' : S.run.st === 'fail' ? '실패' : '건너뜀') + (S.run.why ? ' — ' + E(S.run.why) : '') + '</li>';
    if (!S.done && !S.run) h += '<li>이카운트에는 아직 아무것도 저장되지 않았습니다. 자동 입력은 월~토 21:00(AI 전용 아이디)입니다.</li>';
    h += '</ol><div class="nt">고친 뒤 ECOUNT 입력 화면에서 「저장」하면, 다음 21:00 자동 입력 때 조조가 새 값으로 다시 점검하고 넣습니다. 이 화면은 보기만 하고 아무것도 저장하지 않습니다. · 이카운트 반영 확인 ' + VER + ' · ' + BUILT + '</div>';
    h += '</div><div class="ft"><button type="button" class="go" data-e2kgo="' + E(S.d) + '">ECOUNT 입력 화면에서 고치기</button><button type="button" class="cl" data-e2kclose="1">닫기</button></div>';
    return h;
  }
  function openPanel(d) {
    addCss(); const S = dayState(d); if (!S) return;
    let o = document.getElementById('e2k'); if (!o) { o = document.createElement('div'); o.id = 'e2k'; document.body.appendChild(o);
      o.addEventListener('click', e => { if (e.target === o || e.target.closest('[data-e2kclose]')) { o.remove(); return; } const g = e.target.closest('[data-e2kgo]'); if (g) { o.remove(); try { if (document.getElementById('ec2')) { const b = document.querySelector('#ec2 [data-e2="close"]'); if (b) b.click(); } window.__ec2Open(g.dataset.e2kgo); } catch (x) {} } }); }
    o.innerHTML = panelHtml(S); const p = o.querySelector('.pn'); if (p) p.scrollTop = 0;
  }
  window.__ec2ChkOpen = async d => { if (C.at) openPanel(d); await pull(true); if (!C.at || document.getElementById('e2k')) openPanel(d); };

  /* 첫 화면 띠: 맨 위 「아직 안 쓴 것」 띠 바로 아래 (없으면 생산일지 형식 줄 위) */
  function unzoom(w) { try { let z = 1, el = w.parentElement; while (el && el !== document.documentElement) { const v = parseFloat(getComputedStyle(el).zoom); if (v > 0) z *= v; el = el.parentElement; } w.style.zoom = z < 0.98 ? String(Math.min(1.5, 1 / z)) : ''; } catch (e) {} }
  function paintHome() {
    try { if (typeof FLD === 'undefined' || !FLD.open || FLD.step !== 'home') return; const box = document.getElementById('fld'); if (!box) return; addCss();
      const L = openDays(); const old = box.querySelector('.e2k-wrap');
      if (!L.length) { if (old) old.remove(); return; }
      const html = '<div class="e2k-wrap">' + L.slice(0, 3).map(S => barHtml(S, false)).join('') + (L.length > 3 ? '<div style="font-size:16px;font-weight:700">그 밖에 ' + (L.length - 3) + '일 더 있음</div>' : '') + '</div>';
      if (old) { if (old.outerHTML !== html) old.outerHTML = html; } else { const dm = box.querySelector('.dmiss-wrap'); const a = box.querySelector('.khsw') || box.querySelector('.fbr') || box.querySelector('.fsf-pk') || box.querySelector('.fsf');
        if (dm) dm.insertAdjacentHTML('afterend', html); else if (a) a.insertAdjacentHTML('beforebegin', html); else { const m = box.querySelector('.fpc-main') || box.querySelector('.fld-body') || box; m.insertAdjacentHTML('afterbegin', html); } }
      const w = box.querySelector('.e2k-wrap'); if (w) unzoom(w);
    } catch (e) {}
  }
  /* ECOUNT 입력 화면 맨 위 띠 */
  function paintEc2() {
    try { const box = document.getElementById('ec2'); if (!box || box.style.display === 'none') return; addCss();
      const d = typeof window.__ec2CurD === 'function' ? window.__ec2CurD() : null; const old = box.querySelector('.e2k-wrap');
      const S = d ? dayState(d) : null;
      if (!S || S.k === 'ok') { if (old) old.remove(); return; }
      const html = '<div class="e2k-wrap" data-d="' + E(d) + '">' + barHtml(S, true) + '</div>';
      if (old && old.outerHTML === html) return; if (old) old.remove(); box.insertAdjacentHTML('afterbegin', html);
    } catch (e) {}
  }
  document.addEventListener('click', e => { const b = e.target.closest && e.target.closest('[data-e2k]'); if (!b) return; e.preventDefault(); e.stopPropagation(); window.__ec2ChkOpen(b.dataset.e2k); }, true);

  /* 첫 화면 그릴 때마다 + 3분마다 새로 받기 */
  try { const _r = fieldRender; fieldRender = function () { const r = _r.apply(this, arguments); try { paintHome(); pull(false).then(paintHome); } catch (e) {} return r; }; } catch (e) {}
  let mo = null; const watchEc2 = () => { const b = document.getElementById('ec2'); if (!b || b.__e2k) return; b.__e2k = 1; pull(false).then(paintEc2); paintEc2(); mo = new MutationObserver(() => { if (!b.querySelector('.e2k-wrap') || b.querySelector('.e2k-wrap').dataset.d !== (window.__ec2CurD && window.__ec2CurD())) paintEc2(); }); mo.observe(b, { childList: true }); };
  new MutationObserver(() => watchEc2()).observe(document.body || document.documentElement, { childList: true });
  setInterval(() => { if (document.hidden) return; pull(true).then(() => { paintHome(); paintEc2(); }); }, 180000);
  setTimeout(() => { pull(true).then(() => { paintHome(); paintEc2(); }); }, 2500);
})();
