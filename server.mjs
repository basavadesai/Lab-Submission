import express from 'express';
import { MongoClient } from 'mongodb';
import {
  randomUUID,
  randomBytes,
  scrypt,
  timingSafeEqual,
  createHash,
} from 'node:crypto';
import { promisify } from 'node:util';
import { fileURLToPath } from 'node:url';

const derive = promisify(scrypt);
const production = process.env.NODE_ENV === 'production';
const demo = !production && process.env.DEMO_MODE === '1';
const invite =
  process.env.INSTRUCTOR_SIGNUP_CODE || (demo ? 'local-instructor' : '');
const mongoUri = process.env.MONGODB_URI?.trim();
if (!demo) {
  const issues = [];
  if (!mongoUri) issues.push('MONGODB_URI is missing or empty');
  if (invite.trim().length < 20) {
    issues.push('INSTRUCTOR_SIGNUP_CODE must contain at least 20 characters');
  }
  if (issues.length) throw new Error(issues.join('. '));
}
const app = express();
app.disable('x-powered-by');
if (production) app.set('trust proxy', 1);
app.use(express.json({ limit: '16kb' }));

const client = demo ? null : new MongoClient(mongoUri);
await client?.connect();
const db = client?.db('labsubmission_tracker');
const users = db?.collection('users');
const sessions = db?.collection('sessions');
const assignments = db?.collection('assignments');
const attempts = db?.collection('attempts');
await Promise.all([
  users?.createIndex({ email: 1 }, { unique: true }),
  sessions?.createIndex({ expiresAt: 1 }, { expireAfterSeconds: 0 }),
  assignments?.createIndex({ createdAt: -1 }),
  attempts?.createIndex({ assignmentId: 1, createdAt: 1 }),
  attempts?.createIndex({ studentId: 1, assignmentId: 1, createdAt: 1 }),
]);

const memory = { users: [], sessions: [], assignments: [], attempts: [] };
const indexes = { users, sessions, assignments, attempts };
const matches = (record, query) =>
  Object.entries(query).every(([key, value]) => record[key] === value);
async function get(name, query) {
  return demo
    ? memory[name].find((record) => matches(record, query))
    : indexes[name].findOne(query);
}
async function all(name, query = {}) {
  return demo
    ? memory[name].filter((record) => matches(record, query))
    : indexes[name].find(query).toArray();
}
async function insert(name, record) {
  if (demo) {
    if (
      name === 'users' &&
      memory.users.some((user) => user.email === record.email)
    ) {
      throw Object.assign(new Error('Email already in use.'), { code: 11000 });
    }
    memory[name].push(record);
  } else await indexes[name].insertOne(record);
}
const digest = (value) => createHash('sha256').update(value).digest();
const tokenId = (value) => digest(value).toString('hex');
const publicUser = ({ _id, name, role }) => ({ id: _id, name, role });
function bad(message, status = 400) {
  throw Object.assign(new Error(message), { status });
}
function field(value, label, min, max) {
  const clean = typeof value === 'string' ? value.trim() : '';
  if (clean.length < min || clean.length > max)
    bad(`${label} must be ${min}–${max} characters.`);
  return clean;
}
function emailAddress(value) {
  const email = field(value, 'Email', 3, 254).toLowerCase();
  if (!/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(email))
    bad('Enter a valid email address.');
  return email;
}
function linkAddress(value) {
  const input = field(value, 'Submission link', 1, 2048);
  let url;
  try {
    url = new URL(input);
  } catch {
    bad('Enter a full link starting with https:// or http://.');
  }
  if (
    !['http:', 'https:'].includes(url.protocol) ||
    url.username ||
    url.password
  )
    bad('Use an HTTP or HTTPS link without credentials.');
  return url.href;
}
const cookieOptions = {
  httpOnly: true,
  sameSite: 'lax',
  secure: production,
  path: '/',
};
const requestToken = (req) =>
  /(?:^|;\s*)lab_session=([a-f0-9]{64})(?:;|$)/.exec(
    req.get('cookie') || '',
  )?.[1];

