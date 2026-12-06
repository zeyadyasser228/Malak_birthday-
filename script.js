/* ==========================================================================
   Malak's Birthday Countdown — Interactive Logic
   Birth Date: July 9, 2007 (09 / 07 / 2007)
   ========================================================================== */

(() => {
  'use strict';

  // Malak's Birth Date Constants (Month is 0-indexed in JS Date: 6 = July)
  const BIRTH_YEAR = 2007;
  const BIRTH_MONTH = 6; // July
  const BIRTH_DAY = 9;
  const BIRTH_DATE = new Date(BIRTH_YEAR, BIRTH_MONTH, BIRTH_DAY, 0, 0, 0, 0);

  const STORAGE_KEYS = {
    theme: 'malak_bday_theme',
    wishes: 'malak_bday_wishes_v1',
  };

  const DEFAULT_WISHES = [
    {
      author: 'With Love',
      message: 'Happy Birthday in advance, Malak! Wishing you a year filled with pure happiness, health, and dreams coming true.',
      date: 'Pinned ✨',
    },
    {
      author: 'Birthday Crew',
      message: 'Counting down every single day until July 9! Keep shining bright like the star you are.',
      date: 'July 9 Vibes',
    },
  ];

  // DOM References
  const dom = {
    heroEyebrow: document.getElementById('heroEyebrow'),
    heroSubtitle: document.getElementById('heroSubtitle'),
    turningAge: document.getElementById('turningAge'),
    nextBirthdayDate: document.getElementById('nextBirthdayDate'),
    countdownSection: document.getElementById('countdownSection'),
    celebrationSection: document.getElementById('celebrationSection'),
    celebrationAgeBadge: document.getElementById('celebrationAgeBadge'),

    cdDays: document.getElementById('cdDays'),
    cdHours: document.getElementById('cdHours'),
    cdMinutes: document.getElementById('cdMinutes'),
    cdSeconds: document.getElementById('cdSeconds'),

    yearProgressPercent: document.getElementById('yearProgressPercent'),
    yearProgressBar: document.getElementById('yearProgressBar'),
    yearProgressFill: document.getElementById('yearProgressFill'),
    prevBirthdayLabel: document.getElementById('prevBirthdayLabel'),
    nextBirthdayLabel: document.getElementById('nextBirthdayLabel'),

    ageYears: document.getElementById('ageYears'),
    ageMonths: document.getElementById('ageMonths'),
    ageDays: document.getElementById('ageDays'),
    ageHours: document.getElementById('ageHours'),
    ageMinutes: document.getElementById('ageMinutes'),
    ageSeconds: document.getElementById('ageSeconds'),

    totalDaysLived: document.getElementById('totalDaysLived'),
    totalHoursLived: document.getElementById('totalHoursLived'),
    totalMinutesLived: document.getElementById('totalMinutesLived'),
    totalHeartbeats: document.getElementById('totalHeartbeats'),

    celebrateBtn: document.getElementById('celebrateBtn'),
    previewToggleBtn: document.getElementById('previewToggleBtn'),
    previewBtnLabel: document.getElementById('previewBtnLabel'),
    themeToggleBtn: document.getElementById('themeToggleBtn'),
    themeIcon: document.getElementById('themeIcon'),

    candles: Array.from(document.querySelectorAll('.candle')),
    cakeHint: document.getElementById('cakeHint'),
    relightCandlesBtn: document.getElementById('relightCandlesBtn'),

    wishForm: document.getElementById('wishForm'),
    wishAuthor: document.getElementById('wishAuthor'),
    wishMessage: document.getElementById('wishMessage'),
    wishesList: document.getElementById('wishesList'),

    starsLayer: document.getElementById('starsLayer'),
    confettiCanvas: document.getElementById('confettiCanvas'),
  };

  let isPreviewBirthdayMode = false;
  let hasCelebratedToday = false;
  let lastSecondValue = null;
  let lastSubtitleHtml = '';
  let lastEyebrowText = '';

  /* ------------------------------------------------------------------------
     Utility Helpers
     ------------------------------------------------------------------------ */
  const pad2 = (num) => String(Math.max(0, Math.floor(num))).padStart(2, '0');
  const formatNumber = (num) => new Intl.NumberFormat('en-US').format(Math.max(0, Math.floor(num)));

  function getOrdinal(n) {
    const mod100 = n % 100;
    if (mod100 >= 11 && mod100 <= 13) return `${n}th`;
    switch (n % 10) {
      case 1: return `${n}st`;
      case 2: return `${n}nd`;
      case 3: return `${n}rd`;
      default: return `${n}th`;
    }
  }

  function isBirthdayToday(now) {
    return now.getMonth() === BIRTH_MONTH && now.getDate() === BIRTH_DAY;
  }

  function getBirthdayWindow(now) {
    const currentYear = now.getFullYear();
    const thisYearBirthday = new Date(currentYear, BIRTH_MONTH, BIRTH_DAY, 0, 0, 0, 0);

    let prevBirthday;
    let nextBirthday;

    if (now < thisYearBirthday) {
      prevBirthday = new Date(currentYear - 1, BIRTH_MONTH, BIRTH_DAY, 0, 0, 0, 0);
      nextBirthday = thisYearBirthday;
    } else {
      prevBirthday = thisYearBirthday;
      nextBirthday = new Date(currentYear + 1, BIRTH_MONTH, BIRTH_DAY, 0, 0, 0, 0);
    }

    return { prevBirthday, nextBirthday };
  }

  /**
   * Computes exact calendar age (years, months, days, hours, minutes, seconds)
   * from BIRTH_DATE to `now`, properly respecting varying month lengths & leap years.
   */
  function calculateExactAge(now) {
    if (now <= BIRTH_DATE) {
      return { years: 0, months: 0, days: 0, hours: 0, minutes: 0, seconds: 0 };
    }

    let years = now.getFullYear() - BIRTH_YEAR;
    let months = now.getMonth() - BIRTH_MONTH;
    let days = now.getDate() - BIRTH_DAY;

    if (days < 0) {
      months -= 1;
      const daysInPreviousMonth = new Date(now.getFullYear(), now.getMonth(), 0).getDate();
      days += daysInPreviousMonth;
    }

    if (months < 0) {
      years -= 1;
      months += 12;
    }

    return {
      years,
      months,
      days,
      hours: now.getHours(),
      minutes: now.getMinutes(),
      seconds: now.getSeconds(),
    };
  }

  /* ------------------------------------------------------------------------
     Core Countdown & Live Age Update Loop
     ------------------------------------------------------------------------ */
  function updateAllCounters() {
    const now = new Date();
    const actuallyBirthday = isBirthdayToday(now);
    const showCelebration = actuallyBirthday || isPreviewBirthdayMode;

    const { prevBirthday, nextBirthday } = getBirthdayWindow(now);
    const turningAgeNum = actuallyBirthday
      ? now.getFullYear() - BIRTH_YEAR
      : nextBirthday.getFullYear() - BIRTH_YEAR;

    // Toggle Countdown vs Celebration Mode
    if (showCelebration) {
      dom.countdownSection.classList.add('hidden');
      dom.celebrationSection.classList.remove('hidden');

      const eyebrowText = isPreviewBirthdayMode && !actuallyBirthday
        ? 'Birthday Day Preview ✨'
        : 'Today Is The Special Day ✨';
      const subtitleHtml = `Celebrating <strong>${getOrdinal(turningAgeNum)}</strong> Birthday · <strong>July 9</strong>`;

      if (eyebrowText !== lastEyebrowText) {
        dom.heroEyebrow.textContent = eyebrowText;
        lastEyebrowText = eyebrowText;
      }
      if (subtitleHtml !== lastSubtitleHtml) {
        dom.heroSubtitle.innerHTML = subtitleHtml;
        lastSubtitleHtml = subtitleHtml;
      }
      dom.celebrationAgeBadge.textContent = `Turning ${turningAgeNum} Today ✨`;

      if (actuallyBirthday && !hasCelebratedToday) {
        hasCelebratedToday = true;
        launchConfettiBurst(130);
      }
    } else {
      dom.countdownSection.classList.remove('hidden');
      dom.celebrationSection.classList.add('hidden');

      const eyebrowText = 'Counting Every Moment Until';
      const subtitleHtml = `Turning <strong id="turningAge">${turningAgeNum}</strong> on <strong id="nextBirthdayDate">July 9, ${nextBirthday.getFullYear()}</strong>`;

      if (eyebrowText !== lastEyebrowText) {
        dom.heroEyebrow.textContent = eyebrowText;
        lastEyebrowText = eyebrowText;
      }
      if (subtitleHtml !== lastSubtitleHtml) {
        dom.heroSubtitle.innerHTML = subtitleHtml;
        lastSubtitleHtml = subtitleHtml;
      }

      const diffMs = Math.max(0, nextBirthday.getTime() - now.getTime());
      const totalSeconds = Math.floor(diffMs / 1000);
      const days = Math.floor(totalSeconds / 86400);
      const hours = Math.floor((totalSeconds % 86400) / 3600);
      const minutes = Math.floor((totalSeconds % 3600) / 60);
      const seconds = totalSeconds % 60;

      dom.cdDays.textContent = String(days).padStart(days >= 100 ? 3 : 2, '0');
      dom.cdHours.textContent = pad2(hours);
      dom.cdMinutes.textContent = pad2(minutes);
      dom.cdSeconds.textContent = pad2(seconds);

      if (lastSecondValue !== seconds) {
        lastSecondValue = seconds;
        dom.cdSeconds.classList.remove('tick-pop');
        void dom.cdSeconds.offsetWidth;
        dom.cdSeconds.classList.add('tick-pop');
      }

      // Year Progress Bar
      const totalSpan = nextBirthday.getTime() - prevBirthday.getTime();
      const elapsedSpan = now.getTime() - prevBirthday.getTime();
      const pct = Math.min(100, Math.max(0, (elapsedSpan / totalSpan) * 100));

      dom.yearProgressPercent.textContent = `${pct.toFixed(2)}%`;
      dom.yearProgressFill.style.width = `${pct.toFixed(3)}%`;
      dom.yearProgressBar.setAttribute('aria-valuenow', pct.toFixed(1));
      dom.prevBirthdayLabel.textContent = `Jul 9, ${prevBirthday.getFullYear()}`;
      dom.nextBirthdayLabel.textContent = `Jul 9, ${nextBirthday.getFullYear()}`;
    }

    // Exact Age Counter (Always live!)
    const age = calculateExactAge(now);
    dom.ageYears.textContent = age.years;
    dom.ageMonths.textContent = age.months;
    dom.ageDays.textContent = age.days;
    dom.ageHours.textContent = pad2(age.hours);
    dom.ageMinutes.textContent = pad2(age.minutes);
    dom.ageSeconds.textContent = pad2(age.seconds);

    // Cumulative Life Totals
    const livedMs = Math.max(0, now.getTime() - BIRTH_DATE.getTime());
    const livedMinutes = Math.floor(livedMs / 60000);
    const livedHours = Math.floor(livedMinutes / 60);
    const livedDays = Math.floor(livedHours / 24);
    const estimatedHeartbeats = Math.floor(livedMinutes * 72); // ~72 bpm average

    dom.totalDaysLived.textContent = formatNumber(livedDays);
    dom.totalHoursLived.textContent = formatNumber(livedHours);
    dom.totalMinutesLived.textContent = formatNumber(livedMinutes);
    dom.totalHeartbeats.textContent = formatNumber(estimatedHeartbeats);
  }

  /* ------------------------------------------------------------------------
     Theme Management (Dark Velvet / Light Blush)
     ------------------------------------------------------------------------ */
  function applyTheme(theme) {
    document.documentElement.setAttribute('data-theme', theme);
    dom.themeIcon.textContent = theme === 'dark' ? '☀️' : '🌙';
    const metaTheme = document.querySelector('meta[name="theme-color"]');
    if (metaTheme) {
      metaTheme.setAttribute('content', theme === 'dark' ? '#100a14' : '#fdf6f8');
    }
    try {
      localStorage.setItem(STORAGE_KEYS.theme, theme);
    } catch {
      // Ignore storage restrictions
    }
  }

  function initTheme() {
    let saved = 'dark';
    try {
      const stored = localStorage.getItem(STORAGE_KEYS.theme);
      if (stored === 'light' || stored === 'dark') {
        saved = stored;
      }
    } catch {
      // Default to dark
    }
    applyTheme(saved);

    dom.themeToggleBtn.addEventListener('click', () => {
      const current = document.documentElement.getAttribute('data-theme');
      applyTheme(current === 'dark' ? 'light' : 'dark');
    });
  }

  /* ------------------------------------------------------------------------
     Preview Birthday Mode & Interactive Candles
     ------------------------------------------------------------------------ */
  function initCelebrationControls() {
    dom.previewToggleBtn.addEventListener('click', () => {
      isPreviewBirthdayMode = !isPreviewBirthdayMode;
      dom.previewToggleBtn.setAttribute('aria-pressed', String(isPreviewBirthdayMode));
      dom.previewBtnLabel.textContent = isPreviewBirthdayMode ? 'Back to Countdown' : 'Preview Day';
      updateAllCounters();

      if (isPreviewBirthdayMode) {
        launchConfettiBurst(110);
      }
    });

    dom.celebrateBtn.addEventListener('click', () => {
      launchConfettiBurst(95);
    });

    const updateCakeState = () => {
      const blownCount = dom.candles.filter((c) => c.classList.contains('blown')).length;
      if (blownCount === dom.candles.length) {
        dom.cakeHint.textContent = 'Wish made! May all your dreams come true, Malak 💖';
        dom.relightCandlesBtn.classList.remove('hidden');
        launchConfettiBurst(140);
      } else if (blownCount > 0) {
        const left = dom.candles.length - blownCount;
        dom.cakeHint.textContent = `${left} candle${left > 1 ? 's' : ''} left — keep wishing ✨`;
      } else {
        dom.cakeHint.textContent = 'Tap the flames to make a wish ✨';
        dom.relightCandlesBtn.classList.add('hidden');
      }
    };

    dom.candles.forEach((candle) => {
      candle.addEventListener('click', () => {
        if (!candle.classList.contains('blown')) {
          candle.classList.add('blown');
          updateCakeState();
        }
      });
    });

    dom.relightCandlesBtn.addEventListener('click', () => {
      dom.candles.forEach((c) => c.classList.remove('blown'));
      updateCakeState();
    });
  }

  /* ------------------------------------------------------------------------
     Birthday Wishes Wall (LocalStorage Persisted)
     ------------------------------------------------------------------------ */
  function loadWishes() {
    try {
      const raw = localStorage.getItem(STORAGE_KEYS.wishes);
      if (raw) {
        const parsed = JSON.parse(raw);
        if (Array.isArray(parsed) && parsed.length > 0) {
          return parsed;
        }
      }
    } catch {
      // Fallback to defaults
    }
    return [...DEFAULT_WISHES];
  }

  function saveWishes(wishes) {
    try {
      localStorage.setItem(STORAGE_KEYS.wishes, JSON.stringify(wishes));
    } catch {
      // Ignore storage quota errors
    }
  }

  function renderWishes(wishes) {
    dom.wishesList.innerHTML = '';
    wishes.forEach((wish) => {
      const card = document.createElement('article');
      card.className = 'wish-card';

      const textEl = document.createElement('p');
      textEl.className = 'wish-text';
      textEl.textContent = `"${wish.message}"`;

      const metaEl = document.createElement('div');
      metaEl.className = 'wish-meta';

      const authorEl = document.createElement('span');
      authorEl.className = 'wish-author';
      authorEl.textContent = `— ${wish.author}`;

      const dateEl = document.createElement('span');
      dateEl.textContent = wish.date;

      metaEl.append(authorEl, dateEl);
      card.append(textEl, metaEl);
      dom.wishesList.appendChild(card);
    });
  }

  function initWishesWall() {
    let wishes = loadWishes();
    renderWishes(wishes);

    dom.wishForm.addEventListener('submit', (event) => {
      event.preventDefault();
      const author = dom.wishAuthor.value.trim();
      const message = dom.wishMessage.value.trim();
      if (!author || !message) return;

      const todayLabel = new Date().toLocaleDateString('en-US', {
        month: 'short',
        day: 'numeric',
        year: 'numeric',
      });

      wishes = [{ author, message, date: todayLabel }, ...wishes].slice(0, 30);
      saveWishes(wishes);
      renderWishes(wishes);

      dom.wishAuthor.value = '';
      dom.wishMessage.value = '';
      launchConfettiBurst(60);
    });
  }

  /* ------------------------------------------------------------------------
     Ambient Twinkling Stars
     ------------------------------------------------------------------------ */
  function initStars() {
    if (!dom.starsLayer) return;
    const count = window.innerWidth < 640 ? 28 : 48;
    const fragment = document.createDocumentFragment();

    for (let i = 0; i < count; i += 1) {
      const star = document.createElement('span');
      star.className = 'star';
      const size = (Math.random() * 2.4 + 1.1).toFixed(1);
      star.style.width = `${size}px`;
      star.style.height = `${size}px`;
      star.style.left = `${(Math.random() * 100).toFixed(2)}%`;
      star.style.top = `${(Math.random() * 100).toFixed(2)}%`;
      star.style.setProperty('--dur', `${(Math.random() * 3.5 + 2.5).toFixed(2)}s`);
      star.style.setProperty('--delay', `${(Math.random() * 4).toFixed(2)}s`);
      fragment.appendChild(star);
    }

    dom.starsLayer.appendChild(fragment);
  }

  /* ------------------------------------------------------------------------
     Lightweight Canvas Confetti Engine
     ------------------------------------------------------------------------ */
  const confettiState = {
    ctx: null,
    particles: [],
    rafId: null,
  };

  const CONFETTI_COLORS = ['#f5a6bc', '#f2cf94', '#fff5eb', '#c69bff', '#ff8fb1', '#ffd670'];

  function resizeCanvas() {
    const canvas = dom.confettiCanvas;
    if (!canvas) return;
    const dpr = Math.min(window.devicePixelRatio || 1, 2);
    canvas.width = Math.floor(window.innerWidth * dpr);
    canvas.height = Math.floor(window.innerHeight * dpr);
    confettiState.ctx = canvas.getContext('2d');
    if (confettiState.ctx) {
      confettiState.ctx.setTransform(dpr, 0, 0, dpr, 0, 0);
    }
  }

  function launchConfettiBurst(amount = 80) {
    if (window.matchMedia('(prefers-reduced-motion: reduce)').matches) return;
    if (!confettiState.ctx) resizeCanvas();

    const width = window.innerWidth;
    const originY = window.innerHeight * 0.28;

    for (let i = 0; i < amount; i += 1) {
      const angle = (Math.random() * Math.PI) - Math.PI / 2;
      const speed = Math.random() * 7 + 3.5;
      confettiState.particles.push({
        x: width * (0.2 + Math.random() * 0.6),
        y: originY + (Math.random() * 40 - 20),
        vx: Math.sin(angle) * speed * 1.4,
        vy: -Math.abs(Math.cos(angle) * speed) - 2.2,
        gravity: 0.14 + Math.random() * 0.06,
        drag: 0.992,
        size: Math.random() * 7 + 4,
        color: CONFETTI_COLORS[Math.floor(Math.random() * CONFETTI_COLORS.length)],
        rotation: Math.random() * Math.PI * 2,
        spin: (Math.random() - 0.5) * 0.22,
        shape: Math.random() > 0.35 ? 'rect' : 'circle',
        alpha: 1,
      });
    }

    if (!confettiState.rafId) {
      confettiState.rafId = requestAnimationFrame(renderConfettiFrame);
    }
  }

  function renderConfettiFrame() {
    const ctx = confettiState.ctx;
    if (!ctx) return;

    const width = window.innerWidth;
    const height = window.innerHeight;
    ctx.clearRect(0, 0, width, height);

    confettiState.particles = confettiState.particles.filter((p) => {
      p.vx *= p.drag;
      p.vy = p.vy * p.drag + p.gravity;
      p.x += p.vx;
      p.y += p.vy;
      p.rotation += p.spin;

      if (p.y > height * 0.8) {
        p.alpha -= 0.022;
      }

      if (p.alpha <= 0 || p.y > height + 30) {
        return false;
      }

      ctx.save();
      ctx.globalAlpha = Math.max(0, p.alpha);
      ctx.translate(p.x, p.y);
      ctx.rotate(p.rotation);
      ctx.fillStyle = p.color;

      if (p.shape === 'circle') {
        ctx.beginPath();
        ctx.arc(0, 0, p.size * 0.45, 0, Math.PI * 2);
        ctx.fill();
      } else {
        ctx.fillRect(-p.size / 2, -p.size * 0.3, p.size, p.size * 0.6);
      }

      ctx.restore();
      return true;
    });

    if (confettiState.particles.length > 0) {
      confettiState.rafId = requestAnimationFrame(renderConfettiFrame);
    } else {
      ctx.clearRect(0, 0, width, height);
      confettiState.rafId = null;
    }
  }

  /* ------------------------------------------------------------------------
     Initialize Application
     ------------------------------------------------------------------------ */
  function init() {
    initTheme();
    initStars();
    resizeCanvas();
    window.addEventListener('resize', resizeCanvas);

    initCelebrationControls();
    initWishesWall();

    updateAllCounters();
    // Synchronize ticks cleanly with system clock
    setInterval(updateAllCounters, 1000);
  }

  if (document.readyState === 'loading') {
    document.addEventListener('DOMContentLoaded', init);
  } else {
    init();
  }
})();
