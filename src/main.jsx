import React, { useEffect, useState } from 'react';
import { createRoot } from 'react-dom/client';
import {
  ArrowLeft,
  BookOpen,
  CheckCircle2,
  ChevronRight,
  ClipboardList,
  Clock3,
  ExternalLink,
  FlaskConical,
  GraduationCap,
  LayoutGrid,
  LogOut,
  Plus,
  Search,
  Upload,
} from 'lucide-react';
import './style.css';

async function api(path, method = 'GET', data = {}) {
  const response = await fetch(
    '/api' + path,
    method === 'GET'
      ? {}
      : {
          method,
          headers: { 'Content-Type': 'application/json' },
          body: JSON.stringify(data),
        },
  );
  const result = await response.json();
  if (!response.ok)
    throw Object.assign(new Error(result.error || 'Request failed.'), {
      status: response.status,
    });
  return result;
}
const values = (event) => Object.fromEntries(new FormData(event.currentTarget));
const dateLabel = (date) =>
  new Intl.DateTimeFormat(undefined, {
    month: 'short',
    day: 'numeric',
    year: 'numeric',
  }).format(new Date(date.length === 10 ? date + 'T12:00:00' : date));
const latest = (assignment) => assignment.attempts.at(-1);
const statusOf = (assignment) =>
  latest(assignment)?.feedback?.status ||
  (latest(assignment) ? 'Submitted' : 'To do');
function Badge({ status }) {
  return (
    <span
      className={'badge status-' + status.toLowerCase().replaceAll(' ', '-')}
    >
      {status}
    </span>
  );
}
function Mark() {
  return (
    <span className="mark">
      <FlaskConical size={23} aria-hidden="true" />
    </span>
  );
}
function ErrorBox({ message }) {
  return (
    message && (
      <p className="error" role="alert">
        {message}
      </p>
    )
  );
}
function useAction() {
  const [busy, setBusy] = useState(false);
  const [error, setError] = useState('');
  async function run(action) {
    setError('');
    setBusy(true);
    try {
      await action();
    } catch (err) {
      setError(
        err.message === 'Failed to fetch'
          ? 'Could not reach the server. Please try again.'
          : err.message,
      );
    } finally {
      setBusy(false);
    }
  }
  return { busy, error, run };
}
const practicals = [
  { title: 'Build a library books API', course: 'Backend Development', description: 'Create Express routes to add a book and list all books. Reject requests with an empty title. Submit a repository link with setup steps, one successful request and one validation error.' },
  { title: 'Implement a stack in C++', course: 'Data Structures', description: 'Implement push, pop and peek using an array. Show the output after pushing 10 and 20, then popping once. Test what happens when you pop an empty stack. Submit your code and output.' },
  { title: 'Explore a student marks dataset', course: 'Probability and Statistics', description: 'Use the sample marks 62, 75, 75, 81 and 92. Calculate the mean, median and range. Draw a bar chart and write two sentences about the results. Submit a notebook or report link.' },
];

function localDate(date) {
  const month = String(date.getMonth() + 1).padStart(2, '0');
  const day = String(date.getDate()).padStart(2, '0');
  return `${date.getFullYear()}-${month}-${day}`;
}

