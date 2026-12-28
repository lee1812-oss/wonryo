/* ══ 생산실 앱 새 화면(시험) field2_ui.js · v003 2026-12-29 (v002 · v001 2026-12-28) ══
   v003 (상무님 요청 핵심 「생산품목과 그 생산에 소모된 원부재료를 터치로 입력」): ⑤ 쓴 원료를 새 화면 안에서 끝냄
     원료 목록 · 평소 양 · 소비기한(선입선출) · 추가 목록 = 이전 화면 ECOUNT 입력 화면을 보이지 않게 열어 그대로 읽음 · 값은 같은 초안 칸(S.ec2.draft) · 저장은 같은 「저장」 단추(doSave)
     제안 값은 회색 단추로만 · 이카운트 나눔 미리보기 = prod2_prep v008 plan 과 같은 식(평소 사용량에 없는 원료는 미리보기 없음)
     그 밖: 이전 화면 알림 띠를 새 화면 위 띠로 · 생산량 보낸 목록 오른쪽 · 되묻기(낱개 ≥ 박스 입수, 보통의 3배) · 더 보기 자주 쓰는 3개
   v002 (검수 반영): H1 금속 작업 후는 작업 전 → 제품 확인 뒤 시각에만 · 같은/이른 시각 막음 · 저장 뒤 첫 화면
     H2 저장된 줄은 「보기」 · 「이 기록 고치기」를 눌러야 편집 · 바꾼 값 없으면 저장 잠금 · H3 미래 시각(지금+1분 넘음) 저장 막음
     H4 품온은 제안 · 「같음」 없이 직접 입력 · 제안 근거는 FLD.autoHow 그대로 · H5 배합 · 급냉 단계(운영 fldTileStat · fldNext)
     H6 저장 뒤 새 생산(__ec2NewProd) · 종료 뒤 바뀐 기록 → 다시 저장 · 다시 보내기 · H7 보낸 뒤 결과 카드 · 두 번 보내기 막음
     되살림: 지난번 · 보통 빠른 단추, 소비기한 근거(__fxeDef.src), 오늘 보낸 전표, 날짜 ‹ ›, 위생 남은 칸, 작업 종료 진행 상황
   이혜영 상무님 요청 2026-12-28 「키오스크로 생산품목과 쓴 원부재료를 터치로 입력하면서 생산일지와 CCP 일지를 완성,
   직관적으로 보기 편하면서 K-HACCP과 이카운트 입력을 편리하게, 큰 틀은 그대로, 불필요한 부분은 더 쉽고 간단하게, 자동으로」
   - field2.html 에서만 켜짐(window.FIELD_UI2). field.html(운영 화면)에서는 아무것도 하지 않음.
   - 새 저장 길을 만들지 않는다. 저장은 지금 화면과 같은 함수만 부른다.
     ① 품목 고르기 = fldWs · ② 오븐 = fldStartForm → fldSave (지금 「빠른 저장」과 같은 길) · ③ 금속 = __fm3.writeRow (지금 시각 고르기 창과 같은 길)
     ④ 생산량 = 지금 생산량 화면의 「담기」(FLD.qx) → prodConfirm · ⑤ 쓴 원료 = 지금 ECOUNT 입력 화면(__ec2Open) · ⑥ 확인·종료 = __dayEnd.open
   - 화면은 #fld 안에 덮개(#fv2)로 그린다. 지금 화면은 덮개 아래에 그대로 있고, 확인 창·개선조치·ECOUNT 입력은 지금 화면 것을 그대로 띄운다.
   - 측정값은 지어내지 않는다: 오븐 값은 회색 「제안」으로만 보이고, 「측정값과 같음」을 누르거나 고친 칸만 저장된다(아무것도 안 누르면 저장 버튼이 잠김).
   - 지금 운영 중인 자동 입력(오븐 2시간 줄 확인 창, 금속 제품 확인 작업 전 + 2~3분, 위생 점검표 후보값)은 지금과 같게 둔다.
   - 원료 제품별 나눔 기준(조조 제안)은 공개 저장소에 숫자를 두지 않는다: ec2_std_prop.enc.json(AES-GCM, 열쇠 facKey) · 상무님 적용 전에는 계산에 쓰지 않음. */
