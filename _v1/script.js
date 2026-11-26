/* Renders the page from content.js and wires up all interactions. */
(function () {
  'use strict'
  var S = window.SITE
  var $ = function (s, r) { return (r || document).querySelector(s) }
  var $$ = function (s, r) { return Array.prototype.slice.call((r || document).querySelectorAll(s)) }
  var reduce = window.matchMedia('(prefers-reduced-motion: reduce)').matches

  function el(tag, cls, text) {
    var e = document.createElement(tag)
    if (cls) e.className = cls
    if (text != null) e.textContent = text
    return e
  }
  function setText(id, t) { var n = document.getElementById(id); if (n) n.textContent = t }

  /* ---------- text content ---------- */
  document.title = S.tabTitle
  setText('brandName', S.name)
  setText('heroEyebrow', S.hero.eyebrow)
  setText('heroName', S.name)
  setText('heroTag', S.hero.tagline)
  setText('heroDate', S.hero.date)
  setText('letterTitle', S.letter.title)
  setText('letterSignoff', S.letter.signoff)
  setText('letterSignature', S.letter.signature)
  setText('storyTitle', S.story.title); setText('storySub', S.story.subtitle)
  setText('galleryTitle', S.gallery.title); setText('gallerySub', S.gallery.subtitle)
  setText('reasonsTitle', S.reasons.title); setText('reasonsSub', S.reasons.subtitle)
  setText('wishTitle', S.wish.title); setText('wishSub', S.wish.subtitle)
  setText('afterTitle', S.wish.afterTitle); setText('afterText', S.wish.afterText)
  setText('closingTitle', S.closing.title); setText('closingSign', S.closing.signature)
  setText('footName', S.from + ' → ' + S.name)

  /* ---------- photo helper: shows a soft placeholder until the image loads ---------- */
  function tryLoad(src, ok) {
    if (!src) return
    var im = new Image()
    im.onload = function () { ok(src) }
    im.src = src
  }
  tryLoad(S.hero.photo, function (src) {
    var a = $('#heroArch')
    a.style.backgroundImage = 'url("' + src + '")'
    var ph = $('.ph', a); if (ph) ph.remove()
  })

  /* ---------- letter ---------- */
  var body = $('#letterBody')
  S.letter.paragraphs.forEach(function (t, i) {
    var p = el('p', 'letter-line', t)
    p.style.transitionDelay = (i * 0.25) + 's'
    body.appendChild(p)
  })

  /* ---------- timeline ---------- */
  var tl = $('#timeline')
  S.story.items.forEach(function (it) {
    var li = el('li', 'tl')
    var photo = el('div', 'tl-photo')
    photo.appendChild(el('div', 'ph')).appendChild(el('span', '', '♡'))
    tryLoad(it.photo, function (src) {
      photo.style.backgroundImage = 'url("' + src + '")'
      var ph = $('.ph', photo); if (ph) ph.remove()
    })
    var text = el('div', 'tl-text')
    text.appendChild(el('span', 'date', it.date))
    text.appendChild(el('h3', '', it.title))
    text.appendChild(el('p', '', it.text))
    li.appendChild(photo); li.appendChild(text)
    tl.appendChild(li)
  })

  /* ---------- gallery + lightbox ---------- */
  var grid = $('#grid')
  var loaded = [] // photos that really exist (lightbox navigates only these)
  S.gallery.photos.forEach(function (p) {
    var tile = el('button', 'tile'); tile.type = 'button'; tile.setAttribute('aria-label', p.caption || 'Photo')
    tile.appendChild(el('div', 'ph')).appendChild(el('span', '', '♡'))
    grid.appendChild(tile)
    tryLoad(p.src, function (src) {
      var img = new Image(); img.src = src; img.alt = p.caption || ''; img.loading = 'lazy'
      tile.replaceChild(img, $('.ph', tile))
      tile.appendChild(el('span', 'cap', p.caption || ''))
      tile.dataset.idx = loaded.length
      loaded.push({ src: src, caption: p.caption || '' })
      tile.addEventListener('click', function () { openLb(+tile.dataset.idx) })
    })
  })
  var lb = $('#lightbox'), lbImg = $('#lbImg'), lbCap = $('#lbCap'), cur = 0
  function showLb() { lbImg.src = loaded[cur].src; lbImg.alt = loaded[cur].caption; lbCap.textContent = loaded[cur].caption }
  function openLb(i) { cur = i; showLb(); lb.hidden = false; document.body.style.overflow = 'hidden'; $('#lbClose').focus() }
  function closeLb() { lb.hidden = true; document.body.style.overflow = '' }
  function stepLb(d) { if (!loaded.length) return; cur = (cur + d + loaded.length) % loaded.length; showLb() }
  $('#lbClose').addEventListener('click', closeLb)
  $('#lbPrev').addEventListener('click', function () { stepLb(-1) })
  $('#lbNext').addEventListener('click', function () { stepLb(1) })
  lb.addEventListener('click', function (e) { if (e.target === lb) closeLb() })
  window.addEventListener('keydown', function (e) {
    if (lb.hidden) return
    if (e.key === 'Escape') closeLb()
    if (e.key === 'ArrowLeft') stepLb(-1)
    if (e.key === 'ArrowRight') stepLb(1)
  })

  /* ---------- reasons jar ---------- */
  var reasons = S.reasons.list, ri = -1
  var card = $('#reasonCard')
  $('#reasonNo').textContent = 'Tap the heart'
  $('#reasonText').textContent = 'There are ' + reasons.length + ' reasons waiting for you.'
  $('#reasonHint').textContent = ''
  $('#jarBtn').addEventListener('click', function () {
    ri = (ri + 1) % reasons.length
    $('#reasonNo').textContent = 'Reason ' + (ri + 1) + ' of ' + reasons.length
    $('#reasonText').textContent = reasons[ri]
    $('#reasonHint').textContent = ri === reasons.length - 1 ? 'And that is only the beginning ♡' : ''
    card.classList.remove('swap'); void card.offsetWidth; card.classList.add('swap')
    burst(window.innerWidth / 2, window.innerHeight * 0.55, 14, true)
    Music.chime()
  })

  /* ---------- reveal on scroll + nav state ---------- */
  var io = new IntersectionObserver(function (entries) {
    entries.forEach(function (e) { if (e.isIntersecting) { e.target.classList.add('in'); io.unobserve(e.target) } })
  }, { threshold: 0.14, rootMargin: '0px 0px -6% 0px' })
  $$('.reveal, .tl, .tile, .letter-line, .paper').forEach(function (n) { io.observe(n) })
  // tiles are created async; observe them as they appear
  new MutationObserver(function () { $$('.tile:not(.in)').forEach(function (n) { io.observe(n) }) }).observe(grid, { childList: true })

  var nav = $('#nav')
  function onScroll() {
    nav.classList.toggle('solid', window.scrollY > 24)
    if (window.scrollY < 200) $$('.links a').forEach(function (a) { a.classList.remove('on') })
  }
  window.addEventListener('scroll', onScroll, { passive: true }); onScroll()
  var links = $$('.links a')
  var spy = new IntersectionObserver(function (entries) {
    entries.forEach(function (e) {
      if (e.isIntersecting) links.forEach(function (a) { a.classList.toggle('on', a.getAttribute('href') === '#' + e.target.id) })
    })
  }, { threshold: 0.4 })
  ;['letter', 'story', 'gallery', 'reasons', 'wish'].forEach(function (id) { spy.observe(document.getElementById(id)) })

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

  /* ---------- confetti ---------- */
  var cc = $('#confetti'), cg = cc.getContext('2d'), parts = [], running = false
  function sizeC() { cc.width = window.innerWidth * dpr; cc.height = window.innerHeight * dpr; cg.setTransform(dpr, 0, 0, dpr, 0, 0) }
  sizeC(); window.addEventListener('resize', sizeC)
  var COL = ['#e5668f', '#f6b6cb', '#c9a063', '#b9a0ec', '#ffffff', '#ffd48a', '#7fd6c8']
  function burst(x, y, n, hearts) {
    if (reduce) return
    for (var i = 0; i < n; i++) {
      var a = Math.random() * 6.283, sp = 3 + Math.random() * 9
      parts.push({ x: x, y: y, vx: Math.cos(a) * sp, vy: Math.sin(a) * sp - 5, g: 0.22, r: Math.random() * 6, rv: (Math.random() - 0.5) * 0.4, w: 6 + Math.random() * 7, h: 4 + Math.random() * 6, c: COL[i % COL.length], life: 1, heart: !!hearts && Math.random() < 0.6 })
    }
    if (!running) { running = true; requestAnimationFrame(stepC) }
  }
  function rain() {
    if (reduce) return
    for (var k = 0; k < 6; k++) setTimeout(function () { burst(Math.random() * window.innerWidth, -10, 40, false); parts.slice(-40).forEach(function (p) { p.vy = 1 + Math.random() * 3; p.vx = (Math.random() - 0.5) * 3; p.g = 0.06 }) }, k * 220)
  }
  function stepC() {
    cg.clearRect(0, 0, window.innerWidth, window.innerHeight)
    parts = parts.filter(function (p) { return p.life > 0 && p.y < window.innerHeight + 30 })
    parts.forEach(function (p) {
      p.vy += p.g; p.vx *= 0.992; p.x += p.vx; p.y += p.vy; p.r += p.rv; p.life -= 0.0035
      cg.save(); cg.translate(p.x, p.y); cg.rotate(p.r); cg.globalAlpha = Math.min(1, p.life * 1.5); cg.fillStyle = p.c
      if (p.heart) { cg.font = (p.w + 8) + 'px serif'; cg.textAlign = 'center'; cg.fillText('♥', 0, 0) } else cg.fillRect(-p.w / 2, -p.h / 2, p.w, p.h)
      cg.restore()
    })
    if (parts.length) requestAnimationFrame(stepC); else { running = false; cg.clearRect(0, 0, window.innerWidth, window.innerHeight) }
  }

  /* ---------- the cake ---------- */
  var candles = $$('.candle'), blowBtn = $('#blowBtn'), after = $('#after'), done = false
  function out(c, delay) {
    setTimeout(function () { c.classList.add('out'); checkDone() }, delay)
  }
  function checkDone() {
    if (done || candles.some(function (c) { return !c.classList.contains('out') })) return
    done = true
    after.hidden = false
    blowBtn.disabled = true; blowBtn.style.opacity = .5; blowBtn.textContent = 'Wish made ♡'
    var r = $('#cake').getBoundingClientRect()
    burst(r.left + r.width / 2, r.top + 40, 90, true); rain(); Music.cheer()
    setTimeout(function () { after.scrollIntoView({ behavior: reduce ? 'auto' : 'smooth', block: 'center' }) }, 700)
  }
  candles.forEach(function (c) { c.addEventListener('click', function () { out(c, 0) }) })
  blowBtn.addEventListener('click', function () { candles.forEach(function (c, i) { if (!c.classList.contains('out')) out(c, i * 380) }) })
  $('#again').addEventListener('click', function () {
    candles.forEach(function (c) { c.classList.remove('out') })
    done = false; after.hidden = true
    blowBtn.disabled = false; blowBtn.style.opacity = ''; blowBtn.textContent = 'Blow out the candles'
    document.getElementById('wish').scrollIntoView({ behavior: reduce ? 'auto' : 'smooth' })
  })

  /* ---------- music (generated in the browser, nothing to download) ---------- */
  var Music = (function () {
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
      if (!AC) return
      if (!ctx) { ctx = new AC(); master = ctx.createGain(); master.connect(ctx.destination) }
      ctx.resume()
      master.gain.cancelScheduledValues(ctx.currentTime); master.gain.setValueAtTime(0.0001, ctx.currentTime); master.gain.exponentialRampToValueAtTime(0.9, ctx.currentTime + 1.5)
      next = ctx.currentTime + 0.1; on = true
      timer = setInterval(tick, 120); tick()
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
      toggle: function () { if (on) stop(); else start(); return on },
      chime: function () { if (!on || !ctx) return; var t = ctx.currentTime; [784, 1175, 1568].forEach(function (q, i) { tone(q, t + i * 0.07, 0.9, 0.05) }) },
      cheer: function () { if (!on || !ctx) return; var t = ctx.currentTime; [523, 659, 784, 1046, 1318].forEach(function (q, i) { tone(q, t + i * 0.09, 1.4, 0.07) }) },
    }
  })()
  var mbtn = $('#music')
  mbtn.addEventListener('click', function () { mbtn.setAttribute('aria-pressed', String(Music.toggle())) })

  /* gentle confetti when she first lands on the closing section */
  var closed = false
  new IntersectionObserver(function (es) {
    es.forEach(function (e) { if (e.isIntersecting && !closed) { closed = true; burst(window.innerWidth / 2, window.innerHeight * 0.3, 60, true) } })
  }, { threshold: 0.45 }).observe($('#closing'))

  /* closing lines */
  var cl = $('#closingLines')
  S.closing.lines.forEach(function (t, i) {
    var p = el('p', 'line reveal', t); p.style.transitionDelay = (i * 0.2) + 's'; cl.appendChild(p); io.observe(p)
  })
})()
