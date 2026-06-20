(() => {
  const $ = (sel, root = document) => root.querySelector(sel);
  const $$ = (sel, root = document) => Array.from(root.querySelectorAll(sel));

  // ---------- Navbar: Hamburger menu ----------
  const hamburger = $('#mobileMenu') ? null : null;
  const hamburgerBtn = document.querySelector('.hamburger');
  const mobileMenu = document.getElementById('mobileMenu');

  function setMenuOpen(isOpen) {
    if (!mobileMenu) return;
    mobileMenu.classList.toggle('open', isOpen);
    // keep aria state in sync
    if (hamburgerBtn) hamburgerBtn.setAttribute('aria-expanded', String(isOpen));
    mobileMenu.setAttribute('data-state', isOpen ? 'open' : 'closed');
  }

  if (hamburgerBtn && mobileMenu) {
    // default state
    setMenuOpen(false);

    const firstMenuItem = () => {
      return mobileMenu.querySelector('a, button');
    };

    hamburgerBtn.addEventListener('click', () => {
      const isOpen = mobileMenu.classList.contains('open');
      setMenuOpen(!isOpen);

      if (!isOpen) {
        // menu just opened
        firstMenuItem()?.focus();
      } else {
        hamburgerBtn.focus();
      }
    });


    document.addEventListener('click', (e) => {
      const target = e.target;
      if (!mobileMenu.classList.contains('open')) return;
      if (mobileMenu.contains(target) || hamburgerBtn.contains(target)) return;
      setMenuOpen(false);
    });

    $$(`#mobileMenu a, #mobileMenu button`).forEach((el) => {
      el.addEventListener('click', () => setMenuOpen(false));
    });
  }

  // ---------- Theme: Dark mode + localStorage ----------
  const THEME_KEY = 'taskflow-theme';
  const themeToggle = document.getElementById('themeToggle');

  function applyTheme(theme) {
    const root = document.documentElement;
    root.setAttribute('data-theme', theme);

    if (themeToggle) {
      const isDark = theme === 'dark';
      themeToggle.setAttribute('aria-pressed', String(isDark));
      // Update icon for clarity
      themeToggle.innerHTML = isDark ? '<span aria-hidden="true">☀️</span>' : '<span aria-hidden="true">🌙</span>';
      themeToggle.title = isDark ? 'Switch to light mode' : 'Switch to dark mode';
    }

    try {
      localStorage.setItem(THEME_KEY, theme);
    } catch (_) {
      // ignore
    }
  }

  function getPreferredTheme() {
    try {
      const saved = localStorage.getItem(THEME_KEY);
      if (saved === 'light' || saved === 'dark') return saved;
    } catch (_) {}

    // fallback to system
    const prefersDark = window.matchMedia && window.matchMedia('(prefers-color-scheme: dark)').matches;
    return prefersDark ? 'dark' : 'light';
  }

  const initialTheme = getPreferredTheme();
  applyTheme(initialTheme);

  if (themeToggle) {
    themeToggle.addEventListener('click', () => {
      const current = document.documentElement.getAttribute('data-theme') || 'light';
      applyTheme(current === 'dark' ? 'light' : 'dark');
    });
  }

  // ---------- Smooth scroll for data-scroll ----------
  document.addEventListener('click', (e) => {
    const a = e.target.closest('a[data-scroll]');
    if (!a) return;
    const href = a.getAttribute('href') || '';
    if (!href.startsWith('#')) return;

    const el = document.querySelector(href);
    if (!el) return;

    e.preventDefault();
    el.scrollIntoView({ behavior: 'smooth', block: 'start' });
  });

  // ---------- Footer year ----------
  const yearEl = document.getElementById('year');
  if (yearEl) yearEl.textContent = String(new Date().getFullYear());

  // ---------- Form Validation ----------
  const form = document.getElementById('contactForm');
  if (!form) return;

  const fields = {
    name: {
      input: document.getElementById('name'),
      error: document.getElementById('nameError')
    },
    email: {
      input: document.getElementById('email'),
      error: document.getElementById('emailError')
    },
    message: {
      input: document.getElementById('message'),
      error: document.getElementById('messageError')
    }
  };

  function showError(key, msg) {
    const { error, input } = fields[key];
    if (!error || !input) return;
    error.textContent = msg;
    error.classList.add('show');
    input.setAttribute('aria-invalid', 'true');
  }

  function clearError(key) {
    const { error, input } = fields[key];
    if (!error || !input) return;
    error.textContent = '';
    error.classList.remove('show');
    input.removeAttribute('aria-invalid');
  }

  function validateName() {
    const { input } = fields.name;
    const val = (input.value || '').trim();
    if (val.length < 2) {
      showError('name', 'Please enter your name (at least 2 characters).');
      return false;
    }
    clearError('name');
    return true;
  }

  function validateEmail() {
    const { input } = fields.email;
    const val = (input.value || '').trim();
    const emailRe = /^[^\s@]+@[^\s@]+\.[^\s@]+$/;
    if (!emailRe.test(val)) {
      showError('email', 'Please enter a valid email address.');
      return false;
    }
    clearError('email');
    return true;
  }

  function validateMessage() {
    const { input } = fields.message;
    const val = (input.value || '').trim();
    if (val.length < 10) {
      showError('message', 'Message must be at least 10 characters.');
      return false;
    }
    clearError('message');
    return true;
  }

  const statusLine = document.createElement('p');
  statusLine.className = 'form-status';
  statusLine.setAttribute('aria-live', 'polite');
  form.appendChild(statusLine);

  function setStatus(msg, kind = 'info') {
    statusLine.textContent = msg;
    statusLine.style.color = kind === 'success' ? 'var(--primary)' : kind === 'error' ? '#dc2626' : 'var(--text-secondary)';
  }

  function validateAll() {
    const ok = validateName() && validateEmail() && validateMessage();
    return ok;
  }

  // Live validation
  Object.keys(fields).forEach((key) => {
    const input = fields[key].input;
    if (!input) return;
    input.addEventListener('input', () => {
      if (statusLine) setStatus('');
      if (key === 'name') validateName();
      if (key === 'email') validateEmail();
      if (key === 'message') validateMessage();
    });
    input.addEventListener('blur', () => {
      if (key === 'name') validateName();
      if (key === 'email') validateEmail();
      if (key === 'message') validateMessage();
    });
  });

  form.addEventListener('submit', (e) => {
    e.preventDefault();

    const valid = validateAll();
    if (!valid) {
      setStatus('Please fix the highlighted fields and try again.', 'error');
      // focus first invalid field
      const firstInvalid = form.querySelector('[aria-invalid="true"]');
      if (firstInvalid) firstInvalid.focus();
      return;
    }

    setStatus('Thanks! Your message has been prepared for submission (demo).', 'success');

    // Demo behavior: clear inputs
    const submitBtn = form.querySelector('button[type="submit"]');
    const prevText = submitBtn ? submitBtn.textContent : '';
    if (submitBtn) {
      submitBtn.disabled = true;
      submitBtn.textContent = 'Submitting...';
    }

    window.setTimeout(() => {
      if (submitBtn) {
        submitBtn.disabled = false;
        submitBtn.textContent = prevText || 'Submit';
      }
      form.reset();
      // clear errors
      clearError('name');
      clearError('email');
      clearError('message');
      setStatus('Message sent successfully (demo).', 'success');
    }, 900);
  });

  // ---------- Bonus: Latest Blog Posts ----------
  const postsGrid = document.getElementById('postsGrid');
  const postsStatus = document.getElementById('postsStatus');

  if (postsGrid && postsStatus) {
    const truncate = (text, max = 100) => {
      const str = (text || '').toString().trim();
      if (str.length <= max) return str;
      return str.slice(0, max).trimEnd() + '…';
    };

    const escapeHtml = (str) =>
      (str || '')
        .replace(/&/g, '&amp;')
        .replace(/</g, '<')
        .replace(/>/g, '>')
        .replace(/"/g, '"')
        .replace(/'/g, '&#039;');

    const setError = () => {
      postsGrid.innerHTML = '';
      postsStatus.textContent = 'Failed to load posts. Please try again later.';
    };

    const renderPosts = (posts) => {
      lastPosts = posts.slice(0, 6);

      const first6 = lastPosts;
      const frag = document.createDocumentFragment();

      const titleByIndex = [
        'Improve Team Productivity',
        'Project Planning Best Practices',
        'Remote Collaboration Tips',
        'Agile Workflow Optimization',
        'Effective Task Prioritization',
        'Building High Performance Teams'
      ];

      // Convert JSONPlaceholder text into a business/professional summary without showing placeholder content.
      const businessDescriptionFrom = (post, i) => {
        const map = [
          'Turn busywork into clear execution with faster updates, focus-friendly workflows, and real-time visibility.',
          'Define milestones, assign owners, and keep scope under control—so teams ship on time with confidence.',
          'Reduce status uncertainty across time zones using shared context, ownership, and actionable team updates.',
          'Streamline standups and planning with lightweight structure that adapts as priorities change.',
          'Make better calls with simple signals: effort, impact, deadlines, and dependency awareness.',
          'Create alignment that scales—roles, accountability, and insights that drive sustainable performance.'
        ];
        const fallback = 'Practical strategies to improve execution, clarity, and collaboration for modern teams.';
        return map[i] || fallback;
      };

      first6.forEach((post, i) => {
        // Generate readable title based on card index (keeps the existing API + avoids Latin placeholder).
        const title = escapeHtml(titleByIndex[i] || post.title);
        const desc = escapeHtml(businessDescriptionFrom(post, i));

        const article = document.createElement('article');
        article.className = 'post-card';
        article.setAttribute('role', 'listitem');

        article.innerHTML = `
          <h3>${title}</h3>
          <p>${desc}</p>
          <div class="post-actions">
            <button
              type="button"
              class="btn btn-secondary"
              data-readmore="${post.id}"
              aria-label="Read more about ${title}"
            >
              Read More
            </button>
          </div>
        `;

        frag.appendChild(article);
      });

      postsGrid.innerHTML = '';
      postsGrid.appendChild(frag);
      postsStatus.textContent = '';
    };

    const loadPosts = async () => {
      try {
        postsStatus.textContent = 'Loading latest posts...';

        const res = await fetch('https://jsonplaceholder.typicode.com/posts', {
          cache: 'no-store'
        });

        if (!res.ok) throw new Error(`HTTP ${res.status}`);

        const posts = await res.json();
        renderPosts(posts);
      } catch (e) {
        setError();
      }
    };

    // Load on startup
    loadPosts();

    // Modal for Read More
    const modalId = 'postsModal';
    const modal = document.getElementById(modalId);

    const buildModal = () => {
      const el = document.createElement('div');
      el.id = modalId;
      el.setAttribute('role', 'dialog');
      el.setAttribute('aria-modal', 'true');
      el.setAttribute('aria-labelledby', 'postsModalTitle');
      el.setAttribute('aria-describedby', 'postsModalBody');
      el.style.cssText = `
        position:fixed;inset:0;display:none;align-items:center;justify-content:center;
        background:rgba(0,0,0,0.45);padding:18px;z-index:99999;
      `;

      el.innerHTML = `
        <div style="max-width:820px;width:100%;background:var(--surface);border:1px solid var(--border);border-radius:16px;box-shadow:var(--shadow);padding:18px;">
          <div style="display:flex;align-items:flex-start;justify-content:space-between;gap:14px;">
            <h3 id="postsModalTitle" style="margin:0;font-family:var(--heading-font);font-weight:900;letter-spacing:-0.1px;">Post</h3>
            <button type="button" id="postsModalClose" class="btn btn-ghost" aria-label="Close modal" style="border:1px solid var(--border);border-radius:14px;padding:10px 12px;">Close</button>
          </div>
          <div id="postsModalBody" style="margin-top:12px;color:var(--text-secondary);font-weight:600;white-space:pre-wrap;line-height:1.6;" tabindex="-1"></div>
        </div>
      `;

      document.body.appendChild(el);
      return el;
    };

    const ensureModal = () => {
      if (modal) return modal;
      return buildModal();
    };

    const openModal = (post) => {
      const m = ensureModal();
      const titleEl = document.getElementById('postsModalTitle');
      const bodyEl = document.getElementById('postsModalBody');
      const closeBtn = document.getElementById('postsModalClose');

      titleEl.textContent = escapeHtml(post.title);
      bodyEl.textContent = post.body;

      const previouslyFocused = document.activeElement;
      m.style.display = 'flex';
      m.dataset.prevFocus = previouslyFocused ? '1' : '0';
      closeBtn.focus();

      const close = () => {
        m.style.display = 'none';
        closeBtn.removeEventListener('click', close);
        document.removeEventListener('keydown', onKeyDown);
        // restore focus
        if (previouslyFocused && typeof previouslyFocused.focus === 'function') previouslyFocused.focus();
      };

      const onKeyDown = (ev) => {
        if (ev.key === 'Escape') close();
      };

      closeBtn.addEventListener('click', close, { once: true });
      document.addEventListener('keydown', onKeyDown);

      // close on outside click
      m.addEventListener(
        'click',
        (ev) => {
          if (ev.target === m) close();
        },
        { once: true }
      );
    };

    // Stores the last-rendered posts for the modal.
    let lastPosts = [];

    postsGrid.addEventListener('click', (e) => {
      const btn = e.target.closest('button[data-readmore]');
      if (!btn) return;

      const postId = Number(btn.getAttribute('data-readmore'));
      const post = lastPosts.find((p) => Number(p.id) === postId);

      if (!post) return;
      openModal(post);
    });
  }
})();



