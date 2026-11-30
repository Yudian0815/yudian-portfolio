'use strict';

(function () {
  /* Hero entrance animation */
  var heroTitle = document.getElementById('hero-heading');
  var heroSubtext = document.querySelector('.hero__subtext');
  var heroActions = document.querySelector('.hero__actions');
  var heroMedia = document.querySelector('.hero__media');

  if (heroTitle) {
    setTimeout(function () {
      heroTitle.classList.add('hero__title--visible');
    }, 0);
  }
  if (heroSubtext) {
    setTimeout(function () {
      heroSubtext.classList.add('hero__subtext--visible');
    }, 100);
  }
  if (heroActions) {
    setTimeout(function () {
      heroActions.classList.add('hero__actions--visible');
    }, 200);
  }
  if (heroMedia) {
    setTimeout(function () {
      heroMedia.classList.add('hero__media--visible');
    }, 150);
  }

  /* Smooth scroll for anchor links */
  document.querySelectorAll('a[href^="#"]').forEach(function (anchor) {
    anchor.addEventListener('click', function (e) {
      var href = this.getAttribute('href');
      if (href === '#') return;
      var target = document.querySelector(href);
      if (target) {
        e.preventDefault();
        target.scrollIntoView({ behavior: 'smooth', block: 'start' });
        /* View Work button scale pulse */
        var el = this;
        if (el.classList.contains('hero__btn--primary')) {
          el.classList.add('hero__btn--pulse');
          setTimeout(function () {
            el.classList.remove('hero__btn--pulse');
          }, 100);
        }
      }
    });
  });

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
  var email = 'yudian_dong15@yahoo.co.nz';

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

  /* FINRA: solid nav + reveal TOC after hero */
  if (document.body.classList.contains('case-study-finra')) {
    var finraNav = document.querySelector('.site-nav');
    var finraToc = document.querySelector('.case-toc');
    var finraHero = document.querySelector('.finra-hero');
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

      /* Near bottom of page: keep last section active */
      var doc = document.documentElement;
      if (
        activeId &&
        window.innerHeight + window.scrollY >= doc.scrollHeight - 4
      ) {
        activeId = tocSections[tocSections.length - 1].id;
      }

      setActiveToc(activeId);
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

})();
