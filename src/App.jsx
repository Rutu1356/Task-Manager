import React, { useEffect, useMemo, useState } from 'react';
import {
  Activity, CalendarDays, Check, CheckCheck, ChevronDown, Circle,
  ClipboardList, Clock3, Flag, LayoutDashboard, ListTodo, Plus,
  Search, Settings2, SlidersHorizontal, Sparkles, Tag, Trash2,
  X, Pencil, Menu, ArrowUpRight
} from 'lucide-react';

const CATEGORIES = ['Work', 'Personal', 'Study', 'Health', 'Other'];
const SEED = [
  { id: 1, title: 'Plan the week ahead', description: 'Choose the three most important outcomes for this week.', category: 'Personal', priority: 'High', dueDate: todayOffset(0), completed: false, createdAt: Date.now() },
  { id: 2, title: 'Review project proposal', description: 'Check the scope, timeline, and final budget notes.', category: 'Work', priority: 'High', dueDate: todayOffset(1), completed: false, createdAt: Date.now() - 1000 },
  { id: 3, title: 'Read for 20 minutes', description: 'A little progress is still progress.', category: 'Study', priority: 'Low', dueDate: todayOffset(2), completed: true, createdAt: Date.now() - 2000 },
];

function todayOffset(days) {
  const d = new Date();
  d.setDate(d.getDate() + days);
  return `${d.getFullYear()}-${String(d.getMonth()+1).padStart(2,'0')}-${String(d.getDate()).padStart(2,'0')}`;
}
const dateLabel = (value) => {
  if (!value) return 'No due date';
  const d = new Date(`${value}T12:00:00`);
  const today = todayOffset(0);
  const tomorrow = todayOffset(1);
  if (value === today) return 'Today';
  if (value === tomorrow) return 'Tomorrow';
  return d.toLocaleDateString(undefined, { month: 'short', day: 'numeric' });
};
const uid = () => `${Date.now()}-${Math.random().toString(36).slice(2,8)}`;

function readTasks() {
  try {
    const saved = localStorage.getItem('taskflow-tasks-v1');
    return saved ? JSON.parse(saved) : SEED;
  } catch { return SEED; }
}

