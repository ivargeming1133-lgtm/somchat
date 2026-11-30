/* Soomali_Chat Splash: logo + animation qurux badan (sida Samsung) + hees yar + cod
   Ku dar somchat.html ka hor </body>: <script src="splash.js"></script>
   Login kadib: window.somchatSplash()  */
(function () {
  var CFG = {
    logoUrl: 'logo-512.png',
    text: 'Welcome to Soomali_Chat',
    voiceText: 'Welcome to Somali chat',
    voiceGender: 'male',          // 'male' = nin, 'female' = naag
    subText: 'Chat • Share • Connect',
    music: true,                  // hees yar (la sameeyay koodka, fayl looma baahna)
    audioUrl: 'welcome.mp3',                 // MP3 adiga kaa duubay (ikhtiyaari)
    duration: 6500,
    oncePerSession: true
  };
  var KEY = 'somchat_splash';

  var css = '\
#sc-splash{position:fixed;inset:0;z-index:99999;display:flex;align-items:center;justify-content:center;flex-direction:column;\
background:radial-gradient(circle at 50% 42%,#0b3bd6 0%,#061a63 50%,#020726 100%);color:#fff;font-family:Roboto,Arial,sans-serif;overflow:hidden;transition:opacity .8s ease}\
#sc-splash.sc-out{opacity:0}\
.sc-rays{position:absolute;left:50%;top:42%;width:230vmax;height:230vmax;margin:-115vmax 0 0 -115vmax;opacity:0;\
background:repeating-conic-gradient(from 0deg,rgba(56,189,248,.20) 0deg 6deg,transparent 6deg 18deg);\
-webkit-mask-image:radial-gradient(circle,#000 0%,transparent 45%);mask-image:radial-gradient(circle,#000 0%,transparent 45%)}\
#sc-splash.sc-play .sc-rays{animation:sc-rayin 1.2s ease .2s forwards,sc-spin 24s linear infinite}\
@keyframes sc-rayin{to{opacity:1}}\
@keyframes sc-spin{to{transform:rotate(360deg)}}\
.sc-streak{position:absolute;left:-60%;width:160%;height:3px;border-radius:3px;opacity:0;\
background:linear-gradient(90deg,transparent,#38bdf8,#fff,#38bdf8,transparent);filter:blur(1px);transform:rotate(-18deg)}\
#sc-splash.sc-play .sc-streak{animation:sc-streak 1.6s ease-out forwards}\
@keyframes sc-streak{0%{transform:translateX(-40%) rotate(-18deg);opacity:0}30%{opacity:1}100%{transform:translateX(60%) rotate(-18deg);opacity:0}}\
.sc-spark{position:absolute;border-radius:50%;background:#fff;box-shadow:0 0 10px 2px rgba(125,211,252,.9);opacity:0}\
#sc-splash.sc-play .sc-spark{animation:sc-twinkle 2.2s ease-in-out infinite}\
@keyframes sc-twinkle{0%,100%{opacity:0;transform:scale(.3)}50%{opacity:1;transform:scale(1.2)}}\
.sc-center{position:relative;display:flex;flex-direction:column;align-items:center;text-align:center;padding:0 22px}\
.sc-stage{position:relative;width:min(66vw,290px);aspect-ratio:1/1}\
.sc-ring{position:absolute;inset:0;border-radius:50%;border:3px solid rgba(125,211,252,.7);opacity:0}\
#sc-splash.sc-play .sc-ring{animation:sc-pulse 2s ease-out infinite}\
#sc-splash.sc-play .sc-ring.r2{animation-delay:.7s}\
#sc-splash.sc-play .sc-ring.r3{animation-delay:1.4s}\
@keyframes sc-pulse{0%{transform:scale(.9);opacity:.9}100%{transform:scale(2.3);opacity:0}}\
.sc-logobox{position:absolute;inset:0;border-radius:22%;overflow:hidden;background:#0a2a9c;opacity:0;transform:scale(.2) rotate(-25deg);\
box-shadow:0 0 60px rgba(56,189,248,.65)}\
#sc-splash.sc-play .sc-logobox{animation:sc-pop 1.1s cubic-bezier(.2,1.3,.35,1) .35s forwards,sc-glow 2.4s ease-in-out 1.5s infinite}\
@keyframes sc-pop{to{opacity:1;transform:scale(1) rotate(0)}}\
@keyframes sc-glow{50%{box-shadow:0 0 110px rgba(56,189,248,1)}}\
.sc-img{width:100%;height:100%;display:block;object-fit:cover}\
.sc-shine{position:absolute;top:-10%;left:-80%;width:45%;height:120%;background:linear-gradient(100deg,transparent,rgba(255,255,255,.9),transparent);transform:skewX(-20deg)}\
#sc-splash.sc-play .sc-shine{animation:sc-sweep 1.4s ease-in-out 1.3s 3}\
@keyframes sc-sweep{0%{left:-80%}100%{left:150%}}\
.sc-title{margin-top:36px;font-size:30px;font-weight:800;letter-spacing:.5px;display:flex;flex-wrap:wrap;justify-content:center;min-height:40px;text-shadow:0 0 18px rgba(56,189,248,.8)}\
.sc-title span{display:inline-block;opacity:0;transform:translateY(26px) scale(.5);filter:blur(6px)}\
#sc-splash.sc-play .sc-title span{animation:sc-letter .6s cubic-bezier(.2,1.4,.4,1) forwards}\
@keyframes sc-letter{to{opacity:1;transform:none;filter:blur(0)}}\
.sc-sub{margin-top:12px;font-size:16px;opacity:0;letter-spacing:2px;color:#bae6fd}\
#sc-splash.sc-play .sc-sub{animation:sc-fade 1.2s ease 3s forwards}\
@keyframes sc-fade{to{opacity:.95}}\
.sc-start{margin-top:42px;padding:15px 34px;border:0;border-radius:40px;background:#fff;color:#1d4ed8;font-size:18px;font-weight:700;\
box-shadow:0 8px 24px rgba(0,0,0,.4);animation:sc-beat 1.4s ease-in-out infinite}\
@keyframes sc-beat{50%{transform:scale(1.06)}}\
.sc-skip{position:absolute;top:18px;right:18px;background:rgba(255,255,255,.18);color:#fff;border:0;border-radius:20px;padding:8px 16px;font-size:14px;z-index:2}\
';

  var finished = false, root, timer, actx;

  /* ---- HEES YAR (Web Audio): arpeggio + shimmer ---- */
  function playMelody() {
    try {
      var AC = window.AudioContext || window.webkitAudioContext;
      if (!AC) return;
      actx = new AC();
      var master = actx.createGain();
      master.gain.value = 0.16;
      master.connect(actx.destination);
      var t0 = actx.currentTime + 0.05;
      function note(freq, start, dur, type, vol) {
        var o = actx.createOscillator(), g = actx.createGain();
        o.type = type || 'sine';
        o.frequency.value = freq;
        g.gain.setValueAtTime(0, t0 + start);
        g.gain.linearRampToValueAtTime(vol || 0.6, t0 + start + 0.03);
        g.gain.exponentialRampToValueAtTime(0.001, t0 + start + dur);
        o.connect(g); g.connect(master);
        o.start(t0 + start); o.stop(t0 + start + dur + 0.05);
      }
      // pad hoose (chord C-E-G)
      [130.81, 164.81, 196.0].forEach(function (f) { note(f, 0, 3.6, 'triangle', 0.35); });
      // arpeggio kor u socda (C major pentatonic)
      var seq = [523.25, 659.25, 783.99, 987.77, 1046.5, 1318.5];
      seq.forEach(function (f, i) { note(f, 0.15 + i * 0.16, 1.1, 'sine', 0.5); });
      // dhammaad: chord iftiin ah
      [1046.5, 1318.5, 1567.98].forEach(function (f) { note(f, 1.5, 2.4, 'sine', 0.35); });
      // shimmer yar
      for (var k = 0; k < 6; k++) note(1760 + k * 220, 1.7 + k * 0.12, 0.7, 'sine', 0.12);
    } catch (e) {}
  }

  function pickVoice() {
    var list = window.speechSynthesis ? speechSynthesis.getVoices() : [], en = [], i;
    for (i = 0; i < list.length; i++) if (/^en[-_]/i.test(list[i].lang)) en.push(list[i]);
    if (!en.length) return null;
    var male = CFG.voiceGender === 'male';
    var best = null, bestScore = -1;
    en.forEach(function (v) {
      var n = v.name, sc = 0;
      if (/natural|neural|online|google|enhanced|premium/i.test(n)) sc += 6;   // codadka tayada fiican
      if (/en[-_]us/i.test(v.lang)) sc += 2;
      if (/en[-_](gb|au)/i.test(v.lang)) sc += 1;
      var isF = /female|woman|zira|samantha|susan|karen|aria|jenny|hazel|libby|sonia|#female/i.test(n);
      var isM = !isF && /male|david|mark|daniel|george|guy|alex|james|ryan|brian|#male/i.test(n);
      if (male && isM) sc += 4;
      if (!male && isF) sc += 4;
      if (v.localService === false) sc += 1;
      if (sc > bestScore) { bestScore = sc; best = v; }
    });
    return best;
  }

  function speak() {
    try {
      if (CFG.audioUrl) { var au = new Audio(CFG.audioUrl); au.volume = 1; au.play(); return; }
      if (!window.speechSynthesis) return;
      speechSynthesis.cancel();
      var u = new SpeechSynthesisUtterance(CFG.voiceText), v = pickVoice();
      if (v) { u.voice = v; u.lang = v.lang; } else { u.lang = 'en-US'; }
      u.rate = 0.95;
      u.pitch = CFG.voiceGender === 'male' ? 0.9 : 1.05;
      u.volume = 1;
      speechSynthesis.speak(u);
    } catch (e) {}
  }

  function finish() {
    if (finished) return;
    finished = true;
    clearTimeout(timer);
    try { sessionStorage.setItem(KEY, '1'); } catch (e) {}
    try { speechSynthesis.cancel(); } catch (e) {}
    try { if (actx) actx.close(); } catch (e) {}
    var r = root;
    r.classList.add('sc-out');
    setTimeout(function () {
      if (r.parentNode) r.parentNode.removeChild(r);
      document.documentElement.style.overflow = '';
    }, 850);
  }

  function play() {
    root.classList.add('sc-play');
    var btn = root.querySelector('.sc-start');
    if (btn) btn.style.display = 'none';
    if (CFG.music) playMelody();
    setTimeout(speak, 900);   // codka wuxuu ka dhex maqlaa heesta
    timer = setTimeout(finish, CFG.duration);
  }

  function build() {
    if (!document.getElementById('sc-style')) {
      var st = document.createElement('style');
      st.id = 'sc-style'; st.textContent = css;
      document.head.appendChild(st);
    }
    document.documentElement.style.overflow = 'hidden';
    finished = false;
    root = document.createElement('div');
    root.id = 'sc-splash';

    var rays = document.createElement('div'); rays.className = 'sc-rays'; root.appendChild(rays);

    var i, e;
    for (i = 0; i < 3; i++) {
      e = document.createElement('div'); e.className = 'sc-streak';
      e.style.top = (22 + i * 24) + '%';
      e.style.animationDelay = (0.15 + i * 0.35) + 's';
      root.appendChild(e);
    }
    for (i = 0; i < 22; i++) {
      e = document.createElement('div'); e.className = 'sc-spark';
      var s = 2 + Math.random() * 4;
      e.style.cssText = 'width:' + s + 'px;height:' + s + 'px;left:' + Math.random() * 100 + '%;top:' + Math.random() * 100 + '%;animation-delay:' + (Math.random() * 3) + 's';
      root.appendChild(e);
    }

    var center = document.createElement('div');
    center.className = 'sc-center';
    center.innerHTML =
      '<div class="sc-stage"><div class="sc-ring"></div><div class="sc-ring r2"></div><div class="sc-ring r3"></div>' +
      '<div class="sc-logobox"><img class="sc-img" alt="Soomali_Chat"><div class="sc-shine"></div></div></div>' +
      '<div class="sc-title"></div><div class="sc-sub"></div>';
    root.appendChild(center);

    var img = center.querySelector('.sc-img');
    img.onerror = function () { img.style.display = 'none'; };
    img.src = CFG.logoUrl;

    var title = center.querySelector('.sc-title');
    CFG.text.split('').forEach(function (c, idx) {
      var sp = document.createElement('span');
      sp.textContent = c === ' ' ? ' ' : c;
      sp.style.animationDelay = (1.3 + idx * 0.07) + 's';
      title.appendChild(sp);
    });
    center.querySelector('.sc-sub').textContent = CFG.subText;

    var start = document.createElement('button');
    start.className = 'sc-start';
    start.textContent = 'Taabo si aad u gasho';
    start.onclick = play;
    center.appendChild(start);

    var skip = document.createElement('button');
    skip.className = 'sc-skip';
    skip.textContent = 'Ka bood';
    skip.onclick = finish;
    root.appendChild(skip);

    document.body.appendChild(root);
    try { if (window.speechSynthesis) speechSynthesis.getVoices(); } catch (e2) {}
  }

  function show(force) {
    if (!force) {
      try { if (CFG.oncePerSession && sessionStorage.getItem(KEY)) return; } catch (e) {}
    }
    if (document.getElementById('sc-splash')) return;
    build();
  }

  window.somchatSplash = function () { show(true); };

  if (document.body) show(false);
  else document.addEventListener('DOMContentLoaded', function () { show(false); });
})();
