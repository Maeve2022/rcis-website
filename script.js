/* ============================================================
   Rufo dela Cruz Integrated School — Frontend Script
   Fetches all data from the Node.js REST API
   ============================================================ */

const API = '';   // same origin — empty string means relative URLs

// ════════════════════════════════════════════════════════
//  UTILITIES
// ════════════════════════════════════════════════════════

async function apiFetch(endpoint) {
  try {
    const res = await fetch(API + endpoint);
    if (!res.ok) throw new Error('HTTP ' + res.status);
    return await res.json();
  } catch (err) {
    console.error('API error:', endpoint, err);
    return null;
  }
}

function fmt(num) {
  return Number(num).toLocaleString();
}

function badgeClass(status) {
  const map = {
    'On Track':       'badge-green',
    'In Progress':    'badge-blue',
    'Needs Attention':'badge-yellow',
    'Not Started':    'badge-gray',
  };
  return map[status] || 'badge-gray';
}

function deptColor(dept) {
  const map = {
    admin:      '',
    elementary: 'faculty-avatar--green',
    jhs:        'faculty-avatar--blue',
    shs:        'faculty-avatar--orange',
    support:    'faculty-avatar--gray',
  };
  return map[dept] || '';
}

// ════════════════════════════════════════════════════════
//  LOADING OVERLAY
// ════════════════════════════════════════════════════════

function showLoading()  { document.getElementById('loadingOverlay').style.display = 'flex'; }
function hideLoading()  { document.getElementById('loadingOverlay').style.display = 'none'; }

// ════════════════════════════════════════════════════════
//  NAVIGATION
// ════════════════════════════════════════════════════════

function showSection(id) {
  document.querySelectorAll('section').forEach(function(s) {
    s.classList.remove('active');
  });
  var target = document.getElementById(id);
  if (target) target.classList.add('active');
  window.scrollTo({ top: 0, behavior: 'smooth' });
  var navLinks = document.getElementById('navLinks');
  if (navLinks) navLinks.classList.remove('open');
  triggerReveal();
}

function toggleNav() {
  var navLinks = document.getElementById('navLinks');
  if (navLinks) navLinks.classList.toggle('open');
}

// ════════════════════════════════════════════════════════
//  SCROLL REVEAL
// ════════════════════════════════════════════════════════

function triggerReveal() {
  setTimeout(function() {
    document.querySelectorAll('.reveal').forEach(function(el) {
      el.classList.add('visible');
    });
  }, 80);
}

window.addEventListener('scroll', function() {
  document.querySelectorAll('.reveal:not(.visible)').forEach(function(el) {
    if (el.getBoundingClientRect().top < window.innerHeight - 60) {
      el.classList.add('visible');
    }
  });
});

// ════════════════════════════════════════════════════════
//  RENDER FOOTER
// ════════════════════════════════════════════════════════

function renderFooters(info) {
  var tmpl = document.getElementById('footerTemplate');
  var ids  = ['footerHome','footerAbout','footerFaculty','footerOpcrf','footerData','footerNews'];
  ids.forEach(function(id) {
    var el = document.getElementById(id);
    if (!el || !tmpl) return;
    var clone = tmpl.content.cloneNode(true);
    el.innerHTML = '';
    el.appendChild(clone);
    el.className = 'site-footer';
  });
  if (info) {
    document.querySelectorAll('#ftSchoolName').forEach(function(el) { el.textContent = info.name; });
    document.querySelectorAll('#ftAddress').forEach(function(el)    { el.innerHTML = '<a href="javascript:void(0)">📍 ' + (info.address||'School Address') + '</a>'; });
    document.querySelectorAll('#ftPhone').forEach(function(el)      { el.innerHTML = '<a href="tel:' + info.phone + '">📞 ' + (info.phone||'(xxx) xxx-xxxx') + '</a>'; });
    document.querySelectorAll('#ftEmail').forEach(function(el)      { el.innerHTML = '<a href="mailto:' + info.email + '">✉️ ' + (info.email||'school@deped.gov.ph') + '</a>'; });
  }
}

// ════════════════════════════════════════════════════════
//  RENDER: SCHOOL INFO
// ════════════════════════════════════════════════════════

