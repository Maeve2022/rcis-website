/**
 * Rufo dela Cruz Integrated School — Backend Server
 * ====================================================
 * Pure Node.js, zero dependencies.
 * Run: node server.js
 * Open: http://localhost:3000
 * Admin: http://localhost:3000/admin.html
 */

const http  = require('http');
const fs    = require('fs');
const path  = require('path');
const url   = require('url');

const PORT    = process.env.PORT || 3000;
const DB_FILE = path.join(__dirname, 'db.json');
const PUBLIC  = path.join(__dirname, 'public');

// ── Admin password (change this!) ──────────────────────────
const ADMIN_PASSWORD = 'rdcis2025';

// ── MIME types ──────────────────────────────────────────────
const MIME = {
  '.html': 'text/html',
  '.css':  'text/css',
  '.js':   'application/javascript',
  '.json': 'application/json',
  '.png':  'image/png',
  '.jpg':  'image/jpeg',
  '.jpeg': 'image/jpeg',
  '.gif':  'image/gif',
  '.svg':  'image/svg+xml',
  '.ico':  'image/x-icon',
};

// ══════════════════════════════════════════════════════════
//  DATABASE HELPERS
// ══════════════════════════════════════════════════════════

function readDB() {
  try {
    return JSON.parse(fs.readFileSync(DB_FILE, 'utf8'));
  } catch {
    return getDefaultDB();
  }
}

function writeDB(data) {
  fs.writeFileSync(DB_FILE, JSON.stringify(data, null, 2), 'utf8');
}

