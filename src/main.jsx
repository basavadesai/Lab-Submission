import React, { useEffect, useState } from 'react';
import { createRoot } from 'react-dom/client';
import {
  ArrowLeft,
  Braces, Layers3, ChartColumn, RotateCcw, X, Play,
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

const courseIcons = [Braces, Layers3, ChartColumn];

function PracticalLibrary({ onUse }) {
  return <section className="practical-library">
    <header><h2>Sample practicals</h2><span>3 practicals</span></header>
    <div className="course-grid">{practicals.map((practical, i) => {
      const Icon = courseIcons[i];
      return <details className={'course-card tone-' + i} key={practical.title}>
        <summary><span className="course-art"><Icon size={44} strokeWidth={1.55}/></span>
          <small>{practical.course}</small><strong>{practical.title}</strong>
          <span className="card-link">View brief <ChevronRight size={15}/></span>
        </summary>
        <div className="course-body"><p>{practical.description}</p>
        {onUse && <button className="secondary" onClick={() => onUse(practical)}>Use as assignment</button>}</div>
      </details>;
    })}</div>
  </section>;
}

const previewSteps = [
  ['Assignment published', 'Student', 'Build the library books API and submit a repository link.', 'Submit sample attempt'],
  ['Attempt 1 submitted', 'Instructor', 'The first attempt implements GET /books. Request a validation example.', 'Request revision'],
  ['Revision requested', 'Student', 'Instructor feedback: include the response for a book with no title.', 'Submit revised attempt'],
  ['Attempt 2 submitted', 'Instructor', 'The revised attempt includes the missing validation example.', 'Approve revision'],
  ['Revision approved', 'Student', 'Both attempts and the instructor feedback are saved in this preview.', 'Replay walkthrough'],
];

function Walkthrough() {
  const [step, setStep] = useState(0);
  const [title, role, description, action] = previewSteps[step];
  return <section className="walkthrough" aria-label="Interactive assignment preview">
    <header><span><span className="live-dot"/> Interactive preview</span><button aria-label="Restart walkthrough" onClick={() => setStep(0)}><RotateCcw size={16}/></button></header>
    <div className="walk-content">
      <div className="walk-meta"><Braces size={22}/> BACKEND DEVELOPMENT</div>
      <h2>Library books API</h2>
      <div className="walk-steps" aria-label={`Step ${step+1} of 5`}>{previewSteps.map(([label], i) => <span key={label} className={i <= step ? 'complete' : ''}/>)}</div>
      <div className="walk-state" aria-live="polite" key={step}><small>{role} view · Step {step+1} of 5</small><h3>{title}</h3><p>{description}</p></div>
      <button className="walk-action" onClick={() => setStep((step+1)%previewSteps.length)}><Play size={15}/>{action}</button>
    </div></section>;
}
const sampleLabs = [
  { title: 'Library API', course: 'Backend Development', due: 1, icon: Braces, brief: 'Build routes to add and list books. Include a request that tests an empty title.', attempts: [
    ['Initial API routes', 'Both routes work. Add a validation example for an empty title.', 'Revision requested'],
  ] },
  { title: 'Stack operations', course: 'Data Structures', due: -1, icon: Layers3, brief: 'Implement push, pop and peek in C++. Show how your program handles an empty stack.', attempts: [
    ['Stack implementation', 'Please show the empty-stack case in your output.', 'Revision requested'],
    ['Boundary tests added', 'The output now covers underflow. Well done.', 'Reviewed'],
  ] },
  { title: 'Marks distribution', course: 'Statistics', due: 3, icon: ChartColumn, brief: 'Calculate the mean and median of 62, 75, 75, 81 and 92. Plot the marks and describe the distribution.', attempts: [['Analysis notebook', '', 'Submitted']] },
  { title: 'Book catalogue schema', course: 'Database Systems', due: 5, icon: BookOpen, brief: 'Design a schema for books, authors and loans. Identify primary keys and show one example query.', attempts: [] },
  { title: 'Queue simulation', course: 'Data Structures', due: 7, icon: Layers3, brief: 'Simulate a queue at a library desk. Show the order in which three visitors are served.', attempts: [] },
  { title: 'Request middleware', course: 'Backend Development', due: -2, icon: Braces, brief: 'Write middleware that records the request method and path. Include an example of the resulting log.', attempts: [['Request logging demo', 'The middleware records each request and passes control correctly.', 'Reviewed']] },
];
function sampleDate(offset) {
  const date = new Date();
  date.setDate(date.getDate() + offset);
  return date.toLocaleDateString(undefined, { month:'short', day:'numeric' });
}
function Studio() {
  const [labs, setLabs] = useState(sampleLabs);
  const [selected, setSelected] = useState(0);
  const [tab, setTab] = useState('All');
  const status = lab => lab.attempts.at(-1)?.[2] || 'To do';
  const needsWork = lab => ['To do', 'Revision requested'].includes(status(lab));
  const visible = labs.filter(lab => tab === 'All' || (tab === 'Needs work' ? needsWork(lab) : status(lab) === 'Reviewed'));
  const active = labs[selected];
  function chooseTab(value) {
    setTab(value);
    const first = labs.findIndex(lab => value === 'All' || (value === 'Needs work' ? needsWork(lab) : status(lab) === 'Reviewed'));
    if (first >= 0) setSelected(first);
  }
  function submitSample() {
    setLabs(labs.map((lab, i) => i === selected ? {...lab, attempts:[...lab.attempts, ['Sample submission', '', 'Submitted']]} : lab));
    setTab('All');
  }
  return <section className="studio" aria-label="Sample workspace">
    <div className="studio-intro"><div><span className="studio-label">Demo workspace</span><h1>Lab overview</h1><p>Explore the practicals, review feedback and try a sample submission.</p></div>
      <div className="studio-counts">{[[labs.length,'Practicals'],[labs.filter(needsWork).length,'Need work'],[labs.filter(lab=>status(lab)==='Reviewed').length,'Reviewed']].map(([count,label])=><div key={label}><strong>{count}</strong><span>{label}</span></div>)}</div></div>
    <div className="studio-layout"><section className="lab-ledger"><header><h2>Practical register</h2><div className="studio-tabs">{['All','Needs work','Reviewed'].map(t=><button key={t} aria-pressed={tab===t} onClick={()=>chooseTab(t)}>{t}</button>)}</div></header>
    {visible.map(lab=>{const i=labs.indexOf(lab), Icon=lab.icon;return <button className="ledger-row" key={lab.title} aria-pressed={selected===i} onClick={()=>setSelected(i)}><span className={'ledger-icon palette-'+i%3}><Icon size={22}/></span><span className="ledger-name"><strong>{lab.title}</strong><small>{lab.course}</small></span><Badge status={status(lab)}/><ChevronRight size={16}/></button>})}
    {!visible.length && <p className="empty">No practicals in this view.</p>}
    </section><aside className="lab-inspector"><div className="inspector-banner"><span>Practical details</span><active.icon size={38}/><h2>{active.title}</h2><small>{active.course} · Due {sampleDate(active.due)}</small></div>
    <div className="inspector-body"><p>{active.brief}</p><h3>Submission history</h3><div aria-live="polite">{active.attempts.length ? active.attempts.map(([name,comment,state],i)=><article key={i}><small>Attempt {i+1} · {state}</small><strong>{name}</strong><p>{comment || 'Waiting for instructor feedback.'}</p></article>) : <p>No attempts yet.</p>}</div>
    {needsWork(active) && <button className="primary" onClick={submitSample}><Upload size={16}/>Submit sample {active.attempts.length ? 'revision' : 'attempt'}</button>}</div></aside></div>
  </section>;
}

function Auth({ onSignIn, demo }) {
  const [register, setRegister] = useState(false);
  const [role, setRole] = useState('student');
  const { busy, error, run } = useAction();
  const dialog = React.useRef(null);
  function openAuth(create) {
    setRegister(create);
    dialog.current.showModal();
  }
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
    <main className="landing">
      <header className="landing-nav"><div className="brand"><Mark/><span>LabSubmission<small>TRACKER</small></span></div>
        <div className="studio-nav-actions"><button className="nav-sign" onClick={() => openAuth(false)}>Sign in</button><button className="primary" onClick={() => openAuth(true)}>Create account</button></div></header>
      <div className="studio-page"><Studio/><PracticalLibrary/><details className="studio-tour"><summary>Try the instructor review walkthrough</summary><Walkthrough/></details></div>
      <dialog aria-label={register ? "Create an account" : "Sign in"} ref={dialog} className="auth-dialog"><button className="dialog-close" aria-label="Close sign-in form" onClick={() => dialog.current.close()}><X size={19}/></button>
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

        </div>
      </dialog>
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
  const pending = instructor
    ? work.filter(item => item.attempts.some(attempt => !attempt.feedback))
    : work.filter(item => ['Revision requested', 'To do'].includes(statusOf(item)));
  const next = [...pending].sort((a,b) => a.dueDate.localeCompare(b.dueDate))[0];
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
        {!creating && !active && !loading && !work.length && <Studio/>}
        {!creating && !active && next && <section className="next-lab"><div><small>{instructor ? 'Awaiting your feedback' : 'Next practical'}</small><h2>{next.title}</h2><p>{next.course} · Due {dateLabel(next.dueDate)}</p></div>
          <button className="secondary" onClick={() => setSelected(next._id)}>{instructor ? 'Review work' : 'Open practical'}</button></section>}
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
