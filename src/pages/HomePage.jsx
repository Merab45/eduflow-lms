import { useEffect, useState } from "react";
import {
  ArrowDownRight,
  ArrowRight,
  Award,
  BookOpen,
  CalendarDays,
  ChartNoAxesColumnIncreasing,
  Check,
  CheckCircle2,
  ClipboardCheck,
  Download,
  FileDown,
  FileCheck2,
  GraduationCap,
  Library,
  Menu,
  MonitorCheck,
  Pause,
  Play,
  Search,
  School,
  ShieldCheck,
  SlidersHorizontal,
  UsersRound,
  X,
  Zap,
} from "lucide-react";
import "./home.css";
import { supabase } from "../lib/supabase.js";

// Public landing page content is kept in data arrays for easy editing.
const features = [
  {
    icon: BookOpen,
    title: "Course catalogue",
    text: "Browse programmes published by your institution.",
    status: "Published courses only",
  },
  {
    icon: ChartNoAxesColumnIncreasing,
    title: "Student Dashboard",
    text: "Check account access and the learning areas enabled for you.",
    status: "Account access",
  },
  {
    icon: ClipboardCheck,
    title: "Assignment Management",
    text: "Assignment tools will appear when your institution connects them.",
    status: "Planned",
  },
  {
    icon: MonitorCheck,
    title: "Online Exams",
    text: "Online assessments are planned for a later release.",
    status: "Planned",
  },
  {
    icon: Award,
    title: "Academic Results",
    text: "Results will appear when academic records are connected.",
    status: "Planned",
  },
  {
    icon: UsersRound,
    title: "Lecturer Tools",
    text: "Teaching tools are being prepared for institution setup.",
    status: "Planned",
  },
];
const steps = [
  ["01", "Get admitted", "Apply directly to your chosen college through its official admissions process. EduFlow does not process college admission applications."],
  ["02", "Create an LMS account", "Once eligible, register with your admission number and institution email address."],
  ["03", "Confirm your email", "Open the confirmation link sent by Supabase Auth to verify your email address."],
  ["04", "Wait for institution approval", "Your institution verifies your details and activates your LMS access."],
];