function getDefaultDB() {
  return {
    schoolInfo: {
      name:       'Rufo dela Cruz Integrated School',
      schoolId:   'RDCIS-2025',
      type:       'Integrated (Elem + SHS)',
      class:      'Public — DepEd',
      principal:  'Dr. [Principal Name]',
      curriculum: 'K to 12 Basic Education',
      address:    '[School Address]',
      phone:      '(xxx) xxx-xxxx',
      email:      'school@deped.gov.ph',
      vision:     'We dream of Filipinos who passionately love their country and whose values and competencies enable them to realize their full potential and contribute meaningfully to building the nation.',
      mission:    'To protect and promote the right of every Filipino to quality, equitable, culture-based, and complete basic education where students learn in a child-friendly, gender-sensitive, safe, and motivating environment.',
    },
    enrollment: {
      kindergarten: 95,
      grade1: 112, grade2: 108, grade3: 105,
      grade4: 95,  grade5: 89,  grade6: 83,
      grade7: 115, grade8: 112, grade9: 102, grade10: 91,
      grade11: 78, grade12: 62,
      stemCount: 48, abmCount: 35, humssCount: 37, tvlCount: 20,
    },
    quickLinks: [
      { id: 1, label: 'CMSS Portal',             icon: '🖥️', url: 'https://cmss.deped.gov.ph',        sub: 'Computerized Master List System' },
      { id: 2, label: 'Examination Portal',       icon: '📝', url: 'https://your-exam-link.com',        sub: 'Exam schedules & results' },
      { id: 3, label: 'MPS Results',              icon: '📊', url: 'https://your-mps-link.com',         sub: 'Mean Percentage Score data' },
      { id: 4, label: 'SF10 — Permanent Record',  icon: '📄', url: 'https://your-sf10-link.com',        sub: 'School Form 10 records' },
    ],
    faculty: [
      { id: 1,  name: 'Dr. [Principal Name]',   role: 'School Principal',    dept: 'admin',      initial: 'P' },
      { id: 2,  name: '[Assistant Principal]',   role: 'Assistant Principal', dept: 'admin',      initial: 'A' },
      { id: 3,  name: '[Guidance Counselor]',    role: 'Guidance Counselor',  dept: 'admin',      initial: 'G' },
      { id: 4,  name: '[Teacher Name]',          role: 'Master Teacher I',    dept: 'elementary', initial: 'M' },
      { id: 5,  name: '[Teacher Name]',          role: 'Teacher III',         dept: 'elementary', initial: 'T' },
      { id: 6,  name: '[Teacher Name]',          role: 'Teacher II',          dept: 'elementary', initial: 'T' },
      { id: 7,  name: '[Teacher Name]',          role: 'Master Teacher II',   dept: 'jhs',        initial: 'M' },
      { id: 8,  name: '[Teacher Name]',          role: 'Teacher III',         dept: 'jhs',        initial: 'T' },
      { id: 9,  name: '[Teacher Name]',          role: 'Teacher III',         dept: 'shs',        initial: 'T' },
      { id: 10, name: '[Teacher Name]',          role: 'Teacher II',          dept: 'shs',        initial: 'T' },
      { id: 11, name: '[Staff Name]',            role: 'School Registrar',    dept: 'support',    initial: 'R' },
      { id: 12, name: '[Staff Name]',            role: 'Librarian',           dept: 'support',    initial: 'L' },
    ],
    announcements: [
      {
        id: 1,
        title:    'Enrollment for SY 2025–2026 is Now Open!',
        excerpt:  'All returning and new learners from Kindergarten to Grade 12 are welcome. Requirements: PSA Birth Certificate, Form 138, and Good Moral Certificate for transferees.',
        category: 'Announcement',
        badge:    'green',
        icon:     '📌',
        date:     '2025-04-01',
        featured: true,
      },
      {
        id: 2,
        title:   'Graduation Ceremony SY 2024–2025',
        excerpt: 'Congratulations to all graduates! Ceremony is scheduled for March 28, 2025.',
        category: 'Event',
        badge:   'blue',
        icon:    '🎓',
        date:    '2025-03-20',
        featured: false,
      },
      {
        id: 3,
        title:   '4th Quarter Exams Schedule Released',
        excerpt: 'The 4th Quarter examinations will be held on March 10–14, 2025.',
        category: 'Memo',
        badge:   'yellow',
        icon:    '📝',
        date:    '2025-03-05',
        featured: false,
      },
      {
        id: 4,
        title:   'Brigada Eskwela 2025 – Save the Date',
        excerpt: 'Brigada Eskwela 2025 is scheduled for May 19–23, 2025. All parents, alumni, and community volunteers are encouraged to participate.',
        category: 'Upcoming',
        badge:   'yellow',
        icon:    '🌳',
        date:    '2025-03-01',
        featured: false,
      },
    ],
    opcrf: [
      {
        id: 1, kra: 1, kraTitle: 'Instructional Leadership',
        indicator: 'Percentage of teachers observed and given feedback',
        target: '100% observed at least twice per quarter',
        mov: 'COT Records',
        weight: '15%', status: 'On Track',
      },
      {
        id: 2, kra: 1, kraTitle: 'Instructional Leadership',
        indicator: 'LAC Sessions conducted per month',
        target: 'At least 1 per month (minimum 10/year)',
        mov: 'LAC Documentation',
        weight: '10%', status: 'On Track',
      },
      {
        id: 3, kra: 1, kraTitle: 'Instructional Leadership',
        indicator: 'SLAC participation rate',
        target: '95% of teaching staff',
        mov: 'Attendance Sheets',
        weight: '10%', status: 'In Progress',
      },
      {
        id: 4, kra: 2, kraTitle: 'Learning Outcomes',
        indicator: 'Dropout Rate (Elementary)',
        target: 'Reduce to ≤ 0.50%',
        mov: 'BEIS Data',
        weight: '10%', status: 'On Track',
      },
      {
        id: 5, kra: 2, kraTitle: 'Learning Outcomes',
        indicator: 'Dropout Rate (JHS)',
        target: 'Reduce to ≤ 1.00%',
        mov: 'BEIS Data',
        weight: '10%', status: 'Needs Attention',
      },
      {
        id: 6, kra: 2, kraTitle: 'Learning Outcomes',
        indicator: 'Completion Rate (Grade 6)',
        target: 'Achieve ≥ 98%',
        mov: 'Form 137, Graduation Records',
        weight: '10%', status: 'On Track',
      },
      {
        id: 7, kra: 2, kraTitle: 'Learning Outcomes',
        indicator: 'Completion Rate (Grade 10)',
        target: 'Achieve ≥ 95%',
        mov: 'Form 137, Graduation Records',
        weight: '10%', status: 'In Progress',
      },
      {
        id: 8, kra: 2, kraTitle: 'Learning Outcomes',
        indicator: 'Mean Percentage Score (MPS)',
        target: 'Increase by at least 5 points from baseline',
        mov: 'PHIL-IRI, NAT Results',
        weight: '15%', status: 'In Progress',
      },
      {
        id: 9, kra: 3, kraTitle: 'School Management & Governance',
        indicator: 'SIP implementation rate',
        target: '100% of SIP activities on schedule',
        mov: 'SIP Monitoring Form, AIP',
        weight: '5%', status: 'On Track',
      },
      {
        id: 10, kra: 3, kraTitle: 'School Management & Governance',
        indicator: 'MOOE utilization rate',
        target: '100% utilization with proper liquidation',
        mov: 'Financial Reports',
        weight: '5%', status: 'In Progress',
      },
      {
        id: 11, kra: 3, kraTitle: 'School Management & Governance',
        indicator: 'HPTA/SGC meetings conducted',
        target: 'At least 4 general assembly meetings per year',
        mov: 'Minutes of Meeting, Attendance',
        weight: '5%', status: 'On Track',
      },
    ],
  };
}