function renderSchoolInfo(info) {
  if (!info) return;

  // Nav name
  var navName = document.getElementById('navSchoolName');
  if (navName) navName.textContent = info.name;

  // About page
  var vision  = document.getElementById('schoolVision');
  var mission = document.getElementById('schoolMission');
  if (vision)  vision.textContent  = info.vision  || '';
  if (mission) mission.textContent = info.mission || '';

  var grid = document.getElementById('schoolInfoGrid');
  if (grid) {
    grid.innerHTML = [
      ['School Name',   info.name],
      ['School ID',     info.schoolId],
      ['School Type',   info.type],
      ['Classification',info.class],
      ['Principal',     info.principal],
      ['Curriculum',    info.curriculum],
    ].map(function(row) {
      return '<div class="data-row"><span class="data-row-label">' + row[0] + '</span><span class="data-row-val">' + row[1] + '</span></div>';
    }).join('');
  }
}

// ════════════════════════════════════════════════════════
//  RENDER: ENROLLMENT / KPIs
// ════════════════════════════════════════════════════════

function renderEnrollment(e) {
  if (!e) return;

  var elemTotal = (e.kindergarten||0)+(e.grade1||0)+(e.grade2||0)+(e.grade3||0)+(e.grade4||0)+(e.grade5||0)+(e.grade6||0);
  var jhsTotal  = (e.grade7||0)+(e.grade8||0)+(e.grade9||0)+(e.grade10||0);
  var shsTotal  = (e.grade11||0)+(e.grade12||0);
  var grandTotal = elemTotal + jhsTotal + shsTotal;

  // Hero stats
  var st = document.getElementById('statTotal');
  if (st) st.textContent = fmt(grandTotal) + '+';

  // About stats
  var at = document.getElementById('aboutStatTotal');
  if (at) at.textContent = fmt(grandTotal) + '+';

  // KPI row
  var kpi = document.getElementById('kpiRow');
  if (kpi) {
    kpi.innerHTML = [
      { cls: 'gold', num: fmt(grandTotal), label: 'Total Enrollment SY 2025–26' },
      { cls: '',     num: fmt(elemTotal),  label: 'Elementary Learners' },
      { cls: '',     num: fmt(jhsTotal),   label: 'Junior High School' },
      { cls: 'navy', num: fmt(shsTotal),   label: 'Senior High School' },
      { cls: '',     num: '98.2%',         label: 'Completion Rate (Elem)' },
      { cls: '',     num: '95.5%',         label: 'Completion Rate (JHS)' },
    ].map(function(k) {
      return '<div class="kpi-card ' + k.cls + '"><div class="kpi-num">' + k.num + '</div><div class="kpi-label">' + k.label + '</div></div>';
    }).join('');
  }

  // Data grid
  var dg = document.getElementById('dataGrid');
  if (dg) {
    dg.innerHTML =
      // Enrollment by level
      '<div class="data-card"><h3>📊 Enrollment by Grade Level</h3>' +
      [['Kindergarten',e.kindergarten],['Grade 1',e.grade1],['Grade 2',e.grade2],
       ['Grade 3',e.grade3],['Grade 4',e.grade4],['Grade 5',e.grade5],['Grade 6',e.grade6]].map(function(r){
        return '<div class="data-row"><span class="data-row-label">'+r[0]+'</span><span class="data-row-val">'+fmt(r[1]||0)+'</span></div>';
      }).join('') +
      '<div class="data-row data-row--highlight"><span class="data-row-label">Elementary Total</span><span class="data-row-val data-row-val--gold">'+fmt(elemTotal)+'</span></div>' +
      '</div>' +

      // JHS / SHS
      '<div class="data-card"><h3>📊 JHS &amp; SHS Enrollment</h3>' +
      [['Grade 7',e.grade7],['Grade 8',e.grade8],['Grade 9',e.grade9],['Grade 10',e.grade10]].map(function(r){
        return '<div class="data-row"><span class="data-row-label">'+r[0]+'</span><span class="data-row-val">'+fmt(r[1]||0)+'</span></div>';
      }).join('') +
      '<div class="data-row data-row--highlight-blue"><span class="data-row-label">JHS Total</span><span class="data-row-val">'+fmt(jhsTotal)+'</span></div>' +
      '<div class="data-row"><span class="data-row-label">Grade 11 (SHS)</span><span class="data-row-val">'+fmt(e.grade11||0)+'</span></div>' +
      '<div class="data-row"><span class="data-row-label">Grade 12 (SHS)</span><span class="data-row-val">'+fmt(e.grade12||0)+'</span></div>' +
      '<div class="data-row data-row--highlight-navy"><span class="data-row-label">SHS Total</span><span class="data-row-val">'+fmt(shsTotal)+'</span></div>' +
      '</div>' +

      // SHS strands
      '<div class="data-card"><h3>🎓 SHS Strands</h3>' +
      [['STEM',e.stemCount],['ABM',e.abmCount],['HUMSS',e.humssCount],['TVL',e.tvlCount]].map(function(r){
        return '<div class="data-row"><span class="data-row-label">'+r[0]+'</span><span class="data-row-val">'+fmt(r[1]||0)+'</span></div>';
      }).join('') + '</div>' +

      // Facilities (static)
      '<div class="data-card"><h3>🏫 School Facilities</h3>' +
      [['Classrooms (Elem)',18],['Classrooms (JHS/SHS)',14],['Science Labs',2],
       ['Computer Labs',2],['Library',1],['Gymnasium',1],['Canteen',1],['Clinic',1]].map(function(r){
        return '<div class="data-row"><span class="data-row-label">'+r[0]+'</span><span class="data-row-val">'+r[1]+'</span></div>';
      }).join('') + '</div>' +

      // Academic performance (static)
      '<div class="data-card"><h3>📈 Academic Performance</h3>' +
      [['Promotion Rate (Elem)','98.5%','green'],['Promotion Rate (JHS)','96.2%','green'],
       ['Dropout Rate (Elem)','0.45%','blue'],['Dropout Rate (JHS)','1.20%','blue'],
       ['Repetition Rate','0.80%',''],['Cohort Survival Rate','92.3%','green']].map(function(r){
        return '<div class="data-row"><span class="data-row-label">'+r[0]+'</span><span class="data-row-val'+(r[2]?' data-row-val--'+r[2]:'')+'">'+ r[1] +'</span></div>';
      }).join('') + '</div>';
  }
}

