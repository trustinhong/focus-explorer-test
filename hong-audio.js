/*!
 * hong-audio.js — '홍선생의 각개격팡' 효과음·배경음 모듈 v1 (2026-12-09)
 * 모든 소리는 Web Audio API로 실시간 합성한다. 외부 음원 파일·샘플을 쓰지 않으므로
 * 다른 사람의 저작물이 들어 있지 않다(이 파일 자체가 프로젝트 저작물).
 *
 * 쓰는 법(자세한 설명은 붙이는법.md):
 *   HongAudio.sfx.play('correct')          효과음
 *   HongAudio.sfx.play('combo', 3)         콤보 3단계 (1~5)
 *   HongAudio.sfx.play('star', 2)          별 3번째 (0~2)
 *   HongAudio.bgm.start(0~4)                단계 번호 0~4 (앱의 P.tier). 'menu', 'boss', '1'~'5'도 됨
 *   앱 호환 이름: tap, ok(연속 정답 수), hurt, boom(대장이면 true), coin, fanfare('level'|'tier'|'exam'), fail
 *   HongAudio.bgm.stop()
 *   HongAudio.setVolume('sfx'|'bgm', 0~1), HongAudio.setMuted(true|false)
 * 첫 터치 때 오디오를 자동으로 깨운다(iOS·안드로이드 자동재생 막힘 대응).
 */