async function signIn(res, user) {
  const token = randomBytes(32).toString('hex');
  const maxAge = 7 * 24 * 60 * 60 * 1000;
  await insert('sessions', {
    _id: tokenId(token),
    userId: user._id,
    expiresAt: new Date(Date.now() + maxAge),
  });
  res
    .cookie('lab_session', token, { ...cookieOptions, maxAge })
    .json({ user: publicUser(user) });
}
async function requireUser(req, res, next) {
  const token = requestToken(req);
  const session = token && (await get('sessions', { _id: tokenId(token) }));
  const user =
    session?.expiresAt > new Date() &&
    (await get('users', { _id: session.userId }));
  if (!user) bad('Sign in to continue.', 401);
  req.user = user;
  next();
}
function requireRole(req, role) {
  if (req.user.role !== role)
    bad('Your account does not have access to this action.', 403);
}
const requests = new Map();
const sweep = setInterval(() => {
  for (const [key, value] of requests)
    if (value.until < Date.now()) requests.delete(key);
}, 60000);
sweep.unref();
app.use('/api', (req, res, next) => {
  res.set('Cache-Control', 'no-store');
  if (!['GET', 'HEAD', 'OPTIONS'].includes(req.method)) {
    if (!req.is('application/json')) bad('Send requests as JSON.', 415);
    if (!req.body || Array.isArray(req.body) || typeof req.body !== 'object')
      bad('Send a JSON object.');
  }
  next();
});
app.use('/api/auth', (req, res, next) => {
  if (!['/login', '/register'].includes(req.path) || req.method !== 'POST')
    return next();
  const now = Date.now();
  let limit = requests.get(req.ip);
  if (!limit || limit.until < now) {
    limit = { count: 0, until: now + 10 * 60000 };
    requests.set(req.ip, limit);
  }
  if (++limit.count > 30)
    bad('Too many sign-in attempts. Please wait a few minutes.', 429);
  next();
});