function PracticalLibrary({ onUse }) {
  return <section className="surface" style={{ marginBottom: 18 }}>
    <h2>Sample practicals</h2>
    {practicals.map(practical => <details key={practical.title} className="attempt">
      <summary style={{ cursor: 'pointer' }}><strong>{practical.title}</strong></summary>
      <p className="muted small">{practical.course}</p>
      <p>{practical.description}</p>
      {onUse && <button className="secondary" onClick={() => onUse(practical)}>Use as assignment</button>}
    </details>)}
  </section>;
}
function Auth({ onSignIn, demo }) {
  const [register, setRegister] = useState(false);
  const [role, setRole] = useState('student');
  const { busy, error, run } = useAction();
  function submit(event) {
    event.preventDefault();
    const data = values(event);
    run(async () => {
      const { user } = await api(
        '/auth/' + (register ? 'register' : 'login'),
        'POST',
        { ...data, role },
      );
      onSignIn(user);
    });
  }
  return (
    <main className="auth">
      <section className="auth-intro">
        <div className="brand">
          <Mark />
          <span>
            LabSubmission<small>TRACKER</small>
          </span>
        </div>
        <div className="auth-copy">
          <p className="eyebrow">
            <GraduationCap size={19} /> PRACTICAL WORKSPACE
          </p>
          <h1>
            Every lab.
            <br />
            Every attempt.
          </h1>
          <p>
            Keep practical assignments, submitted work and instructor feedback
            in one place.
          </p>
        </div>
        <div className="auth-illustration" aria-hidden="true">
          <FlaskConical size={240} strokeWidth={0.65} />
        </div>
        <div className="auth-features">
          <span>
            <ClipboardList size={17} /> Assignments
          </span>
          <span>
            <Clock3 size={17} /> Attempt history
          </span>
        </div>
      </section>
      <section className="auth-panel">
        <div className="auth-form">
          <h2>{register ? 'Create an account' : 'Sign in'}</h2>
          <p className="muted">
            {register
              ? 'Choose your role to get started.'
              : 'Open your lab workspace.'}
          </p>
          {demo && (
            <p className="demo">
              Local demo. Data resets when the server restarts.
              {register && role === 'instructor' && (
                <>
                  {' '}
                  Instructor code <code>local-instructor</code>.
                </>
              )}
            </p>
          )}
          <form key={String(register)} onSubmit={submit}>
            {register && (
              <>
                <label>
                  Role
                  <select
                    value={role}
                    onChange={(event) => setRole(event.target.value)}
                  >
                    <option value="student">Student</option>
                    <option value="instructor">Instructor</option>
                  </select>
                </label>
                <label>
                  Display name
                  <input
                    name="name"
                    autoComplete="name"
                    minLength={2}
                    maxLength={80}
                    required
                  />
                </label>
              </>
            )}
            <label>
              Email
              <input
                name="email"
                type="email"
                autoComplete="email"
                placeholder="you@example.com"
                maxLength={254}
                required
              />
            </label>
            <label>
              Password
              <input
                name="password"
                type="password"
                autoComplete={register ? 'new-password' : 'current-password'}
                minLength={register ? 10 : undefined}
                maxLength={128}
                required
              />
            </label>
            {register && role === 'instructor' && (
              <label>
                Instructor signup code
                <input name="code" type="password" required />
              </label>
            )}
            <ErrorBox message={error} />
            <button className="primary" disabled={busy}>
              {busy ? 'Please wait…' : register ? 'Create account' : 'Sign in'}
            </button>
          </form>
          <button
            className="text-button"
            onClick={() => setRegister(!register)}
          >
            {register
              ? 'Already registered? Sign in'
              : 'New here? Create an account'}
          </button>
          <div style={{ marginTop: 18 }}><PracticalLibrary /></div>
        </div>
      </section>
    </main>
  );
}
function AssignmentForm({ onCreate, onCancel, template }) {
  const { busy, error, run } = useAction();
  return (
    <section className="surface narrow">
      <h2>Assignment details</h2>
      <form
        onSubmit={(event) => {
          event.preventDefault();
          const data = values(event);
          run(async () =>
            onCreate((await api('/assignments', 'POST', data)).assignment),
          );
        }}
      >
        <label>
          Title
          <input
            name="title" defaultValue={template?.title}
            minLength={3}
            maxLength={100}
            required
            placeholder="e.g. Build a REST API"
          />
        </label>
        <div className="form-row">
          <label>
            Course
            <input
              name="course" defaultValue={template?.course}
              minLength={2}
              maxLength={60}
              placeholder="e.g. Backend Development"
              required
            />
          </label>
          <label>
            Due date
            <input name="dueDate" type="date" required />
          </label>
        </div>
        <label>
          Instructions
          <textarea
            name="description" defaultValue={template?.description}
            minLength={10}
            maxLength={4000}
            rows={5}
            required
            placeholder="Describe the practical and what students should submit."
          />
        </label>
        <ErrorBox message={error} />
        <div className="actions">
          <button type="button" className="secondary" onClick={onCancel}>
            Cancel
          </button>
          <button className="primary" disabled={busy}>
            {busy ? 'Publishing…' : 'Publish assignment'}
          </button>
        </div>
      </form>
    </section>
  );
}
function SubmitWork({ assignment, onSave }) {
  const { busy, error, run } = useAction();
  const [saved, setSaved] = useState(false);
  return (
    <section className="surface">
      <h2>
        {assignment.attempts.length ? 'Submit a revision' : 'Submit your work'}
      </h2>
      <p className="muted">Paste a link the instructor can open.</p>
      <form
        onSubmit={(event) => {
          event.preventDefault();
          const data = values(event);
          const form = event.currentTarget;
          setSaved(false);
          run(async () => {
            const { attempt } = await api(
              '/assignments/' + assignment._id + '/attempts',
              'POST',
              data,
            );
            onSave(attempt);
            form.reset();
            setSaved(true);
          });
        }}
      >
        <label>
          File or repository link
          <input
            name="url"
            type="url"
            maxLength={2048}
            placeholder="https://github.com/…"
            required
          />
        </label>
        <label>
          Note (optional)
          <textarea
            name="note"
            maxLength={1000}
            rows={3}
            placeholder="Tell your instructor what you worked on."
          />
        </label>
        <ErrorBox message={error} />
        {saved && (
          <p className="success" role="status">
            Your attempt was submitted.
          </p>
        )}
        <button className="primary" disabled={busy}>
          <Upload size={17} /> {busy ? 'Submitting…' : 'Submit attempt'}
        </button>
      </form>
    </section>
  );
}
function Review({ attempt, onSave, onCancel }) {
  const { busy, error, run } = useAction();
  return (
    <form
      className="review-form"
      onSubmit={(event) => {
        event.preventDefault();
        const data = values(event);
        run(async () =>
          onSave(
            (await api('/attempts/' + attempt._id + '/feedback', 'PUT', data))
              .feedback,
          ),
        );
      }}
    >
      <label>
        Review status
        <select
          name="status"
          defaultValue={attempt.feedback?.status || 'Reviewed'}
        >
          <option>Reviewed</option>
          <option>Revision requested</option>
        </select>
      </label>
      <label>
        Feedback
        <textarea
          name="comment"
          maxLength={2000}
          defaultValue={attempt.feedback?.comment}
          rows={3}
          required
        />
      </label>
      <ErrorBox message={error} />
      <div className="actions">
        <button type="button" className="secondary" onClick={onCancel}>
          Cancel
        </button>
        <button className="primary" disabled={busy}>
          {busy ? 'Saving…' : 'Save feedback'}
        </button>
      </div>
    </form>
  );
}
function Attempt({ attempt, number, instructor, onFeedback }) {
  const [editing, setEditing] = useState(false);
  return (
    <article className="attempt">
      <div className="attempt-head">
        <div>
          <strong>Attempt {number}</strong>
          <p className="muted small">{dateLabel(attempt.createdAt)}</p>
        </div>
        <Badge status={attempt.feedback?.status || 'Submitted'} />
      </div>
      <a
        className="submission-link"
        href={attempt.url}
        target="_blank"
        rel="noopener noreferrer"
      >
        <ExternalLink size={16} /> <span>{attempt.url}</span>
      </a>
      {attempt.note && <p className="preserve">{attempt.note}</p>}
      {attempt.feedback && (
        <div className="feedback">
          <strong>Instructor feedback</strong>
          <p className="preserve">{attempt.feedback.comment}</p>
          <small>{dateLabel(attempt.feedback.createdAt)}</small>
        </div>
      )}
      {instructor &&
        (editing ? (
          <Review
            attempt={attempt}
            onCancel={() => setEditing(false)}
            onSave={(feedback) => {
              onFeedback(attempt._id, feedback);
              setEditing(false);
            }}
          />
        ) : (
          <button className="secondary" onClick={() => setEditing(true)}>
            {attempt.feedback ? 'Edit feedback' : 'Give feedback'}
          </button>
        ))}
    </article>
  );
}
function AssignmentDetail({ assignment, instructor, onSave, onFeedback }) {
  const groups = new Map();
  for (const attempt of assignment.attempts) {
    if (!groups.has(attempt.studentId)) groups.set(attempt.studentId, []);
    groups.get(attempt.studentId).push(attempt);
  }
  return (
    <div className={instructor ? 'detail single' : 'detail'}>
      <div className="stack">
        <section className="surface">
          <div className="attempt-head">
            <h2>Instructions</h2>
            {!instructor && <Badge status={statusOf(assignment)} />}
          </div>
          <p className="preserve">{assignment.description}</p>
          <p className="due">
            <Clock3 size={17} /> Due {dateLabel(assignment.dueDate)}
          </p>
        </section>
        <section className="surface">
          <h2>{instructor ? 'Student submissions' : 'Attempt history'}</h2>
          {!assignment.attempts.length && (
            <p className="muted">No attempts yet.</p>
          )}
          {[...groups.values()].map((group) => (
            <div className="attempt-group" key={group[0].studentId}>
              {instructor && (
                <h3>
                  {group[0].studentName}{' '}
                  <span className="muted small">
                    · {group.length}{' '}
                    {group.length === 1 ? 'attempt' : 'attempts'}
                  </span>
                </h3>
              )}
              {group
                .map((attempt, index) => (
                  <Attempt
                    key={attempt._id}
                    attempt={attempt}
                    number={index + 1}
                    instructor={instructor}
                    onFeedback={onFeedback}
                  />
                ))
                .reverse()}
            </div>
          ))}
        </section>
      </div>
      {!instructor && <SubmitWork assignment={assignment} onSave={onSave} />}
    </div>
  );
}
function Dashboard({ user, onSignOut, demo }) {
  const [work, setWork] = useState([]);
  const [loading, setLoading] = useState(true);
  const [loadError, setLoadError] = useState('');
  const [selected, setSelected] = useState(null);
  const [creating, setCreating] = useState(false);
  const [template, setTemplate] = useState(null);
  const [deadline, setDeadline] = useState('All dates');
  const [query, setQuery] = useState('');
  const [filter, setFilter] = useState('All');
  const logout = useAction();
  const instructor = user.role === 'instructor';
  async function refresh() {
    setLoading(true);
    setLoadError('');
    try {
      setWork((await api('/assignments')).assignments);
    } catch (err) {
      if (err.status === 401) onSignOut();
      else setLoadError('Assignments could not be loaded. Please try again.');
    } finally {
      setLoading(false);
    }
  }
  useEffect(() => {
    refresh();
  }, []);
  const active = work.find((item) => item._id === selected);
  const updateActive = (change) =>
    setWork((items) =>
      items.map((item) => (item._id === selected ? change(item) : item)),
    );
  const submissions = work.flatMap((item) => item.attempts);
  const stats = instructor
    ? [
        [BookOpen, work.length, 'Assignments'],
        [Upload, submissions.length, 'Attempts received'],
        [
          Clock3,
          submissions.filter((item) => !item.feedback).length,
          'Awaiting feedback',
        ],
      ]
    : [
        [BookOpen, work.length, 'Assignments'],
        [Clock3, work.filter((item) => !item.attempts.length).length, 'To do'],
        [
          CheckCircle2,
          work.filter((item) => latest(item)?.feedback).length,
          'With feedback',
        ],
      ];
  const now = new Date();
  const today = localDate(now);
  now.setDate(now.getDate() + 6);
  const weekEnd = localDate(now);
  const filtered = work.filter(
    (item) =>
      (item.title + ' ' + item.course)
        .toLowerCase()
        .includes(query.trim().toLowerCase()) &&
      (filter === 'All' || statusOf(item) === filter) &&
      (deadline === 'All dates' || (deadline === 'Past due date' ? item.dueDate < today : item.dueDate >= today && item.dueDate <= weekEnd)),
  );
  function goHome() {
    setCreating(false);
    setSelected(null);
  }
  return (
    <div className="workspace">
      <aside className="sidebar">
        <button className="brand" onClick={goHome}>
          <Mark />
          <span>
            LabSubmission<small>TRACKER</small>
          </span>
        </button>
        <div className="nav">
          <p className="eyebrow">WORKSPACE</p>
          <button
            onClick={goHome}
            aria-current={!creating && !active ? 'page' : undefined}
          >
            <LayoutGrid size={19} /> Assignments
          </button>
        </div>
        <div className="sidebar-bottom">
          <div className="identity">
            <span className="avatar" aria-hidden="true">
              {user.name[0].toUpperCase()}
            </span>
            <div>
              <strong>{user.name}</strong>
              <small>{user.role}</small>
            </div>
          </div>
          <ErrorBox message={logout.error} />
          <button
            className="logout"
            disabled={logout.busy}
            onClick={() =>
              logout.run(async () => {
                await api('/auth/logout', 'POST');
                onSignOut();
              })
            }
          >
            <LogOut size={17} /> Sign out
          </button>
        </div>
      </aside>
      <main className="main">
        {demo && (
          <div className="demo">Local demo · Data resets on restart</div>
        )}
        <div className="topline">
          {active || creating ? (
            <button className="text-button" onClick={goHome}>
              <ArrowLeft size={17} /> All assignments
            </button>
          ) : (
            <span>
              <LayoutGrid size={17} /> Workspace / Assignments
            </span>
          )}
        </div>
        <header className="heading">
          <div>
            <h1>
              {creating ? 'New assignment' : active?.title || 'Assignments'}
            </h1>
            <p className="muted">
              {active?.course ||
                (creating
                  ? 'Set up a practical for your students.'
                  : instructor
                    ? 'Manage practicals and review student work.'
                    : 'Track your practicals, submissions and feedback.')}
            </p>
          </div>
          {!creating && (
            <div className="actions">
              <button
                className="secondary"
                disabled={loading}
                onClick={refresh}
              >
                Refresh
              </button>
              {instructor && !active && (
                <button className="primary" onClick={() => { setTemplate(null); setCreating(true); }}>
                  <Plus size={20} /> New assignment
                </button>
              )}
            </div>
          )}
        </header>
        {!creating && !active && <PracticalLibrary onUse={instructor ? practical => {
          setTemplate(practical);
          setCreating(true);
        } : undefined} />}
        {active && <ErrorBox message={loadError} />}
        {creating ? (
          <AssignmentForm
            template={template}
            onCancel={goHome}
            onCreate={(assignment) => {
              setWork((items) => [{ ...assignment, attempts: [] }, ...items]);
              setCreating(false);
              setSelected(assignment._id);
            }}
          />
        ) : active ? (
          <AssignmentDetail
            key={active._id}
            assignment={active}
            instructor={instructor}
            onSave={(attempt) =>
              updateActive((item) => ({
                ...item,
                attempts: [...item.attempts, attempt],
              }))
            }
            onFeedback={(id, feedback) =>
              updateActive((item) => ({
                ...item,
                attempts: item.attempts.map((attempt) =>
                  attempt._id === id ? { ...attempt, feedback } : attempt,
                ),
              }))
            }
          />
        ) : (
          <>
            {loading ? (
              <p role="status">Loading assignments…</p>
            ) : loadError ? (
              <>
                <ErrorBox message={loadError} />
                <button className="secondary" onClick={refresh}>
                  Try again
                </button>
              </>
            ) : (
              <>
                <div className="stats">
                  {stats.map(([Icon, count, label]) => (
                    <section className="stat" key={label}>
                      <div className="stat-icon">
                        <Icon size={21} />
                      </div>
                      <div>
                        <span className="stat-value">{count}</span>
                        <p>{label}</p>
                      </div>
                    </section>
                  ))}
                </div>
                <section className="surface assignment-list">
                  <div className="list-head">
                    <h2>All assignments</h2>
                    <div className="filters" style={{ flexWrap: 'wrap' }}>
                      <select aria-label="Filter by due date" value={deadline} onChange={event => setDeadline(event.target.value)}>
                        {['All dates', 'Due in 7 days', 'Past due date'].map(value => <option key={value}>{value}</option>)}
                      </select>
                      <label className="search">
                        <Search size={17} />
                        <input
                          aria-label="Search assignments"
                          placeholder="Search assignments"
                          value={query}
                          onChange={(event) => setQuery(event.target.value)}
                        />
                      </label>
                      {!instructor && (
                        <select
                          aria-label="Filter by status"
                          value={filter}
                          onChange={(event) => setFilter(event.target.value)}
                        >
                          {[
                            'All',
                            'To do',
                            'Submitted',
                            'Reviewed',
                            'Revision requested',
                          ].map((option) => (
                            <option key={option}>{option}</option>
                          ))}
                        </select>
                      )}
                    </div>
                  </div>
                  {filtered.length ? (
                    filtered.map((item) => (
                      <button
                        className="assignment-row"
                        key={item._id}
                        onClick={() => setSelected(item._id)}
                      >
                        <span className="row-icon">
                          <ClipboardList size={22} />
                        </span>
                        <span className="assignment-label">
                          <strong>{item.title}</strong>
                          <small>
                            {item.course} · Due {dateLabel(item.dueDate)}
                          </small>
                        </span>
                        {instructor ? (
                          <span className="badge">
                            {item.attempts.length}{' '}
                            {item.attempts.length === 1
                              ? 'attempt'
                              : 'attempts'}
                          </span>
                        ) : (
                          <Badge status={statusOf(item)} />
                        )}
                        <ChevronRight size={19} />
                      </button>
                    ))
                  ) : (
                    <div className="empty">
                      <ClipboardList size={34} />
                      <h3>
                        {work.length
                          ? 'No matching assignments'
                          : 'No assignments yet'}
                      </h3>
                      <p>
                        {work.length
                          ? 'Try a different search or filter.'
                          : instructor
                            ? 'Publish your first practical to get started.'
                            : 'Assignments will appear here when an instructor publishes them.'}
                      </p>
                    </div>
                  )}
                </section>
              </>
            )}
          </>
        )}
      </main>
    </div>
  );
}
function App() {
  const [user, setUser] = useState(null);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState('');
  const [demo, setDemo] = useState(false);
  async function boot() {
    setLoading(true);
    setError('');
    try {
      const [config, session] = await Promise.all([
        api('/config'),
        api('/auth/me').catch((err) => {
          if (err.status !== 401) throw err;
          return {};
        }),
      ]);
      setDemo(config.demo);
      setUser(session.user || null);
    } catch {
      setError('The workspace could not be reached.');
    } finally {
      setLoading(false);
    }
  }
  useEffect(() => {
    boot();
  }, []);
  if (loading)
    return (
      <main className="boot" role="status">
        <Mark /> Loading LabSubmission Tracker…
      </main>
    );
  if (error)
    return (
      <main className="boot">
        <ErrorBox message={error} />
        <button className="secondary" onClick={boot}>
          Try again
        </button>
      </main>
    );
  return user ? (
    <Dashboard user={user} demo={demo} onSignOut={() => setUser(null)} />
  ) : (
    <Auth demo={demo} onSignIn={setUser} />
  );
}
createRoot(document.getElementById('root')).render(<App />);
