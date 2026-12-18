// Writings filter: topic + search together
(function () {
  var chips = document.querySelectorAll('.chip[data-filter]');
  var cards = document.querySelectorAll('#cards .card');
  var empty = document.getElementById('emptyNote');
  var search = document.getElementById('writingSearch');
  var state = { topic: 'all', query: '' };
  function apply() {
    var shown = 0;
    cards.forEach(function (card) {
      var topicOk = state.topic === 'all' || (card.getAttribute('data-topics') || '').split(' ').indexOf(state.topic) !== -1;
      var q = state.query.trim().toLowerCase();
      var searchOk = !q || (card.getAttribute('data-search') || '').toLowerCase().indexOf(q) !== -1;
      var ok = topicOk && searchOk;
      card.style.display = ok ? '' : 'none';
      if (ok) shown++;
    });
    chips.forEach(function (chip) {
      chip.setAttribute('aria-pressed', chip.getAttribute('data-filter') === state.topic ? 'true' : 'false');
    });
    if (empty) empty.style.display = shown === 0 ? 'block' : 'none';
  }
  chips.forEach(function (chip) {
    chip.addEventListener('click', function () { state.topic = chip.getAttribute('data-filter'); apply(); });
  });
  document.querySelectorAll('[data-topic-link]').forEach(function (link) {
    link.addEventListener('click', function () { state.topic = link.getAttribute('data-topic-link'); apply(); });
  });
  if (search) search.addEventListener('input', function () { state.query = search.value; apply(); });
})();

// Reading progress bar on article pages
(function () {
  var bar = document.getElementById('readingProgressBar');
  if (!bar) return;
  function update() {
    var doc = document.documentElement;
    var max = doc.scrollHeight - window.innerHeight;
    var pct = max > 0 ? Math.min(100, Math.max(0, (window.scrollY / max) * 100)) : 0;
    bar.style.width = pct + '%';
  }
  window.addEventListener('scroll', update, { passive: true });
  window.addEventListener('resize', update);
  update();
})();

// Share buttons
(function () {
  var row = document.querySelector('.share-row');
  if (!row) return;
  var url = window.location.href;
  var title = document.title;
  var fb = row.querySelector('[data-share="facebook"]');
  var wa = row.querySelector('[data-share="whatsapp"]');
  var copy = row.querySelector('[data-share="copy"]');
  var status = row.querySelector('.share-status');
  if (fb) fb.href = 'https://www.facebook.com/sharer/sharer.php?u=' + encodeURIComponent(url);
  if (wa) wa.href = 'https://wa.me/?text=' + encodeURIComponent(title + ' ' + url);
  if (copy) copy.addEventListener('click', function () {
    function done() { if (status) status.textContent = 'লিংক কপি হয়েছে'; }
    if (navigator.clipboard && navigator.clipboard.writeText) {
      navigator.clipboard.writeText(url).then(done, function () { if (status) status.textContent = url; });
    } else if (status) status.textContent = url;
  });
})();


// Light / dark mode toggle (default: system preference; choice remembered)
(function () {
  var btn = document.getElementById('themeToggle');
  var mq = window.matchMedia ? window.matchMedia('(prefers-color-scheme: dark)') : null;
  function current() { return document.documentElement.getAttribute('data-theme') === 'dark' ? 'dark' : 'light'; }
  function sync() { if (btn) btn.setAttribute('aria-pressed', current() === 'dark' ? 'true' : 'false'); }
  sync();
  if (btn) {
    btn.addEventListener('click', function () {
      var next = current() === 'dark' ? 'light' : 'dark';
      document.documentElement.setAttribute('data-theme', next);
      try { localStorage.setItem('onuronon-theme', next); } catch (e) {}
      sync();
    });
  }
  if (mq && mq.addEventListener) {
    mq.addEventListener('change', function (e) {
      var saved = null;
      try { saved = localStorage.getItem('onuronon-theme'); } catch (err) {}
      if (saved !== 'light' && saved !== 'dark') {
        document.documentElement.setAttribute('data-theme', e.matches ? 'dark' : 'light');
        sync();
      }
    });
  }
})();

// Syllabus accordion: opening one chapter closes the others
(function () {
  var items = document.querySelectorAll('details.syl');
  items.forEach(function (item) {
    item.addEventListener('toggle', function () {
      if (!item.open) return;
      items.forEach(function (other) { if (other !== item) other.open = false; });
    });
  });
})();

