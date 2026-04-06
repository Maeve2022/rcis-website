/* ============================================================
   RDCIS Admin Panel — admin.js
   ============================================================ */

var adminPassword = '';

// ════════════════════════════════════════════════════════
//  AUTH
// ════════════════════════════════════════════════════════

function doLogin() {
  var pass = document.getElementById('loginPass').value;
  fetch('/api/login', {
    method: 'POST',
    headers: { 'Content-Type': 'application/json' },
    body: JSON.stringify({ password: pass }),
  }).then(function(r) { return r.json(); }).then(function(data) {
    if (data.success) {
      adminPassword = pass;
      document.getElementById('loginScreen').style.display = 'none';
      document.getElementById('adminPanel').style.display  = 'flex';
      loadAll();
    } else {
      document.getElementById('loginError').style.display = 'block';
    }
  }).catch(function() {
    document.getElementById('loginError').style.display = 'block';
  });
}

function logout() {
  adminPassword = '';
  document.getElementById('loginScreen').style.display = 'flex';
  document.getElementById('adminPanel').style.display  = 'none';
  document.getElementById('loginPass').value = '';
}

// ════════════════════════════════════════════════════════
//  HELPERS
// ════════════════════════════════════════════════════════

function authHeaders() {
  return { 'Content-Type': 'application/json', 'x-admin-password': adminPassword };
}

async function api(method, endpoint, body) {
  var opts = { method: method, headers: authHeaders() };
  if (body) opts.body = JSON.stringify(body);
  var res = await fetch(endpoint, opts);
  return res.json();
}

function toast(msg, type) {
  var t = document.getElementById('toast');
  t.textContent = msg;
  t.className   = 'toast toast--' + (type || 'success');
  t.style.display = 'block';
  setTimeout(function() { t.style.display = 'none'; }, 3000);
}

// ════════════════════════════════════════════════════════
//  TABS
// ════════════════════════════════════════════════════════

function showTab(name) {
  document.querySelectorAll('.tab-content').forEach(function(t) { t.classList.remove('active'); });
  document.querySelectorAll('.sidebar-link').forEach(function(l) { l.classList.remove('active'); });
  document.getElementById('tab-' + name).classList.add('active');
  event.target.classList.add('active');
}

// ════════════════════════════════════════════════════════
//  LOAD ALL
// ════════════════════════════════════════════════════════

async function loadAll() {
  var db = await (await fetch('/api/all')).json();
  renderAnnouncementsAdmin(db.announcements);
  renderFacultyAdmin(db.faculty);
  renderOpcrfAdmin(db.opcrf);
  renderEnrollmentForm(db.enrollment);
  renderQuickLinksAdmin(db.quickLinks);
  renderSchoolInfoForm(db.schoolInfo);
}

// ════════════════════════════════════════════════════════
//  ANNOUNCEMENTS
// ════════════════════════════════════════════════════════

function renderAnnouncementsAdmin(list) {
  var el = document.getElementById('announcementsList');
  if (!list || !list.length) { el.innerHTML = '<p class="empty-msg">No announcements yet.</p>'; return; }
  el.innerHTML = list.map(function(a) {
    return '<div class="list-item">' +
      '<div class="list-item-icon">' + a.icon + '</div>' +
      '<div class="list-item-body"><strong>' + a.title + '</strong><p>' + a.date + ' · ' + a.category + (a.featured?' · ⭐ Featured':'') + '</p></div>' +
      '<div class="list-item-actions">' +
        '<button class="btn-admin-danger" onclick="deleteAnnouncement(' + a.id + ')">Delete</button>' +
      '</div></div>';
  }).join('');
}

async function deleteAnnouncement(id) {
  if (!confirm('Delete this announcement?')) return;
  await api('DELETE', '/api/announcements/' + id);
  toast('✅ Announcement deleted');
  var db = await (await fetch('/api/all')).json();
  renderAnnouncementsAdmin(db.announcements);
}

async function saveAnnouncement() {
  var data = {
    title:    document.getElementById('ann-title').value,
    excerpt:  document.getElementById('ann-excerpt').value,
    category: document.getElementById('ann-category').value,
    badge:    document.getElementById('ann-badge').value,
    icon:     document.getElementById('ann-icon').value || '📋',
    date:     document.getElementById('ann-date').value,
    featured: document.getElementById('ann-featured').checked,
  };
  if (!data.title) { toast('❌ Title is required', 'error'); return; }
  await api('POST', '/api/announcements', data);
  toast('✅ Announcement saved!');
  closeModal();
  var db = await (await fetch('/api/all')).json();
  renderAnnouncementsAdmin(db.announcements);
}

