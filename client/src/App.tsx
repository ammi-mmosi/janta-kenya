import { useEffect, useState } from 'react';
import { BookOpen, GraduationCap, MapPin, Search, Target, ArrowRight, Menu, X } from 'lucide-react';
import './App.css';

const API = import.meta.env.VITE_API_URL || 'http://localhost:3000/api';

type Course = { id: string; title: string; titleSw?: string; category: string; level: string; description: string; durationHours: number };
type Opportunity = { id: string; title: string; company: string; location: string; type: string; description: string; salary?: string; matchScore?: number };

const fallbackCourses: Course[] = [
  { id: 'course-digital-marketing', title: 'Digital Marketing Foundations', titleSw: 'Misingi ya Masoko ya Kidijitali', category: 'Digital Marketing', level: 'Beginner', description: 'Build practical campaigns, measure audiences, and grow brands online.', durationHours: 12 },
  { id: 'course-data-entry', title: 'Data Entry & Productivity', titleSw: 'Uingizaji wa Data', category: 'Data Entry', level: 'Beginner', description: 'Master spreadsheets, accuracy, and workplace productivity tools.', durationHours: 8 },
  { id: 'course-web', title: 'Web Development Essentials', titleSw: 'Misingi ya Utengenezaji wa Tovuti', category: 'Programming', level: 'Intermediate', description: 'Create accessible, responsive websites using modern web technologies.', durationHours: 24 },
  { id: 'course-entrepreneurship', title: 'Digital Entrepreneurship', titleSw: 'Ujasiriamali wa Kidijitali', category: 'Entrepreneurship', level: 'Beginner', description: 'Turn digital skills into a sustainable small business.', durationHours: 10 },
];

const fallbackOpportunities: Opportunity[] = [
  { id: 'opportunity-frontend', title: 'Junior Frontend Developer', company: 'Savannah Labs', location: 'Nairobi', type: 'INTERNSHIP', description: 'Build accessible React interfaces with an experienced product team.', salary: 'KES 35,000', matchScore: 86 },
  { id: 'opportunity-marketing', title: 'Digital Marketing Assistant', company: 'Pamoja Digital', location: 'Mombasa', type: 'JOB', description: 'Plan campaigns and report on digital channel performance.', salary: 'KES 28,000', matchScore: 72 },
  { id: 'opportunity-data', title: 'Remote Data Quality Intern', company: 'Nakuru Analytics', location: 'Remote Kenya', type: 'INTERNSHIP', description: 'Clean and validate datasets for community impact projects.', salary: 'KES 20,000', matchScore: 68 },
];

