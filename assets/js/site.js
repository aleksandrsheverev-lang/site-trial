/* SHEVEREV ARCH — пробный сайт: шапка, меню, маршрут из 7 шагов, форма. */
(function () {
  'use strict';

  var CALC_URL = 'http://127.0.0.1:8000/floor.html';
  var WA_URL = 'https://wa.me/79307732222';
  var TG_URL = 'https://t.me/+79307732222';

  /* ---------- Главная с логотипа и «Главной» — всегда с шапки ---------- */
  if (location.hash === '#top') {
    if ('scrollRestoration' in history) history.scrollRestoration = 'manual';
    var toTop = function () {
      try { window.scrollTo({ top: 0, left: 0, behavior: 'instant' }); }
      catch (e) { window.scrollTo(0, 0); }
    };
    window.addEventListener('DOMContentLoaded', toTop);
    window.addEventListener('load', function () {
      toTop();
      requestAnimationFrame(toTop);
      setTimeout(toTop, 80);
    });
    window.addEventListener('pageshow', toTop);
  }

  /* ---------- Шапка ---------- */
  var hdr = document.querySelector('.hdr');
  function onScroll() {
    if (!hdr) return;
    hdr.classList.toggle('scrolled', window.scrollY > 24);
  }
  onScroll();
  window.addEventListener('scroll', onScroll, { passive: true });

  /* ---------- Прогресс просмотра и рельс разделов (главная) ---------- */
  var progBar = document.querySelector('.hdr__prog i');
  var progPct = document.querySelector('.hdr__pct b');
  var rail = document.querySelector('.prail');
  if (progBar || progPct || rail) {
    var railLinks = rail ? [].slice.call(rail.querySelectorAll('a[href^="#"]')).map(function (a) {
      return { a: a, el: document.querySelector(a.getAttribute('href')) };
    }).filter(function (s) { return s.el; }) : [];
    var pTick = false, lastPct = -1;
    var pUpd = function () {
      pTick = false;
      var doc = document.documentElement;
      var max = doc.scrollHeight - window.innerHeight;
      var p = max > 0 ? Math.min(1, Math.max(0, window.scrollY / max)) : 0;
      var pc = Math.round(p * 100);
      if (progBar) progBar.style.transform = 'scaleX(' + p.toFixed(4) + ')';
      if (pc !== lastPct) {
        lastPct = pc;
        if (progPct) progPct.textContent = pc + '%';
      }
      if (railLinks.length) {
        var line = window.scrollY + window.innerHeight * 0.42;
        var cur = 0;
        railLinks.forEach(function (s, i) {
          if (s.el.getBoundingClientRect().top + window.scrollY <= line) cur = i;
        });
        if (max - window.scrollY < 4) cur = railLinks.length - 1;
        railLinks.forEach(function (s, i) {
          var on = i === cur;
          s.a.classList.toggle('on', on);
          if (on) s.a.setAttribute('aria-current', 'true'); else s.a.removeAttribute('aria-current');
        });
      }
    };
    var pOn = function () { if (!pTick) { pTick = true; requestAnimationFrame(pUpd); } };
    pUpd();
    window.addEventListener('scroll', pOn, { passive: true });
    window.addEventListener('resize', pOn);
    window.addEventListener('load', pOn);
  }

  /* ---------- Мобильное меню ---------- */
  var burger = document.querySelector('.burger');
  if (burger) {
    burger.addEventListener('click', function () {
      var open = document.body.classList.toggle('menu-open');
      burger.setAttribute('aria-expanded', open ? 'true' : 'false');
    });
    document.querySelectorAll('.mnav a').forEach(function (a) {
      a.addEventListener('click', function () {
        document.body.classList.remove('menu-open');
        burger.setAttribute('aria-expanded', 'false');
      });
    });
    document.addEventListener('keydown', function (e) {
      if (e.key === 'Escape' && document.body.classList.contains('menu-open')) {
        document.body.classList.remove('menu-open');
        burger.setAttribute('aria-expanded', 'false');
      }
    });
  }

  /* ---------- Reveal ---------- */
  var rv = document.querySelectorAll('.rv');
  if (rv.length) {
    if ('IntersectionObserver' in window) {
      var io = new IntersectionObserver(function (entries) {
        entries.forEach(function (en) {
          if (en.isIntersecting) { en.target.classList.add('on'); io.unobserve(en.target); }
        });
      }, { rootMargin: '0px 0px -8% 0px', threshold: 0.08 });
      rv.forEach(function (el) { io.observe(el); });
    } else {
      rv.forEach(function (el) { el.classList.add('on'); });
    }
  }

  /* ---------- Счётчики и столбцы бюджета ---------- */
  var counters = document.querySelectorAll('[data-count]');
  var noMotion = window.matchMedia && window.matchMedia('(prefers-reduced-motion: reduce)').matches;
  if (counters.length && 'IntersectionObserver' in window && !noMotion) {
    var fmtCount = function (v) {
      return String(v).replace(/\B(?=(\d{3})+(?!\d))/g, '\u00A0');
    };
    var runCount = function (el) {
      var target = parseFloat(el.getAttribute('data-count')) || 0;
      var dur = 1400;
      var start = null;
      if (el._raf) cancelAnimationFrame(el._raf);
      el.textContent = '0';
      var tick = function (ts) {
        if (start === null) start = ts;
        var p = Math.min(1, (ts - start) / dur);
        var e = 1 - Math.pow(1 - p, 3);
        el.textContent = fmtCount(Math.round(target * e));
        el._raf = p < 1 ? requestAnimationFrame(tick) : null;
      };
      el._raf = requestAnimationFrame(tick);
    };
    var groups = document.querySelectorAll('[data-nums],[data-budget]');
    groups.forEach(function (g) {
      if (g.hasAttribute('data-budget')) g.classList.add('budget--anim');
      g.querySelectorAll('[data-count]').forEach(function (el) { el.textContent = '0'; });
    });
    var liveIO = new IntersectionObserver(function (entries) {
      entries.forEach(function (en) {
        var g = en.target;
        var els = g.querySelectorAll('[data-count]');
        if (en.isIntersecting) {
          g.classList.add('is-live');
          els.forEach(runCount);
        } else {
          g.classList.remove('is-live');
          els.forEach(function (el) {
            if (el._raf) { cancelAnimationFrame(el._raf); el._raf = null; }
            el.textContent = '0';
          });
        }
      });
    }, { threshold: 0.35 });
    groups.forEach(function (g) { liveIO.observe(g); });
  }

  /* ---------- Калькулятор расчёта дизайна интерьера ---------- */
  // Пробные цифры на согласование: цена ₽/м² и срок в днях по каждому пункту
  var DC = {
    plan: { price: 1500, days: 14 },
    concept: { price: 2000, days: 21 },
    draw: { price: 1200, days: 21 },
    smeta: { price: 500, days: 7 },
    sup: { price: 800, days: 0 }
  };
  var DC_PRESETS = {
    plan: ['plan'],
    concept: ['plan', 'concept'],
    full: ['plan', 'concept', 'draw', 'smeta', 'sup']
  };
  function dcPlural(n, one, few, many) {
    var m10 = n % 10, m100 = n % 100;
    if (m10 === 1 && m100 !== 11) return one;
    if (m10 >= 2 && m10 <= 4 && (m100 < 12 || m100 > 14)) return few;
    return many;
  }
  function dcFmt(n) {
    return String(Math.round(n)).replace(/\B(?=(\d{3})+(?!\d))/g, ' ');
  }
  document.querySelectorAll('[data-dcalc]').forEach(function (root) {
    var areaInp = root.querySelector('[data-dc="area"]');
    var sumEl = root.querySelector('[data-dc="sum"]');
    var rateEl = root.querySelector('[data-dc="rate"]');
    var termEl = root.querySelector('[data-dc="term"]');
    var preBtns = root.querySelectorAll('[data-dc-pre] button');
    var boxes = root.querySelectorAll('[data-dc-opt]');

    function getArea() {
      var v = parseInt(areaInp.value, 10);
      return isNaN(v) ? 0 : v;
    }
    function calc() {
      var area = Math.max(0, Math.min(1000, getArea()));
      var list = [].filter.call(boxes, function (b) { return b.checked; }).map(function (b) { return b.getAttribute('data-dc-opt'); });
      var ppm = 0, days = 0;
      list.forEach(function (k) { ppm += DC[k].price; days += DC[k].days; });
      boxes.forEach(function (b) { b.closest('.dcopt').classList.toggle('on', b.checked); });
      preBtns.forEach(function (btn) {
        var p = DC_PRESETS[btn.getAttribute('data-preset')];
        var same = p.length === list.length && p.every(function (k) { return list.indexOf(k) !== -1; });
        btn.classList.toggle('on', same);
      });
      if (!list.length) {
        sumEl.textContent = '—';
        rateEl.textContent = 'Отметьте, что вам нужно';
        termEl.textContent = '—';
        return;
      }
      if (!area) {
        sumEl.textContent = '—';
        rateEl.textContent = 'Укажите площадь в м²';
        termEl.textContent = '—';
        return;
      }
      sumEl.textContent = dcFmt(ppm * area);
      rateEl.textContent = dcFmt(ppm) + ' ₽/м² × ' + dcFmt(area) + ' м²';
      if (days > 0) {
        var t = '≈ ' + days + ' ' + dcPlural(days, 'день', 'дня', 'дней');
        if (days >= 30) t += ' · ≈ ' + Math.round(days / 30) + ' мес.';
        termEl.textContent = t;
      } else {
        termEl.textContent = 'по ходу ремонта';
      }
    }
    boxes.forEach(function (b) { b.addEventListener('change', calc); });
    preBtns.forEach(function (btn) {
      btn.addEventListener('click', function () {
        var p = DC_PRESETS[btn.getAttribute('data-preset')] || [];
        boxes.forEach(function (b) { b.checked = p.indexOf(b.getAttribute('data-dc-opt')) !== -1; });
        calc();
      });
    });
    root.querySelector('[data-dc="minus"]').addEventListener('click', function () {
      areaInp.value = Math.max(10, (getArea() || 10) - 5);
      calc();
    });
    root.querySelector('[data-dc="plus"]').addEventListener('click', function () {
      areaInp.value = Math.min(1000, (getArea() || 0) + 5);
      calc();
    });
    areaInp.addEventListener('input', calc);
    areaInp.addEventListener('blur', function () {
      var v = getArea();
      if (!v || v < 10) areaInp.value = 10;
      else if (v > 1000) areaInp.value = 1000;
      calc();
    });
    calc();
  });

  /* ---------- Маршрут из 7 шагов ---------- */
  var FINAL = {
    n: '07',
    title: 'Финал маршрута — замысел готов к воплощению',
    text: 'Когда замысел, чертежи, ведомости и смета готовы, остаётся один шаг — посчитать ремонт по помещениям. Полы калькулятор уже считает; стены и потолок — в работе.',
    answer: 'Задуманное можно воплощать: у вас на руках смета, ведомости и план действий.'
  };

  var ROUTES = {
    flat: {
      steps: [
        { n: '01', title: 'Задумка', term: 'Бесплатно · 5 минут',
          text: 'Анкета: квартира или дом, площадь, город, сроки, бюджет. Присылаете планировку или обмерный план.',
          what: ['Отвечаете на 6 вопросов: площадь, состав семьи, сроки, бюджет', 'Присылаете планировку или обмерный план от застройщика', 'Встреча вживую или онлайн — в Телемосте'],
          gain: 'Уже на первом шаге я слышу, как вы живёте, — и видно, с чего начать.' },
        { n: '02', title: 'Планировка', term: '[СРОК] · от [ЦЕНА] ₽/м²',
          text: '2–3 варианта расстановки мебели и зон и разбор, почему так удобнее.',
          what: ['2–3 варианта планировки', 'Расстановка мебели и зон, проходы, хранение', 'Разбор: плюсы, минусы, стоимость реализации'],
          gain: 'Планировка ложится в основу образа: удобный сценарий жизни — до закупки мебели и ремонта.' },
        { n: '03', title: 'Образ будущего', term: '[СРОК] · от [ЦЕНА] ₽/м²',
          text: 'Концепция, 3D-визуализации, материалы, свет, мебель.',
          what: ['Концепция и палитра материалов', '3D-визуализации основных помещений', 'Свет, мебель, декор'],
          gain: 'Видите задуманное заранее — и точно знаете, к чему идём.' },
        { n: '04', title: 'Реализуемость', term: '[СРОК]',
          text: 'Бюджет по позициям, сроки этапов, кто и что делает.',
          what: ['Бюджет по позициям', 'График этапов', 'Кто и что делает: вы, бригада, поставщики'],
          gain: 'Понимаете, во сколько обойдётся ремонт и когда он закончится.' },
        { n: '05', title: 'Смета', term: '[СРОК]',
          text: 'Работы, материалы, мебель, свет: что, сколько, где купить. Одним PDF-документом.',
          what: ['Смета работ и материалов по позициям', 'Ведомости: материалы, мебель, свет', 'PDF для бригады и поставщиков'],
          gain: 'Бригада считает по одному документу — цифры одни для всех, так и договариваемся на объекте.' },
        { n: '06', title: 'Чертежи и ведомости', term: '[СРОК]',
          text: 'Альбом рабочей документации и спецификации для бригады.',
          what: ['Демонтаж, монтаж, электрика, освещение', 'Развёртки, узлы, ведомости отделки', 'Спецификации для закупки'],
          gain: 'Бригада работает по чертежам — замысел доходит до площадки ровно таким, как вы его утвердили.' },
        { n: '07', title: 'Ремонт и надзор', term: '[СРОК]',
          text: 'Авторский надзор и комплектация: закупка и контроль на площадке.',
          what: ['Авторский надзор', 'Комплектация и закупка', 'Финальная приёмка'],
          gain: 'Проект доезжает до жизни — я рядом на площадке до самой приёмки.' }
      ]
    },
    house: {
      steps: [
        { n: '01', title: 'Задумка', term: 'Бесплатно · 5 минут',
          text: 'Анкета: участок или его поиск, площадь дома, город, сроки, бюджет.',
          what: ['Состав семьи и сценарий жизни', 'Участок: размеры, сторона света, подъезд', 'Пожелания: этажность, стиль, бюджет'],
          gain: 'Понимаете, какой дом нужен именно вам, и с чего начать.' },
        { n: '02', title: 'Посадка и планировка', term: '[СРОК] · от [ЦЕНА] ₽',
          text: '2–3 варианта планировки и посадка дома на участок: где вход, терраса, парковка, окна.',
          what: ['2–3 варианта планировки дома', 'Посадка на участок с учётом инсоляции', 'Терраса, крыльцо, парковка'],
          gain: 'Дом встаёт на участок удобно: посадку и окна проверяем до фундамента.' },
        { n: '03', title: 'Образ будущего', term: '[СРОК]',
          text: 'Концепция, фасады, 3D-визуализации, материалы.',
          what: ['Объём и фасады', '3D-визуализации с участком', 'Материалы отделки'],
          gain: 'Видите свой дом на участке до стройки.' },
        { n: '04', title: 'Реализуемость', term: '[СРОК]',
          text: 'Бюджет по позициям, сроки этапов, кто и что делает.',
          what: ['Бюджет строительства по позициям', 'График: фундамент → коробка → отделка', 'Кто ведёт стройку'],
          gain: 'Понимаете реальную стоимость и сроки дома.' },
        { n: '05', title: 'Смета', term: '[СРОК]',
          text: 'Смета и ведомости: материалы, окна, двери, инженерия, отделка — что и сколько.',
          what: ['Смета по позициям', 'Ведомости материалов и окон', 'PDF для бригады и поставщиков'],
          gain: 'Бригада и поставщики работают по одному документу.' },
        { n: '06', title: 'Рабочий проект', term: '[СРОК]',
          text: 'Чертежи и ведомости для стройки: конструктив, инженерия, узлы.',
          what: ['Фундамент, стены, кровля', 'Инженерия: вода, тепло, электрика', 'Ведомости и спецификации'],
          gain: 'Строители идут по готовым чертежам — дом строится по проекту.' },
        { n: '07', title: 'Стройка и надзор', term: '[СРОК]',
          text: 'Сопровождение стройки и комплектация.',
          what: ['Консультации по ходу стройки', 'Комплектация', 'Выезды — по договорённости'],
          gain: 'Дом строится по проекту — на вопросы строителей отвечаю сам, по ходу стройки.' }
      ]
    }
  };

  var route = document.querySelector('.route');
  if (route) {
    var state = { type: 'flat', i: 0 };
    var elBar = route.querySelector('.route__bar i');
    var elCnt = route.querySelector('.route__cnt b');
    var elTabs = route.querySelector('.route__tabs');
    var elStep = route.querySelector('.rstep');
    var elPrev = route.querySelector('[data-r="prev"]');
    var elNext = route.querySelector('[data-r="next"]');
    var elSkip = route.querySelector('.route__skip');
    var segs = route.querySelectorAll('.seg button');

    function esc(s) {
      return String(s).replace(/[&<>"]/g, function (c) {
        return { '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;' }[c];
      });
    }

    function renderTabs() {
      var steps = ROUTES[state.type].steps;
      elTabs.innerHTML = steps.map(function (s, idx) {
        var cls = (idx === state.i ? 'on ' : '') + (idx < state.i ? 'done' : '');
        return '<button type="button" class="' + cls + '" data-i="' + idx + '" aria-current="' + (idx === state.i ? 'step' : 'false') + '"><small>' + s.n + '</small>' + esc(s.title) + '</button>';
      }).join('');
    }

    function render() {
      var steps = ROUTES[state.type].steps;
      var n = steps.length;
      var isFinal = state.i === n - 1;
      var s = steps[state.i];
      elBar.style.width = ((state.i + 1) / n * 100) + '%';
      elCnt.textContent = s.n + ' / 0' + n;
      renderTabs();
      route.querySelector('.route__cnt').innerHTML = 'Шаг <b>' + s.n + '</b> / 0' + n;

      if (isFinal) {
        elStep.innerHTML =
          '<div class="rfinal">' +
            '<div class="rstep__num">' + FINAL.n + '</div>' +
            '<h3>' + esc(FINAL.title) + '</h3>' +
            '<p>' + esc(FINAL.text) + '</p>' +
            '<div class="rfinal__act">' +
              '<a class="btn btn--accent" href="index.html#cta">Обсудить ваш замысел <span class="ar">→</span></a>' +
              '<a class="btn btn--ghost" href="kalkulyator.html">Калькулятор ремонта</a>' +
            '</div>' +
            '<div class="rfinal__ok"><b>Ответ на главный вопрос:</b>&nbsp;' + esc(FINAL.answer) + '</div>' +
          '</div>';
      } else {
        var what = s.what.map(function (w) { return '<li>' + esc(w) + '</li>'; }).join('');
        elStep.innerHTML =
          '<div class="rstep__l">' +
            '<div class="rstep__num">' + s.n + '</div>' +
            '<h3>' + esc(s.title) + '</h3>' +
            '<div class="rstep__term">' + esc(s.term) + '</div>' +
            '<p class="rstep__txt">' + esc(s.text) + '</p>' +
          '</div>' +
          '<div class="rstep__r">' +
            '<div class="rstep__what"><h4>Что получите</h4><ul>' + what + '</ul></div>' +
            '<div class="rstep__gain"><h4>Зачем это вам</h4><p>' + esc(s.gain) + '</p></div>' +
          '</div>';
      }
      elPrev.disabled = state.i === 0;
      elNext.style.display = isFinal ? 'none' : '';
      elSkip.style.display = isFinal ? 'none' : '';
      var activeTab = elTabs.querySelector('.on');
      if (activeTab && activeTab.scrollIntoView) {
        activeTab.scrollIntoView({ block: 'nearest', inline: 'center', behavior: 'smooth' });
      }
    }

    elTabs.addEventListener('click', function (e) {
      var b = e.target.closest('button[data-i]');
      if (!b) return;
      state.i = +b.dataset.i;
      render();
    });
    elPrev.addEventListener('click', function () { if (state.i > 0) { state.i--; render(); } });
    elNext.addEventListener('click', function () { if (state.i < ROUTES[state.type].steps.length - 1) { state.i++; render(); } });
    elSkip.addEventListener('click', function () { state.i = ROUTES[state.type].steps.length - 1; render(); });
    segs.forEach(function (b) {
      b.addEventListener('click', function () {
        state.type = b.dataset.type;
        state.i = 0;
        segs.forEach(function (x) { x.classList.toggle('on', x === b); });
        render();
      });
    });
    render();
  }

  /* ---------- Форма ---------- */
  document.querySelectorAll('form.form').forEach(function (form) {
    form.addEventListener('submit', function (e) {
      e.preventDefault();
      var ok = true;
      var name = form.querySelector('[name="name"]');
      var phone = form.querySelector('[name="phone"]');
      [name, phone].forEach(function (inp) {
        var bad = !inp.value.trim() || (inp === phone && inp.value.replace(/\D/g, '').length < 10);
        inp.closest('.field').classList.toggle('err', bad);
        if (bad) ok = false;
      });
      if (!ok) return;
      var okBox = form.querySelector('.form__ok');
      var okTxt = form.querySelector('.form__ok b');
      if (okTxt) okTxt.textContent = 'Спасибо, ' + name.value.trim() + '!';
      form.classList.add('done');
      if (okBox) okBox.classList.add('on');
    });
    form.querySelectorAll('input').forEach(function (inp) {
      inp.addEventListener('input', function () { inp.closest('.field').classList.remove('err'); });
    });
  });

  /* ---------- Ссылки-заглушки калькулятора ---------- */
  document.querySelectorAll('[data-calc]').forEach(function (a) {
    if (a.tagName === 'A') a.href = CALC_URL;
  });

  /* ---------- Галерея проекта: лайтбокс ---------- */
  document.querySelectorAll('[data-pgal]').forEach(function (gal) {
    var dlg = document.getElementById('lb');
    if (!dlg || typeof dlg.showModal !== 'function') return;
    var items = [].slice.call(gal.querySelectorAll('.pgal__it'));
    if (!items.length) return;
    var img = dlg.querySelector('.lb__img');
    var cap = dlg.querySelector('.lb__cap');
    var cur = 0;
    var show = function (i) {
      cur = (i + items.length) % items.length;
      var src = items[cur].querySelector('img');
      img.src = src.src;
      img.alt = src.alt;
      cap.textContent = items[cur].getAttribute('data-cap') || '';
    };
    items.forEach(function (b, i) {
      b.addEventListener('click', function () { show(i); dlg.showModal(); });
    });
    dlg.querySelector('[data-lb-prev]').addEventListener('click', function () { show(cur - 1); });
    dlg.querySelector('[data-lb-next]').addEventListener('click', function () { show(cur + 1); });
    dlg.querySelector('[data-lb-close]').addEventListener('click', function () { dlg.close(); });
    dlg.addEventListener('click', function (e) { if (e.target === dlg) dlg.close(); });
    dlg.addEventListener('keydown', function (e) {
      if (e.key === 'ArrowLeft') show(cur - 1);
      else if (e.key === 'ArrowRight') show(cur + 1);
    });
  });
})();
