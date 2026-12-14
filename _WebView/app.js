// Framework tracker. Reads window.FRAMEWORK_DATA from data.js (run refresh.cmd to update it).
(function () {
  var D = window.FRAMEWORK_DATA;
  var $ = function (id) { return document.getElementById(id); };
  if (!D) { document.querySelector('main').innerHTML = '<p>data.js is missing. Double-click <code>refresh.cmd</code> in this folder.</p>'; return; }

  function esc(s) { return String(s == null ? '' : s).replace(/&/g, '&amp;').replace(/</g, '&lt;').replace(/>/g, '&gt;').replace(/"/g, '&quot;'); }
  function file(p) { for (var i = 0; i < D.files.length; i++) if (D.files[i].path === p) return D.files[i]; return null; }
  function link(p, label) { return '<a href="#file=' + encodeURIComponent(p) + '">' + esc(label || p) + '</a>'; }
  function tag(t) { return t ? '<span class="tag ' + esc(t) + '">' + esc(t) + '</span>' : ''; }
  function table(cols, rows) {
    if (!rows.length) return '<p class="muted">None yet.</p>';
    return '<table><tr>' + cols.map(function (c) { return '<th>' + c + '</th>'; }).join('') + '</tr>' +
      rows.map(function (r) { return '<tr>' + r.map(function (c) { return '<td>' + c + '</td>'; }).join('') + '</tr>'; }).join('') + '</table>';
  }
  function body(text) { return (text || '').replace(/^---\r?\n[\s\S]*?\r?\n---\r?\n/, ''); } // drop front matter

  // --- Tiny Markdown renderer (headings, lists, tables, code, quotes, links) ---
  function inline(s) {
    return esc(s)
      .replace(/`([^`]+)`/g, '<code>$1</code>')
      .replace(/\*\*([^*]+)\*\*/g, '<b>$1</b>')
      .replace(/(^|[^*])\*([^*\s][^*]*)\*/g, '$1<i>$2</i>')
      .replace(/\[([^\]]+)\]\(([^)\s]+)\)/g, function (m, t, u) {
        if (/^https?:/.test(u)) return '<a href="' + u + '">' + t + '</a>';
        return '<span title="' + u + '">' + t + '</span>';
      });
  }
  function md(text) {
    var L = body(text).split(/\r?\n/), out = [], i = 0, m;
    while (i < L.length) {
      var l = L[i];
      if (/^```/.test(l)) { var c = []; i++; while (i < L.length && !/^```/.test(L[i])) c.push(L[i++]); i++; out.push('<pre>' + esc(c.join('\n')) + '</pre>'); continue; }
      if ((m = /^(#{1,6})\s+(.*)$/.exec(l))) { var n = Math.min(m[1].length + 1, 6); out.push('<h' + n + '>' + inline(m[2]) + '</h' + n + '>'); i++; continue; }
      if (/^\s*(---|\*\*\*)\s*$/.test(l)) { out.push('<hr>'); i++; continue; }
      if (/^\s*\|/.test(l)) {
        var rows = []; while (i < L.length && /^\s*\|/.test(L[i])) rows.push(L[i++]);
        var cells = function (r) { return r.trim().replace(/^\||\|$/g, '').split('|').map(function (x) { return inline(x.trim()); }); };
        var h = '<table><tr>' + cells(rows[0]).map(function (x) { return '<th>' + x + '</th>'; }).join('') + '</tr>';
        rows.slice(/^[\s|:-]+$/.test(rows[1] || '') ? 2 : 1).forEach(function (r) { h += '<tr>' + cells(r).map(function (x) { return '<td>' + x + '</td>'; }).join('') + '</tr>'; });
        out.push(h + '</table>'); continue;
      }
      if (/^>\s?/.test(l)) { var q = []; while (i < L.length && /^>\s?/.test(L[i])) q.push(L[i++].replace(/^>\s?/, '')); out.push('<blockquote>' + md(q.join('\n')) + '</blockquote>'); continue; }
      if (/^\s*([-*]|\d+\.)\s+/.test(l)) {
        var items = []; while (i < L.length && (/^\s*([-*]|\d+\.)\s+/.test(L[i]) || (/^\s{2,}\S/.test(L[i]) && items.length))) items.push(L[i++]);
        out.push(list(items)); continue;
      }
      if (!l.trim()) { i++; continue; }
      var p = []; while (i < L.length && L[i].trim() && !/^(#|```|\s*\||>|\s*([-*]|\d+\.)\s)/.test(L[i])) p.push(L[i++]);
      if (!p.length) p.push(L[i++]);
      out.push('<p>' + inline(p.join(' ')) + '</p>');
    }
    return out.join('\n');
  }
  function list(lines) { // nested by indentation
    var ind = lines[0].match(/^\s*/)[0].length, ordered = /^\s*\d+\./.test(lines[0]);
    var h = ordered ? '<ol>' : '<ul>', cur = null, sub = [];
    function flush() { if (cur !== null) h += '<li>' + inline(cur) + (sub.length ? list(sub) : '') + '</li>'; sub = []; }
    lines.forEach(function (l) {
      var d = l.match(/^\s*/)[0].length;
      if (d <= ind && /^\s*([-*]|\d+\.)\s+/.test(l)) { flush(); cur = l.replace(/^\s*([-*]|\d+\.)\s+/, ''); }
      else if (/^\s*([-*]|\d+\.)\s+/.test(l)) sub.push(l);
      else cur += ' ' + l.trim();
    });
    flush(); return h + (ordered ? '</ol>' : '</ul>');
  }

  // --- Changelog ---
  function changelog() {
    var f = file('CHANGELOG.md'); if (!f) { $('cl').innerHTML = '<p class="muted">No CHANGELOG.md found.</p>'; return []; }
    $('cl-raw').textContent = f.text;
    var days = [], day = null, entry = null;
    f.text.split(/\r?\n/).forEach(function (l) {
      var m;
      if ((m = /^##\s+(.*)$/.exec(l))) { day = { date: m[1].trim(), entries: [] }; days.push(day); entry = null; }
      else if (day && (m = /^[-*]\s+(.*)$/.exec(l))) { entry = { text: m[1], sub: [] }; day.entries.push(entry); }
      else if (entry && (m = /^\s+[-*]\s+(.*)$/.exec(l))) entry.sub.push(m[1]);
      else if (entry && l.trim()) entry.text += ' ' + l.trim();
    });
    var h = '';
    days.forEach(function (d) {
      h += '<h3 class="cl-day">' + esc(d.date) + ' <span class="muted">(' + d.entries.length + ' change' + (d.entries.length === 1 ? '' : 's') + ')</span></h3><ul>';
      d.entries.forEach(function (e) {
        var t = e.text, agent = '', cross = '';
        var m = /^\[(\w+)\]\s*/.exec(t); if (m) { agent = m[1].toLowerCase(); t = t.slice(m[0].length); }
        m = /^cross-lane(\s*\([^)]*\))?:\s*/i.exec(t); if (m) { cross = '<span class="tag cross">' + esc(m[0].replace(/:\s*$/, '')) + '</span> '; t = t.slice(m[0].length); }
        h += '<li>' + tag(agent) + ' ' + cross + inline(t) + (e.sub.length ? '<ul>' + e.sub.map(function (s) { return '<li>' + inline(s) + '</li>'; }).join('') + '</ul>' : '') + '</li>';
      });
      h += '</ul>';
    });
    $('cl').innerHTML = h || '<p class="muted">No entries yet.</p>';
    return days;
  }

  // --- Plan phases (checkboxes in 00_Planning/PLAN.md) ---
  function plan() {
    var f = file('00_Planning/PLAN.md'); if (!f) return { done: 0, total: 0 };
    var phases = [], ph = null, done = 0, total = 0;
    f.text.split(/\r?\n/).forEach(function (l) {
      var m;
      if ((m = /^###\s+(Phase.*)$/.exec(l))) { ph = { name: m[1], items: [] }; phases.push(ph); }
      else if (/^##\s/.test(l)) ph = null;
      else if (ph && (m = /^\s*-\s+\[( |x|X)\]\s+(.*)$/.exec(l))) { ph.items.push({ done: m[1] !== ' ', text: m[2] }); total++; if (m[1] !== ' ') done++; }
    });
    $('pl').innerHTML = '<p class="muted">From ' + link(f.path) + '.</p>' + phases.map(function (p) {
      var d = p.items.filter(function (x) { return x.done; }).length;
      return '<h3>' + esc(p.name) + ' <span class="muted">' + d + '/' + p.items.length + '</span></h3><ul>' +
        p.items.map(function (x) { return '<li>' + (x.done ? '&#9745; ' : '&#9744; ') + inline(x.text) + '</li>'; }).join('') + '</ul>';
    }).join('');
    return { done: done, total: total };
  }

  // --- Render everything ---
  $('meta').innerHTML = 'Data generated ' + esc(D.generated) + ' from <code>' + esc(D.root) + '</code>. To update, double-click <code>_WebView\\refresh.cmd</code> and reload.';
  var days = changelog(), pp = plan();
  var lanes = file('90_AI_FRAMEWORK/LANES.md');
  $('lanes-md').innerHTML = lanes ? md(lanes.text) : '<p class="muted">LANES.md not found.</p>';
  if (lanes) $('lanes').querySelector('details').open = true;

  var open = D.proposals.filter(function (p) { return (p.status || '').toLowerCase() === 'open'; });
  var lastChange = days.length ? days[0].date : 'none';
  $('ov').innerHTML = '<div class="stats">' +
    [['Files', D.files.length], ['Folders', D.folders.length], ['Rules', D.rules.length], ['Skills', D.skills.length],
     ['Open requests', open.length], ['Plan tasks done', pp.done + '/' + pp.total], ['Last change', lastChange]]
      .map(function (s) { return '<div><b>' + esc(s[1]) + '</b>' + s[0] + '</div>'; }).join('') + '</div>' +
    (open.length ? '<p><b>Open requests:</b> ' + open.map(function (p) { return link(p.path, p.title) + ' (' + esc(p.from) + ' &rarr; ' + esc(p.to) + ')'; }).join(', ') + '</p>' : '');

  var owners = { '00_Planning': 'claude', '01_Branding': 'antigravity', '02_Icons': 'antigravity', '03_Technical': 'claude',
    '04_Design': 'antigravity', '90_AI_FRAMEWORK': 'andre', '91_AI_INSTRUCTIONS': 'per file', '92_AI_SKILLS': 'per skill', '93_AI_REQUESTS': 'shared inbox', '_WebView': 'claude', 'tools': 'claude' };
  $('fo').innerHTML = '<p class="muted">Owner column mirrors the table in LANES.md; check there if they disagree.</p>' +
    table(['Folder', 'Owner', 'Files', 'Last modified', 'README says'], D.folders.map(function (f) {
      var o = owners[f.name] || '?';
      return ['<b>' + esc(f.name) + '</b>', tag(o), f.files, esc(f.lastModified), inline(f.summary)];
    }));
  $('ru').innerHTML = table(['Rule', 'Id', 'Scope', 'Owner', 'Agents', 'Version'], D.rules.map(function (r) {
    return [link(r.path, r.title) + '<div class="muted">' + esc(r.path) + '</div>', esc(r.id), esc(r.scope), tag(r.owner), esc(r.agents), esc(r.version)];
  }));
  $('sk').innerHTML = table(['Skill', 'Owner', 'When to use'], D.skills.map(function (s) {
    return [link(s.path, s.name), tag(s.owner), esc(s.description)];
  }));
  $('pr').innerHTML = table(['Request', 'From', 'To', 'Status', 'Created'], D.proposals.map(function (p) {
    return [link(p.path, p.title), tag(p.from), tag(p.to), esc(p.status), esc(p.created)];
  }));
  $('fi').innerHTML = table(['Path', 'Size', 'Modified'], D.files.map(function (f) {
    return [f.text != null ? link(f.path) : esc(f.path), f.size + ' B', esc(f.modified)];
  }));
  $('raw-json').textContent = JSON.stringify(D, null, 2);

  // --- File viewer (#file=path) ---
  function route() {
    var m = /^#file=(.*)$/.exec(location.hash), v = $('viewer');
    if (!m) { v.className = ''; return; }
    var f = file(decodeURIComponent(m[1])); if (!f) { v.className = ''; return; }
    $('v-path').textContent = f.path;
    $('v-meta').textContent = f.size + ' B, modified ' + f.modified;
    $('v-md').innerHTML = md(f.text || '');
    $('v-pre').textContent = f.text || '';
    v.className = 'open'; v.scrollTop = 0;
  }
  $('v-raw').onchange = function () { $('v-md').hidden = this.checked; $('v-pre').hidden = !this.checked; };
  window.addEventListener('hashchange', route); route();
})();