// ════════════════════════════════════════════════════════
//  RENDER: QUICK ACCESS LINKS
// ════════════════════════════════════════════════════════

function renderQuickLinks(links) {
  var grid = document.getElementById('accessLinksGrid');
  if (!grid || !links) return;
  grid.innerHTML = links.map(function(lk) {
    return '<a href="' + lk.url + '" target="_blank" class="access-link-btn">' +
      '<div class="access-link-icon">' + lk.icon + '</div>' +
      '<div class="access-link-body">' +
        '<div class="access-link-title">' + lk.label + '</div>' +
        '<div class="access-link-sub">' + lk.sub + '</div>' +
      '</div>' +
      '<div class="access-link-arrow">→</div>' +
    '</a>';
  }).join('');
}

// ════════════════════════════════════════════════════════
//  RENDER: FACULTY
// ════════════════════════════════════════════════════════

var allFaculty = [];

function renderFaculty(faculty) {
  allFaculty = faculty || [];
  var sf = document.getElementById('statFaculty');
  if (sf) sf.textContent = allFaculty.length + '+';
  var af = document.getElementById('aboutStatFaculty');
  if (af) af.textContent = allFaculty.length + '+';
  filterFaculty('all', document.querySelector('.filter-btn.active'));
}

function filterFaculty(dept, btn) {
  if (btn) {
    document.querySelectorAll('.filter-btn').forEach(function(b) { b.classList.remove('active'); });
    btn.classList.add('active');
  }
  var grid = document.getElementById('facultyGrid');
  if (!grid) return;
  var filtered = dept === 'all' ? allFaculty : allFaculty.filter(function(f) { return f.dept === dept; });
  if (!filtered.length) {
    grid.innerHTML = '<p class="note-italic">No faculty found in this category.</p>';
    return;
  }
  grid.innerHTML = filtered.map(function(f) {
    return '<div class="faculty-card" data-dept="' + f.dept + '">' +
      '<div class="faculty-avatar ' + deptColor(f.dept) + '">' + f.initial + '</div>' +
      '<div class="faculty-name">' + f.name + '</div>' +
      '<div class="faculty-role">' + f.role + '</div>' +
      '<div class="faculty-dept">' + deptLabel(f.dept) + '</div>' +
    '</div>';
  }).join('');
}

function deptLabel(dept) {
  var map = { admin:'Administration', elementary:'Elementary', jhs:'Junior High School', shs:'Senior High School', support:'Support Staff' };
  return map[dept] || dept;
}

// ════════════════════════════════════════════════════════
//  RENDER: OPCRF
// ════════════════════════════════════════════════════════

