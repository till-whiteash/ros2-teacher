(() => {
  'use strict';
  const $ = (s, r = document) => r.querySelector(s), main = $('#main');
  const esc = s => String(s).replace(/&/g, '&amp;').replace(/</g, '&lt;').replace(/>/g, '&gt;');
  const KEY = 'ros2-teacher-v1', DAY = 864e5, GAPS = [0, 1, 3, 7];   // days until a missed question comes back

  /* ---------- saved progress ---------- */
  // done: {lessonId: best first-try score}, miss: {"lesson:question": {box, due}}, last: lesson id
  let S = { done: {}, miss: {}, last: null }, canSave = true;
  try { const o = JSON.parse(localStorage.getItem(KEY)); if (o && o.done && o.miss) S = o; } catch (e) { canSave = false; }
  const save = () => { try { localStorage.setItem(KEY, JSON.stringify(S)); } catch (e) { canSave = false; } side(); };
  const byId = id => LESSONS.find(l => l.id === id);
  const getQ = k => { const [l, i] = k.split(':'), L = byId(l); return L && L.quiz[+i] ? { k, L, q: L.quiz[+i] } : null; };
  const due = () => Object.keys(S.miss).filter(k => S.miss[k].due <= Date.now() && getQ(k));
  const shuffle = a => { a = a.slice(); for (let i = a.length - 1; i > 0; i--) { const j = Math.floor(Math.random() * (i + 1)); [a[i], a[j]] = [a[j], a[i]]; } return a; };

  function record(k, clean, review) {
    const m = S.miss[k];
    if (!clean) S.miss[k] = { box: 0, due: Date.now() };                       // missed: due straight away
    else if (m && review) { const b = m.box + 1; if (b >= GAPS.length) delete S.miss[k]; else S.miss[k] = { box: b, due: Date.now() + GAPS[b] * DAY }; }
    save();
  }

  /* ---------- lesson list ---------- */
  function side() {
    const n = due().length, d = LESSONS.filter(l => l.id in S.done).length, cur = location.hash.slice(2);
    $('#side').innerHTML = `<a class="home" href="#/">ROS 2 Teacher</a><p class="prog">${d} of ${LESSONS.length} quizzes finished</p><ol>` +
      LESSONS.map((l, i) => `<li class="${l.id in S.done ? 'done' : ''}"><a href="#/${l.id}" ${cur === l.id ? 'aria-current="page"' : ''}><span class="dot">${l.id in S.done ? '✓' : i + 1}</span>${esc(l.title)}</a></li>`).join('') +
      `</ol><a class="rev" href="#/review"><span>Review missed questions</span><span>${n}</span></a>`;
    $('#dueTop').textContent = n ? `Review ${n}` : 'Review';
  }

  /* ---------- pieces ---------- */
  const TAGS = { docs: 'From the official docs. Not run on this laptop.', gui: 'The command starts here. The window itself was not checked.' };
  function step(s) {
    let h = `<li><p>${s.t}</p>`;
    if (s.cmd) h += `<div class="term"><div class="top"><span>${esc(s.term || 'Terminal')}</span><button class="copy">Copy</button></div><pre class="cmd">${esc(s.cmd).replace(/[^\s]+/g, w => `<span>${w}</span>`)}</pre>${s.out ? `<pre class="out" tabindex="0" aria-label="Expected output">${esc(s.out)}</pre>` : ''}</div>`;
    if (s.s) h += `<span class="tag">${TAGS[s.s]}</span>`;
    if (s.code) h += `<div class="term"><div class="top"><span>${esc(s.file)}</span><button class="copy">Copy</button></div><pre tabindex="0" aria-label="${esc(s.file)}">${esc(CODE[s.code] || s.code)}</pre></div>`;
    if (s.note) h += `<p class="note">${s.note}</p>`;
    return h + '</li>';
  }

  function lesson(L) {
    const i = LESSONS.indexOf(L), next = LESSONS[i + 1], prev = LESSONS[i - 1]; S.last = L.id; save();
    main.innerHTML = `<h1>${esc(L.title)}</h1><p class="goal">${esc(L.goal)}</p>` + L.why.map(p => `<p>${p}</p>`).join('') +
      (L.video ? `<figure><video controls playsinline preload="metadata" poster="videos/${L.video}.jpg" src="videos/${L.video}.mp4"></video><figcaption>Script and animation code written by ChatGPT (GPT-6.3 Astra), turned into a video on this laptop with a Windows computer voice.</figcaption></figure>` : '') +
      `<figure class="dia">${L.diagram}</figure>` +
      `<h2>Do it, step by step</h2><ol class="steps">${L.steps.map(step).join('')}</ol>` +
      (L.extra ? `<details><summary>${esc(L.extra.title)}</summary><p>${L.extra.intro}</p><ol class="steps">${L.extra.steps.map(step).join('')}</ol></details>` : '') +
      `<h2>Common mistakes</h2><dl>${L.mistakes.map(m => `<dt>${m[0]}</dt><dd>${m[1]}</dd>`).join('')}</dl>` +
      `<h2 id="quiz">Quiz</h2><p>${L.quiz.length} questions. A wrong answer gives you a hint and a second try. ${L.id in S.done ? `Your best so far: ${S.done[L.id]} of ${L.quiz.length} on the first try.` : ''}</p><div class="quiz"></div>` +
      (L.after ? `<p style="margin-top:28px">${L.after}</p>` : '') +
      `<div class="pager">${prev ? `<a class="btn alt" href="#/${prev.id}">Back: ${esc(prev.title)}</a>` : '<span></span>'}${next ? `<a class="btn" href="#/${next.id}">Next: ${esc(next.title)}</a>` : '<a class="btn" href="#/review">Review missed questions</a>'}</div>`;
    const v = $('video', main); if (v) v.addEventListener('error', () => { v.outerHTML = '<p class="fb bad">The video file is missing. It should be in the videos folder.</p>'; });
    runQuiz($('.quiz', main), L.quiz.map((q, n) => getQ(L.id + ':' + n)), false, (score, box) => {
      S.done[L.id] = Math.max(S.done[L.id] || 0, score); save();
      if (next) { const a = document.createElement('a'); a.className = 'btn'; a.href = '#/' + next.id; a.textContent = 'Next lesson'; $('.row', box).prepend(a); }
    });
  }

  /* ---------- quiz ---------- */
  function runQuiz(box, items, review, onEnd) {
    let n = 0, clean = 0; const marks = [];
    const say = t => { $('#live').textContent = t; };
    function show(focus) {
      const { q, L, k } = items[n]; let tries = 0, hinted = false, over = false;
      const opts = q.o ? shuffle(q.o) : null;
      box.innerHTML = `<div class="qhead"><span>${esc(q.a)}${review ? ' · ' + esc(L.title) : ''}</span><span>${n + 1} of ${items.length}</span></div>
        <div class="pips" aria-hidden="true">${items.map((_, i) => `<i class="${i === n ? 'now' : marks[i] === 1 ? 'ok' : marks[i] === 0 ? 'no' : ''}"></i>`).join('')}</div>
        <p class="q" tabindex="-1">${q.q}</p>${q.code ? `<pre class="code">${esc(q.code)}</pre>` : ''}
        ${opts ? opts.map((o, i) => `<button class="opt" data-i="${i}"><span class="k">${i + 1}</span><span>${o[0]}</span></button>`).join('')
          : `<form class="fill"><input aria-label="Your answer" autocomplete="off" autocapitalize="off" autocorrect="off" spellcheck="false" placeholder="Type the missing part"><button class="btn">Check</button></form>`}
        <div class="after"></div><div class="row"><button class="btn alt hint">Show a hint</button></div>`;
      if (focus) $('.q', box).focus({ preventScroll: true });
      const after = $('.after', box);
      const hint = () => { hinted = true; const b = $('.hint', box); if (b) b.remove(); };
      $('.hint', box).onclick = () => { hint(); after.innerHTML = `<div class="fb"><p><b>Hint.</b> ${q.hint}</p></div>`; say('Hint shown'); };

      function finish(right) {
        over = true; const ok = right && tries === 1 && !hinted; marks[n] = ok ? 1 : 0; if (ok) clean++;
        hint(); record(k, ok, review);
        if (opts) box.querySelectorAll('.opt').forEach((b, i) => {
          b.setAttribute('aria-disabled', 'true'); if (opts[i][2]) b.classList.add('good');
          if (!$('.why', b)) b.insertAdjacentHTML('beforeend', `<span class="why">${opts[i][1]}</span>`);
        });
        const lead = right ? (ok ? 'Right.' : 'Right, with some help. This one will come back.') : 'Not this time. This one will come back.';
        after.innerHTML = `<div class="fb ${right ? 'good' : 'bad'}"><p><b>${lead}</b>${opts ? '' : ` The answer is <code>${esc(q.text[0])}</code>. ${q.why}`}</p></div>`;
        const b = document.createElement('button'); b.className = 'btn next'; b.textContent = n + 1 < items.length ? 'Next question' : 'See how it went';
        b.onclick = () => { n++; n < items.length ? show(true) : end(); }; $('.row', box).append(b); b.focus({ preventScroll: true }); say(lead);
      }
      function wrongOnce(msg) { hint(); after.innerHTML = `<div class="fb bad"><p><b>${msg}</b> ${q.hint}</p></div>`; say(msg + ' A hint is shown.'); }

      if (opts) box.querySelectorAll('.opt').forEach(b => b.onclick = () => {
        if (over || b.getAttribute('aria-disabled')) return; const o = opts[+b.dataset.i]; tries++;
        if (o[2]) return finish(true);
        b.classList.add('bad'); b.setAttribute('aria-disabled', 'true'); b.insertAdjacentHTML('beforeend', `<span class="why">${o[1]}</span>`);
        tries >= 2 ? finish(false) : wrongOnce('Not quite. Try once more.');
      });
      else $('.fill', box).onsubmit = e => {
        e.preventDefault(); if (over) return; const f = $('input', box), v = f.value.trim(); if (!v) return f.focus(); tries++;
        const right = q.text.includes(v);
        if (right || tries >= 2) { f.disabled = true; $('.fill .btn', box).disabled = true; finish(right); }
        else { wrongOnce(q.text.some(t => t.toLowerCase() === v.toLowerCase()) ? 'Nearly: capital letters count.' : 'Not quite. Try once more.'); f.select(); }
      };
    }
    function end() {
      const missed = items.filter((_, i) => !marks[i]);
      box.innerHTML = `<p class="score" tabindex="-1">${clean} of ${items.length} on the first try</p>` +
        (missed.length ? `<p>These will come back in Review:</p><ul>${missed.map(m => `<li>${m.q.q}</li>`).join('')}</ul>` : '<p>Nothing missed.</p>') +
        `<div class="row"></div>`;
      const again = document.createElement('button'); again.className = 'btn alt'; again.textContent = review ? 'Check for more' : 'Do the quiz again';
      again.onclick = () => { if (review) return route(); n = 0; clean = 0; marks.length = 0; show(true); }; $('.row', box).append(again);
      $('.score', box).focus({ preventScroll: true }); say(`${clean} of ${items.length} on the first try`); if (onEnd) onEnd(clean, box);
    }
    show(false);
  }
  document.addEventListener('keydown', e => {                       // keys 1-4 choose an answer while the quiz is in use
    if (!/^[1-4]$/.test(e.key) || e.ctrlKey || e.metaKey || e.altKey || /INPUT|TEXTAREA/.test(e.target.tagName) || !e.target.closest('.quiz')) return;
    const b = document.querySelectorAll('.quiz .opt')[e.key - 1]; if (b) b.click();
  });

  /* ---------- review ---------- */
  function review() {
    const d = due(), later = Object.keys(S.miss).filter(k => getQ(k) && S.miss[k].due > Date.now()).sort((a, b) => S.miss[a].due - S.miss[b].due);
    main.innerHTML = `<h1>Review</h1><p class="goal">Questions you missed come back here. Get one right and it returns after 1 day, then 3, then 7. After that it is finished.</p>` +
      (d.length ? '<div class="quiz"></div>' : `<p>Nothing is due now.${later.length ? ` The next one is due on ${new Date(S.miss[later[0]].due).toLocaleDateString(undefined, { weekday: 'long', day: 'numeric', month: 'long' })}.` : ''}</p><div class="row"><button class="btn" id="mix">Practise 10 mixed questions</button></div>`);
    if (d.length) runQuiz($('.quiz', main), shuffle(d).slice(0, 12).map(getQ), true);
    else $('#mix').onclick = () => {
      const pool = LESSONS.filter(l => l.id in S.done), src = pool.length ? pool : LESSONS.slice(0, 1);
      const all = shuffle(src.flatMap(l => l.quiz.map((_, i) => l.id + ':' + i))).slice(0, 10).map(getQ);
      main.innerHTML = `<h1>Mixed practice</h1><p class="goal">${pool.length ? 'From the lessons you have finished.' : 'From lesson 1, until you finish more quizzes.'}</p><div class="quiz"></div>`;
      runQuiz($('.quiz', main), all, false);
    };
  }

  /* ---------- start page ---------- */
  function home() {
    const L = byId(S.last), n = due().length, started = Object.keys(S.done).length || L;
    main.innerHTML = `<h1>Learn ROS 2 from zero</h1><p class="goal">14 short lessons. Read a little, type the commands, then check yourself with a quiz.</p>
      <div class="row"><a class="btn" href="#/${L ? L.id : LESSONS[0].id}">${started ? 'Continue: ' + esc((L || LESSONS[0]).title) : 'Start lesson 1'}</a>${n ? `<a class="btn alt" href="#/review">Review ${n} missed</a>` : ''}</div>
      <div class="sim"><canvas width="960" height="420" role="img" aria-label="A small turtle you can drive with the buttons below"></canvas>
      <div class="pad"><button data-k="l" aria-label="Turn left">◀</button><button data-k="f" aria-label="Forward">▲</button><button data-k="b" aria-label="Backward">▼</button><button data-k="r" aria-label="Turn right">▶</button><span class="msg">Press a button. Each press sends one message, just like in lesson 4.</span></div></div>
      <h2>Good to know</h2>
      <p>The lessons use <b>ROS 2 Humble</b> on Ubuntu 22.04 inside Windows. It is already installed on this laptop. Humble is supported until May 2027; the newest long-term version is Lyrical.</p>
      <p>Unless a step says otherwise, its command was run on this laptop on 22 December 2026, and the output is real (long lines and times are shortened). Steps that were not run are marked.</p>
      <p>${canSave ? 'Your progress is saved in this browser, on this device only.' : 'This browser does not allow saving, so your progress is lost when you close the page.'}</p>
      <details><summary>Start over</summary><p>This erases your quiz results and review list. It cannot be undone.</p><p><button class="btn alt" id="reset">Erase my progress</button></p></details>`;
    $('#reset').onclick = () => { if (confirm('Erase all quiz results and the review list?')) { S = { done: {}, miss: {}, last: null }; save(); home(); } };
    turtle();
  }

  function turtle() {
    const c = $('.sim canvas'), msg = $('.sim .msg'); if (innerWidth < 900) c.height = 720;
    const x = c.getContext('2d'), W = c.width, H = c.height, t = { x: W * .3, y: H * .6, a: 0 }, trail = [[t.x, t.y]]; let v = 0, w = 0, left = 0, last = 0, raf = 0;
    const calm = matchMedia('(prefers-reduced-motion: reduce)').matches;
    function draw() {
      x.fillStyle = '#4556FF'; x.fillRect(0, 0, W, H); x.strokeStyle = '#B3B8FF'; x.lineWidth = 6; x.lineCap = x.lineJoin = 'round'; x.beginPath(); trail.forEach((p, i) => i ? x.lineTo(...p) : x.moveTo(...p)); x.stroke();
      x.save(); x.translate(t.x, t.y); x.rotate(-t.a); x.fillStyle = '#5CE0A0';
      for (const [a, b] of [[20, 22], [20, -22], [-20, 22], [-20, -22]]) { x.beginPath(); x.ellipse(a, b, 12, 8, Math.sign(a * b) * .7, 0, 7); x.fill(); }
      x.beginPath(); x.arc(37, 0, 11, 0, 7); x.fill(); x.fillStyle = '#14183A'; x.beginPath(); x.ellipse(0, 0, 29, 24, 0, 0, 7); x.fill();
      x.strokeStyle = '#5CE0A0'; x.lineWidth = 3; x.beginPath(); x.ellipse(0, 0, 27, 22, 0, 0, 7); x.moveTo(-12, -19); x.lineTo(-5, 0); x.lineTo(-12, 19); x.moveTo(12, -19); x.lineTo(5, 0); x.lineTo(12, 19); x.moveTo(-5, 0); x.lineTo(5, 0); x.stroke(); x.restore();
    }
    function move(dt) { t.a += w * dt; t.x = Math.min(W - 45, Math.max(45, t.x + Math.cos(t.a) * v * 70 * dt)); t.y = Math.min(H - 45, Math.max(45, t.y - Math.sin(t.a) * v * 70 * dt)); trail.push([t.x, t.y]); if (trail.length > 4000) trail.shift(); }
    function tick(now) { if (!c.isConnected) return; const dt = Math.min(.05, (now - last) / 1000); last = now; move(Math.min(dt, left)); left -= dt; draw(); raf = left > 0 ? requestAnimationFrame(tick) : 0; }
    $('.sim .pad').onclick = e => {
      const k = e.target.dataset.k; if (!k) return; [v, w] = { f: [2, 0], b: [-2, 0], l: [0, 2], r: [0, -2] }[k]; left = 1;     // turtlesim also moves for one second per command
      msg.textContent = `/turtle1/cmd_vel  linear.x: ${v.toFixed(1)}  angular.z: ${w.toFixed(1)}`;
      if (calm) { for (let i = 0; i < 20; i++) move(.05); draw(); } else if (!raf) { last = performance.now(); raf = requestAnimationFrame(tick); }
    };
    draw();
  }

  /* ---------- routing, copy, menu ---------- */
  function route() {
    const id = location.hash.slice(2), L = byId(id); menu(false);
    if (L) lesson(L); else if (id === 'review') review(); else home();
    side(); document.title = (L ? L.title + ' – ' : id === 'review' ? 'Review – ' : '') + 'ROS 2 Teacher'; scrollTo(0, 0);
  }
  const menu = on => { document.body.classList.toggle('menu', on); $('#menuBtn').setAttribute('aria-expanded', on); $('#menuBtn').textContent = on ? 'Close' : 'Lessons'; };
  $('#menuBtn').onclick = () => menu(!document.body.classList.contains('menu'));
  $('#side').addEventListener('click', e => { if (e.target.closest('a')) menu(false); });
  document.addEventListener('keydown', e => { if (e.key === 'Escape') menu(false); });
  $('.skip').onclick = e => { e.preventDefault(); main.focus(); };
  main.addEventListener('click', async e => {
    const b = e.target.closest('.copy'); if (!b) return; const pre = $('pre', b.closest('.term')), t = pre.textContent; let ok = true;
    try { await navigator.clipboard.writeText(t); } catch (err) {     // older way, for browsers that block the clipboard on local files
      const r = document.createRange(); r.selectNodeContents(pre); const s = getSelection(); s.removeAllRanges(); s.addRange(r); ok = document.execCommand('copy');
    }
    b.textContent = ok ? 'Copied' : 'Press Ctrl+C'; setTimeout(() => { b.textContent = 'Copy'; }, 1600);
  });
  addEventListener('hashchange', () => { route(); main.focus({ preventScroll: true }); });
  route();
})();
