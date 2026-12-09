'use strict';

(function () {
  /* Homepage hero: tangled thread untangles + tagline reveal */
  (function initHeroThread() {
    var svg = document.getElementById('hero-thread');
    var say = document.getElementById('hero-say');
    if (!svg || !say) return;

    var main = svg.querySelector('.hero-thread__main');
    var glint = svg.querySelector('.hero-thread__glint');
    var A = svg.querySelector('.hero-thread__a');
    var B = svg.querySelector('.hero-thread__b');
    if (!main || !glint || !A || !B) return;

    var reduced = window.matchMedia('(prefers-reduced-motion: reduce)').matches;
    var W = 1000;
    var MID = 90;
    var N = 900;
    var TAU = Math.PI * 2;
    var HOLD = 120;
    var PULL = 2100;
    var SPREAD = 1.05;

    function clamp(v) {
      return Math.min(1, Math.max(0, v));
    }
    function inOut(x) {
      return x < 0.5 ? 4 * x * x * x : 1 - Math.pow(-2 * x + 2, 3) / 2;
    }
    function smooth(x) {
      return x * x * (3 - 2 * x);
    }

    var parts = say.textContent.trim().split(/\s+/);
    say.innerHTML = parts
      .map(function (w, i) {
        var cls = i === parts.length - 1 ? 'w key' : 'w';
        return '<span class="' + cls + '" style="--i:' + i + '">' + w + '</span>';
      })
      .join(' ');
    var words = Array.prototype.slice.call(say.children);
    var key = words[words.length - 1];

    function render(P, time) {
      var d = '';
      for (var i = 0; i < N; i++) {
        var t = i / (N - 1);
        /* Broader envelope + denser loops so the start reads as a real knot */
        var env = Math.pow(Math.sin(Math.PI * t), 0.42);
        var r = env * (52 + 20 * Math.sin(TAU * 1.7 * t + 0.6) + 10 * Math.sin(TAU * 4.1 * t));
        var th = TAU * 26 * t;
        var cx =
          t * W +
          r * Math.cos(th) +
          env * 34 * Math.cos(TAU * 3.2 * t + 1) +
          env * 14 * Math.cos(TAU * 7.5 * t + 0.4);
        var cy =
          MID +
          r * Math.sin(th) * 0.95 +
          env * 30 * Math.sin(TAU * 3.2 * t + 0.2) +
          env * 12 * Math.sin(TAU * 7.5 * t + 1.1) +
          2 * Math.sin(time * 1.6 + t * 9);
        var e = smooth(clamp(P * (1 + SPREAD) - t * SPREAD));
        var k = 1 - e;
        var x = t * W * e + cx * k;
        var y = MID * e + cy * k;
        d += (i ? 'L' : 'M') + x.toFixed(1) + ' ' + y.toFixed(1);
        if (i === 0) {
          A.setAttribute('cx', x);
          A.setAttribute('cy', y);
        }
        if (i === N - 1) {
          B.setAttribute('cx', x);
          B.setAttribute('cy', y);
        }
      }
      main.setAttribute('d', d);
      glint.setAttribute('d', d);
    }

    /* Same left-to-right pull wave as the thread, so words unlock with the untangle tip */
    function syncWords(P) {
      var n = words.length;
      for (var i = 0; i < n; i++) {
        var t = n === 1 ? 0 : i / (n - 1);
        var e = smooth(clamp(P * (1 + SPREAD) - t * SPREAD));
        if (e > 0.18) {
          words[i].classList.add('on');
        }
      }
    }

    if (reduced) {
      render(1, 0);
      words.forEach(function (w) {
        w.classList.add('on');
      });
      if (key) key.classList.add('lit');
      return;
    }

    var t0 = null;
    var flashStarted = false;

    function loop(ms) {
      if (t0 === null) t0 = ms;
      var P = inOut(clamp((ms - t0 - HOLD) / PULL));
      render(P, ms / 1000);
      syncWords(P);
      /* Flash/settle kick in just before the pull fully finishes */
      if (P >= 0.92 && !flashStarted) {
        flashStarted = true;
        svg.classList.add('is-flash');
        var hero = document.getElementById('hero');
        if (hero) hero.classList.add('is-settle');
        var pill = document.querySelector('.hero-pill');
        if (pill) pill.classList.add('is-sheen');
        setTimeout(function () {
          if (key) key.classList.add('lit');
        }, 480);
      }
      if (P >= 1) return;
      requestAnimationFrame(loop);
    }

    requestAnimationFrame(loop);
  })();

  /* Smooth scroll for in-page anchors (incl. Work → #work projects) */
  function getSiteNavOffset() {
    var nav = document.querySelector('.site-nav');
    return (nav ? nav.offsetHeight : 72) + 12;
  }

  function scrollToHashTarget(hash, smooth) {
    if (!hash || hash === '#') return false;
    var target = document.querySelector(hash);
    if (!target) return false;
    var top =
      target.getBoundingClientRect().top + window.scrollY - getSiteNavOffset();
    window.scrollTo({
      top: Math.max(0, top),
      behavior: smooth ? 'smooth' : 'auto',
    });
    return true;
  }

  document.querySelectorAll('a[href*="#"]').forEach(function (anchor) {
    anchor.addEventListener('click', function (e) {
      var href = this.getAttribute('href');
      if (!href || href === '#') return;
      var hashIndex = href.indexOf('#');
      if (hashIndex === -1) return;
      var hash = href.slice(hashIndex);
      var path = href.slice(0, hashIndex);
      var samePage =
        !path ||
        path === window.location.pathname.split('/').pop() ||
        path === window.location.href.split('#')[0];
      /* Only intercept when the target exists on this page */
      if (!samePage && path && path !== 'index.html') return;
      if (path && path !== 'index.html' && !document.querySelector(hash)) return;
      if (!document.querySelector(hash)) return;
      e.preventDefault();
      scrollToHashTarget(hash, true);
      if (history.replaceState) {
        history.replaceState(null, '', hash);
      }
    });
  });

  if (window.location.hash) {
    window.setTimeout(function () {
      scrollToHashTarget(window.location.hash, false);
    }, 0);
  }

  /* Mobile nav overlay */
  var navToggle = document.querySelector('.site-nav__toggle');
  var navOverlay = document.querySelector('.site-nav__overlay');

  function setNavOpen(isOpen) {
    if (!navToggle || !navOverlay) return;
    navToggle.classList.toggle('site-nav__toggle--open', isOpen);
    navOverlay.classList.toggle('site-nav__overlay--open', isOpen);
    document.body.classList.toggle('nav-open', isOpen);
    navToggle.setAttribute('aria-expanded', isOpen ? 'true' : 'false');
    navOverlay.setAttribute('aria-hidden', isOpen ? 'false' : 'true');
  }

  if (navToggle && navOverlay) {
    navToggle.addEventListener('click', function () {
      var isOpen = navOverlay.classList.contains('site-nav__overlay--open');
      setNavOpen(!isOpen);
    });

    navOverlay.addEventListener('click', function (event) {
      var target = event.target;
      var clickedLink = target.closest('[data-nav-link]');
      var clickedOutside = !target.closest('.site-nav__overlay-menu');
      if (clickedLink || clickedOutside) {
        setNavOpen(false);
      }
    });

    window.addEventListener('keydown', function (event) {
      if (event.key === 'Escape') {
        setNavOpen(false);
      }
    });

    if (window.matchMedia) {
      window.matchMedia('(min-width: 768px)').addEventListener('change', function (e) {
        if (e.matches) setNavOpen(false);
      });
    }
  }

  /* Case study scroll reveal – trigger slightly early for smoother transition */
  var revealEls = document.querySelectorAll('.reveal');
  if (revealEls.length > 0) {
    var revealObserver = new IntersectionObserver(
      function (entries) {
        entries.forEach(function (entry) {
          if (entry.isIntersecting) {
            entry.target.classList.add('visible');
            revealObserver.unobserve(entry.target);
          }
        });
      },
      { threshold: 0.1, rootMargin: '0px 0px 60px 0px' }
    );
    revealEls.forEach(function (el) {
      revealObserver.observe(el);
    });
  }

  /* Page scroll progress bar (about page) */
  var progressBar = document.querySelector('.page-progress__bar');
  if (progressBar) {
    var lastProgress = -1;
    var ticking = false;

    function updateProgress() {
      ticking = false;
      var doc = document.documentElement;
      var scrollTop = window.scrollY || doc.scrollTop || 0;
      var docHeight = doc.scrollHeight - window.innerHeight;
      var progress = docHeight > 0 ? scrollTop / docHeight : 0;
      if (progress < 0) progress = 0;
      if (progress > 1) progress = 1;
      if (Math.abs(progress - lastProgress) > 0.001) {
        progressBar.style.transform = 'scaleX(' + progress + ')';
        lastProgress = progress;
      }
    }

    function onScrollOrResize() {
      if (!ticking) {
        window.requestAnimationFrame(updateProgress);
        ticking = true;
      }
    }

    window.addEventListener('scroll', onScrollOrResize);
    window.addEventListener('resize', onScrollOrResize);
    updateProgress();
  }

  /* Copy Email */
  var copyBtn = document.getElementById('copy-email');
  var email = 'yudiandong15@gmail.com';

  if (copyBtn) {
    copyBtn.addEventListener('click', function () {
      if (navigator.clipboard && navigator.clipboard.writeText) {
        navigator.clipboard.writeText(email).then(function () {
          copyBtn.textContent = 'Copied!';
          setTimeout(function () {
            copyBtn.textContent = 'Copy Email';
          }, 2000);
        }).catch(function () {
          copyBtn.textContent = 'Copy Email';
        });
      } else {
        copyBtn.textContent = 'Copy Email';
      }
    });
  }

  /* Chat widget (homepage only) */
  var chatWidget = document.getElementById('chat-widget');
  var chatTrigger = document.getElementById('chat-trigger');
  var chatPopup = document.getElementById('chat-popup');
  var chatClose = document.getElementById('chat-close');
  var chatOverlay = document.getElementById('chat-overlay');

  if (chatWidget && chatTrigger && chatPopup && chatClose) {
    function openChat() {
      chatPopup.classList.add('is-open');
      if (chatOverlay) chatOverlay.classList.add('is-open');
      chatTrigger.setAttribute('aria-expanded', 'true');
      chatPopup.setAttribute('aria-hidden', 'false');
      if (chatOverlay) chatOverlay.setAttribute('aria-hidden', 'false');
    }

    function closeChat() {
      chatPopup.classList.remove('is-open');
      if (chatOverlay) chatOverlay.classList.remove('is-open');
      chatTrigger.setAttribute('aria-expanded', 'false');
      chatPopup.setAttribute('aria-hidden', 'true');
      if (chatOverlay) chatOverlay.setAttribute('aria-hidden', 'true');
    }

    chatTrigger.addEventListener('click', function () {
      if (chatPopup.classList.contains('is-open')) {
        closeChat();
      } else {
        openChat();
      }
    });

    chatClose.addEventListener('click', closeChat);

    if (chatOverlay) {
      chatOverlay.addEventListener('click', closeChat);
    }

    document.addEventListener('click', function (e) {
      if (!chatPopup.classList.contains('is-open')) return;
      if (e.target.closest('.chat-popup') || e.target.closest('.chat-trigger')) return;
      closeChat();
    });
  }

  /* Tennis photo lightbox (about page) */
  var tennisLightbox = document.getElementById('tennis-lightbox');
  var tennisLightboxImg = document.getElementById('tennis-lightbox-img');
  var tennisLightboxClose = document.getElementById('tennis-lightbox-close');
  var tennisLightboxPrev = document.getElementById('tennis-lightbox-prev');
  var tennisLightboxNext = document.getElementById('tennis-lightbox-next');
  var bounceCardsContainer = document.getElementById('bounce-cards-container');

  if (
    tennisLightbox &&
    tennisLightboxImg &&
    tennisLightboxClose &&
    tennisLightboxPrev &&
    tennisLightboxNext &&
    bounceCardsContainer
  ) {
    var tennisSlides = [];
    bounceCardsContainer.querySelectorAll('.bounce-card').forEach(function (card) {
      var img = card.querySelector('img');
      if (!img) return;
      var cropPx = card.getAttribute('data-lightbox-crop-src-px');
      tennisSlides.push({
        src: img.getAttribute('data-lightbox-src') || img.getAttribute('src'),
        alt: img.getAttribute('alt') || '',
        cropSrcPx: cropPx ? parseFloat(cropPx, 10) : 0
      });
    });

    var tennisIndex = 0;
    var tennisFocusBefore = null;

    function clearTennisLightboxCrop() {
      tennisLightboxImg.style.clipPath = '';
      tennisLightboxImg.style.webkitClipPath = '';
    }

    function applyTennisLightboxCrop() {
      clearTennisLightboxCrop();
      var s = tennisSlides[tennisIndex];
      if (!s || !s.cropSrcPx || s.cropSrcPx <= 0) return;

      function setClipFromNatural() {
        var h = tennisLightboxImg.naturalHeight;
        if (!h) return;
        var pct = (s.cropSrcPx / h) * 100;
        var v = 'inset(' + pct + '% 0 0 0)';
        tennisLightboxImg.style.clipPath = v;
        tennisLightboxImg.style.webkitClipPath = v;
      }

      if (tennisLightboxImg.complete && tennisLightboxImg.naturalHeight) {
        setClipFromNatural();
      } else {
        tennisLightboxImg.onload = function () {
          tennisLightboxImg.onload = null;
          setClipFromNatural();
        };
      }
    }

    function showTennisSlide(i) {
      if (!tennisSlides.length) return;
      tennisIndex = (i + tennisSlides.length) % tennisSlides.length;
      var s = tennisSlides[tennisIndex];
      clearTennisLightboxCrop();
      tennisLightboxImg.setAttribute('src', s.src);
      tennisLightboxImg.setAttribute('alt', s.alt);
      applyTennisLightboxCrop();
    }

    function openTennisLightbox(startIndex) {
      if (!tennisSlides.length) return;
      tennisFocusBefore = document.activeElement;
      showTennisSlide(startIndex);
      tennisLightbox.classList.add('is-open');
      tennisLightbox.setAttribute('aria-hidden', 'false');
      document.body.classList.add('tennis-lightbox-open');
      tennisLightboxClose.focus();
    }

    function closeTennisLightbox() {
      tennisLightbox.classList.remove('is-open');
      tennisLightbox.setAttribute('aria-hidden', 'true');
      document.body.classList.remove('tennis-lightbox-open');
      tennisLightboxImg.onload = null;
      clearTennisLightboxCrop();
      tennisLightboxImg.removeAttribute('src');
      if (tennisFocusBefore && typeof tennisFocusBefore.focus === 'function') {
        tennisFocusBefore.focus();
      }
      tennisFocusBefore = null;
    }

    bounceCardsContainer.querySelectorAll('.bounce-card').forEach(function (card) {
      card.addEventListener('click', function (e) {
        e.preventDefault();
        var idx = parseInt(card.getAttribute('data-index'), 10);
        if (isNaN(idx)) idx = 0;
        openTennisLightbox(idx);
      });
      card.addEventListener('keydown', function (e) {
        if (e.key !== 'Enter' && e.key !== ' ') return;
        e.preventDefault();
        var idx = parseInt(card.getAttribute('data-index'), 10);
        if (isNaN(idx)) idx = 0;
        openTennisLightbox(idx);
      });
    });

    tennisLightboxClose.addEventListener('click', closeTennisLightbox);
    tennisLightbox.querySelectorAll('[data-lightbox-close]').forEach(function (el) {
      el.addEventListener('click', closeTennisLightbox);
    });
    tennisLightboxPrev.addEventListener('click', function (e) {
      e.stopPropagation();
      showTennisSlide(tennisIndex - 1);
    });
    tennisLightboxNext.addEventListener('click', function (e) {
      e.stopPropagation();
      showTennisSlide(tennisIndex + 1);
    });

    document.addEventListener(
      'keydown',
      function (e) {
        if (!tennisLightbox.classList.contains('is-open')) return;
        if (e.key === 'Escape') {
          e.preventDefault();
          closeTennisLightbox();
          return;
        }
        if (e.key === 'ArrowLeft') {
          e.preventDefault();
          showTennisSlide(tennisIndex - 1);
        }
        if (e.key === 'ArrowRight') {
          e.preventDefault();
          showTennisSlide(tennisIndex + 1);
        }
      },
      true
    );
  }

  /* Slack redesign expand lightbox */
  var slackExpandLightbox = document.getElementById('slack-expand-lightbox');
  var slackExpandImg = document.getElementById('slack-expand-img');
  var slackExpandClose = document.getElementById('slack-expand-close');
  var slackExpandTriggers = document.querySelectorAll('.slack-design__expand');

  if (slackExpandLightbox && slackExpandImg && slackExpandTriggers.length) {
    var slackExpandFocusBefore = null;

    function openSlackExpand(src, alt) {
      if (!src) return;
      slackExpandFocusBefore = document.activeElement;
      slackExpandImg.setAttribute('src', src);
      slackExpandImg.setAttribute('alt', alt || '');
      slackExpandLightbox.classList.add('is-open');
      slackExpandLightbox.setAttribute('aria-hidden', 'false');
      document.body.classList.add('slack-expand-open');
      if (slackExpandClose) slackExpandClose.focus();
    }

    function closeSlackExpand() {
      slackExpandLightbox.classList.remove('is-open');
      slackExpandLightbox.setAttribute('aria-hidden', 'true');
      document.body.classList.remove('slack-expand-open');
      slackExpandImg.removeAttribute('src');
      if (slackExpandFocusBefore && typeof slackExpandFocusBefore.focus === 'function') {
        slackExpandFocusBefore.focus();
      }
      slackExpandFocusBefore = null;
    }

    slackExpandTriggers.forEach(function (btn) {
      btn.addEventListener('click', function () {
        openSlackExpand(
          btn.getAttribute('data-expand-src'),
          btn.getAttribute('data-expand-alt')
        );
      });
    });

    slackExpandLightbox.querySelectorAll('[data-expand-close]').forEach(function (el) {
      el.addEventListener('click', closeSlackExpand);
    });

    document.addEventListener(
      'keydown',
      function (e) {
        if (!slackExpandLightbox.classList.contains('is-open')) return;
        if (e.key === 'Escape') {
          e.preventDefault();
          closeSlackExpand();
        }
      },
      true
    );
  }

  /* Nest / FINRA expand lightbox */
  var nestExpandLightbox = document.getElementById('nest-expand-lightbox');
  var nestExpandImg = document.getElementById('nest-expand-img');
  var nestExpandCaption = document.getElementById('nest-expand-caption');
  var nestExpandClose = document.getElementById('nest-expand-close');
  var nestExpandTriggers = document.querySelectorAll('.nest-expand');

  if (nestExpandLightbox && nestExpandImg && nestExpandTriggers.length) {
    var nestExpandFocusBefore = null;

    function openNestExpand(src, alt, caption) {
      if (!src) return;
      nestExpandFocusBefore = document.activeElement;
      nestExpandImg.setAttribute('src', src);
      nestExpandImg.setAttribute('alt', alt || '');
      if (nestExpandCaption) {
        if (caption) {
          nestExpandCaption.textContent = caption;
          nestExpandCaption.hidden = false;
        } else {
          nestExpandCaption.textContent = '';
          nestExpandCaption.hidden = true;
        }
      }
      nestExpandLightbox.classList.add('is-open');
      nestExpandLightbox.setAttribute('aria-hidden', 'false');
      document.body.classList.add('nest-expand-open');
      if (nestExpandClose) nestExpandClose.focus();
    }

    function closeNestExpand() {
      nestExpandLightbox.classList.remove('is-open');
      nestExpandLightbox.setAttribute('aria-hidden', 'true');
      document.body.classList.remove('nest-expand-open');
      nestExpandImg.removeAttribute('src');
      if (nestExpandCaption) {
        nestExpandCaption.textContent = '';
        nestExpandCaption.hidden = true;
      }
      if (nestExpandFocusBefore && typeof nestExpandFocusBefore.focus === 'function') {
        nestExpandFocusBefore.focus();
      }
      nestExpandFocusBefore = null;
    }

    nestExpandTriggers.forEach(function (btn) {
      btn.addEventListener('click', function () {
        var captionEl = btn.parentElement
          ? btn.parentElement.querySelector('.finra-shot__caption')
          : null;
        openNestExpand(
          btn.getAttribute('data-expand-src'),
          btn.getAttribute('data-expand-alt'),
          captionEl ? captionEl.textContent.trim() : ''
        );
      });
    });

    nestExpandLightbox.querySelectorAll('[data-expand-close]').forEach(function (el) {
      el.addEventListener('click', closeNestExpand);
    });

    document.addEventListener(
      'keydown',
      function (e) {
        if (!nestExpandLightbox.classList.contains('is-open')) return;
        if (e.key === 'Escape') {
          e.preventDefault();
          closeNestExpand();
        }
      },
      true
    );
  }

  /* Nav profile portrait lightbox */
  var avatarBtn = document.querySelector('.site-nav__avatar-btn');

  if (avatarBtn) {
    var portraitSrc = avatarBtn.getAttribute('data-portrait-src') || 'images/hero-portrait.jpg';
    var portraitFocusBefore = null;

    var portraitLightbox = document.createElement('div');
    portraitLightbox.id = 'portrait-lightbox';
    portraitLightbox.className = 'portrait-lightbox';
    portraitLightbox.setAttribute('role', 'dialog');
    portraitLightbox.setAttribute('aria-modal', 'true');
    portraitLightbox.setAttribute('aria-label', 'Profile photo');
    portraitLightbox.setAttribute('aria-hidden', 'true');
    portraitLightbox.innerHTML =
      '<div class="portrait-lightbox__backdrop" data-portrait-close tabindex="-1"></div>' +
      '<button type="button" class="portrait-lightbox__close" id="portrait-lightbox-close" data-portrait-close aria-label="Tap to close">Tap to close</button>' +
      '<div class="portrait-lightbox__stage">' +
      '<img id="portrait-lightbox-img" src="" alt="Yu Dian Dong profile photo" class="portrait-lightbox__img" decoding="async" />' +
      '</div>';
    document.body.appendChild(portraitLightbox);

    var portraitLightboxImg = document.getElementById('portrait-lightbox-img');
    var portraitLightboxClose = document.getElementById('portrait-lightbox-close');

    function openPortraitLightbox() {
      portraitFocusBefore = document.activeElement;
      portraitLightboxImg.setAttribute('src', portraitSrc);
      portraitLightbox.classList.add('is-open');
      portraitLightbox.setAttribute('aria-hidden', 'false');
      document.body.classList.add('portrait-lightbox-open');
      if (portraitLightboxClose) portraitLightboxClose.focus();
    }

    function closePortraitLightbox() {
      portraitLightbox.classList.remove('is-open');
      portraitLightbox.setAttribute('aria-hidden', 'true');
      document.body.classList.remove('portrait-lightbox-open');
      portraitLightboxImg.removeAttribute('src');
      if (portraitFocusBefore && typeof portraitFocusBefore.focus === 'function') {
        portraitFocusBefore.focus();
      }
      portraitFocusBefore = null;
    }

    avatarBtn.addEventListener('click', function (e) {
      e.preventDefault();
      e.stopPropagation();
      openPortraitLightbox();
    });

    portraitLightbox.querySelectorAll('[data-portrait-close]').forEach(function (el) {
      el.addEventListener('click', closePortraitLightbox);
    });

    document.addEventListener(
      'keydown',
      function (e) {
        if (!portraitLightbox.classList.contains('is-open')) return;
        if (e.key === 'Escape') {
          e.preventDefault();
          closePortraitLightbox();
        }
      },
      true
    );
  }

  /* FINRA / Deloitte: solid nav + reveal TOC after hero */
  if (
    document.body.classList.contains('case-study-finra') ||
    document.body.classList.contains('case-study-deloitte')
  ) {
    var finraNav = document.querySelector('.site-nav');
    var finraToc = document.querySelector('.case-toc');
    var finraHero =
      document.querySelector('.finra-hero') ||
      document.querySelector('.dlt-hero');
    var finraChromeTicking = false;

    function updateFinraChrome() {
      var pastHero = false;
      if (finraHero) {
        pastHero = finraHero.getBoundingClientRect().bottom <= 72;
      } else {
        pastHero = window.scrollY > 24;
      }

      if (finraNav) {
        finraNav.classList.toggle('is-solid', window.scrollY > 24 || pastHero);
      }
      if (finraToc) {
        finraToc.classList.toggle('is-revealed', pastHero);
      }
      finraChromeTicking = false;
    }

    function onFinraChromeScroll() {
      if (!finraChromeTicking) {
        window.requestAnimationFrame(updateFinraChrome);
        finraChromeTicking = true;
      }
    }

    window.addEventListener('scroll', onFinraChromeScroll, { passive: true });
    window.addEventListener('resize', onFinraChromeScroll);
    updateFinraChrome();

    /* Research comparator flip cards */
    (function initFinraFlips() {
      var row = document.querySelector('[data-finra-flips]');
      if (!row) return;
      var cards = Array.prototype.slice.call(row.querySelectorAll('[data-finra-flip]'));
      if (!cards.length) return;
      var reduceMotion = window.matchMedia('(prefers-reduced-motion: reduce)').matches;

      function setFlipped(card, on) {
        card.classList.toggle('is-flipped', on);
        card.setAttribute('aria-pressed', on ? 'true' : 'false');
      }

      cards.forEach(function (card) {
        /* Click/tap only — no hover peek. Scroll moves the card under a
           stationary cursor and would otherwise flip them back. */
        card.addEventListener('click', function () {
          setFlipped(card, !card.classList.contains('is-flipped'));
        });
      });

      if (reduceMotion) {
        cards.forEach(function (card) {
          setFlipped(card, true);
        });
        return;
      }

      var flippedIn = false;
      var flipObserver = new IntersectionObserver(
        function (entries) {
          entries.forEach(function (entry) {
            if (!entry.isIntersecting || flippedIn) return;
            flippedIn = true;
            flipObserver.disconnect();
            cards.forEach(function (card, i) {
              window.setTimeout(function () {
                setFlipped(card, true);
              }, 520 + i * 140);
            });
          });
        },
        { threshold: 0.45, rootMargin: '0px 0px -8% 0px' }
      );
      flipObserver.observe(row);
    })();
  }

  /* Case study sticky TOC + scrollspy */
  var tocRoot = document.querySelector('.case-toc');
  if (tocRoot) {
    var tocLinks = Array.prototype.slice.call(
      tocRoot.querySelectorAll('[data-toc-link]')
    );
    var tocSections = tocLinks
      .map(function (link) {
        var id = link.getAttribute('href');
        if (!id || id.charAt(0) !== '#') return null;
        var section = document.querySelector(id);
        return section ? { id: id.slice(1), link: link, section: section } : null;
      })
      .filter(Boolean);

    function getNavOffset() {
      var nav = document.querySelector('.site-nav');
      var navHeight = nav ? nav.offsetHeight : 72;
      return navHeight + 16;
    }

    function setActiveToc(id) {
      tocLinks.forEach(function (link) {
        var isActive = !!id && link.getAttribute('href') === '#' + id;
        link.classList.toggle('is-active', isActive);
        if (isActive) {
          link.setAttribute('aria-current', 'true');
        } else {
          link.removeAttribute('aria-current');
        }
      });
    }

    var thanksSection = document.querySelector('.thanks-section');

    function updateTocEndVisibility() {
      if (!thanksSection) return;
      var hide = thanksSection.getBoundingClientRect().top < window.innerHeight * 0.72;
      tocRoot.classList.toggle('is-ended', hide);
    }

    function updateActiveFromScroll() {
      if (!tocSections.length) return;
      var offset = getNavOffset() + 8;
      var activeId = null;

      for (var i = 0; i < tocSections.length; i++) {
        var top = tocSections[i].section.getBoundingClientRect().top;
        if (top - offset <= 0) {
          activeId = tocSections[i].id;
        } else {
          break;
        }
      }

      /* When TOC is visible but the first section hasn't pinned yet, light it. */
      if (
        !activeId &&
        tocRoot.classList.contains('is-revealed') &&
        !tocRoot.classList.contains('is-ended')
      ) {
        activeId = tocSections[0].id;
      }

      /*
       * Short last sections (e.g. FINRA Try It) often never pin under the
       * nav before thanks/footer. Light the last TOC item once that section
       * enters the upper reading zone.
       */
      var last = tocSections[tocSections.length - 1];
      var lastTop = last.section.getBoundingClientRect().top;
      if (lastTop - offset <= window.innerHeight * 0.35) {
        activeId = last.id;
      }

      setActiveToc(activeId);
      updateTocEndVisibility();
    }

    var tocTicking = false;
    function onTocScroll() {
      if (!tocTicking) {
        window.requestAnimationFrame(function () {
          updateActiveFromScroll();
          tocTicking = false;
        });
        tocTicking = true;
      }
    }

    tocLinks.forEach(function (link) {
      link.addEventListener('click', function (e) {
        var href = link.getAttribute('href');
        var target = href ? document.querySelector(href) : null;
        if (!target) return;
        e.preventDefault();
        var top =
          target.getBoundingClientRect().top + window.scrollY - getNavOffset();
        window.scrollTo({ top: Math.max(0, top), behavior: 'smooth' });
        setActiveToc(href.slice(1));
        if (history.replaceState) {
          history.replaceState(null, '', href);
        }
      });
    });

    window.addEventListener('scroll', onTocScroll, { passive: true });
    window.addEventListener('resize', onTocScroll);
    updateActiveFromScroll();
  }

  /* Deloitte NDA: 4-digit unlock (code 0815, persists across visits) */
  (function initDeloitteNda() {
    var STORAGE_KEY = 'yd-deloitte-unlocked';
    var CODE = '0815';
    var pageGate = document.getElementById('deloitte-nda-gate');
    var lockCards = Array.prototype.slice.call(
      document.querySelectorAll('[data-nda-lock="deloitte"]')
    );

    function readStore(store) {
      try {
        return store.getItem(STORAGE_KEY) === '1';
      } catch (err) {
        return false;
      }
    }

    function isUnlocked() {
      if (readStore(localStorage)) return true;
      if (readStore(sessionStorage)) {
        try {
          localStorage.setItem(STORAGE_KEY, '1');
        } catch (err) {}
        return true;
      }
      return false;
    }

    function syncUnlockedUi() {
      var unlocked = isUnlocked();
      document.documentElement.classList.toggle('deloitte-unlocked', unlocked);
      if (unlocked) {
        document.documentElement.classList.remove('deloitte-locked');
      }
      lockCards.forEach(function (card) {
        card.classList.toggle('is-unlocked', unlocked);
        card.setAttribute(
          'aria-label',
          unlocked
            ? 'Deloitte × SCADpro'
            : 'Deloitte × SCADpro, locked under NDA. Enter code to open.'
        );
      });
    }

    function setUnlocked() {
      try {
        localStorage.setItem(STORAGE_KEY, '1');
      } catch (err) {}
      try {
        sessionStorage.setItem(STORAGE_KEY, '1');
      } catch (err) {}
      syncUnlockedUi();
    }

    function wirePins(root, onSuccess) {
      var pinsWrap = root.querySelector('[data-nda-pins]');
      var pins = Array.prototype.slice.call(
        root.querySelectorAll('.nda-gate__pin')
      );
      var errorEl = root.querySelector('[data-nda-error]');
      if (!pinsWrap || pins.length !== 4) return;

      function values() {
        return pins.map(function (pin) {
          return (pin.value || '').replace(/\D/g, '').slice(0, 1);
        }).join('');
      }

      function clearPins(focusFirst) {
        pins.forEach(function (pin) {
          pin.value = '';
        });
        if (focusFirst !== false) pins[0].focus();
      }

      function showError() {
        if (errorEl) errorEl.hidden = false;
        pinsWrap.classList.remove('is-wrong');
        void pinsWrap.offsetWidth;
        pinsWrap.classList.add('is-wrong');
        clearPins(true);
      }

      function tryUnlock() {
        var code = values();
        if (code.length < 4) return;
        if (code === CODE) {
          if (errorEl) errorEl.hidden = true;
          pinsWrap.classList.remove('is-wrong');
          setUnlocked();
          onSuccess();
          return;
        }
        showError();
      }

      pins.forEach(function (pin, index) {
        pin.addEventListener('input', function () {
          var digit = (pin.value || '').replace(/\D/g, '').slice(-1);
          pin.value = digit;
          if (errorEl) errorEl.hidden = true;
          pinsWrap.classList.remove('is-wrong');
          if (digit && index < pins.length - 1) {
            pins[index + 1].focus();
          }
          if (values().length === 4) tryUnlock();
        });

        pin.addEventListener('keydown', function (event) {
          if (event.key === 'Backspace' && !pin.value && index > 0) {
            pins[index - 1].focus();
            pins[index - 1].value = '';
            event.preventDefault();
          }
          if (event.key === 'ArrowLeft' && index > 0) {
            pins[index - 1].focus();
            event.preventDefault();
          }
          if (event.key === 'ArrowRight' && index < pins.length - 1) {
            pins[index + 1].focus();
            event.preventDefault();
          }
          if (event.key === 'Enter') tryUnlock();
        });

        pin.addEventListener('paste', function (event) {
          var text = (event.clipboardData || window.clipboardData).getData('text') || '';
          var digits = text.replace(/\D/g, '').slice(0, 4).split('');
          if (!digits.length) return;
          event.preventDefault();
          pins.forEach(function (p, i) {
            p.value = digits[i] || '';
          });
          if (digits.length === 4) {
            tryUnlock();
          } else {
            pins[Math.min(digits.length, pins.length - 1)].focus();
          }
        });

        pin.addEventListener('focus', function () {
          pin.select();
        });
      });

      return {
        focus: function () {
          pins[0].focus();
        },
        reset: function () {
          if (errorEl) errorEl.hidden = true;
          pinsWrap.classList.remove('is-wrong');
          clearPins(false);
        }
      };
    }

    function ensureModal() {
      var existing = document.getElementById('deloitte-nda-modal');
      if (existing) return existing;

      var modal = document.createElement('div');
      modal.id = 'deloitte-nda-modal';
      modal.className = 'nda-gate nda-gate--modal';
      modal.hidden = true;
      modal.setAttribute('aria-hidden', 'true');
      modal.innerHTML =
        '<div class="nda-gate__panel" role="dialog" aria-modal="true" aria-labelledby="deloitte-nda-modal-title">' +
        '<button type="button" class="nda-gate__dismiss" data-nda-dismiss aria-label="Close">×</button>' +
        '<div class="nda-gate__icon" aria-hidden="true">' +
        '<svg width="28" height="28" viewBox="0 0 24 24" fill="none">' +
        '<path d="M8 11V8a4 4 0 0 1 8 0v3" stroke="currentColor" stroke-width="1.75" stroke-linecap="round"/>' +
        '<rect x="6" y="11" width="12" height="10" rx="2.5" stroke="currentColor" stroke-width="1.75"/>' +
        '<circle cx="12" cy="16" r="1.25" fill="currentColor"/>' +
        '</svg></div>' +
        '<p class="nda-gate__eyebrow">Protected under NDA</p>' +
        '<h2 class="nda-gate__title" id="deloitte-nda-modal-title">Enter the 4-digit code</h2>' +
        '<p class="nda-gate__copy">This case study is confidential. Ask Yu Dian for access.</p>' +
        '<form class="nda-gate__form" autocomplete="off" novalidate>' +
        '<div class="nda-gate__pins" data-nda-pins>' +
        '<input class="nda-gate__pin" type="password" inputmode="numeric" pattern="[0-9]*" maxlength="1" aria-label="Digit 1" autocomplete="one-time-code">' +
        '<input class="nda-gate__pin" type="password" inputmode="numeric" pattern="[0-9]*" maxlength="1" aria-label="Digit 2" autocomplete="off">' +
        '<input class="nda-gate__pin" type="password" inputmode="numeric" pattern="[0-9]*" maxlength="1" aria-label="Digit 3" autocomplete="off">' +
        '<input class="nda-gate__pin" type="password" inputmode="numeric" pattern="[0-9]*" maxlength="1" aria-label="Digit 4" autocomplete="off">' +
        '</div>' +
        '<p class="nda-gate__error" data-nda-error hidden>That code doesn’t match. Try again.</p>' +
        '</form></div>';
      document.body.appendChild(modal);
      return modal;
    }

    syncUnlockedUi();

    if (pageGate) {
      var pageControls = wirePins(pageGate, function () {
        pageGate.hidden = true;
        pageGate.setAttribute('aria-hidden', 'true');
        document.body.style.overflow = '';
      });

      if (!isUnlocked()) {
        pageGate.hidden = false;
        pageGate.setAttribute('aria-hidden', 'false');
        document.body.style.overflow = 'hidden';
        window.setTimeout(function () {
          if (pageControls) pageControls.focus();
        }, 30);
      } else {
        pageGate.hidden = true;
        pageGate.setAttribute('aria-hidden', 'true');
      }
    }

    if (lockCards.length) {
      var modal = ensureModal();
      var pendingHref = 'case-study-deloitte.html';
      var modalControls = wirePins(modal, function () {
        syncUnlockedUi();
        closeModal();
        window.location.href = pendingHref;
      });

      function openModal(href) {
        pendingHref = href || 'case-study-deloitte.html';
        if (modalControls) modalControls.reset();
        modal.hidden = false;
        modal.setAttribute('aria-hidden', 'false');
        document.body.style.overflow = 'hidden';
        window.setTimeout(function () {
          if (modalControls) modalControls.focus();
        }, 30);
      }

      function closeModal() {
        modal.hidden = true;
        modal.setAttribute('aria-hidden', 'true');
        document.body.style.overflow = '';
      }

      modal.addEventListener('click', function (event) {
        if (event.target === modal || event.target.hasAttribute('data-nda-dismiss')) {
          closeModal();
        }
      });

      document.addEventListener('keydown', function (event) {
        if (event.key === 'Escape' && !modal.hidden) closeModal();
      });

      lockCards.forEach(function (card) {
        card.addEventListener(
          'click',
          function (event) {
            if (isUnlocked()) return;
            event.preventDefault();
            event.stopPropagation();
            openModal(card.getAttribute('data-nda-href') || card.getAttribute('href'));
          },
          true
        );
      });
    }
  })();

  /* About hero: departure-board flaps */
  (function initAboutHero() {
    var hero = document.querySelector('.about-hero');
    if (!hero) return;

    var delay = 0;

    hero.querySelectorAll('[data-flap]').forEach(function (dd) {
      var go = dd.hasAttribute('data-go');
      var text = dd.getAttribute('data-flap') || '';
      Array.prototype.forEach.call(text, function (c) {
        var flap = document.createElement('span');
        flap.className =
          'about-flap' +
          (c === ' ' ? ' about-flap--sp' : '') +
          (go ? ' about-flap--go' : '');
        flap.setAttribute('aria-hidden', 'true');
        var inner = document.createElement('span');
        inner.style.animationDelay = delay++ * 45 + 400 + 'ms';
        inner.innerHTML = c === ' ' ? '&nbsp;' : c;
        flap.appendChild(inner);
        dd.appendChild(flap);
      });
      var sr = document.createElement('span');
      sr.style.cssText =
        'position:absolute;width:1px;height:1px;overflow:hidden;clip:rect(0 0 0 0)';
      sr.textContent = text;
      dd.appendChild(sr);
    });

  })();

})();
