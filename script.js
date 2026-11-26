/* Renders the page from content.js and wires up all interactions. */
(function () {
  'use strict'
  var S = window.SITE
  var $ = function (s, r) { return (r || document).querySelector(s) }
  var $$ = function (s, r) { return Array.prototype.slice.call((r || document).querySelectorAll(s)) }
  var reduce = window.matchMedia('(prefers-reduced-motion: reduce)').matches
  var finePointer = window.matchMedia('(pointer:fine)').matches
  var html = document.documentElement, body = document.body

  function el(tag, cls, text) {
    var e = document.createElement(tag)
    if (cls) e.className = cls
    if (text != null) e.textContent = text
    return e
  }
  function setText(id, t) { var n = document.getElementById(id); if (n) n.textContent = t }
  function clamp(v, a, b) { return Math.max(a, Math.min(b, v)) }

  try { init() } catch (err) {
    // Never leave her stuck behind the envelope if something unexpected fails.
    if (window.console) console.error(err)
    var i0 = $('#intro'); if (i0) i0.remove()
    html.classList.remove('lock'); body.classList.add('ready')
  }

  function init() {
    /* ---------- text content ---------- */
    document.title = S.tabTitle
    setText('introFor', S.intro.for); setText('introTop', S.intro.cardTop); setText('introBottom', S.intro.cardBottom); setText('introHint', S.intro.hint)
    setText('brandName', S.name)
    setText('heroEyebrow', S.hero.eyebrow); setText('heroName', S.name); setText('heroTag', S.hero.tagline); setText('heroDate', S.hero.date)
    setText('letterTitle', S.letter.title); setText('letterSignoff', S.letter.signoff); setText('letterSignature', S.letter.signature)
    setText('storyTitle', S.story.title); setText('storySub', S.story.subtitle)
    setText('usTitle', S.us.title); setText('usSub', S.us.subtitle)
    setText('qzEyebrow', S.quiz.eyebrow); setText('qzTitle', S.quiz.title); setText('qzSub', S.quiz.subtitle)
    setText('monoA', S.hero.monogram.a); setText('monoB', S.hero.monogram.b); setText('monoLine', S.hero.monogram.line); setText('monoSub', S.hero.monogram.sub)
    setText('owEyebrow', S.openWhen.eyebrow); setText('owTitle', S.openWhen.title); setText('owSub', S.openWhen.subtitle)
    setText('reasonsTitle', S.reasons.title); setText('reasonsSub', S.reasons.subtitle)
    setText('wishTitle', S.wish.title); setText('wishSub', S.wish.subtitle)
    setText('afterTitle', S.wish.afterTitle); setText('afterText', S.wish.afterText)
    setText('closingTitle', S.closing.title); setText('closingSign', S.closing.signature)
    setText('footName', S.from + ' → ' + S.name)

    /* ---------- intro: the sealed envelope ---------- */
    var intro = $('#intro')
    function enter() {
      body.classList.add('ready'); html.classList.remove('lock')
    }
    if (/[?&]skip/.test(location.search)) {
      intro.remove(); enter()
    } else {
      html.classList.add('lock')
      var opened = false
      $('#seal').addEventListener('click', function () {
        if (opened) return
        opened = true
        intro.classList.add('open')
        if (!Music.isOn()) setMusic(Music.toggle())
        burst(window.innerWidth / 2, window.innerHeight * 0.45, 40, true)
        setTimeout(function () { intro.classList.add('leave'); enter() }, reduce ? 200 : 2100)
        setTimeout(function () { intro.remove() }, reduce ? 400 : 3300)
      })
    }

    /* ---------- hero parallax (mouse) ---------- */
    var hero = $('#hero')
    if (finePointer && !reduce) {
      hero.addEventListener('pointermove', function (e) {
        var r = hero.getBoundingClientRect()
        hero.style.setProperty('--mx', (((e.clientX - r.left) / r.width) - 0.5) * 2)
        hero.style.setProperty('--my', (((e.clientY - r.top) / r.height) - 0.5) * 2)
      })
      hero.addEventListener('pointerleave', function () { hero.style.setProperty('--mx', 0); hero.style.setProperty('--my', 0) })
    }
    $('#heroName').addEventListener('click', function (e) { burst(e.clientX, e.clientY, 30, true) })

    /* ---------- together counter ---------- */
    var T = S.together
    if (T && /^\d{4}-\d{2}-\d{2}$/.test(T.since)) {
      var parts = T.since.split('-'), since = new Date(+parts[0], +parts[1] - 1, +parts[2])
      var sec = $('#together'); sec.hidden = false
      setText('togetherEyebrow', T.eyebrow); setText('togetherTitle', T.title)
      var cd = $('#cDays'), ch = $('#cHours'), cm = $('#cMins'), cs = $('#cSecs')
      var fmt = function (n) { return Math.floor(n).toLocaleString('en-US') }
      var vals = function () { var ms = Math.max(0, Date.now() - since.getTime()); return [ms / 864e5, ms / 36e5, ms / 6e4, ms / 1e3] }
      var paint = function (k) { var v = vals(); cd.textContent = fmt(v[0] * k); ch.textContent = fmt(v[1] * k); cm.textContent = fmt(v[2] * k); cs.textContent = fmt(v[3] * k) }
      var ymd = function () {
        var n = new Date(), y = n.getFullYear() - since.getFullYear(), m = n.getMonth() - since.getMonth(), d = n.getDate() - since.getDate()
        if (d < 0) { m--; d += new Date(n.getFullYear(), n.getMonth(), 0).getDate() }
        if (m < 0) { y--; m += 12 }
        var bits = []
        if (y > 0) bits.push(y + (y === 1 ? ' year' : ' years'))
        if (m > 0) bits.push(m + (m === 1 ? ' month' : ' months'))
        bits.push(d + (d === 1 ? ' day' : ' days'))
        return bits.join(', ') + ' of loving you'
      }
      setText('ymd', ymd()); paint(0)
      var started = false
      new IntersectionObserver(function (es, o) {
        es.forEach(function (e) {
          if (!e.isIntersecting || started) return
          started = true; o.disconnect()
          var t0 = performance.now(), dur = reduce ? 1 : 1800
          ;(function run(now) {
            var p = clamp((now - t0) / dur, 0, 1)
            paint(1 - Math.pow(1 - p, 3))
            if (p < 1) requestAnimationFrame(run); else setInterval(function () { paint(1) }, 1000)
          })(t0)
        })
      }, { threshold: 0.35 }).observe(sec)
    }

    /* ---------- letter ---------- */
    var lbody = $('#letterBody')
    S.letter.paragraphs.forEach(function (t, i) {
      var p = el('p', 'letter-line', t); p.style.transitionDelay = (i * 0.25) + 's'; lbody.appendChild(p)
    })

    /* ---------- story timeline ---------- */
    var tl = $('#timeline')
    S.story.items.forEach(function (it) {
      var li = el('li', 'tl')
      var photo = el('div', 'tl-photo')
      photo.appendChild(el('b', 'big', it.big || '♥')); photo.appendChild(el('span', 'small', it.small || '')); photo.appendChild(el('span', 'note', it.note || ''))
      var text = el('div', 'tl-text')
      text.appendChild(el('span', 'date', it.date)); text.appendChild(el('h3', '', it.title)); text.appendChild(el('p', '', it.text))
      li.appendChild(photo); li.appendChild(text); tl.appendChild(li)
    })

    /* ---------- flip cards ---------- */
    var fl = $('#flips')
    S.us.cards.forEach(function (c) {
      var b = el('button', 'flip'); b.type = 'button'; b.setAttribute('aria-pressed', 'false')
      var inner = el('span', 'fi')
      var f = el('span', 'ff'); f.appendChild(el('i', '', c.icon || '♡')); f.appendChild(el('b', '', c.front))
      var k = el('span', 'fb'); k.appendChild(el('p', '', c.back))
      inner.appendChild(f); inner.appendChild(k); b.appendChild(inner)
      b.addEventListener('click', function () {
        var on = b.classList.toggle('on'); b.setAttribute('aria-pressed', on)
        if (on) { var r = b.getBoundingClientRect(); burst(r.left + r.width / 2, r.top + r.height / 2, 8, true) }
      })
      fl.appendChild(b)
    })
    /* ---------- quiz ---------- */
    var qz = $('#qz'), qi = 0, score = 0
    function showQ() {
      qz.textContent = ''
      if (qi >= S.quiz.questions.length) {
        qz.appendChild(el('p', 'qdone', S.quiz.done))
        qz.appendChild(el('p', 'qscore', score + ' / ' + S.quiz.questions.length))
        var r = el('button', 'btn soft', 'Play again'); r.type = 'button'
        r.addEventListener('click', function () { qi = 0; score = 0; showQ() }); qz.appendChild(r)
        var rc = qz.getBoundingClientRect(); burst(rc.left + rc.width / 2, rc.top + 40, 40, true)
        return
      }
      var Q = S.quiz.questions[qi]
      qz.appendChild(el('span', 'qn', 'Question ' + (qi + 1) + ' of ' + S.quiz.questions.length))
      qz.appendChild(el('h3', 'qq', Q.q))
      var opts = el('div', 'qopts'), fb = el('p', 'qfb'), locked = false
      Q.options.forEach(function (o, i) {
        var b = el('button', 'qo', o); b.type = 'button'
        b.addEventListener('click', function () {
          if (locked) return; locked = true
          var ok = i === Q.right; if (ok) score++
          b.classList.add(ok ? 'good' : 'bad')
          if (!ok) opts.children[Q.right].classList.add('good')
          fb.textContent = ok ? Q.yes : Q.no
          var n = el('button', 'btn', qi + 1 >= S.quiz.questions.length ? 'See result' : 'Next →'); n.type = 'button'
          n.addEventListener('click', function () { qi++; showQ() })
          qz.appendChild(n); n.focus({ preventScroll: true })
        })
        opts.appendChild(b)
      })
      qz.appendChild(opts); qz.appendChild(fb)
    }
    showQ()
    /* ---------- "open when" envelopes + modal letter ---------- */
    var modal = $('#modal'), lastTrigger = null
    function openModal(it, trigger) {
      lastTrigger = trigger
      setText('mEyebrow', 'Open when'); setText('mTitle', 'you ' + it.label.replace(/^you\s+/, ''))
      var b = $('#mBody'); b.textContent = ''
      it.text.forEach(function (t) { b.appendChild(el('p', 't', t)) })
      setText('mSign', S.openWhen.signature || '')
      modal.hidden = false; html.classList.add('lock'); $('#mClose').focus()
      burst(window.innerWidth / 2, window.innerHeight * 0.4, 22, true)
    }
    function closeModal() { modal.hidden = true; html.classList.remove('lock'); if (lastTrigger) lastTrigger.focus() }
    $('#mClose').addEventListener('click', closeModal)
    modal.addEventListener('click', function (e) { if (e.target === modal) closeModal() })
    var eg = $('#envGrid')
    S.openWhen.items.forEach(function (it) {
      var c = el('button', 'env-card'); c.type = 'button'
      c.appendChild(el('span', 'flap'))
      c.appendChild(el('span', 'wax', '♥'))
      var lab = el('span', 'lab'); lab.appendChild(el('small', '', 'Open when')); lab.appendChild(el('b', '', it.label)); c.appendChild(lab)
      c.addEventListener('click', function () { c.classList.add('done'); openModal(it, c) })
      eg.appendChild(c)
    })

    window.addEventListener('keydown', function (e) {
      if (e.key === 'Escape') { if (!modal.hidden) closeModal(); closeMenu() }
    })

    /* ---------- marquee ---------- */
    var mq = $('#marquee')
    if (mq && S.marquee) {
      var track = el('div', 'mq-track'), words = S.marquee.words
      for (var k = 0; k < 2; k++) words.forEach(function (w) { track.appendChild(el('span', '', w)); track.appendChild(el('i', '', '✦')) })
      mq.appendChild(track)
    }
    /* ---------- birthday vouchers (remembered on this device) ---------- */
    var vg = $('#vouchers'), saved = {}
    try { saved = JSON.parse(localStorage.getItem('bday-vouchers') || '{}') } catch (e) {}
    setText('vcEyebrow', S.vouchers.eyebrow); setText('vcTitle', S.vouchers.title); setText('vcSub', S.vouchers.subtitle)
    S.vouchers.items.forEach(function (v, i) {
      var c = el('button', 'voucher'); c.type = 'button'
      var l = el('span', 'vl'); l.appendChild(el('small', '', 'Voucher no. ' + String(i + 1).padStart(2, '0'))); l.appendChild(el('b', '', v.title)); l.appendChild(el('em', '', v.text))
      var r = el('span', 'vr'); r.appendChild(el('i', '', v.icon || '♡')); r.appendChild(el('span', 'vbtn', 'Redeem'))
      c.appendChild(l); c.appendChild(r); c.appendChild(el('span', 'stamp', 'Redeemed'))
      if (saved[i]) c.classList.add('used')
      c.addEventListener('click', function () {
        if (c.classList.contains('used')) return
        c.classList.add('used'); saved[i] = 1
        try { localStorage.setItem('bday-vouchers', JSON.stringify(saved)) } catch (e) {}
        var rc = c.getBoundingClientRect(); burst(rc.left + rc.width / 2, rc.top + rc.height / 2, 30, true); Music.chime()
      })
      vg.appendChild(c)
    })
    /* ---------- someday list ---------- */
    var sl = $('#someday'), sv = {}
    try { sv = JSON.parse(localStorage.getItem('bday-someday') || '{}') } catch (e) {}
    setText('sdTitle', S.someday.title); setText('sdSub', S.someday.subtitle)
    S.someday.items.forEach(function (t, i) {
      var li = el('li'), b = el('button', 'sd'); b.type = 'button'
      b.appendChild(el('span', 'box', '✓')); b.appendChild(el('span', 'tx', t))
      if (sv[i]) b.classList.add('on')
      b.addEventListener('click', function () {
        var on = b.classList.toggle('on'); sv[i] = on ? 1 : 0
        try { localStorage.setItem('bday-someday', JSON.stringify(sv)) } catch (e) {}
        if (on) { var r = b.getBoundingClientRect(); burst(r.left + 24, r.top + r.height / 2, 10, true) }
      })
      li.appendChild(b); sl.appendChild(li)
    })
    /* ---------- heart constellation in the closing ---------- */
    var cons = $('#cons')
    if (cons) {
      var pts = [], N = 26
      for (var q = 0; q < N; q++) {
        var tt = q / N * Math.PI * 2, hx = 16 * Math.pow(Math.sin(tt), 3), hy = -(13 * Math.cos(tt) - 5 * Math.cos(2 * tt) - 2 * Math.cos(3 * tt) - Math.cos(4 * tt))
        pts.push([50 + hx * 2.6, 46 + hy * 2.6])
      }
      var svg = '<svg viewBox="0 0 100 92" aria-hidden="true"><polyline class="cl" points="' + pts.concat([pts[0]]).map(function (p) { return p[0].toFixed(1) + ',' + p[1].toFixed(1) }).join(' ') + '"/>'
      pts.forEach(function (p, i) { svg += '<circle class="cs" cx="' + p[0].toFixed(1) + '" cy="' + p[1].toFixed(1) + '" r="1.1" style="--i:' + i + '"/>' })
      cons.innerHTML = svg + '</svg>'
    }
    /* ---------- magnetic buttons + card tilt (mouse only) ---------- */
    if (finePointer && !reduce) {
      $$('.btn').forEach(function (b) {
        b.addEventListener('pointermove', function (e) { var r = b.getBoundingClientRect(); b.style.translate = ((e.clientX - r.left - r.width / 2) * 0.18) + 'px ' + ((e.clientY - r.top - r.height / 2) * 0.3) + 'px' })
        b.addEventListener('pointerleave', function () { b.style.translate = '' })
      })
      $$('.voucher, .paper, .qz').forEach(function (c) {
        c.addEventListener('pointermove', function (e) { var r = c.getBoundingClientRect(); c.style.setProperty('--rx', (((e.clientY - r.top) / r.height - 0.5) * -5).toFixed(2) + 'deg'); c.style.setProperty('--ry', (((e.clientX - r.left) / r.width - 0.5) * 6).toFixed(2) + 'deg') })
        c.addEventListener('pointerleave', function () { c.style.setProperty('--rx', '0deg'); c.style.setProperty('--ry', '0deg') })
      })
    }
    /* ---------- birthday facts ---------- */
    var fx = $('#facts')
    if (fx && S.birthday) {
      var bd = new Date(S.birthday + 'T00:00:00'), sd = S.together && S.together.since ? new Date(S.together.since + 'T00:00:00') : null
      var bday = new Date(sd ? sd.getFullYear() : new Date().getFullYear(), bd.getMonth(), bd.getDate())
      var items = [[sd ? bday.getFullYear() - bd.getFullYear() : '', 'Years of you']]
      if (sd) items.push([Math.round((bday - sd) / 864e5), 'Days from day one to your birthday'])
      var alive = el('b', '', '0'); items.push([alive, 'Days you have brightened the world'])
      items.forEach(function (it) { var d = el('div', 'fact'); var b = it[0] instanceof Node ? it[0] : el('b', '', String(it[0])); d.appendChild(b); d.appendChild(el('span', '', it[1])); fx.appendChild(d) })
      var days = Math.floor((Date.now() - bd.getTime()) / 864e5); alive.textContent = days.toLocaleString('en-IN')
    }
    /* ---------- hero: spotlight, tap-for-hearts, typed tagline ---------- */
    var heroEl = $('#hero')
    heroEl.addEventListener('pointermove', function (e) { var r = heroEl.getBoundingClientRect(); heroEl.style.setProperty('--gx', (e.clientX - r.left) + 'px'); heroEl.style.setProperty('--gy', (e.clientY - r.top) + 'px') })
    heroEl.addEventListener('click', function (e) { if (e.target.closest('a,button')) return; burst(e.clientX, e.clientY, 14, true); if (navigator.vibrate) navigator.vibrate(12) })
    var tagEl = $('#heroTag'), tagFull = S.hero.tagline
    if (!reduce && tagEl) {
      tagEl.textContent = ''
      var tpos = 0
      var typer = function () { if (tpos <= tagFull.length) { tagEl.textContent = tagFull.slice(0, tpos++); setTimeout(typer, 42) } }
      var tStart = new MutationObserver(function () { if (body.classList.contains('ready')) { tStart.disconnect(); setTimeout(typer, 900) } })
      if (body.classList.contains('ready')) setTimeout(typer, 900); else tStart.observe(body, { attributes: true })
    }
    /* ---------- letter: words light up as you read ---------- */
    var lwords = []
    $$('#letterBody .letter-line').forEach(function (p, idx) {
      if (idx === 0) return
      var words = p.textContent.split(' '); p.textContent = ''
      words.forEach(function (w) { var sp = el('span', 'w', w); p.appendChild(sp); p.appendChild(document.createTextNode(' ')); lwords.push(sp) })
    })
    var paperEl = $('.paper')
    function litWords() {
      if (reduce) { lwords.forEach(function (w) { w.classList.add('lit') }); return }
      var r = paperEl.getBoundingClientRect(), p = clamp((window.innerHeight * 0.85 - r.top) / (r.height * 0.9), 0, 1), n = Math.floor(p * lwords.length)
      lwords.forEach(function (w, i) { w.classList.toggle('lit', i < n) })
    }
    window.addEventListener('scroll', litWords, { passive: true }); litWords()
    /* ---------- secrets: charge-the-heart + scratch card ---------- */
    setText('scEyebrow', S.secrets.eyebrow); setText('scTitle', S.secrets.title)
    setText('mtTitle', S.secrets.meter.title); setText('mtHint', S.secrets.meter.hint); setText('mtDone', S.secrets.meter.done + '. ' + S.secrets.meter.doneText)
    var meter = $('#meter'), mFill = $('#mFill'), mPct = $('#mPct'), mv = 0, holding = false, mdone = false, mraf = 0
    function mStep() {
      if (mdone) return
      mv = clamp(mv + (holding ? 0.012 : -0.02), 0, 1)
      mFill.setAttribute('y', (29 - 29 * mv).toFixed(2)); mPct.textContent = Math.round(mv * 100) + '%'
      meter.classList.toggle('hold', holding)
      if (mv >= 1) {
        mdone = true; meter.classList.add('full'); $('#mtDone').hidden = false; $('#mtHint').textContent = ''
        var r = meter.getBoundingClientRect(); burst(r.left + r.width / 2, r.top + r.height / 2, 60, true); rain(); Music.chime(); if (navigator.vibrate) navigator.vibrate([30, 40, 30])
        return
      }
      if (holding || mv > 0) mraf = requestAnimationFrame(mStep); else mraf = 0
    }
    function mDown(e) { e.preventDefault(); holding = true; if (!mraf) mraf = requestAnimationFrame(mStep) }
    function mUp() { holding = false }
    meter.addEventListener('pointerdown', mDown); window.addEventListener('pointerup', mUp); window.addEventListener('pointercancel', mUp)
    meter.addEventListener('keydown', function (e) { if (e.key === ' ' || e.key === 'Enter') { e.preventDefault(); if (!holding) mDown(e) } })
    meter.addEventListener('keyup', mUp)
    setText('scrTitle', S.secrets.scratch.title); setText('scrHint', S.secrets.scratch.hint)
    var scrMsg = $('#scrMsg'); S.secrets.scratch.message.forEach(function (t) { scrMsg.appendChild(el('span', '', t)) })
    var lx = null, ly = null, sc = $('#scrCanvas'), sg = sc.getContext('2d'), sbox = $('#scratch'), drawing = false, sdone = false, lastChk = 0
    function sizeScratch() {
      var w = sbox.clientWidth, h = sbox.clientHeight; sc.width = w * dpr; sc.height = h * dpr; sg.setTransform(dpr, 0, 0, dpr, 0, 0)
      if (sdone) return
      var gr = sg.createLinearGradient(0, 0, w, h); gr.addColorStop(0, '#d8b3c4'); gr.addColorStop(0.5, '#f1d9e2'); gr.addColorStop(1, '#c79ab0')
      sg.fillStyle = gr; sg.fillRect(0, 0, w, h)
      sg.fillStyle = '#ffffff99'; sg.font = '600 15px DM Sans, sans-serif'; sg.textAlign = 'center'; sg.fillText('✦  scratch here  ✦', w / 2, h / 2 + 5)
      sg.globalCompositeOperation = 'destination-out'; sg.strokeStyle = '#000'
    }
    sizeScratch(); window.addEventListener('resize', function () { if (!sdone) sizeScratch() })
    function scratchAt(e) {
      if (!sc.width) { sizeScratch(); if (!sc.width) return }
      var r = sc.getBoundingClientRect(), x = e.clientX - r.left, y = e.clientY - r.top
      sg.lineWidth = 44; sg.lineCap = 'round'; sg.beginPath(); sg.moveTo(lx == null ? x : lx, ly == null ? y : ly); sg.lineTo(x + 0.01, y); sg.stroke(); lx = x; ly = y
      var n = performance.now(); if (n - lastChk < 250) return; lastChk = n
      var d = sg.getImageData(0, 0, sc.width, sc.height).data, clear = 0, tot = 0
      for (var i = 3; i < d.length; i += 64) { tot++; if (d[i] === 0) clear++ }
      if (clear / tot > 0.5 && !sdone) { sdone = true; sc.style.transition = 'opacity .8s'; sc.style.opacity = 0; sc.style.pointerEvents = 'none'; var b = sbox.getBoundingClientRect(); burst(b.left + b.width / 2, b.top + b.height / 2, 40, true); Music.chime() }
    }
    sc.addEventListener('pointerdown', function (e) { drawing = true; lx = null; ly = null; sc.setPointerCapture(e.pointerId); scratchAt(e) })
    sc.addEventListener('pointermove', function (e) { if (drawing) scratchAt(e) })
    sc.addEventListener('pointerup', function () { drawing = false })
    /* ---------- side dot navigation ---------- */
    var dn = $('#dotsNav'), dsecs = [['hero', 'Top'], ['letter', 'Letter'], ['story', 'Story'], ['us', 'Us'], ['vouchers-sec', 'Gifts'], ['letters', 'Open when'], ['reasons', 'Reasons'], ['secrets', 'Secrets'], ['quiz', 'Quiz'], ['wish', 'Wish'], ['closing', 'End']]
    dsecs.forEach(function (d) { var a = el('a', ''); a.href = '#' + d[0]; a.setAttribute('aria-label', d[1]); a.dataset.l = d[1]; a.dataset.t = d[0]; dn.appendChild(a) })
    var dio = new IntersectionObserver(function (en) { en.forEach(function (e) { if (e.isIntersecting) $$('a', dn).forEach(function (a) { a.classList.toggle('on', a.dataset.t === e.target.id) }) }) }, { threshold: 0.35 })
    dsecs.forEach(function (d) { var n = document.getElementById(d[0]); if (n) dio.observe(n) })
    /* ---------- reasons ---------- */
    var reasons = S.reasons.list, ri = -1, card = $('#reasonCard'), dots = $('#dots'), seen = {}
    reasons.forEach(function () { dots.appendChild(document.createElement('i')) })
    setText('reasonNo', 'Tap the heart')
    setText('reasonText', 'There are ' + reasons.length + ' reasons waiting for you.')
    $('#jarBtn').addEventListener('click', function () {
      ri = (ri + 1) % reasons.length; seen[ri] = true
      setText('reasonNo', 'Reason ' + (ri + 1) + ' of ' + reasons.length)
      setText('reasonText', reasons[ri])
      setText('reasonHint', Object.keys(seen).length === reasons.length ? 'And that is only the beginning ♡' : '')
      $$('i', dots).forEach(function (d, i) { d.className = i === ri ? 'now' : (seen[i] ? 'on' : '') })
      card.classList.remove('swap'); void card.offsetWidth; card.classList.add('swap')
      burst(window.innerWidth / 2, window.innerHeight * 0.5, 14, true)
      Music.chime()
    })

    /* ---------- reveal on scroll, nav, progress ---------- */
    var io = new IntersectionObserver(function (entries) {
      entries.forEach(function (e) { if (e.isIntersecting) { e.target.classList.add('in'); io.unobserve(e.target) } })
    }, { threshold: 0.12, rootMargin: '0px 0px -6% 0px' })
    $$('.reveal, .sc-card, .tl, .flip, .voucher, .env-card, .letter-line, .paper').forEach(function (n) { io.observe(n) })

    var nav = $('#nav'), prog = $('#progress'), tlEl = $('#timeline'), ticking = false
    function onScroll() {
      nav.classList.toggle('solid', window.scrollY > 24)
      var max = document.documentElement.scrollHeight - window.innerHeight
      prog.style.setProperty('--sp', max > 0 ? clamp(window.scrollY / max, 0, 1) : 0)
      var r = tlEl.getBoundingClientRect()
      tlEl.style.setProperty('--p', clamp((window.innerHeight * 0.62 - r.top) / r.height, 0, 1))
      if (window.scrollY < 200) $$('.links a').forEach(function (a) { a.classList.remove('on') })
      ticking = false
    }
    window.addEventListener('scroll', function () { if (!ticking) { ticking = true; requestAnimationFrame(onScroll) } }, { passive: true })
    onScroll()
    var links = $$('.links a')
    var spy = new IntersectionObserver(function (entries) {
      entries.forEach(function (e) {
        if (e.isIntersecting) links.forEach(function (a) { a.classList.toggle('on', a.getAttribute('href') === '#' + e.target.id) })
      })
    }, { threshold: 0.4 })
    ;['letter', 'story', 'us', 'vouchers-sec', 'letters', 'reasons', 'quiz', 'wish'].forEach(function (id) { spy.observe(document.getElementById(id)) })

    /* ---------- mobile menu ---------- */
    var menu = $('#menu'), burger = $('#burger')
    links.forEach(function (a) { var c = el('a', '', a.textContent); c.href = a.getAttribute('href'); c.addEventListener('click', closeMenu); menu.appendChild(c) })
    function closeMenu() { body.classList.remove('menu-open'); burger.setAttribute('aria-expanded', 'false'); menu.setAttribute('aria-hidden', 'true') }
    burger.addEventListener('click', function () {
      var on = body.classList.toggle('menu-open'); burger.setAttribute('aria-expanded', String(on)); menu.setAttribute('aria-hidden', String(!on))
    })

    /* ---------- falling petals ---------- */
    var pc = $('#petals'), pg = pc.getContext('2d'), petals = [], PW = 0, PH = 0, dpr = Math.min(window.devicePixelRatio || 1, 2)
    function sizePetals() { PW = window.innerWidth; PH = window.innerHeight; pc.width = PW * dpr; pc.height = PH * dpr; pg.setTransform(dpr, 0, 0, dpr, 0, 0) }
    sizePetals(); window.addEventListener('resize', sizePetals)
    var nP = reduce ? 0 : (PW < 700 ? 14 : 26)
    for (var i = 0; i < nP; i++) petals.push({ x: Math.random() * PW, y: Math.random() * PH, s: 6 + Math.random() * 9, v: 18 + Math.random() * 30, r: Math.random() * 6, rv: (Math.random() - 0.5) * 1.6, ph: Math.random() * 6, c: ['#f6b6cb', '#f9cfdc', '#e9d3f6', '#ffe3c9'][i % 4] })
    var lastT = performance.now()
    function drawPetals(now) {
      var dt = Math.min(0.05, (now - lastT) / 1000); lastT = now
      pg.clearRect(0, 0, PW, PH)
      petals.forEach(function (p) {
        p.y += p.v * dt; p.x += Math.sin(now / 1100 + p.ph) * 22 * dt + 8 * dt; p.r += p.rv * dt
        if (p.y > PH + 20) { p.y = -20; p.x = Math.random() * PW }
        if (p.x > PW + 20) p.x = -20
        pg.save(); pg.translate(p.x, p.y); pg.rotate(p.r); pg.globalAlpha = 0.8; pg.fillStyle = p.c
        pg.beginPath(); pg.ellipse(0, 0, p.s, p.s * 0.55, 0, 0, 7); pg.fill(); pg.restore()
      })
      requestAnimationFrame(drawPetals)
    }
    if (nP) requestAnimationFrame(drawPetals)

    /* ---------- confetti, hearts and the cursor sparkle trail ---------- */
    var cc = $('#confetti'), cg = cc.getContext('2d'), parts = [], running = false
    function sizeC() { cc.width = window.innerWidth * dpr; cc.height = window.innerHeight * dpr; cg.setTransform(dpr, 0, 0, dpr, 0, 0) }
    sizeC(); window.addEventListener('resize', sizeC)
    var COL = ['#e5668f', '#f6b6cb', '#c9a063', '#b9a0ec', '#ffffff', '#ffd48a', '#7fd6c8']
    function kick() { if (!running) { running = true; requestAnimationFrame(stepC) } }
    function burst(x, y, n, hearts) {
      if (reduce) return
      for (var i = 0; i < n; i++) {
        var a = Math.random() * 6.283, sp = 3 + Math.random() * 9
        parts.push({ x: x, y: y, vx: Math.cos(a) * sp, vy: Math.sin(a) * sp - 5, g: 0.22, r: Math.random() * 6, rv: (Math.random() - 0.5) * 0.4, w: 6 + Math.random() * 7, h: 4 + Math.random() * 6, c: COL[i % COL.length], life: 1, ld: 0.0035, heart: !!hearts && Math.random() < 0.6 })
      }
      kick()
    }
    function rain() {
      if (reduce) return
      for (var k = 0; k < 7; k++) setTimeout(function () {
        for (var i = 0; i < 38; i++) parts.push({ x: Math.random() * window.innerWidth, y: -10, vx: (Math.random() - 0.5) * 3, vy: 1 + Math.random() * 3, g: 0.06, r: Math.random() * 6, rv: (Math.random() - 0.5) * 0.4, w: 6 + Math.random() * 7, h: 4 + Math.random() * 6, c: COL[i % COL.length], life: 1, ld: 0.0035, heart: Math.random() < 0.25 })
        kick()
      }, k * 220)
    }
    function spark(x, y) {
      parts.push({ x: x, y: y, vx: (Math.random() - 0.5) * 1.1, vy: -0.5 - Math.random() * 0.9, g: 0.02, r: 0, rv: 0.04, w: 2 + Math.random() * 4, h: 0, c: ['#e5668f', '#c9a063', '#b9a0ec', '#f6b6cb'][(Math.random() * 4) | 0], life: 1, ld: 0.03, heart: true })
      kick()
    }
    var lastSpark = 0
    if (finePointer && !reduce) window.addEventListener('pointermove', function (e) {
      var n = performance.now()
      if (n - lastSpark < 55 || html.classList.contains('lock')) return
      lastSpark = n; spark(e.clientX + 6, e.clientY + 8)
    })
    function stepC() {
      cg.clearRect(0, 0, window.innerWidth, window.innerHeight)
      parts = parts.filter(function (p) { return p.life > 0 && p.y < window.innerHeight + 30 })
      parts.forEach(function (p) {
        p.vy += p.g; p.vx *= 0.992; p.x += p.vx; p.y += p.vy; p.r += p.rv; p.life -= p.ld
        cg.save(); cg.translate(p.x, p.y); cg.rotate(p.r); cg.globalAlpha = Math.min(1, p.life * 1.5); cg.fillStyle = p.c
        if (p.heart) { cg.font = (p.w + 8) + 'px serif'; cg.textAlign = 'center'; cg.fillText('♥', 0, 0) } else cg.fillRect(-p.w / 2, -p.h / 2, p.w, p.h)
        cg.restore()
      })
      if (parts.length) requestAnimationFrame(stepC); else { running = false; cg.clearRect(0, 0, window.innerWidth, window.innerHeight) }
    }

    /* ---------- the cake ---------- */
    var cake = $('#cake'), candles = $$('.candle'), blowBtn = $('#blowBtn'), micBtn = $('#micBtn'), micHint = $('#micHint'), after = $('#after'), done = false
    function out(c, delay) { setTimeout(function () { c.classList.add('out'); checkDone() }, delay) }
    function blowAll() { candles.forEach(function (c, i) { if (!c.classList.contains('out')) out(c, i * 380) }) }
    function checkDone() {
      if (done || candles.some(function (c) { return !c.classList.contains('out') })) return
      done = true; stopMic(); micHint.textContent = ''
      cake.classList.add('out'); after.hidden = false
      blowBtn.disabled = true; blowBtn.textContent = 'Wish made ♡'; micBtn.disabled = true
      var r = cake.getBoundingClientRect()
      burst(r.left + r.width / 2, r.top + 40, 90, true); rain(); Music.cheer()
      setTimeout(function () { after.scrollIntoView({ behavior: reduce ? 'auto' : 'smooth', block: 'center' }) }, 700)
    }
    candles.forEach(function (c) { c.addEventListener('click', function () { out(c, 0) }) })
    blowBtn.addEventListener('click', blowAll)

    var micStream = null, micRAF = 0, micCtx = null
    function stopMic() {
      cancelAnimationFrame(micRAF); if (window.__music) window.__music.duck(false)
      if (micStream) { micStream.getTracks().forEach(function (t) { t.stop() }); micStream = null }
      if (micCtx) { try { micCtx.close() } catch (e) { /* ignore */ } micCtx = null }
      micBtn.classList.remove('live'); if (!done) micBtn.textContent = '🎤 Blow for real'
    }
    micBtn.addEventListener('click', function () {
      if (micStream) { stopMic(); micHint.textContent = ''; return }
      if (!navigator.mediaDevices || !navigator.mediaDevices.getUserMedia) { micHint.textContent = 'This browser cannot use the microphone here. Just tap the button instead ♡'; return }
      navigator.mediaDevices.getUserMedia({ audio: true }).then(function (stream) {
        micStream = stream; Music.duck(true)
        var AC = window.AudioContext || window.webkitAudioContext
        micCtx = new AC()
        var src = micCtx.createMediaStreamSource(stream), an = micCtx.createAnalyser(); an.fftSize = 1024; src.connect(an)
        var data = new Uint8Array(an.fftSize), strong = 0, t0 = performance.now()
        micBtn.classList.add('live'); micBtn.textContent = 'Listening… blow!'
        micHint.textContent = 'Take a deep breath and blow towards your microphone'
        ;(function loop() {
          an.getByteTimeDomainData(data)
          var sum = 0; for (var i = 0; i < data.length; i++) { var v = (data[i] - 128) / 128; sum += v * v }
          var rms = Math.sqrt(sum / data.length)
          strong = rms > 0.13 ? strong + 1 : Math.max(0, strong - 2)
          if (strong > 14) { stopMic(); blowAll(); return }
          if (performance.now() - t0 > 25000) { stopMic(); micHint.textContent = 'Could not hear you. Tap the button instead ♡'; return }
          micRAF = requestAnimationFrame(loop)
        })()
      }).catch(function () { micHint.textContent = 'No problem, just tap the button instead ♡' })
    })

    $('#again').addEventListener('click', function () {
      candles.forEach(function (c) { c.classList.remove('out') })
      done = false; after.hidden = true; cake.classList.remove('out')
      blowBtn.disabled = false; blowBtn.textContent = 'Blow out the candles'; micBtn.disabled = false; micBtn.textContent = '🎤 Blow for real'
      document.getElementById('wish').scrollIntoView({ behavior: reduce ? 'auto' : 'smooth' })
    })

    var cio = new IntersectionObserver(function (en) { if (en[0].isIntersecting) { $('#closing').classList.add('in-view'); cio.disconnect() } }, { threshold: 0.25 }); cio.observe($('#closing'))
    /* ---------- closing ---------- */
    var cl = $('#closingLines')
    S.closing.lines.forEach(function (t, i) { var p = el('p', 'line reveal', t); p.style.transitionDelay = (i * 0.2) + 's'; cl.appendChild(p); io.observe(p) })
    var starsEl = $('#stars')
    for (var s = 0; s < 46; s++) { var st = document.createElement('i'); st.style.left = (Math.random() * 100) + '%'; st.style.top = (Math.random() * 100) + '%'; st.style.animationDelay = (Math.random() * 4) + 's'; st.style.animationDuration = (2.6 + Math.random() * 3) + 's'; starsEl.appendChild(st) }
    var reply = S.closing.reply
    if (reply && reply.href) { var rb = $('#replyBtn'); rb.textContent = reply.label || 'Reply'; rb.href = reply.href; rb.hidden = false }
    var closed = false
    new IntersectionObserver(function (es) {
      es.forEach(function (e) { if (e.isIntersecting && !closed) { closed = true; burst(window.innerWidth / 2, window.innerHeight * 0.3, 60, true) } })
    }, { threshold: 0.45 }).observe($('#closing'))

    /* ---------- music (generated in the browser, nothing to download) ---------- */
    var Synth = (function () {
      var ctx, master, timer = null, next = 0, step = 0, on = false
      var chords = [[48, 55, 60, 64, 67], [45, 52, 57, 60, 64], [41, 48, 53, 57, 60], [43, 50, 55, 59, 62]]
      var arp = [0, 2, 3, 4, 3, 2, 3, 1]
      var eighth = 60 / 66 / 2
      function f(m) { return 440 * Math.pow(2, (m - 69) / 12) }
      function note(m, t, vel, dur) {
        var g = ctx.createGain(), lp = ctx.createBiquadFilter()
        lp.type = 'lowpass'; lp.frequency.value = 2400 + vel * 6000
        g.gain.setValueAtTime(0.0001, t); g.gain.exponentialRampToValueAtTime(vel, t + 0.01); g.gain.exponentialRampToValueAtTime(0.0001, t + dur)
        ;[[1, 'sine', 1], [2, 'triangle', 0.25], [3, 'sine', 0.07]].forEach(function (p) {
          var o = ctx.createOscillator(), og = ctx.createGain()
          o.type = p[1]; o.frequency.value = f(m) * p[0]; og.gain.value = p[2]
          o.connect(og); og.connect(g); o.start(t); o.stop(t + dur + 0.05)
        })
        g.connect(lp); lp.connect(master)
      }
      function pad(notes, t, dur) {
        notes.forEach(function (m) {
          var o = ctx.createOscillator(), g = ctx.createGain(), lp = ctx.createBiquadFilter()
          o.type = 'triangle'; o.frequency.value = f(m); lp.type = 'lowpass'; lp.frequency.value = 1000
          g.gain.setValueAtTime(0.0001, t); g.gain.linearRampToValueAtTime(0.03, t + dur * 0.4); g.gain.linearRampToValueAtTime(0.0001, t + dur + 0.5)
          o.connect(lp); lp.connect(g); g.connect(master); o.start(t); o.stop(t + dur + 0.6)
        })
      }
      function tick() {
        while (next < ctx.currentTime + 0.5) {
          var chord = chords[Math.floor(step / 8) % chords.length]
          if (step % 8 === 0) { pad(chord.slice(0, 4), next, eighth * 8); note(chord[0] - 12, next, 0.1, 3) }
          note(chord[arp[step % 8]], next, 0.07 + (step % 2 ? 0 : 0.03), 2.2)
          if (Math.random() < 0.3 && step % 2) note([72, 74, 76, 79, 81, 84][Math.floor(Math.random() * 6)], next + eighth / 2, 0.04, 3)
          next += eighth; step++
        }
      }
      function start() {
        var AC = window.AudioContext || window.webkitAudioContext
        if (!AC) return false
        if (!ctx) { ctx = new AC(); master = ctx.createGain(); master.connect(ctx.destination) }
        ctx.resume()
        master.gain.cancelScheduledValues(ctx.currentTime); master.gain.setValueAtTime(0.0001, ctx.currentTime); master.gain.exponentialRampToValueAtTime(0.9, ctx.currentTime + 2)
        next = ctx.currentTime + 0.1; on = true
        timer = setInterval(tick, 120); tick()
        return true
      }
      function stop() {
        on = false; clearInterval(timer)
        if (ctx) { master.gain.cancelScheduledValues(ctx.currentTime); master.gain.setTargetAtTime(0.0001, ctx.currentTime, 0.12) }
      }
      function tone(freq, t, dur, vol) {
        var o = ctx.createOscillator(), g = ctx.createGain()
        o.type = 'triangle'; o.frequency.value = freq
        g.gain.setValueAtTime(0.0001, t); g.gain.exponentialRampToValueAtTime(vol, t + 0.01); g.gain.exponentialRampToValueAtTime(0.0001, t + dur)
        o.connect(g); g.connect(ctx.destination); o.start(t); o.stop(t + dur + 0.05)
      }
      return {
        isOn: function () { return on },
        toggle: function () { if (on) { stop(); return false } return start() },
        ensure: function () { var AC = window.AudioContext || window.webkitAudioContext; if (!AC) return false; if (!ctx) { ctx = new AC(); master = ctx.createGain(); master.connect(ctx.destination) } ctx.resume(); return true },
        chime: function () { if (!ctx) return; var t = ctx.currentTime; [784, 1175, 1568].forEach(function (q, i) { tone(q, t + i * 0.07, 0.9, 0.05) }) },
        cheer: function () { if (!ctx) return; var t = ctx.currentTime; [523, 659, 784, 1046, 1318].forEach(function (q, i) { tone(q, t + i * 0.09, 1.4, 0.07) }) },
      }
    })()
    /* ---------- music player (real songs from /songs, falls back to a soft generated tune) ---------- */
    var M = S.music || { tracks: [] }, tracks = M.tracks || []
    var audio = tracks.length ? new Audio() : null, ti = 0, shuffle = true, hist = [], wantOn = false, failed = 0
    function mmss(t) { if (!isFinite(t)) return '0:00'; var m = Math.floor(t / 60), s2 = Math.floor(t % 60); return m + ':' + (s2 < 10 ? '0' : '') + s2 }
    var player = $('#player'), plTitle = $('#plTitle'), plFill = $('#plFill'), plBar = $('#plBar'), plCur = $('#plCur'), plDur = $('#plDur'), plIcon = $('#plIcon'), disc = $('#disc'), plList = $('#plList'), mbtn = $('#music')
    var ICON_PLAY = 'M8 5v14l11-7z', ICON_PAUSE = 'M6 5h4v14H6zM14 5h4v14h-4z'
    function paintUI() {
      var playing = audio ? !audio.paused : Synth.isOn()
      mbtn.setAttribute('aria-pressed', String(playing)); disc.classList.toggle('spin', playing)
      plIcon.innerHTML = '<path d="' + (playing ? ICON_PAUSE : ICON_PLAY) + '"/>'; $('#plPlay').setAttribute('aria-label', playing ? 'Pause' : 'Play')
      $$('li', plList).forEach(function (li, i) { li.classList.toggle('now', i === ti) })
      if (tracks[ti]) plTitle.textContent = tracks[ti].title
    }
    function loadTrack(n, play, back) {
      if (!back && audio.src) hist.push(ti)
      ti = (n + tracks.length) % tracks.length
      audio.src = encodeURI((M.folder || 'songs/') + tracks[ti].file)
      plFill.style.transform = 'scaleX(0)'; plCur.textContent = '0:00'; plDur.textContent = '0:00'
      paintUI()
      if (play) { var pr = audio.play(); if (pr && pr.catch) pr.catch(function () { paintUI() }) }
    }
    function nextIndex(dir) {
      if (shuffle && tracks.length > 1) { var r; do { r = Math.floor(Math.random() * tracks.length) } while (r === ti); return r }
      return ti + dir
    }
    if (audio) {
      audio.preload = 'metadata'; audio.volume = 0.85
      tracks.forEach(function (t, i) {
        var li = el('li'), b = el('button', '', t.title); b.type = 'button'
        li.appendChild(el('span', 'n', String(i + 1))); li.appendChild(b)
        b.addEventListener('click', function () { loadTrack(i, true) }); li.insertBefore(li.lastChild, null)
        plList.appendChild(li)
      })
      audio.addEventListener('play', paintUI); audio.addEventListener('pause', paintUI)
      audio.addEventListener('ended', function () { loadTrack(nextIndex(1), true) })
      audio.addEventListener('loadedmetadata', function () { plDur.textContent = mmss(audio.duration) })
      audio.addEventListener('timeupdate', function () {
        if (audio.duration) { plFill.style.transform = 'scaleX(' + (audio.currentTime / audio.duration).toFixed(4) + ')'; plCur.textContent = mmss(audio.currentTime) }
      })
      audio.addEventListener('error', function () {
        // A song file is missing: skip it. If every song fails, use the generated tune instead.
        failed++
        if (failed >= tracks.length) { audio = null; plTitle.textContent = 'Soft background tune'; if (wantOn) Synth.toggle(); paintUI() } else loadTrack(ti + 1, true)
      })
      audio.addEventListener('playing', function () { failed = 0 })
      loadTrack(Math.floor(Math.random() * tracks.length), false); hist = []
      $('#plShuf').setAttribute('aria-pressed', 'true')
    } else { plTitle.textContent = 'Soft background tune'; $('#plList').hidden = true }
    var Music = {
      isOn: function () { return audio ? !audio.paused : Synth.isOn() },
      toggle: function () {
        wantOn = !Music.isOn()
        if (audio) { if (wantOn) { var pr = audio.play(); if (pr && pr.catch) pr.catch(function () {}) } else audio.pause(); Synth.ensure(); return wantOn }
        var r = Synth.toggle(); return r
      },
      chime: function () { if (Music.isOn()) { Synth.ensure(); Synth.chime() } },
      cheer: function () { if (Music.isOn()) { Synth.ensure(); Synth.cheer() } },
      duck: function (on) { if (audio) audio.volume = on ? 0.12 : 0.85 },
    }
    window.__music = Music
    function setMusic() { paintUI() }
    $('#plPlay').addEventListener('click', function () { Music.toggle(); paintUI() })
    $('#plNext').addEventListener('click', function () { if (audio) loadTrack(nextIndex(1), !audio.paused || wantOn) })
    $('#plPrev').addEventListener('click', function () { if (!audio) return; if (audio.currentTime > 4) audio.currentTime = 0; else if (hist.length) loadTrack(hist.pop(), !audio.paused || wantOn, true); else loadTrack(nextIndex(-1), !audio.paused || wantOn) })
    $('#plShuf').addEventListener('click', function () { shuffle = !shuffle; this.setAttribute('aria-pressed', String(shuffle)) })
    function seekTo(e) { if (!audio || !audio.duration) return; var r = plBar.getBoundingClientRect(); audio.currentTime = clamp((e.clientX - r.left) / r.width, 0, 1) * audio.duration }
    plBar.addEventListener('click', seekTo)
    plBar.addEventListener('keydown', function (e) { if (!audio) return; if (e.key === 'ArrowRight') audio.currentTime += 5; if (e.key === 'ArrowLeft') audio.currentTime -= 5 })
    function openPlayer(on) { player.hidden = !on; mbtn.setAttribute('aria-expanded', String(on)) }
    mbtn.addEventListener('click', function (e) { e.stopPropagation(); openPlayer(player.hidden); if (!player.hidden) paintUI() })
    $('#plClose').addEventListener('click', function () { openPlayer(false) })
    document.addEventListener('click', function (e) { if (!player.hidden && e.target.isConnected && !player.contains(e.target) && !mbtn.contains(e.target)) openPlayer(false) })
    window.addEventListener('keydown', function (e) { if (e.key === 'Escape') openPlayer(false) })
    document.addEventListener('visibilitychange', function () { /* keep playing in background, like a normal music page */ })
    paintUI()
  }
})()
