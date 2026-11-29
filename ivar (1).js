/* Som_Chat Splash: logo + iftiin (sida Samsung) + cod
   Ku dar index/somchat.html: <script src="splash.js"></script> (ka hor </body>)
   Marka la galo (login): window.somchatSplash() */
(function () {
  var CFG = {
    logoUrl: 'logo-512.png',
    text: 'Welcome to Soomali_Chat',
    voiceText: 'Welcome to Somali chat',
    voiceGender: 'male',               // 'male' = nin, 'female' = naag
    subText: 'Chat • Share • Connect',
    audioUrl: '',
    videoUrl: '',
    duration: 5200,
    oncePerSession: true
  };
  var KEY = 'somchat_splash';

  var css = '\
#sc-splash{position:fixed;inset:0;z-index:99999;display:flex;align-items:center;justify-content:center;flex-direction:column;\
background:radial-gradient(circle at 50% 40%,#0a2a9c 0%,#04124f 55%,#020726 100%);color:#fff;font-family:Roboto,Arial,sans-serif;overflow:hidden;transition:opacity .7s ease}\
#sc-splash.sc-out{opacity:0}\
.sc-center{position:relative;display:flex;flex-direction:column;align-items:center;text-align:center;padding:0 24px}\
.sc-logobox{position:relative;width:min(68vw,300px);aspect-ratio:1/1;border-radius:22%;overflow:hidden;background:#0a2a9c;\
box-shadow:0 0 50px rgba(56,189,248,.55);animation:sc-pop 1s cubic-bezier(.2,1.2,.4,1) both,sc-glow 2.2s ease-in-out 1s infinite}\
.sc-img{width:100%;height:100%;display:block;object-fit:cover}\
.sc-shine{position:absolute;top:-10%;left:-70%;width:45%;height:120%;background:linear-gradient(100deg,transparent,rgba(255,255,255,.85),transparent);transform:skewX(-20deg);opacity:0}\
#sc-splash.sc-play .sc-shine{animation:sc-sweep 1.3s ease-in-out .6s 3}\
@keyframes sc-sweep{0%{left:-70%;opacity:1}100%{left:140%;opacity:1}}\
@keyframes sc-pop{0%{transform:scale(.3);opacity:0}100%{transform:scale(1);opacity:1}}\
@keyframes sc-glow{50%{box-shadow:0 0 90px rgba(56,189,248,.95)}}\
.sc-line{position:absolute;left:0;right:0;top:50%;height:3px;background:linear-gradient(90deg,transparent,#38bdf8,#fff,#38bdf8,transparent);transform:scaleX(0);opacity:0;filter:blur(.5px)}\
#sc-splash.sc-play .sc-line{animation:sc-lineanim 1.8s ease-out .1s 1}\
@keyframes sc-lineanim{0%{transform:scaleX(0);opacity:1}60%{transform:scaleX(1);opacity:1}100%{transform:scaleX(1);opacity:0}}\
.sc-title{margin-top:34px;font-size:30px;font-weight:800;letter-spacing:.5px;display:flex;flex-wrap:wrap;justify-content:center;min-height:40px}\
.sc-title span{display:inline-block;opacity:0;transform:translateY(24px) scale(.6)}\
#sc-splash.sc-play .sc-title span{animation:sc-letter .55s cubic-bezier(.2,1.4,.4,1) forwards}\
@keyframes sc-letter{to{opacity:1;transform:none}}\
.sc-sub{margin-top:10px;font-size:16px;opacity:0;letter-spacing:1px;color:#bae6fd}\
#sc-splash.sc-play .sc-sub{animation:sc-fade 1s ease 2s forwards}\
@keyframes sc-fade{to{opacity:.95}}\
.sc-start{margin-top:40px;padding:15px 34px;border:0;border-radius:40px;background:#fff;color:#1d4ed8;font-size:18px;font-weight:700;\
box-shadow:0 8px 24px rgba(0,0,0,.35);animation:sc-beat 1.4s ease-in-out infinite}\
@keyframes sc-beat{50%{transform:scale(1.06)}}\
.sc-skip{position:absolute;top:18px;right:18px;background:rgba(255,255,255,.18);color:#fff;border:0;border-radius:20px;padding:8px 16px;font-size:14px}\
#sc-splash video{position:absolute;inset:0;width:100%;height:100%;object-fit:cover}\
';

  var finished = false;
  var root, timer;

  function pickVoice() {
    var list = window.speechSynthesis ? speechSynthesis.getVoices() : [];
    var en = [];
    for (var i = 0; i < list.length; i++) if (/^en[-_]/i.test(list[i].lang)) en.push(list[i]);
    var re = CFG.voiceGender === 'male'
      ? /male|man|david|mark|daniel|george|guy|alex|james|#male/i
      : /female|woman|zira|samantha|susan|karen|aria|jenny|hazel|#female/i;
    var bad = CFG.voiceGender === 'male' ? /female|woman/i : /(^|[^e])male|\bman\b/i;
    for (var j = 0; j < en.length; j++) if (re.test(en[j].name) && !bad.test(en[j].name)) return en[j];
    return en.length ? en[0] : null;
  }

  function speak() {
    try {
      if (CFG.audioUrl) { new Audio(CFG.audioUrl).play(); return; }
      if (!window.speechSynthesis) return;
      speechSynthesis.cancel();
      var u = new SpeechSynthesisUtterance(CFG.voiceText);
      var v = pickVoice();
      if (v) { u.voice = v; u.lang = v.lang; } else { u.lang = 'en-US'; }
      u.rate = CFG.voiceGender === 'male' ? 0.85 : 0.92;
      u.pitch = CFG.voiceGender === 'male' ? 0.5 : 1.3;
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
    var r = root;
    r.classList.add('sc-out');
    setTimeout(function () {
      if (r.parentNode) r.parentNode.removeChild(r);
      document.documentElement.style.overflow = '';
    }, 750);
  }

  function play() {
    root.classList.add('sc-play');
    var btn = root.querySelector('.sc-start');
    if (btn) btn.style.display = 'none';
    speak();
    if (CFG.videoUrl) {
      var vid = document.createElement('video');
      vid.src = CFG.videoUrl; vid.playsInline = true; vid.autoplay = true;
      vid.onended = finish; vid.onerror = function () { timer = setTimeout(finish, CFG.duration); };
      root.insertBefore(vid, root.firstChild);
      vid.play().catch(function () {});
    } else {
      timer = setTimeout(finish, CFG.duration);
    }
  }

  function build() {
    if (!document.getElementById('sc-style')) {
      var style = document.createElement('style');
      style.id = 'sc-style';
      style.textContent = css;
      document.head.appendChild(style);
    }
    document.documentElement.style.overflow = 'hidden';
    finished = false;
    root = document.createElement('div');
    root.id = 'sc-splash';

    var line = document.createElement('div');
    line.className = 'sc-line';
    root.appendChild(line);

    var center = document.createElement('div');
    center.className = 'sc-center';
    center.innerHTML =
      '<div class="sc-logobox"><img class="sc-img" alt="Som_Chat"><div class="sc-shine"></div></div>' +
      '<div class="sc-title"></div><div class="sc-sub"></div>';
    root.appendChild(center);

    var img = center.querySelector('.sc-img');
    img.onerror = function () { img.style.display = 'none'; };
    img.src = CFG.logoUrl;

    var title = center.querySelector('.sc-title');
    CFG.text.split('').forEach(function (c, idx) {
      var sp = document.createElement('span');
      sp.textContent = c === ' ' ? ' ' : c;
      sp.style.animationDelay = (0.5 + idx * 0.07) + 's';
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
    try { if (window.speechSynthesis) speechSynthesis.getVoices(); } catch (e) {}
  }

  function show(force) {
    if (!force) {
      try { if (CFG.oncePerSession && sessionStorage.getItem(KEY)) return; } catch (e) {}
    }
    if (document.getElementById('sc-splash')) return;
    build();
  }

  // Ka wac marka login-ku guuleysto: somchatSplash()
  window.somchatSplash = function () { show(true); };

  if (document.body) show(false);
  else document.addEventListener('DOMContentLoaded', function () { show(false); });
})();
