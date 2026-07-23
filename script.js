/* ============================================================
   Stackly — Healthcare Doctors — Interactivity
   ============================================================ */

/* ---------- Page loader — shows for a minimum of 3s on every page ---------- */
(function () {
  var loader = document.getElementById('pageLoader');
  if (!loader) return;

  document.documentElement.classList.add('is-loading');
  document.body && document.body.classList.add('is-loading');

  var MIN_DISPLAY_MS = 3000;
  var start = Date.now();

  function hideLoader() {
    var elapsed = Date.now() - start;
    var remaining = Math.max(MIN_DISPLAY_MS - elapsed, 0);
    setTimeout(function () {
      loader.classList.add('loaded');
      document.body.classList.remove('is-loading');
    }, remaining);
  }

  if (document.readyState === 'complete') {
    hideLoader();
  } else {
    window.addEventListener('load', hideLoader);
  }
})();

document.addEventListener('DOMContentLoaded', function () {

  /* ---------- Scroll-reveal animations (sitewide) ---------- */
  (function () {
    var selector = [
      'section', '.card', '.doctor-card', '.service-detail-card',
      '.blog-post-card', '.contact-info-card', '.mpv-card', '.testi-card',
      '.doc-card', '.auth-split-wrap', '.dash-topbar', '.dash-stat-card', '.dash-panel'
    ].join(', ');

    var targets = Array.prototype.slice.call(document.querySelectorAll(selector));
    var directional = Array.prototype.slice.call(
      document.querySelectorAll('.reveal-left, .reveal-right, .reveal-scale')
    );

    targets.forEach(function (el) {
      el.classList.add('reveal');
      var siblingIndex = Array.prototype.indexOf.call(
        el.parentElement ? el.parentElement.children : [], el
      );
      el.style.transitionDelay = (Math.min(Math.max(siblingIndex, 0), 5) * 0.07) + 's';
    });

    var allTargets = targets.concat(directional);
    if (!allTargets.length) return;

    if (!('IntersectionObserver' in window)) {
      allTargets.forEach(function (el) { el.classList.add('revealed'); });
      return;
    }

    var observer = new IntersectionObserver(function (entries) {
      entries.forEach(function (entry) {
        if (entry.isIntersecting) {
          entry.target.classList.add('revealed');
          observer.unobserve(entry.target);
        }
      });
    }, { threshold: 0.12, rootMargin: '0px 0px -40px 0px' });

    allTargets.forEach(function (el) { observer.observe(el); });
  })();

  /* ---------- Navbar: condense + gain depth on scroll ---------- */
  (function () {
    var navbar = document.querySelector('.navbar');
    if (!navbar) return;
    function onScroll() {
      navbar.classList.toggle('scrolled', window.scrollY > 10);
    }
    window.addEventListener('scroll', onScroll, { passive: true });
    onScroll();
  })();

  /* ---------- Buttons: cursor-following spotlight ---------- */
  (function () {
    var spotlightSelector = [
      '.nav-btn', '.consult-btn', '.booking-btn', '.send-btn', '.view-btn',
      '.blue-btn', '.more-about-btn', '.auth-submit-btn', '.cta-contact-btn',
      '.error-btn-solid', '.more-btn'
    ].join(', ');
    document.querySelectorAll(spotlightSelector).forEach(function (btn) {
      btn.addEventListener('mousemove', function (e) {
        var rect = btn.getBoundingClientRect();
        btn.style.setProperty('--mx', (e.clientX - rect.left) + 'px');
        btn.style.setProperty('--my', (e.clientY - rect.top) + 'px');
      });
    });
  })();

  /* ---------- Card tilt (pointer devices only) ---------- */
  (function () {
    if (!window.matchMedia || !window.matchMedia('(hover: hover) and (pointer: fine)').matches) return;
    var tiltSelector = [
      '.card', '.doctor-card', '.service-detail-card',
      '.mpv-card', '.contact-info-card', '.blog-post-card', '.testi-card'
    ].join(', ');

    document.querySelectorAll(tiltSelector).forEach(function (el) {
      el.addEventListener('mousemove', function (e) {
        var rect = el.getBoundingClientRect();
        var px = (e.clientX - rect.left) / rect.width - 0.5;
        var py = (e.clientY - rect.top) / rect.height - 0.5;
        var rx = (py * -6).toFixed(2);
        var ry = (px * 6).toFixed(2);
        el.style.transform = 'perspective(900px) rotateX(' + rx + 'deg) rotateY(' + ry + 'deg) translateY(-8px)';
      });
      el.addEventListener('mouseleave', function () {
        el.style.transform = '';
      });
    });
  })();

  /* ---------- Password show/hide toggle ---------- */
  document.querySelectorAll('.password-toggle').forEach(function (btn) {
    btn.addEventListener('click', function () {
      var targetId = btn.getAttribute('data-target');
      var input = document.getElementById(targetId);
      if (!input) return;
      var icon = btn.querySelector('i');
      var showing = input.type === 'text';
      input.type = showing ? 'password' : 'text';
      if (icon) {
        icon.classList.toggle('fa-eye', showing);
        icon.classList.toggle('fa-eye-slash', !showing);
      }
      btn.setAttribute('aria-label', showing ? 'Show password' : 'Hide password');
    });
  });

  /* ---------- Shared field-error helper ---------- */
  function setFieldError(inputId, errorId, message) {
    var input = document.getElementById(inputId);
    var errorEl = errorId ? document.getElementById(errorId) : null;
    if (input) input.classList.toggle('input-error', !!message);
    if (errorEl) errorEl.textContent = message || '';
  }

  var EMAIL_PATTERN = /^[^\s@]+@[^\s@]+\.[^\s@]+$/;

  var ROLE_DASHBOARDS = {
    patient: 'patient-dashboard.html',
    doctor: 'doctor-dashboard.html',
    admin: 'admin-dashboard.html'
  };

  /* ---------- Mobile Nav Toggle ---------- */
  var navToggle = document.getElementById('navToggle');
  var navLinks = document.getElementById('navLinks');

  if (navToggle && navLinks) {
    navToggle.addEventListener('click', function () {
      navLinks.classList.toggle('open');
      navToggle.classList.toggle('open');
    });

    navLinks.querySelectorAll('a').forEach(function (link) {
      link.addEventListener('click', function () {
        navLinks.classList.remove('open');
        navToggle.classList.remove('open');
      });
    });
  }

  /* ---------- Scrollspy: highlight active nav link ---------- */
  var sections = Array.prototype.slice.call(document.querySelectorAll('section[id], footer[id]'));
  var navAnchors = navLinks ? Array.prototype.slice.call(navLinks.querySelectorAll('a')) : [];

  // Only fragment links ("#id") pointing at a section on *this* page are
  // managed dynamically. Links to other pages (e.g. "about.html" or
  // "index.html#doctors") are left exactly as authored, since their
  // "active" state marks which page we're on, not scroll position.
  var spyAnchors = navAnchors.filter(function (a) {
    var href = a.getAttribute('href');
    return href && href.charAt(0) === '#';
  });

  function updateActiveLink() {
    if (!spyAnchors.length) return;
    var scrollPos = window.scrollY + 120;
    var current = sections[0];
    sections.forEach(function (sec) {
      if (sec.offsetTop <= scrollPos) current = sec;
    });
    spyAnchors.forEach(function (a) {
      a.classList.toggle('active', a.getAttribute('href') === '#' + current.id);
    });
  }

  if (sections.length && spyAnchors.length) {
    window.addEventListener('scroll', updateActiveLink, { passive: true });
    updateActiveLink();
  }

  /* ---------- Animated stat counters ---------- */
  var statNumbers = document.querySelectorAll('.stat-number');
  var statsAnimated = false;

  function animateStats() {
    if (statsAnimated) return;
    var statsBar = document.querySelector('.stats-bar');
    if (!statsBar) return;
    var rect = statsBar.getBoundingClientRect();
    if (rect.top > window.innerHeight || rect.bottom < 0) return;

    statsAnimated = true;
    statNumbers.forEach(function (el) {
      var target = parseInt(el.getAttribute('data-count'), 10) || 0;
      var suffix = el.getAttribute('data-suffix') || '';
      var current = 0;
      var duration = 1200;
      var steps = Math.max(target, 20);
      var stepTime = Math.max(duration / steps, 16);

      var timer = setInterval(function () {
        current += Math.ceil(target / steps);
        if (current >= target) {
          current = target;
          clearInterval(timer);
        }
        el.textContent = current + suffix;
      }, stepTime);
    });
  }

  window.addEventListener('scroll', animateStats, { passive: true });
  animateStats();

  /* ---------- Services slider ---------- */
  var servicesGrid = document.getElementById('servicesGrid');
  var leftArrow = document.getElementById('serviceLeftArrow');
  var rightArrow = document.getElementById('serviceRightArrow');

  if (servicesGrid && leftArrow && rightArrow) {
    var slideIndex = 0;

    function getCardStep() {
      var card = servicesGrid.querySelector('.service-card');
      if (!card) return 0;
      var gap = parseFloat(getComputedStyle(servicesGrid).columnGap) || 16;
      return card.getBoundingClientRect().width + gap;
    }

    function visibleCount() {
      var viewport = servicesGrid.parentElement.getBoundingClientRect().width;
      var step = getCardStep();
      return step ? Math.max(Math.round(viewport / step), 1) : 1;
    }

    function maxIndex() {
      var total = servicesGrid.children.length;
      return Math.max(total - visibleCount(), 0);
    }

    function renderSlide() {
      var step = getCardStep();
      servicesGrid.style.transform = 'translateX(-' + (slideIndex * step) + 'px)';
      leftArrow.disabled = slideIndex <= 0;
      rightArrow.disabled = slideIndex >= maxIndex();
    }

    leftArrow.addEventListener('click', function () {
      slideIndex = Math.max(slideIndex - 1, 0);
      renderSlide();
    });

    rightArrow.addEventListener('click', function () {
      slideIndex = Math.min(slideIndex + 1, maxIndex());
      renderSlide();
    });

    window.addEventListener('resize', function () {
      slideIndex = Math.min(slideIndex, maxIndex());
      renderSlide();
    });

    renderSlide();
  }

  /* ---------- Doctors carousel dots (pagination indicator) ---------- */
  var carouselDots = document.querySelectorAll('#carouselDots .dot');
  carouselDots.forEach(function (dot) {
    dot.addEventListener('click', function () {
      carouselDots.forEach(function (d) { d.classList.remove('active'); });
      dot.classList.add('active');
    });
  });

  /* ---------- Testimonial slider (generalized, reusable per page) ---------- */
  function initTestimonialCycler(opts) {
    var cardEl = document.getElementById(opts.cardId);
    if (!cardEl) return;

    var textEl = document.getElementById(opts.textId);
    var nameEl = document.getElementById(opts.nameId);
    var roleEl = document.getElementById(opts.roleId);
    var imgEl = opts.imgId ? document.getElementById(opts.imgId) : null;
    var dots = document.querySelectorAll('#' + opts.dotsWrapId + ' .' + opts.dotClass);

    function setTestimonial(idx) {
      var t = opts.data[idx];
      if (!t) return;
      cardEl.style.opacity = 0;
      setTimeout(function () {
        if (textEl) textEl.textContent = t.text;
        if (nameEl) nameEl.textContent = t.name;
        if (roleEl) roleEl.textContent = t.role;
        if (imgEl && t.img) imgEl.src = t.img;
        cardEl.style.opacity = 1;
      }, 180);
      dots.forEach(function (d, i) { d.classList.toggle('active', i === idx); });
    }

    dots.forEach(function (dot) {
      dot.addEventListener('click', function () {
        setTestimonial(parseInt(dot.getAttribute('data-index'), 10));
      });
    });

    if (dots.length) {
      var idx = 0;
      setInterval(function () {
        idx = (idx + 1) % opts.data.length;
        setTestimonial(idx);
      }, 6000);
    }
  }

  var homeTestimonials = [
    {
      text: "Quickly fashion backend strategic theme areas with virtual growth strategies. Authoritatively formulate competitive experiences rather than granular manufactured products granular intelle capital without equity invested",
      name: "John D. Alexon",
      role: "Psycologist",
      img: "assets/images/avatar-15-48.webp"
    },
    {
      text: "Dramatically engage top-line web services vis-a-vis cutting-edge deliverables. Proactively envisioned multimedia based expertise and cross-media growth strategies for our patients every single day.",
      name: "Merina B. Banty",
      role: "Gynocologist",
      img: "assets/images/avatar-32-48.webp"
    },
    {
      text: "Completely synergize resource taxing relationships via premier niche markets. Professionally cultivate one-to-one customer service with robust ideas while patient satisfaction stays our top priority.",
      name: "Mark X. Philip",
      role: "Dentist",
      img: "assets/images/avatar-51-48.webp"
    }
  ];

  initTestimonialCycler({
    cardId: 'reviewCard',
    textId: 'reviewText',
    nameId: 'reviewerName',
    roleId: 'reviewerRole',
    imgId: 'reviewerImg',
    dotsWrapId: 'testiDots',
    dotClass: 'testi-dot',
    data: homeTestimonials
  });

  /* About page — happy patients testimonial card */
  var aboutTestimonials = [
    {
      text: "Commerce end interfaces with collaborative growth strategies wireless recapitualize one-to-one potentialities through client-focused stackly of web-readiness. Appropriately enhance seamless alignments after team solutions forward growth for corporate web-readiness.",
      name: "Mededi Hassan MH",
      role: "Satisfi Edclient",
      img: "assets/images/avatar-15-48.webp"
    },
    {
      text: "Proactively pursue premium infrastructures through cross-platform architectures. The staff took the time to explain every step of my treatment and I always felt cared for during every visit.",
      name: "Carla J. Ibsen",
      role: "Recovered Patient",
      img: "assets/images/avatar-25-48.webp"
    },
    {
      text: "Assertively disseminate cross functional users after cross-media leadership. From booking to follow-up, the whole experience felt personal, prompt, and genuinely reassuring.",
      name: "Tomas R. Whitfield",
      role: "Long-term Patient",
      img: "assets/images/avatar-33-48.webp"
    }
  ];

  initTestimonialCycler({
    cardId: 'aboutTestiCard',
    textId: 'aboutReviewText',
    nameId: 'aboutReviewerName',
    roleId: 'aboutReviewerRole',
    imgId: 'aboutReviewerImg',
    dotsWrapId: 'aboutTestiDots',
    dotClass: 'tdot',
    data: aboutTestimonials
  });

  /* ---------- Appointment form validation (per-field) ---------- */
  var appointForm = document.getElementById('appointForm');
  var appointFormMsg = document.getElementById('appointFormMsg');

  if (appointForm) {
    appointForm.addEventListener('submit', function (e) {
      e.preventDefault();

      var name = document.getElementById('apName');
      var email = document.getElementById('apEmail');
      var subject = document.getElementById('apSubject');

      setFieldError('apName', 'apNameError', '');
      setFieldError('apEmail', 'apEmailError', '');
      setFieldError('apSubject', 'apSubjectError', '');

      var valid = true;
      if (!name.value.trim()) { setFieldError('apName', 'apNameError', 'Please enter your name.'); valid = false; }
      if (!email.value.trim()) { setFieldError('apEmail', 'apEmailError', 'Email is required.'); valid = false; }
      else if (!EMAIL_PATTERN.test(email.value.trim())) { setFieldError('apEmail', 'apEmailError', 'Enter a valid email address.'); valid = false; }
      if (!subject.value.trim()) { setFieldError('apSubject', 'apSubjectError', 'Please enter a subject.'); valid = false; }

      if (!valid) {
        appointFormMsg.textContent = 'Please fix the highlighted fields.';
        appointFormMsg.className = 'form-msg error';
        return;
      }

      appointFormMsg.textContent = 'Thanks! Your appointment request has been sent — we will contact you shortly.';
      appointFormMsg.className = 'form-msg success';
      appointForm.reset();
    });
  }

  /* ---------- Footer newsletter subscribe ---------- */
  var subscribeForm = document.getElementById('subscribeForm');
  var subscribeMsg = document.getElementById('subscribeMsg');

  if (subscribeForm) {
    subscribeForm.addEventListener('submit', function (e) {
      e.preventDefault();
      var emailInput = document.getElementById('subscribeEmail');
      var emailPattern = /^[^\s@]+@[^\s@]+\.[^\s@]+$/;

      if (!emailPattern.test(emailInput.value.trim())) {
        subscribeMsg.textContent = 'Please enter a valid e-mail address.';
        subscribeMsg.style.color = '#ff8a80';
        return;
      }

      subscribeMsg.textContent = 'Subscribed! Thanks for joining our newsletter.';
      subscribeMsg.style.color = '#90caf9';
      subscribeForm.reset();
    });
  }

  /* ---------- Back to top button ---------- */
  var backToTop = document.getElementById('backToTop');

  if (backToTop) {
    window.addEventListener('scroll', function () {
      backToTop.classList.toggle('show', window.scrollY > 500);
    }, { passive: true });

    backToTop.addEventListener('click', function () {
      window.scrollTo({ top: 0, behavior: 'smooth' });
    });
  }

  /* ---------- Role tabs (Patient / Doctor / Admin) — login & signup ---------- */
  function initRoleTabs(opts) {
    var wrap = document.getElementById(opts.tabsId);
    if (!wrap) return;

    var tabs = wrap.querySelectorAll('.role-tab');
    var hiddenInput = document.getElementById(opts.hiddenInputId);
    var roleLabel = document.getElementById(opts.roleLabelId);
    var roleFields = opts.roleFieldsSelector ? document.querySelectorAll(opts.roleFieldsSelector) : [];

    function labelFor(role) {
      return role.charAt(0).toUpperCase() + role.slice(1);
    }

    function selectRole(role) {
      tabs.forEach(function (t) {
        t.classList.toggle('active', t.getAttribute('data-role') === role);
      });
      if (hiddenInput) hiddenInput.value = role;
      if (roleLabel) roleLabel.textContent = labelFor(role);
      roleFields.forEach(function (field) {
        field.hidden = field.getAttribute('data-role-field') !== role;
      });
    }

    tabs.forEach(function (tab) {
      tab.addEventListener('click', function () {
        selectRole(tab.getAttribute('data-role'));
      });
    });
  }

  initRoleTabs({
    tabsId: 'loginRoleTabs',
    hiddenInputId: 'loginRole',
    roleLabelId: 'loginRoleLabel'
  });

  initRoleTabs({
    tabsId: 'signupRoleTabs',
    hiddenInputId: 'signupRole',
    roleLabelId: 'signupRoleLabel',
    roleFieldsSelector: '.role-field'
  });

  /* ---------- Login form (per-field validation + role dashboard redirect) ---------- */
  var loginForm = document.getElementById('loginForm');
  var loginFormMsg = document.getElementById('loginFormMsg');

  if (loginForm) {
    loginForm.addEventListener('submit', function (e) {
      e.preventDefault();

      var email = document.getElementById('loginEmail');
      var password = document.getElementById('loginPassword');
      var role = document.getElementById('loginRole').value;

      setFieldError('loginEmail', 'loginEmailError', '');
      setFieldError('loginPassword', 'loginPasswordError', '');

      var valid = true;
      if (!email.value.trim()) { setFieldError('loginEmail', 'loginEmailError', 'Email is required.'); valid = false; }
      else if (!EMAIL_PATTERN.test(email.value.trim())) { setFieldError('loginEmail', 'loginEmailError', 'Enter a valid email address.'); valid = false; }
      if (!password.value.trim()) { setFieldError('loginPassword', 'loginPasswordError', 'Password is required.'); valid = false; }

      if (!valid) {
        loginFormMsg.textContent = 'Please fix the highlighted fields.';
        loginFormMsg.className = 'form-msg error';
        return;
      }

      var roleLabel = role.charAt(0).toUpperCase() + role.slice(1);
      loginFormMsg.textContent = 'Logged in as ' + roleLabel + '! Redirecting to your dashboard…';
      loginFormMsg.className = 'form-msg success';

      var destination = ROLE_DASHBOARDS[role] || 'index.html';
      setTimeout(function () { window.location.href = destination; }, 900);
    });
  }

  /* ---------- Signup form (per-field validation + role dashboard redirect) ---------- */
  var signupForm = document.getElementById('signupForm');
  var signupFormMsg = document.getElementById('signupFormMsg');

  if (signupForm) {
    signupForm.addEventListener('submit', function (e) {
      e.preventDefault();

      var name = document.getElementById('signupName');
      var email = document.getElementById('signupEmail');
      var password = document.getElementById('signupPassword');
      var confirm = document.getElementById('signupConfirm');
      var terms = document.getElementById('signupTerms');
      var role = document.getElementById('signupRole').value;

      ['signupName', 'signupEmail', 'signupPassword', 'signupConfirm'].forEach(function (id) {
        setFieldError(id, id + 'Error', '');
      });
      setFieldError('signupTerms', 'signupTermsError', '');

      var valid = true;
      if (!name.value.trim()) { setFieldError('signupName', 'signupNameError', 'Please enter your full name.'); valid = false; }
      if (!email.value.trim()) { setFieldError('signupEmail', 'signupEmailError', 'Email is required.'); valid = false; }
      else if (!EMAIL_PATTERN.test(email.value.trim())) { setFieldError('signupEmail', 'signupEmailError', 'Enter a valid email address.'); valid = false; }
      if (!password.value) { setFieldError('signupPassword', 'signupPasswordError', 'Password is required.'); valid = false; }
      else if (password.value.length < 6) { setFieldError('signupPassword', 'signupPasswordError', 'Use at least 6 characters.'); valid = false; }
      if (!confirm.value) { setFieldError('signupConfirm', 'signupConfirmError', 'Please confirm your password.'); valid = false; }
      else if (confirm.value !== password.value) { setFieldError('signupConfirm', 'signupConfirmError', 'Passwords do not match.'); valid = false; }
      if (!terms.checked) { setFieldError('signupTerms', 'signupTermsError', 'You must agree to the Terms and Conditions.'); valid = false; }

      if (!valid) {
        signupFormMsg.textContent = 'Please fix the highlighted fields.';
        signupFormMsg.className = 'form-msg error';
        return;
      }

      var roleLabel = role.charAt(0).toUpperCase() + role.slice(1);
      signupFormMsg.textContent = roleLabel + ' account created for ' + name.value.trim() + '! Redirecting to your dashboard…';
      signupFormMsg.className = 'form-msg success';

      var destination = ROLE_DASHBOARDS[role] || 'index.html';
      setTimeout(function () { window.location.href = destination; }, 1100);
    });
  }

  /* ---------- 404 page — Go Back button ---------- */
  var goBackBtn = document.getElementById('goBackBtn');
  if (goBackBtn) {
    goBackBtn.addEventListener('click', function () {
      if (window.history.length > 1) {
        window.history.back();
      } else {
        window.location.href = 'index.html';
      }
    });
  }

  /* ---------- Dashboard mobile sidebar toggle ---------- */
  var dashMobileToggle = document.getElementById('dashMobileToggle');
  var dashSidebar = document.getElementById('dashSidebar');
  if (dashMobileToggle && dashSidebar) {
    dashMobileToggle.addEventListener('click', function () {
      dashSidebar.classList.toggle('open');
    });
    document.addEventListener('click', function (e) {
      if (!dashSidebar.classList.contains('open')) return;
      if (dashSidebar.contains(e.target) || dashMobileToggle.contains(e.target)) return;
      dashSidebar.classList.remove('open');
    });
  }

});