app.get('/api/health', async (req, res) => {
  try {
    if (db) await db.command({ ping: 1 });
    res.json({ status: 'ok', database: demo ? 'demo' : 'mongodb' });
  } catch {
    res.status(503).json({ error: 'Database unavailable.' });
  }
});
app.get('/api/config', (req, res) => res.json({ demo }));
app.get('/api/auth/me', requireUser, (req, res) =>
  res.json({ user: publicUser(req.user) }),
);
app.post('/api/auth/register', async (req, res) => {
  const { name, role, code, password } = req.body;
  const email = emailAddress(req.body.email);
  const displayName = field(name, 'Name', 2, 80);
  if (
    typeof password !== 'string' ||
    password.length < 10 ||
    password.length > 128
  )
    bad('Use a password with 10–128 characters.');
  if (!['student', 'instructor'].includes(role))
    bad('Select a valid account role.');
  if (
    role === 'instructor' &&
    (typeof code !== 'string' || !timingSafeEqual(digest(code), digest(invite)))
  )
    bad('The instructor signup code is incorrect.', 403);
  const salt = randomBytes(16).toString('hex');
  const hash = (await derive(password, salt, 64)).toString('hex');
  const user = {
    _id: randomUUID(),
    name: displayName,
    email,
    role,
    salt,
    hash,
  };
  await insert('users', user);
  res.status(201);
  await signIn(res, user);
});
app.post('/api/auth/login', async (req, res) => {
  const email = emailAddress(req.body.email);
  const { password } = req.body;
  if (typeof password !== 'string' || password.length > 128)
    bad('Email or password is incorrect.', 401);
  const user = await get('users', { email });
  const hash = await derive(password, user?.salt || 'invalid-account-salt', 64);
  if (!user || !timingSafeEqual(hash, Buffer.from(user.hash, 'hex')))
    bad('Email or password is incorrect.', 401);
  await signIn(res, user);
});
app.post('/api/auth/logout', async (req, res) => {
  const token = requestToken(req);
  if (token) {
    const id = tokenId(token);
    if (demo)
      memory.sessions = memory.sessions.filter((session) => session._id !== id);
    else await sessions.deleteOne({ _id: id });
  }
  res.clearCookie('lab_session', cookieOptions).json({ ok: true });
});
app.get('/api/assignments', requireUser, async (req, res) => {
  const student = req.user.role === 'student';
  const work = await all(
    'assignments',
    student ? {} : { instructorId: req.user._id },
  );
  work.sort((a, b) => b.createdAt.localeCompare(a.createdAt));
  const history = student
    ? await all('attempts', { studentId: req.user._id })
    : demo
      ? memory.attempts.filter((attempt) =>
          work.some((item) => item._id === attempt.assignmentId),
        )
      : await attempts
          .find({ assignmentId: { $in: work.map((item) => item._id) } })
          .toArray();
  history.sort(
    (a, b) =>
      a.createdAt.localeCompare(b.createdAt) || a._id.localeCompare(b._id),
  );
  const grouped = new Map();
  for (const attempt of history) {
    if (!grouped.has(attempt.assignmentId))
      grouped.set(attempt.assignmentId, []);
    grouped.get(attempt.assignmentId).push(attempt);
  }
  res.json({
    assignments: work.map((item) => ({
      ...item,
      attempts: grouped.get(item._id) || [],
    })),
  });
});
app.post('/api/assignments', requireUser, async (req, res) => {
  requireRole(req, 'instructor');
  const { title, description, course, dueDate } = req.body;
  if (typeof dueDate !== 'string' || !/^\d{4}-\d{2}-\d{2}$/.test(dueDate))
    bad('Choose a valid due date.');
  const date = new Date(dueDate);
  if (
    Number.isNaN(date.getTime()) ||
    date.toISOString().slice(0, 10) !== dueDate
  )
    bad('Choose a valid due date.');
  const assignment = {
    _id: randomUUID(),
    title: field(title, 'Title', 3, 100),
    course: field(course, 'Course', 2, 60),
    description: field(description, 'Instructions', 10, 4000),
    dueDate,
    instructorId: req.user._id,
    createdAt: new Date().toISOString(),
  };
  await insert('assignments', assignment);
  res.status(201).json({ assignment });
});
app.post('/api/assignments/:id/attempts', requireUser, async (req, res) => {
  requireRole(req, 'student');
  if (!(await get('assignments', { _id: req.params.id })))
    bad('Assignment was not found.', 404);
  const attempt = {
    _id: randomUUID(),
    assignmentId: req.params.id,
    studentId: req.user._id,
    studentName: req.user.name,
    url: linkAddress(req.body.url),
    note: field(req.body.note, 'Note', 0, 1000),
    createdAt: new Date().toISOString(),
  };
  await insert('attempts', attempt);
  res.status(201).json({ attempt });
});
app.put('/api/attempts/:id/feedback', requireUser, async (req, res) => {
  requireRole(req, 'instructor');
  const attempt = await get('attempts', { _id: req.params.id });
  if (
    !attempt ||
    !(await get('assignments', {
      _id: attempt.assignmentId,
      instructorId: req.user._id,
    }))
  )
    bad('Submission was not found.', 404);
  const { status, comment } = req.body;
  if (!['Reviewed', 'Revision requested'].includes(status))
    bad('Choose a valid review status.');
  const feedback = {
    status,
    comment: field(comment, 'Feedback', 1, 2000),
    createdAt: new Date().toISOString(),
  };
  if (demo) attempt.feedback = feedback;
  else await attempts.updateOne({ _id: attempt._id }, { $set: { feedback } });
  res.json({ feedback });
});
app.use('/api', (req, res) =>
  res.status(404).json({ error: 'API endpoint was not found.' }),
);
const dist = fileURLToPath(new URL('./dist', import.meta.url));
app.use(express.static(dist));
app.get('/', (req, res) => res.sendFile('index.html', { root: dist }));
app.use((error, req, res, next) => {
  if (res.headersSent) return next(error);
  if (error.code === 11000)
    return res
      .status(409)
      .json({ error: 'This email already has an account.' });
  const status = error.status || 500;
  if (status >= 500) console.error(error.name);
  const message =
    error.type === 'entity.parse.failed'
      ? 'Invalid JSON request.'
      : error.message;
  res
    .status(status)
    .json({
      error:
        status >= 500 ? 'Something went wrong. Try again shortly.' : message,
    });
});
app.listen(process.env.PORT || 3000, '0.0.0.0', () =>
  console.log('LabSubmission Tracker is ready.'),
);
