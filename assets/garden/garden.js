/* Garden Table: small behaviours added to the Mobirise theme (Bootstrap 5.0) */
(function () {
  'use strict';

  var reduceMotion = window.matchMedia('(prefers-reduced-motion: reduce)').matches;
  var TZ = 'Europe/Bucharest';
  var DAY_NAMES = ['Sunday', 'Monday', 'Tuesday', 'Wednesday', 'Thursday', 'Friday', 'Saturday'];

  /* ---------- Clock: always Cluj time, whatever the visitor's time zone ---------- */
  function clujNow() {
    var parts = new Intl.DateTimeFormat('en-GB', {
      timeZone: TZ, hourCycle: 'h23', weekday: 'short', hour: 'numeric', minute: 'numeric'
    }).formatToParts(new Date());
    var p = {};
    parts.forEach(function (part) { p[part.type] = part.value; });
    var days = { Sun: 0, Mon: 1, Tue: 2, Wed: 3, Thu: 4, Fri: 5, Sat: 6 };
    return { day: days[p.weekday], minutes: parseInt(p.hour, 10) * 60 + parseInt(p.minute, 10) };
  }

  // What the kitchen is doing at a given minute of the day
  function servingAt(minutes) {
    var h = function (hh, mm) { return hh * 60 + (mm || 0); };
    if (minutes < h(8) || minutes >= h(22)) {
      return { meal: 'breakfast', closed: true, label: 'Closed now.', title: 'Back at 8:00', until: 'with breakfast', pill: 'Next' };
    }
    if (minutes < h(11, 30)) { return { meal: 'breakfast', label: 'Now serving', title: 'breakfast', until: 'until 11:30', pill: 'Now' }; }
    if (minutes < h(12)) { return { meal: 'dessert', label: 'Now serving', title: 'coffee and cake', until: 'until 12:00', pill: 'Now' }; }
    if (minutes < h(16)) { return { meal: 'lunch', label: 'Now serving', title: 'lunch', until: 'until 16:00', pill: 'Now' }; }
    if (minutes < h(17)) { return { meal: 'dessert', label: 'Now serving', title: 'coffee and cake', until: 'until 17:00', pill: 'Now' }; }
    return { meal: 'dinner', label: 'Now serving', title: 'dinner', until: 'last orders 21:30', pill: 'Now' };
  }

  var now = null;
  try { now = clujNow(); } catch (e) { now = null; }

  /* ---------- Menu tabs ---------- */
  var tabStrip = document.getElementById('mealTabs');
  function showMealTab(meal) {
    var tab = document.getElementById('tab-' + meal);
    if (!tab) { return; }
    (bootstrap.Tab.getInstance(tab) || new bootstrap.Tab(tab)).show();
    if (tabStrip && tabStrip.scrollWidth > tabStrip.clientWidth) {
      tabStrip.scrollLeft = Math.max(0, tab.parentElement.offsetLeft - 20);
    }
  }

  if (now) {
    var serving = servingAt(now.minutes);
    var line = document.getElementById('nowStamp');
    document.getElementById('nowLabel').textContent = serving.label;
    document.getElementById('nowMeal').textContent = serving.title;
    document.getElementById('nowUntil').textContent = serving.until;
    line.classList.toggle('is-closed', !!serving.closed);
    line.addEventListener('click', function () { showMealTab(serving.meal); });

    var currentTab = document.getElementById('tab-' + serving.meal);
    if (currentTab) {
      var pill = document.createElement('span');
      pill.className = 'gt-now-pill';
      pill.textContent = serving.pill;
      currentTab.appendChild(pill);
      if (serving.meal !== 'breakfast') { showMealTab(serving.meal); }
    }
  }

  /* ---------- Lunch of the day: start on today ---------- */
  var carouselEl = document.getElementById('lunchCarousel');
  var lunchNote = document.getElementById('lunchNote');
  if (carouselEl) {
    if (now) {
      var weekday = now.day >= 1 && now.day <= 5;
      var startIndex = weekday ? now.day - 1 : 0;
      carouselEl.querySelectorAll('.carousel-item').forEach(function (item, i) {
        item.classList.toggle('active', i === startIndex);
      });
      carouselEl.querySelectorAll('.gt-days [data-bs-slide-to]').forEach(function (btn, i) {
        btn.classList.toggle('active', i === startIndex);
        if (i === startIndex) { btn.setAttribute('aria-current', 'true'); } else { btn.removeAttribute('aria-current'); }
        if (weekday && i === startIndex) {
          btn.classList.add('is-today');
          btn.setAttribute('aria-label', DAY_NAMES[now.day] + ', today');
        }
      });
      lunchNote.textContent = weekday
        ? 'Today is ' + DAY_NAMES[now.day] + '. The lunch of the day is served from 12:00 until it runs out.'
        : 'It’s the weekend, so we’re cooking from the full menu. This is what’s coming on Monday.';
    }
    new bootstrap.Carousel(carouselEl, { interval: false, ride: false, touch: true, wrap: true });
  }

  /* ---------- Counters: count up once when they come into view ---------- */
  var counters = document.querySelectorAll('.gt-counter-value[data-count]');
  if (!reduceMotion && 'IntersectionObserver' in window && counters.length) {
    counters.forEach(function (el) { el.textContent = '0'; });
    var observer = new IntersectionObserver(function (entries, obs) {
      entries.forEach(function (entry) {
        if (!entry.isIntersecting) { return; }
        var el = entry.target;
        var target = parseInt(el.getAttribute('data-count'), 10);
        var start = null;
        function step(time) {
          if (start === null) { start = time; }
          var progress = Math.min((time - start) / 1200, 1);
          el.textContent = Math.round(target * (1 - Math.pow(1 - progress, 3)));
          if (progress < 1) { window.requestAnimationFrame(step); }
        }
        window.requestAnimationFrame(step);
        obs.unobserve(el);
      });
    }, { threshold: 0.6 });
    counters.forEach(function (el) { observer.observe(el); });
  }

  /* ---------- Small details ---------- */
  var year = document.getElementById('year');
  if (year) { year.textContent = new Date().getFullYear(); }

  document.addEventListener('error', function (event) {
    if (event.target && event.target.tagName === 'IMG') { event.target.classList.add('is-missing'); }
  }, true);
})();