// Initialise db.json if it doesn't exist
if (!fs.existsSync(DB_FILE)) {
  writeDB(getDefaultDB());
  console.log('✅ db.json created with default data.');
}

// ══════════════════════════════════════════════════════════
//  REQUEST BODY PARSER
// ══════════════════════════════════════════════════════════

function parseBody(req) {
  return new Promise((resolve, reject) => {
    let body = '';
    req.on('data', chunk => { body += chunk.toString(); });
    req.on('end', () => {
      try { resolve(body ? JSON.parse(body) : {}); }
      catch { reject(new Error('Invalid JSON')); }
    });
    req.on('error', reject);
  });
}

// ══════════════════════════════════════════════════════════
//  RESPONSE HELPERS
// ══════════════════════════════════════════════════════════

function sendJSON(res, statusCode, data) {
  const body = JSON.stringify(data);
  res.writeHead(statusCode, {
    'Content-Type': 'application/json',
    'Access-Control-Allow-Origin': '*',
    'Content-Length': Buffer.byteLength(body),
  });
  res.end(body);
}

function send404(res) {
  sendJSON(res, 404, { error: 'Not found' });
}

function send400(res, msg) {
  sendJSON(res, 400, { error: msg || 'Bad request' });
}

function send401(res) {
  sendJSON(res, 401, { error: 'Unauthorised' });
}

// ══════════════════════════════════════════════════════════
//  AUTH MIDDLEWARE (simple password check)
// ══════════════════════════════════════════════════════════

function requireAuth(req) {
  const auth = req.headers['x-admin-password'];
  return auth === ADMIN_PASSWORD;
}

// ══════════════════════════════════════════════════════════
//  STATIC FILE SERVER
// ══════════════════════════════════════════════════════════

function serveStatic(res, filePath) {
  fs.readFile(filePath, (err, data) => {
    if (err) {
      res.writeHead(404);
      res.end('Not found');
      return;
    }
    const ext  = path.extname(filePath).toLowerCase();
    const mime = MIME[ext] || 'application/octet-stream';
    res.writeHead(200, { 'Content-Type': mime });
    res.end(data);
  });
}

// ══════════════════════════════════════════════════════════
//  ROUTER
// ══════════════════════════════════════════════════════════

