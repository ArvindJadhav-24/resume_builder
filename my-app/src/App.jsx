import { useState, useEffect, useMemo } from 'react';

const initialData = {
  personal: {
    name: 'Aarav Sharma',
    role: 'Frontend Software Engineer',
    email: 'aarav.sharma@example.com',
    phone: '+91 98765 43210',
    location: 'Pune, Maharashtra, India',
    linkedin: 'linkedin.com',
    github: 'github.com',
  },
  summary:
    'Frontend Engineer with 2+ years of experience building scalable React and JavaScript web applications. Improved page load speed by 35% and delivered accessible UI components used by 50,000+ monthly active users.',
  experience: [
    {
      id: 1,
      title: 'Frontend Developer',
      company: 'TechNova Solutions',
      location: 'Pune, India',
      duration: 'Jun 2024 – Present',
      bullets:
        'Built reusable React and Tailwind CSS component library, reducing UI development time by 30%.\nIntegrated RESTful APIs and optimized state management, cutting API latency issues by 25%.\nCollaborated with cross-functional teams to ship 12+ product features on schedule.',
    },
  ],
  projects: [
    {
      id: 1,
      name: 'ATS Resume Builder Web App',
      tech: 'React, Vite, Tailwind CSS',
      link: 'github.com',
      bullets:
        'Engineered a real-time split-screen resume editor with automated ATS compliance checks and local storage persistence.\nImplemented clean CSS print media queries for zero-dependency vector PDF generation.',
    },
  ],
  education: [
    {
      id: 1,
      degree: 'B.E. in Computer Engineering',
      institution: 'Savitribai Phule Pune University',
      duration: '2020 – 2024',
      score: 'CGPA: 8.7 / 10',
    },
  ],
  skills: {
    languages: 'JavaScript (ES6+), TypeScript, HTML5, CSS3, SQL',
    frameworks: 'React.js, Next.js, Tailwind CSS, Node.js, Express',
    tools: 'Git, GitHub, Vite, REST APIs, Postman, Figma',
  },
};

const STOP_WORDS = new Set([
  'the', 'and', 'for', 'with', 'you', 'will', 'are', 'our', 'that', 'this',
  'have', 'from', 'your', 'about', 'work', 'working', 'team', 'teams', 'role',
  'experience', 'years', 'year', 'using', 'used', 'skills', 'skill', 'ability',
  'strong', 'good', 'knowledge', 'understanding', 'including', 'such', 'across',
  'within', 'into', 'more', 'other', 'their', 'they', 'them', 'what', 'when',
  'where', 'who', 'which', 'how', 'can', 'should', 'would', 'could', 'must',
  'required', 'preferred', 'plus', 'bonus', 'responsibilities', 'requirements',
  'qualifications', 'job', 'description', 'company', 'looking', 'candidate',
  'build', 'building', 'develop', 'developing', 'development', 'software',
  'engineer', 'engineering', 'application', 'applications', 'web', 'solutions',
  'collaborate', 'design', 'write', 'maintain', 'ensure', 'best', 'practices',
  'new', 'high', 'quality', 'end', 'based', 'related', 'field', 'degree',
  'bachelor', 'computer', 'science', 'equivalent', 'etc', 'all', 'any', 'both',
]);

