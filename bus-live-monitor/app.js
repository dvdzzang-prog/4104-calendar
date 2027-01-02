/* 노선 실시간 관제 — 화면 로직 (외부 라이브러리 없음) */
(function () {
  'use strict';

  var DATA = window.BUS_ROUTES || { order: [], routes: {} };
  var PREVIEW = window.BUS_PREVIEW || { capturedAt: '', routes: {} };
  var LS = 'busmon:';
  /* 기본 Worker 주소 — 설정에 저장한 값이 없으면 첫 방문부터 이 주소로 자동 연결한다(공개 중계 주소라 비밀값 아님). */
  var DEFAULT_WORKER = 'https://bus-live-monitor.dvdzzang.workers.dev';
  var ORDER = DATA.order.slice();
  var ICONS = {
    bus: '<svg class="ic" xmlns="http://www.w3.org/2000/svg" viewBox="0 0 256 256" fill="currentColor" aria-hidden="true" focusable="false"><path d="M184,32H72A32,32,0,0,0,40,64V208a16,16,0,0,0,16,16H80a16,16,0,0,0,16-16V192h64v16a16,16,0,0,0,16,16h24a16,16,0,0,0,16-16V64A32,32,0,0,0,184,32ZM56,176V120H200v56Zm0-96H200v24H56ZM72,48H184a16,16,0,0,1,16,16H56A16,16,0,0,1,72,48Zm8,160H56V192H80Zm96,0V192h24v16Zm-72-60a12,12,0,1,1-12-12A12,12,0,0,1,104,148Zm72,0a12,12,0,1,1-12-12A12,12,0,0,1,176,148Zm72-68v24a8,8,0,0,1-16,0V80a8,8,0,0,1,16,0ZM24,80v24a8,8,0,0,1-16,0V80a8,8,0,0,1,16,0Z"/></svg>',
    map: '<svg class="ic" xmlns="http://www.w3.org/2000/svg" viewBox="0 0 256 256" fill="currentColor" aria-hidden="true" focusable="false"><path d="M228.92,49.69a8,8,0,0,0-6.86-1.45L160.93,63.52,99.58,32.84a8,8,0,0,0-5.52-.6l-64,16A8,8,0,0,0,24,56V200a8,8,0,0,0,9.94,7.76l61.13-15.28,61.35,30.68A8.15,8.15,0,0,0,160,224a8,8,0,0,0,1.94-.24l64-16A8,8,0,0,0,232,200V56A8,8,0,0,0,228.92,49.69ZM104,52.94l48,24V203.06l-48-24ZM40,62.25l48-12v127.5l-48,12Zm176,131.5-48,12V78.25l48-12Z"/></svg>',
    warning: '<svg class="ic" xmlns="http://www.w3.org/2000/svg" viewBox="0 0 256 256" fill="currentColor" aria-hidden="true" focusable="false"><path d="M128,24A104,104,0,1,0,232,128,104.11,104.11,0,0,0,128,24Zm0,192a88,88,0,1,1,88-88A88.1,88.1,0,0,1,128,216Zm-8-80V80a8,8,0,0,1,16,0v56a8,8,0,0,1-16,0Zm20,36a12,12,0,1,1-12-12A12,12,0,0,1,140,172Z"/></svg>',
    check: '<svg class="ic" xmlns="http://www.w3.org/2000/svg" viewBox="0 0 256 256" fill="currentColor" aria-hidden="true" focusable="false"><path d="M173.66,98.34a8,8,0,0,1,0,11.32l-56,56a8,8,0,0,1-11.32,0l-24-24a8,8,0,0,1,11.32-11.32L112,148.69l50.34-50.35A8,8,0,0,1,173.66,98.34ZM232,128A104,104,0,1,1,128,24,104.11,104.11,0,0,1,232,128Zm-16,0a88,88,0,1,0-88,88A88.1,88.1,0,0,0,216,128Z"/></svg>',
    info: '<svg class="ic" xmlns="http://www.w3.org/2000/svg" viewBox="0 0 256 256" fill="currentColor" aria-hidden="true" focusable="false"><path d="M128,24A104,104,0,1,0,232,128,104.11,104.11,0,0,0,128,24Zm0,192a88,88,0,1,1,88-88A88.1,88.1,0,0,1,128,216Zm16-40a8,8,0,0,1-8,8,16,16,0,0,1-16-16V128a8,8,0,0,1,0-16,16,16,0,0,1,16,16v40A8,8,0,0,1,144,176ZM112,84a12,12,0,1,1,12,12A12,12,0,0,1,112,84Z"/></svg>',
    plug: '<svg class="ic" xmlns="http://www.w3.org/2000/svg" viewBox="0 0 256 256" fill="currentColor" aria-hidden="true" focusable="false"><path d="M237.66,66.34a8,8,0,0,0-11.32,0L192,100.69,155.31,64l34.35-34.34a8,8,0,1,0-11.32-11.32L144,52.69,117.66,26.34a8,8,0,0,0-11.32,11.32L112.69,44l-53,53a40,40,0,0,0,0,56.57l15.71,15.71L26.34,218.34a8,8,0,0,0,11.32,11.32l49.09-49.09,15.71,15.71a40,40,0,0,0,56.57,0l53-53,6.34,6.35a8,8,0,0,0,11.32-11.32L203.31,112l34.35-34.34A8,8,0,0,0,237.66,66.34ZM147.72,185a24,24,0,0,1-33.95,0L71,142.23a24,24,0,0,1,0-33.95l53-53L200.69,132Z"/></svg>',
    clock: '<svg class="ic" xmlns="http://www.w3.org/2000/svg" viewBox="0 0 256 256" fill="currentColor" aria-hidden="true" focusable="false"><path d="M128,24A104,104,0,1,0,232,128,104.11,104.11,0,0,0,128,24Zm0,192a88,88,0,1,1,88-88A88.1,88.1,0,0,1,128,216Zm64-88a8,8,0,0,1-8,8H128a8,8,0,0,1-8-8V72a8,8,0,0,1,16,0v48h48A8,8,0,0,1,192,128Z"/></svg>',
    arrows: '<svg class="ic" xmlns="http://www.w3.org/2000/svg" viewBox="0 0 256 256" fill="currentColor" aria-hidden="true" focusable="false"><path d="M224,48V96a8,8,0,0,1-8,8H168a8,8,0,0,1,0-16h28.69L182.06,73.37a79.56,79.56,0,0,0-56.13-23.43h-.45A79.52,79.52,0,0,0,69.59,72.71,8,8,0,0,1,58.41,61.27a96,96,0,0,1,135,.79L208,76.69V48a8,8,0,0,1,16,0ZM186.41,183.29a80,80,0,0,1-112.47-.66L59.31,168H88a8,8,0,0,0,0-16H40a8,8,0,0,0-8,8v48a8,8,0,0,0,16,0V179.31l14.63,14.63A95.43,95.43,0,0,0,130,222.06h.53a95.36,95.36,0,0,0,67.07-27.33,8,8,0,0,0-11.18-11.44Z"/></svg>'
  };

  /* ---------------- 유틸 ---------------- */
  function $(sel, root) { return (root || document).querySelector(sel); }
  function pad2(n) { return (n < 10 ? '0' : '') + n; }
  function esc(s) {
    return String(s == null ? '' : s).replace(/[&<>"']/g, function (c) {
      return { '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;', "'": '&#39;' }[c];
    });
  }
  function hhmm(ts) { var d = new Date(ts); return pad2(d.getHours()) + ':' + pad2(d.getMinutes()); }
  function todayStr() { var d = new Date(); return d.getFullYear() + '-' + pad2(d.getMonth() + 1) + '-' + pad2(d.getDate()); }
  function storageGet(k) { try { return localStorage.getItem(k); } catch (e) { return null; } }
  function storageSet(k, v) { try { localStorage.setItem(k, v); } catch (e) {} }

  function normalizeWorker(raw) {
    var s = String(raw || '').trim().replace(/\/+$/, '');
    if (!s) return '';
    if (/^https:\/\/[^\s"'<>]+$/i.test(s)) return s;
    if (/^http:\/\/(localhost|127\.0\.0\.1)(:\d+)?(\/[^\s"'<>]*)?$/i.test(s)) return s;
    return '';
  }
  /* 저장값이 없으면(null) → 기본 Worker 주소로 자동 연결
     저장값이 빈 문자열('') → 사용자가 비워 저장한 ‘미리보기’ 모드 → 그대로 존중
     저장값이 있으면 → 그 주소(형식이 맞을 때) */
  function loadWorker() {
    var saved = storageGet(LS + 'worker');
    if (saved === null) return DEFAULT_WORKER;
    if (saved === '') return '';
    return normalizeWorker(saved) || DEFAULT_WORKER;
  }
  function parseInterval(v) {
    if (v === null || v === undefined || v === '') return 60;
    var n = Number(v);
    return (n === 0 || n === 60 || n === 120) ? n : 60;
  }
  function loadCalls() {
    try {
      var o = JSON.parse(storageGet(LS + 'calls') || 'null');
      if (o && o.d === todayStr() && typeof o.n === 'number' && isFinite(o.n)) return { d: o.d, n: o.n };
    } catch (e) {}
    return { d: todayStr(), n: 0 };
  }
  function loadDynamic() {
    try {
      var o = JSON.parse(storageGet(LS + 'dyn') || '{}');
      var m = o && o.M4166;
      if (m && Array.isArray(m.stations) && m.stations.length && (Date.now() - (m.savedAt || 0)) < 24 * 3600 * 1000) {
        return { M4166: m };
      }
    } catch (e) {}
    return {};
  }

  /* ---------------- 상태 ---------------- */
  var state = {
    theme: 'light',
    route: ORDER[0] || 'R4104',
    view: 'buses',
    mycar: (storageGet(LS + 'mycar') || '').replace(/\D/g, '').slice(0, 4),
    worker: loadWorker(),
    interval: parseInterval(storageGet(LS + 'interval')),
    prevInterval: Number(storageGet(LS + 'intervalPrev')) || 60,
    calls: loadCalls(),
    live: {},
    dynamic: loadDynamic(),
    loading: false,
    nextAt: 0,
    retry: {},
    sheetInt: 60
  };
  if (state.prevInterval !== 60 && state.prevInterval !== 120) state.prevInterval = 60;

  /* ---------------- 테마 ---------------- */
  function applyTheme(t) {
    state.theme = t;
    document.documentElement.setAttribute('data-theme', t);
    var meta = document.querySelector('meta[name="theme-color"]');
    if (meta) meta.setAttribute('content', t === 'dark' ? '#0B1214' : '#1B4332');
  }
  function initTheme() {
    var t = storageGet(LS + 'theme');
    if (t !== 'light' && t !== 'dark') {
      t = (window.matchMedia && window.matchMedia('(prefers-color-scheme: dark)').matches) ? 'dark' : 'light';
    }
    applyTheme(t);
  }

  /* ---------------- 데이터 해석 ---------------- */
  function getMeta(route) {
    var base = DATA.routes[route];
    if (!base) return null;
    var dyn = state.dynamic[route];
    if (dyn && dyn.stations && dyn.stations.length) {
      return {
        label: base.label, routeName: base.routeName, status: 'active', dynamic: true,
        start: base.start || '', end: base.end || '', startShort: base.startShort || base.label, endShort: base.endShort || '',
        type: base.type || '', upFirst: base.upFirst || '', upLast: base.upLast || '', downFirst: base.downFirst || '', downLast: base.downLast || '',
        turnSeq: dyn.turnSeq, stationCount: stopInfo({ stations: dyn.stations, turnSeq: dyn.turnSeq }).real, stations: dyn.stations
      };
    }
    return base;
  }

  function resolveData(route, meta) {
    var lv = state.live[route];
    if (state.worker) {
      if (lv) {
        if (lv.status === 'live') {
          if (lv.stale) return { kind: 'stale', buses: lv.buses || [], at: lv.fetchedAt, error: lv.error };
          return { kind: 'live', buses: lv.buses || [], at: lv.fetchedAt, queryTime: lv.queryTime || null };
        }
        if (lv.status === 'pending_launch') return { kind: 'pending', launchDate: lv.launchDate };
        if (lv.status === 'error') return { kind: 'error', error: lv.error };
      }
      if (meta.status === 'pending_launch') return { kind: 'pending', launchDate: meta.launchDate };
      return { kind: 'preview', buses: PREVIEW.routes[route] || [], capturedAt: PREVIEW.capturedAt };
    }
    if (meta.status === 'pending_launch') return { kind: 'pending', launchDate: meta.launchDate };
    return { kind: 'preview', buses: PREVIEW.routes[route] || [], capturedAt: PREVIEW.capturedAt };
  }

  function previewHM() {
    var s = String(PREVIEW.capturedAt || '');
    var p = s.split(' ');
    return p.length > 1 ? p[1] : s;
  }
  function statusInfo(src) {
    if (src.kind === 'live') return { cls: 'live', text: '실시간' };
    if (src.kind === 'stale') return { cls: 'stale', text: '연결 지연 · ' + hhmm(src.at) + ' 기준' };
    if (src.kind === 'error') return { cls: 'error', text: '연결 실패' };
    if (src.kind === 'pending') return { cls: 'pending', text: '개통 대기' };
    return { cls: 'preview', text: '미리보기 · ' + previewHM() + ' 실측' };
  }
  function autoPillInfo() {
    if (state.interval <= 0) return { off: true, text: '자동갱신 꺼짐' };
    if (!state.worker) return { off: false, text: state.interval + '초 자동갱신' };
    var left = state.nextAt ? Math.max(0, Math.ceil((state.nextAt - Date.now()) / 1000)) : state.interval;
    var lv = state.live[state.route];
    if (lv && lv.status === 'error' && state.nextAt) return { off: false, text: '자동 재시도 · ' + left + '초 후' };
    return { off: false, text: state.interval + '초 자동갱신 · ' + left + '초 후' };
  }

  /* ---------------- 표시 규칙 ---------------- */
  function stateInfo(cd) {
    if (cd === 1) return { cls: 'st-arrive', text: '도착' };
    if (cd === 2) return { cls: 'st-depart', text: '출발' };
    return { cls: 'st-run', text: '주행' };
  }
  function seatInfo(cnt) {
    if (cnt == null || cnt < 0) return { cls: 'none', text: '빈자리 미제공' };
    if (cnt <= 10) return { cls: 'hot', text: '혼잡 · ' + cnt + '석' };
    if (cnt <= 20) return { cls: 'warn', text: '보통 · ' + cnt + '석' };
    return { cls: 'ok', text: '여유 · ' + cnt + '석' };
  }
  function vehicleTag(lowPlate, routeLabel) {
    if (lowPlate === 2) return '2층';
    if (lowPlate === 1) return routeLabel === 'R4108' ? '2층' : '저상';
    if (lowPlate === 5) return '전세';
    return '';
  }
  function stationName(meta, seq) {
    var st = (meta && meta.stations) || [];
    for (var i = 0; i < st.length; i++) { if (st[i][0] === seq) return st[i][1]; }
    return '';
  }
  function fmtName(name) {
    return esc(name).replace(/\((경유|미정차)\)/g, '<span class="sfx">($1)</span>');
  }
  /* 노선도 전용: '.' 뒤에 <wbr>를 넣어 '서천마을센트럴파크원.' / '힐스테이트'처럼 의미 단위로 끊고,
     괄호 없는 9자 이상 긴 이름은 끝 3자가 홀로 떨어지는 고아 줄을 막게 그 앞에 <wbr>를 하나 더 둔다.
     (경유)·(미정차)는 .sfx(nowrap)로 통째로 둔다. */
  function fmtMapName(name) {
    var parts = esc(name).split('.');
    for (var i = 0; i < parts.length; i++) {
      var p = parts[i];
      if (p.indexOf('(') < 0 && p.indexOf('&') < 0 && p.length >= 9) {
        parts[i] = p.slice(0, p.length - 3) + '<wbr>' + p.slice(p.length - 3);
      }
    }
    return parts.join('.<wbr>').replace(/\((경유|미정차)\)/g, '<span class="sfx">($1)</span>');
  }

  /* 통과 지점((경유)·(미정차))은 실제 정차 정류장이 아니다.
     → 정류장 수·번호·앞차 간격에서 모두 빼고, 카드에는 '경유 통과 중'처럼 표시한다. */
  var PASS_RE = /\((경유|미정차)\)/;
  function passKind(name) { var m = PASS_RE.exec(String(name == null ? '' : name)); return m ? m[1] : ''; }
  function stopInfo(meta) {
    var src = (meta && meta.stations) || [];
    var st = src.slice().sort(function (a, b) { return a[0] - b[0]; });
    var hasTurn = typeof meta.turnSeq === 'number';
    var turn = hasTurn ? meta.turnSeq : 0;
    var numOf = {}, passOf = {}, real = 0, pass = 0, up = 0, dn = 0;
    for (var i = 0; i < st.length; i++) {
      var seq = st[i][0], nm = st[i][1];
      var pk = passKind(nm);
      if (pk) { pass++; passOf[seq] = pk; }
      else {
        real++; numOf[seq] = real;
        if (hasTurn && seq > turn) dn++; else up++;
      }
    }
    return { list: st, hasTurn: hasTurn, turn: turn, numOf: numOf, passOf: passOf, real: real, pass: pass, up: up, dn: dn };
  }
  function realBetween(info, a, b) {
    var n = 0;
    for (var i = 0; i < info.list.length; i++) {
      var s = info.list[i];
      if (s[0] > a && s[0] <= b && !passKind(s[1])) n++;
    }
    return n;
  }
  function errText(code) {
    var c = String(code || '');
    if (c === 'timeout') return '응답이 제때 오지 않았어요. 잠시 뒤 다시 시도해 주세요.';
    if (c === 'network') return '인터넷에 연결하지 못했어요. 연결을 확인한 뒤 다시 시도해 주세요.';
    if (c === 'server_key_missing') return 'Worker에 인증키(Secret)가 아직 설정되지 않았어요.';
    if (c === 'origin_not_allowed') return 'Worker가 이 주소를 허용하지 않아요. ALLOWED_ORIGIN 설정을 확인해 주세요.';
    if (c === 'bad_response') return 'Worker 응답을 해석하지 못했어요. 주소를 확인해 주세요.';
    if (c.indexOf('upstream_') === 0) return '공공 API가 잠시 응답하지 않아요. 조금 뒤 다시 시도해 주세요.';
    if (c.indexOf('http_') === 0) return 'Worker가 오류(' + c.slice(5) + ')를 보냈어요. 주소가 맞는지 확인해 주세요.';
    return 'Worker 주소와 인터넷 연결을 확인해 주세요. (' + c + ')';
  }

  /* ---------------- 렌더 ---------------- */
  function renderTabs() {
    var html = '';
    for (var i = 0; i < ORDER.length; i++) {
      var r = ORDER[i];
      var on = r === state.route;
      html += '<button type="button" class="tab' + (on ? ' on' : '') + '" role="tab" aria-selected="' + (on ? 'true' : 'false') + '" data-route="' + esc(r) + '">' + esc(r) + '</button>';
    }
    $('#tabs').innerHTML = html;
  }

  function renderHero(meta, src) {
    var st = statusInfo(src);
    var buses = src.buses || [];
    var n = buses.length;
    var hasTurn = typeof meta.turnSeq === 'number';
    var up = 0, dn = 0;
    if (hasTurn) for (var i = 0; i < buses.length; i++) { if (buses[i].stationSeq <= meta.turnSeq) up++; else dn++; }
    var showNum = (src.kind === 'live' || src.kind === 'preview' || src.kind === 'stale');
    var html = '';
    html += '<section class="hero" aria-label="' + esc(meta.label) + ' 요약">';
    html += '<div class="hero-top"><h2>' + esc(meta.label) + '</h2><span class="status ' + st.cls + '"><i></i>' + esc(st.text) + '</span></div>';
    if (meta.startShort || meta.endShort) {
      html += '<p class="hero-ends">' + esc(meta.startShort) + ' <span class="arrow">↔</span> ' + esc(meta.endShort) + '</p>';
    }
    if (meta.upFirst) {
      html += '<p class="hero-times">' + ICONS.clock + '<span>상행 ' + esc(meta.upFirst) + '–' + esc(meta.upLast) + '</span><span class="dotsep">·</span><span>하행 ' + esc(meta.downFirst) + '–' + esc(meta.downLast) + '</span></p>';
    }
    html += '<div class="hero-main"><div class="hero-total"><span class="ht-lbl">지금 운행</span><span class="ht-val num">' + (showNum ? n : '–') + '</span><span class="ht-unit">대</span></div>';
    if (hasTurn && showNum) {
      html += '<div class="hero-dirs"><div class="hdir up"><i></i><span>상행(서울행)</span><b class="num">' + up + '대</b></div><div class="hdir dn"><i></i><span>하행(기점행)</span><b class="num">' + dn + '대</b></div></div>';
    }
    html += '</div>';
    var pill = autoPillInfo();
    html += '<div class="hero-meta">';
    if (src.kind === 'live' || src.kind === 'stale') html += '<span class="h-time">' + hhmm(src.at) + ' 갱신</span>';
    html += '<span class="auto-wrap"><button type="button" class="auto-btn" id="autoBtn" aria-pressed="' + (state.interval > 0 ? 'true' : 'false') + '" aria-label="자동 갱신 켜기·끄기">';
    html += '<span class="auto-pill' + (pill.off ? ' off' : '') + '">' + ICONS.arrows + '<span id="autoText">' + esc(pill.text) + '</span></span></button></span>';
    html += '<span class="h-calls">오늘 호출 <b class="num">' + state.calls.n + '</b>/1,000</span>';
    html += '</div></section>';
    return html;
  }

  function renderSeg() {
    var v = state.view;
    return '<div class="seg" role="tablist" aria-label="보기 방식">' +
      '<button type="button" role="tab" data-view="buses" aria-selected="' + (v === 'buses' ? 'true' : 'false') + '" class="' + (v === 'buses' ? 'on' : '') + '">' + ICONS.bus + '운행 버스만</button>' +
      '<button type="button" role="tab" data-view="map" aria-selected="' + (v === 'map' ? 'true' : 'false') + '" class="' + (v === 'map' ? 'on' : '') + '">' + ICONS.map + '전체 노선도</button>' +
      '</div>';
  }

  function busCard(b, idx, buses, meta, info) {
    var seq = b.stationSeq;
    var hasTurn = info.hasTurn;
    var up = hasTurn ? seq <= meta.turnSeq : null;
    var name = stationName(meta, seq);
    var realNum = info.numOf[seq];
    var pass = info.passOf[seq] || passKind(name);
    var st = stateInfo(b.stateCd);
    var seat = seatInfo(b.remainSeatCnt);
    var tag = vehicleTag(b.lowPlate, meta.label);
    var mine = !!state.mycar && String(b.plateShort) === String(state.mycar);
    /* 위치 문구: 실제 정차 정류장은 실제 순번(N번 정류장), 통과 지점은 '경유/미정차 통과 중' */
    var atText = pass ? (pass + ' 통과 중') : (typeof realNum === 'number' ? (realNum + '번 정류장') : '정류장 확인 중');
    /* 앞차 간격: 같은 방향(상행 seq<=turnSeq · 하행 seq>turnSeq)끼리만 비교한다.
       정렬은 stationSeq 오름차순이라, 같은 방향의 다음 차량이 곧 앞차이고 없으면 그 방향의 선두다.
       간격은 두 차량 사이(뒤 차량 초과 ~ 앞 차량 이하)의 '실제 정차 정류장' 수만 센다(경유·미정차 0개). */
    var gap;
    if (hasTurn) {
      var nextBus = null;
      for (var k = idx + 1; k < buses.length; k++) {
        if ((buses[k].stationSeq <= meta.turnSeq) === up) { nextBus = buses[k]; break; }
      }
      var dcls = up ? 'up' : 'dn';
      if (!nextBus) gap = '<span class="chip gap lead ' + dcls + '">' + (up ? '상행 선두' : '하행 선두') + '</span>';
      else gap = '<span class="chip gap">앞차 +' + realBetween(info, seq, nextBus.stationSeq) + '정거장</span>';
    } else if (idx >= buses.length - 1) gap = '<span class="chip gap lead">선두</span>';
    else gap = '<span class="chip gap">앞차 +' + realBetween(info, seq, buses[idx + 1].stationSeq) + '정거장</span>';

    var html = '';
    html += '<article class="bus' + (mine ? ' mine' : '') + '" data-plate="' + esc(b.plateShort) + '">';
    html += '<div class="bus-top">';
    html += '<div class="bus-id"><span class="plate num">' + esc(b.plateShort) + '</span><span class="plate-full">' + esc(b.plateNo) + '</span></div>';
    html += '<div class="bus-badges">' + (mine ? '<span class="badge mine">내 차량</span>' : '') + '<span class="badge state ' + st.cls + '"><i></i>' + st.text + '</span></div>';
    html += '</div>';
    if (up === null) html += '<p class="bus-dir"><span class="dir-seq num' + (pass ? ' pass' : '') + '">' + esc(atText) + '</span></p>';
    else html += '<p class="bus-dir"><i class="ddot ' + (up ? 'up' : 'dn') + '"></i><span class="dir-txt ' + (up ? 'up' : 'dn') + '">' + (up ? '상행 · 서울행' : '하행 · 기점행') + '</span><span class="dir-seq num' + (pass ? ' pass' : '') + '">' + esc(atText) + '</span></p>';
    html += '<p class="stop-name">' + (name ? fmtName(name) : '정류장 이름 확인 중') + '</p>';
    html += '<div class="bus-foot"><span class="chip seat ' + seat.cls + '"><i></i>' + esc(seat.text) + '</span>';
    if (tag) html += '<span class="chip tag">' + tag + '</span>';
    html += gap + '</div>';
    html += '</article>';
    return html;
  }

  function renderBuses(meta, src) {
    var buses = (src.buses || []).slice().sort(function (a, b) { return a.stationSeq - b.stationSeq; });
    if (!buses.length) {
      var tip = meta.upFirst ? ('첫차 ' + esc(meta.upFirst) + ' · 막차 ' + esc(meta.downLast || meta.upLast) + ' 운행 시간을 참고해 주세요.') : '잠시 뒤 새로고침을 눌러 보세요.';
      return '<div class="card"><h3 class="card-h">' + ICONS.info + '지금 운행 중인 차량이 없어요</h3><p class="card-p">' + tip + '</p></div>';
    }
    var info = stopInfo(meta);
    var html = '<div class="buses">';
    for (var i = 0; i < buses.length; i++) html += busCard(buses[i], i, buses, meta, info);
    html += '</div>';
    return html;
  }

  function stnCell(item, dir, i, len, turnSeq, busAt, info) {
    if (!item) return '<div class="stn empty" aria-hidden="true"></div>';
    var seq = item[0], name = item[1];
    var pass = !!info.passOf[seq];
    var bs = busAt[seq] || [];
    var cls = 'stn ' + dir + (pass ? ' pass' : '') + (i === 0 ? ' is-first' : '') + (i === len - 1 ? ' is-last' : '') + (bs.length ? ' has-bus' : '');
    var flag = (seq === turnSeq) ? '<span class="sflag">회차</span>' : '';
    var chips = '';
    if (bs.length) {
      chips = '<div class="stn-chips">';
      for (var k = 0; k < bs.length; k++) {
        var b = bs[k];
        var seat = (b.remainSeatCnt == null || b.remainSeatCnt < 0) ? '' : (' · ' + b.remainSeatCnt + '석');
        chips += '<span class="stn-chip">' + ICONS.bus + '<span class="num">' + esc(b.plateShort) + seat + '</span></span>';
      }
      chips += '</div>';
    }
    /* 실제 정차 정류장만 실제 순번(1..N)을 넣고, 통과 지점은 번호 칸을 비운다.
       번호 칸(22px 고정)과 이름 칸(stn-txt)을 분리해 2·3줄로 줄바꿈돼도 첫째 줄 첫 글자 아래로 정확히 수직 정렬된다. */
    var numTxt = pass ? '' : String(info.numOf[seq]);
    var nameHtml = fmtMapName(name);
    return '<div class="' + cls + '" data-seq="' + seq + '"><i class="stn-dot" aria-hidden="true"></i><div class="stn-body">' +
      '<p class="stn-name"><span class="stn-seq num"' + (pass ? ' aria-hidden="true"' : '') + '>' + numTxt + '</span>' +
      '<span class="stn-txt">' + nameHtml + flag + '</span></p>' + chips + '</div></div>';
  }

  function renderMap(meta, src) {
    var info = stopInfo(meta);
    var st = info.list;
    if (!st.length) {
      return '<div class="card"><h3 class="card-h">' + ICONS.info + '정류소 목록을 아직 불러오지 못했어요</h3><p class="card-p">잠시 뒤 새로고침을 눌러 보세요.</p></div>';
    }
    var turn = info.hasTurn ? info.turn : 0;
    var left = [], right = [];
    for (var i = 0; i < st.length; i++) { if (st[i][0] <= turn) left.push(st[i]); else right.push(st[i]); }
    /* U자형: 왼쪽 상행은 1→turnSeq(↓), 오른쪽 하행은 종점→turnSeq+1(↑)로 뒤집어
       두 다리의 끝(회차 직전·직후)이 맨 아래에서 나란히 마주 보게 한다. */
    right.reverse();
    var busAt = {};
    var buses = src.buses || [];
    for (var j = 0; j < buses.length; j++) {
      var q = buses[j].stationSeq;
      (busAt[q] = busAt[q] || []).push(buses[j]);
    }
    var rows = Math.max(left.length, right.length);
    var padL = rows - left.length, padR = rows - right.length;
    var html = '<div class="map-card">';
    /* 머리말 숫자도 실제 정차 정류장 수만 센다(경유·미정차 제외) */
    html += '<div class="map-head"><span class="mh up"><i></i><span class="mh-txt">상행 · 기점→회차</span><b class="mh-dir" aria-hidden="true">↓</b><b class="num">' + info.up + '</b></span><span class="mh dn"><i></i><span class="mh-txt">하행 · 회차→종점</span><b class="mh-dir" aria-hidden="true">↑</b><b class="num">' + info.dn + '</b></span></div>';
    html += '<div class="map-grid">';
    for (var r = 0; r < rows; r++) {
      var li = r - padL, ri = r - padR;
      html += stnCell((li >= 0 && li < left.length) ? left[li] : null, 'up', li, left.length, turn, busAt, info);
      html += stnCell((ri >= 0 && ri < right.length) ? right[ri] : null, 'dn', ri, right.length, turn, busAt, info);
    }
    /* 맨 아래 U자 회차 연결선: 왼쪽 레일(앰버) → 오른쪽 레일(쿨 블루)로 자연 전환 */
    html += '<div class="u-row">';
    html += '<svg class="u-arc" viewBox="0 0 100 100" preserveAspectRatio="none" aria-hidden="true" focusable="false">';
    html += '<defs><linearGradient id="uTurnGrad" x1="0" y1="0" x2="1" y2="0"><stop offset="0" class="u-st-a"/><stop offset=".42" class="u-st-a"/><stop offset=".58" class="u-st-b"/><stop offset="1" class="u-st-b"/></linearGradient></defs>';
    html += '<path d="M 0 0 C 0 72 14 100 50 100 C 86 100 100 72 100 0" fill="none" stroke="url(#uTurnGrad)" stroke-width="2" vector-effect="non-scaling-stroke" stroke-linecap="round"/>';
    html += '</svg>';
    html += '<span class="u-chip"><span class="u-back" aria-hidden="true">↩</span>회차</span>';
    html += '</div>';
    html += '</div>';
    html += '<p class="map-foot">왼쪽 상행(↓)은 위→아래, 오른쪽 하행(↑)은 아래→위로 올라가요 · 맨&nbsp;아래 ↩ 회차 연결선에서 이어져요 · 진한 칩이 지금 버스가 있는 정류소예요 · 숫자는 실제 정차 정류장 순번(총 ' + info.real + '곳' + (info.pass ? ' · 경유·미정차 제외' : '') + ')</p>';
    html += '</div>';
    return html;
  }

  function renderPending(meta, src) {
    var launch = src.launchDate || meta.launchDate || '2027-01-11';
    var p = launch.split('-');
    var ld = new Date(Number(p[0]), Number(p[1]) - 1, Number(p[2]));
    var wd = ['일', '월', '화', '수', '목', '금', '토'][ld.getDay()];
    var now = new Date();
    var t0 = new Date(now.getFullYear(), now.getMonth(), now.getDate());
    var days = Math.round((ld.getTime() - t0.getTime()) / 86400000);
    var dval, dsub;
    if (days > 0) { dval = 'D-' + days; dsub = days + '일 남았어요'; }
    else if (days === 0) { dval = 'D-DAY'; dsub = '오늘 개통하는 날이에요'; }
    else { dval = '개통일 경과'; dsub = '개통일(' + launch + ')이 지났어요 · 새로고침으로 확인해 보세요'; }

    var html = '';
    html += '<section class="hero" aria-label="' + esc(meta.label) + ' 개통 대기">';
    html += '<div class="hero-top"><h2>' + esc(meta.label) + '</h2><span class="status pending"><i></i>개통 대기</span></div>';
    html += '<p class="hero-ends">' + esc(launch) + ' (' + wd + ') 개통 예정</p>';
    html += '<div class="pend-main"><span class="pd-lbl">개통까지</span><span class="pd-val num">' + esc(dval) + '</span><span class="pd-sub">' + esc(dsub) + '</span></div>';
    html += '<div class="hero-meta"><span class="h-calls">오늘 호출 <b class="num">' + state.calls.n + '</b>/1,000</span></div>';
    html += '</section>';

    if (meta.plan && meta.plan.length) {
      html += '<div class="card"><h3 class="card-h">' + ICONS.clock + '알려진 운행 계획</h3><ul class="plan">';
      for (var i = 0; i < meta.plan.length; i++) {
        html += '<li><span class="pl-k">' + esc(meta.plan[i][0]) + '</span><span class="pl-v">' + esc(meta.plan[i][1]) + '</span></li>';
      }
      html += '</ul>';
      if (meta.note) html += '<p class="card-note">' + ICONS.info + '<span>' + esc(meta.note) + '</span></p>';
      html += '</div>';
    }

    html += '<div class="card"><h3 class="card-h">' + ICONS.plug + '개통되면 자동으로 바뀌어요</h3>' +
      '<p class="card-p">' + (state.worker ? '실시간 Worker에 연결돼 있어요. 개통된 뒤 이 화면이 실시간 관제로 자동으로 바뀌고, 개통 전에는 지금처럼 ‘개통 대기’로 표시돼요.' : 'Worker 주소를 넣어 두면 개통된 뒤 이 화면이 실시간 관제로 바뀌어요. 개통 전에는 지금처럼 ‘개통 대기’로 표시돼요.') + '</p>' +
      '<button type="button" class="btn wide" data-act="open-settings">Worker 주소 설정</button></div>';
    return html;
  }

  function renderError(src) {
    return '<div class="err-card"><div class="err-h">' + ICONS.warning + '실시간 위치를 불러오지 못했어요</div>' +
      '<p class="err-p">' + esc(errText(src.error)) + '</p>' +
      '<div class="err-row"><button type="button" class="btn primary" data-act="retry">다시 시도</button>' +
      '<button type="button" class="btn" data-act="open-settings">설정 열기</button></div></div>';
  }

  function renderMain() {
    var main = $('#main');
    var meta = getMeta(state.route);
    if (!meta) { main.innerHTML = ''; return; }
    var src = resolveData(state.route, meta);
    if (src.kind === 'pending') { main.innerHTML = renderPending(meta, src); return; }
    var html = renderHero(meta, src);
    if (src.kind === 'stale') html += '<div class="notice">' + ICONS.warning + '<span>최신 정보를 받지 못했어요. 잠시 후 자동으로 다시 시도할게요.</span></div>';
    html += renderSeg();
    if (src.kind === 'error') html += renderError(src);
    else if (state.view === 'map') html += renderMap(meta, src);
    else html += renderBuses(meta, src);
    main.innerHTML = html;
  }

  function renderAll() {
    renderTabs();
    renderMain();
    updateRefreshBtn();
  }

  function updateRefreshBtn() {
    var b = $('#refreshBtn');
    if (!b) return;
    if (state.loading) b.classList.add('busy'); else b.classList.remove('busy');
  }

  function announce() {
    var el = $('#srLive');
    if (!el) return;
    var meta = getMeta(state.route);
    var src = meta ? resolveData(state.route, meta) : { kind: '' };
    var txt = state.route + ' ';
    if (src.kind === 'live') txt += '실시간 ' + (src.buses || []).length + '대';
    else if (src.kind === 'preview') txt += '미리보기';
    else if (src.kind === 'pending') txt += '개통 대기';
    else if (src.kind === 'error') txt += '연결 실패';
    el.textContent = txt;
  }

  /* ---------------- 토스트 ---------------- */
  var toastTimer = 0;
  function toast(msg) {
    var el = $('#toast');
    if (!el) return;
    el.textContent = msg;
    el.classList.add('show');
    clearTimeout(toastTimer);
    toastTimer = setTimeout(function () { el.classList.remove('show'); }, 2200);
  }

  /* ---------------- 실시간 요청 ---------------- */
  function bumpCalls() {
    if (state.calls.d !== todayStr()) state.calls = { d: todayStr(), n: 0 };
    state.calls.n += 1;
    storageSet(LS + 'calls', JSON.stringify(state.calls));
  }

  /* 연속 실패 시 자동 재시도 간격(초): 5 → 12 → 25 → 60 (첫 장애는 빠르게 복구, 장기 장애는 호출 한도 보호) */
  var RETRY_BACKOFF_SEC = [5, 12, 25, 60];
  function bumpRetry(route) {
    state.retry[route] = (state.retry[route] || 0) + 1;
    return state.retry[route];
  }
  function resetRetry(route) { delete state.retry[route]; }
  function retryWaitSec(route) {
    var n = state.retry[route] || 0;
    if (n < 1) n = 1;
    return RETRY_BACKOFF_SEC[Math.min(n - 1, RETRY_BACKOFF_SEC.length - 1)];
  }

  function failRoute(route, kind) {
    bumpRetry(route);
    var prev = state.live[route];
    if (prev && prev.status === 'live') {
      state.live[route] = { status: 'live', buses: prev.buses, fetchedAt: prev.fetchedAt, queryTime: prev.queryTime, stale: true, error: kind, errorAt: Date.now() };
    } else {
      state.live[route] = { status: 'error', error: kind, at: Date.now() };
    }
  }

  function scheduleAfterFetch() {
    var route = state.route;
    var lv = state.live[route];
    if (!state.worker || state.interval <= 0 || !lv || lv.status === 'pending_launch') { state.nextAt = 0; return; }
    if (lv.status === 'error') {
      state.nextAt = Date.now() + retryWaitSec(route) * 1000;
    } else if (lv.status === 'live' && lv.stale) {
      state.nextAt = Date.now() + Math.min(state.interval, Math.max(15, retryWaitSec(route))) * 1000;
    } else {
      state.nextAt = Date.now() + state.interval * 1000;
    }
  }

  function fetchRoute(route) {
    if (!state.worker || state.loading) return;
    var base = state.worker;
    state.loading = true;
    updateRefreshBtn();
    bumpCalls();

    var ctrl = new AbortController();
    var timer = setTimeout(function () { try { ctrl.abort(); } catch (e) {} }, 13000);
    var url = base + '/api/locations?route=' + encodeURIComponent(route);

    fetch(url, { method: 'GET', cache: 'no-store', signal: ctrl.signal, headers: { Accept: 'application/json' } })
      .then(function (res) {
        return res.text().then(function (txt) {
          var data = null;
          try { data = JSON.parse(txt); } catch (e) {}
          if (!res.ok) return { __err: (data && data.error) ? String(data.error) : ('http_' + res.status) };
          if (!data || data.ok !== true) return { __err: (data && data.error) ? String(data.error) : 'bad_response' };
          return data;
        });
      })
      .then(function (data) {
        clearTimeout(timer);
        if (data && data.__err) {
          failRoute(route, data.__err);
        } else if (data.status === 'pending_launch' && (!data.buses || !data.buses.length)) {
          resetRetry(route);
          state.live[route] = { status: 'pending_launch', launchDate: data.launchDate || '2027-01-11', fetchedAt: Date.now() };
        } else if (data.stale === true) {
          /* Worker가 공공 API 장애 대신 마지막 정상 위치(최대 10분)를 보내옴 → 버스 목록은 유지하고 '조금 전 위치'로 표시 */
          bumpRetry(route);
          var staleAt = data.fetchedAt ? (Date.parse(data.fetchedAt) || Date.now()) : Date.now();
          state.live[route] = { status: 'live', buses: Array.isArray(data.buses) ? data.buses : [], fetchedAt: staleAt, queryTime: data.queryTime || null, stale: true, error: data.staleReason || 'upstream_timeout', errorAt: Date.now() };
        } else {
          resetRetry(route);
          state.live[route] = { status: 'live', buses: Array.isArray(data.buses) ? data.buses : [], fetchedAt: Date.now(), queryTime: data.queryTime || null, stale: false };
          if (route === 'M4166' && !state.dynamic.M4166) loadM4166Stations();
        }
      })
      .catch(function (err) {
        clearTimeout(timer);
        failRoute(route, (err && err.name === 'AbortError') ? 'timeout' : 'network');
      })
      .then(function () {
        state.loading = false;
        scheduleAfterFetch();
        renderAll();
        announce();
        if (state.worker && state.route !== route) ensureRoute(state.route);
      });
  }

  function ensureRoute(route) {
    if (!state.worker) return;
    var lv = state.live[route];
    var now = Date.now();
    if (lv && lv.status === 'pending_launch') {
      if ((now - (lv.fetchedAt || 0)) < 30 * 60 * 1000) { state.nextAt = 0; return; }
      fetchRoute(route);
      return;
    }
    if (lv && lv.status === 'live' && !lv.stale && state.interval > 0 && (now - lv.fetchedAt) < state.interval * 1000) {
      state.nextAt = lv.fetchedAt + state.interval * 1000;
      return;
    }
    if (lv && lv.status === 'error' && (now - lv.at) < 4000) return;
    fetchRoute(route);
  }

  function loadM4166Stations() {
    if (!state.worker) return;
    fetch(state.worker + '/api/stations?route=M4166', { cache: 'no-store' })
      .then(function (res) { return res.ok ? res.json() : null; })
      .then(function (d) {
        if (!d || d.ok !== true || d.status !== 'live' || !Array.isArray(d.stations) || !d.stations.length) return;
        var stations = [];
        var turnSeq = (typeof d.turnSeq === 'number' && d.turnSeq > 0) ? d.turnSeq : null;
        for (var i = 0; i < d.stations.length; i++) {
          var s = d.stations[i];
          if (s && typeof s.seq === 'number' && s.name) {
            stations.push([s.seq, String(s.name)]);
            if (!turnSeq && s.turnYn === 'Y') turnSeq = s.seq;
          }
        }
        if (!stations.length) return;
        state.dynamic.M4166 = { stations: stations, turnSeq: turnSeq, savedAt: Date.now() };
        storageSet(LS + 'dyn', JSON.stringify({ M4166: state.dynamic.M4166 }));
        renderAll();
      })
      .catch(function () {});
  }

  function setIntervalPref(v) {
    v = (v === 0 || v === 60 || v === 120) ? v : 60;
    if (v > 0) { state.prevInterval = v; storageSet(LS + 'intervalPrev', String(v)); }
    state.interval = v;
    storageSet(LS + 'interval', String(v));
    if (state.worker && v > 0) state.nextAt = Date.now() + v * 1000;
    else state.nextAt = 0;
  }

  /* ---------------- 동작 ---------------- */
  function selectRoute(route) {
    if (!DATA.routes[route] || route === state.route) return;
    state.route = route;
    state.view = 'buses';
    ensureRoute(route);
    renderAll();
    announce();
  }

  function setView(view) {
    if (view !== 'buses' && view !== 'map') return;
    if (state.view === view) return;
    state.view = view;
    renderMain();
  }

  function toggleAuto() {
    if (!state.worker) { openSheet(); toast('미리보기 모드예요 · 설정에서 기본 주소를 복원해요'); return; }
    if (state.interval > 0) { setIntervalPref(0); toast('자동갱신을 껐어요'); }
    else { setIntervalPref(state.prevInterval || 60); toast('자동갱신을 켰어요 · ' + state.interval + '초'); }
    renderAll();
  }

  function manualRefresh() {
    if (!state.worker) {
      renderAll();
      toast('미리보기 모드예요 · 설정에서 기본 주소를 복원해요');
      return;
    }
    if (state.loading) return;
    fetchRoute(state.route);
  }

  /* 매초: 카운트다운 표시 + 시간이 되면 자동 요청 (화면이 보일 때만) */
  setInterval(function () {
    if (!state.worker) return;
    if (document.visibilityState !== 'visible') return;
    if (state.interval > 0) {
      var t = $('#autoText');
      if (t) t.textContent = autoPillInfo().text;
    }
    if (state.loading) return;
    var lv = state.live[state.route];
    if (lv && lv.status === 'pending_launch') return;
    if (state.interval > 0 && state.nextAt && Date.now() >= state.nextAt) fetchRoute(state.route);
  }, 1000);

  document.addEventListener('visibilitychange', function () {
    if (document.visibilityState !== 'visible' || !state.worker) return;
    if (state.interval > 0) {
      var t = $('#autoText');
      if (t) t.textContent = autoPillInfo().text;
      if (!state.loading && state.nextAt && Date.now() >= state.nextAt) {
        var lv = state.live[state.route];
        if (!(lv && lv.status === 'pending_launch')) fetchRoute(state.route);
      }
    }
  });

  /* ---------------- 설정 시트 ---------------- */
  var sheetOpen = false;

  function paintSheetInt() {
    var btns = document.querySelectorAll('#intSeg button');
    for (var i = 0; i < btns.length; i++) {
      var on = Number(btns[i].getAttribute('data-int')) === state.sheetInt;
      btns[i].classList.toggle('on', on);
      btns[i].setAttribute('aria-checked', on ? 'true' : 'false');
    }
  }
  function paintCalls() {
    var el = $('#callsToday');
    if (el) el.textContent = String(state.calls.n);
  }
  function setTestMsg(kind, text) {
    var el = $('#testMsg');
    if (!el) return;
    if (!text) { el.className = 'test-msg'; el.textContent = ''; return; }
    el.className = 'test-msg' + (kind ? ' ' + kind : '');
    var ic = kind === 'ok' ? ICONS.check : (kind === 'err' ? ICONS.warning : '');
    el.innerHTML = ic + '<span>' + esc(text) + '</span>';
  }
  function showSetErr(msg) {
    var el = $('#setErr');
    el.textContent = msg;
    el.hidden = false;
  }

  function openSheet() {
    sheetOpen = true;
    $('#mycar').value = state.mycar || '';
    $('#worker').value = state.worker || '';
    $('#setErr').hidden = true;
    setTestMsg('', '');
    state.sheetInt = state.interval;
    paintSheetInt();
    paintCalls();
    var sh = $('#sheet');
    sh.hidden = false;
    $('#scrim').hidden = false;
    document.body.classList.add('lock');
    sh.scrollTop = 0;
    try { sh.setAttribute('tabindex', '-1'); sh.focus({ preventScroll: true }); } catch (e) {}
  }

  function closeSheet() {
    sheetOpen = false;
    $('#sheet').hidden = true;
    $('#scrim').hidden = true;
    document.body.classList.remove('lock');
  }

  function testWorker() {
    var raw = ($('#worker').value || '').trim();
    var base = normalizeWorker(raw);
    if (!base) { setTestMsg('err', 'https:// 로 시작하는 주소를 입력해 주세요.'); return; }
    setTestMsg('', '연결을 확인하는 중…');
    var ctrl = new AbortController();
    var tm = setTimeout(function () { try { ctrl.abort(); } catch (e) {} }, 7000);
    fetch(base + '/health', { cache: 'no-store', signal: ctrl.signal, headers: { Accept: 'application/json' } })
      .then(function (res) {
        if (!res.ok) throw new Error('http ' + res.status);
        return res.json();
      })
      .then(function (d) {
        clearTimeout(tm);
        if (d && d.ok === true && Array.isArray(d.routes) && d.routes.length) setTestMsg('ok', '연결됨 · 노선 ' + d.routes.length + '개 확인');
        else if (d && d.ok === true) setTestMsg('ok', '연결됨');
        else setTestMsg('err', '응답이 올바르지 않아요. 주소를 확인해 주세요.');
      })
      .catch(function (e) {
        clearTimeout(tm);
        var to = e && e.name === 'AbortError';
        setTestMsg('err', to ? '시간 초과 — 주소를 확인해 주세요.' : '연결하지 못했어요. 주소를 확인해 주세요.');
      });
  }

  /* 기본 주소 복원 — 입력란을 기본 Worker 주소로 되돌리고 저장까지 마친다 */
  function resetWorker() {
    $('#worker').value = DEFAULT_WORKER;
    setTestMsg('', '');
    $('#setErr').hidden = true;
    saveSettings('기본 주소로 연결했어요');
  }

  function saveSettings(okMsg) {
    var my = ($('#mycar').value || '').replace(/\D/g, '');
    if (my.length !== 0 && my.length !== 4) { showSetErr('내 차량 뒷 4자리를 숫자 4자리로 입력해 주세요.'); return; }
    var raw = ($('#worker').value || '').trim();
    var w = '';
    if (raw) {
      w = normalizeWorker(raw);
      if (!w) { showSetErr('Worker 주소는 https:// 로 시작하는 주소를 입력해 주세요.'); return; }
    }
    var prevWorker = state.worker;
    state.mycar = my;
    storageSet(LS + 'mycar', my);
    state.worker = w;
    storageSet(LS + 'worker', w);
    setIntervalPref(state.sheetInt);
    closeSheet();
    if (w !== prevWorker) { state.live = {}; state.retry = {}; state.nextAt = 0; }
    renderAll();
    announce();
    if (state.worker) ensureRoute(state.route);
    toast(typeof okMsg === 'string' ? okMsg : '설정을 저장했어요');
  }

  function resetCalls() {
    state.calls = { d: todayStr(), n: 0 };
    storageSet(LS + 'calls', JSON.stringify(state.calls));
    paintCalls();
    renderAll();
    toast('오늘 호출 수를 초기화했어요');
  }

  /* ---------------- 이벤트 ---------------- */
  document.addEventListener('click', function (ev) {
    var t = ev.target;
    if (!t || !t.closest) return;
    var el;
    if ((el = t.closest('[data-route]'))) { selectRoute(el.getAttribute('data-route')); return; }
    if ((el = t.closest('[data-view]'))) { setView(el.getAttribute('data-view')); return; }
    if (t.closest('#autoBtn')) { toggleAuto(); return; }
    if ((el = t.closest('[data-act]'))) {
      var act = el.getAttribute('data-act');
      if (act === 'open-settings') { openSheet(); return; }
      if (act === 'retry') { manualRefresh(); return; }
    }
    if (t.closest('#intSeg button')) {
      state.sheetInt = Number(t.closest('#intSeg button').getAttribute('data-int'));
      paintSheetInt();
      return;
    }
    if (t.closest('#testBtn')) { testWorker(); return; }
    if (t.closest('#workerReset')) { resetWorker(); return; }
    if (t.closest('#resetCalls')) { resetCalls(); return; }
  });

  document.addEventListener('keydown', function (e) {
    if (e.key === 'Escape' && sheetOpen) closeSheet();
  });

  $('#themeBtn').addEventListener('click', function () {
    var t = state.theme === 'dark' ? 'light' : 'dark';
    applyTheme(t);
    storageSet(LS + 'theme', t);
  });
  $('#settingsBtn').addEventListener('click', openSheet);
  $('#refreshBtn').addEventListener('click', manualRefresh);
  $('#sheetClose').addEventListener('click', closeSheet);
  $('#cancelBtn').addEventListener('click', closeSheet);
  $('#scrim').addEventListener('click', closeSheet);
  $('#saveBtn').addEventListener('click', saveSettings);
  $('#mycar').addEventListener('input', function () {
    var v = this.value.replace(/\D/g, '').slice(0, 4);
    if (this.value !== v) this.value = v;
  });

  /* ---------------- 시작 ---------------- */
  initTheme();
  renderAll();
  announce();
  if (state.worker) ensureRoute(state.route);

  if ('serviceWorker' in navigator) {
    window.addEventListener('load', function () {
      try { navigator.serviceWorker.register('./sw.js').catch(function () {}); } catch (e) {}
    });
  }
})();
