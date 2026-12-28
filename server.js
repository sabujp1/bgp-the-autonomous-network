const http = require('node:http');
const fs = require('node:fs');
const path = require('node:path');
const crypto = require('node:crypto');

const PORT = Number(process.env.PORT) || 3000;
const HOST = process.env.HOST || '0.0.0.0';
const PUBLIC_DIR = path.join(__dirname, 'public');
const DATA_DIR = path.join(__dirname, 'data');
const DB_FILE = path.join(DATA_DIR, 'db.json');

const MIME = {
  '.html': 'text/html; charset=utf-8',
  '.css': 'text/css; charset=utf-8',
  '.js': 'application/javascript; charset=utf-8',
  '.json': 'application/json; charset=utf-8',
  '.svg': 'image/svg+xml',
  '.png': 'image/png',
  '.ico': 'image/x-icon',
};

// ============================================================================
// ATOMIC PERSISTENT JSON DATABASE (Zero native deps, crash-safe writes)
// ============================================================================

function loadDb() {
  if (!fs.existsSync(DATA_DIR)) fs.mkdirSync(DATA_DIR, { recursive: true });
  if (!fs.existsSync(DB_FILE)) {
    const empty = { users: {}, sessions: {} };
    fs.writeFileSync(DB_FILE, JSON.stringify(empty, null, 2));
    return empty;
  }
  try {
    const parsed = JSON.parse(fs.readFileSync(DB_FILE, 'utf8'));
    return {
      users: parsed.users && typeof parsed.users === 'object' ? parsed.users : {},
      sessions: parsed.sessions && typeof parsed.sessions === 'object' ? parsed.sessions : {},
    };
  } catch {
    return { users: {}, sessions: {} };
  }
}

let db = loadDb();

function saveDb() {
  if (!fs.existsSync(DATA_DIR)) fs.mkdirSync(DATA_DIR, { recursive: true });
  const tmp = `${DB_FILE}.tmp`;
  fs.writeFileSync(tmp, JSON.stringify(db, null, 2));
  fs.renameSync(tmp, DB_FILE);
}

// ============================================================================
// CRYPTO & SESSION HELPERS
// ============================================================================

function hashPassword(password, salt = crypto.randomBytes(16).toString('hex')) {
  const derived = crypto.scryptSync(password, salt, 64).toString('hex');
  return { salt, hash: derived };
}

function verifyPassword(password, salt, expectedHash) {
  const actual = crypto.scryptSync(password, salt, 64);
  const expected = Buffer.from(expectedHash, 'hex');
  if (actual.length !== expected.length) return false;
  return crypto.timingSafeEqual(actual, expected);
}

function parseCookies(req) {
  const header = req.headers.cookie || '';
  const out = {};
  for (const part of header.split(';')) {
    const idx = part.indexOf('=');
    if (idx === -1) continue;
    const k = part.slice(0, idx).trim();
    const v = part.slice(idx + 1).trim();
    if (k) out[k] = decodeURIComponent(v);
  }
  return out;
}

function getSessionUser(req) {
  const cookies = parseCookies(req);
  const token = cookies.bgp_session;
  if (!token || !db.sessions[token]) return null;
  const sess = db.sessions[token];
  if (sess.expiresAt && Date.now() > sess.expiresAt) {
    delete db.sessions[token];
    saveDb();
    return null;
  }
  const user = db.users[sess.userId];
  return user ? { user, token } : null;
}

function createSession(userId) {
  const token = crypto.randomBytes(32).toString('hex');
  db.sessions[token] = {
    userId,
    createdAt: Date.now(),
    expiresAt: Date.now() + 30 * 24 * 60 * 60 * 1000, // 30 days
  };
  saveDb();
  return token;
}

function getCertTitle(doneCount) {
  if (doneCount >= 15) return '👑 Autonomous System Grandmaster';
  if (doneCount >= 12) return '🛡️ Principal ISP Security Architect';
  if (doneCount >= 9) return '🏛️ Senior IXP Peering Engineer';
  if (doneCount >= 6) return '⚖️ BGP Traffic Engineer';
  if (doneCount >= 3) return '🔌 Core NOC Specialist';
  return '🌱 Junior NOC Engineer';
}

function publicUser(u) {
  return {
    id: u.id,
    username: u.username,
    displayName: u.displayName || u.username,
    diff: u.diff || 'beginner',
    score: Number(u.score) || 0,
    streak: Number(u.streak) || 0,
    curNum: Number(u.curNum) || 1,
    done: Array.isArray(u.done) ? u.done : [],
    quizDone: u.quizDone || {},
    quizAns: u.quizAns || {},
    cert: getCertTitle((u.done || []).length),
    createdAt: u.createdAt,
    updatedAt: u.updatedAt,
  };
}