// Newsletter signup: Google Form link if set in data-newsletter-form, otherwise email fallback
(function () {
  var form = document.querySelector('.newsletter-form');
  if (!form) return;
  form.addEventListener('submit', function (e) {
    e.preventDefault();
    var input = form.querySelector('input[type="email"]');
    var status = document.querySelector('.newsletter-status');
    var email = input ? input.value.trim() : '';
    if (!email || email.indexOf('@') < 1 || email.indexOf('.') < 0) {
      if (status) status.textContent = 'সঠিক ইমেইল ঠিকানা দিন।';
      if (input) input.focus();
      return;
    }
    var formUrl = form.getAttribute('data-newsletter-form');
    if (formUrl) {
      window.open(formUrl, '_blank', 'noopener');
      if (status) status.textContent = 'ফর্মটি নতুন ট্যাবে খুলেছে, সেখানে ইমেইলটি জমা দিন।';
      return;
    }
    var subject = encodeURIComponent('অনুরণন নিউজলেটার সাবস্ক্রিপশন');
    var body = encodeURIComponent('আমি অনুরণনের নিউজলেটার পেতে চাই।\nআমার ইমেইল: ' + email);
    window.location.href = 'mailto:onuronondu.bd@gmail.com?subject=' + subject + '&body=' + body;
    if (status) status.textContent = 'আপনার ইমেইল অ্যাপ খুলছে, সেখান থেকে পাঠিয়ে দিলেই সাবস্ক্রিপশন সম্পন্ন হবে।';
  });
})();

