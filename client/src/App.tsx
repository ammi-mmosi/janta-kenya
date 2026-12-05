import { useEffect, useState } from 'react';
import { BookOpen, GraduationCap, MapPin, Search, Target, ArrowRight, Menu, X } from 'lucide-react';
import { apiRequest } from './api.js';
import { courseVideos } from './courseVideos.js';
import { completedCourseUnits, courseCatalogIds, courseVideoCounts, getCourseUnitCount, type CourseContentResponse, type CourseModule, type CourseVideo } from './courseContent.js';
import { opportunityResources } from './opportunityResources.js';
import './App.css';
import './theme.css';

type Page = 'home' | 'courses' | 'course' | 'opportunities' | 'dashboard' | 'login';
type Course = { id: string; title: string; titleSw?: string; category: string; level: string; description: string; durationHours: number; isFree: boolean };
type Opportunity = { id: string; title: string; company: string; location: string; type: string; description: string; skills: string[]; salary?: string; matchScore?: number; sourceName?: string; sourceUrl?: string; postedAt?: string | null; sourceCheckedAt?: string | null; expiresAt?: string | null };
type UserProfile = { id: string; phone: string; email?: string; name: string; age: number; location: string; careerGoal?: string; skills: string[]; role: string };
type Enrollment = { id: string; courseId: string; progress: number; completed: boolean; course: Course };
type Application = { id: string; opportunityId: string; status: string; coverLetter?: string; opportunity: Opportunity };
type AuthResponse = { accessToken?: string; user?: UserProfile };
type QuizSubmissionResponse = { passed: boolean; correctAnswers: number; total: number; enrollment: Enrollment };
type CourseContentState = { requestKey: string; modules: CourseModule[]; videos: CourseVideo[]; error: string };

function errorMessage(error: unknown): string {
  return error instanceof Error ? error.message : 'Something went wrong. Please try again.';
}

function formatDate(value?: string | null): string | undefined {
  if (!value) return undefined;
  const date = new Date(value);
  return Number.isNaN(date.getTime()) ? undefined : date.toLocaleDateString('en-KE', { day: 'numeric', month: 'short', year: 'numeric' });
}