function sendJson(res, status, data, extraHeaders = {}) {
  const body = JSON.stringify(data);
  res.writeHead(status, {
    'Content-Type': 'application/json; charset=utf-8',
    'Content-Length': Buffer.byteLength(body),
    'Cache-Control': 'no-store',
    ...extraHeaders,
  });
  res.end(body);
}

function readJsonBody(req, maxBytes = 65536) {
  return new Promise((resolve, reject) => {
    let size = 0;
    const chunks = [];
    req.on('data', (c) => {
      size += c.length;
      if (size > maxBytes) {
        reject(new Error('Request body too large'));
        req.destroy();
        return;
      }
      chunks.push(c);
    });
    req.on('end', () => {
      try {
        resolve(JSON.parse(Buffer.concat(chunks).toString('utf8') || '{}'));
      } catch {
        reject(new Error('Invalid JSON payload'));
      }
    });
    req.on('error', reject);
  });
}

// ============================================================================
// HTTP SERVER & REST API
// ============================================================================

const server = http.createServer(async (req, res) => {
  const url = new URL(req.url || '/', `http://${req.headers.host || 'localhost'}`);
  const pathname = url.pathname;

  try {
    // Health endpoint
    if (pathname === '/api/health' && req.method === 'GET') {
      return sendJson(res, 200, {
        status: 'ok',
        service: 'bgp-the-autonomous-network',
        registeredEngineers: Object.keys(db.users).length,
      });
    }

    // Register new user
    if (pathname === '/api/auth/register' && req.method === 'POST') {
      const body = await readJsonBody(req);
      const rawUser = String(body.username || '').trim();
      const password = String(body.password || '');
      const displayName = String(body.displayName || rawUser).trim().slice(0, 28);

      if (!/^[a-zA-Z0-9_.-]{3,24}$/.test(rawUser)) {
        return sendJson(res, 400, { error: 'Username must be 3–24 characters (letters, numbers, _, ., -).' });
      }
      if (password.length < 4 || password.length > 100) {
        return sendJson(res, 400, { error: 'Password must be at least 4 characters.' });
      }
      const lower = rawUser.toLowerCase();
      if (Object.values(db.users).some((u) => u.usernameLower === lower)) {
        return sendJson(res, 409, { error: 'That username is already taken. Try logging in or pick another.' });
      }

      const id = `usr_${crypto.randomBytes(8).toString('hex')}`;
      const { salt, hash } = hashPassword(password);
      const initSave = body.initialProgress && typeof body.initialProgress === 'object' ? body.initialProgress : {};
      const done = Array.isArray(initSave.done)
        ? [...new Set(initSave.done.map(Number).filter((n) => n >= 1 && n <= 15))]
        : [];

      const user = {
        id,
        username: rawUser,
        usernameLower: lower,
        displayName: displayName || rawUser,
        salt,
        passwordHash: hash,
        diff: ['beginner', 'professional', 'expert'].includes(initSave.diff) ? initSave.diff : 'beginner',
        score: Math.max(0, Math.min(500000, Math.round(Number(initSave.score) || 0))),
        streak: Math.max(0, Math.min(500, Math.round(Number(initSave.streak) || 0))),
        curNum: Math.max(1, Math.min(15, Math.round(Number(initSave.curNum) || 1))),
        done,
        quizDone: initSave.quizDone && typeof initSave.quizDone === 'object' ? initSave.quizDone : {},
        quizAns: initSave.quizAns && typeof initSave.quizAns === 'object' ? initSave.quizAns : {},
        createdAt: new Date().toISOString(),
        updatedAt: new Date().toISOString(),
      };

      db.users[id] = user;
      const token = createSession(id);
      return sendJson(
        res,
        201,
        { user: publicUser(user) },
        { 'Set-Cookie': `bgp_session=${token}; Path=/; HttpOnly; SameSite=Lax; Max-Age=${30 * 86400}` }
      );
    }

    // Login existing user
    if (pathname === '/api/auth/login' && req.method === 'POST') {
      const body = await readJsonBody(req);
      const lower = String(body.username || '').trim().toLowerCase();
      const password = String(body.password || '');
      const user = Object.values(db.users).find((u) => u.usernameLower === lower);
      if (!user || !verifyPassword(password, user.salt, user.passwordHash)) {
        return sendJson(res, 401, { error: 'Invalid username or password.' });
      }
      const token = createSession(user.id);
      return sendJson(
        res,
        200,
        { user: publicUser(user) },
        { 'Set-Cookie': `bgp_session=${token}; Path=/; HttpOnly; SameSite=Lax; Max-Age=${30 * 86400}` }
      );
    }

    // Logout
    if (pathname === '/api/auth/logout' && req.method === 'POST') {
      const sess = getSessionUser(req);
      if (sess) {
        delete db.sessions[sess.token];
        saveDb();
      }
      return sendJson(
        res,
        200,
        { ok: true },
        { 'Set-Cookie': 'bgp_session=; Path=/; HttpOnly; SameSite=Lax; Max-Age=0' }
      );
    }

    // Current user session
    if (pathname === '/api/auth/me' && req.method === 'GET') {
      const sess = getSessionUser(req);
      return sendJson(res, 200, { user: sess ? publicUser(sess.user) : null });
    }

    // Save authenticated user progress & score
    if (pathname === '/api/progress' && req.method === 'POST') {
      const sess = getSessionUser(req);
      if (!sess) return sendJson(res, 401, { error: 'Sign in to save progress to the global leaderboard.' });

      const body = await readJsonBody(req);
      const u = sess.user;
      if (typeof body.displayName === 'string' && body.displayName.trim()) {
        u.displayName = body.displayName.trim().slice(0, 28);
      }
      if (['beginner', 'professional', 'expert'].includes(body.diff)) {
        u.diff = body.diff;
      }
      if (body.score !== undefined) {
        const s = Math.max(0, Math.min(500000, Math.round(Number(body.score) || 0)));
        u.score = Math.max(u.score || 0, s);
      }
      if (body.streak !== undefined) {
        u.streak = Math.max(0, Math.min(500, Math.round(Number(body.streak) || 0)));
      }
      if (body.curNum !== undefined) {
        u.curNum = Math.max(1, Math.min(15, Math.round(Number(body.curNum) || 1)));
      }
      if (Array.isArray(body.done)) {
        const merged = new Set([...(u.done || []), ...body.done.map(Number).filter((n) => n >= 1 && n <= 15)]);
        u.done = [...merged].sort((a, b) => a - b);
      }
      if (body.quizDone && typeof body.quizDone === 'object') {
        u.quizDone = { ...(u.quizDone || {}), ...body.quizDone };
      }
      if (body.quizAns && typeof body.quizAns === 'object') {
        u.quizAns = { ...(u.quizAns || {}), ...body.quizAns };
      }
      u.updatedAt = new Date().toISOString();
      saveDb();

      return sendJson(res, 200, { user: publicUser(u) });
    }

    // Real Global Leaderboard
    if (pathname === '/api/leaderboard' && req.method === 'GET') {
      const allUsers = Object.values(db.users);
      const entries = allUsers
        .map((u) => ({
          id: u.id,
          username: u.username,
          name: u.displayName || u.username,
          cert: getCertTitle((u.done || []).length),
          missions: (u.done || []).length,
          quizzes: Object.keys(u.quizDone || {}).length,
          score: Number(u.score) || 0,
          diff: u.diff || 'beginner',
          updatedAt: u.updatedAt,
        }))
        .sort((a, b) => (b.score - a.score) || (b.missions - a.missions) || (b.quizzes - a.quizzes))
        .slice(0, 100);

      const totalMissionsCleared = allUsers.reduce((acc, u) => acc + (u.done || []).length, 0);
      return sendJson(res, 200, {
        entries,
        stats: {
          totalEngineers: allUsers.length,
          totalMissionsCleared,
        },
      });
    }

    // Static file serving
    if (req.method !== 'GET' && req.method !== 'HEAD') {
      res.writeHead(405, { 'Content-Type': 'text/plain; charset=utf-8' });
      return res.end('Method Not Allowed');
    }

    const reqPath = pathname === '/' ? '/index.html' : decodeURIComponent(pathname);
    const fullPath = path.resolve(PUBLIC_DIR, `.${reqPath}`);

    if (!fullPath.startsWith(PUBLIC_DIR) || !fs.existsSync(fullPath) || !fs.statSync(fullPath).isFile()) {
      const fallback = path.join(PUBLIC_DIR, 'index.html');
      res.writeHead(200, { 'Content-Type': 'text/html; charset=utf-8', 'Cache-Control': 'no-cache' });
      return fs.createReadStream(fallback).pipe(res);
    }

    const ext = path.extname(fullPath).toLowerCase();
    res.writeHead(200, {
      'Content-Type': MIME[ext] || 'application/octet-stream',
      'Cache-Control': ext === '.html' ? 'no-cache' : 'public, max-age=300',
      'X-Content-Type-Options': 'nosniff',
    });
    return fs.createReadStream(fullPath).pipe(res);
  } catch (err) {
    return sendJson(res, 500, { error: err.message || 'Internal server error' });
  }
});

server.listen(PORT, HOST, () => {
  console.log(`BGP – The Autonomous Network running at http://${HOST}:${PORT}`);
});