function renderOPCRF(data) {
  var container = document.getElementById('opcrfContent');
  if (!container || !data) return;

  // Group by KRA
  var kras = {};
  data.forEach(function(item) {
    if (!kras[item.kra]) kras[item.kra] = { title: item.kraTitle, items: [] };
    kras[item.kra].items.push(item);
  });

  var badgeColors = { 1:'kra-badge-gold', 2:'kra-badge-blue', 3:'kra-badge-navy' };

  container.innerHTML = Object.keys(kras).map(function(kra) {
    var group = kras[kra];
    return '<div>' +
      '<h3 class="opcrf-kra-title"><span class="kra-badge ' + (badgeColors[kra]||'kra-badge-navy') + '">KRA ' + kra + '</span> ' + group.title + '</h3>' +
      '<div class="opcrf-table-wrap"><table>' +
      '<thead><tr><th>Performance Indicator</th><th>Target</th><th>Means of Verification</th><th>Weight</th><th>Status</th></tr></thead>' +
      '<tbody>' +
      group.items.map(function(item) {
        return '<tr><td>' + item.indicator + '</td><td>' + item.target + '</td><td>' + item.mov + '</td><td>' + item.weight + '</td>' +
          '<td><span class="badge ' + badgeClass(item.status) + '">' + item.status + '</span></td></tr>';
      }).join('') +
      '</tbody></table></div></div>';
  }).join('');
}

// ════════════════════════════════════════════════════════
//  RENDER: ANNOUNCEMENTS / NEWS
// ════════════════════════════════════════════════════════

function renderAnnouncements(announcements) {
  if (!announcements) return;

  // Ticker
  var ticker = document.getElementById('tickerBar');
  var first  = announcements.find(function(a) { return a.featured; }) || announcements[0];
  if (ticker && first) {
    ticker.innerHTML = '📢 &nbsp;<strong>' + first.title + '</strong> &nbsp;|&nbsp; 🗓 &nbsp;School Year 2025–2026 is now underway.';
  }

  // Urgent strip
  var strip    = document.getElementById('urgentStrip');
  var urgentTx = document.getElementById('urgentText');
  var urgent   = announcements.find(function(a) { return a.featured; });
  if (strip && urgentTx && urgent) {
    strip.style.display = 'flex';
    urgentTx.innerHTML  = '<strong>ANNOUNCEMENT:</strong> ' + urgent.title;
  }

  // News section
  var featured = announcements.find(function(a) { return a.featured; });
  var rest     = announcements.filter(function(a) { return !a.featured; });

  var newsContent = document.getElementById('newsContent');
  if (!newsContent) return;

  var featuredHTML = featured ? (
    '<div class="news-featured">' +
    '<div class="news-card">' +
      '<div class="news-card-img news-card-img--tall">' + featured.icon + '</div>' +
      '<div class="news-card-body">' +
        '<div class="news-cat">📌 ' + featured.category + '</div>' +
        '<div class="news-card-title">' + featured.title + '</div>' +
        '<div class="news-card-excerpt">' + featured.excerpt + '</div>' +
        '<div class="news-card-meta">📅 ' + featured.date + '</div>' +
      '</div>' +
    '</div>' +
    '<div class="news-list">' +
    rest.slice(0, 4).map(function(a) {
      return '<div class="news-list-item">' +
        '<div class="news-list-icon">' + a.icon + '</div>' +
        '<div class="news-list-body"><h4>' + a.title + '</h4><p>' + a.excerpt.substring(0,80) + '...</p>' +
        '<div class="news-list-date">' + a.date + '</div></div></div>';
    }).join('') +
    '</div></div>'
  ) : '';

  var allHTML = '<h2 class="announcements-heading">All Announcements &amp; Memos</h2><div class="news-list">' +
    announcements.map(function(a) {
      return '<div class="news-list-item">' +
        '<div class="news-list-icon">' + a.icon + '</div>' +
        '<div class="news-list-body"><h4>' + a.title + '</h4><p>' + a.excerpt + '</p>' +
        '<div class="news-list-date">' + a.date + ' &nbsp;·&nbsp; <span class="badge badge-' + a.badge + '">' + a.category + '</span></div>' +
        '</div></div>';
    }).join('') +
  '</div>';

  newsContent.innerHTML = featuredHTML + allHTML;
}

// ════════════════════════════════════════════════════════
//  BOOT — load everything from the API
// ════════════════════════════════════════════════════════

async function boot() {
  showLoading();
  try {
    var db = await apiFetch('/api/all');
    if (!db) throw new Error('Could not load data from server');

    renderFooters(db.schoolInfo);
    renderSchoolInfo(db.schoolInfo);
    renderEnrollment(db.enrollment);
    renderQuickLinks(db.quickLinks);
    renderFaculty(db.faculty);
    renderOPCRF(db.opcrf);
    renderAnnouncements(db.announcements);

    triggerReveal();
  } catch (err) {
    console.error('Boot error:', err);
    document.body.insertAdjacentHTML('afterbegin',
      '<div style="background:#c0392b;color:#fff;padding:1rem 2rem;text-align:center;font-weight:700;">' +
      '⚠️ Cannot connect to server. Make sure server.js is running: <code>node server.js</code></div>'
    );
  } finally {
    hideLoading();
  }
}

boot();