(function () {
  if (!window.FIELD_APP || !window.FIELD_UI2 || window.__fv2) return;
  const CFG = window.FIELD_UI2 || {};
  const VER = CFG.ver || 'v001', BUILT = CFG.built || '';
  const API = window.__fv2 = { VER, BUILT };
  const fvOn = () => { try { return !!(ROOT && ROOT.isConnected && !ROOT.classList.contains('off')); } catch (e) { return false; } };
  const say = (m, ms) => { if (fvOn() && API.flash) { try { API.flash(m, ms); return; } catch (e) { } } try { toast(m, ms); } catch (e) { } };   /* v003: 새 화면이 보일 때는 화면 위 띠만(이전 화면 검은 알림 띠 겹침 없앰) */
  const E = s => { try { return esc(s); } catch (e) { return String(s == null ? '' : s).replace(/[&<>"]/g, c => ({ '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;' })[c]); } };
  const mm = t => { const m = /^(\d{1,2}):(\d{2})$/.exec(t || ''); return m ? +m[1] * 60 + +m[2] : null; };
  const hm = n => { n = ((n % 1440) + 1440) % 1440; return String(Math.floor(n / 60)).padStart(2, '0') + ':' + String(n % 60).padStart(2, '0'); };
  const n0 = v => Number(v) || 0;
  const f1 = n => { try { return fmt(Math.round(n * 1000) / 1000); } catch (e) { return String(Math.round(n * 1000) / 1000); } };
  const D = () => fldD();
  const short = n => { try { return fldShort(n); } catch (e) { return n; } };
  const itemOf = c => { try { return prodItem(c) || { code: c, name: c, unit: '' }; } catch (e) { return { code: c, name: c, unit: '' }; } };
  const famOf = c => { try { return prodFamily(itemOf(c)) || null; } catch (e) { return null; } };
  const headOf = c => { const F = famOf(c); return F && F.B ? F.B.code : c; };
  const famCodes = c => { const F = famOf(c); return F ? [F.B, F.E, F.N].filter(Boolean).map(x => x.code) : [c]; };
  const pic = n => { try { return fldPic(n) || ''; } catch (e) { return ''; } };
  const wk = () => { try { return fldWk() || ''; } catch (e) { return ''; } };

  /* ── 디자인 시스템 + 이 화면 규칙 (#fv2 아래에만) ── */
  if (!document.querySelector('link[href*="drawbread-ds.css"]')) { const l = document.createElement('link'); l.rel = 'stylesheet'; l.href = 'https://lee1812-oss.github.io/drawbread/ds/v1/drawbread-ds.css'; document.head.appendChild(l); }
  const st = document.createElement('style'); st.id = 'fv2-css';
  st.textContent = [
    '#fv2{position:fixed;left:0;right:0;bottom:0;top:0;z-index:60;display:flex;flex-direction:column;background:#FAF6F0;color:#2B1D14;overflow:hidden;-webkit-user-select:none;user-select:none;word-break:keep-all;overflow-wrap:break-word}',
    '#fv2.off{display:none}',
    '#fv2 *{box-sizing:border-box}',
    '#fv2 button{cursor:pointer;-webkit-tap-highlight-color:transparent;touch-action:manipulation;font-family:inherit;color:inherit}',
    '#fv2 .nw{white-space:nowrap}',
    '@media (max-height:860px){#fv2{--db-btn-h:96px;--db-input-h:72px}}',
    /* 맨 위 줄 */
    '#fv2 .v2-top{background:#fff;border-bottom:1px solid var(--db-line);padding:6px 16px;display:flex;align-items:center;gap:12px;flex:none}',
    '#fv2 .v2-brand{display:flex;align-items:center;gap:10px;background:none;border:0;padding:0 6px 0 0;min-height:54px}',
    '#fv2 .v2-brand img{width:48px;height:48px;border-radius:10px;border:1px solid var(--db-line);object-fit:contain;background:#fff}',
    '#fv2 .v2-brand b{font-size:var(--db-fs-head);font-weight:800;white-space:nowrap}',
    '#fv2 .v2-date{font-size:var(--db-fs-head);font-weight:800;padding:0 12px;border-left:2px solid var(--db-line);white-space:nowrap}',
    '#fv2 .v2-ver{display:inline-flex;align-items:center;min-height:40px;padding:0 12px;border-radius:8px;background:var(--db-brown-tint);border:1px solid var(--db-line);font-size:17px;font-weight:800;white-space:nowrap}',
    '#fv2 .v2-top .sp{flex:1}',
    '#fv2 .v2-tb{min-height:54px;padding:0 16px;border-radius:8px;border:2px solid var(--db-line-strong);background:#fff;font-size:var(--db-fs-small);font-weight:800;white-space:nowrap}',
    '#fv2 .v2-tb.who{border-color:var(--db-brown);color:var(--db-brown)}',
    /* 진행 단계 줄 */
    '#fv2 .v2-rail{display:grid;grid-template-columns:repeat(var(--n,6),minmax(0,1fr));gap:8px;padding:8px 16px;background:#fff;border-bottom:1px solid var(--db-line);flex:none}',
    '#fv2 .v2-st{min-height:62px;border-radius:8px;border:2px solid var(--db-line);background:#fff;display:flex;align-items:center;gap:8px;padding:4px 10px;text-align:left;min-width:0}',
    '#fv2 .v2-st i{font-style:normal;flex:none;width:34px;height:34px;border-radius:50%;background:var(--db-brown-tint);font-weight:800;font-size:18px;display:grid;place-items:center}',
    '#fv2 .v2-st span{display:block;font-size:19px;font-weight:800;line-height:1.15;white-space:nowrap;overflow:hidden;text-overflow:ellipsis}',
    '#fv2 .v2-st small{display:block;font-size:17px;font-weight:700;color:var(--db-sub);line-height:1.2;white-space:nowrap;overflow:hidden;text-overflow:ellipsis}',
    '#fv2 .v2-st>div{min-width:0}',
    '#fv2 .v2-st.done{border-color:var(--db-green);background:var(--db-green-tint)}#fv2 .v2-st.done i{background:var(--db-green);color:#fff}#fv2 .v2-st.done small{color:var(--db-green)}',
    '#fv2 .v2-st.now{border-color:var(--db-brown);background:var(--db-brown)}#fv2 .v2-st.now span,#fv2 .v2-st.now small{color:#fff}#fv2 .v2-st.now i{background:#fff;color:var(--db-brown)}',
    '#fv2 .v2-st.cur{box-shadow:inset 0 -7px 0 var(--db-ink)}',
    /* 본문 */
    '#fv2 .v2-main{flex:1;min-height:0;overflow:auto;padding:12px 16px;-webkit-overflow-scrolling:touch}',
    '#fv2 .v2-cols{display:grid;grid-template-columns:minmax(0,1.45fr) minmax(0,1fr);gap:16px;align-items:start}',
    '#fv2 .v2-cols3{display:grid;grid-template-columns:minmax(0,.72fr) minmax(0,1.62fr) minmax(0,.95fr);gap:12px;align-items:start}',
    '#fv2 .v2-card{background:#fff;border:1px solid var(--db-line);border-radius:10px;padding:14px 16px}',
    '#fv2 .v2-card+.v2-card{margin-top:12px}',
    '#fv2 .v2-h{font-size:var(--db-fs-head);font-weight:800;line-height:1.3;margin:0 0 6px;display:flex;align-items:center;gap:10px;flex-wrap:wrap}',
    '#fv2 .v2-sub{font-size:var(--db-fs-small);font-weight:600;color:var(--db-sub);line-height:1.45;margin:2px 0 8px}',
    '#fv2 .v2-num{font-size:var(--db-fs-title);font-weight:800;font-variant-numeric:tabular-nums;line-height:1.1;white-space:nowrap}',
    '#fv2 .v2-unit{font-size:var(--db-fs-small);font-weight:700;color:var(--db-sub);margin-left:4px}',
    '#fv2 .tag{display:inline-flex;align-items:center;gap:4px;min-height:34px;padding:0 10px;border-radius:8px;font-size:17px;font-weight:800;white-space:nowrap;border:1px solid var(--db-line);background:#fff;color:var(--db-ink)}',
    '#fv2 .tag.ok{background:var(--db-green-tint);border-color:var(--db-green);color:var(--db-green)}#fv2 .tag.warn{background:var(--db-orange-tint);border-color:var(--db-orange);color:var(--db-orange)}#fv2 .tag.bad{background:var(--db-red-tint);border-color:var(--db-red);color:var(--db-red)}#fv2 .tag.now{background:var(--db-brown);border-color:var(--db-brown);color:#fff}#fv2 .tag.mute{color:var(--db-sub)}',
    /* 지금 할 일 */
    '#fv2 .v2-hero{border:3px solid var(--db-brown);display:grid;grid-template-columns:minmax(0,1fr) auto;gap:16px;align-items:center}',
    '#fv2 .v2-hero .k{font-size:var(--db-fs-small);font-weight:800;color:var(--db-brown)}',
    '#fv2 .v2-hero .t{font-size:var(--db-fs-title);font-weight:800;line-height:1.25;margin:2px 0;text-wrap:balance}',
    '#fv2 .v2-hero .s{font-size:var(--db-fs-small);font-weight:700;color:var(--db-sub)}',
    '#fv2 .v2-go{min-height:var(--db-btn-h,96px);min-width:220px;padding:0 24px;border-radius:10px;border:0;background:var(--db-brown);color:#fff!important;font-size:var(--db-fs-head);font-weight:800;white-space:nowrap}',
    '#fv2 .v2-go:active{background:var(--db-brown-dark)}',
    '#fv2 .v2-go[disabled]{background:#CFC6BE;color:#4b423c!important;cursor:not-allowed}',
    /* 품목 × 단계 표 */
    '#fv2 .v2-mx{width:100%;border-collapse:separate;border-spacing:0 8px;table-layout:fixed}',
    '#fv2 .v2-mx th{font-size:var(--db-fs-small);font-weight:800;color:var(--db-sub);text-align:left;padding:0 6px}',
    '#fv2 .v2-mx th:first-child{width:31%}',
    '#fv2 .v2-mx td{padding:0 3px;vertical-align:middle}',
    '#fv2 .v2-mx td.nm{font-size:var(--db-fs-body);font-weight:800;line-height:1.2;padding-left:0}',
    '#fv2 .v2-mx td.nm div{display:flex;align-items:center;gap:10px}',
    '#fv2 .v2-ph{width:54px;height:54px;border-radius:10px;overflow:hidden;flex:none;background:var(--db-brown-tint);border:1px solid var(--db-line)}#fv2 .v2-ph img{width:100%;height:100%;object-fit:cover;display:block}',
    '#fv2 .v2-cell{width:100%;min-height:72px;border-radius:8px;border:2px solid var(--db-line);background:#fff;padding:4px 10px;text-align:left;line-height:1.2}',
    '#fv2 .v2-cell b{display:block;font-size:19px;font-weight:800}#fv2 .v2-cell small{display:block;font-size:17px;font-weight:700;color:var(--db-sub);line-height:1.25}',
    '#fv2 .v2-cell.done{border-color:var(--db-green);background:var(--db-green-tint)}#fv2 .v2-cell.done b{color:var(--db-green)}',
    '#fv2 .v2-cell.now{border-color:var(--db-brown);background:var(--db-brown)}#fv2 .v2-cell.now b,#fv2 .v2-cell.now small{color:#fff}',
    '#fv2 .v2-cell.na{background:#F4F1EE;border-style:dashed}#fv2 .v2-cell.na b{color:var(--db-sub)}',
    /* 하루에 한 번 */
    '#fv2 .v2-day{display:grid;gap:8px}',
    '#fv2 .v2-dr{display:grid;grid-template-columns:minmax(0,1fr) auto;align-items:center;gap:10px;min-height:80px;border:2px solid var(--db-line);border-radius:8px;background:#fff;padding:6px 12px;text-align:left;width:100%}',
    '#fv2 .v2-dr b{font-size:var(--db-fs-body);font-weight:800;display:block;line-height:1.25}#fv2 .v2-dr small{font-size:17px;font-weight:700;color:var(--db-sub);display:block;line-height:1.3}',
    '#fv2 .v2-dr.done{border-color:var(--db-green);background:var(--db-green-tint)}#fv2 .v2-dr.warn{border-color:var(--db-orange);background:var(--db-orange-tint)}#fv2 .v2-dr.now{border-color:var(--db-brown);border-width:3px}',
    /* 품목 고르기 */
    '#fv2 .v2-pick{display:grid;grid-template-columns:repeat(4,minmax(0,1fr));gap:10px}',
    '#fv2 .v2-pk{min-height:112px;border:2px solid var(--db-line);background:#fff;border-radius:10px;padding:8px 10px;display:grid;grid-template-columns:72px minmax(0,1fr);gap:10px;align-items:center;text-align:left;position:relative}',
    '#fv2 .v2-pk .v2-ph{width:72px;height:72px}',
    '#fv2 .v2-pk b{font-size:20px;font-weight:800;line-height:1.2;display:block}#fv2 .v2-pk small{font-size:16px;font-weight:700;color:var(--db-sub);display:block;line-height:1.3}',
    '#fv2 .v2-pk.on{border:3px solid var(--db-brown);background:var(--db-brown-tint)}#fv2 .v2-pk.on::after{content:"✓ 고름";position:absolute;right:6px;bottom:6px;background:var(--db-brown);color:#fff;border-radius:6px;font-size:16px;font-weight:800;padding:2px 8px}',
    '#fv2 .v2-pk.had{opacity:.6}#fv2 .v2-pk.had::after{content:"오늘 시작함";position:absolute;right:6px;bottom:6px;background:var(--db-green);color:#fff;border-radius:6px;font-size:16px;font-weight:800;padding:2px 8px}',
    '#fv2 .v2-tabs{display:flex;gap:8px;flex-wrap:wrap;margin:0 0 10px}',
    '#fv2 .v2-tab{min-height:54px;padding:0 18px;border-radius:8px;border:2px solid var(--db-line-strong);background:#fff;font-size:var(--db-fs-small);font-weight:800}#fv2 .v2-tab.on{background:var(--db-brown);color:#fff;border-color:var(--db-brown)}',
    /* 왼쪽 순서 */
    '#fv2 .v2-seq{display:grid;gap:8px}',
    '#fv2 .v2-sq{display:grid;grid-template-columns:36px minmax(0,1fr);gap:8px;align-items:center;min-height:64px;border:2px solid var(--db-line);border-radius:8px;background:#fff;padding:4px 10px;text-align:left;width:100%}',
    '#fv2 .v2-sq i{font-style:normal;width:32px;height:32px;border-radius:50%;background:var(--db-brown-tint);display:grid;place-items:center;font-weight:800;font-size:17px}',
    '#fv2 .v2-sq b{display:block;font-size:19px;font-weight:800;line-height:1.2}#fv2 .v2-sq small{display:block;font-size:16px;font-weight:700;color:var(--db-sub)}',
    '#fv2 .v2-sq.done{border-color:var(--db-green);background:var(--db-green-tint)}#fv2 .v2-sq.done i{background:var(--db-green);color:#fff}',
    '#fv2 .v2-sq.cur{border:3px solid var(--db-brown);background:var(--db-brown-tint)}#fv2 .v2-sq.cur i{background:var(--db-brown);color:#fff}',
    '#fv2 .v2-chips{display:flex;gap:8px;flex-wrap:wrap;margin:0 0 10px}',
    '#fv2 .v2-chip{min-height:54px;padding:0 14px;border-radius:8px;border:2px solid var(--db-line-strong);background:#fff;font-size:19px;font-weight:800;display:inline-flex;align-items:center;gap:8px}#fv2 .v2-chip.on{border:3px solid var(--db-brown);background:var(--db-brown-tint)}#fv2 .v2-chip .v2-ph{width:40px;height:40px;border-radius:8px}',
    /* 측정값 카드 */
    '#fv2 .v2-fields{display:grid;gap:8px}',
    '#fv2 .v2-f{display:grid;grid-template-columns:minmax(0,1fr) auto;gap:10px;align-items:center;min-height:76px;border:2px solid var(--db-line-strong);border-radius:10px;background:#fff;padding:4px 12px;text-align:left;width:100%}',
    '#fv2 .v2-f .lb{font-size:19px;font-weight:800;color:var(--db-sub);line-height:1.2}#fv2 .v2-f .std{font-size:19px;font-weight:800;color:var(--db-sub);line-height:1.25}',
    '#fv2 .v2-f.sel{border:3px solid var(--db-ink);box-shadow:0 0 0 2px var(--db-ink) inset}',
    '#fv2 .v2-f.sug .v2-num{color:#9A8F87}#fv2 .v2-f.sug .sg{font-size:16px;font-weight:800;color:var(--db-orange);margin-left:6px}',
    '#fv2 .v2-f.ok{border-color:var(--db-green);background:var(--db-green-tint)}#fv2 .v2-f.bad{border-color:var(--db-red);background:var(--db-red-tint)}',
    '#fv2 .v2-f .rt{display:flex;gap:8px;align-items:center}#fv2 .v2-f .rt .v2-okb{margin-left:16px}',
    '#fv2 .v2-f .ref{font-size:17px;font-weight:700;color:#7A706A;margin-left:8px}',
    '#fv2 .v2-sm{min-height:58px;min-width:58px;border-radius:8px;border:2px solid var(--db-line-strong);background:#fff;font-size:24px;font-weight:800}',
    '#fv2 .v2-okb{min-height:58px;padding:0 12px;border-radius:8px;border:2px solid var(--db-brown);background:#fff;color:var(--db-brown)!important;font-size:18px;font-weight:800;white-space:nowrap}',
    '#fv2 .v2-okb.on{background:var(--db-green);border-color:var(--db-green);color:#fff!important}',
    '#fv2 .v2-all{width:100%;min-height:60px;border-radius:10px;border:2px solid var(--db-green);background:var(--db-green-tint);color:var(--db-green)!important;font-size:var(--db-fs-body);font-weight:800;margin:0 0 8px}',
    '#fv2 .v2-bad{color:var(--db-red);font-weight:800;font-size:17px}',
    /* 숫자판 */
    '#fv2 .v2-pad{display:grid;grid-template-columns:repeat(3,1fr);gap:8px}',
    '#fv2 .v2-pad button{min-height:64px;border-radius:8px;border:2px solid var(--db-line-strong);background:#fff;font-size:28px;font-weight:800;font-variant-numeric:tabular-nums}',
    '#fv2 .v2-pad button:active,#fv2 .v2-sm:active,#fv2 .v2-ox button:active{background:var(--db-brown-tint)}',
    '#fv2 .v2-padhd{font-size:19px;font-weight:800;margin:0 0 6px;min-height:28px}',
    /* 금속 O/X */
    '#fv2 .v2-ox{display:grid;grid-template-columns:minmax(0,1fr) 220px 220px;gap:16px;align-items:center;min-height:84px;border-bottom:1px solid var(--db-line);padding:4px 0}',
    '#fv2 .v2-ox span{font-size:20px;font-weight:800;line-height:1.2}#fv2 .v2-ox span small{display:block;font-size:17px;color:var(--db-sub);font-weight:700}',
    '#fv2 .v2-ox button em{font-style:normal;display:block;font-size:17px;font-weight:800;color:var(--db-green)}#fv2 .v2-ox button em.x{color:var(--db-red)}#fv2 .v2-ox button.on em{color:#fff}',
    '#fv2 .v2-ox button{min-height:76px;line-height:1.15;border-radius:8px;border:2px solid var(--db-line-strong);background:#fff;font-size:19px;font-weight:800}',
    '#fv2 .v2-ox button.on{background:var(--db-ink);border-color:var(--db-ink);color:#fff!important}#fv2 .v2-ox button.on.bad{background:var(--db-red);border-color:var(--db-red)}',
    '#fv2 .v2-mt{display:grid;grid-template-columns:repeat(3,minmax(0,1fr));gap:8px;margin:0 0 10px}',
    '#fv2 .v2-mt button{min-height:84px;border-radius:10px;border:2px solid var(--db-line);background:#fff;text-align:left;padding:8px 12px}',
    '#fv2 .v2-mt button b{display:block;font-size:20px;font-weight:800}#fv2 .v2-mt button small{display:block;font-size:17px;font-weight:700;color:var(--db-sub)}',
    '#fv2 .v2-mt button.done{border-color:var(--db-green);background:var(--db-green-tint)}#fv2 .v2-mt button.cur{border:3px solid var(--db-brown);background:var(--db-brown-tint)}',
    /* 시각 */
    '#fv2 .v2-time{display:flex;align-items:center;gap:6px;flex-wrap:nowrap;margin:0 0 8px;padding:6px 10px;border:2px solid var(--db-line);border-radius:10px;background:#fff;overflow:hidden}',
    '#fv2 .v2-time .v2-num{margin-right:6px}#fv2 .v2-time.sel{border:3px solid var(--db-ink)}',
    '#fv2 .v2-time button[disabled]{opacity:.45;cursor:not-allowed}',
    '#fv2 .v2-time button{min-height:54px;padding:0 9px;border-radius:8px;border:2px solid var(--db-line-strong);background:#fff;font-size:17px;font-weight:800;white-space:nowrap;flex:none}#fv2 .v2-time .lb{white-space:nowrap}',
    /* 생산량 칸 */
    '#fv2 .v2-qu{display:grid;grid-template-columns:repeat(var(--n,3),minmax(0,1fr));gap:8px}',
    '#fv2 .v2-q{display:grid;grid-template-columns:minmax(0,1fr);gap:6px;align-items:center;min-height:88px;border:2px solid var(--db-line-strong);border-radius:10px;background:#fff;padding:6px 12px;text-align:left;width:100%}',
    '#fv2 .v2-q.sel{border:3px solid var(--db-ink)}#fv2 .v2-q .k{font-size:20px;font-weight:800}#fv2 .v2-q .s{font-size:16px;font-weight:700;color:var(--db-sub)}#fv2 .v2-q .s.ok{color:var(--db-green)}',
    '#fv2 .v2-sum{margin:10px 0 0;padding:10px 12px;border-radius:10px;background:var(--db-brown-tint);font-size:19px;font-weight:700;line-height:1.5}',
    '#fv2 .v2-exp{margin:10px 0 0;padding:10px 12px;border-radius:10px;border:2px solid var(--db-line);background:#fff}',
    '#fv2 .v2-exp .row{display:flex;gap:8px;flex-wrap:wrap;margin-top:6px}#fv2 .v2-exp .row button{min-height:54px;padding:0 12px;border-radius:8px;border:2px solid var(--db-line-strong);background:#fff;font-size:17px;font-weight:800}',
    /* 표 */
    '#fv2 table.v2-t{width:100%;border-collapse:collapse;font-size:18px}#fv2 table.v2-t th{background:var(--db-brown-tint);text-align:left;font-size:17px;font-weight:800;padding:6px 8px;border-bottom:1px solid var(--db-line)}',
    '#fv2 table.v2-t td{padding:6px 8px;border-bottom:1px solid var(--db-line);font-weight:600;vertical-align:top}#fv2 table.v2-t td.n{text-align:right;font-variant-numeric:tabular-nums;white-space:nowrap;font-weight:800}',
    '#fv2 .v2-li{display:grid;grid-template-columns:auto minmax(0,1fr) auto;gap:10px;align-items:center;min-height:70px;border-bottom:1px solid var(--db-line);padding:4px 0}',
    '#fv2 .v2-li b{font-size:20px;font-weight:800;display:block}#fv2 .v2-li small{font-size:17px;font-weight:700;color:var(--db-sub);display:block}',
    '#fv2 .v2-li button{min-height:56px;padding:0 14px;border-radius:8px;border:2px solid var(--db-brown);background:#fff;color:var(--db-brown)!important;font-size:18px;font-weight:800}',
    '#fv2 .v2-chk{display:flex;gap:12px;align-items:center;min-height:80px;border:3px solid var(--db-line-strong);border-radius:10px;padding:10px 14px;background:#fff;font-size:20px;font-weight:800;width:100%;text-align:left}',
    '#fv2 .v2-chk i{font-style:normal;width:44px;height:44px;border-radius:8px;border:3px solid var(--db-line-strong);display:grid;place-items:center;font-size:28px;flex:none;background:#fff}',
    '#fv2 .v2-chk.on{border-color:var(--db-green);background:var(--db-green-tint)}#fv2 .v2-chk.on i{background:var(--db-green);border-color:var(--db-green);color:#fff}',
    '#fv2 .v2-note{padding:10px 12px;border-radius:10px;font-size:18px;font-weight:700;line-height:1.45;margin:8px 0;border:1px solid var(--db-line);background:#fff}',
    '#fv2 .v2-note.ok{background:var(--db-green-tint);border-color:var(--db-green)}#fv2 .v2-note.warn{background:var(--db-orange-tint);border-color:var(--db-orange)}#fv2 .v2-note.bad{background:var(--db-red-tint);border-color:var(--db-red)}#fv2 .v2-note.info{background:#F1F4F8;border-color:#C9D3DF}',
    '#fv2 .v2-big{width:100%;min-height:72px;border-radius:10px;border:2px solid var(--db-brown);background:#fff;color:var(--db-brown)!important;font-size:var(--db-fs-body);font-weight:800;margin-top:8px}',
    /* 아래 줄 */
    '#fv2 .v2-bot{flex:none;display:flex;align-items:center;gap:12px;padding:8px 16px;background:#fff;border-top:1px solid var(--db-line)}',
    '#fv2 .v2-bot .home{min-height:64px;padding:0 18px;border-radius:8px;border:2px solid var(--db-line-strong);background:#fff;font-size:var(--db-fs-small);font-weight:800;white-space:nowrap}',
    '#fv2 .v2-bot .sig{flex:1;min-width:0;font-size:17px;font-weight:700;color:var(--db-sub);line-height:1.3}',
    '#fv2 .v2-bot .v2-go{min-height:72px}',
    /* v002 검수 반영 */
    '#fv2 .v2-f{min-height:70px;padding:3px 12px}#fv2 .v2-fields{gap:6px}#fv2 .v2-seqc{padding:8px}#fv2 .v2-seqc .v2-mt{margin:0}#fv2 .v2-seqc .v2-mt button{min-height:56px;padding:2px 8px}#fv2 .v2-pad button{min-height:60px}#fv2 .v2-padhd{margin:0 0 4px}#fv2 .v2-seqc .v2-mt button b{font-size:18px}#fv2 .v2-st i{width:30px;height:30px;font-size:17px}#fv2 .v2-st{padding:4px 8px;gap:6px}',
    '#fv2 .v2-msg{margin:0 0 10px;padding:12px 16px;border-radius:10px;font-size:19px;font-weight:800;line-height:1.4;border:2px solid var(--db-line)}#fv2 .v2-msg.ok{background:var(--db-green-tint);border-color:var(--db-green);color:var(--db-green)}#fv2 .v2-msg.bad{background:var(--db-red-tint);border-color:var(--db-red);color:var(--db-red)}',
    '#fv2 .v2-stage{display:inline-flex;align-items:center;min-height:44px;padding:0 14px;border-radius:8px;font-size:26px;font-weight:800;color:#fff;background:var(--db-brown)}#fv2 .v2-stage.post{background:#1F3A68}#fv2 .v2-stage.item{background:#5A4E46}',
    '#fv2 .v2-ro{display:grid;gap:6px;margin:6px 0 10px}#fv2 .v2-ro div{display:flex;justify-content:space-between;gap:10px;padding:10px 12px;border-radius:8px;background:#F6F2EC;font-size:20px;font-weight:800}#fv2 .v2-ro div span{color:var(--db-sub);font-size:19px}',
    '#fv2 .v2-sec{min-height:72px;padding:0 22px;border-radius:10px;border:2px solid var(--db-brown);background:#fff;color:var(--db-brown)!important;font-size:var(--db-fs-body);font-weight:800;white-space:nowrap}',
    '#fv2 .v2-qv{display:flex;gap:10px;flex-wrap:wrap;margin:10px 0 0}#fv2 .v2-qv button{min-height:64px;padding:4px 16px;border-radius:10px;border:2px solid var(--db-brown);background:#fff;color:var(--db-brown)!important;font-size:20px;font-weight:800;line-height:1.15;text-align:left}#fv2 .v2-qv button small{display:block;font-size:17px;font-weight:700;color:var(--db-sub)}',
    '#fv2 .v2-sent{border:3px solid var(--db-green);background:var(--db-green-tint);border-radius:12px;padding:16px 18px}#fv2 .v2-sent b.big{display:block;font-size:26px;font-weight:800;color:var(--db-green);line-height:1.3}#fv2 .v2-sent p{font-size:20px;font-weight:800;margin:6px 0 0;line-height:1.4}',
    '#fv2 .v2-dn{min-height:54px;min-width:54px;border-radius:8px;border:2px solid var(--db-line-strong);background:#fff;font-size:24px;font-weight:800}#fv2 .v2-dwrap{display:flex;align-items:center;gap:6px}#fv2 .v2-dwrap.past .v2-date{color:var(--db-orange)}#fv2 .v2-today{min-height:54px;padding:0 12px;border-radius:8px;border:2px solid var(--db-orange);background:var(--db-orange-tint);color:var(--db-orange)!important;font-size:17px;font-weight:800;white-space:nowrap}',
    '#fv2 .v2-ini{display:grid;place-items:center;width:100%;height:100%;font-size:30px;font-weight:800;color:var(--db-brown)}',
    '#fv2 .v2-prog{margin:8px 0 0;padding:0;list-style:none;display:grid;gap:6px}#fv2 .v2-prog li{display:flex;gap:10px;align-items:center;font-size:19px;font-weight:800;padding:8px 10px;border-radius:8px;background:#F6F2EC}#fv2 .v2-prog li.ok{background:var(--db-green-tint);color:var(--db-green)}#fv2 .v2-prog li.bad{background:var(--db-red-tint);color:var(--db-red)}#fv2 .v2-prog li.warn{background:var(--db-orange-tint);color:var(--db-orange)}#fv2 .v2-prog li small{font-size:17px;color:var(--db-sub);margin-left:auto;white-space:nowrap}',
    '#fv2 .v2-pad.nodot button[data-k="."]{display:none}#fv2 .v2-pad.nodot button[data-k="0"]{grid-column:span 2}',
    'body.fv2-ech #ec2{position:fixed!important;left:-30000px!important;top:0!important;width:900px!important;height:700px!important;visibility:hidden!important;pointer-events:none!important}',
    'body:has(#fv2:not(.off)) #toast{display:none!important}',
    '#fv2 .v2-mr{border:2px solid var(--db-line);border-radius:10px;background:#fff;padding:10px 12px;margin:0 0 10px}',
    '#fv2 .v2-mr.need{border-color:var(--db-orange);background:var(--db-orange-tint)}#fv2 .v2-mr.opt{background:#FBF9F6}',
    '#fv2 .v2-mr.sel{border-color:var(--db-ink);box-shadow:inset 0 0 0 2px var(--db-ink)}',
    '#fv2 .v2-mrh{display:flex;align-items:center;gap:10px;justify-content:space-between}#fv2 .v2-mrh b{font-size:22px;font-weight:800;line-height:1.25}',
    '#fv2 .v2-mrg{font-size:17px;font-weight:700;color:var(--db-sub);margin:2px 0 6px;line-height:1.35}',
    '#fv2 .v2-mrv{display:flex;align-items:center;gap:8px;flex-wrap:wrap}#fv2 .v2-mrv .sp{flex:1}',
    '#fv2 .v2-mval{font-size:34px;font-weight:800;font-variant-numeric:tabular-nums;min-width:80px}#fv2 .v2-mval.empty{color:#9A8F86}',
    '#fv2 .v2-sm2{min-height:56px;padding:0 14px;border-radius:8px;border:2px solid var(--db-line-strong);background:#fff;font-size:18px;font-weight:800;white-space:nowrap}#fv2 .v2-sm2.on{background:var(--db-ink);color:#fff;border-color:var(--db-ink)}',
    '#fv2 .v2-sgs{display:flex;gap:8px;flex-wrap:wrap;margin-top:8px}',
    '#fv2 .v2-sg{min-height:56px;padding:4px 12px;border-radius:8px;border:2px dashed #B3A79C;background:#F3EFEB;color:#4E453E;font-size:18px;font-weight:700;text-align:left;line-height:1.2}#fv2 .v2-sg b{font-size:20px;color:#2B1D14}#fv2 .v2-sg small{display:block;font-size:17px;font-weight:600;color:#6B6058}',
    '#fv2 .v2-mxp{display:flex;align-items:center;gap:8px;flex-wrap:wrap;margin-top:8px;font-size:17px;font-weight:700;color:var(--db-sub)}#fv2 .v2-mxp b{color:var(--db-ink)}#fv2 .v2-mxp.bad,#fv2 .v2-mxp.bad b{color:#B42318}',
    '#fv2 .v2-dpk{position:relative;display:inline-flex;align-items:center;min-height:54px;padding:0 14px;border-radius:8px;border:2px solid var(--db-line-strong);background:#fff;font-size:17px;font-weight:800;color:var(--db-ink);overflow:hidden}#fv2 .v2-dpk input{position:absolute;inset:0;opacity:0;width:100%;height:100%;cursor:pointer}',
    '#fv2 .v2-h3{font-size:19px;font-weight:800;margin:14px 0 8px}#fv2 .v2-h3 small{font-size:17px;color:var(--db-sub);font-weight:700;margin-left:6px}',
    '#fv2 .v2-srch{width:100%;min-height:60px;border:2px solid var(--db-line-strong);border-radius:8px;padding:0 14px;font-size:20px;font-family:inherit;-webkit-user-select:text;user-select:text;background:#fff}',
    '#fv2 .v2-mprod.wide{margin-bottom:12px;padding-top:10px;padding-bottom:10px}#fv2 .v2-mprod .v2-chip{min-height:48px}',
    '#fv2 .v2-mr .v2-sm{min-height:56px;min-width:60px}#fv2 .v2-mrv{min-height:58px}',
    '@media (max-height:860px){#fv2 .v2-hero{padding:10px 16px}#fv2 .v2-hero .t{font-size:26px;margin:0}#fv2 .v2-mx{border-spacing:0 6px}#fv2 .v2-cell{min-height:62px;padding:3px 8px}#fv2 .v2-ph{width:44px;height:44px}#fv2 .v2-dr{min-height:66px}#fv2 .v2-main>.v2-note,#fv2 .v2-cols .v2-note{margin:8px 0}}',
    '@media (max-height:860px){#fv2 .v2-card:has(.v2-qu)>.v2-sub{display:none}#fv2 .v2-exp{display:grid;grid-template-columns:auto minmax(0,1fr);column-gap:14px;align-items:center;padding:8px 12px;margin-top:8px}#fv2 .v2-exp>*{grid-column:1/-1}#fv2 .v2-exp>.lb{grid-column:1}#fv2 .v2-exp>.lb+div{grid-column:2}#fv2 .v2-exp .row{margin-top:4px}#fv2 .v2-qv{margin-top:8px}#fv2 .v2-qv button{min-height:56px;padding:2px 14px}#fv2 .v2-qu>*{padding-top:6px;padding-bottom:6px}#fv2 .v2-sum{margin-top:6px}}',
    '#fv2 .v2-t small{font-size:17px!important}',
    '#fv2 .v2-mstrip{background:#fff;border:1px solid var(--db-line);border-radius:10px;padding:8px 14px;margin:0 0 12px;font-size:19px;font-weight:700;line-height:1.45}#fv2 .v2-mstrip>b:first-child{color:var(--db-sub);margin-right:6px}#fv2 .v2-mstrip.warn{border:2px solid var(--db-orange);background:var(--db-orange-tint)}',
    '#fv2 .v2-q3{display:grid;grid-template-columns:repeat(3,minmax(0,1fr));gap:10px;margin:0 0 12px}#fv2 .v2-q3b{min-height:96px;border-radius:10px;border:2px solid var(--db-brown);background:#fff;font-size:21px;font-weight:800;display:flex;flex-direction:column;align-items:center;justify-content:center;gap:4px}#fv2 .v2-q3b span{font-size:30px}',
    '#fv2 .v2-clr{width:100%;min-height:54px;margin-top:8px;border-radius:8px;border:2px solid var(--db-line);background:#fff;font-size:17px;font-weight:800;color:var(--db-sub)}',
    'body:has(#fv2:not(.off)) #modalBody .row button.btn{min-height:80px;padding:0 30px;font-size:22px;font-weight:800;margin-left:16px}body:has(#fv2:not(.off)) #modalBody .v2-msum{font-size:26px;font-weight:800;margin:0 0 10px;color:#2B1D14}',
    /* 세로·좁은 화면 */
    '#fv2 .v2-chipcol{flex-direction:column}@media (max-width:1000px){#fv2 .v2-chipcol{flex-direction:row}#fv2 .v2-cols,#fv2 .v2-cols3{grid-template-columns:minmax(0,1fr)}#fv2 .v2-pick{grid-template-columns:repeat(2,minmax(0,1fr))}#fv2 .v2-rail{grid-template-columns:repeat(4,minmax(0,1fr))}#fv2 .v2-top{flex-wrap:wrap;row-gap:4px}#fv2 .v2-ver{font-size:17px;order:9;flex-basis:100%;justify-content:center}#fv2 .v2-date{padding:0 6px}#fv2 .v2-brand b{font-size:20px}#fv2 .v2-padwrap{position:sticky;bottom:-12px;z-index:2;margin:0 -16px -12px;padding:6px 16px 12px;background:#FAF6F0;box-shadow:0 -4px 10px rgba(0,0,0,.12)}#fv2 .v2-padwrap .v2-card{padding:8px 10px}#fv2 .v2-padwrap .v2-pad button{min-height:56px}#fv2 .v2-hero{grid-template-columns:minmax(0,1fr)}#fv2 .v2-go{min-width:0}}',
    '@media (max-width:640px){#fv2 .v2-top{flex-wrap:wrap}#fv2 .v2-ox{grid-template-columns:minmax(0,1fr) 100px 100px}#fv2 .v2-mt{grid-template-columns:minmax(0,1fr)}}',
    '@media (min-width:1700px){#fv2 .v2-pick{grid-template-columns:repeat(5,minmax(0,1fr))}}@media (min-width:1700px) and (min-height:1000px){#fv2 .v2-main{zoom:1.15}#fv2 .v2-pick{grid-template-columns:repeat(4,minmax(0,1fr))}}',
    /* 지금 화면을 볼 때 돌아오는 단추 */
    '#fv2back{position:fixed;left:12px;bottom:12px;z-index:99980;min-height:64px;padding:0 20px;border-radius:12px;border:0;background:#8B5A35;color:#fff;font:800 20px/1 Pretendard,"Malgun Gothic",sans-serif;box-shadow:0 4px 14px rgba(0,0,0,.35);cursor:pointer}',
  ].join('\n');
  document.head.appendChild(st);

  /* ── 상태 ── */
  const V = { view: 'home', prev: 'home', code: '', mode: '', F: [], sug: {}, v: {}, tm: '', sel: '', kt: '', mk: '', mv: {}, pk: {}, pkAll: false, endOk: false, oldWhy: '', R: null, prop: null, propErr: '', ro: false, orig: {}, how: '', msg: null, sent: null, more: false, hyg: null };
  API.V = V;
  let ROOT = null, BACK = null;
  /* v002 (검수 M12): 저장 결과 · 오류를 화면 위 큰 띠(19px, 5초 이상)로 */
  let msgT = 0;
  API.flash = (m, ms) => { const bad = /⚠|못|먼저|확인하세요|확인해|막|없습니다|안 됩니다|오류|이어야|빨라야|늦어야|뒤로는|아직 오지|눌러 주세요/.test(String(m)); V.msg = { t: String(m), k: bad ? 'bad' : 'ok' };
    clearTimeout(msgT); msgT = setTimeout(() => { V.msg = null; try { if (V.view !== 'old') paint(); } catch (e) { } }, Math.max(5000, ms || 0)); setTimeout(() => { try { if (V.view !== 'old' && ROOT) { const o = ROOT.querySelector('.v2-msg'); if (!o || o.textContent !== V.msg.t) paint(); } } catch (e) { } }, 0); };
  const isAdmin = /[?&]admin(=|&|$)/.test(location.search);
  try { const _t0 = window.toast; if (typeof _t0 === 'function' && !_t0.__fv2) { const w = function (m, ms) { if (fvOn() && V.view !== 'old' && API.flash) { if (/CCP 일지 준비됨/.test(String(m))) return; try { API.flash(m, ms); return; } catch (e) { } } return _t0.apply(this, arguments); }; w.__fv2 = 1; window.toast = w; } } catch (e) { }   /* v003: 이전 화면 알림도 새 화면이 보일 때는 위 띠로 */

  /* ── 자료 읽기 (쓰기 없음) ── */
  function todayItems() {
    let by = {}; try { by = ccpProdByDate()[D()] || {}; } catch (e) { }
    const seen = {}, out = [];
    Object.keys(by).forEach(c => { const h = headOf(c); if (seen[h]) return; seen[h] = 1; const it = itemOf(h); let o = {}; try { o = ccpOf(it) || {}; } catch (e) { } out.push({ code: h, name: it.name || (by[c] && by[c].name) || h, it, o }); });
    const ov = (() => { try { const g = ccpGet(D() + '|oven'); const r = {}; ((g && g.rows) || []).forEach(x => { if (x.tag === '시작' && x.time) r[x.code] = mm(x.time); }); return r; } catch (e) { return {}; } })();
    out.sort((a, b) => (ov[a.code] == null ? 9999 : ov[a.code]) - (ov[b.code] == null ? 9999 : ov[b.code]));
    return out;
  }
  function ovenSt(code) {
    let g = null; try { g = ccpGet(D() + '|oven'); } catch (e) { }
    if (!g) return { rs: [], s: null, e: null, mids: [] };
    const del = new Set(g.del || []); const rs = (g.rows || []).filter(r => r.code === code && !del.has(r.id));
    const s = rs.find(r => r.tag === '시작' && r.time) || null, e = rs.find(r => r.tag === '종료' && r.time) || null;
    return { rs, s, e, mids: rs.filter(r => r.tag !== '시작' && r.tag !== '종료' && r.time) };
  }
  const metalOn = code => { try { return (fldProds('metal') || []).some(p => p.code === code); } catch (e) { return false; } };
  const ovenOn = code => { try { return (fldProds('oven') || []).some(p => p.code === code); } catch (e) { return false; } };
  const metalSt = code => { try { return window.__fm3 ? __fm3.rowsFor(code) : {}; } catch (e) { return {}; } };
  /* v002 (검수 H5): 배합 · 급냉 — 운영 화면과 같은 판단(ccpOf · fldProds · fldTileStat · fldNext) */
  const liveRows = g => { const del = new Set((g && g.del) || []); return ((g && g.rows) || []).filter(r => !del.has(r.id)); };
  const tileSt = t => { try { return fldTileStat(t) || { t: '', cls: 'mute' }; } catch (e) { return { t: '', cls: 'mute' }; } };
  const nextOf = t => { try { return fldNext(t) || ''; } catch (e) { return ''; } };
  function typeOn(t, x) {
    try { if (!(x.o && x.o[t])) return false;
      if (t === 'mix') return tileSt('mix').cls !== 'mute';
      if (t === 'freeze') { const cs = famCodes(x.code); return (fldProds('freeze') || []).some(p => cs.indexOf(p.code) >= 0); }
    } catch (e) { } return false;
  }
  function freezeDone(x) {
    try { const g = ccpGet(D() + '|freeze'); if (!g || g.skip) return false; const cs = famCodes(x.code); const rs = liveRows(g).filter(r => cs.indexOf(r.code) >= 0); if (!rs.length) return false;
      return rs.every(r => ['t1', 'v1', 't2', 'v2'].every(f => r[f] !== '' && r[f] != null)) && !rs.some(r => { try { return ccpRowState('freeze', 'rows', r, D()).bad.length > 0; } catch (e) { return false; } });
    } catch (e) { return false; }
  }
  const mixDone = () => tileSt('mix').cls === 'ok';
  const T_NM = { mix: '크림·마늘 배합', freeze: '급속냉동' };
  function sentOf(code) {
    let by = {}; try { by = ccpProdByDate()[D()] || {}; } catch (e) { }
    const parts = []; let any = false;
    const F = famOf(code); const us = F ? [[F.B, '박스'], [F.E, '낱개'], [F.N, '비상품']].filter(x => x[0]) : [[itemOf(code), '']];
    us.forEach(([u, k]) => { const x = by[u.code]; if (x && n0(x.ec) > 0) { any = true; parts.push((k ? k + ' ' : '') + f1(x.ec) + ' ' + (u.unit || '')); } });
    return { any, txt: parts.join(' · ') };
  }
  const ec2Req = d => { try { return (S.ec2 && S.ec2.req && S.ec2.req[d || D()]) || null; } catch (e) { return null; } };
  const ec2Done = d => { try { return (S.ec2 && S.ec2.done && S.ec2.done[d || D()]) || null; } catch (e) { return null; } };
  /* v002 (검수 H6): 저장 뒤 새로 보낸 생산 — 운영 ECOUNT 입력 화면과 같은 비교(__ec2NewProd) */
  function ec2State() {
    const rq = ec2Req(), dn = ec2Done(); if (!rq) return { k: 'none' };
    let np = {}; try { np = (window.__ec2NewProd && __ec2NewProd(D())) || {}; } catch (e) { np = {}; }
    const n = Object.keys(np).length; if (n) return { k: 'again', n, rq, dn, names: Object.keys(np).map(c => short(itemOf(c).name)) };
    if (dn && (dn.ts || '') < (rq.ts || '')) return { k: 'fix', rq, dn };
    return { k: dn ? 'done' : 'saved', rq, dn };
  }
  /* v002 (검수 M11 · H6): 작업 종료 — 운영 화면과 같은 status(가장 최근 보낸 것) · 보낸 뒤 바뀐 기록 */
  function lastEdit() {
    let t = ''; const up = v => { if (v && v > t) t = v; };
    try { (prodS().log || []).forEach(en => { if (en.date === D() && en.status !== 'cancel') up(en.sentAt || en.ts); }); } catch (e) { }
    try { const rq = ec2Req(); if (rq) up(rq.ts); } catch (e) { }
    ['oven', 'metal', 'freeze', 'mix'].forEach(ty => { try { const g = ccpGet(D() + '|' + ty); if (!g || g.skip) return; liveRows(g).forEach(r => up(r.mt || r.at)); (g.pass || []).forEach(r => up(r.mt || r.at)); } catch (e) { } });
    return t;
  }
  const curR = () => { try { const a = V.R, b = window.__dayEnd && __dayEnd._R(); return a && a.rows && a.rows.length ? a : b && b.rows && b.rows.length ? b : a; } catch (e) { return V.R; } };
  function dayEndSent() {
    try { if (!window.__dayEnd) return null; const R = curR(); const S2 = __dayEnd.status((R && R.rows) || [], D()); if (!S2 || !S2.req) return null;
      const le = lastEdit(); return { ts: S2.req.ts, S2, again: !!(le && le > S2.req.ts) };
    } catch (e) { return null; }
  }
  const tShort = iso => { try { const d = new Date(iso); return String(d.getHours()).padStart(2, '0') + ':' + String(d.getMinutes()).padStart(2, '0'); } catch (e) { return ''; } };
  /* v002 (검수 M10): 위생 점검표 남은 칸 — 이전 화면 첫 화면 단추의 글을 그대로 읽음(계산 새로 안 함) */
  function hygInfo() {
    try { const b = [...document.querySelectorAll('#fld button')].find(x => (!ROOT || !ROOT.contains(x)) && /일반위생관리/.test(x.textContent));
      if (b) { const bd = b.querySelector('.bd'); const sm = [...b.querySelectorAll('small')].map(s => s.textContent).find(t => /양호/.test(t)) || '';
        V.hyg = { bd: bd ? bd.textContent.replace(/\s+/g, ' ').trim() : '', cls: bd ? (bd.classList.contains('bad') ? 'bad' : bd.classList.contains('ok') ? 'ok' : 'warn') : 'warn', s: sm.trim(), d: D() }; } } catch (e) { }
    return V.hyg && V.hyg.d === D() ? V.hyg : null;
  }
  /* v002 (검수 M10): 「측정 2시간 뒤에 적은 값」 같은 알림 — 운영 화면과 같은 ccpLinkCheck */
  function lateNotes() { try { return (ccpLinkCheck(D()) || []).filter(i => /늦게|2시간 뒤/.test(i.msg)).slice(0, 2); } catch (e) { return []; } }

  /* 지금 할 일 — v002: 운영 화면 순서(배합 → 오븐 → 급냉 → 금속 → 생산량), 기다리는 단계(굽는 중 · 금속 통과 중)는 다른 품목 먼저 */
  function nextTask() {
    const its = todayItems(); const isToday = D() === today(); const now = mm(fldHM());
    if (!its.length) return { k: 'pick', nm: '', t: D() === today() ? '오늘 만들 품목 고르기' : '이날 만든 품목 고르기', s: '품목을 고르면 오늘 CCP 일지가 바로 생깁니다', btn: '품목 고르기' };
    for (const x of its) { if (!ovenOn(x.code)) continue; const o = ovenSt(x.code); if (o.s && !o.e && isToday) { const last = Math.max.apply(null, [o.s].concat(o.mids).map(r => mm(r.time))); const due = last + 120; if (now != null && now >= due - 10) return { k: 'oven', code: x.code, mode: '중간', nm: short(x.name), t: '오븐 2시간 측정', s: '예정 ' + hm(due) + ' · 판넬 온도 · 가열시간 · 품온', due: hm(due), btn: '2시간 측정 하기' }; } }
    let wait = null;
    for (const x of its) {
      const nm = short(x.name);
      if (typeOn('mix', x) && !mixDone()) { const st = tileSt('mix'), nx = nextOf('mix'); return { k: 'ccp', ty: 'mix', code: x.code, nm, t: '크림·마늘 배합 기록', s: st.t + (nx ? ' · ' + nx : '') + ' · 이전 화면 배합 일지', btn: '배합 기록 하기' }; }
      if (ovenOn(x.code)) { const o = ovenSt(x.code);
        if (!o.s) return { k: 'oven', code: x.code, mode: '시작', nm, t: '오븐 시작 측정', s: '예열 확인 · 판넬 온도', btn: '시작 측정 하기' };
        if (!o.e) { if (!wait) { const due = Math.max.apply(null, [o.s].concat(o.mids).map(r => mm(r.time))) + 120; wait = { k: 'oven', code: x.code, mode: '종료', nm, t: '굽는 중', s: '시작 ' + o.s.time + ' · 다음 2시간 측정 ' + hm(due) + ' · 다 구우면 종료 측정', btn: '종료 측정 하기', wait: true }; } continue; } }
      if (typeOn('freeze', x) && !freezeDone(x)) { const st = tileSt('freeze'), nx = nextOf('freeze'); return { k: 'ccp', ty: 'freeze', code: x.code, nm, t: '급속냉동 기록', s: st.t + (nx ? ' · ' + nx : '') + ' · 이전 화면 급냉 일지', btn: '급냉 기록 하기' }; }
      if (metalOn(x.code)) { const m = metalSt(x.code); const a = m.pre && m.pre.time, b = m.item && m.item.time;
        if (!a) return { k: 'metal', code: x.code, kind: 'pre', nm, t: '금속검출 작업 전 점검', s: '테스트피스 Fe · STS 확인', btn: '작업 전 점검 하기' };
        if (!(m.post && m.post.time)) { const bt = b || (() => { try { return __fm3.autoT(a, '', x.code); } catch (e) { return ''; } })();
          const ready = !isToday || (b && now != null && now > mm(b));
          if (ready) return { k: 'metal', code: x.code, kind: 'post', nm, t: '금속검출 작업 후 점검', s: '작업 전 ' + a + ' · 제품 확인 ' + (b || bt) + ' · 통과 작업이 끝났으면', btn: '작업 후 점검 하기' };
          if (!wait) wait = { k: 'metal', code: x.code, kind: 'post', nm, t: '금속 통과 작업 중', s: '작업 전 ' + a + ' · 제품 확인 ' + (bt || '') + (b ? '' : ' 자동') + ' · 끝나면 작업 후 점검', btn: '작업 후 점검 하기', wait: true }; continue; } }
      if (!sentOf(x.code).any) return { k: 'qty', code: x.code, nm, t: '생산량 입력', s: '박스 · 낱개 · 비상품 → 이카운트로 보내기', btn: '생산량 넣기' };
    }
    if (wait) return wait;
    const e2 = ec2State();
    if (e2.k === 'none') return { k: 'mats', nm: '', t: '⑤ 쓴 원료 확인 · 저장', s: '오늘 만든 제품에 쓴 원료 (이카운트 생산입고Ⅱ 자료)', btn: '쓴 원료 하기' };
    if (e2.k === 'again') return { k: 'mats', nm: '', t: '⑤ 쓴 원료 다시 저장', s: '저장한 뒤 새로 보낸 생산 ' + e2.n + '개 — 다시 저장해야 이카운트에 들어갑니다', btn: '쓴 원료 다시 저장', warn: true };
    const de = dayEndSent();
    if (!de) return { k: 'end', nm: '', t: V.R ? '⑥ 오늘 기록 확인 · 작업 종료' : '⑥ 작업 종료 확인 중…', s: '빠진 칸이 없는지 확인하고 보내기', btn: '확인 · 종료 하기' };
    if (de.again) return { k: 'end', nm: '', t: '⑥ 작업 종료 다시 보내기', s: tShort(de.ts) + '에 보낸 뒤 기록이 바뀌었습니다 — 다시 보내야 사무실 PC에 들어갑니다', btn: '다시 보내기', warn: true };
    return { k: 'done', nm: '', t: '오늘 기록을 모두 마쳤습니다', s: tShort(de.ts) + ' 작업 종료 보냄 · 진행 상황은 ⑥에서', btn: '' };
  }
  function railState() {
    const its = todayItems();
    const ov = its.filter(x => ovenOn(x.code)), mt = its.filter(x => metalOn(x.code));
    const ovD = ov.filter(x => ovenSt(x.code).e).length, mtD = mt.filter(x => { const m = metalSt(x.code); return m.post && m.post.time; }).length, qD = its.filter(x => sentOf(x.code).any).length;
    const e2 = ec2State(), de = dayEndSent();
    const cx = its.filter(x => typeOn('mix', x) || typeOn('freeze', x)), cxD = cx.filter(x => (!typeOn('mix', x) || mixDone()) && (!typeOn('freeze', x) || freezeDone(x))).length;
    const of = (n, d) => n ? (d === n ? n + '개 완료' : d + '/' + n + ' 완료') : '해당 없음';
    const L = [{ v: 'pick', n: '①', t: '품목 고르기', s: its.length ? '오늘 ' + its.length + '개 품목' : '대기', done: its.length > 0 }];
    if (cx.length) L.push({ v: 'ccp', n: '🥣', t: '배합 · 급냉', s: of(cx.length, cxD), done: cxD === cx.length });
    L.push({ v: 'oven', n: '②', t: '오븐 가열', s: of(ov.length, ovD), done: ov.length > 0 && ovD === ov.length },
      { v: 'metal', n: '③', t: '금속검출', s: of(mt.length, mtD), done: mt.length > 0 && mtD === mt.length },
      { v: 'qty', n: '④', t: '생산량', s: its.length ? (qD === its.length ? its.length + '개 보냄' : qD + '/' + its.length + ' 보냄') : '대기', done: its.length > 0 && qD === its.length },
      { v: 'mats', n: '⑤', t: '쓴 원료', s: e2.k === 'none' ? '대기' : e2.k === 'again' ? '다시 저장' : '저장 ' + tShort(e2.rq.ts), done: e2.k !== 'none' && e2.k !== 'again', warn: e2.k === 'again' },
      { v: 'end', n: '⑥', t: '확인 · 종료', s: de ? (de.again ? '다시 보내기' : '보냄 ' + tShort(de.ts)) : V.R ? '대기' : '확인 중…', done: !!de && !de.again, warn: !!(de && de.again) });
    return L;
  }
  /* ── 공통 틀 ── */
  function wdOf(d) { try { return WD[new Date(d + 'T00:00:00').getDay()]; } catch (e) { return ''; } }
  function topHtml() {
    const d = D(); const bt = BUILT ? BUILT.replace(/^(\d{4})-(\d{2})-(\d{2})/, '$1.$2.$3') : ''; const past = d !== today();
    return '<div class="v2-top"><button type="button" class="v2-brand" data-v2="reload" title="누르면 새로고침"><img src="field_apple.png" alt=""><b>생산실</b></button>'
      + '<span class="v2-dwrap' + (past ? ' past' : '') + '"><button type="button" class="v2-dn" data-v2="day" data-d="-1" aria-label="앞 날짜">‹</button><span class="v2-date">' + E(d.slice(5).replace('-', '/')) + '(' + E(wdOf(d)) + ')' + (past ? ' 지난 기록' : ' 오늘') + '</span><button type="button" class="v2-dn" data-v2="day" data-d="1" aria-label="다음 날짜"' + (past ? '' : ' disabled') + '>›</button>' + (past ? '<button type="button" class="v2-today" data-v2="day" data-d="0">오늘로</button>' : '') + '</span>'
      + '<span class="v2-ver" title="자료 기준이 아니라 화면 판">생산실 앱 새 화면(시험) ' + E(VER) + ' · ' + E(bt) + '</span><span class="sp"></span>'
      + '<button type="button" class="v2-tb who" data-v2="who">👤 ' + E(wk() || '작업자 고르기') + '</button>'
      + '<button type="button" class="v2-tb" data-v2="more">더 보기</button></div>';
  }
  function railHtml(nowK) {
    const cur = { pick: 'pick', oven: 'oven', metal: 'metal', qty: 'qty', mats: 'mats', end: 'end' }[V.view] || '';
    const L = railState();
    return '<div class="v2-rail" style="--n:' + L.length + '">' + L.map(x => { const isNow = x.v === nowK && !x.done; const isCur = x.v === cur;
      return '<button type="button" class="v2-st' + (x.done ? ' done' : '') + (isNow ? ' now' : '') + (isCur ? ' cur' : '') + '" data-v2="go" data-to="' + x.v + '"' + (x.warn ? ' style="border-color:var(--db-orange);background:var(--db-orange-tint)"' : '') + '><i>' + (x.done ? '✓' : x.n.replace(/[①②③④⑤⑥]/, m => '①②③④⑤⑥'.indexOf(m) + 1)) + '</i><div><span>' + E(x.t) + '</span><small>' + E(isCur ? '보는 중' : isNow ? '지금' : x.s) + '</small></div></button>'; }).join('') + '</div>';
  }
  function botHtml(main) {
    return '<div class="v2-bot"><button type="button" class="home" data-v2="home">‹ 처음 화면</button><div class="sig">작성자 <b>' + E(wk() || '(작업자를 고르세요)') + '</b> · 본인이 확인한 값만 일지에 저장됩니다</div>' + (main || '') + '</div>';
  }
  const goBtn = (txt, act, dis, extra) => '<button type="button" class="v2-go" data-v2="' + act + '"' + (dis ? ' disabled' : '') + (extra || '') + '>' + E(txt) + '</button>';
  const msgHtml = () => V.msg ? '<div class="v2-msg ' + V.msg.k + '">' + (V.msg.k === 'ok' ? '✓ ' : '⚠ ') + E(V.msg.t.replace(/^[⚠✓]\s*/, '')) + '</div>' : '';
  const picOr = n => { const p = pic(n); return p || '<span class="v2-ini">' + E(String(short(n) || '?').replace(/^\[[^\]]*\]\s*/, '').slice(0, 1)) + '</span>'; };

  /* ── 첫 화면 ── */
  function homeHtml(nx) {
    const its = todayItems().slice();
    if (nx.code) { const i = its.findIndex(x => x.code === nx.code); if (i > 0) its.unshift(its.splice(i, 1)[0]); }   /* 검수 M15: 「지금」 품목 줄을 맨 위로 */
    const cell = (cls, b, s, act, code, extra) => '<button type="button" class="v2-cell ' + cls + '" data-v2="' + act + '" data-c="' + E(code) + '"' + (extra || '') + '><b>' + E(b) + '</b><small>' + E(s) + '</small></button>';
    const rows = its.map(x => {
      let oc = '', mc = '', qc = '';
      if (ovenOn(x.code)) { const o = ovenSt(x.code); const isNow = nx.k === 'oven' && nx.code === x.code && !nx.wait;
        oc = o.e ? cell('done', '✓ 완료', o.s.time + ' → ' + o.e.time, 'oven', x.code) : o.s ? cell(isNow ? 'now' : '', isNow ? '지금' : '굽는 중', '시작 ' + o.s.time + (o.mids.length ? ' · 2시간 ' + o.mids.length + '번' : ''), 'oven', x.code) : cell(isNow ? 'now' : '', isNow ? '지금' : '대기', '시작 측정 전', 'oven', x.code);
      } else if (typeOn('mix', x) || typeOn('freeze', x)) { const ty = typeOn('mix', x) ? 'mix' : 'freeze'; const dn = ty === 'mix' ? mixDone() : freezeDone(x); const st = tileSt(ty); const isNow = nx.k === 'ccp' && nx.code === x.code;
        oc = cell(dn ? 'done' : isNow ? 'now' : '', (dn ? '✓ ' : isNow ? '지금 · ' : '') + T_NM[ty], dn ? st.t : '입력 필요 · ' + st.t, 'ccpgo', x.code, ' data-t="' + ty + '"' + (dn || isNow ? '' : ' style="border-color:var(--db-orange);background:var(--db-orange-tint)"'));
      } else oc = cell('na', '해당 없음', '오븐 일지 없음', 'none', x.code);
      if (metalOn(x.code)) { const m = metalSt(x.code); const isNow = nx.k === 'metal' && nx.code === x.code && !nx.wait; const a = m.pre && m.pre.time, c = m.post && m.post.time;
        mc = c ? cell('done', '✓ 완료', a + ' → ' + c, 'metal', x.code) : a ? cell(isNow ? 'now' : '', isNow ? '지금' : '통과 작업 중', '작업 전 ' + a + (m.item && m.item.time ? ' · 제품 ' + m.item.time : ''), 'metal', x.code) : cell(isNow ? 'now' : '', isNow ? '지금' : '대기', '작업 전 점검 전', 'metal', x.code);
      } else mc = cell('na', '해당 없음', '금속 일지 없음', 'none', x.code);
      { const s = sentOf(x.code); const isNow = nx.k === 'qty' && nx.code === x.code; qc = s.any ? cell('done', '✓ 보냄', s.txt, 'qty', x.code) : cell(isNow ? 'now' : '', isNow ? '지금' : '대기', '이카운트로 보내기 전', 'qty', x.code); }
      return '<tr><td class="nm"><div><span class="v2-ph">' + picOr(x.name) + '</span><span>' + E(short(x.name)) + '</span></div></td><td>' + oc + '</td><td>' + mc + '</td><td>' + qc + '</td></tr>';
    }).join('');
    const e2 = ec2State(), de = dayEndSent(), hy = hygInfo();
    const dr = (cls, b, s, act, tag) => '<button type="button" class="v2-dr ' + cls + '" data-v2="' + act + '"><span><b>' + E(b) + '</b><small>' + E(s) + '</small></span>' + (tag || '') + '</button>';
    const now = k => nx.k === k;
    const matsS = e2.k === 'none' ? '오늘 만든 제품에 쓴 원료 확인' : e2.k === 'again' ? '저장한 뒤 새로 보낸 생산 ' + e2.n + '개 — 다시 저장 필요' : tShort(e2.rq.ts) + ' 저장 · 제품 ' + (e2.rq.prod || []).length + ' · 원료 ' + (e2.rq.cons || []).length + '줄' + (e2.k === 'done' ? ' · 이카운트 입력 완료' : e2.k === 'fix' ? ' · 다시 저장됨(전표 정정 필요)' : ' · 오늘 밤 이카운트 입력');
    const matsT = e2.k === 'again' ? '<span class="tag warn">다시 저장</span>' : e2.k !== 'none' ? '<span class="tag ok">완료</span>' : '<span class="tag' + (now('mats') ? ' now">지금' : ' mute">대기') + '</span>';
    const mixS = ['mix', 'freeze'].map(t => { const st = tileSt(t); return st.cls === 'mute' ? '' : T_NM[t] + ' ' + st.t; }).filter(Boolean).join(' · ');
    const mixW = ['mix', 'freeze'].some(t => { const st = tileSt(t); return st.cls === 'warn' || st.cls === 'bad'; });
    const endS = de ? (de.again ? tShort(de.ts) + '에 보낸 뒤 기록이 바뀜 — 다시 보내기 필요' : tShort(de.ts) + ' 보냄 · 사무실 PC가 K-HACCP · 이카운트 처리') : V.R ? '빠진 칸 확인 → 오늘 작업 종료 보내기' : '보냈는지 확인하는 중…';
    const endT = de ? (de.again ? '<span class="tag warn">다시 보내기</span>' : '<span class="tag ok">보냄</span>') : '<span class="tag' + (now('end') ? ' now">지금' : ' mute">' + (V.R ? '대기' : '확인 중')) + '</span>';
    const day = '<div class="v2-card"><h2 class="v2-h">하루에 한 번</h2><div class="v2-day">'
      + dr(e2.k === 'again' ? 'warn' : e2.k !== 'none' ? 'done' : now('mats') ? 'now' : '', '⑤ 쓴 원료 (이카운트)', matsS, 'go" data-to="mats', matsT)
      + dr(hy && hy.cls === 'ok' ? 'done' : hy && hy.cls === 'bad' ? 'warn' : '', '위생 · 공정 점검표', (hy && hy.s ? hy.s : '모두 양호 · 창고 온도') + ' · 이전 화면에서 작성', 'hyg', hy && hy.bd ? '<span class="tag ' + (hy.cls === 'ok' ? 'ok' : hy.cls === 'bad' ? 'bad' : 'warn') + '">' + E(hy.bd) + '</span>' : '<span class="tag mute">이전 화면</span>')
      + dr(mixW ? 'warn' : '', '생지 급냉 · 크림·마늘 배합', mixS || '오늘 일지 없음 · 반죽 · 배합한 날만', 'freeze', mixS ? '<span class="tag ' + (mixW ? 'warn">입력 필요' : 'ok">완료') + '</span>' : '<span class="tag mute">이전 화면</span>')
      + dr(de && de.again ? 'warn' : de ? 'done' : now('end') ? 'now' : '', '⑥ 확인 · 작업 종료', endS, 'go" data-to="end', endT)
      + '</div></div>';
    const late = lateNotes();
    const hero = '<div class="v2-card v2-hero" style="grid-template-columns:minmax(0,1fr)' + (nx.k === 'done' ? ' auto' : '') + (nx.warn ? ';border-color:var(--db-orange)' : '') + '"><div><div class="k">' + (nx.wait ? '기다리는 중' : '지금 할 일') + '</div>' + (nx.nm ? '<div class="s" style="font-size:22px;color:var(--db-ink)">' + E(nx.nm) + '</div>' : '') + '<div class="t">' + E(nx.t) + '</div><div class="s">' + E(nx.s || '') + '</div></div>'
      + (nx.k === 'done' ? '<span class="tag ok">완료</span>' : '') + '</div>';
    const lateH = late.map(i => '<div class="v2-note warn">⏰ ' + E(String(i.msg).replace(/\s*·\s*잰 그때 바로 적어 주세요/, '') + ' · 잰 그때 바로 적어 주세요') + '</div>').join('');
    const table = its.length ? '<div class="v2-card"><h2 class="v2-h">오늘 품목 <span class="tag mute">' + its.length + '개</span><span class="v2-sub" style="margin:0">칸을 누르면 그 품목 · 그 단계로 갑니다</span></h2><table class="v2-mx"><thead><tr><th>품목</th><th>' + (its.some(x => typeOn('mix', x) || typeOn('freeze', x)) ? '② 오븐 / 배합' : '② 오븐 가열') + '</th><th>③ 금속검출</th><th>④ 생산량</th></tr></thead><tbody>' + rows + '</tbody></table>'
      + '<button type="button" class="v2-big" data-v2="go" data-to="pick">＋ 품목 더 고르기</button></div>'
      : '<div class="v2-card"><h2 class="v2-h">오늘 품목</h2><p class="v2-sub">아직 시작한 품목이 없습니다. 아래 「품목 고르기」를 누르세요.</p></div>';
    return '<div class="v2-cols"><div>' + hero + table + '</div><div>' + day + lateH + '</div></div>';   /* v003: 늦게 적은 값 알림은 오른쪽(왼쪽 품목 표를 위로) */
  }

  /* ── ① 품목 고르기 ── */
  function pickList() {
    let its = []; try { its = prodOnItems().filter(it => { const o = ccpOf(it) || {}; return o.oven || o.freeze || o.metal || o.mix; }); } catch (e) { }
    let st = {}; try { st = prodStats() || {}; } catch (e) { }
    its.sort((a, b) => ((st[b.code] || {}).n || 0) - ((st[a.code] || {}).n || 0) || String(a.name).localeCompare(String(b.name), 'ko'));
    return { its, st };
  }
  function pickHtml() {
    const { its, st } = pickList(); let by = {}; try { by = ccpProdByDate()[D()] || {}; } catch (e) { }
    const yd = (() => { const t = new Date(D() + 'T00:00:00'); for (let i = 1; i <= 7; i++) { t.setDate(t.getDate() - 1); const k = t.getFullYear() + '-' + String(t.getMonth() + 1).padStart(2, '0') + '-' + String(t.getDate()).padStart(2, '0'); try { const b = ccpProdByDate()[k]; if (b && Object.keys(b).length) return { k, codes: Object.keys(b).map(headOf) }; } catch (e) { } } return null; })();
    const list = V.pkAll ? its : its.slice(0, 12);
    const sel = Object.keys(V.pk).filter(c => V.pk[c]);
    const card = it => { const had = !!by[it.code], on = !!V.pk[it.code]; const s = st[it.code] || {}; const o = (() => { try { return ccpOf(it) || {}; } catch (e) { return {}; } })();
      const steps = [o.oven && '오븐', o.freeze && '급냉', o.metal && '금속', o.mix && '배합'].filter(Boolean).join(' · ');
      return '<button type="button" class="v2-pk' + (on ? ' on' : '') + (had ? ' had' : '') + '" data-v2="pk" data-c="' + E(it.code) + '"' + (had ? ' disabled' : '') + '><span class="v2-ph">' + picOr(it.name) + '</span><span><b>' + E(short(it.name)) + '</b><small>' + E(steps) + (s.last ? ' · 최근 ' + E(String(s.last).slice(5).replace('-', '/')) : '') + '</small></span></button>'; };
    return '<div class="v2-card"><h2 class="v2-h">① 오늘 만들 품목을 누르세요 <span class="tag mute">여러 개 가능</span></h2><p class="v2-sub">자주 만든 순서입니다. 고른 뒤 아래 「작업 시작」을 누르면 오늘 CCP 일지(오븐 · 금속 · 급냉 · 배합)가 생깁니다.</p>'
      + '<div class="v2-tabs">' + (yd ? '<button type="button" class="v2-tab" data-v2="pkyd">마지막 생산일 ' + E(yd.k.slice(5).replace('-', '/')) + ' 품목 그대로 (' + yd.codes.length + '개)</button>' : '') + '<button type="button" class="v2-tab' + (V.pkAll ? ' on' : '') + '" data-v2="pkall">' + (V.pkAll ? '자주 만든 12개만' : '전체 품목 보기 (' + its.length + '개)') + '</button>' + (sel.length ? '<button type="button" class="v2-tab" data-v2="pkclr">고른 것 비우기</button>' : '') + '</div>'
      + '<div class="v2-pick">' + list.map(card).join('') + '</div></div>';
  }
  API.pickYd = () => { };

  /* ── ② 오븐 가열 ── */
  const isCore = f => f === 'core';   /* 검수 H4: 품온(중심온도)은 제안 · 「같음」 없이 직접 입력 */
  const nowM = () => mm(fldHM());
  const futureT = t => D() === today() && mm(t) != null && nowM() != null && mm(t) > nowM() + 1;   /* 검수 H3: 지금 + 1분보다 뒤면 막음 */
  function ovenPrep(code, mode) {
    const it = itemOf(code); FLD.type = 'oven'; FLD.mode = mode; FLD.code = code; FLD.name = it.name || code;
    const tg = fldTarget('oven', code, mode); fldStartForm((tg && tg.row) || null, (tg && tg.sec) || 'rows');
    return { tg, ok: FLD.step === 'form' };
  }
  function ovenLoad(code, mode) {
    V.code = code; V.mode = mode; V.v = {}; V.sug = {}; V.ref = {}; V.src = {}; V.orig = {}; V.F = []; V.sel = ''; V.kt = ''; V.edit = false; V.ro = false; V.row = null; V.how = '';
    try { const p = ovenPrep(code, mode); if (!p.ok) { V.F = []; return; }
      V.how = FLD.autoHow || '';
      V.F = (FLD.fields || []).map(x => Object.assign({}, x)); const row = p.tg && p.tg.row;
      V.edit = !!(row && row.time); V.ro = V.edit; V.row = V.edit ? row : null;
      V.F.forEach(x => { if (x.k === 'time') { V.tm = V.edit ? row.time : (FLD.vals[x.f] || fldHM()); V.tf = x.f; V.orig.time = V.tm; }
        else { const s = V.edit ? '' : (FLD.vals[x.f] == null ? '' : String(FLD.vals[x.f])); if (isCore(x.f)) { V.ref[x.f] = s; V.sug[x.f] = ''; } else V.sug[x.f] = s;
          if (V.edit) { V.v[x.f] = String(row[x.f] == null ? '' : row[x.f]).replace(/^-$/, ''); V.orig[x.f] = V.v[x.f]; V.src[x.f] = 'saved'; } } });
    } catch (e) { say('오븐 화면을 열지 못했습니다: ' + e.message); }
    finally { try { FLD.step = 'home'; } catch (e) { } }
    const nf = V.F.find(x => x.k !== 'time' && (V.v[x.f] == null || V.v[x.f] === '')); V.sel = nf ? nf.f : '';
  }
  function ovenBad(f) {   /* 이전 화면과 같은 기준 판정(fldFieldBad) — 값을 잠깐 넣어 보고 되돌림 */
    try { const x = V.F.find(y => y.f === f); if (!x || V.v[f] === '' || V.v[f] == null) return null;
      const sv = { t: FLD.type, m: FLD.mode, c: FLD.code, n: FLD.name, fs: FLD.fields, vs: FLD.vals, r: FLD.rowId, sec: FLD.sec };
      FLD.type = 'oven'; FLD.mode = V.mode; FLD.code = V.code; FLD.fields = V.F; FLD.vals = Object.assign({}, V.sug, V.v, { [V.tf]: V.tm }); FLD.rowId = ''; FLD.sec = 'rows';
      let b = null; try { b = fldFieldBad(x); } finally { FLD.type = sv.t; FLD.mode = sv.m; FLD.code = sv.c; FLD.name = sv.n; FLD.fields = sv.fs; FLD.vals = sv.vs; FLD.rowId = sv.r; FLD.sec = sv.sec; }
      return b && b.length ? b : null; } catch (e) { return null; } }
  const ovenChanged = () => V.tm !== V.orig.time || V.F.some(x => x.k !== 'time' && String(V.v[x.f] == null ? '' : V.v[x.f]) !== String(V.orig[x.f] == null ? '' : V.orig[x.f]));
  function timeRow(lb) {
    const plusOff = D() === today() && mm(V.tm) != null && nowM() != null && mm(V.tm) >= nowM();
    return '<div class="v2-time' + (V.sel === 'time' ? ' sel' : '') + '" data-v2="fsel" data-k="time"><span class="lb" style="font-size:18px;font-weight:800;color:var(--db-sub);line-height:1.15">' + lb + '</span><span class="v2-num">' + E(V.tm) + '</span>'
      + '<button type="button" data-v2="tadj" data-d="-5">−5분</button><button type="button" data-v2="tadj" data-d="-1">−1분</button><button type="button" data-v2="tadj" data-d="1"' + (plusOff ? ' disabled title="지금보다 뒤로는 못 넣습니다"' : '') + '>＋1분</button><button type="button" data-v2="tnow">지금 ' + E(fldHM()) + '</button></div>'
      + (plusOff ? '<p class="v2-sub" style="margin:-4px 0 8px">지금 시각보다 뒤로는 넣을 수 없습니다.</p>' : '');
  }
  function ovenHtml() {
    const its = todayItems().filter(x => ovenOn(x.code));
    if (!its.length) return '<div class="v2-card"><h2 class="v2-h">② 오븐 가열</h2><p class="v2-sub">오늘 오븐 일지가 있는 품목이 없습니다. ① 품목 고르기에서 먼저 품목을 고르세요.</p></div>';
    if (!V.code || !its.some(x => x.code === V.code)) { const nx = nextTask(); const c = nx.k === 'oven' ? nx.code : its[0].code; const o = ovenSt(c); ovenLoad(c, nx.k === 'oven' && nx.code === c ? nx.mode : !o.s ? '시작' : !o.e ? '종료' : '종료'); }
    const o = ovenSt(V.code);
    const chips = its.length > 1 ? '<div class="v2-chips">' + its.map(x => { const s = ovenSt(x.code); return '<button type="button" class="v2-chip' + (x.code === V.code ? ' on' : '') + '" data-v2="ovc" data-c="' + E(x.code) + '"><span class="v2-ph">' + picOr(x.name) + '</span>' + E(short(x.name)) + (s.e ? ' ✓' : '') + '</button>'; }).join('') + '</div>' : '';
    const sq = (mode, b, s, done) => '<button type="button" class="' + (done ? 'done' : '') + (V.mode === mode ? ' cur' : '') + '" data-v2="ovm" data-m="' + mode + '"><b>' + (done ? '✓ ' : '') + E(b) + '</b><small>' + E(s) + '</small></button>';
    const seq = '<div class="v2-mt">' + sq('시작', '① 시작 측정', o.s ? o.s.time + ' · ' + o.s.temp + '℃' : '예열 확인 · 판넬 온도', !!o.s)
      + sq('중간', '② 2시간마다', o.mids.length ? o.mids.map(r => r.time).sort((a, b) => mm(a) - mm(b)).join(' · ') : (o.s ? '다음 ' + hm(Math.max.apply(null, [o.s].concat(o.mids).map(r => mm(r.time))) + 120) : '시작 뒤 2시간마다'), false)
      + sq('종료', '③ 종료 측정', o.e ? o.e.time + ' · 품온 ' + o.e.core + '℃' : '마지막 판 · 품온 포함', !!o.e) + '</div>';
    const ttl = E(short(itemOf(V.code).name)) + ' · ' + E(V.mode === '중간' ? '2시간 측정' : V.mode + ' 측정');
    if (!V.F.length) return chips + '<div class="v2-card">' + seq + '<p class="v2-sub">입력 칸을 불러오지 못했습니다. 「‹ 처음 화면」 뒤 다시 눌러 주세요.</p></div>';
    const nums = V.F.filter(x => x.k !== 'time');
    if (V.ro) {   /* 검수 H2: 저장된 줄은 보기만 — 고치려면 「이 기록 고치기」 */
      const r = V.row || {};
      const ro = '<div class="v2-ro"><div><span>측정 시각</span>' + E(r.time || '') + '</div>' + nums.map(x => { const bad = ovenBad(x.f); return '<div><span>' + E(x.lb) + '</span><b' + (bad ? ' class="v2-bad"' : '') + '>' + E(V.v[x.f] === '' ? '-' : V.v[x.f]) + ' ' + E(x.u || '') + (bad ? ' ⚠ 기준 벗어남' : '') + '</b></div>'; }).join('')
        + '<div><span>작성자</span>' + E(r.sg || '(이름 없음)') + (r.mt ? ' · ' + E(tShort(r.mt)) + ' 저장' : '') + '</div></div>';
      return chips + '<div class="v2-cols"><div><div class="v2-card">' + seq + '<h2 class="v2-h">' + ttl + ' <span class="tag ok">저장됨</span></h2>' + ro
        + '<p class="v2-sub">이미 일지에 저장된 기록입니다. 값이 틀렸을 때만 아래 단추로 고치세요(고치면 고친 사람 · 시각이 남습니다).</p><button type="button" class="v2-sec" data-v2="fedit">이 기록 고치기</button></div></div>'
        + '<div><div class="v2-card"><h2 class="v2-h">다음 할 일</h2><p class="v2-sub">' + E(nextTask().t) + '</p><button type="button" class="v2-big" data-v2="home">‹ 처음 화면으로</button></div></div></div>';
    }
    const allSet = nums.every(x => V.v[x.f] !== '' && V.v[x.f] != null);
    const sameable = nums.filter(x => !isCore(x.f) && V.sug[x.f] !== '' && (V.v[x.f] === '' || V.v[x.f] == null));
    const how = V.how || '최근 평균';
    const card = x => { const v = V.v[x.f], has = v !== '' && v != null, sg = V.sug[x.f], core = isCore(x.f), rf = V.ref && V.ref[x.f]; const bad = has ? ovenBad(x.f) : null;
      const cls = 'v2-f' + (V.sel === x.f ? ' sel' : '') + (has ? (bad ? ' bad' : ' ok') : (sg !== '' ? ' sug' : ''));
      const src = V.src[x.f] || ''; const chg = V.edit && String(v) !== String(V.orig[x.f] == null ? '' : V.orig[x.f]);
      const stTxt = bad ? ' · <span class="v2-bad">⚠ 기준 벗어남</span>' : has ? (V.edit ? (chg ? ' · ✓ 고침' : ' · 저장된 값') : src === 'same' ? ' · ✓ 제안 값과 같음 확인' : ' · ✓ 직접 넣음') : '';
      const okb = core || sg === '' ? '' : !has ? '<button type="button" class="v2-okb" data-v2="fsame" data-k="' + x.f + '">' + E(sg + (x.u || '')) + ' 맞음</button>' : src === 'same' && String(v) === String(sg) ? '<button type="button" class="v2-okb on" data-v2="fsame" data-k="' + x.f + '">✓ ' + E(sg + (x.u || '')) + ' 맞음</button>' : '<button type="button" class="v2-okb" data-v2="fsame" data-k="' + x.f + '">제안값으로 되돌리기</button>';
      return '<div class="' + cls + '" data-v2="fsel" data-k="' + x.f + '"><div><div class="lb">' + E(x.lb) + (core ? ' <span class="tag warn" style="min-height:28px">직접 입력</span>' : '') + (x.lim ? ' <span class="std" style="margin-left:6px">기준 ' + E(x.lim) + '</span>' : '') + '</div><div><span class="v2-num">' + E(has ? v : (sg !== '' ? sg : '—')) + '</span><span class="v2-unit">' + E(x.u || '') + '</span>' + (!has && sg !== '' ? '<span class="sg">제안 (' + E(how) + ')</span>' : '') + (core && !has ? '<span class="ref">온도계 값을 숫자판으로' + (rf ? ' · 참고 ' + E(rf + (x.u || '')) + ' (' + E(how) + ')' : '') + '</span>' : '') + (stTxt ? '<span class="std" style="margin-left:10px">' + stTxt.replace(/^ · /, '') + '</span>' : '') + '</div>'
        + '</div>'
        + '<div class="rt"><button type="button" class="v2-sm" data-v2="fdn" data-k="' + x.f + '">−</button><button type="button" class="v2-sm" data-v2="fup" data-k="' + x.f + '">＋</button>' + okb + '</div></div>'; };
    const mid = '<div class="v2-card"><h2 class="v2-h">' + ttl + (V.edit ? ' <span class="tag warn">저장된 기록 고치는 중</span>' : '') + '</h2>'
      + timeRow('측정<br>시각')
      + (sameable.length > 1 ? '<button type="button" class="v2-all" data-v2="fall">' + E(sameable.map(x => x.lb.replace(/\(.*\)/, '').trim()).join(' · ')) + '이 판넬 표시와 같음</button>' : '')
      + '<div class="v2-fields">' + nums.map(card).join('') + '</div>'
      + (!allSet ? '<p class="v2-sub" style="margin-top:8px">회색 숫자는 ' + E(how) + ' 「제안」입니다. 판넬 값과 같으면 「○○ 맞음」, 다르면 숫자를 눌러 고치세요. 품온은 온도계 값을 직접 넣어야 저장됩니다.</p>' : '') + '</div>';
    return chips + '<div class="v2-cols"><div>' + mid + '</div><div><div class="v2-card v2-seqc" style="margin-bottom:12px">' + seq + '</div>' + padHtml() + '</div></div>';
  }
  function padHtml(title, nodot) {
    const lb = V.view === 'qty' ? '' : V.sel === 'time' ? '측정 시각 (숫자 4자리, 예: 1530)' : (V.F.find(x => x.f === V.sel) || {}).lb;
    return '<div class="v2-padwrap"><div class="v2-card"><div class="v2-padhd">' + E(title || (lb ? '숫자판 → ' + lb : '칸을 누른 뒤 숫자를 누르세요')) + (V.kt ? ' · 입력 중 ' + E(V.kt) : '') + '</div><div class="v2-pad' + (nodot ? ' nodot' : '') + '">' + ['7', '8', '9', '4', '5', '6', '1', '2', '3', '.', '0', '⌫'].map(k => '<button type="button" data-v2="key" data-k="' + k + '">' + k + '</button>').join('') + '</div>'
      + '<button type="button" class="v2-clr" data-v2="key" data-k="C">이 칸 지우기</button></div></div>';
  }
  function ovenKey(k) {
    const f = V.sel; if (!f) { say('먼저 고칠 칸을 누르세요'); return; }
    if (f === 'time') { if (k === 'C') { V.kt = ''; return; } if (k === '⌫') { V.kt = V.kt.slice(0, -1); return; } if (k === '.') return; if (V.kt.length < 4) V.kt += k;
      if (V.kt.length === 4) { const h = +V.kt.slice(0, 2), m2 = +V.kt.slice(2); const t = V.kt.slice(0, 2) + ':' + V.kt.slice(2); if (h > 23 || m2 > 59) say('시각을 확인하세요 (예: 1530)'); else if (futureT(t)) say('아직 오지 않은 시각입니다 — 지금(' + fldHM() + ')보다 뒤로는 못 넣습니다'); else V.tm = t; V.kt = ''; } return; }
    V.src[f] = 'typed';
    if (k === 'C') { V.v[f] = ''; V.kt = ''; return; }
    if (k === '⌫') { V.kt = String(V.kt || V.v[f] || '').slice(0, -1); V.v[f] = V.kt; return; }
    if (k === '.' && /\./.test(V.kt)) return;
    V.kt = (V.kt || '') + k; if (V.kt.length > 6) V.kt = V.kt.slice(0, 6); V.v[f] = V.kt.replace(/^0+(\d)/, '$1');
  }
  function ovenSave() {
    if (V.ro) return;
    if (V.mode === '중간' && ovenSt(V.code).e) { say('종료까지 저장됐습니다 — 2시간 측정 사이 추가는 이전 화면 「오늘 기록 › 이 사이에 삽입」에서 하세요'); return; }
    if (!wk()) { say('먼저 위의 👤 에서 작업자(서명)를 고르세요'); V.prev = V.view; V.view = 'who'; return paint(); }
    const nums = V.F.filter(x => x.k !== 'time'); const miss = nums.filter(x => V.v[x.f] === '' || V.v[x.f] == null);
    if (miss.length) { V.sel = miss[0].f; say('「' + miss[0].lb + '」을(를) 확인하세요 — ' + (isCore(miss[0].f) ? '온도계 값을 숫자판으로 넣어 주세요' : '「맞음」을 누르거나 숫자를 고치세요'), 3500); return paint(); }
    if (!/^\d{2}:\d{2}$/.test(V.tm || '')) { say('측정 시각을 확인하세요'); return paint(); }
    if (futureT(V.tm)) { V.sel = 'time'; say('측정 시각 ' + V.tm + '은(는) 아직 오지 않은 시각입니다 — 지금(' + fldHM() + ')보다 뒤로는 못 넣습니다', 5000); return paint(); }
    if (V.edit && !ovenChanged()) { say('바뀐 값이 없습니다 — 저장하지 않았습니다'); return paint(); }
    const p = ovenPrep(V.code, V.mode); if (!p.ok) { say('저장하지 못했습니다 — 다시 눌러 주세요'); return paint(); }
    FLD.vals[V.tf || 'time'] = V.tm; nums.forEach(x => { FLD.vals[x.f] = String(V.v[x.f]); });
    const code = V.code, mode = V.mode, tm = V.tm;
    fldSave();
    if (FLD.step === 'act') { goOld('act'); return; }
    if (FLD.step === 'form') { setTimeout(() => { try { if (FLD.step === 'form' && !document.querySelector('.fwarn-bg')) FLD.step = 'home'; } catch (e) { } }, 80); paint(); return; }   /* 기준 밖 경고창이 떠 있거나 저장이 막힘 — 이전 화면의 안내를 따름 */
    try { if (FLD.step !== 'act') { FLD.step = 'home'; } } catch (e) { }
    V.code = ''; V.view = 'home';   /* 검수 H2: 저장 뒤에는 항상 첫 화면 */
    say('저장됨 · ' + short(itemOf(code).name) + ' 오븐 ' + (mode === '중간' ? '2시간 측정' : mode) + ' ' + tm, 5000);
    fieldRender();
  }

  /* ── ③ 금속검출 (저장은 __fm3.writeRow, 이전 화면 시각 고르기 창과 같은 길) ── */
  const F_TP = [['fe', 'Fe 2.5mm 테스트피스', 'O'], ['sus', 'STS 3.5mm 테스트피스', 'O']];
  const F_IT = [['fe', 'Fe 테스트피스만', 'O'], ['sus', 'STS 테스트피스만', 'O'], ['p', '제품만 통과', 'X'], ['fep', '제품 + Fe', 'O'], ['susp', '제품 + STS', 'O']];
  const IV = () => { const iv = {}; F_IT.forEach(z => { iv[z[0]] = z[2]; }); return iv; };
  function metalLoad(code, kind) {
    V.code = code; const m = metalSt(code);
    if (!kind) kind = !(m.pre && m.pre.time) ? 'pre' : !(m.post && m.post.time) ? 'post' : 'post';
    V.mk = kind; const row = kind === 'pre' ? m.pre : kind === 'post' ? m.post : m.item; const has = !!(row && row.time);
    const fs = kind === 'item' ? F_IT : F_TP; V.mv = {}; if (has) fs.forEach(z => { if (row[z[0]]) V.mv[z[0]] = row[z[0]]; });
    V.tm = has ? row.time : fldHM(); V.sel = 'time'; V.kt = ''; V.medit = has; V.mro = has; V.mrow = has ? row : null; V.morig = JSON.stringify([V.tm, V.mv]);
  }
  /* 검수 H1: 작업 후 점검은 작업 전 → 제품 확인 → 그 뒤 시각에만 */
  function postGate(code) {
    const m = metalSt(code), a = m.pre && m.pre.time; if (!a) return { ok: false, why: '먼저 작업 전 점검을 저장하세요' };
    let b = m.item && m.item.time; const auto = !b; if (!b) { try { b = __fm3.autoT(a, '', code); } catch (e) { b = ''; } }
    const after = Math.max(mm(a), b ? mm(b) : mm(a));
    if (D() === today() && nowM() != null && nowM() <= after) return { ok: false, b, auto, why: '제품 확인(' + (b || a) + ')' + (auto ? ' 자동 기록' : '') + ' 뒤에 작업 후 점검을 할 수 있습니다 — 통과 작업이 끝나면 하세요' };
    return { ok: true, b, auto, after };
  }
  function metalHtml() {
    const its = todayItems().filter(x => metalOn(x.code));
    if (!its.length || !window.__fm3) return '<div class="v2-card"><h2 class="v2-h">③ 금속검출</h2><p class="v2-sub">오늘 금속검출 일지가 있는 품목이 없습니다.</p></div>';
    if (!V.code || !its.some(x => x.code === V.code) || !V.mk) { const nx = nextTask(); metalLoad(nx.k === 'metal' ? nx.code : its[0].code, nx.k === 'metal' ? nx.kind : ''); }
    const m = metalSt(V.code), a = m.pre && m.pre.time, b = m.item && m.item.time, c = m.post && m.post.time;
    let autoTxt = ''; try { if (a && !b) autoTxt = '자동 ' + __fm3.autoT(a, c || '', V.code); } catch (e) { }
    const chips = its.length > 1 ? '<div class="v2-chips">' + its.map(x => { const s = metalSt(x.code); return '<button type="button" class="v2-chip' + (x.code === V.code ? ' on' : '') + '" data-v2="mtc" data-c="' + E(x.code) + '"><span class="v2-ph">' + picOr(x.name) + '</span>' + E(short(x.name)) + (s.post && s.post.time ? ' ✓' : '') + '</button>'; }).join('') + '</div>' : '';
    const st3 = (k, t, tm, sub) => '<button type="button" class="' + (tm ? 'done' : '') + (V.mk === k ? ' cur' : '') + '" data-v2="mtk" data-k="' + k + '"><b>' + (tm ? '✓ ' : '') + E(t) + '</b><small>' + E(tm || sub) + '</small></button>';
    const fs = V.mk === 'item' ? F_IT : F_TP;
    const ttl = V.mk === 'pre' ? '작업 전 점검' : V.mk === 'post' ? '작업 후 점검' : '제품 확인(작업중)';
    const head = '<h2 class="v2-h"><span class="v2-stage ' + V.mk + '">' + E(ttl) + '</span>' + E(short(itemOf(V.code).name)) + (V.mro ? ' <span class="tag ok">저장됨</span>' : V.medit ? ' <span class="tag warn">저장된 기록 고치는 중</span>' : '') + '</h2>';
    const steps = '<div class="v2-mt">' + st3('pre', '작업 전 점검', a, '테스트피스 확인') + st3('item', '제품 확인(작업중)', b, autoTxt || '작업 전 뒤 자동') + st3('post', '작업 후 점검', c, '통과 작업 끝나고') + '</div>';
    if (V.mro) {   /* 검수 H2: 저장된 기록은 보기만 */
      const r = V.mrow || {};
      return chips + '<div class="v2-card">' + head + steps + '<div class="v2-ro"><div><span>확인 시각</span>' + E(r.time || '') + '</div>' + fs.map(z => '<div><span>' + E(z[1]) + '</span><b' + (r[z[0]] && r[z[0]] !== z[2] ? ' class="v2-bad"' : '') + '>' + E(r[z[0]] || '-') + (r[z[0]] ? (r[z[0]] === z[2] ? ' · 정상' : ' · 이상') : '') + '</b></div>').join('')
        + '<div><span>작성자</span>' + E(r.sg || r.who || '(이름 없음)') + (r.auto ? ' · 자동 기록' : '') + '</div></div><button type="button" class="v2-sec" data-v2="medit">이 기록 고치기</button></div>';
    }
    const gate = V.mk === 'post' && !c ? postGate(V.code) : { ok: true };
    const allOk = fs.every(z => V.mv[z[0]] === z[2]), allSet = fs.every(z => V.mv[z[0]] === 'O' || V.mv[z[0]] === 'X');
    const ox = z => '<div class="v2-ox"><span>' + E(z[1]) + '<small>정상: ' + (z[2] === 'O' ? 'O 검출됨' : 'X 검출 안 됨') + '</small></span>'
      + ['O', 'X'].map(k => { const good = k === z[2]; return '<button type="button" class="' + (V.mv[z[0]] === k ? 'on' + (!good ? ' bad' : '') : '') + '" data-v2="mox" data-k="' + z[0] + '" data-v="' + k + '">' + (k === 'O' ? 'O 검출됨' : z[2] === 'X' ? 'X 검출 안 됨' : 'X 안 됨') + '<em' + (good ? '' : ' class="x"') + '>' + (good ? '정상' : '이상') + '</em></button>'; }).join('') + '</div>';
    const note = !gate.ok ? '<div class="v2-note warn">⏳ ' + E(gate.why) + '</div>'
      : V.mk === 'pre' && !b ? '<p class="v2-sub">저장하면 2~3분 뒤 「제품 확인(작업중)」 시각이 자동으로 들어갑니다.</p>'
        : V.mk === 'post' && a && !b ? '<p class="v2-sub">제품 확인(작업중)은 작업 전 + 2~3분(' + E(autoTxt.replace('자동 ', '')) + ')으로 함께 저장됩니다.</p>' : '';
    return chips + '<div class="v2-card">' + head + steps + note
      + '<button type="button" class="v2-all" data-v2="mall"' + (gate.ok ? '' : ' disabled') + '>' + (allOk ? '✓ 모두 정상으로 눌렀습니다' : '테스트피스 결과가 모두 정상이면 → 모두 정상으로 누르기') + '</button>'
      + fs.map(ox).join('') + (allSet && !allOk ? '<div class="v2-note bad">⚠ 정상이 아닌 칸이 있습니다 — 이상 있음으로 저장되고 개선조치가 필요합니다.</div>' : '')
      + '<div style="margin-top:10px">' + timeRow('확인<br>시각') + '</div>'
      + '<p class="v2-sub">통과 수량은 ④ 생산량을 보내면 그 품목 생산량(낱개 환산)으로 자동으로 들어갑니다. 특이사항은 비우면 「특이사항 없음」으로 남습니다.</p></div>';
  }
  function metalKey(k) { if (k === 'C') { V.kt = ''; return; } if (k === '⌫') { V.kt = V.kt.slice(0, -1); return; } if (k === '.') return; if (V.kt.length < 4) V.kt += k;
    if (V.kt.length === 4) { const h = +V.kt.slice(0, 2), m2 = +V.kt.slice(2); const t = V.kt.slice(0, 2) + ':' + V.kt.slice(2); if (h > 23 || m2 > 59) say('시각을 확인하세요 (예: 1530)'); else if (futureT(t)) say('아직 오지 않은 시각입니다 — 지금(' + fldHM() + ')보다 뒤로는 못 넣습니다'); else V.tm = t; V.kt = ''; } }
  function metalSave() {
    if (V.mro) return;
    if (!wk()) { say('먼저 위의 👤 에서 작업자(서명)를 고르세요'); V.prev = V.view; V.view = 'who'; return paint(); }
    const F3 = window.__fm3; if (!F3) { say('금속검출 저장 기능을 찾지 못했습니다'); return; }
    const p = (fldProds('metal') || []).find(z => z.code === V.code); if (!p) { say('품목을 찾지 못했습니다'); return; }
    const kind = V.mk, x = F3.rowsFor(p.code), t = V.tm, fs = kind === 'item' ? F_IT : F_TP;
    if (!fs.every(z => V.mv[z[0]] === 'O' || V.mv[z[0]] === 'X')) { say('테스트피스 결과를 모두 눌러 주세요 (정상이면 「모두 정상으로 누르기」)', 3500); return paint(); }
    if (!/^\d{2}:\d{2}$/.test(t || '')) { say('확인 시각을 확인하세요'); return paint(); }
    if (futureT(t)) { say('확인 시각 ' + t + '은(는) 아직 오지 않은 시각입니다 — 지금(' + fldHM() + ')보다 뒤로는 못 넣습니다', 5000); return paint(); }
    if (V.medit && JSON.stringify([V.tm, V.mv]) === V.morig) { say('바뀐 값이 없습니다 — 저장하지 않았습니다'); return paint(); }
    if ((kind === 'item' || kind === 'post') && !(x.pre && x.pre.time)) { say('먼저 작업 전 점검을 저장하세요'); return paint(); }
    const row = kind === 'pre' ? x.pre : kind === 'post' ? x.post : x.item;
    /* 시각 순서 (검수 H1: 같은 시각도 막음) */
    const n = mm(t), A = x.pre && x.pre.id !== (row && row.id) ? mm(x.pre.time) : null, B = x.item && x.item.id !== (row && row.id) && !(kind === 'pre' && x.item.auto) ? mm(x.item.time) : null, C = x.post && x.post.id !== (row && row.id) ? mm(x.post.time) : null;
    if (kind === 'pre' && ((B != null && n >= B) || (C != null && n >= C))) { say('작업 전 점검은 제품 확인 · 작업 후보다 이른 시각이어야 합니다', 5000); return paint(); }
    if (kind === 'item' && ((A != null && n <= A) || (C != null && n >= C))) { say('제품 확인은 작업 전(' + (x.pre && x.pre.time) + ')과 작업 후 사이 시각이어야 합니다', 5000); return paint(); }
    if (kind === 'post') { const bAt = x.item && x.item.time ? x.item.time : F3.autoT(x.pre.time, '', p.code); const lim = Math.max(A == null ? -1 : A, mm(bAt));
      if (n <= lim) { say('작업 후 점검은 제품 확인(' + bAt + ')보다 뒤 시각이어야 합니다', 5000); return paint(); } }
    const vals = {}; fs.forEach(z => { vals[z[0]] = V.mv[z[0]]; });
    const autoItem = kind === 'post' && !(x.item && x.item.time);
    if (autoItem) { if (!F3.writeRow('item', p, F3.autoT(x.pre.time, t, p.code), IV(), { auto: 'pre+' + F3.gapOf(x.pre.time, p.code) })) return; }
    const ok = F3.writeRow(kind, p, t, vals); if (!ok) return;
    if (kind === 'pre') { try { afterPre(p, t); } catch (e) { } }
    const bad = fs.some(z => vals[z[0]] !== z[2]);
    V.view = 'home'; V.code = ''; V.mk = '';   /* 검수 H1 · H2: 저장 뒤 첫 화면 (작업 후 점검을 바로 열지 않음) */
    say(bad ? '⚠ ' + short(p.name) + ' 이상 있음으로 저장했습니다 — 개선조치를 이전 화면에서 적어 주세요' : '저장됨 · ' + short(p.name) + ' 금속 ' + (kind === 'pre' ? '작업 전 점검' : kind === 'post' ? '작업 후 점검' : '제품 확인') + ' ' + t + (autoItem ? ' · 제품 확인 자동 저장' : kind === 'pre' ? ' · 2~3분 뒤 제품 확인 자동' : ''), 5000);
    fieldRender();
  }
  /* v037 afterPre 와 같은 동작 (작업 전 + 2~3분 → 제품 확인 자동). 대기열 이름·모양은 field_patch.js 와 같음 */
  function afterPre(p, t) {
    const F3 = window.__fm3, PK = 'fm3_auto_item_v037'; const x = F3.rowsFor(p.code); const at = F3.autoT(t, x.post && x.post.time, p.code), tag = { auto: 'pre+' + F3.gapOf(t, p.code) };
    if (x.item && x.item.time) { if (x.item.auto && x.item.time !== at) F3.writeRow('item', p, at, {}, tag); return; }
    const td = today(), nowM2 = mm(fldHM());
    if (fldD() !== td || (nowM2 != null && nowM2 >= mm(at))) { F3.writeRow('item', p, at, IV(), tag); return; }
    let a = []; try { a = JSON.parse(localStorage.getItem(PK) || '[]'); } catch (e) { a = []; }
    a = a.filter(q => !(q.d === td && q.code === p.code)); a.push({ d: td, code: p.code, at: Date.now() });
    try { localStorage.setItem(PK, JSON.stringify(a)); } catch (e) { }
  }

  /* ── ④ 생산량 (이전 생산량 화면의 담기 · 보내기를 그대로 씀) ── */
  function qtyEnter(code) { try { const it = itemOf(code); FLD.code = code; FLD.name = it.name || code; FLD.qxKey = ''; FLD.q = ''; FLD.step = 'qtyin'; fieldRender(); } catch (e) { say('생산량 화면을 열지 못했습니다: ' + e.message); } }
  function qtyUnits(code) { const it = itemOf(code), F = famOf(code); const us = F ? [[F.B, '박스'], [F.E, '낱개'], [F.N, '비상품']].filter(x => x[0]).map(([u, k]) => ({ u, k })) : [{ u: it, k: it.unit || '수량' }]; return { it, F, us }; }
  function draftLines() { try { const P = prodS(); return P.draft && P.draft.date === D() ? (P.draft.lines || []).filter(l => Number(l.qty) > 0) : []; } catch (e) { return []; } }
  const sentLogs = () => { try { return (prodS().log || []).filter(en => en.date === D() && en.status !== 'cancel'); } catch (e) { return []; } };
  function sentListHtml() {   /* 검수 M6 · H7: 오늘 이카운트로 보낸 생산 (이전 화면과 같은 기록) */
    const L = sentLogs().slice().sort((a, b) => (a.sentAt || a.ts) < (b.sentAt || b.ts) ? 1 : -1).slice(0, 6);
    if (!L.length) return '';
    return '<div class="v2-card"><h2 class="v2-h">오늘 이카운트로 보낸 생산 <span class="tag mute">' + sentLogs().length + '건</span></h2><table class="v2-t"><tbody>'
      + L.map(en => '<tr><td class="n" style="text-align:left;width:76px">' + E(tShort(en.sentAt || en.ts)) + '</td><td>' + (en.lines || []).map(l => E(short(l.name || itemOf(l.code).name)) + ' <b class="nw">' + E(f1(l.qty)) + ' ' + E(l.unit || '') + '</b>').join('<br>') + '</td><td style="white-space:nowrap">' + (en.status === 'sent' ? '<span class="tag ok">보냄</span>' : en.status === 'err' || en.err ? '<span class="tag bad">확인 필요</span>' : '<span class="tag warn">보내는 중</span>') + (en.who ? '<br><small>' + E(en.who) + '</small>' : '') + '</td></tr>').join('') + '</tbody></table></div>';
  }
  function qtySentInfo(code) {   /* 검수 H7: 오늘 이미 보낸 품목은 다시 열어도 결과 카드부터 (다른 기기에서 보낸 것 포함) */
    if (V.sent && V.sent.code === code) return V.sent;
    const U = qtyUnits(code), fc = famCodes(code), kOf = c => U.F ? (U.F.B && c === U.F.B.code ? '박스 ' : U.F.E && c === U.F.E.code ? '낱개 ' : '비상품 ') : '';
    const en = sentLogs().filter(e => (e.lines || []).some(l => fc.indexOf(l.code) >= 0)).sort((a, b) => (a.sentAt || a.ts) < (b.sentAt || b.ts) ? 1 : -1)[0];
    if (en) return { code, ts: tShort(en.sentAt || en.ts), txt: en.lines.filter(l => fc.indexOf(l.code) >= 0).map(l => kOf(l.code) + f1(l.qty) + ' ' + (l.unit || '')).join(' · '), test: /시험/.test(en.slip || '') };
    const s = sentOf(code); return s.any ? { code, ts: '', txt: s.txt, other: true } : null;
  }
  function qtyHtml() {
    const its = todayItems();
    if (!its.length) return '<div class="v2-card"><h2 class="v2-h">④ 생산량</h2><p class="v2-sub">오늘 시작한 품목이 없습니다. ① 품목 고르기에서 먼저 고르세요.</p></div>';
    if (!V.code || !its.some(x => x.code === V.code)) { const nx = nextTask(); V.code = nx.k === 'qty' ? nx.code : (its.find(x => !sentOf(x.code).any) || its[0]).code; }
    if (FLD.step !== 'qtyin' || famCodes(V.code).indexOf(FLD.code) < 0) qtyEnter(V.code);
    const U = qtyUnits(V.code); FLD.qx = FLD.qx || {};
    let by = {}; try { by = ccpProdByDate()[D()] || {}; } catch (e) { }
    const pk = (() => { try { return U.F && U.F.B ? prodPack(U.F.B) : 0; } catch (e) { return 0; } })();
    const chips = '<div class="v2-chips">' + its.map(x => { const s = sentOf(x.code); return '<button type="button" class="v2-chip' + (x.code === V.code ? ' on' : '') + '" data-v2="qtc" data-c="' + E(x.code) + '"><span class="v2-ph">' + picOr(x.name) + '</span>' + E(short(x.name)) + (s.any ? ' ✓' : '') + '</button>'; }).join('') + '</div>';
    const nmH = E(short((U.F && (U.F.B || U.F.E) || U.it).name));
    const SI = qtySentInfo(V.code);
    if (SI && !V.more) {   /* 검수 H7: 보낸 뒤 결과를 크게 · 보내기 잠금 */
      const res = '<div class="v2-card"><h2 class="v2-h">' + nmH + ' · 생산량</h2><div class="v2-sent"><b class="big">✓ ' + (SI.ts ? '보냄 · ' + E(SI.ts) : '오늘 보냄') + ' · ' + E(SI.txt) + '</b><p>' + (SI.other ? '다른 기기에서 오늘 보낸 생산입니다. ' : '') + '이카운트 생산입고 · 생산작업일보 · 금속 통과량에 들어갑니다.' + (SI.test ? ' (시험 모드: 실제 전표 아님)' : '') + '</p></div>'
        + '<p class="v2-sub" style="margin-top:10px">같은 품목을 더 만들어 더 보내야 할 때만 「더 보내기」를 누르세요. 다시 보내면 이카운트에 한 번 더 들어갑니다.</p><button type="button" class="v2-sec" data-v2="qmore">더 보내기</button></div>';
      return chips + '<div class="v2-cols"><div>' + res + '</div><div>' + sentListHtml() + '</div></div>';
    }
    let nowEa = 0, sentEa = 0, can = true;
    const tile = x => { const c = x.u.code, v = FLD.qx[c] == null ? '' : String(FLD.qx[c]); const sn = n0(by[c] && by[c].ec); const per = U.F ? (x.u === U.F.B ? pk : 1) : 1; if (U.F && x.u === U.F.B && !pk) can = false; nowEa += n0(v) * per; sentEa += sn * per;
      return '<div class="v2-q' + (FLD.qa === c ? ' sel' : '') + '" data-v2="qsel" data-c="' + E(c) + '"><div class="k">' + E(x.k) + ' <span class="v2-unit">' + E(x.u.unit || '') + '</span></div>'
        + '<div style="display:flex;align-items:center;justify-content:space-between;gap:6px"><span class="v2-num">' + E(v === '' ? '0' : v) + '</span><span style="display:flex;gap:8px"><button type="button" class="v2-sm" data-v2="qdn" data-c="' + E(c) + '">−</button><button type="button" class="v2-sm" data-v2="qup" data-c="' + E(c) + '">＋</button></span></div>'
        + '<div class="s' + (sn ? ' ok' : '') + '" style="font-size:17px">' + (sn ? '오늘 이미 보냄 ' + f1(sn) + ' ' + E(x.u.unit || '') : '오늘 보낸 것 없음') + '</div></div>'; };
    const tiles = U.us.map(tile).join('');
    /* 검수 M6: 「지난번 · 보통」 빠른 단추 (이전 화면 field_patch.js 의 prodStats 값 그대로) */
    let qv = ''; try { const s = (prodStats() || {})[FLD.qa] || {}, a = U.us.find(x => x.u.code === FLD.qa), u = E((a && a.u.unit) || ''); const q = v => { const n = Number(v); return n > 0 ? String(Math.round(n * 1000) / 1000) : ''; }; const last = q(s.lastQty), med = q(s.med); const b = [];
      if (last) b.push('<button type="button" data-v2="qv" data-v="' + last + '">지난번 ' + last + ' ' + u + (s.last ? '<small>' + E(String(s.last).slice(5).replace('-', '/')) + ' 생산</small>' : '') + '</button>');
      if (med && med !== last) b.push('<button type="button" data-v2="qv" data-v="' + med + '">보통 ' + med + ' ' + u + '<small>자주 만든 양</small></button>');
      if (b.length) qv = '<div class="v2-qv">' + b.join('') + '</div>'; } catch (e) { }
    const sum = U.F ? '<div class="v2-sum">' + (can ? '금속 통과량이 될 값 (낱개 환산): 이번 <b class="nw">' + f1(nowEa) + '개</b>' + (sentEa ? ' + 오늘 보낸 <b class="nw">' + f1(sentEa) + '개</b> = <b class="nw">' + f1(nowEa + sentEa) + '개</b>' : '') + (pk ? ' <span class="nw">(박스 1개 = ' + pk + '개)</span>' : '') : '박스 입수를 몰라 낱개 합계는 계산하지 않습니다') + '</div>' : '';
    /* 소비기한 (검수 M6 · M7: 이전 화면 __fxeDef 의 근거 글을 그대로) */
    let exp = ''; try { const xe = FLD.xe || ''; const df = (window.__fxeDef && __fxeDef(V.code, D())) || {}; const man = xe && df.v && xe !== df.v;
      const src = df.src || ''; const badge = man ? '<span class="tag warn">직접 수정</span>' : df.v ? '<span class="tag ok">' + E(src || '기준값') + '</span>' : '<span class="tag warn">직접 확인 필요</span>';
      const ds = v => String(v || '').slice(2).replace(/-/g, '.');
      const why = df.v && !man ? '생산일 ' + ds(D()) + (df.n ? ' + ' + df.n + '일' : ' (당일)') + ' = ' + ds(df.v) + (src ? ' · ' + src : '') : man ? '기준값 ' + (df.v ? String(df.v).replace(/-/g, '.') : '없음') + ' · 직접 바꾼 날짜로 들어갑니다' : '기준표에 없는 품목입니다 — 날짜를 직접 확인해 넣어 주세요';
      exp = '<div class="v2-exp"><div class="lb" style="font-size:19px;font-weight:800;color:var(--db-sub);display:flex;gap:8px;align-items:center;flex-wrap:wrap">📅 소비기한 ' + badge + '</div>'
        + '<div><span class="v2-num">' + E(xe ? xe.replace(/-/g, '.') : '날짜를 골라 주세요') + '</span></div><div style="font-size:17px;font-weight:700;color:var(--db-sub);margin-top:4px">' + E(why) + '</div>'
        + '<div class="row"><button type="button" data-v2="xe" data-x="-1">◀ 하루 앞</button><button type="button" data-v2="xe" data-x="1">하루 뒤 ▶</button>' + (man ? '<button type="button" data-v2="xe" data-x="def">기준값으로</button>' : '') + '<button type="button" data-v2="qold">날짜 고르기 (이전 화면)</button></div></div>'; } catch (e) { }
    const dl = draftLines();
    const cart = dl.length ? '<div class="v2-note info">담은 품목 ' + dl.length + '개: ' + dl.map(l => E(short(itemOf(l.code).name)) + ' ' + E(l.qty)).join(' · ') + '</div>' : '';
    const desc = U.F ? '박스 · 낱개 · 비상품을 한 화면에서 넣고 「확인하고 보내기」. 이카운트 생산입고 · 생산작업일보 · 금속 통과량이 함께 들어갑니다.' : '수량을 넣고 「확인하고 보내기」. 이카운트 생산입고 · 생산작업일보에 들어갑니다.';
    const mid = '<div class="v2-card"><h2 class="v2-h">' + nmH + ' · 생산량</h2><p class="v2-sub">' + desc + '</p><div class="v2-qu" style="--n:' + U.us.length + '">' + tiles + '</div>' + qv + sum + exp + cart + '</div>';
    const dot = !U.us.every(x => /BOX|EA|개|박스|봉|PK/i.test(x.u.unit || ''));
    return chips + '<div class="v2-cols"><div>' + mid + '</div><div>' + padHtml('숫자판 → ' + ((U.us.find(x => x.u.code === FLD.qa) || {}).k || '칸을 누르세요'), !dot) + sentListHtml() + '</div></div>';
  }
  function qtyKey(k) { const c = FLD.qa; if (!c) return; FLD.qx = FLD.qx || {}; FLD.qt = FLD.qt || {};
    if (k === 'C') { FLD.qx[c] = ''; FLD.qt[c] = 0; return; }
    let s = String(FLD.qx[c] == null ? '' : FLD.qx[c]); if (!FLD.qt[c]) { s = ''; FLD.qt[c] = 1; }
    if (k === '⌫') s = s.slice(0, -1); else if (k === '.') { if (!/\./.test(s)) s = (s || '0') + '.'; } else s = (s + k).replace(/^0+(\d)/, '$1');
    if (s.length > 7) s = s.slice(0, 7); FLD.qx[c] = s; }
  function qtySend() {
    if (V.sending) return;
    if (qtySentInfo(V.code) && !V.more) return;   /* 검수 H7: 두 번 보내기 막기 */
    if (!wk()) { say('먼저 위의 👤 에서 작업자(서명)를 고르세요'); V.prev = V.view; V.view = 'who'; return paint(); }
    const U = qtyUnits(V.code); const any = U.us.some(x => n0(FLD.qx[x.u.code]) > 0);
    const parts = U.us.filter(x => n0(FLD.qx[x.u.code]) > 0).map(x => (U.F ? x.k + ' ' : '') + FLD.qx[x.u.code] + ' ' + (x.u.unit || ''));
    { const qw = []; try { const st0 = prodStats() || {}; const pk0 = U.F && U.F.B ? prodPack(U.F.B) : 0; U.us.forEach(x => { const v = n0(FLD.qx[x.u.code]); if (!(v > 0)) return; if (U.F && x.u === U.F.E && pk0 && v >= pk0) qw.push('박스 1개 = ' + pk0 + '개인데 낱개 ' + v + '개'); const md = n0((st0[x.u.code] || {}).med); if (md > 0 && v > md * 3) qw.push(x.k + ' ' + v + ' ' + (x.u.unit || '') + ' (보통 ' + md + ')'); }); } catch (e) { }
      const qk = qw.join('|') + '#' + JSON.stringify(FLD.qx); if (qw.length && V.qwarn !== qk) { V.qwarn = qk; say('⚠ 한 번 더 확인해 주세요 — ' + qw.join(' · ') + '. 맞으면 「그래도 보내기」', 8000); return paint(); } }   /* 낮음 L5 */
    if (any) { const b = document.querySelector('#fld .fld-body [data-fqput]'); if (!b) { say('생산량 화면을 다시 여는 중입니다 — 한 번 더 눌러 주세요'); qtyEnter(V.code); return paint(); }
      b.click();   /* 이전 화면 「담기」와 같은 처리(소비기한 · 확인 창 포함) */
      if (document.querySelector('.fwarn-bg, #modal.on, .modal.on')) { paint(); return; }   /* 확인 창(소비기한 등)이 떠 있음 → 누른 뒤 다시 보내기 */
    }
    if (!draftLines().length) { say('보낼 수량이 없습니다 — 숫자를 넣어 주세요'); qtyEnter(V.code); return paint(); }
    const code = V.code, n1 = sentLogs().length; const txt = parts.length ? parts.join(' · ') : draftLines().map(l => short(itemOf(l.code).name) + ' ' + l.qty).join(' · ');
    V.sending = true;
    try { prodConfirm(); } catch (e) { V.sending = false; say('보내기 오류: ' + e.message); }
    try { const mb = document.getElementById('modalBody'); if (mb && document.getElementById('pSendOk') && !mb.querySelector('.v2-msum')) mb.insertAdjacentHTML('afterbegin', '<div class="v2-msum">이번에 보낼 것: ' + E(txt) + '</div>'); } catch (e) { }
    const back = () => { try { if (document.querySelector('.fwarn-bg, #modal.on, .modal.on')) { setTimeout(back, 600); return; }
        V.sending = false; const n2 = sentLogs().length;
        if (n2 > n1) { const en = sentLogs().slice().sort((a, b) => (a.ts < b.ts ? 1 : -1))[0] || {}; V.sent = { code, ts: tShort(en.sentAt || en.ts) || fldHM(), txt, test: /시험/.test(en.slip || '') || (en.test === true) }; V.more = false; say('보냄 · ' + V.sent.ts + ' · ' + short(itemOf(code).name) + ' ' + txt, 5000); }
        if (V.view === 'qty') { qtyEnter(V.code); paint(); } } catch (e) { V.sending = false; } };
    setTimeout(back, 500);
  }

  /* ── ⑤ 쓴 원료 (v003: 새 화면 안에서 터치 입력) ──
     - 원료 목록 · 평소 양 · 소비기한(선입선출) · 원료 추가 목록은 이전 화면 ECOUNT 입력 화면(field_patch.js)을 보이지 않게 열어 그 화면이 계산한 값을 그대로 읽는다(ecRead).
     - 값은 이전 화면 setDraft와 같은 초안 칸(S.ec2.draft[날짜].cons · addM · cexp)에 넣고, 저장은 이전 화면의 「저장」 단추(doSave)를 그대로 누른다 → ec2req 형식 같음.
     - 평소 · 지난번 · 아까 저장 값은 회색 제안 단추로만. 작업자가 누르거나 숫자를 넣어야 값이 된다(아무것도 안 하면 저장 단추 잠김). */
  const r1 = (v, n) => { const p = Math.pow(10, n || 0); return Math.round(v * p) / p; };
  const numS = s => { const v = Number(String(s == null ? '' : s).replace(/,/g, '').trim()); return isFinite(v) ? v : 0; };
  const toEcQ = (u, v) => u === 'g' ? Math.round(v) : (u > 1 ? r1(v / u, 4) : r1(v, 4));   /* 이전 화면 toEc 와 같은 식 */
  function ecStore() { S.ec2 = S.ec2 || {}; S.ec2.req = S.ec2.req || {}; S.ec2.done = S.ec2.done || {}; S.ec2.draft = S.ec2.draft || {}; return S.ec2; }
  function ecSet(f) { const E2 = ecStore(), d = D(); const x = E2.draft[d] || (E2.draft[d] = { prod: null, cons: {}, addM: [], ts: '' }); x.cons = x.cons || {}; f(x); x.ts = new Date().toISOString(); try { save(); } catch (e) { } }
  const ecRealOpen = () => !!document.getElementById('ec2') && !document.body.classList.contains('fv2-ech');
  function ecHidden(fn) {
    if (!window.__ec2Open || ecRealOpen()) return null;
    document.body.classList.add('fv2-ech');
    try { __ec2Open(D()); const b = document.getElementById('ec2'); return b ? fn(b) : null; }
    finally { const b = document.getElementById('ec2'); if (b) b.remove(); document.body.classList.remove('fv2-ech'); }
  }
  const txt0 = el => { try { return String((el && el.childNodes[0] && el.childNodes[0].textContent) || '').trim(); } catch (e) { return ''; } };
  function ecRead() {
    try { if (window.__ec2LoadFifo) __ec2LoadFifo(); } catch (e) { }
    return ecHidden(b => {
      const xpOf = row => { const x = row.querySelector('.xp'); if (!x) return null; const di = x.querySelector('input[type=date]');
        return { v: di ? di.value : '', src: ((x.querySelector('.xs') || {}).textContent || '').trim(), set: !!x.querySelector('[data-e2="xdef"]'), semi: x.classList.contains('semi'), no: x.classList.contains('no'), chip: ((x.querySelector('.fsk-x') || {}).textContent || '').trim() }; };
      const prod = [...b.querySelectorAll('input[data-e2p]')].map(i => { const row = i.closest('.row'); return { c: i.dataset.e2p, n: txt0(row.querySelector('.nm')), q: numS(i.value), x: xpOf(row) }; });
      const rows = [...b.querySelectorAll('input[data-e2m]')].map(i => { const row = i.closest('.row'), nm = row.querySelector('.nm'); const sub = ((nm.querySelector('small') || {}).textContent || '').trim(); const ut = ((row.querySelector('.u') || {}).textContent || '').trim(); const gt = row.classList.contains('gtrow');
        let usual = 0, occ = 0, m;
        if (gt) { const k = row.querySelector('.gtk b'); usual = k ? numS(k.textContent) : 0; }
        else { if ((m = /평소대로면 ([\d,.]+)/.exec(sub))) usual = numS(m[1]); if ((m = /(?:배합표 값|가끔 쓰는 원료 · 평소) ([\d,.]+)/.exec(sub))) occ = numS(m[1]); }
        const pk = /\((\d+)개 들이\)/.exec(sub); const u = ut === 'g' ? 'g' : pk ? Number(pk[1]) : (ut === '봉' || ut === '개') ? ut : 0;
        return { c: i.dataset.e2m, n: txt0(nm), sub, ut, u, v: numS(i.value), usual, occ, mine: !!row.querySelector('[data-e2="delm"]'), gt, x: xpOf(row) }; });
      const pm = b.querySelector('[data-e2="pickM"]'); let mats = []; if (pm) { pm.click(); mats = [...b.querySelectorAll('[data-e2="addm"]')].map(x => ({ c: x.dataset.c, n: x.textContent.trim() })); }
      return { d: D(), prod, rows, mats, gtCard: !!b.querySelector('.gtc'), at: Date.now() };
    });
  }
  const ecData = force => { if (force || !V.ec || V.ec.d !== D() || Date.now() - V.ec.at > 30000) V.ec = ecRead() || V.ec; return V.ec; };
  const mUnit = r => r.u === 'g' ? 'g' : r.u === '봉' ? '봉' : /시트/.test(r.n) ? '장' : /분할/.test(r.n) ? '조각' : (r.u > 1 || r.u === '개') ? '개' : '';
  function mGuide(r) {   /* 단위 안내 · 낱개 환산 */
    const u = mUnit(r);
    if (r.u === 'g') return 'g(그램)로 넣기 · 저울에 단 합계';
    if (r.u > 1) return u + ' 단위로 넣기 · 1포장 = ' + r.u + u + ' · 이카운트에는 포장 수(÷' + r.u + ')로 들어갑니다';
    if (r.u === '봉' || r.u === '개') return u + ' 단위로 넣기';
    return '이카운트 단위 그대로 넣기' + (/분할/.test(r.n) ? ' (조각 수)' : '');
  }
  function lastOf(c) { const E2 = ecStore(), d = D(); let best = null; Object.keys(E2.req).forEach(k => { if (k >= d) return; const q = E2.req[k]; ((q && q.x !== 0 && q.cons) || []).forEach(z => { if (z.c === c && (!best || k > best.k)) best = { k, v: n0(z.v) }; }); }); return best; }
  function mVal(r) {   /* 이 화면에서 값으로 보는 것: ok(값 있음) · need(넣어야 함) · opt(가끔 쓰는 원료, 안 넣으면 0) */
    const E2 = ecStore(), d = D(), dr = E2.draft[d], q = E2.req[d];
    if (dr && dr.cons && dr.cons[r.c] != null) { const v = n0(dr.cons[r.c]); if (r.mine && v === 0) return { st: 'need', v: 0 }; return { st: 'ok', v, by: 'draft' }; }
    if (q && q.x !== 0 && !(dr && dr.fresh)) { const s = (q.cons || []).find(z => z.c === r.c);
      if (s) return Math.abs(n0(s.v) - r.v) < 1e-9 ? { st: 'ok', v: n0(s.v), by: 'saved' } : { st: 'need', v: 0, saved: n0(s.v) };
      if (ec2State().k !== 'again') return { st: 'ok', v: 0, by: 'saved0' };
    }
    if (r.usual > 0 || r.mine || r.gt) return { st: 'need', v: 0 };
    return { st: 'opt', v: 0 };
  }
  function mSugs(r, mv) {
    const s = [], seen = new Set(); const add = (lb, v, sub) => { v = Math.round(v * 10) / 10; if (!(v > 0) || seen.has(v)) return; seen.add(v); s.push({ lb, v, sub }); };
    if (mv.saved != null) add('아까 저장', mv.saved, '이 날 저장한 값');
    if (mv.saved != null && r.v !== mv.saved) add('아까 저장 + 새 생산', r.v, '새로 보낸 생산분 평소 양을 더한 값');
    if (r.gt) add('배합 기준', r.usual, '굴뚝빵 배합 수 × 1배합 기준');
    else if (r.usual > 0) add('평소', r.usual, '오늘 만든 양 × 평소 사용량');
    else if (r.occ > 0) add('평소', r.occ, /배합표/.test(r.sub) ? '배합표 값' : '가끔 쓰는 원료');
    const L = lastOf(r.c); if (L) add('지난번', L.v, (+L.k.slice(5, 7)) + '/' + (+L.k.slice(8)) + ' 저장');
    return s;
  }
  function splitPrev(prod, cons) {   /* 이카운트 자동 입력 도구(prod2_prep v008 plan)와 같은 나눔: 같은 묶음은 수량 비율, 다른 제품 사이는 키오스크 평소 사용량 비율 */
    const S0 = window.__ec2Std ? __ec2Std() : null; const STD = (S0 && S0.std) || {}, SIB = (S0 && S0.sib) || {};
    const prods = prod.filter(p => n0(p.q) > 0); const alloc = {}; prods.forEach(p => { alloc[p.c] = []; }); const unk = [];
    const fam = c => (SIB[c] && SIB[c][0]) || c, per = c => (SIB[c] && Number(SIB[c][1])) || 1;
    const G = {}; prods.forEach(p => { const f = fam(p.c); (G[f] = G[f] || []).push(p); }); const F = Object.keys(G); const rep = f => G[f].find(p => p.c === f) || G[f][0];
    cons.forEach(x => { const Q = Math.round(n0(x.q) * 10) / 10; if (!Q || !prods.length) return;
      if (/^MUKJI/.test(String(x.c || ''))) { const mk = prods.find(p => /굴뚝빵/.test(p.n || '') || p.c === 'DBS31') || prods[0]; alloc[rep(fam(mk.c)).c].push({ c: x.c, n: x.n, q: Q }); return; }
      let c = [], w = [];
      if (F.length === 1) { c = F; w = [1]; }
      else { const ww = F.map(f => G[f].reduce((a, p) => { const st = STD[f]; const m = st && (st.m || []).find(z => z[0] === x.c); return a + (m ? Number(m[3]) * Number(p.q) / per(p.c) : 0); }, 0));
        if (!ww.some(v => v > 0)) { unk.push(x); return; }   /* 도구는 여기서 사무실 PC의 이카운트 지난 기록(BOM)을 씀 → 이 기기에서는 같은 값을 낼 수 없어 미리보기에서 뺌 */
        F.forEach((f, i) => { if (ww[i] > 0) { c.push(f); w.push(ww[i]); } }); }
      const W = w.reduce((a, b2) => a + b2, 0); let rem = Q;
      c.forEach((f, i) => { const part = i === c.length - 1 ? rem : Math.round(Q * w[i] / W * 10) / 10; rem = Math.round((rem - part) * 10) / 10; if (!(part > 0)) return;
        const mm2 = G[f], mw = mm2.map(p => Number(p.q) / per(p.c)), MW = mw.reduce((a, b2) => a + b2, 0); let r2 = part;
        mm2.forEach((p, j) => { const q2 = j === mm2.length - 1 ? Math.round(r2 * 10) / 10 : Math.round(part * mw[j] / MW * 10) / 10; r2 = Math.round((r2 - q2) * 10) / 10; if (q2 > 0) alloc[p.c].push({ c: x.c, n: x.n, q: q2 }); }); }); });
    return { P: prods.map(p => ({ c: p.c, n: p.n, q: n0(p.q), cons: alloc[p.c] })), unk };
  }
  function splitHtml(sp) {
    if (!sp || !sp.P.length) return '';
    return '<div class="v2-card"><h2 class="v2-h">이카운트에 이렇게 나뉘어 들어갑니다 <span class="tag mute">참고</span></h2><p class="v2-sub">여러 제품이 같이 쓴 원료를 나누는 방식은 사무실 이카운트 자동 입력과 같습니다(같은 묶음은 수량 비율, 다른 제품 사이는 평소 사용량 비율). 이카운트 수량 · 소수 한 자리.</p>'
      + '<table class="v2-t"><tbody>' + sp.P.map(p => '<tr><td style="width:42%"><b>' + E(short(p.n)) + '</b><br><small>생산 ' + E(f1(p.q)) + '</small></td><td>' + (p.cons.length ? p.cons.map(z => E(short(z.n)) + ' <b class="nw">' + E(f1(z.q)) + '</b>').join('<br>') : '<span class="v2-sub">원료 없음</span>') + '</td></tr>').join('') + '</tbody></table>'
      + (sp.unk.length ? '<div class="v2-note info">' + sp.unk.map(x => E(short(x.n))).join(', ') + ': 평소 사용량에 없는 원료라 사무실에서 지난 기록 비율로 나눕니다(여기서는 미리보기 없음).</div>' : '') + '</div>';
  }
  function matsAll() { const rd = ecData(); if (!rd) return null; const L = rd.rows.map(r => Object.assign({ mv: mVal(r) }, r)); return { rd, L, need: L.filter(x => x.mv.st === 'need'), opt: L.filter(x => x.mv.st === 'opt') }; }
  function matsChanged(A) { const q = ecStore().req[D()], dr = ecStore().draft[D()]; if (!q || q.x === 0) return true; if (ec2State().k === 'again') return true;
    if (dr && ((dr.cexp && Object.keys(dr.cexp).length) || (dr.addM && dr.addM.length) || dr.fresh || dr.prod)) return true;
    return A.L.some(r => Math.abs(n0(r.mv.v) - n0(((q.cons || []).find(z => z.c === r.c) || {}).v)) > 1e-9); }
  function mRow(r) {
    const mv = r.mv, u = mUnit(r), sel = V.ms === r.c, typing = sel && V.kt !== '';
    const val = typing ? V.kt : mv.st === 'ok' ? f1(mv.v) : '';
    const tag = mv.st === 'ok' ? (mv.v > 0 ? '<span class="tag ok">' + (mv.by === 'saved' ? '저장된 값' : '넣음') + '</span>' : '<span class="tag mute">안 씀</span>') : mv.st === 'need' ? '<span class="tag warn">넣어 주세요</span>' : '<span class="tag mute">가끔 쓰는 원료</span>';
    const sg = mSugs(r, mv).map(s => '<button type="button" class="v2-sg" data-v2="msug" data-c="' + E(r.c) + '" data-v="' + s.v + '">' + E(s.lb) + ' <b>' + E(f1(s.v)) + '</b>' + E(u) + '<small>' + E(s.sub) + '</small></button>').join('');
    const x = r.x; let xh = '';
    if (x && (mv.v > 0 || typing)) { const bad = x.no && x.v; xh = '<div class="v2-mxp' + (bad ? ' bad' : '') + '"><span>📅 소비기한 <b>' + E(x.v ? x.v.replace(/-/g, '.') : '비어 있음') + '</b> · ' + E(x.src || (x.semi ? '해당 없음' : '포장에 적힌 날짜를 골라 주세요')) + '</span>'
      + '<span class="v2-dpk">다른 입고분 날짜<input type="date" data-v2x="' + E(r.c) + '" value="' + E(x.v || '') + '"></span>' + (x.set ? '<button type="button" class="v2-sm2" data-v2="mxdef" data-c="' + E(r.c) + '">처음 값으로</button>' : '') + '</div>'; }
    const ecq = mv.v > 0 && r.u > 1 ? ' <small class="v2-sub nw">이카운트 ' + E(f1(toEcQ(r.u, mv.v))) + '포장</small>' : '';
    return '<div class="v2-mr ' + mv.st + (sel ? ' sel' : '') + '" data-v2="msel" data-c="' + E(r.c) + '"><div class="v2-mrh"><b>' + E(short(r.n)) + '</b>' + tag + '</div><div class="v2-mrg">' + E(mGuide(r)) + '</div>'
      + '<div class="v2-mrv"><span class="v2-mval' + (val === '' ? ' empty' : '') + '">' + E(val === '' ? '—' : val) + '</span><span class="v2-unit">' + E(u) + '</span>' + ecq + '<span class="sp"></span>'
      + '<button type="button" class="v2-sm" data-v2="mdn" data-c="' + E(r.c) + '">−</button><button type="button" class="v2-sm" data-v2="mup" data-c="' + E(r.c) + '">＋</button>'
      + (r.mine ? '<button type="button" class="v2-sm2" data-v2="mdel" data-c="' + E(r.c) + '">✕ 빼기</button>' : '<button type="button" class="v2-sm2' + (mv.st === 'ok' && mv.v === 0 ? ' on' : '') + '" data-v2="mno" data-c="' + E(r.c) + '">안 씀</button>') + '</div>'
      + (sg ? '<div class="v2-sgs">' + sg + '</div>' : '') + xh + '</div>';
  }
  function matsAddHtml(A) {
    const have = new Set(A.L.map(r => r.c)); const q = (V.msq || '').trim();
    const E2 = ecStore(), d = D(); const rec = []; Object.keys(E2.req).filter(k => k < d).sort().reverse().slice(0, 21).forEach(k => ((E2.req[k] && E2.req[k].cons) || []).forEach(z => { if (!have.has(z.c) && !rec.some(y => y.c === z.c)) rec.push({ c: z.c, n: z.n }); }));
    const res = q ? A.rd.mats.filter(m => !have.has(m.c) && (m.n.indexOf(q) >= 0 || m.c.toLowerCase().indexOf(q.toLowerCase()) >= 0)).slice(0, 12) : [];
    return '<div class="v2-card"><h2 class="v2-h">원료 더 넣기</h2>' + (rec.length ? '<div class="v2-sub" style="margin:0 0 6px">최근 쓴 원료</div><div class="v2-chips" style="margin:0 0 10px">' + rec.slice(0, 8).map(m => '<button type="button" class="v2-chip" data-v2="madd" data-c="' + E(m.c) + '">＋ ' + E(short(m.n)) + '</button>').join('') + '</div>' : '')
      + '<input type="text" class="v2-srch" data-v2s="1" placeholder="원료 이름으로 찾기 (예: 버터, 우유)" value="' + E(V.msq || '') + '"><div class="v2-mres">' + matsResHtml(res, q) + '</div></div>';
  }
  const matsResHtml = (res, q) => q ? (res.length ? '<div class="v2-chips" style="margin:8px 0 0">' + res.map(m => '<button type="button" class="v2-chip" data-v2="madd" data-c="' + E(m.c) + '">＋ ' + E(short(m.n)) + '</button>').join('') + '</div>' : '<p class="v2-sub" style="margin:8px 0 0">찾는 원료가 없습니다 — 이전 화면 「원료 추가 요청」으로 알려 주세요.</p>') : '';
  function matsSavedHtml(q, A) {
    const dn = ecStore().done[D()], st = ec2State();
    const unitOf = c => c.u === 'g' ? 'g' : /시트/.test(c.n) ? '장' : n0(c.u) > 1 || c.u === '개' ? '개' : c.u === '봉' ? '봉' : '';
    return '<div class="v2-card"><h2 class="v2-h">⑤ 쓴 원료</h2><div class="v2-sent"><b class="big">✓ 저장 · ' + E(tShort(q.ts)) + ' · 원료 ' + (q.cons || []).length + '줄</b><p>' + E(q.who || '') + (st.k === 'done' ? ' · 이카운트 입력 완료' + (dn && dn.slip ? ' · 전표 ' + dn.slip : '') : st.k === 'fix' ? ' · 이카운트에 넣은 뒤 다시 저장함(사무실에서 전표 정정)' : ' · 사무실 PC가 이카운트 생산입고Ⅱ에 넣습니다') + '</p></div>'
      + '<table class="v2-t" style="margin-top:10px"><thead><tr><th>원료</th><th style="text-align:right">쓴 양</th><th>소비기한</th></tr></thead><tbody>' + (q.cons || []).map(c => '<tr><td>' + E(short(c.n)) + '</td><td class="n">' + E(f1(c.v)) + ' ' + E(unitOf(c)) + (n0(c.u) > 1 ? '<br><small>이카운트 ' + E(f1(c.q)) + '</small>' : '') + '</td><td class="nw">' + E(c.e ? c.e.slice(2).replace(/-/g, '.') : '-') + '</td></tr>').join('') + '</tbody></table>'
      + '<p class="v2-sub" style="margin-top:10px">값이 틀렸을 때만 「고치기」를 누르세요.' + (st.k === 'done' ? ' 이미 이카운트에 들어가서, 고쳐 저장하면 사무실에서 전표를 고칩니다.' : '') + '</p><button type="button" class="v2-sec" data-v2="mfix">고치기</button></div>';
  }
  function matsHtml() {
    const d = D(), e2 = ec2State(), q = ecStore().req[d];
    if (ecRealOpen()) return '<div class="v2-card"><h2 class="v2-h">⑤ 쓴 원료</h2><p class="v2-sub">ECOUNT 입력 화면이 열려 있습니다. 그 화면을 닫으면 여기서 이어서 넣을 수 있습니다.</p></div>';
    const A = matsAll();
    if (!A) return '<div class="v2-card"><h2 class="v2-h">⑤ 쓴 원료</h2><p class="v2-sub">원료 목록을 불러오지 못했습니다. 「더 보기 › ECOUNT 입력 화면」으로 넣어 주세요.</p></div>';
    const pr = A.rd.prod.filter(p => p.q > 0);
    const prodH = '<div class="v2-card v2-mprod"><h2 class="v2-h">오늘 보낸 생산 <span class="v2-sub" style="margin:0">④ 생산량에서 보낸 값</span></h2>' + (pr.length ? '<div class="v2-chips" style="margin:0">' + pr.map(p => '<span class="v2-chip" style="cursor:default"><span>' + E(short(p.n)) + ' <b>' + E(f1(p.q)) + '</b></span>' + (p.x && p.x.v ? '<small class="v2-sub" style="margin:0 0 0 6px">' + E(p.x.v.slice(2).replace(/-/g, '.')) + '</small>' : '') + '</span>').join('') + '</div>' : '<p class="v2-sub">아직 보낸 생산량이 없습니다. ④ 생산량을 먼저 보내세요.</p>') + '</div>';
    if (q && q.x !== 0 && e2.k !== 'again' && !V.mfix && !matsChanged(A)) {
      const sp = splitPrev(q.prod || [], q.cons || []);
      return '<div class="v2-cols"><div>' + matsSavedHtml(q, A) + '</div><div>' + prodH + splitHtml(sp) + (isAdmin ? matsAdminHtml() : '') + '</div></div>';
    }
    if (A.rd.gtCard) return '<div class="v2-cols"><div>' + prodH + '<div class="v2-card"><h2 class="v2-h">굴뚝빵 배합 수</h2><p class="v2-sub">굴뚝빵 생지는 배합 수(묵지 포함 · 미포함)를 먼저 넣어야 원료 기준값이 나옵니다. 아래 단추로 ECOUNT 입력 화면에서 넣어 주세요.</p></div></div><div></div></div>';
    const warn = e2.k === 'again' ? '<div class="v2-note warn">🆕 저장한 뒤 새로 보낸 생산 ' + e2.n + '개(' + E(e2.names.join(', ')) + ') — 원료 양을 확인하고 다시 저장해야 이카운트에 들어갑니다.</div>' : V.mfix && e2.k === 'done' ? '<div class="v2-note warn">이미 이카운트에 들어간 기록입니다. 고쳐 저장하면 사무실에서 전표를 고칩니다.</div>' : '';
    if (!V.ms || !A.L.some(r => r.c === V.ms)) V.ms = (A.need[0] || A.L[0] || {}).c || '';
    const main = A.L.filter(r => r.mv.st === 'need').concat(A.L.filter(r => r.mv.st === 'ok')), opt = A.opt;   /* 넣어야 할 줄을 맨 위로 */
    const list = '<div class="v2-card"><h2 class="v2-h">실제로 꺼내 쓴 원료 ' + (A.need.length ? '<span class="tag warn">남은 ' + A.need.length + '개</span>' : main.length ? '<span class="tag ok">모두 넣음</span>' : '') + '</h2><p class="v2-sub">실제로 꺼낸 합계를 넣으세요 · 회색 단추는 참고 값(맞으면 누르기)</p>'
      + (main.length ? main.map(mRow).join('') : '<p class="v2-sub">평소 쓰는 원료가 없는 제품입니다. 오른쪽 「원료 더 넣기」로 넣으세요.</p>')
      + (opt.length ? '<h3 class="v2-h3">가끔 쓰는 원료 <small>쓴 날만 넣으세요 · 안 넣으면 0</small></h3>' + opt.map(mRow).join('') : '') + '</div>';
    const cur = A.L.find(r => r.c === V.ms);
    const cons = A.L.filter(r => r.mv.st !== 'need' && r.mv.v > 0).map(r => ({ c: r.c, n: r.n, q: toEcQ(r.u, r.mv.v) }));
    const sp = !A.need.length && cons.length ? splitPrev(pr, cons) : null;
    const right = (cur ? padHtml('숫자판 → ' + short(cur.n) + (mUnit(cur) ? ' (' + mUnit(cur) + ')' : ''), cur.u === 'g') : '') + matsAddHtml(A) + (sp ? splitHtml(sp) : '<div class="v2-card"><h2 class="v2-h">이카운트 나눔 <span class="tag mute">참고</span></h2><p class="v2-sub">원료를 모두 넣으면 제품별로 어떻게 나뉘어 들어가는지 여기에 보입니다.</p></div>') + (isAdmin ? matsAdminHtml() : '');
    const strip = '<div class="v2-mstrip' + (warn ? ' warn' : '') + '"><b>오늘 보낸 생산</b> ' + (pr.length ? pr.map(p => E(short(p.n)) + ' <b class="nw">' + E(f1(p.q)) + '</b>').join(' · ') : '없음 — ④ 생산량을 먼저 보내세요') + (warn ? '<br>' + warn.replace(/<\/?div[^>]*>/g, '') : '') + '</div>';
    return strip + '<div class="v2-cols"><div>' + list + '</div><div>' + right + '</div></div>';
  }
  function matsAdminHtml() {   /* 사무실(?admin)만: 새 기준표 제안(상무님 적용 전 계산에 안 씀) */
    if (!V.prop && !V.propErr) propLoad();
    const pr = V.prop; return '<div class="v2-card"><h2 class="v2-h">새 기준표 제안 <span class="tag warn">검토 후 적용</span></h2><p class="v2-sub">「제품 1단위당 원료」 제안입니다. 이혜영 상무님이 적용하기 전에는 계산에 쓰지 않습니다.</p>'
      + (pr ? (pr.rules || []).map(r => '<div class="v2-note info"><b>' + E(r.title) + '</b><br>' + E(r.text) + '<br><small>' + E(r.src || '') + ' · 상태: ' + E(r.status === 'applied' ? '적용됨' : '검토 대기') + '</small></div>').join('') : '<p class="v2-sub">' + E(V.propErr ? '제안 자료가 아직 없습니다' : '불러오는 중…') + '</p>') + '</div>';
  }
  async function propLoad() {
    if (V.prop || V.propBusy) return; V.propBusy = true;
    try { const k = await facKey(); if (!k) throw new Error('로그인한 기기에서만 열 수 있어요');
      const r = await fetch('ec2_std_prop.enc.json?t=' + Date.now(), { cache: 'no-store' }); if (!r.ok) throw new Error('기준 제안 파일 없음 (' + r.status + ')');
      const e = await r.json(); const b = s => Uint8Array.from(atob(s), c => c.charCodeAt(0));
      const base = await crypto.subtle.importKey('raw', new TextEncoder().encode(k), 'PBKDF2', false, ['deriveKey']);
      const key = await crypto.subtle.deriveKey({ name: 'PBKDF2', salt: b(e.salt), iterations: 100000, hash: 'SHA-256' }, base, { name: 'AES-GCM', length: 256 }, false, ['decrypt']);
      V.prop = JSON.parse(new TextDecoder().decode(await crypto.subtle.decrypt({ name: 'AES-GCM', iv: b(e.iv) }, key, b(e.ct)))); V.propErr = '';
    } catch (err) { V.propErr = String((err && err.message) || err); }
    V.propBusy = false; if (V.view === 'mats') paint();
  }
  const mFind = c => { const A = matsAll(); return A ? A.L.find(r => r.c === c) : null; };
  function mSetV(c, v) { ecSet(x => { x.cons[c] = v; }); }
  function matsKey(k) { const c = V.ms; if (!c) return; const r = mFind(c); if (!r) return;
    if (k === 'C') { V.kt = ''; ecSet(x => { delete x.cons[c]; }); return; }
    let s = V.kt; if (k === '⌫') s = s.slice(0, -1); else if (k === '.') { if (r.u === 'g') return; if (!/\./.test(s)) s = (s || '0') + '.'; } else s = (s + k).replace(/^0+(\d)/, '$1');
    if (s.length > 8) s = s.slice(0, 8); V.kt = s;
    if (s === '' || s === '.') ecSet(x => { delete x.cons[c]; }); else mSetV(c, Number(s)); }
  function matsSave() {
    if (V.msaving) return; const d = D();
    if (!wk()) { say('먼저 위의 👤 에서 작업자(서명)를 고르세요'); V.prev = V.view; V.view = 'who'; return paint(); }
    const A = matsAll(); if (!A) { say('원료 목록을 불러오지 못했습니다'); return; }
    if (!A.rd.prod.some(p => p.q > 0)) { say('먼저 ④ 생산량을 보내세요 — 만든 제품이 없습니다'); return; }
    if (A.need.length) { V.ms = A.need[0].c; say('아직 넣지 않은 원료가 ' + A.need.length + '개 있습니다 — ' + short(A.need[0].n)); return paint(); }
    /* 낮음 L5: 평소 · 지난번의 3배가 넘는 값은 한 번 되묻기 */
    const big = A.L.filter(r => { const v = r.mv.v; if (!(v > 0)) return false; const ref = r.usual > 0 ? r.usual : (lastOf(r.c) || {}).v || 0; return ref > 0 && v > ref * 3; });
    const bk = big.map(r => r.c + ':' + r.mv.v).join('|');
    if (big.length && V.mbig !== bk) { V.mbig = bk; say('⚠ 평소보다 3배 넘게 많은 원료가 있습니다 — ' + big.map(r => short(r.n) + ' ' + f1(r.mv.v) + mUnit(r)).join(', ') + '. 맞으면 「그래도 저장」을 누르세요', 8000); return paint(); }
    ecSet(x => { A.L.forEach(r => { x.cons[r.c] = n0(r.mv.v); }); });   /* 이 화면에서 확인한 값을 모두 초안에 → 이전 화면 저장이 같은 값을 씀 */
    const t0 = (ecStore().req[d] || {}).ts || ''; V.msaving = true;
    try { ecHidden(b => { const sv = b.querySelector('[data-e2="save"]'); if (sv) sv.click(); }); } catch (e) { say('저장 오류: ' + e.message); }
    V.msaving = false; V.mbig = '';
    const q = ecStore().req[d];
    if (q && q.ts !== t0) { V.mfix = false; V.kt = ''; V.ec = null; say('저장 · ' + tShort(q.ts) + ' · 원료 ' + (q.cons || []).length + '줄 — 사무실 PC가 이카운트에 넣습니다', 6000); }
    else say('저장하지 않았습니다 — 확인 창에서 「취소」를 눌렀거나 날짜를 다시 골라야 합니다');
    V.ec = null; paint();
  }

  /* ── ⑥ 확인 · 종료 ── */
  const RES2 = { ok: ['ok', '완료'], hold: ['warn', '보류'], fail: ['bad', '확인 필요'], run: ['', '처리 중'], wait: ['', '대기'] };
  function progHtml(S2) {   /* 검수 M10: 이전 화면과 같은 「오늘 작업 종료 진행 상황」 5칸 (__dayEnd.status) */
    if (!S2) return '';
    const li = (cls, t, tm) => '<li class="' + cls + '">' + E(t) + (tm ? '<small>' + E(tm) + '</small>' : '') + '</li>';
    const done = S2.kh && S2.ec && /ok|hold|fail/.test(S2.kh.st) && /ok|hold|fail/.test(S2.ec.st);
    const one = (nm, o) => { if (!o) return li('', nm + ' 대기', ''); const m = RES2[o.st] || RES2.wait; return li(m[0], nm + ' ' + m[1] + (o.msg ? ' · ' + o.msg : ''), o.at ? tShort(o.at) : ''); };
    return '<ol class="v2-prog">' + li('ok', '1. 사무실로 전달됨' + (S2.req.by ? ' (' + S2.req.by + ')' : ''), tShort(S2.req.ts))
      + (S2.recv ? li('ok', '2. 사무실 PC 받음', tShort(S2.recv.ts)) : li('', '2. 사무실 PC 받는 중 (보통 2분 안)', ''))
      + (S2.recv ? (S2.run ? li(done ? 'ok' : '', done ? '3. 처리 끝' : '3. 처리 중 (K-HACCP · 이카운트 입력)', tShort(S2.run.ts)) : li('', '3. 처리 대기', '')) : '')
      + one('4. K-HACCP 일지', S2.kh) + one('5. 이카운트 생산입고Ⅱ', S2.ec) + '</ol>';
  }
  function endHtml() {
    const R = V.R ? curR() : null; const de = dayEndSent();
    if (!R) { pullR(); return '<div class="v2-card"><h2 class="v2-h">⑥ 오늘 기록 확인</h2><p class="v2-sub">오늘 기록을 불러오는 중입니다…</p></div>'; }
    let L = []; try { L = __dayEnd.check(R.rows || [], D()); } catch (e) { }
    const blk0 = L.filter(x => x.k === 'bad' || x.k === 'warn').length;
    { const e2 = ec2State(); if (e2.k === 'again') L = L.map(x => x.go === 'ec' || /ECOUNT/.test(x.t) ? Object.assign({}, x, { k: 'warn', s: '저장한 뒤 새로 보낸 생산 ' + e2.n + '개 — 쓴 원료 다시 저장 필요', go: 'ec' }) : x); }   /* 검수 H6 */
    const LAB = { ok: ['완료', 'ok'], bad: ['입력 필요', 'bad'], warn: ['확인 필요', 'warn'], none: ['오늘 없음', 'mute'] };
    const blk = { length: blk0 };
    const hy = hygInfo();
    const hyLine = hy ? '<div class="v2-li"><span class="tag ' + (hy.cls === 'ok' ? 'ok">완료' : hy.cls === 'bad' ? 'bad">확인 필요' : 'warn">확인 필요') + '</span><div><b>위생 · 공정 점검표</b><small>' + E(hy.s + (hy.bd ? ' · ' + hy.bd : '')) + ' · 작업 종료는 막지 않습니다</small></div>' + (hy.cls === 'ok' ? '<span></span>' : '<button type="button" data-v2="hyg">지금 채우기</button>') + '</div>' : '';
    const list = '<div class="v2-card"><h2 class="v2-h">오늘 일지 <span class="v2-sub" style="margin:0">빠진 칸 검사</span></h2>' + L.map(x => '<div class="v2-li"><span class="tag ' + LAB[x.k][1] + '">' + LAB[x.k][0] + '</span><div><b>' + E(String(x.t).replace(/\s*\([A-Z]\d\)\s*/g, ' ').trim()) + '</b><small>' + E(x.s) + '</small></div>' + ((x.k === 'bad' || x.k === 'warn') && x.go ? '<button type="button" data-v2="fix" data-go="' + E(x.go) + '">지금 채우기</button>' : '<span></span>') + '</div>').join('') + hyLine
      + '<button type="button" class="v2-big" data-v2="rechk">다시 확인</button></div>';
    const right = '<div class="v2-card"><h2 class="v2-h">작성자 확인</h2>'
      + '<button type="button" class="v2-chk' + (V.endOk ? ' on' : '') + '" data-v2="endok"><i>' + (V.endOk ? '✓' : '') + '</i><span>위 기록은 제가 직접 확인하고 입력했습니다 (' + E(wk() || '작업자 미선택') + ')</span></button>'
      + (blk.length ? '<div class="v2-note bad">아직 채울 칸이 ' + blk.length + '곳 있습니다. 왼쪽 「지금 채우기」로 채운 뒤 보낼 수 있습니다.</div>' : '<div class="v2-note ok">빠진 칸이 없습니다.</div>')
      + (de && de.again ? '<div class="v2-note warn">' + E(tShort(de.ts)) + '에 작업 종료를 보낸 뒤 기록이 바뀌었습니다. 다시 보내야 사무실 PC에 들어갑니다.</div>' : '')
      + '<p class="v2-sub">보내기를 누르면 확인 창이 한 번 더 뜹니다. K-HACCP 승인은 결재하는 사람이 합니다(이 기기에는 승인 단추가 없습니다).</p></div>'
      + (de ? '<div class="v2-card"><h2 class="v2-h">오늘 작업 종료 진행 상황</h2>' + progHtml(de.S2) + '</div>' : '');
    return '<div class="v2-cols"><div>' + list + '</div><div>' + right + '</div></div>';
  }
  function pullR() { if (V.pulling || !window.__dayEnd) return; V.pulling = true; V.pullAt = Date.now(); Promise.resolve(__dayEnd.pull(true)).then(r => { V.R = r; }, () => { }).then(() => { V.pulling = false; if (V.view === 'end' || V.view === 'home') paint(); }); }

  /* ── 작업자 · 더 보기 ── */
  function whoHtml() {
    let names = []; try { const P = prodS(); names = [...new Set(prodWorkersDefault(P).concat((P.draft && P.draft.workers) || [], [wk(), S.settings && S.settings.reporter].filter(Boolean)))]; } catch (e) { }
    return '<div class="v2-card"><h2 class="v2-h">누가 기록하나요?</h2><p class="v2-sub">고른 이름이 일지의 서명으로 들어갑니다. 다른 사람 이름으로 기록하지 마세요.</p><div class="v2-pick">' + names.map(n => '<button type="button" class="v2-pk' + (n === wk() ? ' on' : '') + '" data-v2="setwk" data-n="' + E(n) + '" style="grid-template-columns:1fr;min-height:90px"><b style="font-size:24px">' + E(n) + '</b></button>').join('') + '</div></div>';
  }
  function moreHtml() {
    const b = (act, t, s) => '<button type="button" class="v2-dr" data-v2="' + act + '"><span><b>' + E(t) + '</b><small>' + E(s) + '</small></span><span class="tag mute" style="min-height:54px;padding:0 16px">열기 ›</span></button>';
    const q3 = (act, ic, t) => '<button type="button" class="v2-q3b" data-v2="' + act + '"><span>' + ic + '</span>' + E(t) + '</button>';
    return '<div class="v2-cols"><div class="v2-card"><h2 class="v2-h">더 보기</h2><div class="v2-q3">' + q3('ford', '📋', '주문현황') + q3('fprint', '🖨', '일지 출력') + q3('vcall', '📹', '영상통화') + '</div><div class="v2-day">'
      + b('oldhome', '이전 화면 (전체 메뉴)', '주문현황 · 일지 출력 · 수기 일지 · 위생 점검표 · K-HACCP 반영 요청 · 원료 추가 요청 · 영상통화 · 말로 개선 요청')
      + b('freeze', '생지 급냉 · 크림·마늘 배합', '반죽 · 배합한 날만')
      + b('ec2', 'ECOUNT 입력 화면 (이전 화면)', '제품 고치기 · 인쇄 · 굴뚝빵 배합 수')
      + b('reload', '새로고침', '최신 판으로 다시 열기') + '</div></div>'
      + '<div class="v2-card"><h2 class="v2-h">이 화면은 시험 판입니다</h2><p class="v2-sub">저장되는 자료는 이전 화면과 같습니다. 문제가 있으면 「이전 화면 (전체 메뉴)」로 바로 이어서 쓰면 됩니다.</p><p class="v2-sub">판 ' + E(VER) + ' · ' + E(BUILT) + '</p></div></div>';
  }

  /* ── 그리기 ── */
  function place() { try { const f = document.getElementById('fld'); if (!f || !ROOT) return; const t = Math.max(0, Math.round(f.getBoundingClientRect().top)); if (ROOT.__t !== t) { ROOT.__t = t; ROOT.style.top = t + 'px'; } } catch (e) { } }
  function paint() {
    const f = document.getElementById('fld'); if (!f) return;
    if (!ROOT) { ROOT = document.createElement('div'); ROOT.id = 'fv2'; ROOT.className = 'db-app db-kiosk'; ROOT.addEventListener('click', onClick); ROOT.addEventListener('change', onChange); ROOT.addEventListener('input', onInput); ROOT.addEventListener('click', ev => { const di = ev.target.closest && ev.target.closest('input[type=date]'); if (di) { try { di.showPicker && di.showPicker(); } catch (e) { } } }, true); }
    if (ROOT.parentNode !== f) f.appendChild(ROOT);
    if (V.view === 'old') { ROOT.classList.add('off'); showBack(true); return; }
    ROOT.classList.remove('off'); showBack(false);
    if (V.view === 'home' && !V.R && !V.pulling && (!V.pullAt || Date.now() - V.pullAt > 60000)) pullR();   /* 검수 M11: 첫 화면도 작업 종료 상태를 불러옴 */
    const sc = ROOT.querySelector('.v2-main'); const top = sc ? sc.scrollTop : 0, same = ROOT.__v === V.view;
    let nx = { k: '' }; try { nx = nextTask(); } catch (e) { }
    let body = '', main = '';
    try {
      if (V.view === 'home') { body = homeHtml(nx); main = nx.k === 'done' ? goBtn('오늘 기록 완료', 'none', true) : goBtn(nx.btn || '시작하기', 'start'); }
      else if (V.view === 'pick') { body = pickHtml(); const n = Object.keys(V.pk).filter(c => V.pk[c]).length; main = goBtn(n ? '작업 시작 (' + n + '개 품목)' : '품목을 고르세요', 'pkgo', !n); }
      else if (V.view === 'oven') { body = ovenHtml(); const nums = V.F.filter(x => x.k !== 'time'); const ok = V.F.length && nums.every(x => V.v[x.f] !== '' && V.v[x.f] != null);
        main = V.ro ? goBtn('처음 화면으로', 'home') : !V.F.length ? goBtn('품목을 고르세요', 'ovsave', true) : !ok ? goBtn('값을 모두 확인하면 저장', 'ovsave', true) : V.edit && !ovenChanged() ? goBtn('바뀐 값이 없습니다', 'ovsave', true) : goBtn(V.edit ? '고친 값 저장' : '일지에 저장', 'ovsave'); }
      else if (V.view === 'metal') { body = metalHtml(); const fs = V.mk === 'item' ? F_IT : F_TP; const ok = fs.every(z => V.mv[z[0]] === 'O' || V.mv[z[0]] === 'X'); const gate = V.mk === 'post' && !V.medit ? postGate(V.code) : { ok: true };
        main = V.mro ? goBtn('처음 화면으로', 'home') : !gate.ok ? goBtn('제품 확인 뒤에 저장할 수 있습니다', 'mtsave', true) : !ok ? goBtn('결과를 모두 누르면 저장', 'mtsave', true) : V.medit && JSON.stringify([V.tm, V.mv]) === V.morig ? goBtn('바뀐 값이 없습니다', 'mtsave', true) : goBtn(V.medit ? '고친 값 저장' : '일지에 저장', 'mtsave'); }
      else if (V.view === 'qty') { body = qtyHtml(); main = qtySentInfo(V.code) && !V.more ? goBtn('다음 할 일로', 'start') : V.sending ? goBtn('보내는 중…', 'qtsend', true) : goBtn(V.qwarn ? '그래도 보내기' : '확인하고 보내기', 'qtsend'); }
      else if (V.view === 'mats') { body = matsHtml(); main = matsMain(); }
      else if (V.view === 'end') { body = endHtml(); let blk = 1; try { blk = V.R ? __dayEnd.blocking(__dayEnd.check(curR().rows || [], D())).length : 1; } catch (e) { } const de = dayEndSent(); main = goBtn(!V.endOk ? '작성자 확인을 누르세요' : blk ? '빠진 칸을 먼저 채우세요' : de ? '작업 종료 다시 보내기' : '오늘 작업 종료 보내기', 'endgo', !V.endOk || !!blk); }
      else if (V.view === 'who') { body = whoHtml(); }
      else if (V.view === 'more') { body = moreHtml(); }
    } catch (e) { try { console.warn('[field2]', e); } catch (e2) { } body = '<div class="v2-card"><b style="font-size:22px">이 화면을 그리지 못했습니다</b><p class="v2-sub">이전 화면으로 이어서 기록하세요. 사무실에 알려 주세요.</p><button type="button" class="v2-big" data-v2="oldhome">이전 화면으로 계속하기</button></div>'; }
    const ae = document.activeElement, keep = ae && ae.matches && ae.matches('#fv2 input[data-v2s]') ? { s: ae.selectionStart } : null;
    ROOT.innerHTML = topHtml() + railHtml(nx.k) + '<div class="v2-main">' + msgHtml() + body + '</div>' + botHtml(main);
    if (keep) { const si = ROOT.querySelector('input[data-v2s]'); if (si) { si.focus(); try { si.setSelectionRange(keep.s, keep.s); } catch (e) { } } }
    ROOT.__v = V.view; if (same) { const s2 = ROOT.querySelector('.v2-main'); if (s2) s2.scrollTop = top; }
    place();
  }
  function matsMain() { const e2 = ec2State(), q = ecStore().req[D()]; if (ecRealOpen()) return goBtn('ECOUNT 입력 화면을 닫아 주세요', 'none', true);
    const A = matsAll(); if (!A) return goBtn('ECOUNT 입력 화면 열기', 'ec2'); if (A.rd.gtCard) return goBtn('굴뚝빵 배합 수 넣기 (ECOUNT 입력 화면)', 'ec2');
    if (q && q.x !== 0 && e2.k !== 'again' && !V.mfix && !matsChanged(A)) return goBtn('다음 할 일로', 'start');
    if (!A.rd.prod.some(p => p.q > 0)) return goBtn('먼저 ④ 생산량을 보내세요', 'msave', true);
    if (A.need.length) return goBtn('남은 원료 ' + A.need.length + '개를 넣으면 저장', 'msave', true);
    if (q && q.x !== 0 && !matsChanged(A)) return goBtn('바뀐 값이 없습니다', 'msave', true);
    return goBtn(V.msaving ? '저장하는 중…' : V.mbig ? '그래도 저장' : e2.k === 'again' ? '확인하고 다시 저장' : '확인하고 저장', 'msave', !!V.msaving); }
  API.paint = paint; API.split = (p, c) => splitPrev(p, c); API.next = () => nextTask();
  function showBack(on) {
    if (on && !BACK) { BACK = document.createElement('button'); BACK.id = 'fv2back'; BACK.type = 'button'; BACK.textContent = '◀ 새 화면으로'; BACK.onclick = ev => { ev.preventDefault(); ev.stopPropagation(); backNew(); }; document.body.appendChild(BACK); }
    if (BACK) BACK.style.display = on ? '' : 'none';
  }
  function goOld(why, step) { V.prev = V.view === 'old' ? V.prev : V.view; V.view = 'old'; V.oldWhy = why || ''; try { if (step) { FLD.step = step; } fieldRender(); } catch (e) { } paint(); }
  function openCcp(ty) { try { FLD.type = ty; } catch (e) { } return goOld('menu', 'type'); }   /* 배합 · 급냉은 이전 화면 일지 그대로 */
  function backNew() { V.view = V.prev && V.prev !== 'old' ? V.prev : 'home'; V.oldWhy = ''; try { if (FLD.step !== 'act') { FLD.step = 'home'; fieldRender(); } } catch (e) { } if (V.view === 'oven' && V.code) ovenLoad(V.code, V.mode || '종료'); paint(); }
  function go(v, code, extra) {
    if (V.view === 'qty' && v !== 'qty') { try { FLD.step = 'home'; FLD.qxKey = ''; fieldRender(); } catch (e) { } }
    if (v === 'ccp') { const ty = tileSt('mix').cls !== 'mute' && !mixDone() ? 'mix' : tileSt('freeze').cls !== 'mute' ? 'freeze' : 'mix'; return openCcp(ty); }
    V.view = v; V.kt = '';
    if (v === 'oven') { if (code) { const o = ovenSt(code); ovenLoad(code, (extra && extra.mode) || (!o.s ? '시작' : !o.e ? '종료' : '종료')); } else V.code = ''; }
    if (v === 'metal') { if (code) metalLoad(code, (extra && extra.kind) || ''); else { V.code = ''; V.mk = ''; } }
    if (v === 'qty') { V.more = false; V.code = code || ''; if (code) qtyEnter(code); }
    if (v === 'end') { V.R = null; V.endOk = false; }
    if (v === 'mats') { V.ec = null; V.mfix = false; V.kt = ''; V.msq = ''; V.ms = ''; V.mbig = ''; }
    if (v === 'pick') { V.pk = {}; }
    paint(); const m = ROOT && ROOT.querySelector('.v2-main'); if (m) m.scrollTop = 0;
  }
  const dirty = () => (V.view === 'oven' && !V.ro && V.F.some(x => x.k !== 'time' && V.v[x.f] !== '' && V.v[x.f] != null && V.src[x.f] !== 'saved')) || (V.view === 'metal' && !V.mro && Object.keys(V.mv).length > 0) || (V.view === 'qty' && Object.keys(FLD.qx || {}).some(c => n0(FLD.qx[c]) > 0)) || (V.view === 'mats' && V.kt !== '');

  function onChange(ev) { const t = ev.target; if (!t || !t.dataset) return;
    if (t.dataset.v2x) { const c = t.dataset.v2x, v = t.value; if (!/^\d{4}-\d{2}-\d{2}$/.test(v)) return; ecSet(x => { x.cexp = Object.assign({}, x.cexp || {}); x.cexp[c] = v; }); V.ec = null; say('소비기한을 ' + v.replace(/-/g, '.') + '로 바꿨습니다'); paint(); } }
  function onInput(ev) { const t = ev.target; if (!t || !t.dataset || !t.dataset.v2s) return; V.msq = t.value; const A = matsAll(); const box = ROOT.querySelector('.v2-mres'); if (!A || !box) return; const have = new Set(A.L.map(r => r.c)); const q = V.msq.trim();
    box.innerHTML = matsResHtml(q ? A.rd.mats.filter(m => !have.has(m.c) && (m.n.indexOf(q) >= 0 || m.c.toLowerCase().indexOf(q.toLowerCase()) >= 0)).slice(0, 12) : [], q); }
  /* ── 누르기 ── */
  function onClick(ev) {
    if (ev.target.closest && ev.target.closest('input')) return;   /* v003: 날짜 · 검색 입력칸은 기본 동작 그대로 */
    const b = ev.target.closest && ev.target.closest('[data-v2]'); if (!b || b.disabled) return;
    ev.preventDefault(); ev.stopPropagation();
    const a = b.dataset.v2, d = b.dataset;
    try {
      if (a === 'reload') { if (dirty() && !confirm('넣던 값이 사라집니다. 새로고침할까요?')) return; location.reload(); return; }
      if (a === 'day') { if (dirty() && !confirm('넣던 값이 사라집니다. 날짜를 옮길까요?')) return;
        if (d.d === '0') FLD.date = ''; else { const t = new Date(D() + 'T00:00:00'); t.setDate(t.getDate() + Number(d.d)); const k = t.getFullYear() + '-' + String(t.getMonth() + 1).padStart(2, '0') + '-' + String(t.getDate()).padStart(2, '0'); if (k > today()) return; FLD.date = k === today() ? '' : k; }
        V.code = ''; V.mk = ''; V.R = null; V.pullAt = 0; V.sent = null; V.more = false; V.hyg = null; try { FLD.step = 'home'; fieldRender(); } catch (e) { } return go('home'); }
      if (a === 'home') return go('home');
      if (a === 'go') return go(d.to);
      if (a === 'start') { const nx = nextTask(); if (nx.k === 'pick') return go('pick'); if (nx.k === 'ccp') return openCcp(nx.ty); if (nx.k === 'oven') return go('oven', nx.code, { mode: nx.mode }); if (nx.k === 'metal') return go('metal', nx.code, { kind: nx.kind }); if (nx.k === 'qty') return go('qty', nx.code); if (nx.k === 'mats') return go('mats'); if (nx.k === 'end') return go('end'); return go('home'); }
      if (a === 'oven' || a === 'metal' || a === 'qty') return go(a, d.c);
      if (a === 'ccpgo') return openCcp(d.t);
      if (a === 'none') return;
      if (a === 'who') { V.prev = V.view; return go('who'); }
      if (a === 'setwk') { try { fldSetWk(d.n); say('👤 ' + d.n + ' — 서명으로 들어갑니다'); } catch (e) { } return go(V.prev && V.prev !== 'who' ? V.prev : 'home'); }
      if (a === 'more') return go('more');
      if (a === 'oldhome' || a === 'hyg') return goOld('menu', 'home');
      if (a === 'freeze') { const ty = tileSt('mix').cls !== 'mute' && !mixDone() ? 'mix' : 'freeze'; return openCcp(ty); }
      if (a === 'ec2') { V.ec = null; try { __ec2Open(D()); } catch (e) { say('ECOUNT 입력 화면을 열지 못했습니다'); } return; }
      /* 품목 고르기 */
      if (a === 'pk') { V.pk[d.c] = !V.pk[d.c]; return paint(); }
      if (a === 'pkall') { V.pkAll = !V.pkAll; return paint(); }
      if (a === 'pkclr') { V.pk = {}; return paint(); }
      if (a === 'pkyd') { let by = {}; try { by = ccpProdByDate()[D()] || {}; } catch (e) { } const t = new Date(D() + 'T00:00:00'); for (let i = 1; i <= 7; i++) { t.setDate(t.getDate() - 1); const k = t.getFullYear() + '-' + String(t.getMonth() + 1).padStart(2, '0') + '-' + String(t.getDate()).padStart(2, '0'); const bb = (() => { try { return ccpProdByDate()[k]; } catch (e) { return null; } })(); if (bb && Object.keys(bb).length) { const its = pickList().its.map(x => x.code); Object.keys(bb).map(headOf).forEach(c => { if (its.indexOf(c) >= 0 && !by[c]) V.pk[c] = true; }); break; } } return paint(); }
      if (a === 'pkgo') { if (!wk()) { say('먼저 위의 👤 에서 작업자를 고르세요'); V.prev = 'pick'; return go('who'); } const cs = Object.keys(V.pk).filter(c => V.pk[c]); cs.forEach(c => { try { fldWs(c); } catch (e) { say('작업 시작 오류: ' + e.message); } }); V.pk = {}; say('작업 시작 · ' + cs.length + '개 품목 — 오늘 CCP 일지를 만들었습니다', 4000); return go('home'); }
      /* 오븐 */
      if (a === 'ovc') { const o = ovenSt(d.c); ovenLoad(d.c, !o.s ? '시작' : !o.e ? '종료' : '종료'); return paint(); }
      if (a === 'ovm') { if (d.m === '중간' && ovenSt(V.code).e) { say('종료까지 저장됐습니다 — 2시간 측정 사이 추가는 「더 보기 › 이전 화면」의 오븐 「오늘 기록 › 이 사이에 삽입」에서 하세요 (고친 기록이 K-HACCP에 같이 전달됨)', 6000); return paint(); } ovenLoad(V.code, d.m); return paint(); }
      if (a === 'fedit') { V.ro = false; return paint(); }
      if (a === 'medit') { V.mro = false; return paint(); }
      if (a === 'fsel') { V.sel = d.k; V.kt = ''; return paint(); }
      if (a === 'fsame') { if (isCore(d.k)) return; V.v[d.k] = V.sug[d.k]; V.src[d.k] = 'same'; V.kt = ''; const nf = V.F.find(x => x.k !== 'time' && (V.v[x.f] === '' || V.v[x.f] == null)); if (nf) V.sel = nf.f; return paint(); }
      if (a === 'fall') { V.F.forEach(x => { if (x.k !== 'time' && !isCore(x.f) && (V.v[x.f] === '' || V.v[x.f] == null) && V.sug[x.f] !== '') { V.v[x.f] = V.sug[x.f]; V.src[x.f] = 'same'; } }); V.kt = ''; const nf = V.F.find(x => x.k !== 'time' && (V.v[x.f] === '' || V.v[x.f] == null)); if (nf) V.sel = nf.f; return paint(); }
      if (a === 'fup' || a === 'fdn') { const k = d.k; const base = V.v[k] !== '' && V.v[k] != null ? V.v[k] : V.sug[k]; const n = Number(base); if (base === '' || base == null || isNaN(n)) { V.sel = k; return paint(); } V.v[k] = String(Math.round((n + (a === 'fup' ? 1 : -1)) * 10) / 10); V.src[k] = 'typed'; V.sel = k; V.kt = ''; return paint(); }
      if (a === 'tadj') { const n = mm(V.tm); if (n != null) { const t = hm(n + Number(d.d)); if (futureT(t)) { say('지금(' + fldHM() + ')보다 뒤로는 못 넣습니다'); return paint(); } V.tm = t; } V.kt = ''; return paint(); }
      if (a === 'tnow') { V.tm = fldHM(); V.kt = ''; return paint(); }
      if (a === 'key') { if (V.view === 'oven') ovenKey(d.k); else if (V.view === 'metal') metalKey(d.k); else if (V.view === 'qty') { V.qwarn = ''; qtyKey(d.k); } else if (V.view === 'mats') { V.mbig = ''; const r0 = mFind(V.ms); matsKey(d.k); if (r0 && !r0.x) V.ec = null; } return paint(); }
      /* ⑤ 쓴 원료 (v003) */
      if (a === 'msel') { if (V.ms !== d.c) { V.ms = d.c; V.kt = ''; } return paint(); }
      if (a === 'msug') { V.ms = d.c; V.kt = ''; V.mbig = ''; const r0 = mFind(d.c); mSetV(d.c, Number(d.v)); if (r0 && !r0.x) V.ec = null; return paint(); }
      if (a === 'mup' || a === 'mdn') { const r0 = mFind(d.c); if (!r0) return; V.ms = d.c; V.kt = ''; V.mbig = ''; const mv = mVal(r0); const sg = mSugs(r0, mv)[0]; const base = mv.st === 'ok' ? mv.v : (sg ? sg.v : 0); const stp = r0.u === 'g' ? 10 : 1; mSetV(d.c, Math.max(0, Math.round((base + (mv.st === 'ok' ? (a === 'mup' ? stp : -stp) : 0)) * 10) / 10)); if (!r0.x) V.ec = null; return paint(); }
      if (a === 'mno') { V.ms = d.c; V.kt = ''; V.mbig = ''; mSetV(d.c, 0); return paint(); }
      if (a === 'mdel') { ecSet(x => { x.addM = (x.addM || []).filter(z => z !== d.c); if (x.cons) delete x.cons[d.c]; if (x.cexp) { x.cexp = Object.assign({}, x.cexp); delete x.cexp[d.c]; } }); V.ec = null; V.ms = ''; V.kt = ''; return paint(); }
      if (a === 'madd') { ecSet(x => { x.addM = (x.addM || []).filter(z => z !== d.c).concat(d.c); x.cons[d.c] = 0; }); V.ec = null; V.ms = d.c; V.kt = ''; V.msq = ''; say('＋ 원료를 넣었습니다 — 쓴 양을 숫자판으로 넣어 주세요'); return paint(); }
      if (a === 'mxdef') { ecSet(x => { x.cexp = Object.assign({}, x.cexp || {}); delete x.cexp[d.c]; }); V.ec = null; return paint(); }
      if (a === 'mfix') { V.mfix = true; V.ec = null; return paint(); }
      if (a === 'msave') return matsSave();
      if (a === 'ford' || a === 'fprint' || a === 'vcall') { goOld('menu', 'home'); setTimeout(() => { const el = document.querySelector(a === 'ford' ? '#fld [data-ford-open]' : a === 'fprint' ? '#fld [data-fp-open]' : '#fld .dbc-ic') || document.querySelector(a === 'vcall' ? '.dbc-ic' : '[data-' + (a === 'ford' ? 'ford' : 'fp') + '-open]'); if (el) el.click(); else say('이전 화면에서 단추를 찾지 못했습니다'); }, 120); return; }
      if (a === 'ovsave') return ovenSave();
      /* 금속 */
      if (a === 'mtc') { metalLoad(d.c, ''); return paint(); }
      if (a === 'mtk') { metalLoad(V.code, d.k); return paint(); }
      if (a === 'mox') { V.mv[d.k] = d.v; return paint(); }
      if (a === 'mall') { (V.mk === 'item' ? F_IT : F_TP).forEach(z => { V.mv[z[0]] = z[2]; }); return paint(); }
      if (a === 'mtsave') return metalSave();
      /* 생산량 */
      if (a === 'qtc') { if (d.c !== V.code) V.more = false; V.code = d.c; qtyEnter(d.c); return paint(); }
      if (a === 'qsel' || a === 'qup' || a === 'qdn' || a === 'qv' || a === 'qtc') V.qwarn = '';
      if (a === 'qsel') { FLD.qa = d.c; FLD.qt = FLD.qt || {}; FLD.qt[d.c] = 0; return paint(); }
      if (a === 'qup' || a === 'qdn') { FLD.qx = FLD.qx || {}; const v = Math.max(0, n0(FLD.qx[d.c]) + (a === 'qup' ? 1 : -1)); FLD.qx[d.c] = v ? String(v) : ''; FLD.qa = d.c; FLD.qt = FLD.qt || {}; FLD.qt[d.c] = 0; return paint(); }
      if (a === 'qv') { const c = FLD.qa; if (!c) return; FLD.qx = FLD.qx || {}; FLD.qx[c] = String(d.v); FLD.qt = FLD.qt || {}; FLD.qt[c] = 0; return paint(); }
      if (a === 'qmore') { V.more = true; qtyEnter(V.code); return paint(); }
      if (a === 'xe') { const h = document.querySelector('#fld .fld-body [data-fxe="' + d.x + '"]'); if (h) { h.click(); setTimeout(paint, 60); } else say('소비기한 칸을 찾지 못했습니다 — 「날짜 고르기 (이전 화면)」을 쓰세요'); return; }
      if (a === 'qold') return goOld('qty', 'qtyin');
      if (a === 'qtsend') return qtySend();
      /* 종료 */
      if (a === 'rechk') { V.R = null; pullR(); return paint(); }
      if (a === 'endok') { V.endOk = !V.endOk; return paint(); }
      if (a === 'fix') { const g = d.go; if (g === 'oven' || g === 'metal' || g === 'qty') return go(g); if (g === 'ec') return go('mats'); if (g === 'mix' || g === 'freeze') return openCcp(g); try { V.prev = 'end'; V.view = 'old'; showBack(true); paint(); __dayEnd.go(g); } catch (e) { } return; }
      if (a === 'endgo') { if (!V.endOk) return; try { __dayEnd.open(); } catch (e) { say('오늘 작업 종료 화면을 열지 못했습니다'); } setTimeout(() => { V.R = null; pullR(); }, 4000); return; }
    } catch (e) { try { console.warn('[field2]', e); } catch (e2) { } say('⚠ 처리하지 못했습니다 — 다시 눌러 주세요', 4000); }
  }

  /* ── 이전 화면과 연결: 그릴 때마다 덮개를 다시 붙임 · 개선조치 화면은 이전 화면 그대로 ── */
  const _r = fieldRender;
  fieldRender = function () {
    const r = _r.apply(this, arguments);
    try {
      if (FLD.step === 'act' && V.view !== 'old') { V.prev = V.view; V.view = 'old'; V.oldWhy = 'act'; }
      else if (V.view === 'old' && V.oldWhy === 'act' && FLD.step !== 'act' && FLD.step !== 'form') { V.view = V.prev && V.prev !== 'old' ? V.prev : 'home'; V.oldWhy = ''; if (V.view === 'oven') V.code = ''; }
      const f = document.getElementById('fld'); if (f && ROOT && ROOT.parentNode !== f) f.appendChild(ROOT);
      paint();
    } catch (e) { }
    return r;
  };
  setInterval(() => { try { place(); const f = document.getElementById('fld'); if (f && (!ROOT || ROOT.parentNode !== f)) paint(); } catch (e) { } }, 500);
  setInterval(() => { try { if (V.view === 'home' && !document.querySelector('.fwarn-bg,.fm3-bg,#modal.on')) paint(); } catch (e) { } }, 20000);
  /* 2시간 측정 알림 소리 (이전 화면 소리 그대로, 같은 시각은 한 번) */
  let beeped = '';
  setInterval(() => { try { if (V.view === 'old') return; const nx = nextTask(); if (nx.k === 'oven' && nx.mode === '중간' && nx.due && beeped !== nx.code + nx.due) { beeped = nx.code + nx.due; try { window.__fldBeepPlay && __fldBeepPlay(); } catch (e) { } if (V.view === 'home') paint(); } } catch (e) { } }, 60000);
  setTimeout(() => { try { if (document.getElementById('fld')) paint(); } catch (e) { } }, 300);
  try { document.title = '빵을그리다 생산실 (새 화면 시험)'; } catch (e) { }
})();