const server = http.createServer(async (req, res) => {
  const parsed   = url.parse(req.url, true);
  const pathname = parsed.pathname;
  const method   = req.method.toUpperCase();

  // ── CORS preflight
  if (method === 'OPTIONS') {
    res.writeHead(204, {
      'Access-Control-Allow-Origin':  '*',
      'Access-Control-Allow-Methods': 'GET,POST,PUT,DELETE,OPTIONS',
      'Access-Control-Allow-Headers': 'Content-Type,x-admin-password',
    });
    res.end();
    return;
  }

  // ════════════════════════════════════════════════════
  //  API ROUTES
  // ════════════════════════════════════════════════════

  // ── GET /api/all — full database snapshot
  if (pathname === '/api/all' && method === 'GET') {
    return sendJSON(res, 200, readDB());
  }

  // ── GET/PUT /api/school-info
  if (pathname === '/api/school-info') {
    const db = readDB();
    if (method === 'GET') return sendJSON(res, 200, db.schoolInfo);
    if (method === 'PUT') {
      if (!requireAuth(req)) return send401(res);
      const body = await parseBody(req);
      db.schoolInfo = { ...db.schoolInfo, ...body };
      writeDB(db);
      return sendJSON(res, 200, db.schoolInfo);
    }
  }

  // ── GET/PUT /api/enrollment
  if (pathname === '/api/enrollment') {
    const db = readDB();
    if (method === 'GET') return sendJSON(res, 200, db.enrollment);
    if (method === 'PUT') {
      if (!requireAuth(req)) return send401(res);
      const body = await parseBody(req);
      db.enrollment = { ...db.enrollment, ...body };
      writeDB(db);
      return sendJSON(res, 200, db.enrollment);
    }
  }

  // ── GET/PUT /api/quick-links
  if (pathname === '/api/quick-links') {
    const db = readDB();
    if (method === 'GET') return sendJSON(res, 200, db.quickLinks);
    if (method === 'PUT') {
      if (!requireAuth(req)) return send401(res);
      const body = await parseBody(req);
      db.quickLinks = body;
      writeDB(db);
      return sendJSON(res, 200, db.quickLinks);
    }
  }

  // ── GET /api/announcements
  if (pathname === '/api/announcements' && method === 'GET') {
    return sendJSON(res, 200, readDB().announcements);
  }

  // ── POST /api/announcements
  if (pathname === '/api/announcements' && method === 'POST') {
    if (!requireAuth(req)) return send401(res);
    const body = await parseBody(req);
    if (!body.title) return send400(res, 'title is required');
    const db = readDB();
    const newItem = {
      id:       Date.now(),
      title:    body.title,
      excerpt:  body.excerpt  || '',
      category: body.category || 'Announcement',
      badge:    body.badge    || 'gray',
      icon:     body.icon     || '📋',
      date:     body.date     || new Date().toISOString().slice(0, 10),
      featured: body.featured || false,
    };
    db.announcements.unshift(newItem);
    writeDB(db);
    return sendJSON(res, 201, newItem);
  }

  // ── PUT /api/announcements/:id
  const announcePutMatch = pathname.match(/^\/api\/announcements\/(\d+)$/);
  if (announcePutMatch && method === 'PUT') {
    if (!requireAuth(req)) return send401(res);
    const id   = parseInt(announcePutMatch[1]);
    const body = await parseBody(req);
    const db   = readDB();
    const idx  = db.announcements.findIndex(a => a.id === id);
    if (idx === -1) return send404(res);
    db.announcements[idx] = { ...db.announcements[idx], ...body };
    writeDB(db);
    return sendJSON(res, 200, db.announcements[idx]);
  }

  // ── DELETE /api/announcements/:id
  const announceDeleteMatch = pathname.match(/^\/api\/announcements\/(\d+)$/);
  if (announceDeleteMatch && method === 'DELETE') {
    if (!requireAuth(req)) return send401(res);
    const id = parseInt(announceDeleteMatch[1]);
    const db = readDB();
    db.announcements = db.announcements.filter(a => a.id !== id);
    writeDB(db);
    return sendJSON(res, 200, { success: true });
  }

  // ── GET /api/faculty
  if (pathname === '/api/faculty' && method === 'GET') {
    return sendJSON(res, 200, readDB().faculty);
  }

  // ── POST /api/faculty
  if (pathname === '/api/faculty' && method === 'POST') {
    if (!requireAuth(req)) return send401(res);
    const body = await parseBody(req);
    if (!body.name) return send400(res, 'name is required');
    const db = readDB();
    const newItem = {
      id:      Date.now(),
      name:    body.name,
      role:    body.role    || '',
      dept:    body.dept    || 'support',
      initial: body.initial || body.name.charAt(0).toUpperCase(),
    };
    db.faculty.push(newItem);
    writeDB(db);
    return sendJSON(res, 201, newItem);
  }

  // ── DELETE /api/faculty/:id
  const facultyDeleteMatch = pathname.match(/^\/api\/faculty\/(\d+)$/);
  if (facultyDeleteMatch && method === 'DELETE') {
    if (!requireAuth(req)) return send401(res);
    const id = parseInt(facultyDeleteMatch[1]);
    const db = readDB();
    db.faculty = db.faculty.filter(f => f.id !== id);
    writeDB(db);
    return sendJSON(res, 200, { success: true });
  }

  // ── GET /api/opcrf
  if (pathname === '/api/opcrf' && method === 'GET') {
    return sendJSON(res, 200, readDB().opcrf);
  }

  // ── POST /api/opcrf
  if (pathname === '/api/opcrf' && method === 'POST') {
    if (!requireAuth(req)) return send401(res);
    const body = await parseBody(req);
    if (!body.indicator) return send400(res, 'indicator is required');
    const db = readDB();
    const newItem = {
      id:        Date.now(),
      kra:       body.kra       || 1,
      kraTitle:  body.kraTitle  || '',
      indicator: body.indicator,
      target:    body.target    || '',
      mov:       body.mov       || '',
      weight:    body.weight    || '0%',
      status:    body.status    || 'Not Started',
    };
    db.opcrf.push(newItem);
    writeDB(db);
    return sendJSON(res, 201, newItem);
  }

  // ── PUT /api/opcrf/:id
  const opcrfPutMatch = pathname.match(/^\/api\/opcrf\/(\d+)$/);
  if (opcrfPutMatch && method === 'PUT') {
    if (!requireAuth(req)) return send401(res);
    const id   = parseInt(opcrfPutMatch[1]);
    const body = await parseBody(req);
    const db   = readDB();
    const idx  = db.opcrf.findIndex(o => o.id === id);
    if (idx === -1) return send404(res);
    db.opcrf[idx] = { ...db.opcrf[idx], ...body };
    writeDB(db);
    return sendJSON(res, 200, db.opcrf[idx]);
  }

  // ── DELETE /api/opcrf/:id
  const opcrfDeleteMatch = pathname.match(/^\/api\/opcrf\/(\d+)$/);
  if (opcrfDeleteMatch && method === 'DELETE') {
    if (!requireAuth(req)) return send401(res);
    const id = parseInt(opcrfDeleteMatch[1]);
    const db = readDB();
    db.opcrf = db.opcrf.filter(o => o.id !== id);
    writeDB(db);
    return sendJSON(res, 200, { success: true });
  }

  // ── POST /api/login
  if (pathname === '/api/login' && method === 'POST') {
    const body = await parseBody(req);
    if (body.password === ADMIN_PASSWORD) {
      return sendJSON(res, 200, { success: true, message: 'Login successful' });
    }
    return send401(res);
  }

  // ════════════════════════════════════════════════════
  //  STATIC FILE SERVING
  // ════════════════════════════════════════════════════

  if (method === 'GET') {
    let filePath = path.join(PUBLIC, pathname === '/' ? 'index.html' : pathname);

    // Security: prevent directory traversal
    if (!filePath.startsWith(PUBLIC)) {
      res.writeHead(403); res.end('Forbidden'); return;
    }

    if (fs.existsSync(filePath) && fs.statSync(filePath).isDirectory()) {
      filePath = path.join(filePath, 'index.html');
    }

    return serveStatic(res, filePath);
  }

  send404(res);
});

server.listen(PORT, () => {
  console.log('');
  console.log('╔══════════════════════════════════════════════╗');
  console.log('║  Rufo dela Cruz Integrated School Website    ║');
  console.log('╠══════════════════════════════════════════════╣');
  console.log(`║  🌐 Website  →  http://localhost:${PORT}        ║`);
  console.log(`║  🔧 Admin    →  http://localhost:${PORT}/admin  ║`);
  console.log(`║  🔑 Password →  ${ADMIN_PASSWORD}                  ║`);
  console.log('╚══════════════════════════════════════════════╝');
  console.log('');
});