// ════════════════════════════════════════════════════════
//  FACULTY
// ════════════════════════════════════════════════════════

function renderFacultyAdmin(list) {
  var el = document.getElementById('facultyList');
  if (!list || !list.length) { el.innerHTML = '<p class="empty-msg">No faculty yet.</p>'; return; }
  el.innerHTML = list.map(function(f) {
    return '<div class="list-item">' +
      '<div class="list-item-avatar">' + f.initial + '</div>' +
      '<div class="list-item-body"><strong>' + f.name + '</strong><p>' + f.role + ' · ' + f.dept + '</p></div>' +
      '<div class="list-item-actions">' +
        '<button class="btn-admin-danger" onclick="deleteFaculty(' + f.id + ')">Delete</button>' +
      '</div></div>';
  }).join('');
}

async function deleteFaculty(id) {
  if (!confirm('Delete this faculty member?')) return;
  await api('DELETE', '/api/faculty/' + id);
  toast('✅ Faculty member removed');
  var db = await (await fetch('/api/all')).json();
  renderFacultyAdmin(db.faculty);
}

async function saveFaculty() {
  var data = {
    name:    document.getElementById('fac-name').value,
    role:    document.getElementById('fac-role').value,
    dept:    document.getElementById('fac-dept').value,
    initial: document.getElementById('fac-initial').value,
  };
  if (!data.name) { toast('❌ Name is required', 'error'); return; }
  await api('POST', '/api/faculty', data);
  toast('✅ Faculty member added!');
  closeModal();
  var db = await (await fetch('/api/all')).json();
  renderFacultyAdmin(db.faculty);
}

// ════════════════════════════════════════════════════════
//  OPCRF
// ════════════════════════════════════════════════════════

function renderOpcrfAdmin(list) {
  var el = document.getElementById('opcrfList');
  if (!list || !list.length) { el.innerHTML = '<p class="empty-msg">No OPCRF entries yet.</p>'; return; }
  el.innerHTML = list.map(function(o) {
    var sc = { 'On Track':'badge-green','In Progress':'badge-blue','Needs Attention':'badge-yellow','Not Started':'badge-gray' };
    return '<div class="list-item">' +
      '<div class="list-item-kra">KRA ' + o.kra + '</div>' +
      '<div class="list-item-body"><strong>' + o.indicator + '</strong><p>' + o.target + '</p></div>' +
      '<div class="list-item-actions">' +
        '<select class="select-sm" onchange="updateOpcrfStatus(' + o.id + ', this.value)">' +
          ['On Track','In Progress','Needs Attention','Not Started'].map(function(s) {
            return '<option value="' + s + '"' + (o.status===s?' selected':'') + '>' + s + '</option>';
          }).join('') +
        '</select>' +
        '<button class="btn-admin-danger" onclick="deleteOpcrf(' + o.id + ')">Delete</button>' +
      '</div></div>';
  }).join('');
}

async function updateOpcrfStatus(id, status) {
  await api('PUT', '/api/opcrf/' + id, { status: status });
  toast('✅ Status updated');
}

async function deleteOpcrf(id) {
  if (!confirm('Delete this OPCRF indicator?')) return;
  await api('DELETE', '/api/opcrf/' + id);
  toast('✅ Indicator deleted');
  var db = await (await fetch('/api/all')).json();
  renderOpcrfAdmin(db.opcrf);
}

async function saveOpcrf() {
  var data = {
    kra:       parseInt(document.getElementById('op-kra').value),
    kraTitle:  document.getElementById('op-kra-title').value,
    indicator: document.getElementById('op-indicator').value,
    target:    document.getElementById('op-target').value,
    mov:       document.getElementById('op-mov').value,
    weight:    document.getElementById('op-weight').value,
    status:    document.getElementById('op-status').value,
  };
  if (!data.indicator) { toast('❌ Indicator is required', 'error'); return; }
  await api('POST', '/api/opcrf', data);
  toast('✅ OPCRF entry saved!');
  closeModal();
  var db = await (await fetch('/api/all')).json();
  renderOpcrfAdmin(db.opcrf);
}

// ════════════════════════════════════════════════════════
//  ENROLLMENT
// ════════════════════════════════════════════════════════