const studentPhotos = [
  {
    title: "Learning together",
    location: "Pwani University",
    image:
      "https://upload.wikimedia.org/wikipedia/commons/thumb/4/48/Students_at_Pwani_University,_Kenya.jpg/640px-Students_at_Pwani_University,_Kenya.jpg",
    source:
      "https://commons.wikimedia.org/wiki/File:Students_at_Pwani_University,_Kenya.jpg",
    author: "Ms Kabintie",
    license: "CC BY-SA 4.0",
    licenseUrl: "https://creativecommons.org/licenses/by-sa/4.0/",
    alt: "Students taking part in a learning session at Pwani University in Kenya",
  },
  {
    title: "Digital learning",
    location: "Kenya",
    image:
      "https://upload.wikimedia.org/wikipedia/commons/thumb/7/7f/A_student_reading_from_a_laptop.jpg/640px-A_student_reading_from_a_laptop.jpg",
    source:
      "https://commons.wikimedia.org/wiki/File:A_student_reading_from_a_laptop.jpg",
    author: "Jaokov",
    license: "CC BY-SA 4.0",
    licenseUrl: "https://creativecommons.org/licenses/by-sa/4.0/",
    alt: "A student in Kenya reading from a laptop",
  },
  {
    title: "Campus library",
    location: "Kenyatta University, Nairobi",
    image:
      "https://upload.wikimedia.org/wikipedia/commons/thumb/4/4c/Kenyatta_University_Library_View_from_the_Central_Adminstration_Complex.jpg/640px-Kenyatta_University_Library_View_from_the_Central_Adminstration_Complex.jpg",
    source:
      "https://commons.wikimedia.org/wiki/File:Kenyatta_University_Library_View_from_the_Central_Adminstration_Complex.jpg",
    author: "Endesia94",
    license: "CC BY-SA 4.0",
    licenseUrl: "https://creativecommons.org/licenses/by-sa/4.0/",
    alt: "The Kenyatta University library in Nairobi, Kenya",
  },
  {
    title: "Campus life",
    location: "Strathmore University",
    image:
      "https://upload.wikimedia.org/wikipedia/commons/thumb/d/d7/Strathmore-University.jpg/640px-Strathmore-University.jpg",
    source:
      "https://commons.wikimedia.org/wiki/File:Strathmore-University.jpg",
    author: "Strathmore University Kenya",
    license: "CC BY-SA 4.0",
    licenseUrl: "https://creativecommons.org/licenses/by-sa/4.0/",
    alt: "Students walking to class at Strathmore University in Nairobi",
  },
  {
    title: "Graduation day",
    location: "Nairobi, Kenya",
    image:
      "https://upload.wikimedia.org/wikipedia/commons/thumb/1/11/Kenyan_Graduate.jpg/640px-Kenyan_Graduate.jpg",
    source:
      "https://commons.wikimedia.org/wiki/File:Kenyan_Graduate.jpg",
    author: "Ongagabrian",
    license: "CC BY 3.0",
    licenseUrl: "https://creativecommons.org/licenses/by/3.0/",
    alt: "A Kenyan university graduate celebrating in cap and gown",
  },
  {
    title: "Future health leaders",
    location: "Kenya",
    image:
      "https://upload.wikimedia.org/wikipedia/commons/thumb/0/08/Medical_students.jpg/500px-Medical_students.jpg",
    source:
      "https://commons.wikimedia.org/wiki/File:Medical_students.jpg",
    author: "Wambui Mash",
    license: "CC BY-SA 4.0",
    licenseUrl: "https://creativecommons.org/licenses/by-sa/4.0/",
    alt: "Medical students in Kenya",
  },
];
// Lightweight wordmark variant used only within the public landing page.
function BrandMark({ light = false }) {
  return (
    <a
      className={`home-brand${light ? " home-brand-light" : ""}`}
      href="#home"
      aria-label="EduFlow LMS home"
    >
      <span className="home-brand-icon">
        <GraduationCap size={21} strokeWidth={2.2} />
      </span>
      <span>
        EduFlow <i>LMS</i>
      </span>
    </a>
  );
}

// Kenyan campus photography gives the landing page an authentic, local feel.
function StudentShowcase({ prefersReducedMotion }) {
  const [manualPause, setManualPause] = useState(null);
  const isPaused = manualPause ?? prefersReducedMotion;

  const renderPhotoGroup = (isDuplicate = false) => (
    <div
      className="student-photo-group"
      aria-hidden={isDuplicate ? "true" : undefined}
    >
      {studentPhotos.map((photo, index) => (
        <figure className="student-photo-card" key={photo.title}>
          <img
            src={photo.image}
            alt={isDuplicate ? "" : photo.alt}
            loading={isDuplicate || index > 0 ? "lazy" : "eager"}
            fetchPriority={!isDuplicate && index === 0 ? "high" : "auto"}
            decoding="async"
          />
          <figcaption className="student-photo-caption">
            <span>{photo.location}</span>
            <b>{photo.title}</b>
          </figcaption>
        </figure>
      ))}
    </div>
  );

  return (
    <div className="student-showcase" data-carousel-motion={isPaused ? "paused" : "running"}>
      <div
        className="student-carousel-viewport"
        role="region"
        aria-label="Photos of Kenyan university and college students"
      >
        <div className="student-carousel-track">
          {renderPhotoGroup()}
          {renderPhotoGroup(true)}
        </div>
      </div>
      <button
        className="carousel-motion-toggle"
        type="button"
        aria-pressed={isPaused}
        aria-label={isPaused ? "Resume student photo carousel" : "Pause student photo carousel"}
        onClick={() => setManualPause(!isPaused)}
      >
        {isPaused ? <Play size={14} fill="currentColor" /> : <Pause size={14} />}
        <span>{isPaused ? "Resume photos" : "Pause photos"}</span>
      </button>
    </div>
  );
}

