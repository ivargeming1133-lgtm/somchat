/* Somchat Splash: shaashad soo dhaweyn ah (cod + animation)
   Isticmaal: ku dar <script src="splash.js"></script> index.html (ka hor </body>) */
(function () {
  var CFG = {
    text: 'Welcome to Somjad Mafian',        // qoraalka shaashadda
    voiceText: 'Welcome to Somjad Mafian', // waxa codka lagu dhawaaqayo
    subText: 'Ku soo dhawaaw',         // qoraalka yar
    audioUrl: '',                      // haddii aad rabto MP3 adiga kaa duubay, ku qor linkiga halkan
    videoUrl: '',                      // haddii aad rabto video dhab ah (mp4), ku qor linkiga halkan
    duration: 4800,                    // muddada (ms) haddii video aan la isticmaalin
    oncePerSession: true               // hal mar kaliya marka app-ka la furo
  };

  try {
    if (CFG.oncePerSession && sessionStorage.getItem('somchat_splash')) return;
  } catch (e) {}

  var css = '\
#sc-splash{position:fixed;inset:0;z-index:99999;display:flex;align-items:center;justify-content:center;flex-direction:column;\
background:linear-gradient(160deg,#0b3fd1 0%,#2563eb 50%,#38bdf8 100%);color:#fff;font-family:Roboto,Arial,sans-serif;overflow:hidden;transition:opacity .7s ease}\
#sc-splash.sc-out{opacity:0}\
.sc-bubble{position:absolute;bottom:-80px;border-radius:50%;background:rgba(255,255,255,.14);animation:sc-rise linear infinite}\
@keyframes sc-rise{to{transform:translateY(-120vh) scale(1.3);opacity:0}}\
.sc-center{position:relative;display:flex;flex-direction:column;align-items:center;text-align:center;padding:0 24px}\
.sc-logo{width:120px;height:120px;border-radius:50%;background:#fff;display:flex;align-items:center;justify-content:center;\
box-shadow:0 10px 40px rgba(0,0,0,.3);animation:sc-pop .9s cubic-bezier(.2,1.4,.4,1) both}\
.sc-logo svg{width:64px;height:64px}\
.sc-ring{position:absolute;top:0;left:50%;margin-left:-60px;width:120px;height:120px;border-radius:50%;border:3px solid rgba(255,255,255,.6);opacity:0}\
#sc-splash.sc-play .sc-ring{animation:sc-pulse 1.6s ease-out infinite}\
#sc-splash.sc-play .sc-ring.r2{animation-delay:.5s}\
@keyframes sc-pulse{0%{transform:scale(1);opacity:.8}100%{transform:scale(2.4);opacity:0}}\
@keyframes sc-pop{0%{transform:scale(0) rotate(-30deg)}100%{transform:scale(1) rotate(0)}}\
.sc-title{margin-top:34px;font-size:34px;font-weight:800;letter-spacing:.5px;display:flex;flex-wrap:wrap;justify-content:center;min-height:44px}\
.sc-title span{display:inline-block;opacity:0;transform:translateY(24px) scale(.6)}\
#sc-splash.sc-play .sc-title span{animation:sc-letter .55s cubic-bezier(.2,1.4,.4,1) forwards}\
@keyframes sc-letter{to{opacity:1;transform:none}}\
.sc-sub{margin-top:10px;font-size:17px;opacity:0;letter-spacing:1px}\
#sc-splash.sc-play .sc-sub{animation:sc-fade 1s ease 1.6s forwards}\
@keyframes sc-fade{to{opacity:.9}}\
.sc-start{margin-top:46px;padding:15px 34px;border:0;border-radius:40px;background:#fff;color:#1d4ed8;font-size:18px;font-weight:700;\
box-shadow:0 8px 24px rgba(0,0,0,.25);animation:sc-beat 1.4s ease-in-out infinite}\
@keyframes sc-beat{50%{transform:scale(1.06)}}\
.sc-skip{position:absolute;top:18px;right:18px;background:rgba(255,255,255,.2);color:#fff;border:0;border-radius:20px;padding:8px 16px;font-size:14px}\
#sc-splash video{position:absolute;inset:0;width:100%;height:100%;object-fit:cover}\
';
  var style = document.createElement('style');
  style.textContent = css;

  var finished = false;
  var root, timer;

  function pickVoice() {
    var list = window.speechSynthesis ? speechSynthesis.getVoices() : [];
    for (var i = 0; i < list.length; i++) if (/^en[-_]/i.test(list[i].lang)) return list[i];
    return null;
  }

  function speak() {
    try {
      if (CFG.audioUrl) { new Audio(CFG.audioUrl).play(); return; }
      if (!window.speechSynthesis) return;
      speechSynthesis.cancel();
      var u = new SpeechSynthesisUtterance(CFG.voiceText);
      var v = pickVoice();
      if (v) { u.voice = v; u.lang = v.lang; } else { u.lang = 'en-US'; }
      u.rate = 0.9; u.pitch = 1; u.volume = 1;
      speechSynthesis.speak(u);
    } catch (e) {}
  }

  function finish() {
    if (finished) return;
    finished = true;
    clearTimeout(timer);
    try { sessionStorage.setItem('somchat_splash', '1'); } catch (e) {}
    try { speechSynthesis.cancel(); } catch (e) {}
    root.classList.add('sc-out');
    setTimeout(function () {
      if (root.parentNode) root.parentNode.removeChild(root);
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
    document.head.appendChild(style);
    document.documentElement.style.overflow = 'hidden';
    root = document.createElement('div');
    root.id = 'sc-splash';

    var i, b;
    for (i = 0; i < 14; i++) {
      b = document.createElement('div');
      b.className = 'sc-bubble';
      var s = 20 + Math.random() * 70;
      b.style.cssText = 'width:' + s + 'px;height:' + s + 'px;left:' + Math.random() * 100 + '%;' +
        'animation-duration:' + (6 + Math.random() * 8) + 's;animation-delay:' + (Math.random() * 5) + 's';
      root.appendChild(b);
    }

    var center = document.createElement('div');
    center.className = 'sc-center';
    center.innerHTML =
      '<div style="position:relative;width:120px;height:120px"><div class="sc-ring"></div><div class="sc-ring r2"></div>' +
      '<div class="sc-logo"><svg viewBox="0 0 24 24" fill="#2563eb"><path d="M4 3h16a2 2 0 0 1 2 2v11a2 2 0 0 1-2 2H9l-5 4v-4H4a2 2 0 0 1-2-2V5a2 2 0 0 1 2-2z"/></svg></div></div>' +
      '<div class="sc-title"></div><div class="sc-sub"></div>';
    root.appendChild(center);

    var title = center.querySelector('.sc-title');
    var chars = CFG.text.split('');
    chars.forEach(function (c, idx) {
      var sp = document.createElement('span');
      sp.textContent = c === ' ' ? '\u00A0' : c;
      sp.style.animationDelay = (0.4 + idx * 0.07) + 's';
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

  if (document.body) build();
  else document.addEventListener('DOMContentLoaded', build);
})();