// Magazine reader features: bookmark, font size, continue reading, highlight notes
(function () {
  function load(k, d) { try { var v = JSON.parse(localStorage.getItem(k)); return v == null ? d : v; } catch (e) { return d; } }
  function save(k, v) { try { localStorage.setItem(k, JSON.stringify(v)); } catch (e) {} }
  var BN = '০১২৩৪৫৬৭৮৯';
  function bn(n) { return String(Math.round(n)).replace(/[0-9]/g, function (d) { return BN[d]; }); }

  // Font size (shared across articles)
  var steps = [0.9, 1, 1.12, 1.25, 1.4];
  var step = load('onuronon-reader-step', 1);
  if (steps[step] == null) step = 1;
  function applySize() { document.documentElement.style.setProperty('--reader-scale', steps[step]); }
  applySize();

  var articles = document.querySelectorAll('.article-page[data-reader-slug]');
  articles.forEach(function (art) {
    var slug = art.getAttribute('data-reader-slug');
    var title = art.getAttribute('data-reader-title') || document.title;
    var attrUrl = art.getAttribute('data-reader-url') || '';
    var url = attrUrl.charAt(0) === '#' ? attrUrl : window.location.pathname;
    var body = art.querySelector('.article-body');

    // Bookmark
    var bmBtn = art.querySelector('[data-reader-bookmark]');
    function bookmarks() { return load('onuronon-bookmarks', []); }
    function syncBm() {
      if (!bmBtn) return;
      var on = bookmarks().some(function (b) { return b.slug === slug; });
      bmBtn.classList.toggle('saved', on);
      bmBtn.setAttribute('aria-pressed', on ? 'true' : 'false');
      var label = bmBtn.querySelector('.bm-label');
      if (label) label.textContent = on ? 'সংরক্ষিত' : 'সংরক্ষণ';
    }
    syncBm();
    if (bmBtn) bmBtn.addEventListener('click', function () {
      var list = bookmarks();
      if (list.some(function (b) { return b.slug === slug; })) list = list.filter(function (b) { return b.slug !== slug; });
      else list.unshift({ slug: slug, title: title, url: url });
      save('onuronon-bookmarks', list); syncBm(); renderHome();
    });

    // Font size buttons
    art.querySelectorAll('[data-reader-size]').forEach(function (btn) {
      btn.addEventListener('click', function () {
        step = Math.min(steps.length - 1, Math.max(0, step + (btn.getAttribute('data-reader-size') === 'up' ? 1 : -1)));
        save('onuronon-reader-step', step); applySize();
      });
    });

    // Continue reading: remember position while this article is visible
    var ticking = false;
    window.addEventListener('scroll', function () {
      if (ticking || art.offsetParent === null && getComputedStyle(art).display === 'none') return;
      if (art.closest && art.closest('[hidden]')) return;
      ticking = true;
      setTimeout(function () {
        ticking = false;
        var max = document.documentElement.scrollHeight - window.innerHeight;
        var pct = max > 0 ? (window.scrollY / max) * 100 : 0;
        if (pct > 3 && pct < 95) save('onuronon-continue', { slug: slug, title: title, url: url, y: window.scrollY, pct: Math.round(pct) });
        else if (pct >= 95) { var c = load('onuronon-continue', null); if (c && c.slug === slug) save('onuronon-continue', null); }
      }, 250);
    }, { passive: true });

    // Resume position when arriving from continue card
    try {
      if (sessionStorage.getItem('onuronon-resume') === slug) {
        sessionStorage.removeItem('onuronon-resume');
        var cont = load('onuronon-continue', null);
        if (cont && cont.slug === slug) setTimeout(function () { window.scrollTo(0, cont.y); }, 350);
      }
    } catch (e) {}

    // Highlight + notes
    // NOTE: no native dialogs here — native dialogs do not appear
    // inside sandboxed preview iframes, so remove/note use in-page panels.
    if (!body) return;
    var key = 'onuronon-highlights-' + slug;
    function highlights() { return load(key, []); }
    function newId() { return 'h' + Date.now().toString(36) + Math.random().toString(36).slice(2, 8); }
    function wrapText(text, cls, note, id) {
      var walker = document.createTreeWalker(body, NodeFilter.SHOW_TEXT, {
        acceptNode: function (n) {
          if (!n.nodeValue || n.nodeValue.indexOf(text) === -1) return NodeFilter.FILTER_REJECT;
          var p = n.parentElement;
          if (!p || p.closest('mark.hl') || p.closest('h2') || p.closest('.rmeta')) return NodeFilter.FILTER_REJECT;
          return NodeFilter.FILTER_ACCEPT;
        }
      });
      var node = walker.nextNode();
      if (!node) return false;
      var at = node.nodeValue.indexOf(text);
      var range = document.createRange();
      range.setStart(node, at); range.setEnd(node, at + text.length);
      var mark = document.createElement('mark');
      mark.className = 'hl ' + cls;
      mark.setAttribute('data-hl-id', id);
      mark.setAttribute('role', 'button');
      mark.setAttribute('tabindex', '0');
      mark.setAttribute('title', note ? note + ' (মুছতে click করুন)' : 'মুছতে click করুন');
      try { range.surroundContents(mark); return true; } catch (e) { return false; }
    }
    function applyHighlights() {
      var list = highlights(), changed = false;
      list.forEach(function (h) { if (!h.id) { h.id = newId(); changed = true; } });
      if (changed) save(key, list);
      list.forEach(function (h) { wrapText(h.text, h.cls, h.note, h.id); });
      syncNoteCount();
    }
    function syncNoteCount() {
      var el = art.querySelector('[data-reader-notes-count]');
      if (el) { var n = highlights().length; el.textContent = n ? 'হাইলাইট ' + bn(n) + 'টি' : ''; }
    }
    applyHighlights();

    var pop = document.createElement('div');
    pop.className = 'hl-pop'; pop.hidden = true;
    pop.innerHTML = '<button type="button" data-hl="hl-yellow" class="hl-dot hl-yellow" aria-label="হলুদ হাইলাইট"></button>' +
      '<button type="button" data-hl="hl-green" class="hl-dot hl-green" aria-label="সবুজ হাইলাইট"></button>' +
      '<button type="button" data-hl="hl-pink" class="hl-dot hl-pink" aria-label="গোলাপি হাইলাইট"></button>' +
      '<button type="button" data-hl="hl-blue" class="hl-dot hl-blue" aria-label="নীল হাইলাইট"></button>' +
      '<button type="button" data-hl="hl-underline" class="hl-tool">U</button>' +
      '<button type="button" data-hl="hl-bold" class="hl-tool"><b>B</b></button>' +
      '<button type="button" data-hl-note class="hl-tool">নোট</button>';
    document.body.appendChild(pop);

    // In-page panel for removing a highlight / writing a note
    var panel = document.createElement('div');
    panel.className = 'hl-panel'; panel.hidden = true;
    panel.setAttribute('role', 'dialog');
    document.body.appendChild(panel);
    var panelMark = null;

    var pendingText = '';
    function hidePop() { pop.hidden = true; }
    function hidePanel() { panel.hidden = true; panel.innerHTML = ''; panelMark = null; }
    function place(el, rect) {
      el.hidden = false;
      var w = el.offsetWidth || 280, h = el.offsetHeight || 60;
      var left = Math.max(8, Math.min(window.innerWidth - w - 8, rect.left + rect.width / 2 - w / 2));
      var top = rect.bottom + 10;
      if (top + h > window.innerHeight - 8) top = Math.max(8, rect.top - h - 10);
      el.style.left = left + 'px';
      el.style.top = top + 'px';
    }
    function addHighlight(cls, note) {
      if (!pendingText) return;
      var list = highlights();
      var entry = { id: newId(), text: pendingText, cls: cls, note: note || '' };
      list.push(entry);
      save(key, list);
      wrapText(entry.text, entry.cls, entry.note, entry.id);
      syncNoteCount();
      var sel = window.getSelection(); if (sel) sel.removeAllRanges();
      pendingText = ''; hidePop(); hidePanel();
    }
    function showNotePanel(rect) {
      panelMark = null;
      panel.innerHTML = '<p class="hl-panel-title">এই অংশের জন্য নোট</p>' +
        '<input type="text" class="hl-panel-input" placeholder="নোট লিখুন">' +
        '<div class="hl-panel-actions">' +
        '<button type="button" class="hl-panel-btn" data-hl-cancel>বাতিল</button>' +
        '<button type="button" class="hl-panel-btn hl-panel-primary" data-hl-save-note>যোগ করুন</button></div>';
      place(panel, rect);
      var input = panel.querySelector('.hl-panel-input');
      if (input) input.focus();
    }
    function showRemovePanel(mark) {
      var id = mark.getAttribute('data-hl-id');
      var h = highlights().filter(function (x) { return x.id === id; })[0];
      panelMark = mark;
      panel.innerHTML = (h && h.note ? '<p class="hl-panel-note"></p>' : '') +
        '<p class="hl-panel-title">এই হাইলাইট মুছে ফেলবেন?</p>' +
        '<div class="hl-panel-actions">' +
        '<button type="button" class="hl-panel-btn" data-hl-cancel>বাতিল</button>' +
        '<button type="button" class="hl-panel-btn hl-panel-danger" data-hl-remove>মুছুন</button></div>';
      if (h && h.note) panel.querySelector('.hl-panel-note').textContent = 'নোট: ' + h.note;
      place(panel, mark.getBoundingClientRect());
      var btn = panel.querySelector('[data-hl-remove]');
      if (btn) btn.focus();
    }
    panel.addEventListener('mousedown', function (e) { e.stopPropagation(); });
    panel.addEventListener('click', function (e) {
      e.stopPropagation();
      if (e.target.closest('[data-hl-cancel]')) { hidePanel(); pendingText = ''; return; }
      if (e.target.closest('[data-hl-save-note]')) {
        var input = panel.querySelector('.hl-panel-input');
        addHighlight('hl-yellow', input ? input.value.trim() : '');
        return;
      }
      if (e.target.closest('[data-hl-remove]') && panelMark) {
        var id = panelMark.getAttribute('data-hl-id');
        save(key, highlights().filter(function (x) { return x.id !== id; }));
        body.querySelectorAll('mark.hl[data-hl-id="' + id + '"]').forEach(function (mark) {
          var parent = mark.parentNode;
          while (mark.firstChild) parent.insertBefore(mark.firstChild, mark);
          parent.removeChild(mark); parent.normalize();
        });
        hidePanel(); syncNoteCount();
      }
    });
    panel.addEventListener('keydown', function (e) {
      if (e.key === 'Enter' && e.target.classList.contains('hl-panel-input')) {
        e.preventDefault(); addHighlight('hl-yellow', e.target.value.trim());
      }
      if (e.key === 'Escape') { hidePanel(); pendingText = ''; }
    });

    document.addEventListener('selectionchange', function () {
      var sel = window.getSelection();
      var text = sel ? sel.toString().trim() : '';
      if (!text || text.length < 2 || !sel.rangeCount) { return; }
      var range = sel.getRangeAt(0);
      if (!body.contains(range.commonAncestorContainer)) return;
      // Clicking/selecting inside an existing highlight is for removal, not a new one
      var node = range.commonAncestorContainer;
      var el = node.nodeType === 1 ? node : node.parentElement;
      if (el && el.closest && el.closest('mark.hl')) return;
      pendingText = text;
      var rect = range.getBoundingClientRect();
      pop.hidden = false;
      pop.style.left = Math.max(8, Math.min(window.innerWidth - 280, rect.left + rect.width / 2 - 130)) + 'px';
      pop.style.top = Math.max(8, rect.top - 52) + 'px';
    });
    document.addEventListener('mousedown', function (e) {
      if (pop.contains(e.target) || panel.contains(e.target)) return;
      if (e.target.closest && e.target.closest('mark.hl')) return; // click handler opens remove panel
      hidePop(); hidePanel();
    });
    pop.addEventListener('mousedown', function (e) { e.preventDefault(); });
    pop.addEventListener('click', function (e) {
      var btn = e.target.closest('button'); if (!btn || !pendingText) return;
      if (btn.hasAttribute('data-hl-note')) {
        var rect = pop.getBoundingClientRect();
        hidePop(); showNotePanel(rect);
        return;
      }
      addHighlight(btn.getAttribute('data-hl') || 'hl-yellow', '');
    });
    body.addEventListener('click', function (e) {
      var mark = e.target.closest && e.target.closest('mark.hl'); if (!mark) return;
      e.preventDefault(); e.stopPropagation();
      hidePop();
      var sel = window.getSelection(); if (sel) sel.removeAllRanges();
      if (panelMark === mark && !panel.hidden) { hidePanel(); return; }
      showRemovePanel(mark);
    });
    body.addEventListener('keydown', function (e) {
      if ((e.key === 'Enter' || e.key === ' ') && e.target.closest && e.target.closest('mark.hl')) {
        e.preventDefault(); showRemovePanel(e.target.closest('mark.hl'));
      }
    });
  });

  // Home: continue reading + saved writings
  function renderHome() {
    var box = document.getElementById('readerHome');
    if (!box) return;
    var cont = load('onuronon-continue', null);
    var saved = load('onuronon-bookmarks', []);
    if (!cont && !saved.length) { box.hidden = true; box.innerHTML = ''; return; }
    var html = '<div class="wrap">';
    if (cont) {
      html += '<div class="continue-card"><div><p class="sec-label">পড়া চালিয়ে যান</p>' +
        '<h3>' + cont.title + '</h3><p>' + bn(cont.pct) + '% পড়া হয়েছে</p></div>' +
        '<a class="btn btn-brand" data-resume="' + cont.slug + '" href="' + cont.url + '">আবার পড়ুন</a></div>';
    }
    if (saved.length) {
      html += '<div class="saved-box"><p class="sec-label">সংরক্ষিত লেখা</p><ul>' +
        saved.map(function (b) { return '<li><a href="' + b.url + '">' + b.title + '</a></li>'; }).join('') + '</ul></div>';
    }
    html += '</div>';
    box.innerHTML = html; box.hidden = false;
    var resume = box.querySelector('[data-resume]');
    if (resume) resume.addEventListener('click', function () {
      try { sessionStorage.setItem('onuronon-resume', resume.getAttribute('data-resume')); } catch (e) {}
    });
  }
  renderHome();
})();