function App() {
  const [tasks, setTasks] = useState(readTasks);
  const [activeView, setActiveView] = useState('all');
  const [categoryFilter, setCategoryFilter] = useState('All');
  const [search, setSearch] = useState('');
  const [showForm, setShowForm] = useState(false);
  const [editing, setEditing] = useState(null);
  const [mobileNav, setMobileNav] = useState(false);
  const [form, setForm] = useState(emptyForm());

  function emptyForm() {
    return { title: '', description: '', category: 'Work', priority: 'Medium', dueDate: todayOffset(0) };
  }

  useEffect(() => {
    localStorage.setItem('taskflow-tasks-v1', JSON.stringify(tasks));
  }, [tasks]);

  const today = todayOffset(0);
  const activeTasks = tasks.filter(t => !t.completed);
  const completed = tasks.filter(t => t.completed);
  const dueToday = activeTasks.filter(t => t.dueDate === today);
  const overdue = activeTasks.filter(t => t.dueDate && t.dueDate < today);
  const progress = tasks.length ? Math.round(completed.length / tasks.length * 100) : 0;

  const visibleTasks = useMemo(() => {
    return tasks.filter(task => {
      const q = search.trim().toLowerCase();
      const matchesSearch = !q || `${task.title} ${task.description} ${task.category}`.toLowerCase().includes(q);
      const matchesCategory = categoryFilter === 'All' || task.category === categoryFilter;
      let matchesView = true;
      if (activeView === 'today') matchesView = !task.completed && task.dueDate === today;
      if (activeView === 'upcoming') matchesView = !task.completed && task.dueDate && task.dueDate > today;
      if (activeView === 'completed') matchesView = task.completed;
      if (activeView === 'all') matchesView = !task.completed;
      return matchesSearch && matchesCategory && matchesView;
    }).sort((a,b) => {
      if (a.completed !== b.completed) return Number(a.completed) - Number(b.completed);
      if (!a.dueDate) return 1;
      if (!b.dueDate) return -1;
      return a.dueDate.localeCompare(b.dueDate);
    });
  }, [tasks, search, categoryFilter, activeView, today]);

  function openNew() {
    setEditing(null); setForm(emptyForm()); setShowForm(true);
  }
  function openEdit(task) {
    setEditing(task.id);
    setForm({ title: task.title, description: task.description || '', category: task.category, priority: task.priority, dueDate: task.dueDate || '' });
    setShowForm(true);
  }
  function saveTask(e) {
    e.preventDefault();
    if (!form.title.trim()) return;
    if (editing) {
      setTasks(prev => prev.map(t => t.id === editing ? { ...t, ...form, title: form.title.trim() } : t));
    } else {
      setTasks(prev => [{ ...form, id: uid(), title: form.title.trim(), completed: false, createdAt: Date.now() }, ...prev]);
      setActiveView('all');
    }
    setShowForm(false); setEditing(null); setForm(emptyForm());
  }
  function toggleTask(id) {
    setTasks(prev => prev.map(t => t.id === id ? { ...t, completed: !t.completed } : t));
  }
  function deleteTask(id) {
    setTasks(prev => prev.filter(t => t.id !== id));
  }
  function setView(view) {
    setActiveView(view); setCategoryFilter('All'); setMobileNav(false);
  }

  const heading = activeView === 'today' ? 'Today' : activeView === 'upcoming' ? 'Upcoming' : activeView === 'completed' ? 'Completed tasks' : 'My tasks';
  const subtitle = activeView === 'today' ? 'A clear plan for the day, one step at a time.' : activeView === 'upcoming' ? 'See what is coming up next.' : activeView === 'completed' ? 'Look at everything you have accomplished.' : 'Keep your priorities close and your day in focus.';

  return (
    <div className="app-shell">
      <aside className={`sidebar ${mobileNav ? 'sidebar-open' : ''}`} aria-label="Main navigation">
        <div className="brand">
          <div className="brand-mark"><CheckCheck size={22} strokeWidth={2.6}/></div>
          <span>taskflow<span className="brand-dot">.</span></span>
          <button className="icon-button mobile-close" onClick={() => setMobileNav(false)} aria-label="Close navigation"><X size={20}/></button>
        </div>
        <div className="workspace-label">WORKSPACE</div>
        <nav className="nav-list">
          <button className={`nav-item ${activeView === 'all' ? 'selected' : ''}`} onClick={() => setView('all')}>
            <LayoutDashboard size={19}/><span>My tasks</span><span className="nav-count">{activeTasks.length}</span>
          </button>
          <button className={`nav-item ${activeView === 'today' ? 'selected' : ''}`} onClick={() => setView('today')}>
            <CalendarDays size={19}/><span>Today</span><span className="nav-count">{dueToday.length}</span>
          </button>
          <button className={`nav-item ${activeView === 'upcoming' ? 'selected' : ''}`} onClick={() => setView('upcoming')}>
            <Clock3 size={19}/><span>Upcoming</span>
          </button>
          <button className={`nav-item ${activeView === 'completed' ? 'selected' : ''}`} onClick={() => setView('completed')}>
            <CheckCircleIcon/><span>Completed</span><span className="nav-count">{completed.length}</span>
          </button>
        </nav>
        <div className="side-divider"/>
        <div className="workspace-label category-heading"><span>YOUR CATEGORIES</span><Tag size={14}/></div>
        <nav className="nav-list category-list">
          {CATEGORIES.map((cat, i) => (
            <button key={cat} className={`nav-item category-item ${categoryFilter === cat ? 'selected' : ''}`} onClick={() => { setCategoryFilter(categoryFilter === cat ? 'All' : cat); setActiveView('all'); setMobileNav(false); }}>
              <span className={`category-dot dot-${i}`}/><span>{cat}</span>
            </button>
          ))}
        </nav>
        <div className="sidebar-bottom">
          <div className="quote-card">
            <div className="quote-icon"><Sparkles size={16}/></div>
            <p>Small steps every day add up to big change.</p>
            <span>KEEP GOING</span>
          </div>
          <div className="profile-row">
            <div className="avatar">Y</div>
            <div className="profile-text"><strong>Your workspace</strong><span>Personal account</span></div>
            <Settings2 size={17} className="profile-settings"/>
          </div>
        </div>
      </aside>

      {mobileNav && <button className="mobile-scrim" aria-label="Close menu" onClick={() => setMobileNav(false)}/>}

      <main className="main-content">
        <header className="topbar">
          <button className="icon-button mobile-menu" onClick={() => setMobileNav(true)} aria-label="Open navigation"><Menu size={21}/></button>
          <div className="breadcrumb"><span>Workspace</span><span className="crumb-slash">/</span><strong>{heading}</strong></div>
          <div className="topbar-right">
            <div className="date-chip"><CalendarDays size={16}/>{new Date().toLocaleDateString(undefined, { weekday: 'short', month: 'short', day: 'numeric' })}</div>
            <div className="avatar top-avatar" aria-label="Your profile">Y</div>
          </div>
        </header>

        <div className="content-wrap">
          <section className="welcome-row">
            <div>
              <div className="eyebrow"><span className="eyebrow-line"/> YOUR SPACE, YOUR PACE</div>
              <h1>{heading}<span className="heading-period">.</span></h1>
              <p className="page-subtitle">{subtitle}</p>
            </div>
            <button className="primary-button add-task-top" onClick={openNew}><Plus size={19} strokeWidth={2.5}/> Add a task</button>
          </section>

          <section className="stats-grid" aria-label="Task summary">
            <div className="stat-card stat-main">
              <div className="stat-top"><span>Open tasks</span><span className="stat-icon purple"><ListTodo size={18}/></span></div>
              <div className="stat-value">{activeTasks.length}<span className="stat-unit">tasks</span></div>
              <div className="stat-foot"><span className="stat-dot purple-dot"/> Ready when you are</div>
            </div>
            <div className="stat-card">
              <div className="stat-top"><span>Due today</span><span className="stat-icon orange"><CalendarDays size={18}/></span></div>
              <div className="stat-value">{dueToday.length}<span className="stat-unit">tasks</span></div>
              <div className="stat-foot"><span className="stat-dot orange-dot"/> Make today count</div>
            </div>
            <div className="stat-card">
              <div className="stat-top"><span>Overdue</span><span className="stat-icon red"><Flag size={18}/></span></div>
              <div className="stat-value">{overdue.length}<span className="stat-unit">tasks</span></div>
              <div className="stat-foot"><span className="stat-dot red-dot"/> Needs your attention</div>
            </div>
            <div className="stat-card progress-card">
              <div className="stat-top"><span>Overall progress</span><span className="stat-icon green"><Activity size={18}/></span></div>
              <div className="stat-value">{progress}<span className="stat-unit">%</span></div>
              <div className="progress-track"><div className="progress-fill" style={{width: `${progress}%`}}/></div>
              <div className="stat-foot">{completed.length} of {tasks.length} completed</div>
            </div>
          </section>

          <section className="task-panel">
            <div className="panel-header">
              <div>
                <h2>Task list <span className="task-total">{visibleTasks.length}</span></h2>
                <p>Focus on what matters most.</p>
              </div>
              <button className="secondary-button panel-add" onClick={openNew}><Plus size={17}/> New task</button>
            </div>
            <div className="toolbar">
              <label className="search-box">
                <Search size={18}/>
                <input value={search} onChange={e => setSearch(e.target.value)} placeholder="Search your tasks..." aria-label="Search tasks"/>
                {search && <button className="clear-search" onClick={() => setSearch('')} aria-label="Clear search"><X size={15}/></button>}
              </label>
              <div className="filter-control">
                <SlidersHorizontal size={16}/>
                <label className="sr-only" htmlFor="category-filter">Filter by category</label>
                <select id="category-filter" value={categoryFilter} onChange={e => setCategoryFilter(e.target.value)}>
                  <option value="All">All categories</option>
                  {CATEGORIES.map(c => <option key={c}>{c}</option>)}
                </select>
                <ChevronDown size={15} className="select-chevron"/>
              </div>
            </div>

            <div className="task-list">
              {visibleTasks.length === 0 ? (
                <div className="empty-state">
                  <div className="empty-illustration"><ClipboardList size={29}/></div>
                  <h3>{search ? 'No matching tasks' : activeView === 'completed' ? 'Nothing completed just yet' : 'You have a little breathing room'}</h3>
                  <p>{search ? 'Try another search term or clear your search.' : 'Add a task when something important comes to mind.'}</p>
                  {!search && activeView !== 'completed' && <button className="secondary-button" onClick={openNew}><Plus size={16}/> Create your first task</button>}
                  {search && <button className="text-button" onClick={() => setSearch('')}>Clear search</button>}
                </div>
              ) : visibleTasks.map(task => (
                <article className={`task-row ${task.completed ? 'task-completed' : ''}`} key={task.id}>
                  <button className={`complete-button ${task.completed ? 'is-complete' : ''}`} onClick={() => toggleTask(task.id)} aria-label={task.completed ? `Mark ${task.title} as incomplete` : `Complete ${task.title}`}>
                    {task.completed ? <Check size={15} strokeWidth={3}/> : <span/>}
                  </button>
                  <div className="task-copy">
                    <div className="task-title-line"><h3>{task.title}</h3>{task.priority === 'High' && <span className="priority-label"><span/> High priority</span>}</div>
                    {task.description && <p className="task-description">{task.description}</p>}
                    <div className="task-meta">
                      <span className={`category-pill category-${task.category.toLowerCase()}`}><span/> {task.category}</span>
                      <span className={`due-label ${!task.completed && task.dueDate && task.dueDate < today ? 'is-overdue' : ''}`}><CalendarDays size={14}/>{dateLabel(task.dueDate)}{!task.completed && task.dueDate && task.dueDate < today ? ' · Overdue' : ''}</span>
                      <span className={`priority-text priority-${task.priority.toLowerCase()}`}><Flag size={13}/>{task.priority}</span>
                    </div>
                  </div>
                  <div className="task-actions">
                    <button className="icon-button action-button" onClick={() => openEdit(task)} aria-label={`Edit ${task.title}`}><Pencil size={16}/></button>
                    <button className="icon-button action-button delete-action" onClick={() => deleteTask(task.id)} aria-label={`Delete ${task.title}`}><Trash2 size={16}/></button>
                  </div>
                </article>
              ))}
            </div>
            <div className="list-footer">
              <span>Showing <strong>{visibleTasks.length}</strong> of <strong>{tasks.length}</strong> tasks</span>
              <span className="footer-note"><span className="footer-check"><Check size={11}/></span> Progress, not perfection.</span>
            </div>
          </section>
          <footer className="page-footer">Made for clear minds and meaningful progress <span>✦</span></footer>
        </div>
      </main>

      {showForm && (
        <div className="modal-backdrop" role="presentation" onMouseDown={e => { if (e.target === e.currentTarget) setShowForm(false); }}>
          <section className="task-modal" role="dialog" aria-modal="true" aria-labelledby="modal-title">
            <div className="modal-heading">
              <div><div className="modal-kicker">{editing ? 'MAKE AN UPDATE' : 'A NEW BEGINNING'}</div><h2 id="modal-title">{editing ? 'Edit task' : 'Create a task'}</h2><p>Give your next step a name.</p></div>
              <button className="icon-button modal-close" onClick={() => setShowForm(false)} aria-label="Close dialog"><X size={20}/></button>
            </div>
            <form onSubmit={saveTask}>
              <div className="form-field">
                <label htmlFor="task-title">Task name <span className="required">*</span></label>
                <input id="task-title" autoFocus required maxLength={100} placeholder="e.g. Prepare presentation" value={form.title} onChange={e => setForm({...form, title: e.target.value})}/>
              </div>
              <div className="form-field">
                <label htmlFor="task-description">Description <span className="optional">OPTIONAL</span></label>
                <textarea id="task-description" rows="3" maxLength={300} placeholder="Add a few helpful details..." value={form.description} onChange={e => setForm({...form, description: e.target.value})}/>
              </div>
              <div className="form-two-col">
                <div className="form-field">
                  <label htmlFor="task-category">Category</label>
                  <select id="task-category" value={form.category} onChange={e => setForm({...form, category: e.target.value})}>{CATEGORIES.map(c => <option key={c}>{c}</option>)}</select>
                </div>
                <div className="form-field">
                  <label htmlFor="task-priority">Priority</label>
                  <select id="task-priority" value={form.priority} onChange={e => setForm({...form, priority: e.target.value})}><option>Low</option><option>Medium</option><option>High</option></select>
                </div>
              </div>
              <div className="form-field">
                <label htmlFor="task-date">Due date</label>
                <input id="task-date" type="date" value={form.dueDate} onChange={e => setForm({...form, dueDate: e.target.value})}/>
              </div>
              <div className="modal-actions">
                <button type="button" className="cancel-button" onClick={() => setShowForm(false)}>Cancel</button>
                <button type="submit" className="primary-button"><Check size={17}/>{editing ? 'Save changes' : 'Create task'}</button>
              </div>
            </form>
          </section>
        </div>
      )}
    </div>
  );
}

function CheckCircleIcon() {
  return <span className="nav-check-icon"><Check size={12}/></span>;
}

export default App;