function renderEnrollmentForm(e) {
  var fields = [
    ['kindergarten','Kindergarten'],
    ['grade1','Grade 1'],['grade2','Grade 2'],['grade3','Grade 3'],
    ['grade4','Grade 4'],['grade5','Grade 5'],['grade6','Grade 6'],
    ['grade7','Grade 7'],['grade8','Grade 8'],['grade9','Grade 9'],['grade10','Grade 10'],
    ['grade11','Grade 11 (SHS)'],['grade12','Grade 12 (SHS)'],
    ['stemCount','STEM Count'],['abmCount','ABM Count'],['humssCount','HUMSS Count'],['tvlCount','TVL Count'],
  ];
  var html = '<div class="form-grid">' + fields.map(function(f) {
    return '<div class="form-group"><label>' + f[1] + '</label>' +
      '<input type="number" id="enr-' + f[0] + '" value="' + (e[f[0]]||0) + '" min="0"/></div>';
  }).join('') + '</div>' +
  '<button class="btn-admin-primary" onclick="saveEnrollment()">💾 Save Enrollment Data</button>';
  document.getElementById('enrollmentForm').innerHTML = html;
}

async function saveEnrollment() {
  var fields = ['kindergarten','grade1','grade2','grade3','grade4','grade5','grade6',
                'grade7','grade8','grade9','grade10','grade11','grade12',
                'stemCount','abmCount','humssCount','tvlCount'];
  var data = {};
  fields.forEach(function(f) {
    var el = document.getElementById('enr-' + f);
    if (el) data[f] = parseInt(el.value) || 0;
  });
  await api('PUT', '/api/enrollment', data);
  toast('✅ Enrollment data saved!');
}

// ════════════════════════════════════════════════════════
//  QUICK LINKS
// ════════════════════════════════════════════════════════

var currentLinks = [];

function renderQuickLinksAdmin(list) {
  currentLinks = list || [];
  var el = document.getElementById('quickLinksList');
  if (!currentLinks.length) { el.innerHTML = '<p class="empty-msg">No links yet.</p>'; return; }
  el.innerHTML = currentLinks.map(function(lk, i) {
    return '<div class="list-item">' +
      '<div class="list-item-icon">' + lk.icon + '</div>' +
      '<div class="list-item-body"><strong>' + lk.label + '</strong><p>' + lk.url + '</p></div>' +
      '<div class="list-item-actions">' +
        '<button class="btn-admin-danger" onclick="deleteQuickLink(' + i + ')">Delete</button>' +
      '</div></div>';
  }).join('');
}

async function deleteQuickLink(index) {
  currentLinks.splice(index, 1);
  await api('PUT', '/api/quick-links', currentLinks);
  toast('✅ Link removed');
  renderQuickLinksAdmin(currentLinks);
}

async function saveQuickLink() {
  var newLink = {
    id:    Date.now(),
    icon:  document.getElementById('ql-icon').value  || '🔗',
    label: document.getElementById('ql-label').value,
    url:   document.getElementById('ql-url').value,
    sub:   document.getElementById('ql-sub').value,
  };
  if (!newLink.label || !newLink.url) { toast('❌ Label and URL required', 'error'); return; }
  currentLinks.push(newLink);
  await api('PUT', '/api/quick-links', currentLinks);
  toast('✅ Link added!');
  closeModal();
  renderQuickLinksAdmin(currentLinks);
}

// ════════════════════════════════════════════════════════
//  SCHOOL INFO
// ════════════════════════════════════════════════════════

function renderSchoolInfoForm(info) {
  var fields = [
    { key: 'name',      label: 'School Name',    type: 'text'     },
    { key: 'schoolId',  label: 'School ID',       type: 'text'     },
    { key: 'type',      label: 'School Type',     type: 'text'     },
    { key: 'class',     label: 'Classification',  type: 'text'     },
    { key: 'principal', label: 'Principal Name',  type: 'text'     },
    { key: 'address',   label: 'Address',         type: 'text'     },
    { key: 'phone',     label: 'Phone',           type: 'text'     },
    { key: 'email',     label: 'Email',           type: 'email'    },
    { key: 'vision',    label: 'Vision',          type: 'textarea' },
    { key: 'mission',   label: 'Mission',         type: 'textarea' },
  ];
  var html = '<div class="form-grid">' + fields.map(function(f) {
    var val = (info && info[f.key]) ? info[f.key] : '';
    if (f.type === 'textarea') {
      return '<div class="form-group form-group--full"><label>' + f.label + '</label>' +
        '<textarea id="si-' + f.key + '" rows="3">' + val + '</textarea></div>';
    }
    return '<div class="form-group"><label>' + f.label + '</label>' +
      '<input type="' + f.type + '" id="si-' + f.key + '" value="' + val + '"/></div>';
  }).join('') + '</div>' +
  '<button class="btn-admin-primary" onclick="saveSchoolInfo()">💾 Save School Info</button>';
  document.getElementById('schoolInfoForm').innerHTML = html;
}