function PhotoCredits() {
  return (
    <section className="footer-photo-credits" aria-labelledby="photo-credits-title">
      <h2 id="photo-credits-title">Student photo credits</h2>
      <ul>
        {studentPhotos.map((photo) => (
          <li key={photo.title}>
            <a href={photo.source} target="_blank" rel="noreferrer">{photo.title}</a>
            {" by "}{photo.author}{" · "}
            <a href={photo.licenseUrl} target="_blank" rel="noreferrer">{photo.license}</a>
          </li>
        ))}
      </ul>
    </section>
  );
}
export default function HomePage({ onLogin, onAdminLogin, onSignOut, user, profile }) {
  const [menuOpen, setMenuOpen] = useState(false);
  const [courses, setCourses] = useState([]);
  const [courseSearch, setCourseSearch] = useState("");
  const [departmentFilter, setDepartmentFilter] = useState("all");
  const [levelFilter, setLevelFilter] = useState("all");
  const [coursesLoading, setCoursesLoading] = useState(true);
  const [coursesError, setCoursesError] = useState("");
  const [prefersReducedMotion, setPrefersReducedMotion] = useState(() =>
    window.matchMedia("(prefers-reduced-motion: reduce)").matches,
  );

  useEffect(() => {
    let isMounted = true;

    const loadCourses = async () => {
      if (!supabase) {
        setCoursesError("The course catalogue is not configured in this environment.");
        setCoursesLoading(false);
        return;
      }

      try {
        const { data, error } = await supabase
          .from("courses")
          .select("id, name, course_code, department, level, duration, entry_requirements, description")
          .eq("published", true)
          .order("name", { ascending: true });

        if (error) throw error;
        if (isMounted) setCourses(data ?? []);
      } catch {
        if (isMounted) {
          setCoursesError("The course catalogue is not available yet. Please check back with your institution.");
        }
      } finally {
        if (isMounted) setCoursesLoading(false);
      }
    };

    loadCourses();

    return () => {
      isMounted = false;
    };
  }, []);

  useEffect(() => {
    const motionPreference = window.matchMedia("(prefers-reduced-motion: reduce)");
    const updateMotionPreference = (event) => setPrefersReducedMotion(event.matches);
    motionPreference.addEventListener("change", updateMotionPreference);
    return () => motionPreference.removeEventListener("change", updateMotionPreference);
  }, []);

  const close = () => setMenuOpen(false);
  const login = () => {
    close();
    onLogin();
  };
  const adminLogin = () => {
    close();
    onAdminLogin();
  };
  const departments = [...new Set(courses.map((course) => course.department).filter(Boolean))].sort();
  const levels = [...new Set(courses.map((course) => course.level).filter(Boolean))].sort();
  const normalizedSearch = courseSearch.trim().toLowerCase();
  const visibleCourses = courses.filter((course) => {
    const matchesSearch = !normalizedSearch || [
      course.name,
      course.course_code,
      course.department,
      course.level,
    ].some((value) => String(value ?? "").toLowerCase().includes(normalizedSearch));

    return (
      matchesSearch &&
      (departmentFilter === "all" || course.department === departmentFilter) &&
      (levelFilter === "all" || course.level === levelFilter)
    );
  });
  const nav = [
    ["About", "#about"],
    ["Courses", "#courses"],
    ["Admissions", "#admissions"],
    ["Learning Platform", "#portal"],
    ["Contact", "#contact"],
  ];
  return (
    <div className="public-home">
      <header className="home-header">
        <div className="home-nav-wrap">
          <BrandMark />
          <button
            className="home-menu-toggle"
            onClick={() => setMenuOpen((v) => !v)}
            aria-label={
              menuOpen ? "Close navigation menu" : "Open navigation menu"
            }
            aria-expanded={menuOpen}
          >
            {menuOpen ? <X size={22} /> : <Menu size={22} />}
          </button>
          <nav
            className={`home-nav${menuOpen ? " home-nav-open" : ""}`}
            aria-label="Main navigation"
          >
            <a className="nav-home" href="#home" onClick={close}>
              Home
            </a>
            {nav.map(([label, href]) => (
              <a key={label} href={href} onClick={close}>
                {label}
              </a>
            ))}
            {!user && (
              <button className="home-admin-login-link" onClick={adminLogin}>
                Administrator sign in
              </button>
            )}
            <div className="mobile-nav-actions">
              {user ? (
                <>
                  <span className="home-auth-email">
                    {profile?.full_name || user.email}
                    {profile?.role === "lecturer_pending"
                      ? " · Pending lecturer approval"
                      : profile?.account_status === "pending"
                        ? " · Pending institution verification"
                        : ""}
                  </span>
                  <button className="home-login" onClick={onSignOut}>
                    Sign out
                  </button>
                </>
              ) : (
                <>
                  <button className="home-login" onClick={login}>
                    Login
                  </button>
                  <button
                    className="home-button home-button-primary"
                    onClick={login}
                  >
                    Get Started <ArrowRight size={16} />
                  </button>
                </>
              )}
            </div>
          </nav>
          <div className="desktop-nav-actions">
            {user ? (
              <>
                <span className="home-auth-email">
                  {profile?.full_name || user.email}
                  {profile?.role === "lecturer_pending"
                    ? " · Pending lecturer approval"
                    : profile?.account_status === "pending"
                      ? " · Pending institution verification"
                      : ""}
                </span>
                <button className="home-login" onClick={onSignOut}>
                  Sign out
                </button>
              </>
            ) : (
              <>
                <button className="home-login" onClick={login}>
                  Login
                </button>
                <button className="home-button home-button-primary" onClick={login}>
                  Get Started <ArrowRight size={16} />
                </button>
              </>
            )}
          </div>
        </div>
      </header>

      <main>
        <section className="home-hero" id="home">
          <div className="hero-inner">
            <div className="hero-copy">
              <span className="hero-badge">
                <span>
                  <Zap size={13} fill="currentColor" />
                </span>{" "}
                Digital Campus Kenya{" "}
                <i className="flag-accent">
                  <b />
                  <b />
                  <b />
                </i>
              </span>
              <h1>
                Welcome to <span>EduFlow LMS.</span>
              </h1>
              <p className="hero-description">
                Your digital campus for course materials, assignments and
                academic progress. Learn in Kenya and grow for the world.
              </p>
              <div className="hero-actions">
                <button
                  className="home-button home-button-primary hero-primary"
                  onClick={login}
                >
                  Get Started <ArrowRight size={17} />
                </button>
                <a
                  className="home-button home-button-secondary"
                  href="#courses"
                >
                  <span className="play-icon">
                    <Play size={12} fill="currentColor" />
                  </span>{" "}
                  Explore Courses
                </a>
              </div>
              <div className="hero-trust">
                <span className="trust-icon">
                  <Check size={13} />
                </span>{" "}
                Designed for Colleges and TVET Institutions{" "}
                <span className="trust-line" />
              </div>
            </div>
            <StudentShowcase prefersReducedMotion={prefersReducedMotion} />
          </div>
          <a className="scroll-cue" href="#about">
            <span>SCROLL TO EXPLORE</span>
            <ArrowDownRight size={16} />
          </a>
        </section>

        <section className="quick-access-section section-pad" id="about">
          <div className="section-heading">
            <span className="section-kicker">A CLEAR PLACE TO BEGIN</span>
            <h2>Find your <span>next step</span></h2>
            <p>Move from course discovery to your learning workspace with direct, useful links.</p>
          </div>
          <div className="quick-access-grid">
            {[
              { title: "Explore courses", text: "Search published programmes from your institution.", icon: BookOpen, href: "#courses", action: null },
              { title: "Admissions information", text: "Understand college admission and LMS account access.", icon: School, href: "#admissions", action: null },
              { title: "Student portal", text: "Sign in to reach your student workspace.", icon: GraduationCap, href: null, action: login },
              { title: "Lecturer portal", text: "Sign in with your approved lecturer account.", icon: UsersRound, href: null, action: login },
              { title: "Learning materials", text: "Sign in to check materials your institution has made available.", icon: Library, href: null, action: login },
              { title: "Downloads and resources", text: "See official institution resources when they are published.", icon: Download, href: "#resources", action: null },
            ].map(({ title, text, icon: Icon, href, action }) => (
              <article className="quick-access-card" key={title}>
                <span className="quick-access-icon"><Icon size={19} /></span>
                <h3>{title}</h3>
                <p>{text}</p>
                {href ? (
                  <a href={href}>Open section <ArrowRight size={14} /></a>
                ) : (
                  <button type="button" onClick={action}>Sign in <ArrowRight size={14} /></button>
                )}
              </article>
            ))}
          </div>
        </section>

        <section className="features-section section-pad" id="features">
          <div className="section-heading">
            <span className="section-kicker">
              ONE PLATFORM, MORE POSSIBILITIES
            </span>
            <h2>
              Everything You Need for <span>Smarter Learning</span>
            </h2>
            <p>
              Powerful tools that make learning, teaching and managing education
              easier.
            </p>
          </div>
          <div className="feature-grid">
            {features.map(({ icon: Icon, title, text, status }, i) => (
              <article className="feature-card" key={title}>
                <span className={`feature-icon feature-color-${i}`}>
                  <Icon size={21} />
                </span>
                <span className="feature-index">0{i + 1}</span>
                <h3>{title}</h3>
                <p>{text}</p>
                <span className={`feature-status${status === "Planned" ? " feature-status-planned" : ""}`}>
                  {status}
                </span>
                <span className="feature-arrow">
                  <ArrowRight size={16} />
                </span>
              </article>
            ))}
          </div>
        </section>

        <section className="portal-preview-section section-pad" id="portal">
          <div className="section-heading">
            <span className="section-kicker">TWO PURPOSE-BUILT WORKSPACES</span>
            <h2>Access for <span>students and lecturers</span></h2>
            <p>Use your institution-approved account. EduFlow checks your role and routes you to the correct workspace.</p>
          </div>
          <div className="portal-access-grid">
            <article className="portal-access-card student-access-card">
              <span className="portal-access-icon"><GraduationCap size={22} /></span>
              <span className="portal-access-label">STUDENT WORKSPACE</span>
              <h3>Your learning space</h3>
              <p>Access course materials, assignments, exams, results and progress as your institution connects them.</p>
              <ul>
                <li><BookOpen size={15} /> Enrolled courses and materials</li>
                <li><ClipboardCheck size={15} /> Assignments and assessments</li>
                <li><ChartNoAxesColumnIncreasing size={15} /> Results and learning progress</li>
              </ul>
              <span className="portal-access-status">Account sign-in available · LMS records pending setup</span>
              <button className="home-button home-button-primary" onClick={login}>Student sign in <ArrowRight size={16} /></button>
            </article>
            <article className="portal-access-card lecturer-access-card">
              <span className="portal-access-icon"><UsersRound size={22} /></span>
              <span className="portal-access-label">LECTURER WORKSPACE</span>
              <h3>Tools for teaching</h3>
              <p>Approved lecturers will use a separate workspace for assigned courses and student learning activity.</p>
              <ul>
                <li><BookOpen size={15} /> Assigned courses and materials</li>
                <li><FileCheck2 size={15} /> Student submissions</li>
                <li><CalendarDays size={15} /> Attendance and marks</li>
              </ul>
              <span className="portal-access-status">Lecturer access requires institution approval</span>
              <button className="home-button home-button-secondary" onClick={login}>Lecturer sign in <ArrowRight size={16} /></button>
            </article>
          </div>
        </section>

        <section className="steps-section section-pad" id="admissions">
          <div className="section-heading">
            <span className="section-kicker">ADMISSIONS AND ACCOUNT ACCESS</span>
            <h2>
              From college admission to <span>EduFlow access</span>
            </h2>
            <p>
              College admission is handled by the institution. EduFlow provides an LMS account only; creating one does not admit you to a college.
            </p>
          </div>
          <div className="admissions-boundary-note">
            <School size={18} />
            <p><b>Applying to college?</b> Follow the admissions instructions published by your chosen institution. <b>Already admitted?</b> Register for LMS access and wait for the institution to verify your details.</p>
          </div>
          <div className="steps-grid">
            {steps.map(([number, title, text], i) => (
              <article className="step-card" key={number}>
                <div className="step-top">
                  <span className="step-number">{number}</span>
                  {i < steps.length - 1 && <span className="step-connector" />}
                </div>
                <h3>{title}</h3>
                <p>{text}</p>
              </article>
            ))}
          </div>
        </section>

        <section className="resources-section" id="resources" aria-labelledby="resources-title">
          <div className="resources-card">
            <span className="quick-access-icon"><FileDown size={19} /></span>
            <div>
              <span className="section-kicker">INSTITUTION RESOURCES</span>
              <h2 id="resources-title">Downloads and learning resources</h2>
              <p>No official documents or course resources have been published here yet. Check with your institution for current materials.</p>
            </div>
            <Download size={20} aria-hidden="true" />
          </div>
        </section>

        <section className="courses-section section-pad" id="courses">
          <div className="courses-heading">
            <div className="section-heading section-heading-left">
              <span className="section-kicker">LEARN WITH PURPOSE</span>
              <h2>
                Explore <span>Published Courses</span>
              </h2>
              <p>
                Search the programmes your institution has published to EduFlow.
              </p>
            </div>
          </div>
          <div className="course-filters" role="search" aria-label="Search the course catalogue">
            <label className="course-search-field">
              <Search size={17} aria-hidden="true" />
              <input
                type="search"
                value={courseSearch}
                onChange={(event) => setCourseSearch(event.target.value)}
                placeholder="Search course name, code, department or level"
                aria-label="Search courses"
              />
            </label>
            <label className="course-select-field">
              <SlidersHorizontal size={16} aria-hidden="true" />
              <span className="sr-only">Filter courses by department</span>
              <select value={departmentFilter} onChange={(event) => setDepartmentFilter(event.target.value)}>
                <option value="all">All departments</option>
                {departments.map((department) => <option key={department} value={department}>{department}</option>)}
              </select>
            </label>
            <label className="course-select-field">
              <span className="sr-only">Filter courses by level</span>
              <select value={levelFilter} onChange={(event) => setLevelFilter(event.target.value)}>
                <option value="all">All levels</option>
                {levels.map((level) => <option key={level} value={level}>{level}</option>)}
              </select>
            </label>
          </div>
          {coursesLoading ? (
            <div className="catalogue-empty-state" role="status">Loading published courses…</div>
          ) : coursesError ? (
            <div className="catalogue-empty-state" role="status">{coursesError}</div>
          ) : visibleCourses.length ? (
            <div className="course-grid">
              {visibleCourses.map((course) => (
                <article className="course-card" key={course.id}>
                  <div className="course-card-topline">
                    <span className="course-image-mark"><BookOpen size={19} /></span>
                    {course.course_code && <span className="course-code">{course.course_code}</span>}
                  </div>
                  <div className="course-info">
                    <h3>{course.name}</h3>
                    {course.description && <p>{course.description}</p>}
                    <dl className="course-details">
                      {course.department && <div><dt>Department</dt><dd>{course.department}</dd></div>}
                      {course.level && <div><dt>Level</dt><dd>{course.level}</dd></div>}
                      {course.duration && <div><dt>Duration</dt><dd>{course.duration}</dd></div>}
                      {course.entry_requirements && <div><dt>Entry requirements</dt><dd>{course.entry_requirements}</dd></div>}
                    </dl>
                  </div>
                </article>
              ))}
            </div>
          ) : courses.length ? (
            <div className="catalogue-empty-state" role="status">No published courses match those filters.</div>
          ) : (
            <div className="catalogue-empty-state" role="status">
              <BookOpen size={20} />
              <b>No courses have been published yet.</b>
              <span>The catalogue will show official course details after your institution adds them.</span>
            </div>
          )}
        </section>

        <section className="cta-section">
          <div className="cta-orb cta-orb-a" />
          <div className="cta-orb cta-orb-b" />
          <div className="cta-content">
            <span className="cta-kicker">
              <GraduationCap size={15} /> YOUR FUTURE, IN REACH
            </span>
            <h2>
              Your Learning Journey
              <br />
              Starts Here
            </h2>
            <p>
              Join a smarter digital learning environment designed to help
              students and institutions succeed.
            </p>
            <button className="home-button cta-button" onClick={login}>
              Get Started Today <ArrowRight size={17} />
            </button>
            <span className="cta-caption">
              <CheckCircle2 size={14} /> Your institution will help you get
              started
            </span>
          </div>
          <div className="cta-illustration">
            <div className="cta-book cta-book-back" />
            <div className="cta-book cta-book-front">
              <GraduationCap size={41} />
              <span>
                YOUR
                <br />
                NEXT CHAPTER
              </span>
            </div>
            <span className="cta-star star-a">✦</span>
            <span className="cta-star star-b">✳</span>
          </div>
        </section>
      </main>

      <footer className="home-footer" id="contact">
        <div className="footer-main">
          <div className="footer-brand-col">
            <BrandMark />
            <p>
              A connected learning space for students, lecturers and
              institutions across Kenya.
            </p>
          </div>
          <div className="footer-links">
            <h3>Explore</h3>
            <a href="#home">Home</a>
            <a href="#about">About EduFlow</a>
            <a href="#courses">Course catalogue</a>
            <a href="#admissions">Admissions information</a>
            <a href="#features">Platform features</a>
          </div>
          <div className="footer-links">
            <h3>Student and lecturer support</h3>
            <button onClick={login}>Student sign in</button>
            <button onClick={login}>Lecturer sign in</button>
            <a href="#resources">Downloads and resources</a>
            <a href="#contact">Help and support</a>
          </div>
          <div className="footer-links footer-contact">
            <h3>Get in touch</h3>
            <span>Made for learning in Kenya</span>
            <span>Institution contact details have not been provided yet.</span>
            {!user && <button onClick={adminLogin}>Administrator sign in</button>}
          </div>
        </div>
        <PhotoCredits />
        <div className="footer-policy-note" id="policies">
          <ShieldCheck size={16} />
          <p>Privacy policy and terms documents have not been provided by the institution. They should be published here before account holders are asked to accept them.</p>
        </div>
        <div className="footer-bottom">
          <span>
            © {new Date().getFullYear()} EduFlow LMS. All rights reserved.
          </span>
          <span>
            Designed for colleges and TVET institutions in Kenya{" "}
            <span className="kenya-dot">●</span>
          </span>
          <span className="footer-policy-links">
            <a href="#policies">Privacy policy</a>
            <a href="#policies">Terms and conditions</a>
          </span>
        </div>
      </footer>
    </div>
  );
}
