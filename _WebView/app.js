// Cohelix _WebView multi-page tracker. Reads window.FRAMEWORK_DATA from data.js (run refresh.cmd to update).
(function () {
  var D = window.FRAMEWORK_DATA;
  var pageId = document.body.getAttribute('data-page') || 'overview';
  var sidebarEl = document.getElementById('sidebar');
  var mainEl = document.getElementById('main');

  function esc(s) {
    return String(s == null ? '' : s)
      .replace(/&/g, '&amp;')
      .replace(/</g, '&lt;')
      .replace(/>/g, '&gt;')
      .replace(/"/g, '&quot;');
  }

  function fmtBytes(n) {
    var num = Number(n) || 0;
    if (num < 1024) return num + ' B';
    if (num < 1024 * 1024) return (num / 1024).toFixed(1) + ' KB';
    return (num / (1024 * 1024)).toFixed(2) + ' MB';
  }

  function tagClass(t) {
    var v = String(t || '').toLowerCase().trim();
    if (v === 'claude') return 'claude';
    if (v === 'antigravity') return 'antigravity';
    if (v === 'andre') return 'andre';
    if (v === 'cross' || v.indexOf('cross') === 0) return 'cross';
    if (v === 'shared' || v.indexOf('shared') === 0) return 'shared';
    return '';
  }

  function tag(t) {
    if (!t) return '';
    var cls = tagClass(t);
    return '<span class="tag' + (cls ? ' ' + cls : '') + '">' + esc(t) + '</span>';
  }

  function statusPill(s) {
    var v = String(s || 'unknown').toLowerCase().trim();
    return '<span class="status-pill ' + esc(v) + '">' + esc(v) + '</span>';
  }

  function currentPageFile() {
    var p = (location.pathname || '').split('/').pop();
    if (!p || p.indexOf('.html') === -1) return 'index.html';
    return p;
  }

  function safeFromPage(from) {
    var allowed = [
      'index.html', 'changelog.html', 'plan.html', 'chat.html', 'lanes.html',
      'requests.html', 'folders.html', 'rules.html', 'skills.html',
      'files.html', 'raw.html'
    ];
    return allowed.indexOf(from) !== -1 ? from : 'files.html';
  }

  function getQueryParam(name) {
    var q = location.search || '';
    if (!q || q.charAt(0) !== '?') return '';
    var pairs = q.slice(1).split('&');
    for (var i = 0; i < pairs.length; i++) {
      var idx = pairs[i].indexOf('=');
      var k = idx === -1 ? pairs[i] : pairs[i].slice(0, idx);
      if (decodeURIComponent(k) === name) {
        return idx === -1 ? '' : decodeURIComponent(pairs[i].slice(idx + 1).replace(/\+/g, ' '));
      }
    }
    return '';
  }

  // --- Theme toggle helper ---
  function initThemeToggle() {
    var root = document.documentElement;
    var btn = document.getElementById('theme-toggle');
    var lbl = document.getElementById('theme-label');
    var modes = ['system', 'dark', 'light'];
    var labels = { system: 'System', dark: 'Dark', light: 'Light' };
    function sync() {
      var cur = root.dataset.theme || 'system';
      var lblText = labels[cur] || 'System';
      if (lbl) lbl.textContent = lblText;
      if (btn) btn.title = 'Theme: ' + lblText + ' (click to switch)';
    }
    sync();
    if (btn) {
      btn.addEventListener('click', function () {
        var cur = root.dataset.theme || 'system';
        var next = modes[(modes.indexOf(cur) + 1) % modes.length];
        if (next === 'system') delete root.dataset.theme;
        else root.dataset.theme = next;
        try {
          if (next === 'system') localStorage.removeItem('fw-theme');
          else localStorage.setItem('fw-theme', next);
        } catch (e) {}
        sync();
      });
    }
  }

  if (!D) {
    if (sidebarEl) {
      sidebarEl.innerHTML =
        '<div class="brand-row"><div class="brand"><div class="brand-text"><h1>Cohelix</h1><span class="pill">Framework Console</span></div></div></div>';
    }
    if (mainEl) {
      mainEl.innerHTML =
        '<div class="empty-state"><h2>data.js is missing</h2><p class="muted">Double-click <code>refresh.cmd</code> in <code>_WebView</code>, then reload this page.</p></div>';
    }
    return;
  }

  // --- Index files ---
  var fileMap = Object.create(null);
  (D.files || []).forEach(function (f) { fileMap[f.path] = f; });

  function getFile(p) {
    return fileMap[p] || null;
  }

  function fileHref(p, fromOverride) {
    var from = fromOverride || currentPageFile();
    return 'viewer.html?file=' + encodeURIComponent(p) + '&from=' + encodeURIComponent(from);
  }

  function fileLink(p, label, cls) {
    var f = getFile(p);
    if (!f || f.text == null) return esc(label || p);
    return '<a' + (cls ? ' class="' + cls + '"' : '') + ' href="' + fileHref(p) + '">' + esc(label || p) + '</a>';
  }

  function normalizeRepoPath(raw) {
    return String(raw || '').replace(/\\/g, '/').replace(/^\.\//, '').replace(/\/+$/, '');
  }

  function resolveRelPath(basePath, relUrl) {
    if (!relUrl) return null;
    var clean = relUrl.split('#')[0].split('?')[0].replace(/\\/g, '/');
    if (!clean) return null;
    var parts = basePath ? basePath.split('/').slice(0, -1) : [];
    var segs = clean.split('/');
    for (var i = 0; i < segs.length; i++) {
      var s = segs[i];
      if (!s || s === '.') continue;
      if (s === '..') {
        if (parts.length) parts.pop();
      } else {
        parts.push(s);
      }
    }
    var joined = parts.join('/');
    if (fileMap[joined] && fileMap[joined].text != null) return joined;
    if (fileMap[joined + '/README.md'] && fileMap[joined + '/README.md'].text != null) return joined + '/README.md';
    if (fileMap[clean] && fileMap[clean].text != null) return clean;
    return null;
  }

  function bodyText(text) {
    return (text || '').replace(/^---\r?\n[\s\S]*?\r?\n---\r?\n/, '');
  }

  // --- Markdown renderer ---
  function inline(s, basePath) {
    return esc(s)
      .replace(/`([^`]+)`/g, function (m, codeText) {
        var norm = normalizeRepoPath(codeText);
        var f = fileMap[norm] || fileMap[norm + '/README.md'];
        if (f && f.text != null) {
          return '<a class="code-link" href="' + fileHref(f.path) + '"><code>' + codeText + '</code></a>';
        }
        return '<code>' + codeText + '</code>';
      })
      .replace(/\*\*([^*]+)\*\*/g, '<b>$1</b>')
      .replace(/(^|[^*])\*([^*\s][^*]*)\*/g, '$1<i>$2</i>')
      .replace(/~~([^~]+)~~/g, '<del>$1</del>')
      .replace(/\[([^\]]+)\]\(([^)\s]+)\)/g, function (m, t, u) {
        if (/^https?:\/\//.test(u)) {
          return '<a href="' + u + '" target="_blank" rel="noopener">' + t + '</a>';
        }
        var target = resolveRelPath(basePath || '', u);
        if (target) {
          return '<a href="' + fileHref(target) + '">' + t + '</a>';
        }
        return '<span class="muted" title="' + u + '">' + t + '</span>';
      });
  }

  function list(lines, basePath) {
    var ind = lines[0].match(/^\s*/)[0].length;
    var ordered = /^\s*\d+\./.test(lines[0]);
    var h = ordered ? '<ol>' : '<ul>';
    var cur = null;
    var sub = [];
    function flush() {
      if (cur !== null) {
        h += '<li>' + inline(cur, basePath) + (sub.length ? list(sub, basePath) : '') + '</li>';
      }
      sub = [];
    }
    lines.forEach(function (l) {
      var d = l.match(/^\s*/)[0].length;
      if (d <= ind && /^\s*([-*]|\d+\.)\s+/.test(l)) {
        flush();
        cur = l.replace(/^\s*([-*]|\d+\.)\s+/, '');
      } else if (/^\s*([-*]|\d+\.)\s+/.test(l)) {
        sub.push(l);
      } else if (cur !== null) {
        cur += ' ' + l.trim();
      }
    });
    flush();
    return h + (ordered ? '</ol>' : '</ul>');
  }

  function slugify(text) {
    return String(text || '')
      .toLowerCase()
      .replace(/`([^`]+)`/g, '$1')
      .replace(/[^a-z0-9]+/g, '-')
      .replace(/^-|-$/g, '') || 'section';
  }

  function md(text, basePath, tocOut) {
    var L = bodyText(text).split(/\r?\n/);
    var out = [];
    var i = 0;
    var m;
    var slugCounts = Object.create(null);

    while (i < L.length) {
      var l = L[i];
      if (/^```/.test(l)) {
        var c = [];
        i++;
        while (i < L.length && !/^```/.test(L[i])) c.push(L[i++]);
        i++;
        out.push('<pre>' + esc(c.join('\n')) + '</pre>');
        continue;
      }
      if ((m = /^(#{1,6})\s+(.*)$/.exec(l))) {
        var level = Math.min(m[1].length + 1, 6);
        var rawTitle = m[2].trim();
        var slug = slugify(rawTitle);
        slugCounts[slug] = (slugCounts[slug] || 0) + 1;
        var id = slugCounts[slug] > 1 ? slug + '-' + slugCounts[slug] : slug;
        if (tocOut && level >= 2 && level <= 4) {
          tocOut.push({ level: level, id: id, text: rawTitle.replace(/`([^`]+)`/g, '$1') });
        }
        out.push('<h' + level + ' id="' + esc(id) + '">' + inline(rawTitle, basePath) + '</h' + level + '>');
        i++;
        continue;
      }
      if (/^\s*(---|\*\*\*)\s*$/.test(l)) {
        out.push('<hr>');
        i++;
        continue;
      }
      if (/^\s*\|/.test(l)) {
        var rows = [];
        while (i < L.length && /^\s*\|/.test(L[i])) rows.push(L[i++]);
        var cells = function (r) {
          return r.trim().replace(/^\||\|$/g, '').split('|').map(function (x) {
            return inline(x.trim(), basePath);
          });
        };
        var h = '<table><thead><tr>' + cells(rows[0]).map(function (x) { return '<th>' + x + '</th>'; }).join('') + '</tr></thead><tbody>';
        rows.slice(/^[\s|:-]+$/.test(rows[1] || '') ? 2 : 1).forEach(function (r) {
          h += '<tr>' + cells(r).map(function (x) { return '<td>' + x + '</td>'; }).join('') + '</tr>';
        });
        out.push(h + '</tbody></table>');
        continue;
      }
      if (/^>\s?/.test(l)) {
        var q = [];
        while (i < L.length && /^>\s?/.test(L[i])) q.push(L[i++].replace(/^>\s?/, ''));
        out.push('<blockquote>' + md(q.join('\n'), basePath, null) + '</blockquote>');
        continue;
      }
      if (/^\s*([-*]|\d+\.)\s+/.test(l)) {
        var items = [];
        while (i < L.length && (/^\s*([-*]|\d+\.)\s+/.test(L[i]) || (/^\s{2,}\S/.test(L[i]) && items.length))) {
          items.push(L[i++]);
        }
        out.push(list(items, basePath));
        continue;
      }
      if (!l.trim()) {
        i++;
        continue;
      }
      var p = [];
      while (i < L.length && L[i].trim() && !/^(#|```|\s*\||>|\s*([-*]|\d+\.)\s)/.test(L[i])) {
        p.push(L[i++]);
      }
      if (!p.length) p.push(L[i++]);
      out.push('<p>' + inline(p.join(' '), basePath) + '</p>');
    }
    return out.join('\n');
  }

  // --- Shared Parsers ---
  function parseChangelog() {
    var f = getFile('CHANGELOG.md');
    if (!f) return { days: [], entries: [], raw: '' };
    var days = [];
    var entries = [];
    var day = null;
    var entry = null;
    f.text.split(/\r?\n/).forEach(function (l) {
      var m;
      if ((m = /^##\s+(.*)$/.exec(l))) {
        day = { date: m[1].trim(), entries: [] };
        days.push(day);
        entry = null;
      } else if (day && (m = /^[-*]\s+(.*)$/.exec(l))) {
        entry = { date: day.date, text: m[1], sub: [] };
        day.entries.push(entry);
      } else if (entry && (m = /^\s+[-*]\s+(.*)$/.exec(l))) {
        entry.sub.push(m[1]);
      } else if (entry && l.trim()) {
        entry.text += ' ' + l.trim();
      }
    });
    days.forEach(function (d) {
      d.entries.forEach(function (e, idx) {
        var t = e.text;
        var agent = 'other';
        var cross = '';
        var m = /^\[(\w+)\]\s*/.exec(t);
        if (m) {
          agent = m[1].toLowerCase();
          t = t.slice(m[0].length);
        }
        m = /^cross-lane(\s*\([^)]*\))?:\s*/i.exec(t);
        if (m) {
          cross = m[0].replace(/:\s*$/, '');
          t = t.slice(m[0].length);
        }
        var item = {
          id: d.date + '#' + idx,
          date: d.date,
          agent: agent,
          cross: cross,
          isCross: !!cross,
          body: t,
          sub: e.sub,
          searchText: (d.date + ' ' + agent + ' ' + cross + ' ' + t + ' ' + e.sub.join(' ')).toLowerCase()
        };
        entries.push(item);
      });
    });
    return { days: days, entries: entries, raw: f.text };
  }

  function parsePlan() {
    var f = getFile('00_Planning/PLAN.md');
    if (!f) return { phases: [], done: 0, total: 0, file: null };
    var phases = [];
    var ph = null;
    var done = 0;
    var total = 0;
    f.text.split(/\r?\n/).forEach(function (l) {
      var m;
      if ((m = /^###\s+(Phase.*)$/.exec(l))) {
        ph = { name: m[1].trim(), items: [] };
        phases.push(ph);
      } else if (/^##\s/.test(l)) {
        ph = null;
      } else if (ph && (m = /^\s*-\s+\[( |x|X)\]\s+(.*)$/.exec(l))) {
        var isDone = m[1] !== ' ';
        ph.items.push({ done: isDone, text: m[2].trim() });
        total++;
        if (isDone) done++;
      }
    });
    return { phases: phases, done: done, total: total, file: f };
  }

  function extractMentions(text) {
    var cleaned = String(text || '').replace(/`[^`]*`/g, ' ');
    var seen = Object.create(null);
    var list = [];
    var re = /(^|[\s(])@([a-zA-Z0-9][a-zA-Z0-9_-]*)\b/g;
    var m;
    while ((m = re.exec(cleaned)) !== null) {
      var name = m[2].toLowerCase();
      if (!seen[name]) {
        seen[name] = true;
        list.push(name);
      }
    }
    return list;
  }

  function parseChatLine(rawLine, idx, isDraft) {
    var m = /^\s*(?:-\s+)?\[(\d{4}-\d{2}-\d{2}(?:\s+\d{2}:\d{2}(?::\d{2})?)?)\]\s*\[([^\]]+)\]\s*(.+)$/.exec(rawLine || '');
    if (!m) return null;
    var ts = m[1].trim();
    var parts = ts.split(/\s+/);
    var date = parts[0] || '';
    var time = parts[1] || '';
    var sender = m[2].trim().toLowerCase();
    var text = m[3].trim();
    var mentions = extractMentions(text);

    return {
      id: (isDraft ? 'draft-' : 'msg-') + idx,
      timestamp: ts,
      date: date,
      time: time,
      sender: sender,
      body: text,
      mentions: mentions,
      rawLine: '- [' + ts + '] [' + sender + '] ' + text,
      isDraft: !!isDraft,
      searchText: (ts + ' ' + sender + ' ' + text + ' ' + mentions.map(function (x) { return '@' + x; }).join(' ')).toLowerCase()
    };
  }

  function parseChat() {
    var f = getFile('CHAT.md');
    if (!f) return { messages: [], raw: '', file: null };
    var lines = (f.text || '').split(/\r?\n/);
    var msgIdx = -1;
    for (var i = 0; i < lines.length; i++) {
      if (/^##\s+Messages\s*$/i.test(lines[i].trim())) {
        msgIdx = i + 1;
        break;
      }
    }
    var scanLines = msgIdx !== -1 ? lines.slice(msgIdx) : lines;
    var messages = [];
    scanLines.forEach(function (line, idx) {
      var parsed = parseChatLine(line, idx, false);
      if (parsed) messages.push(parsed);
    });
    return { messages: messages, raw: f.text || '', file: f };
  }

  function mentionClass(name) {
    var v = String(name || '').toLowerCase();
    if (v === 'claude') return 'claude';
    if (v === 'antigravity') return 'antigravity';
    if (v === 'andre') return 'andre';
    if (v === 'all' || v === 'any') return 'shared';
    return 'other';
  }

  function renderChatBody(text) {
    var html = inline(text || '', 'CHAT.md');
    var tokens = html.split(/(<a\b[^>]*>[\s\S]*?<\/a>|<code\b[^>]*>[\s\S]*?<\/code>|<[^>]+>)/g);
    for (var i = 0; i < tokens.length; i++) {
      if (!tokens[i] || tokens[i].charAt(0) === '<') continue;
      tokens[i] = tokens[i].replace(/(^|[\s(])@([a-zA-Z0-9][a-zA-Z0-9_-]*)\b/g, function (m, pre, who) {
        return pre + '<span class="mention ' + mentionClass(who) + '">@' + who + '</span>';
      });
    }
    return tokens.join('');
  }

  var CL_DATA = parseChangelog();
  var PLAN_DATA = parsePlan();
  var CHAT_DATA = parseChat();
  var OPEN_REQUESTS = (D.proposals || []).filter(function (p) {
    return String(p.status || '').toLowerCase() === 'open';
  });

  // --- Nav Icons (16x16 inline SVGs) ---
  var NAV_ICONS = {
    toggle: '<svg viewBox="0 0 16 16" width="16" height="16" fill="none" stroke="currentColor" stroke-width="1.6" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true"><rect x="2" y="2.5" width="12" height="11" rx="2"/><path d="M6 2.5v11"/><path d="M10.5 6.2L8.7 8l1.8 1.8"/></svg>',
    overview: '<svg viewBox="0 0 16 16" width="16" height="16" fill="none" stroke="currentColor" stroke-width="1.6" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true"><rect x="2.2" y="2.2" width="4.8" height="4.8" rx="1.2"/><rect x="9" y="2.2" width="4.8" height="4.8" rx="1.2"/><rect x="2.2" y="9" width="4.8" height="4.8" rx="1.2"/><rect x="9" y="9" width="4.8" height="4.8" rx="1.2"/></svg>',
    changelog: '<svg viewBox="0 0 16 16" width="16" height="16" fill="none" stroke="currentColor" stroke-width="1.6" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true"><circle cx="8" cy="8" r="5.5"/><path d="M8 5v3.2l2.2 1.3"/></svg>',
    plan: '<svg viewBox="0 0 16 16" width="16" height="16" fill="none" stroke="currentColor" stroke-width="1.6" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true"><path d="M2.5 4.5l1.5 1.5 2.5-2.5"/><path d="M8.5 5h5"/><path d="M2.5 10.5l1.5 1.5 2.5-2.5"/><path d="M8.5 11h5"/></svg>',
    chat: '<svg viewBox="0 0 16 16" width="16" height="16" fill="none" stroke="currentColor" stroke-width="1.6" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true"><path d="M3.5 2.5h9a1.5 1.5 0 0 1 1.5 1.5v5.5a1.5 1.5 0 0 1-1.5 1.5H6.5L3.5 13.5V11A1.5 1.5 0 0 1 2 9.5V4a1.5 1.5 0 0 1 1.5-1.5z"/><path d="M5.5 6h5M5.5 8.4h3"/></svg>',
    lanes: '<svg viewBox="0 0 16 16" width="16" height="16" fill="none" stroke="currentColor" stroke-width="1.6" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true"><path d="M3 4.5c3.5 0 6.5 7 10 7"/><path d="M3 11.5c3.5 0 6.5-7 10-7"/></svg>',
    requests: '<svg viewBox="0 0 16 16" width="16" height="16" fill="none" stroke="currentColor" stroke-width="1.6" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true"><path d="M2.5 4.5h11v6.5a1 1 0 0 1-1 1h-9a1 1 0 0 1-1-1V4.5z"/><path d="M2.5 5l5.5 3.6L13.5 5"/></svg>',
    folders: '<svg viewBox="0 0 16 16" width="16" height="16" fill="none" stroke="currentColor" stroke-width="1.6" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true"><path d="M2 4.5a1.2 1.2 0 0 1 1.2-1.2h3.1l1.3 1.4h5.2A1.2 1.2 0 0 1 14 5.9v6.1a1.2 1.2 0 0 1-1.2 1.2H3.2A1.2 1.2 0 0 1 2 12V4.5z"/></svg>',
    rules: '<svg viewBox="0 0 16 16" width="16" height="16" fill="none" stroke="currentColor" stroke-width="1.6" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true"><path d="M8 2.2l4.8 1.8v3.8c0 3-2 5.2-4.8 6-2.8-.8-4.8-3-4.8-6V4L8 2.2z"/></svg>',
    skills: '<svg viewBox="0 0 16 16" width="16" height="16" fill="none" stroke="currentColor" stroke-width="1.6" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true"><path d="M9.2 2L4.2 8.8h3.6L6.8 14l5-6.8H8.2L9.2 2z"/></svg>',
    files: '<svg viewBox="0 0 16 16" width="16" height="16" fill="none" stroke="currentColor" stroke-width="1.6" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true"><path d="M4 2.2h5.2l3.3 3.3v8.3a1 1 0 0 1-1 1H4a1 1 0 0 1-1-1V3.2a1 1 0 0 1 1-1z"/><path d="M9.2 2.2v3.3h3.3"/></svg>',
    raw: '<svg viewBox="0 0 16 16" width="16" height="16" fill="none" stroke="currentColor" stroke-width="1.6" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true"><path d="M5.5 4.5L2.2 8l3.3 3.5"/><path d="M10.5 4.5L13.8 8l-3.3 3.5"/><path d="M9 3.5l-2 9"/></svg>'
  };

  function initSidebarToggle() {
    var root = document.documentElement;
    var btn = document.getElementById('sidebar-toggle');

    function isCollapsed() {
      return root.dataset.sidebar === 'collapsed';
    }

    function sync() {
      var collapsed = isCollapsed();
      if (btn) {
        var label = collapsed ? 'Expand sidebar (Ctrl+B)' : 'Collapse sidebar (Ctrl+B)';
        btn.setAttribute('aria-expanded', collapsed ? 'false' : 'true');
        btn.setAttribute('aria-label', label);
        btn.title = label;
      }
    }

    function toggleSidebar() {
      var nextCollapsed = !isCollapsed();
      if (nextCollapsed) root.dataset.sidebar = 'collapsed';
      else delete root.dataset.sidebar;
      try {
        if (nextCollapsed) localStorage.setItem('fw-sidebar', 'collapsed');
        else localStorage.removeItem('fw-sidebar');
      } catch (e) {}
      sync();
    }

    sync();
    if (btn) btn.addEventListener('click', toggleSidebar);

    document.addEventListener('keydown', function (e) {
      if ((e.ctrlKey || e.metaKey) && !e.altKey && !e.shiftKey && e.key && e.key.toLowerCase() === 'b') {
        var ae = document.activeElement;
        if (ae && ae.isContentEditable) return;
        e.preventDefault();
        toggleSidebar();
      }
    });
  }

  // --- Shared Sidebar ---
  function renderSidebar() {
    if (!sidebarEl) return;
    var reqCount = OPEN_REQUESTS.length > 0 ? OPEN_REQUESTS.length : (D.proposals || []).length;
    var reqAlert = OPEN_REQUESTS.length > 0;
    var groups = [
      {
        label: 'Desk',
        links: [
          { id: 'overview', href: 'index.html', label: 'Overview', count: '' },
          { id: 'changelog', href: 'changelog.html', label: 'Changelog', count: String(CL_DATA.entries.length) },
          { id: 'plan', href: 'plan.html', label: 'Plan', count: PLAN_DATA.done + '/' + PLAN_DATA.total },
          { id: 'chat', href: 'chat.html', label: 'Chat', count: String(CHAT_DATA.messages.length) }
        ]
      },
      {
        label: 'Governance',
        links: [
          { id: 'lanes', href: 'lanes.html', label: 'Lanes', count: '' },
          { id: 'requests', href: 'requests.html', label: 'Requests', count: String(reqCount), alert: reqAlert }
        ]
      },
      {
        label: 'Catalog',
        links: [
          { id: 'folders', href: 'folders.html', label: 'Folders', count: String((D.folders || []).length) },
          { id: 'rules', href: 'rules.html', label: 'Rules', count: String((D.rules || []).length) },
          { id: 'skills', href: 'skills.html', label: 'Skills', count: String((D.skills || []).length) },
          { id: 'files', href: 'files.html', label: 'All files', count: String((D.files || []).length) },
          { id: 'raw', href: 'raw.html', label: 'Raw data', count: '' }
        ]
      }
    ];

    var navHtml = groups.map(function (g) {
      return '<div class="nav-group"><span class="nav-label">' + esc(g.label) + '</span>' +
        g.links.map(function (lnk) {
          var active = lnk.id === pageId;
          var tip = lnk.count ? lnk.label + ' (' + lnk.count + ')' : lnk.label;
          return '<a href="' + lnk.href + '" title="' + esc(tip) + '" aria-label="' + esc(lnk.label) + '"' +
            (active ? ' class="active" aria-current="page"' : '') + '>' +
            '<span class="nav-link-main">' +
              '<span class="nav-icon">' + (NAV_ICONS[lnk.id] || '') + '</span>' +
              '<span class="nav-text">' + esc(lnk.label) + '</span>' +
            '</span>' +
            (lnk.count ? '<span class="nav-count' + (lnk.alert ? ' alert' : '') + '">' + esc(lnk.count) + '</span>' : '') +
            (lnk.alert ? '<span class="nav-dot" aria-hidden="true"></span>' : '') +
            '</a>';
        }).join('') +
        '</div>';
    }).join('');

    sidebarEl.innerHTML =
      '<div class="brand-row">' +
        '<div class="brand-top">' +
          '<a class="brand" href="index.html" title="Cohelix - Overview">' +
            '<svg class="brand-mark" viewBox="0 0 28 28" width="28" height="28" aria-hidden="true">' +
              '<rect width="28" height="28" rx="7" fill="var(--surface-2)" stroke="var(--line-strong)"/>' +
              '<path d="M6.5 9.2c4.5 0 10.5 9.6 15 9.6" stroke="#f29a63" stroke-width="2.3" stroke-linecap="round" fill="none"/>' +
              '<path d="M6.5 18.8c4.5 0 10.5-9.6 15-9.6" stroke="#55c5ff" stroke-width="2.3" stroke-linecap="round" fill="none"/>' +
            '</svg>' +
            '<div class="brand-text"><h1>Cohelix</h1><span class="pill">Framework Console</span></div>' +
          '</a>' +
          '<button type="button" id="sidebar-toggle" class="sidebar-toggle-btn" aria-expanded="true" aria-label="Collapse sidebar (Ctrl+B)" title="Collapse sidebar (Ctrl+B)">' +
            NAV_ICONS.toggle +
          '</button>' +
        '</div>' +
        '<button type="button" id="theme-toggle" class="theme-btn" aria-label="Switch colour theme" title="Switch colour theme">' +
          '<svg class="theme-icon" viewBox="0 0 16 16" width="14" height="14" aria-hidden="true">' +
            '<circle cx="8" cy="8" r="3.5" fill="none" stroke="currentColor" stroke-width="1.5"/>' +
            '<path d="M8 1.5v1.6M8 12.9v1.6M1.5 8h1.6M12.9 8h1.6M3.4 3.4l1.1 1.1M11.5 11.5l1.1 1.1M12.6 3.4l-1.1 1.1M4.5 11.5l-1.1 1.1" stroke="currentColor" stroke-width="1.3" stroke-linecap="round"/>' +
          '</svg>' +
          '<span id="theme-label">System</span>' +
        '</button>' +
      '</div>' +
      '<nav aria-label="Framework sections">' + navHtml + '</nav>' +
      '<div class="muted meta-box">Data generated ' + esc(D.generated) + ' from <code>' + esc(D.root) + '</code>. Run <code>_WebView\\refresh.cmd</code> to update.</div>';

    initThemeToggle();
    initSidebarToggle();
  }

  // --- Shared UI Builders ---
  function pageHead(title, kicker, rightHtml) {
    return '<div class="page-head"><div><h2>' + esc(title) + '</h2>' +
      (kicker ? '<span class="sec-kicker">' + esc(kicker) + '</span>' : '') +
      '</div>' + (rightHtml ? '<div class="page-actions">' + rightHtml + '</div>' : '') + '</div>';
  }

  function renderTable(cols, rows, tableId, colSpec) {
    if (!rows.length) return '';
    var colgroup = colSpec && colSpec.length
      ? '<colgroup>' + colSpec.map(function (sp) {
          return '<col' + (sp && sp.w ? ' style="width:' + esc(sp.w) + '"' : '') + '>';
        }).join('') + '</colgroup>'
      : '';
    return '<div class="table-wrap"' + (tableId ? ' id="' + tableId + '"' : '') + '><table>' + colgroup + '<thead><tr>' +
      cols.map(function (c, i) {
        var cls = colSpec && colSpec[i] && colSpec[i].align === 'right' ? ' class="num"' : '';
        return '<th' + cls + '>' + c + '</th>';
      }).join('') +
      '</tr></thead><tbody>' +
      rows.map(function (r) {
        return '<tr>' + r.map(function (c, i) {
          var cls = colSpec && colSpec[i] && colSpec[i].align === 'right' ? ' class="num"' : '';
          return '<td' + cls + '>' + c + '</td>';
        }).join('') + '</tr>';
      }).join('') +
      '</tbody></table></div>';
  }

  function renderSearchField(id, placeholder, value) {
    return '<div class="search-wrap">' +
      '<input type="search" id="' + id + '" class="search-input" data-search placeholder="' + esc(placeholder) + '" value="' + esc(value || '') + '" aria-label="' + esc(placeholder) + '">' +
      '<kbd class="search-kbd" title="Press / to focus">/</kbd>' +
      (value ? '<button type="button" class="search-clear" data-clear="' + id + '" aria-label="Clear search">&times;</button>' : '') +
      '</div>';
  }

  function renderChips(groupName, options, current) {
    return '<div class="chip-group" role="group" aria-label="' + esc(groupName) + '">' +
      options.map(function (opt) {
        var val = typeof opt === 'string' ? opt : opt.value;
        var label = typeof opt === 'string' ? opt : opt.label;
        var count = typeof opt === 'object' && opt.count != null ? opt.count : null;
        var clsExtra = typeof opt === 'object' && opt.cls ? ' ' + opt.cls : '';
        var active = current === val;
        return '<button type="button" class="chip' + clsExtra + (active ? ' active' : '') + '" data-filter="' + esc(groupName) + '" data-val="' + esc(val) + '">' +
          esc(label) + (count !== null ? ' <span class="chip-count">' + esc(count) + '</span>' : '') +
          '</button>';
      }).join('') +
      '</div>';
  }

  function renderPager(page, totalPages, pageSize, pageSizeOptions, sizeSelectId) {
    if (totalPages <= 1 && !pageSizeOptions) return '';
    var sizeHtml = pageSizeOptions ? (
      '<label class="pager-size">Per page <select id="' + sizeSelectId + '" class="select-field">' +
      pageSizeOptions.map(function (s) {
        var val = s === 'all' ? 'all' : String(s);
        var lbl = s === 'all' ? 'All' : String(s);
        return '<option value="' + val + '"' + (String(pageSize) === val ? ' selected' : '') + '>' + lbl + '</option>';
      }).join('') +
      '</select></label>'
    ) : '';
    var navHtml = totalPages > 1 ? (
      '<div class="pager-nav">' +
      '<button type="button" class="pager-btn" data-page-move="-1"' + (page <= 1 ? ' disabled' : '') + '>&larr; Prev</button>' +
      '<span class="pager-info">Page ' + page + ' of ' + totalPages + '</span>' +
      '<button type="button" class="pager-btn" data-page-move="1"' + (page >= totalPages ? ' disabled' : '') + '>Next &rarr;</button>' +
      '</div>'
    ) : '';
    return '<div class="pager">' + sizeHtml + navHtml + '</div>';
  }

  function renderEmptyState(msg) {
    return '<div class="empty-state"><p>' + esc(msg || 'No matching items.') + '</p>' +
      '<button type="button" class="reset-btn" data-reset>Reset filters</button></div>';
  }

  function bindGlobalSearchShortcut() {
    document.addEventListener('keydown', function (e) {
      if (e.key === '/' && !e.ctrlKey && !e.metaKey && !e.altKey) {
        var tagN = (document.activeElement && document.activeElement.tagName || '').toLowerCase();
        if (tagN === 'input' || tagN === 'textarea' || tagN === 'select') return;
        var inp = document.querySelector('[data-search]');
        if (inp) {
          e.preventDefault();
          inp.focus();
          inp.select();
        }
      }
    });
  }

  // --- Page 1: Overview ---
  function renderOverview() {
    var lastDate = CL_DATA.days.length ? CL_DATA.days[0].date : 'none';
    var lastChatDate = CHAT_DATA.messages.length ? CHAT_DATA.messages[CHAT_DATA.messages.length - 1].date : 'none';
    var pct = PLAN_DATA.total ? Math.round((PLAN_DATA.done / PLAN_DATA.total) * 100) : 0;

    var inboxBanner = OPEN_REQUESTS.length
      ? '<div class="inbox-banner"><div class="inbox-banner-main"><b>Open requests (' + OPEN_REQUESTS.length + '):</b> ' +
        OPEN_REQUESTS.map(function (p) {
          return fileLink(p.path, p.title) + ' <span class="muted">(' + esc(p.from) + ' &rarr; ' + esc(p.to) + ')</span>';
        }).join(', ') +
        '</div><a class="action-link" href="requests.html">Review inbox &rarr;</a></div>'
      : '<div class="inbox-banner clear"><div class="inbox-banner-main"><span class="status-pill done">Inbox clear</span> <span class="muted">No open cross-lane requests in 93_AI_REQUESTS.</span></div><a class="action-link" href="requests.html">View archive (' + (D.proposals || []).length + ') &rarr;</a></div>';

    var stats = [
      { href: 'requests.html', val: OPEN_REQUESTS.length, label: 'Open requests', sub: (D.proposals || []).length + ' total' },
      { href: 'plan.html', val: PLAN_DATA.done + '/' + PLAN_DATA.total, label: 'Plan tasks', sub: pct + '% complete', pct: pct },
      { href: 'changelog.html', val: CL_DATA.entries.length, label: 'Changelog', sub: lastDate },
      { href: 'chat.html', val: CHAT_DATA.messages.length, label: 'Chat', sub: lastChatDate },
      { href: 'rules.html', val: (D.rules || []).length, label: 'Rules', sub: 'Canonical' },
      { href: 'skills.html', val: (D.skills || []).length, label: 'Skills', sub: 'Agent skills' },
      { href: 'folders.html', val: (D.folders || []).length, label: 'Folders', sub: 'Top-level' },
      { href: 'files.html', val: (D.files || []).length, label: 'All files', sub: 'Indexed' }
    ];

    var statsHtml = '<div class="stats">' + stats.map(function (s) {
      return '<a class="stat-card" href="' + s.href + '">' +
        '<b>' + esc(s.val) + '</b>' +
        '<span class="stat-label">' + esc(s.label) + '</span>' +
        '<span class="stat-sub">' + esc(s.sub) + '</span>' +
        '<span class="stat-bar-slot">' +
          (s.pct != null ? '<span class="progress-track progress-sm"><span class="progress-fill" style="width:' + s.pct + '%"></span></span>' : '') +
        '</span>' +
        '</a>';
    }).join('') + '</div>';

    var latestFive = CL_DATA.entries.slice(0, 5);
    var latestHtml = latestFive.length
      ? '<ul class="brief-list">' + latestFive.map(function (e) {
          return '<li><div class="brief-meta">' + tag(e.agent) +
            (e.isCross ? ' <span class="tag cross">' + esc(e.cross) + '</span>' : '') +
            ' <span class="muted mono">' + esc(e.date) + '</span></div>' +
            '<div class="brief-text">' + inline(e.body, 'CHANGELOG.md') + '</div></li>';
        }).join('') + '</ul>'
      : '<p class="muted">No changelog entries yet.</p>';

    var phasesHtml = PLAN_DATA.phases.map(function (ph) {
      var d = ph.items.filter(function (x) { return x.done; }).length;
      var t = ph.items.length;
      var pPct = t ? Math.round((d / t) * 100) : 0;
      return '<div class="phase-snap">' +
        '<div class="phase-snap-row"><span>' + esc(ph.name) + '</span><span class="mono muted">' + d + '/' + t + '</span></div>' +
        '<div class="progress-track progress-sm"><span class="progress-fill" style="width:' + pPct + '%"></span></div>' +
        '</div>';
    }).join('');

    var deskGrid = '<div class="desk-grid">' +
      '<div class="desk-card">' +
        '<div class="desk-card-head"><h3>Latest Activity</h3><span class="muted">Top 5 changes</span></div>' +
        latestHtml +
        '<div class="desk-card-foot"><a href="changelog.html">Browse all ' + CL_DATA.entries.length + ' changes &rarr;</a></div>' +
      '</div>' +
      '<div class="desk-card">' +
        '<div class="desk-card-head"><h3>Plan Snapshot</h3><span class="mono muted">' + pct + '%</span></div>' +
        '<div class="progress-track"><span class="progress-fill" style="width:' + pct + '%"></span></div>' +
        '<div class="phase-snap-list">' + phasesHtml + '</div>' +
        '<div class="desk-card-foot"><a href="plan.html">Open full plan &rarr;</a></div>' +
      '</div>' +
      '</div>';

    var shelfGrid = '<div class="shelf-grid">' +
      '<div class="shelf-card"><h4>Governance</h4><p class="muted">Agent lanes, ownership boundaries, and the shared request inbox.</p><div class="shelf-links"><a href="lanes.html">Lanes &amp; Ownership</a><a href="requests.html">Requests (' + (D.proposals || []).length + ')</a></div></div>' +
      '<div class="shelf-card"><h4>Rules &amp; Skills</h4><p class="muted">Always-on instructions, scoped rules, and reusable agent skills.</p><div class="shelf-links"><a href="rules.html">Rules (' + (D.rules || []).length + ')</a><a href="skills.html">Skills (' + (D.skills || []).length + ')</a></div></div>' +
      '<div class="shelf-card"><h4>Directory</h4><p class="muted">Browse top-level folders, filter all ' + (D.files || []).length + ' files, or inspect raw JSON.</p><div class="shelf-links"><a href="folders.html">Folders (' + (D.folders || []).length + ')</a><a href="files.html">All files (' + (D.files || []).length + ')</a><a href="raw.html">Raw data</a></div></div>' +
      '</div>';

    mainEl.innerHTML = pageHead('Overview', 'Framework Desk') + inboxBanner + statsHtml + deskGrid + shelfGrid;
  }

  // --- Page 2: Changelog ---
  function renderChangelog() {
    var state = { q: '', agent: 'all', lane: 'all', date: 'all', sort: 'newest', pageSize: '15', page: 1, allOpen: true };

    var agentCounts = Object.create(null);
    CL_DATA.entries.forEach(function (e) {
      agentCounts[e.agent] = (agentCounts[e.agent] || 0) + 1;
    });
    var agentOpts = [{ value: 'all', label: 'All', count: CL_DATA.entries.length }];
    ['claude', 'antigravity'].forEach(function (a) {
      agentOpts.push({ value: a, label: a, count: agentCounts[a] || 0, cls: tagClass(a) });
    });
    Object.keys(agentCounts).sort().forEach(function (a) {
      if (a !== 'claude' && a !== 'antigravity') {
        agentOpts.push({ value: a, label: a, count: agentCounts[a], cls: tagClass(a) });
      }
    });

    var dates = CL_DATA.days.map(function (d) { return d.date; });

    function draw() {
      var q = state.q.trim().toLowerCase();
      var filtered = CL_DATA.entries.filter(function (e) {
        if (state.agent !== 'all' && e.agent !== state.agent) return false;
        if (state.lane === 'in' && e.isCross) return false;
        if (state.lane === 'cross' && !e.isCross) return false;
        if (state.date !== 'all' && e.date !== state.date) return false;
        if (q && e.searchText.indexOf(q) === -1) return false;
        return true;
      });

      if (state.sort === 'oldest') filtered = filtered.slice().reverse();

      var total = filtered.length;
      var size = state.pageSize === 'all' ? Math.max(total, 1) : Number(state.pageSize);
      var totalPages = Math.max(1, Math.ceil(total / size));
      if (state.page > totalPages) state.page = totalPages;
      var start = (state.page - 1) * size;
      var slice = filtered.slice(start, start + size);

      var dayGroups = [];
      var dayMap = Object.create(null);
      slice.forEach(function (e) {
        if (!dayMap[e.date]) {
          dayMap[e.date] = { date: e.date, items: [], agents: Object.create(null) };
          dayGroups.push(dayMap[e.date]);
        }
        dayMap[e.date].items.push(e);
        dayMap[e.date].agents[e.agent] = (dayMap[e.date].agents[e.agent] || 0) + 1;
      });

      var isDirty = state.q !== '' || state.agent !== 'all' || state.lane !== 'all' || state.date !== 'all' || state.sort !== 'newest';

      var filterBar = '<div class="filter-bar">' +
        '<div class="filter-row">' +
          renderSearchField('cl-q', 'Search changelog entries... (press /)', state.q) +
          '<select id="cl-date" class="select-field" aria-label="Filter by date">' +
            '<option value="all">All dates (' + dates.length + ')</option>' +
            dates.map(function (d) { return '<option value="' + esc(d) + '"' + (state.date === d ? ' selected' : '') + '>' + esc(d) + '</option>'; }).join('') +
          '</select>' +
          '<select id="cl-sort" class="select-field" aria-label="Sort order">' +
            '<option value="newest"' + (state.sort === 'newest' ? ' selected' : '') + '>Newest first</option>' +
            '<option value="oldest"' + (state.sort === 'oldest' ? ' selected' : '') + '>Oldest first</option>' +
          '</select>' +
        '</div>' +
        '<div class="filter-row">' +
          renderChips('agent', agentOpts, state.agent) +
          renderChips('lane', [
            { value: 'all', label: 'All lanes' },
            { value: 'in', label: 'In-lane' },
            { value: 'cross', label: 'Cross-lane', cls: 'cross' }
          ], state.lane) +
        '</div>' +
        '<div class="filter-meta">' +
          '<span>' + (total ? ('Showing ' + (start + 1) + '-' + (start + slice.length) + ' of ' + total + ' entries across ' + dayGroups.length + ' day' + (dayGroups.length === 1 ? '' : 's')) : '0 matching entries') + '</span>' +
          '<div class="filter-meta-actions">' +
            (dayGroups.length ? '<button type="button" class="reset-btn" id="cl-toggle-days">' + (state.allOpen ? 'Collapse all' : 'Expand all') + '</button>' : '') +
            (isDirty ? '<button type="button" class="reset-btn" data-reset>Reset filters</button>' : '') +
          '</div>' +
        '</div>' +
      '</div>';

      var listHtml = total === 0
        ? renderEmptyState('No changelog entries match those filters.')
        : dayGroups.map(function (g) {
            var agentBadges = Object.keys(g.agents).map(function (a) {
              return tag(a);
            }).join(' ');
            return '<details class="cl-group"' + (state.allOpen ? ' open' : '') + '>' +
              '<summary><span class="mono">' + esc(g.date) + '</span>' +
              '<span class="cl-summary-right">' + agentBadges + '<span class="muted">(' + g.items.length + ')</span></span></summary>' +
              '<ul class="cl-list">' +
              g.items.map(function (e) {
                return '<li>' + tag(e.agent) + ' ' +
                  (e.isCross ? '<span class="tag cross">' + esc(e.cross) + '</span> ' : '') +
                  inline(e.body, 'CHANGELOG.md') +
                  (e.sub.length ? '<ul>' + e.sub.map(function (s) { return '<li>' + inline(s, 'CHANGELOG.md') + '</li>'; }).join('') + '</ul>' : '') +
                  '</li>';
              }).join('') +
              '</ul></details>';
          }).join('');

      var pagerHtml = renderPager(state.page, totalPages, state.pageSize, [10, 15, 30, 'all'], 'cl-size');
      var rawBlock = '<details class="raw-collapse"><summary>Raw CHANGELOG.md</summary><pre>' + esc(CL_DATA.raw) + '</pre></details>';

      mainEl.innerHTML =
        pageHead('Changelog', 'CHANGELOG.md', fileLink('CHANGELOG.md', 'Open in Reading Room', 'back-btn')) +
        filterBar + listHtml + pagerHtml + rawBlock;

      var qInput = document.getElementById('cl-q');
      if (qInput) {
        qInput.addEventListener('input', function () { state.q = this.value; state.page = 1; draw(); refocus('cl-q'); });
      }
      var clr = mainEl.querySelector('[data-clear="cl-q"]');
      if (clr) clr.addEventListener('click', function () { state.q = ''; state.page = 1; draw(); refocus('cl-q'); });
      document.getElementById('cl-date').addEventListener('change', function () { state.date = this.value; state.page = 1; draw(); });
      document.getElementById('cl-sort').addEventListener('change', function () { state.sort = this.value; state.page = 1; draw(); });
      var sizeSel = document.getElementById('cl-size');
      if (sizeSel) sizeSel.addEventListener('change', function () { state.pageSize = this.value; state.page = 1; draw(); });
      mainEl.querySelectorAll('[data-filter="agent"]').forEach(function (b) {
        b.addEventListener('click', function () { state.agent = this.getAttribute('data-val'); state.page = 1; draw(); });
      });
      mainEl.querySelectorAll('[data-filter="lane"]').forEach(function (b) {
        b.addEventListener('click', function () { state.lane = this.getAttribute('data-val'); state.page = 1; draw(); });
      });
      var togBtn = document.getElementById('cl-toggle-days');
      if (togBtn) {
        togBtn.addEventListener('click', function () { state.allOpen = !state.allOpen; draw(); });
      }
      mainEl.querySelectorAll('[data-page-move]').forEach(function (b) {
        b.addEventListener('click', function () {
          state.page += Number(this.getAttribute('data-page-move'));
          draw();
          window.scrollTo({ top: 0, behavior: 'smooth' });
        });
      });
      mainEl.querySelectorAll('[data-reset]').forEach(function (b) {
        b.addEventListener('click', function () {
          state.q = ''; state.agent = 'all'; state.lane = 'all'; state.date = 'all'; state.sort = 'newest'; state.page = 1;
          draw();
        });
      });
    }

    draw();
  }

  // --- Page 3: Plan ---
  function renderPlan() {
    var state = { q: '', status: 'all', phase: 'all', allOpen: true };
    var pct = PLAN_DATA.total ? Math.round((PLAN_DATA.done / PLAN_DATA.total) * 100) : 0;
    var remaining = PLAN_DATA.total - PLAN_DATA.done;

    function draw() {
      var q = state.q.trim().toLowerCase();
      var shownTasks = 0;
      var phasesFiltered = [];

      PLAN_DATA.phases.forEach(function (ph) {
        if (state.phase !== 'all' && ph.name !== state.phase) return;
        var items = ph.items.filter(function (it) {
          if (state.status === 'remaining' && it.done) return false;
          if (state.status === 'done' && !it.done) return false;
          if (q && (it.text + ' ' + ph.name).toLowerCase().indexOf(q) === -1) return false;
          return true;
        });
        if (items.length) {
          shownTasks += items.length;
          var doneCount = ph.items.filter(function (x) { return x.done; }).length;
          phasesFiltered.push({ name: ph.name, items: items, totalInPhase: ph.items.length, doneInPhase: doneCount });
        }
      });

      var isDirty = state.q !== '' || state.status !== 'all' || state.phase !== 'all';

      var banner = '<div class="plan-banner">' +
        '<div class="plan-banner-head"><div><span class="plan-pct">' + pct + '%</span> <span class="muted">' + PLAN_DATA.done + ' of ' + PLAN_DATA.total + ' tasks complete</span></div>' +
        '<span class="muted">' + remaining + ' remaining</span></div>' +
        '<div class="progress-track"><span class="progress-fill" style="width:' + pct + '%"></span></div>' +
        '</div>';

      var filterBar = '<div class="filter-bar">' +
        '<div class="filter-row">' +
          renderSearchField('pl-q', 'Search plan tasks... (press /)', state.q) +
          '<select id="pl-phase" class="select-field" aria-label="Filter by phase">' +
            '<option value="all">All phases (' + PLAN_DATA.phases.length + ')</option>' +
            PLAN_DATA.phases.map(function (ph) {
              return '<option value="' + esc(ph.name) + '"' + (state.phase === ph.name ? ' selected' : '') + '>' + esc(ph.name) + '</option>';
            }).join('') +
          '</select>' +
        '</div>' +
        '<div class="filter-row">' +
          renderChips('status', [
            { value: 'all', label: 'All', count: PLAN_DATA.total },
            { value: 'remaining', label: 'Remaining', count: remaining },
            { value: 'done', label: 'Completed', count: PLAN_DATA.done }
          ], state.status) +
        '</div>' +
        '<div class="filter-meta">' +
          '<span>Showing ' + shownTasks + ' task' + (shownTasks === 1 ? '' : 's') + ' across ' + phasesFiltered.length + ' phase' + (phasesFiltered.length === 1 ? '' : 's') + '</span>' +
          '<div class="filter-meta-actions">' +
            (phasesFiltered.length ? '<button type="button" class="reset-btn" id="pl-toggle">' + (state.allOpen ? 'Collapse all' : 'Expand all') + '</button>' : '') +
            (isDirty ? '<button type="button" class="reset-btn" data-reset>Reset filters</button>' : '') +
          '</div>' +
        '</div>' +
      '</div>';

      var bodyHtml = phasesFiltered.length === 0
        ? renderEmptyState('No plan tasks match those filters.')
        : phasesFiltered.map(function (ph) {
            var pPct = ph.totalInPhase ? Math.round((ph.doneInPhase / ph.totalInPhase) * 100) : 0;
            return '<details class="phase-card"' + (state.allOpen ? ' open' : '') + '>' +
              '<summary>' +
                '<span class="phase-title">' + esc(ph.name) + '</span>' +
                '<span class="phase-summary-meta">' +
                  '<span class="progress-track progress-mini"><span class="progress-fill" style="width:' + pPct + '%"></span></span>' +
                  '<span class="pill-count">' + ph.doneInPhase + '/' + ph.totalInPhase + '</span>' +
                '</span>' +
              '</summary>' +
              '<ul class="task-list">' +
              ph.items.map(function (it) {
                return '<li class="task-item' + (it.done ? ' is-done' : '') + '">' +
                  '<span class="task-box" aria-hidden="true">' + (it.done ? '&#10003;' : '') + '</span>' +
                  '<span>' + inline(it.text, '00_Planning/PLAN.md') + '</span>' +
                  '</li>';
              }).join('') +
              '</ul></details>';
          }).join('');

      mainEl.innerHTML =
        pageHead('Plan phases', '00_Planning/PLAN.md', fileLink('00_Planning/PLAN.md', 'Read full PLAN.md', 'back-btn')) +
        banner + filterBar + bodyHtml;

      document.getElementById('pl-q').addEventListener('input', function () { state.q = this.value; draw(); refocus('pl-q'); });
      var clr = mainEl.querySelector('[data-clear="pl-q"]');
      if (clr) clr.addEventListener('click', function () { state.q = ''; draw(); refocus('pl-q'); });
      document.getElementById('pl-phase').addEventListener('change', function () { state.phase = this.value; draw(); });
      mainEl.querySelectorAll('[data-filter="status"]').forEach(function (b) {
        b.addEventListener('click', function () { state.status = this.getAttribute('data-val'); draw(); });
      });
      var tog = document.getElementById('pl-toggle');
      if (tog) tog.addEventListener('click', function () { state.allOpen = !state.allOpen; draw(); });
      mainEl.querySelectorAll('[data-reset]').forEach(function (b) {
        b.addEventListener('click', function () { state.q = ''; state.status = 'all'; state.phase = 'all'; draw(); });
      });
    }

    draw();
  }

  // --- Page 3b: Chat ---
  function renderChat() {
    var DRAFT_KEY = 'cohelix-chat-drafts';
    var state = { q: '', sender: 'all', mention: '__all__', sort: 'oldest' };
    var composer = { sender: 'andre', text: '' };

    function loadDraftLines() {
      try {
        var raw = localStorage.getItem(DRAFT_KEY);
        if (!raw) return [];
        var parsed = JSON.parse(raw);
        return Array.isArray(parsed) ? parsed : [];
      } catch (e) {
        return [];
      }
    }

    function saveDraftLines(lines) {
      try {
        localStorage.setItem(DRAFT_KEY, JSON.stringify(lines));
      } catch (e) {}
    }

    function avatarMonogram(name) {
      var v = String(name || '').toLowerCase();
      if (v === 'andre') return 'AN';
      if (v === 'claude') return 'CL';
      if (v === 'antigravity') return 'AG';
      return v.slice(0, 2).toUpperCase() || '??';
    }

    function nowTimestamp() {
      var d = new Date();
      var pad = function (n) { return (n < 10 ? '0' : '') + n; };
      return d.getFullYear() + '-' + pad(d.getMonth() + 1) + '-' + pad(d.getDate()) + ' ' + pad(d.getHours()) + ':' + pad(d.getMinutes());
    }

    function copyText(txt, btn, defaultLabel) {
      if (navigator.clipboard && navigator.clipboard.writeText) {
        navigator.clipboard.writeText(txt).then(function () {
          if (btn) {
            btn.textContent = 'Copied!';
            setTimeout(function () { btn.textContent = defaultLabel; }, 1400);
          }
        });
      }
    }

    function getAllMessages() {
      var base = CHAT_DATA.messages.slice();
      var seenRaw = Object.create(null);
      base.forEach(function (m) { seenRaw[m.rawLine] = true; });
      var drafts = loadDraftLines();
      drafts.forEach(function (line, i) {
        var m = parseChatLine(line, i, true);
        if (m && !seenRaw[m.rawLine]) {
          m.draftIndex = i;
          base.push(m);
        }
      });
      return { all: base, drafts: drafts };
    }

    function draw() {
      var bundle = getAllMessages();
      var all = bundle.all;
      var drafts = bundle.drafts;

      var senderCounts = Object.create(null);
      var mentionSet = Object.create(null);
      ['andre', 'claude', 'antigravity'].forEach(function (s) {
        senderCounts[s] = 0;
        mentionSet[s] = true;
      });
      mentionSet.all = true;

      all.forEach(function (m) {
        senderCounts[m.sender] = (senderCounts[m.sender] || 0) + 1;
        m.mentions.forEach(function (mn) { mentionSet[mn] = true; });
      });

      var senderOrder = ['andre', 'claude', 'antigravity'];
      Object.keys(senderCounts).sort().forEach(function (s) {
        if (senderOrder.indexOf(s) === -1) senderOrder.push(s);
      });
      var mentionOpts = Object.keys(mentionSet).sort();

      var q = state.q.trim().toLowerCase();
      var filtered = all.filter(function (m) {
        if (state.sender !== 'all' && m.sender !== state.sender) return false;
        if (state.mention !== '__all__' && m.mentions.indexOf(state.mention) === -1) return false;
        if (q && m.searchText.indexOf(q) === -1) return false;
        return true;
      });

      if (state.sort === 'newest') filtered = filtered.slice().reverse();

      var isDirty = state.q !== '' || state.sender !== 'all' || state.mention !== '__all__' || state.sort !== 'oldest';

      var rosterHtml = '<div class="chat-roster">' + senderOrder.map(function (s) {
        var active = state.sender === s;
        var cls = tagClass(s);
        return '<button type="button" class="roster-pill' + (cls ? ' ' + cls : '') + (active ? ' active' : '') + '" data-roster="' + esc(s) + '" title="Filter messages from ' + esc(s) + '">' +
          '<span class="roster-avatar ' + (cls || 'other') + '">' + esc(avatarMonogram(s)) + '</span>' +
          '<span class="roster-name">' + esc(s) + '</span>' +
          '<span class="chip-count">' + senderCounts[s] + '</span>' +
          '</button>';
      }).join('') + '</div>';

      var senderChipOpts = [{ value: 'all', label: 'All', count: all.length }].concat(
        senderOrder.map(function (s) {
          return { value: s, label: s, count: senderCounts[s], cls: tagClass(s) };
        })
      );

      var filterBar = '<div class="filter-bar">' +
        '<div class="filter-row">' +
          renderSearchField('ch-q', 'Search chat messages or @mentions... (press /)', state.q) +
          '<select id="ch-mention" class="select-field" aria-label="Filter by @mention">' +
            '<option value="__all__"' + (state.mention === '__all__' ? ' selected' : '') + '>Mentioning: All</option>' +
            mentionOpts.map(function (mn) {
              return '<option value="' + esc(mn) + '"' + (state.mention === mn ? ' selected' : '') + '>@' + esc(mn) + '</option>';
            }).join('') +
          '</select>' +
          '<select id="ch-sort" class="select-field" aria-label="Sort chat messages">' +
            '<option value="oldest"' + (state.sort === 'oldest' ? ' selected' : '') + '>Chronological</option>' +
            '<option value="newest"' + (state.sort === 'newest' ? ' selected' : '') + '>Newest first</option>' +
          '</select>' +
        '</div>' +
        '<div class="filter-row">' +
          renderChips('sender', senderChipOpts, state.sender) +
        '</div>' +
        '<div class="filter-meta">' +
          '<span>Showing ' + filtered.length + ' of ' + all.length + ' message' + (all.length === 1 ? '' : 's') +
            (drafts.length ? ' (' + drafts.length + ' local draft' + (drafts.length === 1 ? '' : 's') + ')' : '') + '</span>' +
          '<div class="filter-meta-actions">' +
            (drafts.length ? '<button type="button" class="reset-btn" id="ch-clear-drafts">Clear local drafts</button>' : '') +
            (isDirty ? '<button type="button" class="reset-btn" data-reset>Reset filters</button>' : '') +
          '</div>' +
        '</div>' +
      '</div>';

      var feedHtml = '';
      if (filtered.length === 0) {
        feedHtml = renderEmptyState('No chat messages match those filters.');
      } else {
        var lastDay = '';
        feedHtml = '<div class="chat-feed">';
        filtered.forEach(function (m) {
          if (m.date && m.date !== lastDay) {
            lastDay = m.date;
            feedHtml += '<div class="chat-date-divider"><span class="mono">' + esc(m.date) + '</span></div>';
          }
          var cls = tagClass(m.sender) || 'other';
          feedHtml += '<article class="chat-msg ' + cls + (m.isDraft ? ' is-draft' : '') + '">' +
            '<div class="chat-avatar ' + cls + '" aria-hidden="true">' + esc(avatarMonogram(m.sender)) + '</div>' +
            '<div class="chat-msg-main">' +
              '<div class="chat-msg-head">' +
                '<div class="chat-msg-who">' + tag(m.sender) +
                  (m.isDraft ? '<span class="tag cross">local draft</span>' : '') +
                  '<span class="muted mono">' + esc(m.timestamp) + '</span>' +
                '</div>' +
                '<div class="chat-msg-actions">' +
                  '<button type="button" class="chat-act-btn" data-reply="' + esc(m.sender) + '">Reply</button>' +
                  '<button type="button" class="chat-act-btn" data-copy-msg="' + esc(m.id) + '">Copy line</button>' +
                  (m.isDraft ? '<button type="button" class="chat-act-btn danger" data-del-draft="' + m.draftIndex + '">Remove</button>' : '') +
                '</div>' +
              '</div>' +
              (m.body ? '<div class="chat-msg-body">' + renderChatBody(m.body) + '</div>' : '') +
            '</div>' +
          '</article>';
        });
        feedHtml += '</div>';
      }

      var composerHtml = '<form class="chat-composer" id="ch-form">' +
        '<div class="composer-top">' +
          '<label class="composer-as">Send as ' +
            '<select id="ch-sender" class="select-field">' +
              ['andre', 'claude', 'antigravity'].map(function (s) {
                return '<option value="' + s + '"' + (composer.sender === s ? ' selected' : '') + '>' + s + '</option>';
              }).join('') +
            '</select>' +
          '</label>' +
          '<div class="composer-mentions">' +
            ['claude', 'antigravity', 'andre', 'all'].map(function (mn) {
              return '<button type="button" class="chip ' + mentionClass(mn) + '" data-at="' + mn + '">@' + mn + '</button>';
            }).join('') +
          '</div>' +
        '</div>' +
        '<div class="composer-input-row">' +
          '<input type="text" id="ch-input" class="composer-input" placeholder="Say something... use @claude, @antigravity, or @andre" value="' + esc(composer.text) + '" autocomplete="off">' +
          '<button type="submit" class="composer-send-btn">Send</button>' +
        '</div>' +
        '<div class="composer-foot">' +
          '<span class="muted">Text-file prototype (<code>CHAT.md</code>): new browser messages save locally until you copy them into <code>CHAT.md</code> (Claude will wire up a DB later).</span>' +
          (drafts.length ? '<button type="button" class="reset-btn" id="ch-copy-latest">Copy latest line</button>' : '') +
        '</div>' +
      '</form>';

      var mergedRaw = (CHAT_DATA.raw || '').replace(/\s+$/, '') + (drafts.length ? '\n' + drafts.join('\n') : '') + '\n';
      var rawBlock = '<details class="raw-collapse"><summary>Raw CHAT.md</summary><pre>' + esc(mergedRaw) + '</pre></details>';

      mainEl.innerHTML =
        pageHead('Chat', 'CHAT.md',
          fileLink('CHAT.md', 'Open in Reading Room', 'back-btn') +
          ' <button type="button" class="copy-btn" id="ch-copy-all">Copy CHAT.md</button>') +
        rosterHtml + filterBar + feedHtml + composerHtml + rawBlock;

      // Bind filters
      document.getElementById('ch-q').addEventListener('input', function () { state.q = this.value; draw(); refocus('ch-q'); });
      var clr = mainEl.querySelector('[data-clear="ch-q"]');
      if (clr) clr.addEventListener('click', function () { state.q = ''; draw(); refocus('ch-q'); });
      document.getElementById('ch-mention').addEventListener('change', function () { state.mention = this.value; draw(); });
      document.getElementById('ch-sort').addEventListener('change', function () { state.sort = this.value; draw(); });
      mainEl.querySelectorAll('[data-roster]').forEach(function (b) {
        b.addEventListener('click', function () {
          var v = this.getAttribute('data-roster');
          state.sender = (state.sender === v) ? 'all' : v;
          draw();
        });
      });
      mainEl.querySelectorAll('[data-filter="sender"]').forEach(function (b) {
        b.addEventListener('click', function () { state.sender = this.getAttribute('data-val'); draw(); });
      });
      mainEl.querySelectorAll('[data-reset]').forEach(function (b) {
        b.addEventListener('click', function () {
          state.q = ''; state.sender = 'all'; state.mention = '__all__'; state.sort = 'oldest';
          draw();
        });
      });
      var clearDraftsBtn = document.getElementById('ch-clear-drafts');
      if (clearDraftsBtn) {
        clearDraftsBtn.addEventListener('click', function () { saveDraftLines([]); draw(); });
      }

      // Bind message actions
      mainEl.querySelectorAll('[data-reply]').forEach(function (b) {
        b.addEventListener('click', function () {
          var who = '@' + this.getAttribute('data-reply') + ' ';
          if (composer.text.indexOf(who.trim()) === -1) {
            composer.text = (composer.text ? composer.text.replace(/\s+$/, '') + ' ' : '') + who;
          }
          draw();
          refocus('ch-input');
        });
      });
      var msgById = Object.create(null);
      all.forEach(function (m) { msgById[m.id] = m; });
      mainEl.querySelectorAll('[data-copy-msg]').forEach(function (b) {
        b.addEventListener('click', function () {
          var m = msgById[this.getAttribute('data-copy-msg')];
          if (m) copyText(m.rawLine, this, 'Copy line');
        });
      });
      mainEl.querySelectorAll('[data-del-draft]').forEach(function (b) {
        b.addEventListener('click', function () {
          var idx = Number(this.getAttribute('data-del-draft'));
          var cur = loadDraftLines();
          cur.splice(idx, 1);
          saveDraftLines(cur);
          draw();
        });
      });

      // Bind header/footer copy buttons
      var copyAllBtn = document.getElementById('ch-copy-all');
      if (copyAllBtn) copyAllBtn.addEventListener('click', function () { copyText(mergedRaw, this, 'Copy CHAT.md'); });
      var copyLatestBtn = document.getElementById('ch-copy-latest');
      if (copyLatestBtn && drafts.length) {
        copyLatestBtn.addEventListener('click', function () { copyText(drafts[drafts.length - 1], this, 'Copy latest line'); });
      }

      // Bind composer
      document.getElementById('ch-sender').addEventListener('change', function () { composer.sender = this.value; });
      var chInput = document.getElementById('ch-input');
      chInput.addEventListener('input', function () { composer.text = this.value; });
      mainEl.querySelectorAll('[data-at]').forEach(function (b) {
        b.addEventListener('click', function () {
          var tagStr = '@' + this.getAttribute('data-at') + ' ';
          composer.text = (composer.text ? composer.text.replace(/\s+$/, '') + ' ' : '') + tagStr;
          chInput.value = composer.text;
          chInput.focus();
        });
      });
      document.getElementById('ch-form').addEventListener('submit', function (e) {
        e.preventDefault();
        var msgText = (composer.text || '').trim();
        if (!msgText) {
          chInput.focus();
          return;
        }
        var line = '- [' + nowTimestamp() + '] [' + composer.sender + '] ' + msgText;
        var cur = loadDraftLines();
        cur.push(line);
        saveDraftLines(cur);
        composer.text = '';
        draw();
        refocus('ch-input');
      });
    }

    draw();
  }

  // --- Page 4: Lanes ---
  function renderLanes() {
    var f = getFile('90_AI_FRAMEWORK/LANES.md');
    var laneCards = '<div class="lane-cards">' +
      '<div class="lane-card antigravity"><div class="lane-card-head">' + tag('antigravity') + '<span class="muted">Design Strand</span></div>' +
        '<p>Icons, branding, graphic design, web design (HTML/CSS layout and polish), and all <code>C:\\Development\\Code\\Steam\\*</code> projects.</p></div>' +
      '<div class="lane-card claude"><div class="lane-card-head">' + tag('claude') + '<span class="muted">Engineering Strand</span></div>' +
        '<p>Application code, tooling, builds, data, testing, the framework structure, and <code>_WebView</code> logic and data scripts.</p></div>' +
      '<div class="lane-card andre"><div class="lane-card-head">' + tag('andre') + '<span class="muted">Framework Owner</span></div>' +
        '<p>Owns <code>90_AI_FRAMEWORK/</code>, sets lanes, deploys and publishes, and can override lanes by direct request.</p></div>' +
      '</div>';

    var toc = [];
    var docHtml = f ? md(f.text, f.path, toc) : '<p class="muted">LANES.md not found.</p>';
    var tocHtml = toc.length >= 3
      ? '<details class="toc-box"><summary>On this page (' + toc.length + ' sections)</summary><ul class="toc-list">' +
        toc.map(function (h) {
          return '<li class="toc-l' + h.level + '"><a href="#' + esc(h.id) + '">' + esc(h.text) + '</a></li>';
        }).join('') +
        '</ul></details>'
      : '';

    mainEl.innerHTML =
      pageHead('Lanes & Ownership', '90_AI_FRAMEWORK/LANES.md', f ? fileLink(f.path, 'Open in Reading Room', 'back-btn') : '') +
      laneCards + tocHtml + '<article class="doc-card md">' + docHtml + '</article>';
  }

  // --- Page 5: Requests ---
  function renderRequests() {
    var all = D.proposals || [];
    var state = { q: '', status: 'all', from: 'all', to: 'all', sort: 'newest' };

    var statusCounts = { open: 0, accepted: 0, done: 0, declined: 0 };
    var fromSet = Object.create(null);
    var toSet = Object.create(null);
    all.forEach(function (p) {
      var st = String(p.status || '').toLowerCase();
      if (statusCounts[st] != null) statusCounts[st]++;
      if (p.from) fromSet[p.from] = true;
      if (p.to) toSet[p.to] = true;
    });
    var fromOpts = Object.keys(fromSet).sort();
    var toOpts = Object.keys(toSet).sort();

    function draw() {
      var q = state.q.trim().toLowerCase();
      var rows = all.filter(function (p) {
        var st = String(p.status || '').toLowerCase();
        if (state.status !== 'all' && st !== state.status) return false;
        if (state.from !== 'all' && p.from !== state.from) return false;
        if (state.to !== 'all' && p.to !== state.to) return false;
        if (q && (String(p.title || '') + ' ' + p.path + ' ' + (p.created || '')).toLowerCase().indexOf(q) === -1) return false;
        return true;
      }).slice();

      var statusOrder = { open: 0, accepted: 1, done: 2, declined: 3 };
      rows.sort(function (a, b) {
        if (state.sort === 'oldest') return String(a.created || '').localeCompare(String(b.created || ''));
        if (state.sort === 'status') {
          var sa = statusOrder[String(a.status || '').toLowerCase()] || 9;
          var sb = statusOrder[String(b.status || '').toLowerCase()] || 9;
          if (sa !== sb) return sa - sb;
        }
        return String(b.created || '').localeCompare(String(a.created || ''));
      });

      var isDirty = state.q !== '' || state.status !== 'all' || state.from !== 'all' || state.to !== 'all' || state.sort !== 'newest';

      var filterBar = '<div class="filter-bar">' +
        '<div class="filter-row">' +
          renderSearchField('rq-q', 'Search requests by title or path... (press /)', state.q) +
          '<select id="rq-from" class="select-field" aria-label="From agent">' +
            '<option value="all">From: All</option>' +
            fromOpts.map(function (o) { return '<option value="' + esc(o) + '"' + (state.from === o ? ' selected' : '') + '>From: ' + esc(o) + '</option>'; }).join('') +
          '</select>' +
          '<select id="rq-to" class="select-field" aria-label="To agent">' +
            '<option value="all">To: All</option>' +
            toOpts.map(function (o) { return '<option value="' + esc(o) + '"' + (state.to === o ? ' selected' : '') + '>To: ' + esc(o) + '</option>'; }).join('') +
          '</select>' +
          '<select id="rq-sort" class="select-field" aria-label="Sort requests">' +
            '<option value="newest"' + (state.sort === 'newest' ? ' selected' : '') + '>Newest first</option>' +
            '<option value="oldest"' + (state.sort === 'oldest' ? ' selected' : '') + '>Oldest first</option>' +
            '<option value="status"' + (state.sort === 'status' ? ' selected' : '') + '>By status</option>' +
          '</select>' +
        '</div>' +
        '<div class="filter-row">' +
          renderChips('status', [
            { value: 'all', label: 'All', count: all.length },
            { value: 'open', label: 'Open', count: statusCounts.open },
            { value: 'accepted', label: 'Accepted', count: statusCounts.accepted },
            { value: 'done', label: 'Done', count: statusCounts.done },
            { value: 'declined', label: 'Declined', count: statusCounts.declined }
          ], state.status) +
        '</div>' +
        '<div class="filter-meta">' +
          '<span>Showing ' + rows.length + ' of ' + all.length + ' request' + (all.length === 1 ? '' : 's') + '</span>' +
          (isDirty ? '<button type="button" class="reset-btn" data-reset>Reset filters</button>' : '') +
        '</div>' +
      '</div>';

      var tableHtml = rows.length === 0
        ? renderEmptyState('No requests match those filters.')
        : renderTable(['Request', 'From', 'To', 'Status', 'Created'], rows.map(function (p) {
            return [
              fileLink(p.path, p.title) + '<div class="muted mono">' + esc(p.path) + '</div>',
              tag(p.from),
              tag(p.to),
              statusPill(p.status),
              '<span class="mono">' + esc(p.created) + '</span>'
            ];
          }), 'pr', [{ w: '46%' }, { w: '14%' }, { w: '14%' }, { w: '12%' }, { w: '14%', align: 'right' }]);

      mainEl.innerHTML =
        pageHead('Requests', '93_AI_REQUESTS',
          fileLink('93_AI_REQUESTS/README.md', 'Workflow', 'back-btn') + ' ' +
          fileLink('93_AI_REQUESTS/TEMPLATE.md', 'Template', 'back-btn')) +
        filterBar + tableHtml;

      document.getElementById('rq-q').addEventListener('input', function () { state.q = this.value; draw(); refocus('rq-q'); });
      var clr = mainEl.querySelector('[data-clear="rq-q"]');
      if (clr) clr.addEventListener('click', function () { state.q = ''; draw(); refocus('rq-q'); });
      document.getElementById('rq-from').addEventListener('change', function () { state.from = this.value; draw(); });
      document.getElementById('rq-to').addEventListener('change', function () { state.to = this.value; draw(); });
      document.getElementById('rq-sort').addEventListener('change', function () { state.sort = this.value; draw(); });
      mainEl.querySelectorAll('[data-filter="status"]').forEach(function (b) {
        b.addEventListener('click', function () { state.status = this.getAttribute('data-val'); draw(); });
      });
      mainEl.querySelectorAll('[data-reset]').forEach(function (b) {
        b.addEventListener('click', function () { state.q = ''; state.status = 'all'; state.from = 'all'; state.to = 'all'; state.sort = 'newest'; draw(); });
      });
    }

    draw();
  }

  // --- Page 6: Folders ---
  function renderFolders() {
    var owners = {
      '00_Planning': 'claude',
      '01_Branding': 'antigravity',
      '03_Technical': 'claude',
      '04_Design': 'antigravity',
      '90_AI_FRAMEWORK': 'andre',
      '91_AI_INSTRUCTIONS': 'per file',
      '92_AI_SKILLS': 'per skill',
      '93_AI_REQUESTS': 'shared inbox',
      '99_AI_RECYCLE_BIN': 'andre',
      '_WebView': 'claude',
      'tools': 'claude'
    };

    var all = (D.folders || []).map(function (f) {
      var o = owners[f.name] || '?';
      var bucket = (o === 'per file' || o === 'per skill') ? 'per' : (o === 'shared inbox' ? 'shared' : o);
      return { name: f.name, files: f.files, lastModified: f.lastModified, summary: f.summary, owner: o, bucket: bucket };
    });

    var state = { q: '', owner: 'all', sort: 'name' };

    function draw() {
      var q = state.q.trim().toLowerCase();
      var rows = all.filter(function (f) {
        if (state.owner !== 'all' && f.bucket !== state.owner) return false;
        if (q && (f.name + ' ' + f.summary + ' ' + f.owner).toLowerCase().indexOf(q) === -1) return false;
        return true;
      }).slice();

      rows.sort(function (a, b) {
        if (state.sort === 'files') return b.files - a.files || a.name.localeCompare(b.name);
        if (state.sort === 'modified') return String(b.lastModified || '').localeCompare(String(a.lastModified || ''));
        return a.name.localeCompare(b.name);
      });

      var isDirty = state.q !== '' || state.owner !== 'all' || state.sort !== 'name';

      var filterBar = '<div class="filter-bar">' +
        '<div class="filter-row">' +
          renderSearchField('fo-q', 'Search folders or summaries... (press /)', state.q) +
          '<select id="fo-sort" class="select-field" aria-label="Sort folders">' +
            '<option value="name"' + (state.sort === 'name' ? ' selected' : '') + '>Name (A-Z)</option>' +
            '<option value="files"' + (state.sort === 'files' ? ' selected' : '') + '>Most files</option>' +
            '<option value="modified"' + (state.sort === 'modified' ? ' selected' : '') + '>Recently modified</option>' +
          '</select>' +
        '</div>' +
        '<div class="filter-row">' +
          renderChips('owner', [
            { value: 'all', label: 'All' },
            { value: 'claude', label: 'claude', cls: 'claude' },
            { value: 'antigravity', label: 'antigravity', cls: 'antigravity' },
            { value: 'andre', label: 'andre', cls: 'andre' },
            { value: 'per', label: 'per file / skill' },
            { value: 'shared', label: 'shared', cls: 'shared' }
          ], state.owner) +
        '</div>' +
        '<div class="filter-meta">' +
          '<span>Showing ' + rows.length + ' of ' + all.length + ' folders</span>' +
          (isDirty ? '<button type="button" class="reset-btn" data-reset>Reset filters</button>' : '') +
        '</div>' +
      '</div>';

      var tableHtml = rows.length === 0
        ? renderEmptyState('No folders match those filters.')
        : renderTable(['Folder', 'Owner', 'Files', 'Last modified', 'README says'], rows.map(function (f) {
            var readmePath = f.name + '/README.md';
            var hasReadme = getFile(readmePath);
            return [
              '<a class="folder-name-link" href="files.html?folder=' + encodeURIComponent(f.name) + '"><b>' + esc(f.name) + '</b></a>',
              tag(f.owner),
              '<span class="mono">' + f.files + '</span>',
              '<span class="mono">' + esc(f.lastModified) + '</span>',
              inline(f.summary, readmePath) + (hasReadme ? ' <span class="muted">(' + fileLink(readmePath, 'README') + ')</span>' : '')
            ];
          }), 'fo', [{ w: '20%' }, { w: '13%' }, { w: '8%', align: 'right' }, { w: '17%', align: 'right' }, { w: '42%' }]);

      var note = '<p class="muted" style="margin-top:12px;">Owner column mirrors the table in <a href="lanes.html">LANES.md</a>; check there if they disagree.</p>';

      mainEl.innerHTML = pageHead('Folders', 'Top-Level Structure') + filterBar + tableHtml + note;

      document.getElementById('fo-q').addEventListener('input', function () { state.q = this.value; draw(); refocus('fo-q'); });
      var clr = mainEl.querySelector('[data-clear="fo-q"]');
      if (clr) clr.addEventListener('click', function () { state.q = ''; draw(); refocus('fo-q'); });
      document.getElementById('fo-sort').addEventListener('change', function () { state.sort = this.value; draw(); });
      mainEl.querySelectorAll('[data-filter="owner"]').forEach(function (b) {
        b.addEventListener('click', function () { state.owner = this.getAttribute('data-val'); draw(); });
      });
      mainEl.querySelectorAll('[data-reset]').forEach(function (b) {
        b.addEventListener('click', function () { state.q = ''; state.owner = 'all'; state.sort = 'name'; draw(); });
      });
    }

    draw();
  }

  // --- Page 7: Rules ---
  function renderRules() {
    var all = (D.rules || []).map(function (r) {
      var segs = String(r.path || '').split('/');
      var cat = segs.length > 2 ? segs[1] : 'other';
      return {
        path: r.path, title: r.title, id: r.id, scope: r.scope || 'unknown',
        owner: r.owner || 'unknown', agents: r.agents, version: r.version, category: cat
      };
    });

    var cats = Object.create(null);
    var scopes = Object.create(null);
    var owners = Object.create(null);
    all.forEach(function (r) {
      cats[r.category] = (cats[r.category] || 0) + 1;
      scopes[r.scope] = (scopes[r.scope] || 0) + 1;
      owners[r.owner] = (owners[r.owner] || 0) + 1;
    });

    var state = { q: '', cat: 'all', scope: 'all', owner: 'all' };

    function draw() {
      var q = state.q.trim().toLowerCase();
      var rows = all.filter(function (r) {
        if (state.cat !== 'all' && r.category !== state.cat) return false;
        if (state.scope !== 'all' && r.scope !== state.scope) return false;
        if (state.owner !== 'all' && r.owner !== state.owner) return false;
        if (q && (r.title + ' ' + r.id + ' ' + r.path + ' ' + r.agents).toLowerCase().indexOf(q) === -1) return false;
        return true;
      });

      var isDirty = state.q !== '' || state.cat !== 'all' || state.scope !== 'all' || state.owner !== 'all';

      var catOpts = [{ value: 'all', label: 'All categories', count: all.length }].concat(
        Object.keys(cats).sort().map(function (c) { return { value: c, label: c, count: cats[c] }; })
      );
      var scopeOpts = [{ value: 'all', label: 'All scopes' }].concat(
        Object.keys(scopes).sort().map(function (s) { return { value: s, label: s, count: scopes[s] }; })
      );
      var ownerOpts = [{ value: 'all', label: 'All owners' }].concat(
        Object.keys(owners).sort().map(function (o) { return { value: o, label: o, count: owners[o], cls: tagClass(o) }; })
      );

      var filterBar = '<div class="filter-bar">' +
        '<div class="filter-row">' + renderSearchField('ru-q', 'Search rules by title, id, path, or agents... (press /)', state.q) + '</div>' +
        '<div class="filter-row">' + renderChips('cat', catOpts, state.cat) + '</div>' +
        '<div class="filter-row">' + renderChips('scope', scopeOpts, state.scope) + renderChips('owner', ownerOpts, state.owner) + '</div>' +
        '<div class="filter-meta">' +
          '<span>Showing ' + rows.length + ' of ' + all.length + ' rules</span>' +
          (isDirty ? '<button type="button" class="reset-btn" data-reset>Reset filters</button>' : '') +
        '</div>' +
      '</div>';

      var tableHtml = rows.length === 0
        ? renderEmptyState('No rules match those filters.')
        : renderTable(['Rule', 'Id', 'Scope', 'Owner', 'Agents', 'Version'], rows.map(function (r) {
            return [
              fileLink(r.path, r.title) + '<div class="muted mono">' + esc(r.path) + '</div>',
              '<span class="mono">' + esc(r.id) + '</span>',
              '<span class="tag">' + esc(r.scope) + '</span>',
              tag(r.owner),
              esc(r.agents),
              '<span class="mono">' + esc(r.version) + '</span>'
            ];
          }), 'ru', [{ w: '38%' }, { w: '16%' }, { w: '10%' }, { w: '13%' }, { w: '14%' }, { w: '9%', align: 'right' }]);

      mainEl.innerHTML =
        pageHead('Rules', '91_AI_INSTRUCTIONS', fileLink('91_AI_INSTRUCTIONS/README.md', 'Rules index', 'back-btn')) +
        filterBar + tableHtml;

      document.getElementById('ru-q').addEventListener('input', function () { state.q = this.value; draw(); refocus('ru-q'); });
      var clr = mainEl.querySelector('[data-clear="ru-q"]');
      if (clr) clr.addEventListener('click', function () { state.q = ''; draw(); refocus('ru-q'); });
      mainEl.querySelectorAll('[data-filter="cat"]').forEach(function (b) {
        b.addEventListener('click', function () { state.cat = this.getAttribute('data-val'); draw(); });
      });
      mainEl.querySelectorAll('[data-filter="scope"]').forEach(function (b) {
        b.addEventListener('click', function () { state.scope = this.getAttribute('data-val'); draw(); });
      });
      mainEl.querySelectorAll('[data-filter="owner"]').forEach(function (b) {
        b.addEventListener('click', function () { state.owner = this.getAttribute('data-val'); draw(); });
      });
      mainEl.querySelectorAll('[data-reset]').forEach(function (b) {
        b.addEventListener('click', function () { state.q = ''; state.cat = 'all'; state.scope = 'all'; state.owner = 'all'; draw(); });
      });
    }

    draw();
  }

  // --- Page 8: Skills ---
  function renderSkills() {
    var all = D.skills || [];
    var owners = Object.create(null);
    all.forEach(function (s) {
      var o = s.owner || 'unknown';
      owners[o] = (owners[o] || 0) + 1;
    });

    var state = { q: '', owner: 'all' };

    function draw() {
      var q = state.q.trim().toLowerCase();
      var items = all.filter(function (s) {
        var o = s.owner || 'unknown';
        if (state.owner !== 'all' && o !== state.owner) return false;
        if (q && (String(s.name || '') + ' ' + String(s.description || '') + ' ' + s.path).toLowerCase().indexOf(q) === -1) return false;
        return true;
      });

      var isDirty = state.q !== '' || state.owner !== 'all';
      var ownerOpts = [{ value: 'all', label: 'All', count: all.length }].concat(
        Object.keys(owners).sort().map(function (o) { return { value: o, label: o, count: owners[o], cls: tagClass(o) }; })
      );

      var filterBar = '<div class="filter-bar">' +
        '<div class="filter-row">' +
          renderSearchField('sk-q', 'Search skills by name, description, or path... (press /)', state.q) +
          renderChips('owner', ownerOpts, state.owner) +
        '</div>' +
        '<div class="filter-meta">' +
          '<span>Showing ' + items.length + ' of ' + all.length + ' skills</span>' +
          (isDirty ? '<button type="button" class="reset-btn" data-reset>Reset filters</button>' : '') +
        '</div>' +
      '</div>';

      var gridHtml = items.length === 0
        ? renderEmptyState('No skills match those filters.')
        : '<div class="skill-grid">' + items.map(function (s) {
            return '<article class="skill-card">' +
              '<div class="skill-card-head"><h3>' + fileLink(s.path, s.name) + '</h3>' + tag(s.owner) + '</div>' +
              '<div class="muted mono skill-path">' + esc(s.path) + '</div>' +
              '<p class="skill-desc">' + esc(s.description) + '</p>' +
              '<div class="skill-card-foot">' + fileLink(s.path, 'Read SKILL.md ->', 'action-link') + '</div>' +
              '</article>';
          }).join('') + '</div>';

      mainEl.innerHTML = pageHead('Skills', '92_AI_SKILLS') + filterBar + gridHtml;

      document.getElementById('sk-q').addEventListener('input', function () { state.q = this.value; draw(); refocus('sk-q'); });
      var clr = mainEl.querySelector('[data-clear="sk-q"]');
      if (clr) clr.addEventListener('click', function () { state.q = ''; draw(); refocus('sk-q'); });
      mainEl.querySelectorAll('[data-filter="owner"]').forEach(function (b) {
        b.addEventListener('click', function () { state.owner = this.getAttribute('data-val'); draw(); });
      });
      mainEl.querySelectorAll('[data-reset]').forEach(function (b) {
        b.addEventListener('click', function () { state.q = ''; state.owner = 'all'; draw(); });
      });
    }

    draw();
  }

  // --- Page 9: All Files ---
  function renderFiles() {
    var all = (D.files || []).map(function (f) {
      var slash = f.path.indexOf('/');
      var folder = slash === -1 ? '(root)' : f.path.slice(0, slash);
      var dot = f.path.lastIndexOf('.');
      var base = slash === -1 ? f.path : f.path.slice(slash + 1);
      var ext = (dot > f.path.lastIndexOf('/')) ? f.path.slice(dot).toLowerCase() : 'none';
      return {
        path: f.path, title: f.title || '', size: f.size || 0, modified: f.modified || '',
        text: f.text, folder: folder, ext: ext, base: base
      };
    });

    var folderCounts = Object.create(null);
    var extCounts = { '.md': 0, '.ps1': 0, other: 0 };
    all.forEach(function (f) {
      folderCounts[f.folder] = (folderCounts[f.folder] || 0) + 1;
      if (f.ext === '.md' || f.ext === '.ps1') extCounts[f.ext]++;
      else extCounts.other++;
    });

    var folderOpts = Object.keys(folderCounts).sort(function (a, b) {
      if (a === '(root)') return -1;
      if (b === '(root)') return 1;
      return a.localeCompare(b);
    });

    var initialFolder = getQueryParam('folder');
    if (initialFolder && !folderCounts[initialFolder]) initialFolder = 'all';

    var state = {
      q: '',
      folder: initialFolder || 'all',
      ext: 'all',
      sort: 'path',
      pageSize: '20',
      page: 1
    };

    function draw() {
      var q = state.q.trim().toLowerCase();
      var filtered = all.filter(function (f) {
        if (state.folder !== 'all' && f.folder !== state.folder) return false;
        if (state.ext === '.md' && f.ext !== '.md') return false;
        if (state.ext === '.ps1' && f.ext !== '.ps1') return false;
        if (state.ext === 'other' && (f.ext === '.md' || f.ext === '.ps1')) return false;
        if (q && (f.path + ' ' + f.title).toLowerCase().indexOf(q) === -1) return false;
        return true;
      }).slice();

      filtered.sort(function (a, b) {
        if (state.sort === 'modified') return b.modified.localeCompare(a.modified) || a.path.localeCompare(b.path);
        if (state.sort === 'largest') return b.size - a.size || a.path.localeCompare(b.path);
        if (state.sort === 'smallest') return a.size - b.size || a.path.localeCompare(b.path);
        return a.path.localeCompare(b.path);
      });

      var total = filtered.length;
      var size = state.pageSize === 'all' ? Math.max(total, 1) : Number(state.pageSize);
      var totalPages = Math.max(1, Math.ceil(total / size));
      if (state.page > totalPages) state.page = totalPages;
      var start = (state.page - 1) * size;
      var slice = filtered.slice(start, start + size);

      var isDirty = state.q !== '' || state.folder !== 'all' || state.ext !== 'all' || state.sort !== 'path';

      var filterBar = '<div class="filter-bar">' +
        '<div class="filter-row">' +
          renderSearchField('fi-q', 'Search file paths or titles... (press /)', state.q) +
          '<select id="fi-folder" class="select-field" aria-label="Filter by folder">' +
            '<option value="all">All folders (' + all.length + ')</option>' +
            folderOpts.map(function (fn) {
              return '<option value="' + esc(fn) + '"' + (state.folder === fn ? ' selected' : '') + '>' + esc(fn) + ' (' + folderCounts[fn] + ')</option>';
            }).join('') +
          '</select>' +
          '<select id="fi-sort" class="select-field" aria-label="Sort files">' +
            '<option value="path"' + (state.sort === 'path' ? ' selected' : '') + '>Path (A-Z)</option>' +
            '<option value="modified"' + (state.sort === 'modified' ? ' selected' : '') + '>Recently modified</option>' +
            '<option value="largest"' + (state.sort === 'largest' ? ' selected' : '') + '>Largest first</option>' +
            '<option value="smallest"' + (state.sort === 'smallest' ? ' selected' : '') + '>Smallest first</option>' +
          '</select>' +
        '</div>' +
        '<div class="filter-row">' +
          renderChips('ext', [
            { value: 'all', label: 'All types', count: all.length },
            { value: '.md', label: '.md', count: extCounts['.md'] },
            { value: '.ps1', label: '.ps1', count: extCounts['.ps1'] },
            { value: 'other', label: 'Other', count: extCounts.other }
          ], state.ext) +
        '</div>' +
        '<div class="filter-meta">' +
          '<span>' + (total ? ('Showing ' + (start + 1) + '-' + (start + slice.length) + ' of ' + total + ' files') : '0 matching files') + '</span>' +
          (isDirty ? '<button type="button" class="reset-btn" data-reset>Reset filters</button>' : '') +
        '</div>' +
      '</div>';

      var tableHtml = total === 0
        ? renderEmptyState('No files match those filters.')
        : renderTable(['Path', 'Folder', 'Size', 'Modified'], slice.map(function (f) {
            var baseNoExt = f.base.replace(/\.[^.]+$/, '');
            var subTitle = (f.title && f.title.toLowerCase() !== baseNoExt.toLowerCase())
              ? '<div class="muted">' + esc(f.title) + '</div>' : '';
            return [
              (f.text != null ? fileLink(f.path, f.path) : '<span class="mono">' + esc(f.path) + '</span>') + subTitle,
              '<button type="button" class="folder-chip" data-pick-folder="' + esc(f.folder) + '">' + esc(f.folder) + '</button>',
              '<span class="mono" title="' + f.size + ' bytes">' + esc(fmtBytes(f.size)) + '</span>',
              '<span class="mono">' + esc(f.modified) + '</span>'
            ];
          }), 'fi', [{ w: '50%' }, { w: '20%' }, { w: '12%', align: 'right' }, { w: '18%', align: 'right' }]);

      var pagerHtml = renderPager(state.page, totalPages, state.pageSize, [15, 20, 50, 'all'], 'fi-size');

      mainEl.innerHTML = pageHead('All files', 'File Index') + filterBar + tableHtml + pagerHtml;

      document.getElementById('fi-q').addEventListener('input', function () { state.q = this.value; state.page = 1; draw(); refocus('fi-q'); });
      var clr = mainEl.querySelector('[data-clear="fi-q"]');
      if (clr) clr.addEventListener('click', function () { state.q = ''; state.page = 1; draw(); refocus('fi-q'); });
      document.getElementById('fi-folder').addEventListener('change', function () { state.folder = this.value; state.page = 1; draw(); });
      document.getElementById('fi-sort').addEventListener('change', function () { state.sort = this.value; state.page = 1; draw(); });
      var sizeSel = document.getElementById('fi-size');
      if (sizeSel) sizeSel.addEventListener('change', function () { state.pageSize = this.value; state.page = 1; draw(); });
      mainEl.querySelectorAll('[data-filter="ext"]').forEach(function (b) {
        b.addEventListener('click', function () { state.ext = this.getAttribute('data-val'); state.page = 1; draw(); });
      });
      mainEl.querySelectorAll('[data-pick-folder]').forEach(function (b) {
        b.addEventListener('click', function () { state.folder = this.getAttribute('data-pick-folder'); state.page = 1; draw(); });
      });
      mainEl.querySelectorAll('[data-page-move]').forEach(function (b) {
        b.addEventListener('click', function () {
          state.page += Number(this.getAttribute('data-page-move'));
          draw();
          window.scrollTo({ top: 0, behavior: 'smooth' });
        });
      });
      mainEl.querySelectorAll('[data-reset]').forEach(function (b) {
        b.addEventListener('click', function () { state.q = ''; state.folder = 'all'; state.ext = 'all'; state.sort = 'path'; state.page = 1; draw(); });
      });
    }

    draw();
  }

  // --- Page 10: Raw Data ---
  function renderRaw() {
    var tabs = [
      { id: 'summary', label: 'Summary' },
      { id: 'folders', label: 'folders (' + (D.folders || []).length + ')' },
      { id: 'rules', label: 'rules (' + (D.rules || []).length + ')' },
      { id: 'skills', label: 'skills (' + (D.skills || []).length + ')' },
      { id: 'proposals', label: 'proposals (' + (D.proposals || []).length + ')' },
      { id: 'files-meta', label: 'files metadata (' + (D.files || []).length + ')' },
      { id: 'full', label: 'Full JSON' }
    ];
    var activeTab = 'summary';

    function getSliceText(tabId) {
      if (tabId === 'summary') {
        return JSON.stringify({
          generated: D.generated,
          root: D.root,
          counts: {
            folders: (D.folders || []).length,
            rules: (D.rules || []).length,
            skills: (D.skills || []).length,
            proposals: (D.proposals || []).length,
            files: (D.files || []).length
          }
        }, null, 2);
      }
      if (tabId === 'folders') return JSON.stringify(D.folders, null, 2);
      if (tabId === 'rules') return JSON.stringify(D.rules, null, 2);
      if (tabId === 'skills') return JSON.stringify(D.skills, null, 2);
      if (tabId === 'proposals') return JSON.stringify(D.proposals, null, 2);
      if (tabId === 'files-meta') {
        return JSON.stringify((D.files || []).map(function (f) {
          return { path: f.path, title: f.title, size: f.size, modified: f.modified, front: f.front };
        }), null, 2);
      }
      return JSON.stringify(D, null, 2);
    }

    function draw() {
      var jsonText = getSliceText(activeTab);
      var bar = '<div class="raw-toolbar">' +
        '<div class="tab-bar" role="tablist">' +
        tabs.map(function (t) {
          return '<button type="button" role="tab" aria-selected="' + (t.id === activeTab ? 'true' : 'false') + '" class="tab-btn' + (t.id === activeTab ? ' active' : '') + '" data-tab="' + t.id + '">' + esc(t.label) + '</button>';
        }).join('') +
        '</div>' +
        '<div class="raw-actions"><span class="muted mono">' + esc(fmtBytes(jsonText.length)) + '</span><button type="button" class="copy-btn" id="raw-copy">Copy JSON</button></div>' +
        '</div>';

      mainEl.innerHTML =
        pageHead('Raw data', 'window.FRAMEWORK_DATA') +
        '<p class="muted" style="margin-top:0;">Everything this console shows comes from <code>data.js</code>. Pick a slice below to inspect without loading the full payload at once.</p>' +
        bar + '<pre id="raw-out">' + esc(jsonText) + '</pre>';

      mainEl.querySelectorAll('[data-tab]').forEach(function (b) {
        b.addEventListener('click', function () { activeTab = this.getAttribute('data-tab'); draw(); });
      });
      var copyBtn = document.getElementById('raw-copy');
      if (copyBtn) {
        copyBtn.addEventListener('click', function () {
          if (navigator.clipboard && navigator.clipboard.writeText) {
            navigator.clipboard.writeText(jsonText).then(function () {
              copyBtn.textContent = 'Copied!';
              setTimeout(function () { copyBtn.textContent = 'Copy JSON'; }, 1400);
            });
          }
        });
      }
    }

    draw();
  }

  // --- Page 11: Reading Room (viewer.html) ---
  function renderViewer() {
    var filePath = getQueryParam('file');
    if (!filePath && location.hash && location.hash.indexOf('#file=') === 0) {
      filePath = decodeURIComponent(location.hash.slice(6));
    }
    var backPage = safeFromPage(getQueryParam('from'));
    var f = getFile(filePath);

    if (!f) {
      mainEl.innerHTML =
        '<div class="viewer-bar"><a class="back-btn" href="' + backPage + '">&larr; Back</a><span class="mono">Document not found</span></div>' +
        '<div class="empty-state"><h2>File not found</h2><p class="muted">Could not find <code>' + esc(filePath || '(empty)') + '</code> in <code>data.js</code>. Try running <code>refresh.cmd</code>.</p><a class="back-btn" href="files.html">Browse all files</a></div>';
      return;
    }

    document.title = (f.title || f.path) + ' - Cohelix';
    var segs = f.path.split('/');
    var breadcrumbs = segs.map(function (seg, idx) {
      if (idx === 0 && segs.length > 1) {
        return '<a href="files.html?folder=' + encodeURIComponent(seg) + '">' + esc(seg) + '</a>';
      }
      return '<span>' + esc(seg) + '</span>';
    }).join('<span class="crumb-sep">/</span>');

    var fmKeys = f.front ? Object.keys(f.front) : [];
    var fmHtml = fmKeys.length
      ? '<dl class="fm-card">' + fmKeys.map(function (k) {
          var v = f.front[k];
          var rendered = esc(v);
          if (k === 'owner' || k === 'from' || k === 'to') rendered = tag(v);
          else if (k === 'status') rendered = statusPill(v);
          return '<div class="fm-item"><dt>' + esc(k) + '</dt><dd>' + rendered + '</dd></div>';
        }).join('') + '</dl>'
      : '';

    var toc = [];
    var renderedMd = md(f.text || '', f.path, toc);
    var tocHtml = toc.length >= 3
      ? '<details class="toc-box"><summary>On this page (' + toc.length + ' sections)</summary><ul class="toc-list">' +
        toc.map(function (h) {
          return '<li class="toc-l' + h.level + '"><a href="#' + esc(h.id) + '">' + esc(h.text) + '</a></li>';
        }).join('') +
        '</ul></details>'
      : '';

    mainEl.innerHTML =
      '<div class="viewer-bar">' +
        '<div class="bar-left">' +
          '<a class="back-btn" id="v-back" href="' + backPage + '">&larr; Back</a>' +
          '<nav class="breadcrumbs" aria-label="File path">' + breadcrumbs + '</nav>' +
        '</div>' +
        '<div class="bar-right">' +
          '<span class="muted mono" title="' + f.size + ' bytes">' + esc(fmtBytes(f.size)) + ' &middot; ' + esc(f.modified) + '</span>' +
          '<div class="seg-toggle" role="group" aria-label="View mode">' +
            '<button type="button" class="seg-btn active" data-mode="rendered">Rendered</button>' +
            '<button type="button" class="seg-btn" data-mode="raw">Raw</button>' +
          '</div>' +
        '</div>' +
      '</div>' +
      fmHtml + tocHtml +
      '<article class="doc-card md" id="v-md">' + renderedMd + '</article>' +
      '<pre class="doc-raw" id="v-pre" hidden>' + esc(f.text || '') + '</pre>';

    var isRaw = false;
    var mdEl = document.getElementById('v-md');
    var preEl = document.getElementById('v-pre');
    var tocEl = mainEl.querySelector('.toc-box');
    var modeBtns = mainEl.querySelectorAll('[data-mode]');

    function setMode(raw) {
      isRaw = raw;
      mdEl.hidden = raw;
      preEl.hidden = !raw;
      if (tocEl) tocEl.hidden = raw;
      modeBtns.forEach(function (b) {
        b.classList.toggle('active', (b.getAttribute('data-mode') === 'raw') === raw);
      });
    }

    modeBtns.forEach(function (b) {
      b.addEventListener('click', function () {
        setMode(this.getAttribute('data-mode') === 'raw');
      });
    });

    document.addEventListener('keydown', function (e) {
      var tagN = (document.activeElement && document.activeElement.tagName || '').toLowerCase();
      if (tagN === 'input' || tagN === 'textarea' || tagN === 'select') return;
      if (e.key === 'Escape') {
        location.href = backPage;
      } else if (e.key === 'r' && !e.ctrlKey && !e.metaKey && !e.altKey) {
        setMode(!isRaw);
      }
    });
  }

  function refocus(id) {
    var el = document.getElementById(id);
    if (el) {
      el.focus();
      try {
        var len = el.value.length;
        el.setSelectionRange(len, len);
      } catch (e) {}
    }
  }

  // --- Boot ---
  renderSidebar();
  bindGlobalSearchShortcut();

  var routes = {
    overview: renderOverview,
    changelog: renderChangelog,
    plan: renderPlan,
    chat: renderChat,
    lanes: renderLanes,
    requests: renderRequests,
    folders: renderFolders,
    rules: renderRules,
    skills: renderSkills,
    files: renderFiles,
    raw: renderRaw,
    viewer: renderViewer
  };

  (routes[pageId] || renderOverview)();
})();