async function saveSchoolInfo() {
  var keys = ['name','schoolId','type','class','principal','address','phone','email','vision','mission'];
  var data = {};
  keys.forEach(function(k) {
    var el = document.getElementById('si-' + k);
    if (el) data[k] = el.value;
  });
  await api('PUT', '/api/school-info', data);
  toast('✅ School info saved!');
}

// ════════════════════════════════════════════════════════
//  MODAL
// ════════════════════════════════════════════════════════

function openModal(type) {
  var overlay = document.getElementById('modalOverlay');
  var title   = document.getElementById('modalTitle');
  var body    = document.getElementById('modalBody');
  overlay.style.display = 'flex';

  var today = new Date().toISOString().slice(0,10);

  if (type === 'announcement') {
    title.textContent = '📢 New Announcement';
    body.innerHTML =
      field('ann-title',    'Title',    'text',  '', true) +
      field('ann-excerpt',  'Excerpt',  'textarea') +
      field('ann-date',     'Date',     'date',  today) +
      field('ann-icon',     'Icon (emoji)', 'text', '📋') +
      '<div class="form-row">' +
      select('ann-category','Category', ['Announcement','Event','Memo','Recognition','Upcoming','Info']) +
      select('ann-badge',   'Badge Color', ['green','blue','yellow','gray']) +
      '</div>' +
      '<div class="form-group"><label><input type="checkbox" id="ann-featured"/> Mark as Featured</label></div>' +
      '<button class="btn-admin-primary" onclick="saveAnnouncement()">💾 Save</button>';

  } else if (type === 'faculty') {
    title.textContent = '👩‍🏫 Add Faculty / Staff';
    body.innerHTML =
      field('fac-name',    'Full Name',   'text', '', true) +
      field('fac-role',    'Position',    'text') +
      field('fac-initial', 'Initial (1 letter)', 'text') +
      select('fac-dept',   'Department',  ['admin','elementary','jhs','shs','support']) +
      '<button class="btn-admin-primary" onclick="saveFaculty()">💾 Save</button>';

  } else if (type === 'opcrf') {
    title.textContent = '📊 Add OPCRF Indicator';
    body.innerHTML =
      select('op-kra',      'KRA Number',  ['1','2','3']) +
      field('op-kra-title', 'KRA Title',   'text') +
      field('op-indicator', 'Performance Indicator', 'text', '', true) +
      field('op-target',    'Target',      'text') +
      field('op-mov',       'Means of Verification', 'text') +
      field('op-weight',    'Weight (%)',  'text', '5%') +
      select('op-status',   'Status', ['On Track','In Progress','Needs Attention','Not Started']) +
      '<button class="btn-admin-primary" onclick="saveOpcrf()">💾 Save</button>';

  } else if (type === 'quicklink') {
    title.textContent = '🔗 Add Quick Link';
    body.innerHTML =
      field('ql-label', 'Link Label',    'text', '', true) +
      field('ql-url',   'URL',           'text', 'https://') +
      field('ql-sub',   'Subtitle',      'text') +
      field('ql-icon',  'Icon (emoji)',  'text', '🔗') +
      '<button class="btn-admin-primary" onclick="saveQuickLink()">💾 Save</button>';
  }
}

function field(id, label, type, val, required) {
  var v = val || '';
  if (type === 'textarea') {
    return '<div class="form-group"><label>' + label + (required?' *':'') + '</label>' +
      '<textarea id="' + id + '" rows="3">' + v + '</textarea></div>';
  }
  return '<div class="form-group"><label>' + label + (required?' *':'') + '</label>' +
    '<input type="' + type + '" id="' + id + '" value="' + v + '"/></div>';
}

function select(id, label, options) {
  return '<div class="form-group"><label>' + label + '</label>' +
    '<select id="' + id + '">' +
    options.map(function(o) { return '<option value="' + o + '">' + o + '</option>'; }).join('') +
    '</select></div>';
}

function closeModal() {
  document.getElementById('modalOverlay').style.display = 'none';
}