(function (W) {
  'use strict';
  var AC = null, master, comp, sfxBus, bgmBus, duckG, sfxEcho, bgmEcho, noiseBuf;
  var LS = 'hong-audio-v1';
  var st = { sfx: 0.8, bgm: 0.5, mute: false };
  try { var sv = JSON.parse(localStorage.getItem(LS) || 'null'); if (sv) { for (var k in st) if (k in sv) st[k] = sv[k]; } } catch (e) {}
  var nav = W.navigator || {};
  var low = (nav.deviceMemory && nav.deviceMemory <= 2) || (nav.hardwareConcurrency && nav.hardwareConcurrency <= 2) || false;
  var active = 0, MAXV = 48, lastPlay = {}, pending = null, unlocked = false;

  function m2f(m) { return 440 * Math.pow(2, (m - 69) / 12); }
  function save() { try { localStorage.setItem(LS, JSON.stringify(st)); } catch (e) {} }

  /* ---------- 오디오 그래프 ---------- */
  function makeEcho(dest, time, fb, wet, cut) {
    var inp = AC.createGain(), d = AC.createDelay(1), f = AC.createGain(), lp = AC.createBiquadFilter(), o = AC.createGain();
    d.delayTime.value = time; f.gain.value = fb; lp.type = 'lowpass'; lp.frequency.value = cut; o.gain.value = wet;
    inp.connect(d); d.connect(lp); lp.connect(f); f.connect(d); lp.connect(o); o.connect(dest);
    return inp;
  }
  function build(ctx) {
    AC = ctx;
    master = AC.createGain();
    comp = AC.createDynamicsCompressor();
    comp.threshold.value = -12; comp.knee.value = 12; comp.ratio.value = 4; comp.attack.value = 0.003; comp.release.value = 0.2;
    master.connect(comp); comp.connect(AC.destination);
    sfxBus = AC.createGain(); sfxBus.connect(master);
    duckG = AC.createGain(); duckG.connect(master);
    bgmBus = AC.createGain(); bgmBus.connect(duckG);
    sfxEcho = makeEcho(sfxBus, 0.16, 0.3, 0.5, 4000);
    bgmEcho = makeEcho(bgmBus, 0.375, 0.28, 0.45, 2600);
    var n = AC.sampleRate, b = AC.createBuffer(1, n, n), c = b.getChannelData(0);
    for (var i = 0; i < n; i++) c[i] = Math.random() * 2 - 1;
    noiseBuf = b;
    applyVol(true);
  }
  function ensure() {
    if (AC) return AC;
    try { if (W.navigator && W.navigator.audioSession) W.navigator.audioSession.type = 'playback'; } catch (e) {}
    var C = W.AudioContext || W.webkitAudioContext;
    if (!C) return null;
    try { build(new C({ latencyHint: 'interactive' })); } catch (e) { try { build(new C()); } catch (e2) { return null; } }
    return AC;
  }
  function applyVol(now) {
    if (!AC) return;
    var t = AC.currentTime, k = now ? 0.001 : 0.05;
    master.gain.setTargetAtTime(st.mute ? 0 : 1, t, k);
    sfxBus.gain.setTargetAtTime(st.sfx * st.sfx, t, k);       // 사람 귀에 맞춘 곡선
    bgmBus.gain.setTargetAtTime(st.bgm * st.bgm * 0.6, t, k);
  }

  /* ---------- 첫 터치에 깨우기 · 화면 숨김 처리 ---------- */
  var isIOS = /iP(hone|ad|od)/.test((W.navigator||{}).userAgent||'') || ((W.navigator||{}).platform === 'MacIntel' && (W.navigator||{}).maxTouchPoints > 1);
  var silentEl = null;
  function iosSession() {
    if (!isIOS || (W.navigator && W.navigator.audioSession)) return;
    try {
      if (!silentEl) { silentEl = W.document.createElement('audio'); silentEl.setAttribute('x-webkit-airplay', 'deny'); silentEl.preload = 'auto'; silentEl.loop = true;
        silentEl.src = 'data:audio/wav;base64,UklGRkQDAABXQVZFZm10IBAAAAABAAEAQB8AAEAfAAABAAgAZGF0YSADAACAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgA=='; }
      if (silentEl.paused) { var pr = silentEl.play(); if (pr && pr.catch) pr.catch(function () {}); }
    } catch (e) {}
  }
  function unlock() {
    if (!st.mute) iosSession();
    var a = ensure(); if (!a) return;
    if (a.state !== 'running') { try { a.resume(); } catch (e) {} }
    if (!unlocked) {
      try { var s = a.createBufferSource(); s.buffer = a.createBuffer(1, 1, 22050); s.connect(a.destination); s.start(0); } catch (e) {}
      unlocked = true;
    }
    if (pending !== null && a.state === 'running') { var p = pending; pending = null; startBgm(p); }
    else if (pending !== null) { setTimeout(function () { if (pending !== null && AC.state === 'running') { var p = pending; pending = null; startBgm(p); } }, 60); }
  }
  if (W.document) {
    ['pointerdown', 'touchstart', 'touchend', 'mousedown', 'keydown'].forEach(function (ev) {
      W.document.addEventListener(ev, unlock, true);   // 계속 붙여 둔다: 전화 등으로 멈춘 뒤에도 다음 터치에 다시 깨움
    });
    W.document.addEventListener('visibilitychange', function () {
      if (!AC) return;
      try { if (W.document.hidden) { AC.suspend(); if (silentEl) silentEl.pause(); } else if (unlocked) { AC.resume(); } } catch (e) {}
    });
  }
  function ready() { return AC && AC.state === 'running' && !st.mute; }

  /* ---------- 소리 재료 ---------- */
  function track(src) { active++; src.onended = function () { active--; }; }
  function env(g, t, a, v, d) {
    g.gain.setValueAtTime(0.0001, t);
    g.gain.linearRampToValueAtTime(v, t + a);
    g.gain.exponentialRampToValueAtTime(0.0001, t + a + d);
  }
  var cur = null;
  function out(o) { return o.dest || (o.bgm ? bgmBus : (cur || sfxBus)); }
  function sendEcho(g, o) {
    if (!o.echo) return;
    var e = AC.createGain(); e.gain.value = o.echo; g.connect(e); e.connect(o.bgm ? bgmEcho : sfxEcho);
  }
  // 기본 음: {f, f2, s(미끄럼 시간), t, a, d, v, type, lp, lp2, q, det, echo, bgm}
  function tone(o) {
    var t = o.t, a = o.a || 0.004, end = t + a + o.d, os = AC.createOscillator(), g = AC.createGain(), n = os;
    os.type = o.type || 'sine';
    os.frequency.setValueAtTime(o.f, t);
    if (o.f2) os.frequency.exponentialRampToValueAtTime(o.f2, t + (o.s || o.d));
    if (o.det) os.detune.value = o.det;
    if (o.lp) {
      var f = AC.createBiquadFilter(); f.type = 'lowpass'; f.Q.value = o.q || 0.7;
      f.frequency.setValueAtTime(o.lp, t); if (o.lp2) f.frequency.exponentialRampToValueAtTime(o.lp2, end);
      os.connect(f); n = f;
    }
    env(g, t, a, o.v, o.d); n.connect(g); g.connect(out(o)); sendEcho(g, o);
    os.start(t); os.stop(end + 0.03); track(os);
  }
  // FM 종소리: {f, t, d, v, r(배율), i(변조 세기), echo}
  function bell(o) {
    var t = o.t, c = AC.createOscillator(), m = AC.createOscillator(), mg = AC.createGain(), g = AC.createGain(), end = t + o.d + 0.01;
    c.frequency.value = o.f; m.frequency.value = o.f * (o.r || 3.5);
    var idx = o.f * (o.i == null ? 1.6 : o.i);
    mg.gain.setValueAtTime(idx, t); mg.gain.exponentialRampToValueAtTime(Math.max(1, idx * 0.02), t + o.d * 0.5);
    m.connect(mg); mg.connect(c.frequency);
    env(g, t, o.a || 0.002, o.v, o.d); c.connect(g); g.connect(out(o)); sendEcho(g, o);
    c.start(t); m.start(t); c.stop(end + 0.03); m.stop(end + 0.03); track(c);
  }
  // 잡음: {t, d, v, a, type, f, f2, q, echo}
  function noise(o) {
    var t = o.t, a = o.a || 0.002, end = t + a + o.d, s = AC.createBufferSource(), f = AC.createBiquadFilter(), g = AC.createGain();
    s.buffer = noiseBuf; s.loop = true;
    f.type = o.type || 'highpass'; f.Q.value = o.q || 0.7;
    f.frequency.setValueAtTime(o.f, t); if (o.f2) f.frequency.exponentialRampToValueAtTime(o.f2, end);
    env(g, t, a, o.v, o.d); s.connect(f); f.connect(g); g.connect(out(o)); sendEcho(g, o);
    s.start(t, Math.random() * 0.5); s.stop(end + 0.03); track(s);
  }
  // 둥 하고 울리는 저음(타격감의 바탕)
  function kick(t, v, f0, f1, d, bgm, dest) {
    tone({ t: t, f: f0, f2: f1, s: d * 0.5, d: d, v: v, a: 0.002, bgm: bgm, dest: dest });
  }
  // 두툼한 화음(패드·팡파르): 톱니파 두 겹 + 저역 필터
  function chord(t, notes, d, v, o) {
    o = o || {};
    notes.forEach(function (m) {
      [-7, 7].forEach(function (dt) {
        tone({ t: t, f: m2f(m), d: d, v: v, a: o.a || 0.01, type: 'sawtooth', det: dt, lp: o.lp || 2400, lp2: o.lp2 || 500, q: 0.8, echo: o.echo, bgm: o.bgm, dest: o.dest });
      });
    });
  }
  function duck(depth, hold) {
    if (!AC) return;
    var t = AC.currentTime;
    duckG.gain.cancelScheduledValues(t);
    duckG.gain.setTargetAtTime(depth, t, 0.03);
    duckG.gain.setTargetAtTime(1, t + hold, 0.25);
  }

  /* ---------- 효과음 ---------- */
  var SFX = {
    tap: function (t) {
      tone({ t: t, f: 1500, f2: 950, d: 0.045, v: 0.38 });
      noise({ t: t, d: 0.015, v: 0.1, type: 'highpass', f: 5000 });
    },
    select: function (t) {           // 캐릭터 선택
      tone({ t: t, f: 420, f2: 900, d: 0.09, v: 0.1, type: 'triangle' });
      bell({ t: t + 0.02, f: m2f(84), d: 0.3, v: 0.24, r: 2, i: 1 });
      bell({ t: t + 0.09, f: m2f(91), d: 0.5, v: 0.22, r: 2, i: 1, echo: 0.3 });
    },
    correct: function (t, p) {
      var k = (p && p.pitch) || 0;
      tone({ t: t, f: m2f(60 + k), d: 0.1, v: 0.16 });
      bell({ t: t, f: m2f(79 + k), d: 0.22, v: 0.3, r: 2, i: 1.2 });
      bell({ t: t + 0.075, f: m2f(84 + k), d: 0.5, v: 0.34, r: 2, i: 1.2, echo: 0.25 });
    },
    combo: function (t, p) {        // p = 1~5
      var n = Math.max(1, Math.min(5, (p && p.level) || p || 1)), base = 72 + (n - 1) * 2;
      var ar = [0, 4, 7, 12, 16, 19];
      for (var i = 0; i <= n; i++) bell({ t: t + i * 0.045, f: m2f(base + ar[i]), d: 0.28, v: 0.22 + n * 0.015, r: 2, i: 1, echo: i === n ? 0.35 : 0 });
      tone({ t: t, f: m2f(base - 12), d: 0.12, v: 0.15 });
      if (n >= 3) noise({ t: t, a: 0.05, d: 0.3, v: 0.05 + n * 0.01, type: 'bandpass', f: 2000, f2: 9000, q: 1 });
      if (n >= 4) chord(t + n * 0.045, [base, base + 4, base + 7], 0.5, 0.035, { lp: 3500, lp2: 900, echo: 0.2 });
      if (n >= 5) { kick(t, 0.5, 170, 50, 0.2); noise({ t: t + 0.25, a: 0.02, d: 0.7, v: 0.05, f: 7000 }); }
    },
    wrong: function (t) {           // 부드럽게, 놀리지 않게
      tone({ t: t, f: m2f(64), d: 0.11, v: 0.26, type: 'triangle', lp: 1500 });
      tone({ t: t + 0.1, f: m2f(60), f2: m2f(59), d: 0.2, v: 0.24, type: 'triangle', lp: 1100, lp2: 500 });
      tone({ t: t, f: 140, f2: 110, d: 0.12, v: 0.12 });
    },
    hit: function (t) {             // 몬스터 처치: 둥 + 팍 + 반짝
      var r = 1 + (Math.random() - 0.5) * 0.08;
      kick(t, 1, 230 * r, 55, 0.17);
      noise({ t: t, d: 0.08, v: 0.45, type: 'bandpass', f: 2200 * r, f2: 700, q: 0.9 });
      tone({ t: t, f: 700 * r, f2: 1500 * r, s: 0.05, d: 0.06, v: 0.08, type: 'square', lp: 3000 });
      bell({ t: t + 0.035, f: m2f(96) * r, d: 0.22, v: 0.15, r: 3.5, i: 1.5, echo: 0.3 });
    },
    bossDefeat: function (t) {      // 대장 처치
      duck(0.25, 1.6);
      kick(t, 0.8, 170, 38, 0.38);
      noise({ t: t, d: 0.16, v: 0.4, type: 'bandpass', f: 1400, f2: 400, q: 0.8 });
      kick(t + 0.13, 0.85, 130, 34, 0.42);
      noise({ t: t + 0.02, a: 0.01, d: 1.0, v: 0.22, type: 'lowpass', f: 9000, f2: 180 });
      var ar = [72, 76, 79, 84, 88];
      for (var i = 0; i < ar.length; i++) bell({ t: t + 0.35 + i * 0.06, f: m2f(ar[i]), d: 0.4, v: 0.2, r: 2, i: 1 });
      chord(t + 0.62, [60, 64, 67, 72], 1.2, 0.035, { a: 0.03, lp: 3200, lp2: 600, echo: 0.25 });
      bell({ t: t + 0.62, f: m2f(96), d: 1.0, v: 0.12, echo: 0.4 });
    },
    gate: function (t) {            // 문 통과: 휙 + 띵
      noise({ t: t, a: 0.1, d: 0.3, v: 0.22, type: 'bandpass', f: 500, f2: 3800, q: 1.4 });
      tone({ t: t, f: 480, f2: 1050, d: 0.28, v: 0.08, a: 0.06 });
      bell({ t: t + 0.2, f: m2f(88), d: 0.4, v: 0.18, r: 2, i: 1, echo: 0.35 });
    },
    heartLoss: function (t) {       // 하트 감소
      kick(t, 0.4, 130, 60, 0.16);
      tone({ t: t, f: 720, f2: 330, d: 0.34, v: 0.2, type: 'triangle', lp: 2000 });
      tone({ t: t + 0.02, f: 360, f2: 165, d: 0.3, v: 0.12 });
    },
    tick: function (t, p) {         // 시간 임박(1초마다 불러 쓰기). p: 0~1 급한 정도
      var u = (p && p.urgent != null) ? p.urgent : (typeof p === 'number' ? p : 0);
      tone({ t: t, f: 1050 + u * 350, d: 0.04, v: 0.38 + u * 0.1 });
      noise({ t: t, d: 0.018, v: 0.1, type: 'bandpass', f: 2600, q: 4 });
    },
    hurry: function (t) {           // 시간 임박 한 번 알림
      for (var i = 0; i < 2; i++) tone({ t: t + i * 0.14, f: m2f(81), d: 0.09, v: 0.12, type: 'square', lp: 2200 });
    },
    levelUp: function (t) {
      duck(0.45, 0.9);
      var ar = [72, 76, 79, 84];
      for (var i = 0; i < ar.length; i++) {
        tone({ t: t + i * 0.07, f: m2f(ar[i]), d: 0.16, v: 0.12, type: 'triangle' });
        bell({ t: t + i * 0.07, f: m2f(ar[i] + 12), d: 0.2, v: 0.12, r: 2, i: 1 });
      }
      [84, 88, 91].forEach(function (m) { bell({ t: t + 0.3, f: m2f(m), d: 0.9, v: 0.11, r: 2, i: 0.8, echo: 0.3 }); });
      noise({ t: t + 0.28, a: 0.15, d: 0.6, v: 0.04, f: 7000 });
    },
    tierUp: function (t) {          // 단계 상승(가장 화려하게)
      duck(0.2, 2.2);
      noise({ t: t, a: 0.4, d: 0.12, v: 0.14, type: 'bandpass', f: 300, f2: 5000, q: 1.2 });
      tone({ t: t, f: 180, f2: 720, d: 0.5, v: 0.05, a: 0.35, type: 'sawtooth', lp: 1500 });
      var T = t + 0.5;
      kick(T, 0.9, 160, 45, 0.3);
      chord(T, [60, 64, 67, 72], 1.5, 0.03, { lp: 3500, lp2: 700, echo: 0.25 });
      noise({ t: T, d: 1.2, v: 0.08, f: 7500 });
      [84, 88, 91, 96].forEach(function (m, i) { bell({ t: T + 0.06 + i * 0.09, f: m2f(m), d: 0.7, v: 0.16, r: 2, i: 1, echo: 0.35 }); });
    },
    examPass: function (t) {        // 승급 시험 통과: 따-다-다아!
      duck(0.2, 2.2);
      var st3 = [[t, [67, 71, 74], 0.13], [t + 0.16, [67, 71, 74], 0.13], [t + 0.34, [72, 76, 79, 84], 1.3]];
      st3.forEach(function (s) {
        kick(s[0], 0.6, 150, 45, 0.2);
        chord(s[0], s[1], s[2], 0.03, { lp: 4000, lp2: 900, echo: 0.2 });
        s[1].forEach(function (m) { tone({ t: s[0], f: m2f(m + 12), d: s[2] * 0.7, v: 0.05, type: 'square', lp: 2500, lp2: 800 }); });
      });
      noise({ t: t + 0.34, d: 1.4, v: 0.1, f: 6500 });
      [88, 91, 96, 100].forEach(function (m, i) { bell({ t: t + 0.55 + i * 0.08, f: m2f(m), d: 0.6, v: 0.12, echo: 0.35 }); });
    },
    examFail: function (t) {        // 승급 시험 실패: 다독이는 느낌, 마지막은 올라가는 음(다시 해 보자)
      tone({ t: t, f: m2f(67), d: 0.2, v: 0.16, type: 'triangle', lp: 1800 });
      tone({ t: t + 0.18, f: m2f(64), d: 0.28, v: 0.15, type: 'triangle', lp: 1600 });
      tone({ t: t + 0.5, f: m2f(65), d: 0.14, v: 0.14, type: 'triangle', lp: 2000 });
      bell({ t: t + 0.64, f: m2f(72), d: 0.6, v: 0.18, r: 2, i: 0.8, echo: 0.3 });
    },
    star: function (t, p) {         // 별 획득. p = 0,1,2 (몇 번째 별)
      var i = Math.max(0, Math.min(2, (p && p.index) || p || 0)), m = [84, 88, 91][i];
      bell({ t: t, f: m2f(m), d: 0.55, v: 0.26, r: 3.5, i: 1.4, echo: 0.35 });
      tone({ t: t, f: m2f(m + 12), d: 0.15, v: 0.06 });
      noise({ t: t, a: 0.01, d: 0.25, v: 0.05, f: 7500 });
      if (i === 2) bell({ t: t + 0.1, f: m2f(96), d: 0.7, v: 0.16, r: 2, i: 1, echo: 0.4 });
    },
    carrot: function (t) {          // 당근 얻기: 흙에서 쑥 뽑히는 '뽁' + 경쾌한 띵
      var r = 1 + (Math.random() - 0.5) * 0.06;
      noise({ t: t, d: 0.07, v: 0.22, type: 'bandpass', f: 700 * r, f2: 1600, q: 1.2 });          // 흙 부스러기
      tone({ t: t + 0.03, f: 260 * r, f2: 980 * r, s: 0.07, d: 0.09, v: 0.3, type: 'sine' });      // 쑥 (위로 뽑힘)
      tone({ t: t + 0.03, f: 130 * r, f2: 300, s: 0.06, d: 0.07, v: 0.18, type: 'triangle', lp: 900 });
      bell({ t: t + 0.1, f: m2f(91) * r, d: 0.16, v: 0.2, r: 2, i: 1 });
      bell({ t: t + 0.16, f: m2f(96) * r, d: 0.35, v: 0.22, r: 2, i: 1, echo: 0.25 });
    },
    item: function (t) {            // 당근 아이템 쓰기: 짧은 마법 반짝
      tone({ t: t, f: 600, f2: 2400, s: 0.25, d: 0.3, v: 0.07, a: 0.03, type: 'sine' });
      noise({ t: t, a: 0.08, d: 0.35, v: 0.07, type: 'highpass', f: 5000, f2: 9000 });
      [86, 89, 93, 96, 101].forEach(function (m, i) { bell({ t: t + 0.02 + i * 0.035, f: m2f(m), d: 0.22, v: 0.12, r: 3.5, i: 1.2, echo: i === 4 ? 0.4 : 0.15 }); });
      bell({ t: t + 0.2, f: m2f(108), d: 0.4, v: 0.08, r: 2, i: 0.8, echo: 0.4 });
    },
    start: function (t) {           // 판 시작
      noise({ t: t, a: 0.08, d: 0.18, v: 0.12, type: 'bandpass', f: 800, f2: 4000, q: 1 });
      bell({ t: t + 0.12, f: m2f(79), d: 0.25, v: 0.2, r: 2, i: 1 });
      bell({ t: t + 0.12, f: m2f(84), d: 0.4, v: 0.2, r: 2, i: 1, echo: 0.3 });
    }
  };
  var GAIN = { bossDefeat: 0.6, tierUp: 0.6, examPass: 0.65 };   // 음량 균형(크게 울리는 소리 줄이기)
  function run(name, t, p) {
    var g = AC.createGain(); g.gain.value = GAIN[name] || 1; g.connect(sfxBus); cur = g;
    try { SFX[name](t, p); } finally { cur = null; }
  }
  var PRIORITY = { bossDefeat: 1, tierUp: 1, examPass: 1, examFail: 1, levelUp: 1, star: 1 };
  var NAMES_KO = {
    tap: '버튼 탭', select: '캐릭터 선택', correct: '정답', combo: '콤보(1~5)', wrong: '오답', hit: '몬스터 처치',
    bossDefeat: '대장 처치', gate: '문 통과', heartLoss: '하트 감소', tick: '시간 임박(초침)', hurry: '시간 임박(알림)',
    levelUp: '레벨 업', tierUp: '단계 상승', examPass: '승급 시험 통과', examFail: '승급 시험 실패', star: '별 획득(0~2)', start: '판 시작', carrot: '당근 얻기', item: '당근 아이템 쓰기'
  };
  // 앱(index.html의 FX 출입구)이 쓰는 이름 → 위 효과음 묶음
  var ALIAS = {
    ok: function (t, n) {          // n = 연속으로 맞힌 수
      n = Math.max(1, +n || 1);
      run('correct', t, { pitch: Math.min(n - 1, 7) });
      if (n >= 3) run('combo', t + 0.11, Math.min(5, n - 2));
    },
    hurt: function (t) { run('wrong', t); run('heartLoss', t + 0.16); },
    boom: function (t, x) { run(x ? 'bossDefeat' : 'hit', t); },   // FX.boom(true)면 대장 처치
    coin: function (t) { run('gate', t); },
    fanfare: function (t, x) { run(x === 'tier' ? 'tierUp' : x === 'exam' ? 'examPass' : 'levelUp', t); },
    fail: function (t) { run('examFail', t); }
  };
  var APRI = { boom: 1, fanfare: 1, fail: 1 };
  function wake(name, p) {
    if (!AC || st.mute || AC.state === 'running' || AC.state === 'closed') return;
    try { var pr = AC.resume(); if (pr && pr.then) pr.then(function () { if (AC.state === 'running') playSfx(name, p, 1); }); } catch (e) {}
  }
  function playSfx(name, p, again) {
    if (ALIAS[name]) {
      ensure();
      if (!ready()) { if (!again) wake(name, p); return false; }
      if (active > (low ? MAXV / 2 : MAXV) && !APRI[name]) return false;
      try { ALIAS[name](AC.currentTime + 0.005, p); } catch (e) { return false; }
      return true;
    }
    var f = SFX[name];
    if (!f) return false;
    ensure();
    if (!ready()) { if (!again) wake(name, p); return false; }
    var now = AC.currentTime, key = name + (p == null ? '' : JSON.stringify(p));
    if (lastPlay[key] && now - lastPlay[key] < 0.035) return false;  // 같은 소리 겹침 막기
    if (active > (low ? MAXV / 2 : MAXV) && !PRIORITY[name]) return false;
    lastPlay[key] = now;
    try { run(name, now + 0.005, p); } catch (e) { return false; }
    return true;
  }

  /* ---------- 배경음 ---------- */
  var MAJ = [0, 2, 4, 5, 7, 9, 11], MIN = [0, 2, 3, 5, 7, 8, 10], LYD = [0, 2, 4, 6, 7, 9, 11], HMIN = [0, 2, 3, 5, 7, 8, 11];
  // 각 판: bpm, 으뜸음, 음계, 화음 진행(음계 도수), 드럼(k 킥, s 손뼉, h 하이햇), b 베이스(x 근음, o 옥타브 위), 멜로디 악기·밀도
  var TRACKS = {
    menu: { name: '처음 화면', bpm: 84, root: 60, sc: MAJ, prog: [0, 5, 3, 4], k: '', s: '', h: '....h.......h...', b: 'x.......x.......', lead: 'mallet', dens: 0.3, pad: 1, seed: 11, vol: 1.4 },
    1: { name: '1단계 처음이에요 (초록)', bpm: 92, root: 60, sc: MAJ, prog: [0, 4, 5, 3], k: 'x.......x.......', s: '', h: '..h...h...h...h.', b: 'x.......x...x...', lead: 'mallet', dens: 0.36, seed: 3 },
    2: { name: '2단계 동네 꼬마 학원 (파랑)', bpm: 100, root: 65, sc: MAJ, prog: [0, 5, 3, 4], k: 'x...x...x...x...', s: '....s.......s...', h: '..h...h...h...h.', b: 'x..x..x.x..x..x.', lead: 'pluck', stab: '..x...x...x...x.', dens: 0.42, seed: 7 },
    3: { name: '3단계 우리 학교 (주황)', bpm: 108, root: 67, sc: MAJ, prog: [3, 4, 2, 5], k: 'x.....x.x.......', s: '....s.......s...', h: 'h.h.h.h.h.h.h.h.', b: 'x...o...x..xo...', lead: 'bell', swing: 0.14, dens: 0.46, seed: 21 },
    4: { name: '4단계 대치동 불꽃 학원 (빨강)', bpm: 118, root: 62, sc: MIN, prog: [0, 5, 2, 6], k: 'x...x...x...x...', s: '....s.......s...', h: '..h...h...h...hh', b: 'x.xox.xox.xox.xo', lead: 'square', stab: 'x..x..x...x..x..', dens: 0.5, seed: 5 },
    5: { name: '5단계 우주 최강 수학왕 (보라)', bpm: 110, root: 63, sc: LYD, prog: [0, 1, 5, 4], k: 'x.......x.......', s: '........s.......', h: '..h...h...h...h.', b: 'x.......x..x....', lead: 'bell', arp: 1, pad: 1, dens: 0.38, seed: 13 },
    boss: { name: '승급 시험·대장전 (긴장)', bpm: 128, root: 57, sc: HMIN, prog: [0, 0, 5, 4], k: 'x..x..x...x..x..', s: '....s.......s...', h: 'hhhhhhhhhhhhhhhh', b: 'xoxoxoxoxoxoxoxo', lead: 'square', pad: 1, dens: 0.26, seed: 9, tense: 1 }
  };
  function rng(seed) { return function () { seed |= 0; seed = seed + 0x6D2B79F5 | 0; var t = Math.imul(seed ^ seed >>> 15, 1 | seed); t = t + Math.imul(t ^ t >>> 7, 61 | t) ^ t; return ((t ^ t >>> 14) >>> 0) / 4294967296; }; }
  function sn(tr, idx) { var o = Math.floor(idx / 7), d = ((idx % 7) + 7) % 7; return tr.root + o * 12 + tr.sc[d]; }
  // 8마디 멜로디: A A' B A'' 모양으로 반복·변주해 귀가 덜 피곤하게
  function genMelody(tr) {
    var R = rng(tr.seed), mel = [];
    function rhythm() { var r = []; for (var s = 0; s < 16; s++) { var p = s % 4 === 0 ? tr.dens + 0.3 : s % 2 === 0 ? tr.dens : tr.dens * 0.3; r.push(R() < p ? 1 : 0); } r[0] = 1; return r; }
    function contour() { var c = [], v = 2; for (var s = 0; s < 16; s++) { v += Math.floor(R() * 5) - 2; v = Math.max(0, Math.min(6, v)); c.push(v); } return c; }
    var A = [rhythm(), contour()], B = [rhythm(), contour()];
    var form = [[A, 0], [A, 1], [B, 0], [A, 2], [A, 0], [A, 1], [B, 1], [B, -1]];
    for (var b = 0; b < 8; b++) {
      var f = form[b], rh = f[0][0], co = f[0][1], deg = tr.prog[b % tr.prog.length], bar = [];
      for (var s = 0; s < 16; s++) {
        if (!rh[s] || (b === 7 && s > 8)) { bar.push(0); continue; }
        var idx = deg + co[s] + f[1];
        if (s % 4 === 0) { // 강박은 화음 음으로
          var best = idx, bd = 99;
          [deg, deg + 2, deg + 4, deg + 7, deg + 9].forEach(function (c) { if (Math.abs(c - idx) < bd) { bd = Math.abs(c - idx); best = c; } });
          idx = best;
        } else if (tr.sc === MAJ || tr.sc === LYD) { var dd = ((idx % 7) + 7) % 7; if (dd === 3 || dd === 6) idx += 1; } // 장조는 5음 음계 느낌으로
        if (b === 7 && s === 8) idx = deg + 7;
        bar.push(sn(tr, idx) + 12);
      }
      mel.push(bar);
    }
    return mel;
  }
  function chordOf(tr, deg) { return [sn(tr, deg), sn(tr, deg + 2), sn(tr, deg + 4)]; }

  var bg = { tr: null, id: null, mel: null, step: 0, next: 0, timer: 0, out: null };
  var LOOK = 0.3;
  function playStep(tr, s, t, o) {
    var bar = Math.floor(s / 16) % 8, i = s % 16, sd = 60 / tr.bpm / 4, deg = tr.prog[bar % tr.prog.length], ch = chordOf(tr, deg);
    var B = { bgm: 1, dest: o };
    if (tr.k[i] === 'x') kick(t, tr.tense ? 0.55 : 0.45, 140, 46, 0.24, 1, o);
    if (tr.s[i] === 's') { noise({ t: t, d: 0.09, v: 0.13, type: 'bandpass', f: 1600, q: 0.8, dest: o }); noise({ t: t + 0.012, d: 0.07, v: 0.08, type: 'bandpass', f: 2400, q: 1, dest: o }); }
    if (!low && tr.h[i] === 'h') noise({ t: t, d: 0.025, v: (i % 4 === 2 ? 0.05 : 0.03), f: 8000, dest: o });
    if (tr.b[i] === 'x' || tr.b[i] === 'o') {
      var bn = sn(tr, deg) - 24 + (tr.b[i] === 'o' ? 12 : 0);
      tone({ t: t, f: m2f(bn), d: sd * (tr.tense ? 0.9 : 1.8), v: 0.32, a: 0.006, type: 'triangle', lp: 700, lp2: 200, dest: o });
    }
    if (tr.stab && tr.stab[i] === 'x') ch.forEach(function (m) { tone({ t: t, f: m2f(m), d: sd * 1.2, v: 0.045, type: 'triangle', lp: 2400, lp2: 600, dest: o }); });
    if (!low && tr.pad && i === 0) chord(t, ch.map(function (m) { return m - 12 + (tr.tense ? 0 : 12); }), sd * 15, tr.tense ? 0.016 : 0.012, { a: sd * 4, lp: tr.tense ? 900 : 1400, lp2: 500, bgm: 1, dest: o });
    if (!low && tr.arp && i % 2 === 0) { var am = ch[(i / 2) % 3] + 24; bell({ t: t, f: m2f(am), d: 0.18, v: 0.035, r: 2, i: 0.6, bgm: 1, dest: o, echo: 0.3 }); }
    var n = bg.mel[bar][i];
    if (n) {
      var d = sd * 1.7;
      if (tr.lead === 'mallet') bell({ t: t, f: m2f(n), d: d * 1.4, v: 0.15, r: 4, i: 0.9, bgm: 1, dest: o, echo: 0.2 });
      else if (tr.lead === 'bell') bell({ t: t, f: m2f(n), d: d * 1.6, v: 0.12, r: 3.5, i: 1.2, bgm: 1, dest: o, echo: 0.3 });
      else if (tr.lead === 'pluck') tone({ t: t, f: m2f(n), d: d, v: 0.13, type: 'triangle', lp: 3500, lp2: 700, bgm: 1, dest: o, echo: 0.22 });
      else tone({ t: t, f: m2f(n), d: d, v: 0.06, type: 'square', lp: 2200, lp2: 600, bgm: 1, dest: o, echo: 0.22 });
    }
  }
  function schedule(until) {
    var tr = bg.tr, sd = 60 / tr.bpm / 4;
    while (bg.next < until) {
      var sw = (bg.step % 2) ? (tr.swing || 0) * sd : 0;
      try { playStep(tr, bg.step, bg.next + sw, bg.out); } catch (e) {}
      bg.step = (bg.step + 1) % 128; bg.next += sd;
    }
  }
  function pump() { if (bg.tr && AC && AC.state === 'running') schedule(AC.currentTime + LOOK); }
  function fadeOut(o, sec) {
    var t = AC.currentTime;
    o.gain.cancelScheduledValues(t); o.gain.setValueAtTime(o.gain.value, t); o.gain.linearRampToValueAtTime(0.0001, t + sec);
    setTimeout(function () { try { o.disconnect(); } catch (e) {} }, (sec + 2) * 1000);
  }
  // 숫자는 앱의 단계 번호 0~4 (P.tier) → 1~5단계 곡. 글자 '1'~'5', 'menu', 'boss' 는 곡 이름 그대로
  function trackId(id) {
    if (typeof id === 'number') return String(Math.max(0, Math.min(4, Math.floor(id) || 0)) + 1);
    return String(id);
  }
  function startBgm(id) {
    id = trackId(id); if (!TRACKS[id]) return false;
    var a = ensure();
    if (!a || a.state !== 'running') { pending = id; return false; }
    if (bg.id === id && bg.tr) return true;
    if (bg.out) fadeOut(bg.out, 0.6);
    var tr = TRACKS[id], o = AC.createGain();
    o.gain.setValueAtTime(0.0001, AC.currentTime); o.gain.linearRampToValueAtTime(tr.vol || 1, AC.currentTime + 0.8); o.connect(bgmBus);
    bg = { tr: tr, id: id, mel: tr._mel || (tr._mel = genMelody(tr)), step: 0, next: AC.currentTime + 0.1, timer: bg.timer, out: o };
    if (!bg.timer) bg.timer = setInterval(pump, 60);
    pump();
    return true;
  }
  function stopBgm(sec) {
    pending = null;
    if (bg.out && AC) fadeOut(bg.out, sec == null ? 0.5 : sec);
    if (bg.timer) clearInterval(bg.timer);
    bg = { tr: null, id: null, mel: null, step: 0, next: 0, timer: 0, out: null };
  }

  /* ---------- 공개 API ---------- */
  var API = {
    version: '1.2.0',
    sfx: { play: playSfx, list: function () { return Object.keys(SFX); }, aliases: function () { return Object.keys(ALIAS); }, names: NAMES_KO },
    bgm: {
      start: startBgm, stop: stopBgm,
      current: function () { return bg.id || pending; },
      list: function () { return Object.keys(TRACKS); },
      name: function (id) { id = trackId(id); return TRACKS[id] && TRACKS[id].name; }
    },
    unlock: unlock,
    state: function () { return AC ? AC.state : 'none'; },
    setVolume: function (kind, v) { st[kind === 'bgm' ? 'bgm' : 'sfx'] = Math.max(0, Math.min(1, +v || 0)); save(); applyVol(); },
    getVolume: function (kind) { return st[kind === 'bgm' ? 'bgm' : 'sfx']; },
    setMuted: function (m) { st.mute = !!m; save(); applyVol(); },
    toggleMute: function () { API.setMuted(!st.mute); return st.mute; },
    isMuted: function () { return st.mute; },
    setLowPower: function (on) { low = !!on; },
    isLowPower: function () { return low; },
    // 시험용: OfflineAudioContext 등 외부 컨텍스트로 소리를 그려 볼 때
    _attach: function (ctx) { build(ctx); unlocked = true; },
    _sfxAt: function (name, t, p) { run(name, t, p); },
    _bgmRender: function (id, seconds) {
      var tr = TRACKS[id], o = AC.createGain(); o.gain.value = tr.vol || 1; o.connect(bgmBus);
      bg = { tr: tr, id: id, mel: genMelody(tr), step: 0, next: 0.05, timer: 0, out: o };
      schedule(seconds); bg = { tr: null, id: null, mel: null, step: 0, next: 0, timer: 0, out: null };
    }
  };
  W.HongAudio = API;
  // 짧은 이름(sfx, bgm)은 앱에 같은 이름 변수가 없을 때만 만든다(id='sfx' 같은 요소 이름은 덮어씀)
  function free(n) { return !W[n] || (W.Element && W[n] instanceof W.Element); }
  if (free('sfx')) W.sfx = API.sfx;
  if (free('bgm')) W.bgm = API.bgm;
})(window);