function App() {
  const [page, setPage] = useState<Page>('home');
  const [menuOpen, setMenuOpen] = useState(false);
  const [courses, setCourses] = useState<Course[]>([]);
  const [coursesLoading, setCoursesLoading] = useState(true);
  const [coursesError, setCoursesError] = useState('');
  const [opportunities, setOpportunities] = useState<Opportunity[]>([]);
  const [opportunitiesLoading, setOpportunitiesLoading] = useState(true);
  const [opportunitiesError, setOpportunitiesError] = useState('');
  const [matchingError, setMatchingError] = useState('');
  const [matchRefresh, setMatchRefresh] = useState(0);
  const [enrollments, setEnrollments] = useState<Enrollment[]>([]);
  const [applications, setApplications] = useState<Application[]>([]);
  const [profile, setProfile] = useState<UserProfile | null>(null);
  const [dashboardLoading, setDashboardLoading] = useState(() => Boolean(localStorage.getItem('janta-token')));
  const [dashboardError, setDashboardError] = useState('');
  const [selectedCourse, setSelectedCourse] = useState<Course | null>(null);
  const [courseContentState, setCourseContentState] = useState<CourseContentState>({ requestKey: '', modules: [], videos: [], error: '' });
  const [courseActionError, setCourseActionError] = useState('');
  const [courseProgressSaving, setCourseProgressSaving] = useState(false);
  const [quizAnswers, setQuizAnswers] = useState<Record<string, Record<number, number>>>({});
  const [quizFeedback, setQuizFeedback] = useState<Record<string, string>>({});
  const [profileEditing, setProfileEditing] = useState(false);
  const [profileSaving, setProfileSaving] = useState(false);
  const [profileDraft, setProfileDraft] = useState({ name: '', location: '', careerGoal: '', skills: '' });
  const [query, setQuery] = useState('');
  const [opportunityQuery, setOpportunityQuery] = useState('');
  const [language, setLanguage] = useState<'en' | 'sw'>('en');
  const [token, setToken] = useState(() => localStorage.getItem('janta-token') || '');
  const [notice, setNotice] = useState('');
  const [authMode, setAuthMode] = useState<'login' | 'register'>('login');
  const [authError, setAuthError] = useState('');
  const selectedCourseId = selectedCourse?.id;
  const selectedCourseIsCurated = Boolean(selectedCourseId && courseCatalogIds.includes(selectedCourseId));
  const selectedCourseEnrolled = selectedCourse ? enrollments.some(item => item.courseId === selectedCourse.id) : false;
  const courseContentRequestKey = selectedCourseIsCurated && selectedCourseId
    ? `${selectedCourseId}:${selectedCourseEnrolled ? token : 'preview'}`
    : '';
  const courseContentMatchesCurrent = Boolean(courseContentRequestKey && courseContentState.requestKey === courseContentRequestKey);
  const courseModules = courseContentMatchesCurrent ? courseContentState.modules : [];
  const selectedCourseVideos = courseContentMatchesCurrent ? courseContentState.videos : [];
  const courseContentLoading = selectedCourseIsCurated && !courseContentMatchesCurrent;
  const courseContentError = courseContentMatchesCurrent ? courseContentState.error : '';

  useEffect(() => {
    let active = true;
    void apiRequest<Course[]>('/courses')
      .then(data => { if (active) setCourses(data); })
      .catch(error => { if (active) setCoursesError(errorMessage(error)); })
      .finally(() => { if (active) setCoursesLoading(false); });
    return () => { active = false; };
  }, []);

  useEffect(() => {
    let active = true;
    void apiRequest<Opportunity[]>('/opportunities/public')
      .then(data => { if (active) setOpportunities(data); })
      .catch(error => { if (active) setOpportunitiesError(errorMessage(error)); })
      .finally(() => { if (active) setOpportunitiesLoading(false); });

    if (token) {
      void apiRequest<Opportunity[]>('/opportunities', { token })
        .then(matches => {
          if (!active) return;
          setMatchingError('');
          const scores = new Map(matches.map(item => [item.id, item.matchScore]));
          setOpportunities(current => current.map(item => {
            const matchScore = scores.get(item.id);
            return matchScore === undefined ? item : { ...item, matchScore };
          }));
        })
        .catch(error => { if (active) setMatchingError(errorMessage(error)); });
    }

    return () => { active = false; };
  }, [token, matchRefresh]);

  useEffect(() => {
    if (!token) return;
    let active = true;
    void Promise.all([
      apiRequest<UserProfile>('/auth/me', { token }),
      apiRequest<Enrollment[]>('/enrollments', { token }),
      apiRequest<Application[]>('/applications', { token }),
    ])
      .then(([user, userEnrollments, userApplications]) => {
        if (!active) return;
        setProfile(user);
        setEnrollments(userEnrollments);
        setApplications(userApplications);
        setDashboardError('');
      })
      .catch(error => { if (active) setDashboardError(errorMessage(error)); })
      .finally(() => { if (active) setDashboardLoading(false); });
    return () => { active = false; };
  }, [token]);

  useEffect(() => {
    if (page !== 'course' || !selectedCourseId || !selectedCourseIsCurated) return;
    let active = true;
    const path = `/courses/${encodeURIComponent(selectedCourseId)}/${selectedCourseEnrolled ? 'content' : 'preview'}`;
    void apiRequest<CourseContentResponse>(path, selectedCourseEnrolled ? { token } : {})
      .then(data => {
        if (!active) return;
        setCourseContentState({ requestKey: courseContentRequestKey, modules: data.modules, videos: data.videos, error: '' });
      })
      .catch(error => {
        if (active) setCourseContentState({ requestKey: courseContentRequestKey, modules: [], videos: [], error: errorMessage(error) });
      });
    return () => { active = false; };
  }, [page, selectedCourseId, selectedCourseIsCurated, selectedCourseEnrolled, token, courseContentRequestKey]);

  function navigate(next: typeof page) {
    setPage(next);
    setMenuOpen(false);
    window.scrollTo({ top: 0, behavior: 'smooth' });
  }

  async function authenticate(form: React.FormEvent<HTMLFormElement>) {
    form.preventDefault();
    setAuthError('');
    const data = new FormData(form.currentTarget);
    const registering = authMode === 'register';
    const phone = String(data.get('phone') ?? '').trim();
    const password = String(data.get('password') ?? '');
    if (registering && password !== String(data.get('confirmPassword') ?? '')) {
      setAuthError('Passwords do not match.');
      return;
    }

    const payload = registering
      ? {
          phone,
          password,
          name: String(data.get('name') ?? '').trim(),
          age: Number(data.get('age')),
          location: String(data.get('location') ?? '').trim(),
        }
      : { phone, password };

    try {
      const result = await apiRequest<AuthResponse>(`/auth/${registering ? 'register' : 'login'}`, {
        method: 'POST',
        body: payload,
      });
      if (!result.accessToken) throw new Error('The API did not return an access token.');
      localStorage.setItem('janta-token', result.accessToken);
      setToken(result.accessToken);
      setDashboardLoading(true);
      if (result.user) setProfile(result.user);
      navigate(selectedCourse ? 'course' : 'dashboard');
    } catch (error) {
      setAuthError(errorMessage(error));
    }
  }

  function requireSignIn(message: string) {
    setAuthMode('login');
    setAuthError(message);
    navigate('login');
  }

  function openCourse(course: Course) {
    setSelectedCourse(course);
    setCourseActionError('');
    navigate('course');
  }

  async function enrollInSelectedCourse() {
    if (!selectedCourse) return;
    if (!token) {
      requireSignIn('Sign in or create an account to enroll in this course.');
      return;
    }
    setCourseActionError('');
    try {
      const enrollment = await apiRequest<Enrollment>('/enrollments', {
        token,
        method: 'POST',
        body: { courseId: selectedCourse.id },
      });
      setEnrollments(current => [enrollment, ...current.filter(item => item.courseId !== enrollment.courseId)]);
      setNotice(`Enrolled in ${selectedCourse.title}.`);
    } catch (error) {
      setCourseActionError(errorMessage(error));
    }
  }

  async function completeLesson(index: number) {
    if (!selectedCourse) return;
    const enrollment = enrollments.find(item => item.courseId === selectedCourse.id);
    if (!enrollment) {
      setCourseActionError('Enroll in this course before recording lesson progress.');
      return;
    }
    const videos = courseVideos[selectedCourse.id] ?? [];
    const completedLessons = Math.min(videos.length, Math.round((enrollment.progress / 100) * videos.length));
    if (index !== completedLessons) return;

    setCourseActionError('');
    try {
      const updated = await apiRequest<Enrollment>(`/enrollments/${enrollment.id}/progress`, {
        token,
        method: 'PATCH',
        body: { progress: Math.round(((index + 1) / videos.length) * 100) },
      });
      setEnrollments(current => current.map(item => item.id === updated.id ? updated : item));
    } catch (error) {
      setCourseActionError(errorMessage(error));
    }
  }

  async function recordLearningProgress(lessonId: string, unitIndex: number): Promise<boolean> {
    if (!selectedCourse || !selectedEnrollment) return false;
    if (courseProgressSaving || unitIndex !== completedUnits) return false;

    setCourseActionError('');
    setCourseProgressSaving(true);
    try {
      const updated = await apiRequest<Enrollment>(`/enrollments/${selectedEnrollment.id}/lessons/${encodeURIComponent(lessonId)}/complete`, {
        token,
        method: 'POST',
      });
      setEnrollments(current => current.map(item => item.id === updated.id ? updated : item));
      return true;
    } catch (error) {
      setCourseActionError(errorMessage(error));
      return false;
    } finally {
      setCourseProgressSaving(false);
    }
  }

  async function submitModuleQuiz(module: CourseModule, event: React.FormEvent<HTMLFormElement>) {
    event.preventDefault();
    const questions = module.quiz ?? [];
    const answers = quizAnswers[module.id] ?? {};
    if (!questions.length || !questions.every((_, index) => answers[index] !== undefined)) {
      setQuizFeedback(current => ({ ...current, [module.id]: 'Answer each question before submitting.' }));
      return;
    }
    if (!selectedEnrollment) return;
    setCourseActionError('');
    setCourseProgressSaving(true);
    try {
      const result = await apiRequest<QuizSubmissionResponse>(`/enrollments/${selectedEnrollment.id}/quizzes/${encodeURIComponent(module.id)}/submit`, {
        token,
        method: 'POST',
        body: { answers: questions.map((_, index) => answers[index]) },
      });
      if (result.passed) {
        setEnrollments(current => current.map(item => item.id === result.enrollment.id ? result.enrollment : item));
        setQuizFeedback(current => ({ ...current, [module.id]: `Passed: ${result.correctAnswers} of ${result.total} correct. Your progress has been saved.` }));
      } else {
        setQuizFeedback(current => ({ ...current, [module.id]: `You got ${result.correctAnswers} of ${result.total} correct. Review the lessons and try again; 2 correct answers are needed to pass.` }));
      }
    } catch (error) {
      setCourseActionError(errorMessage(error));
    } finally {
      setCourseProgressSaving(false);
    }
  }

  function beginProfileEdit() {
    if (!profile) return;
    setProfileDraft({
      name: profile.name,
      location: profile.location,
      careerGoal: profile.careerGoal ?? '',
      skills: profile.skills.join(', '),
    });
    setProfileEditing(true);
  }

  async function saveProfile(form: React.FormEvent<HTMLFormElement>) {
    form.preventDefault();
    if (!token) return;
    setProfileSaving(true);
    setDashboardError('');
    try {
      const updated = await apiRequest<UserProfile>('/profile', {
        token,
        method: 'PATCH',
        body: {
          name: profileDraft.name.trim(),
          location: profileDraft.location.trim(),
          careerGoal: profileDraft.careerGoal.trim() || undefined,
          skills: profileDraft.skills.split(',').map(skill => skill.trim()).filter(Boolean),
        },
      });
      setProfile(updated);
      setMatchRefresh(count => count + 1);
      setProfileEditing(false);
      setNotice('Profile updated.');
    } catch (error) {
      setDashboardError(errorMessage(error));
    } finally {
      setProfileSaving(false);
    }
  }

  async function withdrawApplication(application: Application) {
    if (!token) return;
    setDashboardError('');
    try {
      await apiRequest<{ deleted: boolean }>(`/applications/${encodeURIComponent(application.id)}`, {
        token,
        method: 'DELETE',
      });
      setApplications(current => current.filter(item => item.id !== application.id));
    } catch (error) {
      setDashboardError(errorMessage(error));
    }
  }

  function signOut() {
    localStorage.removeItem('janta-token');
    setToken('');
    setProfile(null);
    setEnrollments([]);
    setApplications([]);
    setSelectedCourse(null);
    navigate('home');
  }

  const learningCourses = courses.filter(course => courseCatalogIds.includes(course.id));
  const visibleCourses = learningCourses.filter(course => `${course.title} ${course.category}`.toLowerCase().includes(query.toLowerCase()));
  const visibleOpportunities = opportunities.filter(opportunity =>
    `${opportunity.title} ${opportunity.company} ${opportunity.location} ${opportunity.skills.join(' ')} ${opportunity.sourceName ?? ''}`.toLowerCase().includes(opportunityQuery.toLowerCase()),
  );
  const selectedVideos = selectedCourse
    ? (selectedCourseIsCurated ? selectedCourseVideos : courseVideos[selectedCourse.id] ?? [])
    : [];
  const selectedEnrollment = selectedCourse ? enrollments.find(item => item.courseId === selectedCourse.id) : undefined;
  const selectedModules = selectedCourse && courseModules.length ? courseModules : undefined;
  const visibleVideos = selectedCourseIsCurated && !selectedEnrollment ? selectedVideos.slice(0, 1) : selectedVideos;
  const courseUnitCount = selectedModules ? getCourseUnitCount(selectedModules) : 0;
  const completedUnits = selectedEnrollment && selectedModules
    ? completedCourseUnits(selectedEnrollment.progress, courseUnitCount)
    : 0;
  const completedLessons = selectedEnrollment
    ? Math.min(selectedVideos.length, Math.round((selectedEnrollment.progress / 100) * selectedVideos.length))
    : 0;
  const lessonCount = learningCourses.reduce((total, course) => total + (courseVideoCounts[course.id] ?? courseVideos[course.id]?.length ?? 0), 0);
  const moduleUnits = selectedModules?.reduce<Array<{ module: CourseModule; lessonUnitIndices: number[]; quizUnitIndex: number }>>((items, module) => {
    const previousModule = items[items.length - 1];
    const firstUnitIndex = previousModule ? previousModule.quizUnitIndex + 1 : 0;
    const lessonUnitIndices = module.lessons.map((_, index) => firstUnitIndex + index);
    return [...items, { module, lessonUnitIndices, quizUnitIndex: firstUnitIndex + module.lessons.length }];
  }, []) ?? [];

  return (
    <div className="app">
      <header className="nav">
        <button className="brand" onClick={() => navigate('home')} aria-label="Janta home">
          <span>Janta</span>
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
                <p>Learn practical digital skills and find verified opportunities to take your next step in Kenya's digital economy.</p>
                <div className="hero-buttons">
                  <button className="primary" onClick={() => navigate('courses')}>Explore courses <ArrowRight size={18} /></button>
                  <button className="secondary" onClick={() => navigate('opportunities')}>Find opportunities</button>
                </div>
                <div className="trust-row">
                  <div className="hero-stat-icon"><BookOpen size={20}/></div>
                  <div><strong>{learningCourses.length} courses · {opportunities.length} opportunities</strong><small>Explore live listings and learning resources</small></div>
                </div>
              </div>
              <div className="hero-visual">
                <div className="visual-grid" />
                <div className="path-card">
                  <div className="path-head"><div><small>START LEARNING</small><strong>Skills for your next opportunity</strong></div><span>{learningCourses.length || '—'}</span></div>
                  <div className="progress"><div style={{ width: `${learningCourses.length ? 100 : 0}%` }} /></div>
                  <div className="skill-row"><span className="skill-icon coral"><GraduationCap /></span><div><strong>{learningCourses[0]?.title ?? 'Practical courses'}</strong><small>{learningCourses[0] ? `${learningCourses[0].durationHours} hours · ${learningCourses[0].level}` : 'Learn at your own pace'}</small></div></div>
                  <div className="skill-row"><span className="skill-icon yellow"><Target /></span><div><strong>{opportunities[0]?.title ?? 'Verified opportunities'}</strong><small>{opportunities[0] ? `${opportunities[0].company} · ${opportunities[0].location}` : 'Explore current listings'}</small></div></div>
                </div>
                <div className="match-card"><span className="match-score">{opportunities.length}</span><div><small>VERIFIED ROLES</small><strong>Open opportunities</strong></div></div>
                <div className="mentor-card"><div className="mentor-photo"><BookOpen size={20}/></div><div><small>VIDEO LESSONS</small><strong>{lessonCount || 'Explore courses'}</strong></div><span>{lessonCount ? 'English' : 'Available'}</span></div>
              </div>
            </section>

          </main>
        </>
      )}

      {page === 'courses' && (
        <main className="page-shell">
          <div className="page-heading"><div><span className="eyebrow-text">LEARN</span><h1>Find your next skill</h1></div><button className="primary" onClick={() => navigate('dashboard')}>My learning</button></div>
          <div className="searchbar"><Search size={20}/><input value={query} onChange={e => setQuery(e.target.value)} placeholder="Search courses or categories" /></div>
          {coursesLoading && <p>Loading courses…</p>}
          {coursesError && <p className="notice" role="alert">{coursesError}</p>}
          {!coursesLoading && !coursesError && visibleCourses.length === 0 && <p>No courses match that search.</p>}
          <div className="course-grid">
            {visibleCourses.map((course, i) => (
              <article className="course-card" key={course.id}>
                <div className={`course-art art-${i % 4}`}><BookOpen /><span>{course.category}</span></div>
                <div className="course-body">
                  <div className="meta"><span>{course.level}</span><span>{course.durationHours} hours</span></div>
                  <h3>{language === 'sw' && course.titleSw ? course.titleSw : course.title}</h3>
                  <p>{course.description}</p>
                  {enrollments.find(item => item.courseId === course.id) && <span className="course-progress">{enrollments.find(item => item.courseId === course.id)?.progress}% complete</span>}
                  <button onClick={() => openCourse(course)}>Open course <ArrowRight size={16}/></button>
                </div>
              </article>
            ))}
          </div>
        </main>
      )}

      {page === 'course' && selectedCourse && (
        <main className="page-shell">
          <button className="text-link back-link" onClick={() => navigate('courses')}>← All courses</button>
          <div className="page-heading course-detail-heading">
            <div>
              <span className="eyebrow-text">{selectedCourse.category} · {selectedCourse.level}</span>
              <h1>{language === 'sw' && selectedCourse.titleSw ? selectedCourse.titleSw : selectedCourse.title}</h1>
              <p>{selectedCourse.description}</p>
            </div>
            <button className="primary" onClick={enrollInSelectedCourse} disabled={Boolean(selectedEnrollment)}>
              {selectedEnrollment ? 'Enrolled' : token ? 'Enroll in course' : 'Sign in to enroll'}
            </button>
          </div>
          {selectedEnrollment && <div className="course-progress-panel"><span>Your progress: {selectedEnrollment.progress}%</span><div className="progress slim"><div style={{ width: `${selectedEnrollment.progress}%` }} /></div></div>}
          {courseActionError && <p className="notice" role="alert">{courseActionError}</p>}
          {courseContentLoading && <p role="status">Loading course content…</p>}
          {courseContentError && <p className="notice" role="alert">{courseContentError}</p>}
          {selectedModules ? (
            <section className="course-modules" aria-label="Course modules">
              <div className="section-title"><h2>Course modules</h2><span>{selectedEnrollment ? `${completedUnits} of ${courseUnitCount} learning steps complete` : 'Free preview available'}</span></div>
              {moduleUnits.map(({ module, lessonUnitIndices, quizUnitIndex }, moduleIndex) => (
                <section className="course-module" key={module.id} aria-labelledby={`${module.id}-heading`}>
                  <header>
                    <span className="eyebrow-text">MODULE {moduleIndex + 1}</span>
                    <h2 id={`${module.id}-heading`}>{module.title}</h2>
                    <p>{module.summary}</p>
                  </header>
                  {module.lessons.map((lesson, lessonIndex) => {
                    const unitIndex = lessonUnitIndices[lessonIndex];
                    const isPreview = !selectedEnrollment && unitIndex === 0;
                    const isVisible = selectedEnrollment ? unitIndex <= completedUnits : isPreview;
                    const isComplete = Boolean(selectedEnrollment && unitIndex < completedUnits);
                    const isCurrent = Boolean(selectedEnrollment && unitIndex === completedUnits);
                    return (
                      <article className="lesson-unit" key={lesson.id}>
                        <div className="lesson-unit-heading">
                          <span>{lesson.minutes} min{isPreview ? ' · Free preview' : ''}</span>
                          <h3>{lesson.title}</h3>
                        </div>
                        {isVisible ? (
                          <div className="lesson-content">
                            {lesson.paragraphs?.map(paragraph => <p key={paragraph}>{paragraph}</p>)}
                            {lesson.keyPoints && <><h4>Key points</h4><ul>{lesson.keyPoints.map(point => <li key={point}>{point}</li>)}</ul></>}
                            {!selectedEnrollment && <p className="locked-note">This preview is open to everyone. Enroll to save progress and unlock the next lesson and quizzes.</p>}
                            {isComplete && <p className="unit-complete" role="status">Lesson complete</p>}
                            {isCurrent && <button className="secondary" disabled={courseProgressSaving} onClick={() => void recordLearningProgress(lesson.id, unitIndex)}>{courseProgressSaving ? 'Saving progress…' : 'Mark lesson complete'}</button>}
                          </div>
                        ) : (
                          <p className="locked-note">Enroll and complete the previous learning step to unlock this lesson.</p>
                        )}
                      </article>
                    );
                  })}
                  <section className="quiz-panel" aria-labelledby={`${module.id}-quiz-heading`}>
                    <h3 id={`${module.id}-quiz-heading`}>Module quiz <span>{module.quizQuestionCount} questions · pass 2 to continue</span></h3>
                    {!selectedEnrollment ? (
                      <p className="locked-note">Enroll to unlock this quiz and record your result.</p>
                    ) : quizUnitIndex < completedUnits ? (
                      <p className="unit-complete" role="status">Quiz passed. Your progress is saved.{quizFeedback[module.id] ? ` ${quizFeedback[module.id]}` : ''}</p>
                    ) : quizUnitIndex === completedUnits ? (
                      <form onSubmit={event => void submitModuleQuiz(module, event)}>
                        {(module.quiz ?? []).map((question, questionIndex) => (
                          <fieldset className="quiz-question" key={`${module.id}-question-${questionIndex}`}>
                            <legend>{questionIndex + 1}. {question.question}</legend>
                            {question.options.map((option, optionIndex) => (
                              <label key={option}>
                                <input
                                  type="radio"
                                  name={`${module.id}-question-${questionIndex}`}
                                  value={optionIndex}
                                  checked={quizAnswers[module.id]?.[questionIndex] === optionIndex}
                                  onChange={() => {
                                    setQuizAnswers(current => ({ ...current, [module.id]: { ...current[module.id], [questionIndex]: optionIndex } }));
                                    setQuizFeedback(current => ({ ...current, [module.id]: '' }));
                                  }}
                                  required
                                />
                                {option}
                              </label>
                            ))}
                          </fieldset>
                        ))}
                        {quizFeedback[module.id] && <p className="quiz-feedback" role="status">{quizFeedback[module.id]}</p>}
                        <button className="primary" type="submit" disabled={courseProgressSaving}>{courseProgressSaving ? 'Saving progress…' : 'Submit quiz'}</button>
                      </form>
                    ) : (
                      <p className="locked-note">Complete the lessons in this module to unlock the quiz.</p>
                    )}
                  </section>
                </section>
              ))}
            </section>
          ) : selectedCourseIsCurated ? null : (
            <p className="locked-note">This course is from the earlier catalog and contains video lessons only.</p>
          )}
          <h2 className="lesson-heading">Video lessons</h2>
          {selectedCourseIsCurated && !selectedEnrollment && <p className="locked-note">One video is available as a preview. Enroll to unlock all course videos.</p>}
          {!visibleVideos.length && <p>No video lessons are available for this course yet.</p>}
          <div className="video-grid">
            {visibleVideos.map((video, index) => (
              <article className="video-card" key={video.id}>
                <div className="video-frame">
                  <iframe
                    src={`https://www.youtube.com/embed/${video.id}?rel=0`}
                    title={video.title}
                    loading="lazy"
                    referrerPolicy="strict-origin-when-cross-origin"
                    allow="accelerometer; autoplay; clipboard-write; encrypted-media; gyroscope; picture-in-picture; web-share"
                    allowFullScreen
                  />
                </div>
                <div className="video-card-body">
                  <h3>{index + 1}. {video.title}</h3>
                  {selectedCourseIsCurated ? (
                    <p className="video-note">Supplementary video; course progress is tracked through lessons and quizzes.</p>
                  ) : (
                    <button
                      className="secondary"
                      disabled={!selectedEnrollment || index !== completedLessons}
                      onClick={() => void completeLesson(index)}
                    >
                      {!selectedEnrollment
                        ? 'Enroll to track this lesson'
                        : index < completedLessons
                          ? 'Lesson completed'
                          : index === completedLessons
                            ? 'Mark lesson complete'
                            : 'Complete the previous lesson first'}
                    </button>
                  )}
                </div>
              </article>
            ))}
          </div>
        </main>
      )}

      {page === 'opportunities' && (
        <main className="page-shell">
          <div className="page-heading"><div><span className="eyebrow-text">OPPORTUNITIES</span><h1>Made for your skills</h1></div></div>
          <p className="muted-copy">Janta checks source links regularly. Listings not rechecked for 30 days are hidden; confirm each role is still open before applying.</p>
          <div className="searchbar"><Search size={20}/><input value={opportunityQuery} onChange={e => setOpportunityQuery(e.target.value)} placeholder="Search roles, companies, locations, or skills" /></div>
          {opportunitiesLoading && <p>Loading verified opportunities…</p>}
          {opportunitiesError && <p className="notice" role="alert">{opportunitiesError}</p>}
          {matchingError && token && <p className="matching-notice">Personalized match scores are unavailable: {matchingError}</p>}
          {!opportunitiesLoading && !opportunitiesError && visibleOpportunities.length === 0 && <p>No verified opportunities match that search.</p>}
          <div className="opportunity-grid">
            {visibleOpportunities.map(opportunity => {
              const postedAt = formatDate(opportunity.postedAt);
              const checkedAt = formatDate(opportunity.sourceCheckedAt);
              return (
                <article className="opportunity-card" key={opportunity.id}>
                  <div className="company-logo">{opportunity.company.slice(0, 2).toUpperCase()}</div>
                  <div className="opportunity-main">
                    <span className="type">{opportunity.type}</span><h3>{opportunity.title}</h3><strong>{opportunity.company}</strong>
                    <div className="location"><MapPin size={15}/>{opportunity.location}</div>
                    <p>{opportunity.description}</p>
                    <div className="skill-tags">{opportunity.skills.map(skill => <span key={skill}>{skill}</span>)}</div>
                    <p className="source-details">
                      Source: {opportunity.sourceName || 'Public job posting'}
                      {postedAt && ` · Posted ${postedAt}`}
                      {checkedAt && ` · Checked ${checkedAt}`}
                    </p>
                  </div>
                  <div className="opportunity-side">
                    {opportunity.matchScore !== undefined && <span className="match">{opportunity.matchScore}% match</span>}
                    <strong>{opportunity.salary || 'Compensation not listed'}</strong>
                    {opportunity.sourceUrl
                      ? <a className="primary opportunity-link" href={opportunity.sourceUrl} target="_blank" rel="noopener noreferrer">View original posting <ArrowRight size={16}/></a>
                      : <span className="muted-copy">Posting link unavailable</span>}
                  </div>
                </article>
              );
            })}
          </div>
          <section className="opportunity-resources" aria-labelledby="opportunity-resources-heading">
            <div className="section-title">
              <h2 id="opportunity-resources-heading">More places to search</h2>
              <span>Independent job boards and public communities</span>
            </div>
            <div className="opportunity-resource-grid">
              {opportunityResources.map(resource => (
                <article className="opportunity-resource" key={resource.name}>
                  <span>{resource.category}</span>
                  <h3>{resource.name}</h3>
                  <p>{resource.description}</p>
                  <a href={resource.url} target="_blank" rel="noopener noreferrer">
                    Open resource <ArrowRight size={15} />
                  </a>
                </article>
              ))}
            </div>
            <p className="muted-copy">Third-party posts and community messages are not vetted by Janta. Confirm the employer and never pay to apply.</p>
          </section>
        </main>
      )}

      {page === 'dashboard' && (
        <main className="page-shell">
          <div className="dashboard-head">
            <div><span>YOUR JANTA ACCOUNT</span><h1>{profile ? `Karibu, ${profile.name}` : 'Your dashboard'}</h1></div>
            <div className="dashboard-account-actions">
              {token && <button className="secondary" onClick={signOut}>Sign out</button>}
              <div className="profile-chip">{profile?.name.split(/\s+/).map(part => part[0]).slice(0, 2).join('').toUpperCase() || 'JK'}</div>
            </div>
          </div>
          {!token ? (
            <section className="empty-panel">
              <h2>Sign in to see your progress</h2>
              <p>Your courses, applications, and profile will appear here after you sign in.</p>
              <button className="primary" onClick={() => { setAuthMode('login'); navigate('login'); }}>Sign in or create an account</button>
            </section>
          ) : (
            <>
              {dashboardLoading && <p>Loading your account…</p>}
              {dashboardError && <p className="notice" role="alert">{dashboardError}</p>}
              <div className="dashboard-grid">
                <section className="dashboard-main">
                  <div className="section-title"><h2>My learning</h2><button onClick={() => navigate('courses')}>Browse courses</button></div>
                  {enrollments.length === 0 && !dashboardLoading
                    ? <div className="empty-panel compact"><p>You have not enrolled in a course yet.</p><button className="secondary" onClick={() => navigate('courses')}>Explore courses</button></div>
                    : enrollments.map(enrollment => (
                      <article className="learning-card" key={enrollment.id}>
                        <div className="learning-icon"><BookOpen /></div>
                        <div>
                          <small>{enrollment.course.category} · {enrollment.course.level}</small>
                          <h3>{enrollment.course.title}</h3>
                          <div className="progress slim"><div style={{ width: `${enrollment.progress}%` }} /></div>
                          <span>{enrollment.progress}% complete{enrollment.completed ? ' · Course completed' : ''}</span>
                        </div>
                        <button className="primary" onClick={() => openCourse(enrollment.course)}>Continue <ArrowRight size={17}/></button>
                      </article>
                    ))}
                  <div className="section-title"><h2>Application history</h2><button onClick={() => navigate('opportunities')}>Browse opportunities</button></div>
                  <p className="muted-copy">Apply through the employer's original posting. New external applications are not tracked by Janta.</p>
                  {applications.length === 0 && !dashboardLoading
                    ? <div className="empty-panel compact"><p>No applications submitted through Janta are recorded yet.</p><button className="secondary" onClick={() => navigate('opportunities')}>Find opportunities</button></div>
                    : <div className="application-list">{applications.map(application => (
                      <article className="application-row" key={application.id}>
                        <div><strong>{application.opportunity.title}</strong><small>{application.opportunity.company} · {application.opportunity.location}</small></div>
                        <span className={`application-status status-${application.status.toLowerCase()}`}>{application.status.replace(/_/g, ' ')}</span>
                        <button className="text-link" onClick={() => void withdrawApplication(application)}>Withdraw</button>
                      </article>
                    ))}</div>}
                  <div className="section-title recommendations-heading"><h2>Recommended opportunities</h2><button onClick={() => navigate('opportunities')}>View all</button></div>
                  <div className="recommendations">
                    {opportunities.filter(opportunity => opportunity.matchScore !== undefined).slice(0, 3).map(opportunity => (
                      <button className="recommendation" key={opportunity.id} onClick={() => { setOpportunityQuery(opportunity.title); navigate('opportunities'); }}>
                        <div className="company-logo">{opportunity.company.slice(0, 2).toUpperCase()}</div>
                        <div><strong>{opportunity.title}</strong><small>{opportunity.company} · {opportunity.location}</small></div>
                        <span>{opportunity.matchScore}%</span>
                      </button>
                    ))}
                    {!opportunitiesLoading && !opportunitiesError && opportunities.filter(opportunity => opportunity.matchScore !== undefined).length === 0 &&
                      <p className="muted-copy">Complete your profile with skills to get personalized matches. Browse all verified opportunities to explore more.</p>}
                  </div>
                </section>
                <aside className="dashboard-aside">
                  <div className="readiness">
                    <small>AVERAGE COURSE PROGRESS</small>
                    <div className="ring" style={{ background: `conic-gradient(#ed6a4d ${enrollments.length ? Math.round(enrollments.reduce((sum, item) => sum + item.progress, 0) / enrollments.length) : 0}%, #edf0ea 0)` }}>
                      <strong>{enrollments.length ? `${Math.round(enrollments.reduce((sum, item) => sum + item.progress, 0) / enrollments.length)}%` : '—'}</strong>
                    </div>
                    <p>{enrollments.length ? `You are enrolled in ${enrollments.length} course${enrollments.length === 1 ? '' : 's'}. Keep going to finish your learning path.` : 'Enroll in a course to start tracking your learning progress.'}</p>
                  </div>
                  <div className="profile-panel">
                    <div className="section-title"><h2>My profile</h2>{profile && !profileEditing && <button onClick={beginProfileEdit}>Edit</button>}</div>
                    {profileEditing ? (
                      <form className="profile-form" onSubmit={saveProfile}>
                        <label>Name<input value={profileDraft.name} onChange={event => setProfileDraft({ ...profileDraft, name: event.target.value })} minLength={2} required /></label>
                        <label>Location<input value={profileDraft.location} onChange={event => setProfileDraft({ ...profileDraft, location: event.target.value })} required /></label>
                        <label>Career goal<input value={profileDraft.careerGoal} onChange={event => setProfileDraft({ ...profileDraft, careerGoal: event.target.value })} /></label>
                        <label>Skills (comma separated)<textarea value={profileDraft.skills} onChange={event => setProfileDraft({ ...profileDraft, skills: event.target.value })} rows={3} /></label>
                        <div className="form-actions"><button className="primary" type="submit" disabled={profileSaving}>{profileSaving ? 'Saving…' : 'Save profile'}</button><button className="secondary" type="button" onClick={() => setProfileEditing(false)}>Cancel</button></div>
                      </form>
                    ) : profile ? (
                      <div className="profile-details">
                        <p><strong>{profile.name}</strong><small>{profile.phone}</small></p>
                        <p>{profile.location}{profile.age ? ` · ${profile.age}` : ''}</p>
                        <p><strong>Career goal</strong><small>{profile.careerGoal || 'Add a career goal to your profile.'}</small></p>
                        <p><strong>Skills</strong><small>{profile.skills.length ? profile.skills.join(', ') : 'Add skills to improve opportunity matches.'}</small></p>
                      </div>
                    ) : !dashboardLoading && <p className="muted-copy">Your profile could not be loaded.</p>}
                  </div>
                </aside>
              </div>
            </>
          )}
        </main>
      )}

      {page === 'login' && (
        <main className="auth-shell">
          <section className="auth-panel"><span className="brand-mark"><Target size={23}/></span><h1>{authMode === 'register' ? 'Create your account' : 'Welcome back'}</h1><p>{authMode === 'register' ? 'Start building your future.' : 'Continue building your future.'}</p>
            <form onSubmit={authenticate}>
              {authMode === 'register' && <label>Full name<input name="name" autoComplete="name" minLength={2} required /></label>}
              <label>Phone number<input name="phone" type="tel" autoComplete="tel" placeholder="+254712345678" minLength={10} required /></label>
              {authMode === 'register' && <small className="field-hint">Use your Kenyan number with country code, for example +254712345678.</small>}
              {authMode === 'register' && <div className="auth-fields-row">
                <label>Age<input name="age" type="number" min={18} max={30} step={1} required /></label>
                <label>Location<input name="location" autoComplete="address-level2" required /></label>
              </div>}
              <label>Password<input name="password" type="password" autoComplete={authMode === 'register' ? 'new-password' : 'current-password'} minLength={authMode === 'register' ? 8 : undefined} required /></label>
              {authMode === 'register' && <label>Confirm password<input name="confirmPassword" type="password" autoComplete="new-password" minLength={8} required /></label>}
              <button className="primary" type="submit">{authMode === 'register' ? 'Create account' : 'Sign in'} <ArrowRight size={18}/></button>
            </form>
            {authError && <div className="notice" role="alert">{authError}</div>}
            <button className="text-link" type="button" onClick={() => { setAuthMode(authMode === 'register' ? 'login' : 'register'); setAuthError(''); }}>
              {authMode === 'register' ? 'Already have an account? Sign in' : 'New to Janta? Create an account'}
            </button>
          </section>
        </main>
      )}

      {notice && page !== 'login' && <button className="toast" onClick={() => setNotice('')}>{notice}</button>}
    </div>
  );
}

export default App;