function App() {
  const [page, setPage] = useState<'home' | 'courses' | 'opportunities' | 'dashboard' | 'login'>('home');
  const [menuOpen, setMenuOpen] = useState(false);
  const [courses, setCourses] = useState<Course[]>(fallbackCourses);
  const [opportunities, setOpportunities] = useState<Opportunity[]>(fallbackOpportunities);
  const [query, setQuery] = useState('');
  const [language, setLanguage] = useState<'en' | 'sw'>('en');
  const [token, setToken] = useState(localStorage.getItem('janta-token') || '');
  const [notice, setNotice] = useState('');

  useEffect(() => {
    fetch(`${API}/courses`).then(r => r.ok ? r.json() : []).then(data => data.length && setCourses(data)).catch(() => {});
  }, []);

  function navigate(next: typeof page) {
    setPage(next);
    setMenuOpen(false);
    window.scrollTo({ top: 0, behavior: 'smooth' });
  }

  async function login(form: React.FormEvent<HTMLFormElement>) {
    form.preventDefault();
    const data = new FormData(form.currentTarget);
    try {
      const response = await fetch(`${API}/auth/login`, { method: 'POST', headers: { 'Content-Type': 'application/json' }, body: JSON.stringify({ phone: data.get('phone'), password: data.get('password') }) });
      if (!response.ok) throw new Error();
      const result = await response.json();
      localStorage.setItem('janta-token', result.accessToken);
      setToken(result.accessToken);
      navigate('dashboard');
    } catch {
      setNotice('Demo mode: use +254700000001 and Janta123!');
    }
  }

  async function loadOpportunities() {
    if (token) {
      try {
        const response = await fetch(`${API}/opportunities`, { headers: { Authorization: `Bearer ${token}` } });
        if (response.ok) setOpportunities(await response.json());
      } catch {}
    }
  }

  useEffect(() => { if (page === 'opportunities') loadOpportunities(); }, [page]);

  const visibleCourses = courses.filter(course => `${course.title} ${course.category}`.toLowerCase().includes(query.toLowerCase()));

  return (
    <div className="app">
      <header className="nav">
        <button className="brand" onClick={() => navigate('home')} aria-label="Janta home">
          <span className="brand-mark"><Target size={23} /></span>
          <span>Janta<span className="brand-dot">.</span></span>
        </button>
        <nav className={menuOpen ? 'nav-links open' : 'nav-links'}>
          <button onClick={() => navigate('courses')}>Learn</button>
          <button onClick={() => navigate('opportunities')}>Opportunities</button>
          <button onClick={() => navigate('dashboard')}>Community</button>
        </nav>
        <div className="nav-actions">
          <button className="language" onClick={() => setLanguage(language === 'en' ? 'sw' : 'en')}>{language === 'en' ? 'EN' : 'SW'}</button>
          <button className="sign-in" onClick={() => navigate(token ? 'dashboard' : 'login')}>{token ? 'My account' : 'Sign in'}</button>
          <button className="menu-button" onClick={() => setMenuOpen(!menuOpen)}>{menuOpen ? <X /> : <Menu />}</button>
        </div>
      </header>

      {page === 'home' && (
        <>
          <main>
            <section className="hero">
              <div className="hero-copy">
                <div className="eyebrow"><span /> Career growth, reimagined</div>
                <h1>Build skills.<br/><em>Unlock opportunity.</em></h1>
                <p>Learn practical digital skills, find verified opportunities, and connect with mentors shaping Kenya's future.</p>
                <div className="hero-buttons">
                  <button className="primary" onClick={() => navigate('courses')}>Explore courses <ArrowRight size={18} /></button>
                  <button className="secondary" onClick={() => navigate('opportunities')}>Find opportunities</button>
                </div>
                <div className="trust-row">
                  <div className="avatars"><span>AM</span><span>JW</span><span>KO</span></div>
                  <div><strong>12,000+</strong><small>young professionals growing</small></div>
                </div>
              </div>
              <div className="hero-visual">
                <div className="visual-grid" />
                <div className="path-card">
                  <div className="path-head"><div><small>YOUR LEARNING PATH</small><strong>Frontend Developer</strong></div><span>68%</span></div>
                  <div className="progress"><div /></div>
                  <div className="skill-row"><span className="skill-icon coral"><GraduationCap /></span><div><strong>React Fundamentals</strong><small>In progress · 4 of 6 lessons</small></div></div>
                  <div className="skill-row"><span className="skill-icon yellow"><Target /></span><div><strong>Portfolio Project</strong><small>Unlock at 80% progress</small></div></div>
                </div>
                <div className="match-card"><span className="match-score">86%</span><div><small>JOB MATCH</small><strong>Junior Developer</strong></div></div>
                <div className="mentor-card"><div className="mentor-photo">MN</div><div><small>MENTOR SESSION</small><strong>Career with Mary</strong></div><span>Today, 4PM</span></div>
              </div>
            </section>

            <section className="stats">
              <div><strong>25+</strong><span>Practical courses</span></div>
              <div><strong>500+</strong><span>Verified opportunities</span></div>
              <div><strong>150+</strong><span>Industry mentors</span></div>
              <div><strong>60%</strong><span>Course completion</span></div>
            </section>
          </main>
        </>
      )}

      {page === 'courses' && (
        <main className="page-shell">
          <div className="page-heading"><div><span className="eyebrow-text">LEARN</span><h1>Find your next skill</h1></div><button className="primary" onClick={() => navigate('dashboard')}>My learning</button></div>
          <div className="searchbar"><Search size={20}/><input value={query} onChange={e => setQuery(e.target.value)} placeholder="Search courses or categories" /></div>
          <div className="course-grid">
            {visibleCourses.map((course, i) => (
              <article className="course-card" key={course.id}>
                <div className={`course-art art-${i % 4}`}><BookOpen /><span>{course.category}</span></div>
                <div className="course-body"><div className="meta"><span>{course.level}</span><span>{course.durationHours} hours</span></div><h3>{language === 'sw' && course.titleSw ? course.titleSw : course.title}</h3><p>{course.description}</p><button onClick={() => navigate(token ? 'dashboard' : 'login')}>View course <ArrowRight size={16}/></button></div>
              </article>
            ))}
          </div>
        </main>
      )}

      {page === 'opportunities' && (
        <main className="page-shell">
          <div className="page-heading"><div><span className="eyebrow-text">OPPORTUNITIES</span><h1>Made for your skills</h1></div></div>
          <div className="opportunity-grid">
            {opportunities.map(opportunity => (
              <article className="opportunity-card" key={opportunity.id}>
                <div className="company-logo">{opportunity.company.slice(0, 2).toUpperCase()}</div>
                <div className="opportunity-main"><span className="type">{opportunity.type}</span><h3>{opportunity.title}</h3><strong>{opportunity.company}</strong><div className="location"><MapPin size={15}/>{opportunity.location}</div></div>
                <div className="opportunity-side"><span className="match">{opportunity.matchScore || 80}% match</span><strong>{opportunity.salary}</strong><button onClick={() => navigate(token ? 'dashboard' : 'login')}>Apply</button></div>
              </article>
            ))}
          </div>
        </main>
      )}

      {page === 'dashboard' && (
        <main className="page-shell">
          <div className="dashboard-head"><div><span>MONDAY, 4 AUGUST</span><h1>Karibu, Amina</h1></div><div className="profile-chip">AW</div></div>
          <div className="dashboard-grid">
            <section className="dashboard-main">
              <div className="section-title"><h2>Continue learning</h2><button onClick={() => navigate('courses')}>View all</button></div>
              <div className="learning-card"><div className="learning-icon"><BookOpen /></div><div><small>WEB DEVELOPMENT</small><h3>Web Development Essentials</h3><div className="progress slim"><div style={{ width: '68%' }}/></div><span>68% complete</span></div><button className="primary" onClick={() => setNotice('Progress saved!')}>Continue <ArrowRight size={17}/></button></div>
              <div className="section-title"><h2>Recommended for you</h2></div>
              <div className="recommendations">{opportunities.slice(0, 2).map(op => <div className="recommendation" key={op.id}><div className="company-logo">{op.company.slice(0, 2)}</div><div><strong>{op.title}</strong><small>{op.company} · {op.location}</small></div><span>{op.matchScore || 80}%</span></div>)}</div>
            </section>
            <aside className="dashboard-aside">
              <div className="readiness"><small>CAREER READINESS</small><div className="ring"><strong>68%</strong></div><p>Your profile is strong. Complete 2 more courses to improve your match score.</p></div>
              <div className="mentor-panel"><div className="section-title"><h2>Upcoming</h2></div><div className="mentor-mini"><div className="mentor-photo">MN</div><div><strong>Mentor check-in</strong><small>Wed, 10:30 AM</small></div></div></div>
            </aside>
          </div>
        </main>
      )}

      {page === 'login' && (
        <main className="auth-shell">
          <section className="auth-panel"><span className="brand-mark"><Target size={23}/></span><h1>Welcome back</h1><p>Continue building your future.</p>
            <form onSubmit={login}><label>Phone number<input name="phone" defaultValue="+254700000001" required /></label><label>Password<input name="password" type="password" defaultValue="Janta123!" required /></label><button className="primary">Sign in <ArrowRight size={18}/></button></form>
            {notice && <div className="notice">{notice}</div>}<button className="text-link" onClick={() => setNotice('Registration is available through the API demo endpoint.')}>Create a new account</button>
          </section>
        </main>
      )}

      {notice && page !== 'login' && <button className="toast" onClick={() => setNotice('')}>{notice}</button>}
    </div>
  );
}

export default App;