export default function App() {
    const API_URL = import.meta.env.VITE_API_URL || 'http://localhost:5000/api';


  // --- AUTHENTICATION STATE ---
  const [token, setToken] = useState(() => localStorage.getItem('ats_jwt_token'));
  const [currentUser, setCurrentUser] = useState(() => {
    const savedSession = localStorage.getItem('ats_current_user');
    return savedSession ? JSON.parse(savedSession) : null;
  });
  const [authMode, setAuthMode] = useState('login');
  const [authForm, setAuthForm] = useState({ name: '', email: '', password: '' });
  const [authError, setAuthError] = useState('');
  const [resume, setResume] = useState(initialData);
  const [isLoaded, setIsLoaded] = useState(false);

  // 1. Fetch saved resume from C# SQLite API after login
  useEffect(() => {
    if (!token || !currentUser) return;

    fetch(`${API_URL}/resume`, {
      headers: { Authorization: `Bearer ${token}` },
    })
      .then((res) => res.json())
      .then((data) => {
        if (data.contentJson) {
          setResume(JSON.parse(data.contentJson));
        } else {
          setResume({
            ...initialData,
            personal: { ...initialData.personal, name: currentUser.name, email: currentUser.email },
          });
        }
        setIsLoaded(true);
      })
      .catch(() => setIsLoaded(true));
  }, [token, currentUser]);

  // 2. Debounced auto-save to C# API (saves 1 second after typing stops)
  useEffect(() => {
    if (!token || !isLoaded) return;

    const timer = setTimeout(() => {
      fetch(`${API_URL}/resume`, {
        method: 'PUT',
        headers: {
          'Content-Type': 'application/json',
          Authorization: `Bearer ${token}`,
        },
        body: JSON.stringify({ contentJson: JSON.stringify(resume) }),
      });
    }, 1000);

    return () => clearTimeout(timer);
  }, [resume, token, isLoaded]);

  // 3. Login / Register via C# AuthController
  const handleAuthSubmit = async (e) => {
    e.preventDefault();
    setAuthError('');

    const endpoint = authMode === 'signup' ? 'register' : 'login';
    const payload =
      authMode === 'signup'
        ? { name: authForm.name, email: authForm.email, password: authForm.password }
        : { email: authForm.email, password: authForm.password };

    try {
      const res = await fetch(`${API_URL}/auth/${endpoint}`, {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify(payload),
      });
      const data = await res.json();

      if (!res.ok) {
        setAuthError(data.message || 'Authentication failed.');
        return;
      }

      localStorage.setItem('ats_jwt_token', data.token);
      localStorage.setItem('ats_current_user', JSON.stringify(data.user));
      setToken(data.token);
      setCurrentUser(data.user);
      setAuthForm({ name: '', email: '', password: '' });
    } catch {
      setAuthError('Cannot connect to C# API. Make sure "dotnet run" is running on port 5000.');
    }
  };

  const handleLogout = () => {
    localStorage.removeItem('ats_jwt_token');
    localStorage.removeItem('ats_current_user');
    setToken(null);
    setCurrentUser(null);
    setIsLoaded(false);
    setAuthMode('login');
  };

  // --- RESUME EDITOR STATE & HANDLERS ---
  const [jobDescription, setJobDescription] = useState(
    'We are looking for a Frontend Developer with strong experience in React, TypeScript, Redux, GraphQL, Docker, Jest, CI/CD, and responsive web design. Familiarity with AWS and performance optimization is a plus.'
  );
  const [activeTab, setActiveTab] = useState('personal');
  const [fontStyle, setFontStyle] = useState('font-sans');
  const [strictBlack, setStrictBlack] = useState(true);

  const downloadResumePdf = () => {
    const originalTitle = document.title;
    const safeName = resume.personal.name.trim().replace(/[^a-z0-9]+/gi, '-').replace(/^-|-$/g, '');
    document.title = safeName ? `${safeName}-Resume` : 'ATS-Resume';

    const restoreTitle = () => {
      document.title = originalTitle;
      window.removeEventListener('afterprint', restoreTitle);
    };

    window.addEventListener('afterprint', restoreTitle);
    window.print();
  };

  const updatePersonal = (e) => {
    setResume({
      ...resume,
      personal: { ...resume.personal, [e.target.name]: e.target.value },
    });
  };

  const updateSkills = (e) => {
    setResume({
      ...resume,
      skills: { ...resume.skills, [e.target.name]: e.target.value },
    });
  };

  const addItem = (section, template) => {
    setResume({
      ...resume,
      [section]: [...resume[section], { ...template, id: Date.now() }],
    });
  };

  const updateItem = (section, id, field, value) => {
    setResume({
      ...resume,
      [section]: resume[section].map((item) =>
        item.id === id ? { ...item, [field]: value } : item
      ),
    });
  };

  const removeItem = (section, id) => {
    setResume({
      ...resume,
      [section]: resume[section].filter((item) => item.id !== id),
    });
  };

  const addKeywordToSkills = (keyword) => {
    const currentTools = resume.skills.tools.trim();
    const updatedTools = currentTools ? `${currentTools}, ${keyword}` : keyword;
    setResume({
      ...resume,
      skills: { ...resume.skills, tools: updatedTools },
    });
  };

  const fullResumeText = useMemo(() => {
    return [
      resume.personal.role,
      resume.summary,
      resume.skills.languages,
      resume.skills.frameworks,
      resume.skills.tools,
      ...resume.experience.map((e) => `${e.title} ${e.company} ${e.bullets}`),
      ...resume.projects.map((p) => `${p.name} ${p.tech} ${p.bullets}`),
      ...resume.education.map((ed) => `${ed.degree} ${ed.institution}`),
    ]
      .join(' ')
      .toLowerCase();
  }, [resume]);

  const keywordAnalysis = useMemo(() => {
    if (!jobDescription.trim()) {
      return { matched: [], missing: [], matchRate: 0 };
    }
    const rawWords = jobDescription.match(/[a-zA-Z0-9+#./-]+/g) || [];
    const uniqueKeywords = new Map();

    rawWords.forEach((word) => {
      const cleaned = word.replace(/^[.,/-]+|[.,/-]+$/g, '');
      const lower = cleaned.toLowerCase();
      if (lower.length >= 2 && !STOP_WORDS.has(lower) && !/^\d+$/.test(lower)) {
        if (!uniqueKeywords.has(lower)) {
          uniqueKeywords.set(lower, cleaned);
        }
      }
    });

    const matched = [];
    const missing = [];

    uniqueKeywords.forEach((originalLabel, lowerKey) => {
      const escaped = lowerKey.replace(/[.*+?^${}()|[\]\\]/g, '\\$&');
      const regex = new RegExp(`(^|[^a-z0-9])${escaped}([^a-z0-9]|$)`, 'i');
      if (regex.test(fullResumeText)) {
        matched.push(originalLabel);
      } else {
        missing.push(originalLabel);
      }
    });

    const total = matched.length + missing.length;
    const matchRate = total > 0 ? Math.round((matched.length / total) * 100) : 0;
    return { matched, missing, matchRate };
  }, [jobDescription, fullResumeText]);

  const calculateAtsChecks = () => {
    const allBullets = [
      ...resume.experience.map((e) => e.bullets),
      ...resume.projects.map((p) => p.bullets),
    ].join('\n');

    return [
      {
        label: 'Contact Email & Phone included',
        passed: Boolean(resume.personal.email && resume.personal.phone),
      },
      {
        label: 'LinkedIn or GitHub profile added',
        passed: Boolean(resume.personal.linkedin || resume.personal.github),
      },
      {
        label: 'Summary is concise (15–80 words)',
        passed:
          resume.summary.trim().split(/\s+/).length >= 15 &&
          resume.summary.trim().split(/\s+/).length <= 80,
      },
      {
        label: 'Quantifiable metrics used (%, numbers, +)',
        passed: /\d+%|\d+\+|\$\d+/.test(allBullets),
      },
      {
        label: 'Categorized Technical Skills listed',
        passed: Boolean(resume.skills.languages && resume.skills.frameworks),
      },
    ];
  };

  const atsChecks = calculateAtsChecks();
  const atsScore = Math.round(
    (atsChecks.filter((c) => c.passed).length / atsChecks.length) * 100
  );

  const resetForm = () => {
    if (window.confirm('Reset all fields back to sample ATS template?')) {
      setResume({
        ...initialData,
        personal: {
          ...initialData.personal,
          name: currentUser.name,
          email: currentUser.email,
        },
      });
    }
  };

  // =====================================================================
  // 1. LANDING / LOGIN SCREEN (Shown first when user is not logged in)
  // =====================================================================
  if (!currentUser) {
    return (
      <div className="min-h-screen bg-slate-950 text-white flex flex-col lg:flex-row">
        {/* Left Branding & Feature Showcase */}
        <div className="lg:w-1/2 p-8 lg:p-16 flex flex-col justify-between bg-gradient-to-br from-slate-900 via-slate-900 to-emerald-950 border-b lg:border-b-0 lg:border-r border-slate-800">
          <div className="flex items-center gap-2.5">
            <span className="bg-emerald-500 text-slate-950 font-extrabold text-xs px-2.5 py-1 rounded">
              ATS
            </span>
            <span className="font-bold text-xl tracking-tight">ResumeForge</span>
          </div>

          <div className="my-12 lg:my-0 max-w-lg">
            <h1 className="text-3xl lg:text-4xl font-extrabold tracking-tight leading-tight mb-4">
              Build an <span className="text-emerald-400">ATS-Proof Resume</span> That Gets Shortlisted.
            </h1>
            <p className="text-slate-300 text-sm lg:text-base leading-relaxed mb-8">
              Create clean, single-column resumes designed to pass Applicant Tracking Systems, match job description keywords, and export as crisp PDFs.
            </p>

            <div className="space-y-3 text-sm text-slate-200">
              <div className="flex items-center gap-3">
                <span className="text-emerald-400 font-bold">✓</span>
                <span>Real-time ATS Formatting & Score Checker</span>
              </div>
              <div className="flex items-center gap-3">
                <span className="text-emerald-400 font-bold">✓</span>
                <span>Job Description Keyword Matcher with 1-Click Skill Add</span>
              </div>
              <div className="flex items-center gap-3">
                <span className="text-emerald-400 font-bold">✓</span>
                <span>Instant Clean Vector PDF Export</span>
              </div>
            </div>
          </div>

          <p className="text-xs text-slate-500">
            Sign in or create a free account to access your personal resume workspace.
          </p>
        </div>

        {/* Right Login / Create Account Card */}
        <div className="lg:w-1/2 flex items-center justify-center p-6 lg:p-16 bg-slate-100 text-slate-900">
          <div className="w-full max-w-md bg-white rounded-2xl shadow-xl border border-slate-200 overflow-hidden">
            {/* Switch Tabs */}
            <div className="grid grid-cols-2 border-b border-slate-200 text-sm font-bold">
              <button
                type="button"
                onClick={() => {
                  setAuthMode('login');
                  setAuthError('');
                }}
                className={`py-4 transition cursor-pointer ${
                  authMode === 'login'
                    ? 'border-b-2 border-slate-900 text-slate-900 bg-white'
                    : 'text-slate-500 bg-slate-50 hover:text-slate-800'
                }`}
              >
                Log In
              </button>
              <button
                type="button"
                onClick={() => {
                  setAuthMode('signup');
                  setAuthError('');
                }}
                className={`py-4 transition cursor-pointer ${
                  authMode === 'signup'
                    ? 'border-b-2 border-slate-900 text-slate-900 bg-white'
                    : 'text-slate-500 bg-slate-50 hover:text-slate-800'
                }`}
              >
                Create Account
              </button>
            </div>

            <form onSubmit={handleAuthSubmit} className="p-8 space-y-4">
              <div>
                <h2 className="text-xl font-bold text-slate-900">
                  {authMode === 'login' ? 'Sign in to your workspace' : 'Create your free account'}
                </h2>
                <p className="text-xs text-slate-500 mt-1">
                  {authMode === 'login'
                    ? 'Enter your credentials to continue editing your resume.'
                    : 'Start building and saving your ATS-friendly resume.'}
                </p>
              </div>

              {authError && (
                <div className="p-3 text-xs bg-red-50 border border-red-200 text-red-700 rounded-lg">
                  {authError}
                </div>
              )}

              {authMode === 'signup' && (
                <div>
                  <label className="block text-xs font-semibold text-slate-700 mb-1">
                    Full Name
                  </label>
                  <input
                    type="text"
                    placeholder="e.g. Aarav Sharma"
                    value={authForm.name}
                    onChange={(e) => setAuthForm({ ...authForm, name: e.target.value })}
                    className="w-full border border-slate-300 rounded-lg px-3.5 py-2.5 text-sm focus:ring-2 focus:ring-slate-900 focus:outline-none"
                  />
                </div>
              )}

              <div>
                <label className="block text-xs font-semibold text-slate-700 mb-1">
                  Email Address
                </label>
                <input
                  type="email"
                  placeholder="you@example.com"
                  value={authForm.email}
                  onChange={(e) => setAuthForm({ ...authForm, email: e.target.value })}
                  className="w-full border border-slate-300 rounded-lg px-3.5 py-2.5 text-sm focus:ring-2 focus:ring-slate-900 focus:outline-none"
                />
              </div>

              <div>
                <label className="block text-xs font-semibold text-slate-700 mb-1">
                  Password
                </label>
                <input
                  type="password"
                  placeholder="••••••••"
                  value={authForm.password}
                  onChange={(e) => setAuthForm({ ...authForm, password: e.target.value })}
                  className="w-full border border-slate-300 rounded-lg px-3.5 py-2.5 text-sm focus:ring-2 focus:ring-slate-900 focus:outline-none"
                />
              </div>

              <button
                type="submit"
                className="w-full bg-slate-900 hover:bg-slate-800 text-white font-semibold text-sm py-3 rounded-lg shadow-sm transition cursor-pointer mt-2"
              >
                {authMode === 'login' ? 'Log In & Open Resume Builder →' : 'Create Account & Start Building →'}
              </button>
            </form>
          </div>
        </div>
      </div>
    );
  }

  // =====================================================================
  // 2. RESUME BUILDER WORKSPACE (Shown after successful Login / Signup)
  // =====================================================================
  const accentText = strictBlack ? 'text-black' : 'text-blue-800';
  const accentBorder = strictBlack ? 'border-black' : 'border-blue-800';

  const tabs = [
    { id: 'personal', label: 'Personal' },
    { id: 'experience', label: 'Experience' },
    { id: 'projects', label: 'Projects' },
    { id: 'education', label: 'Education' },
    { id: 'skills', label: 'Skills' },
    { id: 'job-match', label: '🎯 Job Match' },
  ];

  return (
    <div className="flex flex-col min-h-screen bg-slate-100 text-slate-800">
      {/* TOP NAVIGATION BAR */}
      <nav className="no-print bg-slate-900 text-white px-6 py-3 flex flex-wrap items-center justify-between gap-3 shadow-md">
        <div className="flex items-center gap-2.5">
          <span className="bg-emerald-500 text-slate-950 font-extrabold text-xs px-2 py-0.5 rounded">
            ATS
          </span>
          <span className="font-bold text-base tracking-tight">ResumeForge</span>
        </div>

        <div className="flex items-center gap-3">
          <div className="text-xs text-slate-300 hidden sm:block">
            Welcome, <span className="font-semibold text-white">{currentUser.name}</span>
          </div>
          <button
            onClick={handleLogout}
            className="text-xs bg-slate-800 hover:bg-red-600 border border-slate-700 hover:border-red-600 text-slate-200 hover:text-white px-3.5 py-1.5 rounded-lg transition cursor-pointer"
          >
            Log Out
          </button>
        </div>
      </nav>

      {/* MAIN WORKSPACE */}
      <div className="flex flex-col lg:flex-row flex-1">
        {/* LEFT PANEL: EDITOR */}
        <aside className="no-print w-full lg:w-[45%] bg-white border-r border-slate-200 flex flex-col lg:max-h-[calc(100vh-52px)]">
          {/* Top Action Bar */}
          <div className="p-4 border-b border-slate-200 flex flex-wrap items-center justify-between gap-2 bg-slate-50">
            <div>
              <h1 className="text-base font-bold text-slate-900">Resume Editor</h1>
              <p className="text-xs text-slate-500">Auto-saved to {currentUser.email}</p>
            </div>
            <div className="flex items-center gap-2">
              <button
                onClick={resetForm}
                className="text-xs px-3 py-2 rounded-lg border border-slate-300 hover:bg-slate-100 text-slate-600 cursor-pointer"
              >
                Reset
              </button>
              <button
                onClick={downloadResumePdf}
                className="bg-slate-900 hover:bg-slate-800 text-white text-xs font-semibold px-4 py-2 rounded-lg shadow-sm cursor-pointer"
                title="Opens the print dialog; choose Save as PDF and keep one-page A4 settings"
              >
                Download 1-Page PDF
              </button>
            </div>
          </div>

          {/* ATS Score Meter & Formatting Toggles */}
          <div className="p-4 bg-emerald-50/70 border-b border-slate-200">
            <div className="flex items-center justify-between mb-2">
              <span className="text-xs font-bold uppercase tracking-wider text-slate-700">
                ATS Format Score: {atsScore}%
              </span>
              <div className="flex items-center gap-2 text-xs">
                <select
                  value={fontStyle}
                  onChange={(e) => setFontStyle(e.target.value)}
                  className="border border-slate-300 rounded px-2 py-1 bg-white"
                >
                  <option value="font-sans">Sans-Serif</option>
                  <option value="font-serif">Serif</option>
                </select>
                <button
                  onClick={() => setStrictBlack(!strictBlack)}
                  className="border border-slate-300 rounded px-2 py-1 bg-white cursor-pointer"
                >
                  {strictBlack ? 'B&W' : 'Navy'}
                </button>
              </div>
            </div>
            <div className="w-full bg-slate-200 h-2 rounded-full overflow-hidden mb-2">
              <div
                className="bg-emerald-600 h-full transition-all duration-300"
                style={{ width: `${atsScore}%` }}
              />
            </div>
            <div className="grid grid-cols-1 sm:grid-cols-2 gap-1">
              {atsChecks.map((check, i) => (
                <div key={i} className="text-[11px] flex items-center gap-1.5 text-slate-700">
                  <span>{check.passed ? '✅' : '⚠️'}</span>
                  <span>{check.label}</span>
                </div>
              ))}
            </div>
          </div>

          {/* Section Navigation Tabs */}
          <div className="flex border-b border-slate-200 bg-white overflow-x-auto text-xs font-semibold">
            {tabs.map((tab) => (
              <button
                key={tab.id}
                onClick={() => setActiveTab(tab.id)}
                className={`px-3.5 py-3 whitespace-nowrap border-b-2 transition cursor-pointer ${
                  activeTab === tab.id
                    ? 'border-slate-900 text-slate-900 bg-slate-50'
                    : 'border-transparent text-slate-500 hover:text-slate-800'
                }`}
              >
                {tab.label}
              </button>
            ))}
          </div>

          {/* Dynamic Form Area */}
          <div className="p-5 overflow-y-auto flex-1 space-y-4">
            {activeTab === 'personal' && (
              <div className="space-y-3">
                <div className="grid grid-cols-2 gap-3">
                  <Input label="Full Name" name="name" value={resume.personal.name} onChange={updatePersonal} />
                  <Input label="Target Role" name="role" value={resume.personal.role} onChange={updatePersonal} />
                </div>
                <div className="grid grid-cols-2 gap-3">
                  <Input label="Email" name="email" value={resume.personal.email} onChange={updatePersonal} />
                  <Input label="Phone" name="phone" value={resume.personal.phone} onChange={updatePersonal} />
                </div>
                <Input label="Location (City, State)" name="location" value={resume.personal.location} onChange={updatePersonal} />
                <div className="grid grid-cols-2 gap-3">
                  <Input label="LinkedIn URL" name="linkedin" value={resume.personal.linkedin} onChange={updatePersonal} />
                  <Input label="GitHub / Portfolio" name="github" value={resume.personal.github} onChange={updatePersonal} />
                </div>
                <div>
                  <label className="block text-xs font-semibold text-slate-600 mb-1">
                    Professional Summary
                  </label>
                  <textarea
                    value={resume.summary}
                    onChange={(e) => setResume({ ...resume, summary: e.target.value })}
                    rows={4}
                    className="w-full border border-slate-300 rounded-lg p-2.5 text-sm focus:ring-2 focus:ring-slate-900 focus:outline-none"
                  />
                </div>
              </div>
            )}

            {activeTab === 'experience' && (
              <div className="space-y-4">
                {resume.experience.map((exp, index) => (
                  <div key={exp.id} className="p-4 border border-slate-200 rounded-lg bg-slate-50 space-y-3">
                    <div className="flex justify-between items-center">
                      <span className="text-xs font-bold uppercase text-slate-500">Role #{index + 1}</span>
                      <button
                        onClick={() => removeItem('experience', exp.id)}
                        className="text-xs text-red-600 hover:underline cursor-pointer"
                      >
                        Remove
                      </button>
                    </div>
                    <div className="grid grid-cols-2 gap-2">
                      <Input
                        label="Job Title"
                        value={exp.title}
                        onChange={(e) => updateItem('experience', exp.id, 'title', e.target.value)}
                      />
                      <Input
                        label="Company"
                        value={exp.company}
                        onChange={(e) => updateItem('experience', exp.id, 'company', e.target.value)}
                      />
                    </div>
                    <div className="grid grid-cols-2 gap-2">
                      <Input
                        label="Location"
                        value={exp.location}
                        onChange={(e) => updateItem('experience', exp.id, 'location', e.target.value)}
                      />
                      <Input
                        label="Dates"
                        value={exp.duration}
                        onChange={(e) => updateItem('experience', exp.id, 'duration', e.target.value)}
                      />
                    </div>
                    <div>
                      <label className="block text-xs font-semibold text-slate-600 mb-1">
                        Impact Bullets (One per line — include metrics)
                      </label>
                      <textarea
                        rows={4}
                        value={exp.bullets}
                        onChange={(e) => updateItem('experience', exp.id, 'bullets', e.target.value)}
                        className="w-full border border-slate-300 rounded-lg p-2 text-sm bg-white"
                      />
                    </div>
                  </div>
                ))}
                <button
                  onClick={() =>
                    addItem('experience', { title: '', company: '', location: '', duration: '', bullets: '' })
                  }
                  className="w-full py-2 border-2 border-dashed border-slate-300 rounded-lg text-xs font-semibold text-slate-600 hover:border-slate-500 cursor-pointer"
                >
                  + Add Work Experience
                </button>
              </div>
            )}

            {activeTab === 'projects' && (
              <div className="space-y-4">
                {resume.projects.map((proj, index) => (
                  <div key={proj.id} className="p-4 border border-slate-200 rounded-lg bg-slate-50 space-y-3">
                    <div className="flex justify-between items-center">
                      <span className="text-xs font-bold uppercase text-slate-500">Project #{index + 1}</span>
                      <button
                        onClick={() => removeItem('projects', proj.id)}
                        className="text-xs text-red-600 hover:underline cursor-pointer"
                      >
                        Remove
                      </button>
                    </div>
                    <div className="grid grid-cols-2 gap-2">
                      <Input
                        label="Project Name"
                        value={proj.name}
                        onChange={(e) => updateItem('projects', proj.id, 'name', e.target.value)}
                      />
                      <Input
                        label="Tech Stack"
                        value={proj.tech}
                        onChange={(e) => updateItem('projects', proj.id, 'tech', e.target.value)}
                      />
                    </div>
                    <Input
                      label="Live / GitHub Link"
                      value={proj.link}
                      onChange={(e) => updateItem('projects', proj.id, 'link', e.target.value)}
                    />
                    <div>
                      <label className="block text-xs font-semibold text-slate-600 mb-1">
                        Project Bullets (One per line)
                      </label>
                      <textarea
                        rows={3}
                        value={proj.bullets}
                        onChange={(e) => updateItem('projects', proj.id, 'bullets', e.target.value)}
                        className="w-full border border-slate-300 rounded-lg p-2 text-sm bg-white"
                      />
                    </div>
                  </div>
                ))}
                <button
                  onClick={() => addItem('projects', { name: '', tech: '', link: '', bullets: '' })}
                  className="w-full py-2 border-2 border-dashed border-slate-300 rounded-lg text-xs font-semibold text-slate-600 hover:border-slate-500 cursor-pointer"
                >
                  + Add Project
                </button>
              </div>
            )}

            {activeTab === 'education' && (
              <div className="space-y-4">
                {resume.education.map((edu, index) => (
                  <div key={edu.id} className="p-4 border border-slate-200 rounded-lg bg-slate-50 space-y-3">
                    <div className="flex justify-between items-center">
                      <span className="text-xs font-bold uppercase text-slate-500">Education #{index + 1}</span>
                      <button
                        onClick={() => removeItem('education', edu.id)}
                        className="text-xs text-red-600 hover:underline cursor-pointer"
                      >
                        Remove
                      </button>
                    </div>
                    <Input
                      label="Degree / Course"
                      value={edu.degree}
                      onChange={(e) => updateItem('education', edu.id, 'degree', e.target.value)}
                    />
                    <Input
                      label="University / College"
                      value={edu.institution}
                      onChange={(e) => updateItem('education', edu.id, 'institution', e.target.value)}
                    />
                    <div className="grid grid-cols-2 gap-2">
                      <Input
                        label="Graduation Year"
                        value={edu.duration}
                        onChange={(e) => updateItem('education', edu.id, 'duration', e.target.value)}
                      />
                      <Input
                        label="CGPA / Percentage"
                        value={edu.score}
                        onChange={(e) => updateItem('education', edu.id, 'score', e.target.value)}
                      />
                    </div>
                  </div>
                ))}
                <button
                  onClick={() =>
                    addItem('education', { degree: '', institution: '', duration: '', score: '' })
                  }
                  className="w-full py-2 border-2 border-dashed border-slate-300 rounded-lg text-xs font-semibold text-slate-600 hover:border-slate-500 cursor-pointer"
                >
                  + Add Education
                </button>
              </div>
            )}

            {activeTab === 'skills' && (
              <div className="space-y-3">
                <p className="text-xs text-slate-500">
                  Grouping skills by category helps both recruiters and ATS keyword scanners read your stack quickly.
                </p>
                <Input
                  label="Programming Languages"
                  name="languages"
                  value={resume.skills.languages}
                  onChange={updateSkills}
                />
                <Input
                  label="Frameworks & Libraries"
                  name="frameworks"
                  value={resume.skills.frameworks}
                  onChange={updateSkills}
                />
                <Input
                  label="Tools & Platforms"
                  name="tools"
                  value={resume.skills.tools}
                  onChange={updateSkills}
                />
              </div>
            )}

            {activeTab === 'job-match' && (
              <div className="space-y-4">
                <div>
                  <div className="flex justify-between items-center mb-1">
                    <label className="text-xs font-bold text-slate-700">
                      Paste Target Job Description
                    </label>
                    {jobDescription && (
                      <button
                        onClick={() => setJobDescription('')}
                        className="text-xs text-slate-500 hover:text-slate-800 cursor-pointer"
                      >
                        Clear
                      </button>
                    )}
                  </div>
                  <textarea
                    rows={5}
                    value={jobDescription}
                    onChange={(e) => setJobDescription(e.target.value)}
                    placeholder="Paste the job requirements or description here to check keyword alignment..."
                    className="w-full border border-slate-300 rounded-lg p-2.5 text-xs focus:ring-2 focus:ring-slate-900 focus:outline-none"
                  />
                </div>

                {jobDescription.trim() && (
                  <>
                    <div className="p-3.5 rounded-lg bg-slate-50 border border-slate-200">
                      <div className="flex justify-between items-center mb-1.5">
                        <span className="text-xs font-bold text-slate-700">
                          Job Keyword Match Rate
                        </span>
                        <span
                          className={`text-sm font-extrabold ${
                            keywordAnalysis.matchRate >= 70
                              ? 'text-emerald-600'
                              : keywordAnalysis.matchRate >= 40
                              ? 'text-amber-600'
                              : 'text-red-600'
                          }`}
                        >
                          {keywordAnalysis.matchRate}% ({keywordAnalysis.matched.length}/
                          {keywordAnalysis.matched.length + keywordAnalysis.missing.length})
                        </span>
                      </div>
                      <div className="w-full bg-slate-200 h-2 rounded-full overflow-hidden">
                        <div
                          className={`h-full transition-all duration-300 ${
                            keywordAnalysis.matchRate >= 70
                              ? 'bg-emerald-600'
                              : keywordAnalysis.matchRate >= 40
                              ? 'bg-amber-500'
                              : 'bg-red-500'
                          }`}
                          style={{ width: `${keywordAnalysis.matchRate}%` }}
                        />
                      </div>
                    </div>

                    <div>
                      <h3 className="text-xs font-bold text-red-700 mb-1.5">
                        Missing Keywords ({keywordAnalysis.missing.length}) — Click to add to Skills
                      </h3>
                      {keywordAnalysis.missing.length === 0 ? (
                        <p className="text-xs text-emerald-700 bg-emerald-50 p-2 rounded">
                          Great job! All extracted keywords are present in your resume.
                        </p>
                      ) : (
                        <div className="flex flex-wrap gap-1.5">
                          {keywordAnalysis.missing.map((kw, idx) => (
                            <button
                              key={idx}
                              onClick={() => addKeywordToSkills(kw)}
                              title="Click to append to your Tools & Platforms skills"
                              className="text-xs bg-red-50 hover:bg-red-100 text-red-800 border border-red-200 px-2.5 py-1 rounded-md transition cursor-pointer"
                            >
                              + {kw}
                            </button>
                          ))}
                        </div>
                      )}
                    </div>

                    <div>
                      <h3 className="text-xs font-bold text-emerald-700 mb-1.5">
                        Matched Keywords ({keywordAnalysis.matched.length})
                      </h3>
                      <div className="flex flex-wrap gap-1.5">
                        {keywordAnalysis.matched.map((kw, idx) => (
                          <span
                            key={idx}
                            className="text-xs bg-emerald-50 text-emerald-800 border border-emerald-200 px-2.5 py-1 rounded-md"
                          >
                            ✓ {kw}
                          </span>
                        ))}
                      </div>
                    </div>
                  </>
                )}
              </div>
            )}
          </div>
        </aside>

        {/* RIGHT PANEL: ATS-OPTIMIZED SINGLE-COLUMN A4 PREVIEW */}
        <main className="w-full lg:w-[55%] p-6 lg:p-10 flex justify-center overflow-y-auto lg:max-h-[calc(100vh-52px)]">
          <div
            className={`resume-sheet bg-white w-[210mm] h-[297mm] overflow-hidden px-12 py-10 shadow-xl text-black ${fontStyle}`}
          >
            {/* Header */}
            <header className={`border-b-2 ${accentBorder} pb-3 mb-4 text-center`}>
              <h1 className="text-2xl font-bold uppercase tracking-wide">
                {resume.personal.name}
              </h1>
              {resume.personal.role && (
                <p className={`text-sm font-semibold ${accentText} mt-0.5`}>
                  {resume.personal.role}
                </p>
              )}
              <p className="text-xs text-neutral-800 mt-1.5">
                {[
                  resume.personal.location,
                  resume.personal.phone,
                  resume.personal.email,
                  resume.personal.linkedin,
                  resume.personal.github,
                ]
                  .filter(Boolean)
                  .join('  |  ')}
              </p>
            </header>

            {/* Summary */}
            {resume.summary && (
              <section className="mb-4">
                <h2 className={`text-xs font-bold uppercase tracking-wider border-b ${accentBorder} pb-0.5 mb-1.5 ${accentText}`}>
                  Professional Summary
                </h2>
                <p className="text-xs leading-relaxed text-neutral-900">{resume.summary}</p>
              </section>
            )}

            {/* Technical Skills */}
            {(resume.skills.languages || resume.skills.frameworks || resume.skills.tools) && (
              <section className="mb-4">
                <h2 className={`text-xs font-bold uppercase tracking-wider border-b ${accentBorder} pb-0.5 mb-1.5 ${accentText}`}>
                  Technical Skills
                </h2>
                <div className="text-xs space-y-1 text-neutral-900">
                  {resume.skills.languages && (
                    <p>
                      <span className="font-bold">Languages:</span> {resume.skills.languages}
                    </p>
                  )}
                  {resume.skills.frameworks && (
                    <p>
                      <span className="font-bold">Frameworks & Libraries:</span> {resume.skills.frameworks}
                    </p>
                  )}
                  {resume.skills.tools && (
                    <p>
                      <span className="font-bold">Tools & Platforms:</span> {resume.skills.tools}
                    </p>
                  )}
                </div>
              </section>
            )}

            {/* Work Experience */}
            {resume.experience.length > 0 && (
              <section className="mb-4">
                <h2 className={`text-xs font-bold uppercase tracking-wider border-b ${accentBorder} pb-0.5 mb-2 ${accentText}`}>
                  Experience
                </h2>
                <div className="space-y-3">
                  {resume.experience.map((exp) => (
                    <div key={exp.id}>
                      <div className="flex justify-between items-baseline text-xs">
                        <span className="font-bold text-neutral-950">
                          {exp.title} {exp.company && `— ${exp.company}`}
                        </span>
                        <span className="text-neutral-700 font-medium">{exp.duration}</span>
                      </div>
                      {exp.location && (
                        <p className="text-[11px] italic text-neutral-700">{exp.location}</p>
                      )}
                      <ul className="list-disc ml-4 mt-1 space-y-0.5 text-xs text-neutral-900">
                        {exp.bullets
                          .split('\n')
                          .filter((line) => line.trim())
                          .map((bullet, i) => (
                            <li key={i} className="leading-snug">
                              {bullet.replace(/^[-•*]\s*/, '')}
                            </li>
                          ))}
                      </ul>
                    </div>
                  ))}
                </div>
              </section>
            )}

            {/* Projects */}
            {resume.projects.length > 0 && (
              <section className="mb-4">
                <h2 className={`text-xs font-bold uppercase tracking-wider border-b ${accentBorder} pb-0.5 mb-2 ${accentText}`}>
                  Projects
                </h2>
                <div className="space-y-3">
                  {resume.projects.map((proj) => (
                    <div key={proj.id}>
                      <div className="flex justify-between items-baseline text-xs">
                        <span>
                          <span className="font-bold text-neutral-950">{proj.name}</span>
                          {proj.tech && <span className="text-neutral-700"> | {proj.tech}</span>}
                        </span>
                        {proj.link && <span className="text-[11px] text-neutral-700">{proj.link}</span>}
                      </div>
                      <ul className="list-disc ml-4 mt-1 space-y-0.5 text-xs text-neutral-900">
                        {proj.bullets
                          .split('\n')
                          .filter((line) => line.trim())
                          .map((bullet, i) => (
                            <li key={i} className="leading-snug">
                              {bullet.replace(/^[-•*]\s*/, '')}
                            </li>
                          ))}
                      </ul>
                    </div>
                  ))}
                </div>
              </section>
            )}

            {/* Education */}
            {resume.education.length > 0 && (
              <section>
                <h2 className={`text-xs font-bold uppercase tracking-wider border-b ${accentBorder} pb-0.5 mb-2 ${accentText}`}>
                  Education
                </h2>
                <div className="space-y-2">
                  {resume.education.map((edu) => (
                    <div key={edu.id} className="flex justify-between items-baseline text-xs">
                      <div>
                        <p className="font-bold text-neutral-950">{edu.degree}</p>
                        <p className="text-neutral-800">
                          {edu.institution} {edu.score && `• ${edu.score}`}
                        </p>
                      </div>
                      <span className="text-neutral-700 font-medium">{edu.duration}</span>
                    </div>
                  ))}
                </div>
              </section>
            )}
          </div>
        </main>
      </div>
    </div>
  );
}

function Input({ label, name, value, onChange }) {
  return (
    <div>
      <label className="block text-xs font-semibold text-slate-600 mb-1">{label}</label>
      <input
        name={name}
        value={value}
        onChange={onChange}
        className="w-full border border-slate-300 rounded-lg px-2.5 py-1.5 text-sm bg-white focus:ring-2 focus:ring-slate-900 focus:outline-none"
      />
    </div>
  );
}