// Join form (Formspree): AJAX submit when a real endpoint is set in
// src/_data/joinform.json; until then, falls back to composing an email.
(function () {
  var form = document.querySelector('.join-in-form');
  if (!form) return;
  var status = form.querySelector('.join-status');
  var btn = form.querySelector('button[type="submit"]');
  function show(msg, ok) {
    if (!status) return;
    status.hidden = false;
    status.textContent = msg;
    status.className = 'form-status join-status ' + (ok ? 'success' : 'error');
  }
  form.addEventListener('submit', function (e) {
    e.preventDefault();
    if (!form.checkValidity()) { form.reportValidity(); return; }
    var endpoint = form.getAttribute('action') || '';
    var data = new FormData(form);
    if (endpoint.indexOf('YOUR_FORM_ID') !== -1) {
      var lines = [];
      var labels = { name: 'নাম', institution: 'প্রতিষ্ঠান / জায়গা', whatsapp: 'WhatsApp নম্বর', email: 'ইমেইল', comment: 'মন্তব্য' };
      Object.keys(labels).forEach(function (k) {
        var v = (data.get(k) || '').toString().trim();
        if (v) lines.push(labels[k] + ': ' + v);
      });
      var acts = data.getAll('activities');
      if (acts.length) lines.push('কার্যক্রম: ' + acts.join(', '));
      var subject = encodeURIComponent('অনুরণনে যুক্ত হওয়ার আগ্রহ');
      var body = encodeURIComponent(lines.join('\n'));
      window.location.href = 'mailto:onuronondu.bd@gmail.com?subject=' + subject + '&body=' + body;
      show('আপনার ইমেইল অ্যাপ খুলছে, সেখান থেকে পাঠিয়ে দিলেই তথ্য পৌঁছে যাবে।', true);
      return;
    }
    if (btn) btn.disabled = true;
    fetch(endpoint, { method: 'POST', body: data, headers: { 'Accept': 'application/json' } })
      .then(function (res) {
        if (res.ok) {
          form.reset();
          show('ধন্যবাদ! আপনার তথ্য আমাদের কাছে পৌঁছেছে।', true);
        } else {
          show('দুঃখিত, জমা দেওয়া যায়নি। সরাসরি ইমেইল করুন: onuronondu.bd@gmail.com', false);
        }
      })
      .catch(function () {
        show('দুঃখিত, জমা দেওয়া যায়নি। সরাসরি ইমেইল করুন: onuronondu.bd@gmail.com', false);
      })
      .then(function () { if (btn) btn.disabled = false; });
  });
})();
