import { useEffect, useState } from "react";
import {
  ArrowDownRight,
  ArrowRight,
  Award,
  BookOpen,
  Camera,
  CalendarDays,
  ChartNoAxesColumnIncreasing,
  Check,
  CheckCircle2,
  ClipboardCheck,
  FileCheck2,
  GraduationCap,
  LayoutDashboard,
  Menu,
  MessageSquareText,
  MonitorCheck,
  Mail,
  Pause,
  Play,
  UsersRound,
  X,
  Zap,
} from "lucide-react";
import "./home.css";

// Public landing page content is kept in data arrays for easy editing.
const features = [
  {
    icon: BookOpen,
    title: "Online Courses",
    text: "Access learning materials and course content anytime.",
  },
  {
    icon: ChartNoAxesColumnIncreasing,
    title: "Student Dashboard",
    text: "Monitor your learning progress and academic activities.",
  },
  {
    icon: ClipboardCheck,
    title: "Assignment Management",
    text: "Submit assignments and receive feedback online.",
  },
  {
    icon: MonitorCheck,
    title: "Online Exams",
    text: "Take quizzes and assessments digitally.",
  },
  {
    icon: Award,
    title: "Academic Results",
    text: "View grades and track your performance.",
  },
  {
    icon: UsersRound,
    title: "Lecturer Tools",
    text: "Manage courses, learning materials and students.",
  },
];
const stats = [
  { value: "100+", label: "Courses", icon: BookOpen },
  { value: "1,000+", label: "Students", icon: UsersRound },
  { value: "50+", label: "Lecturers", icon: GraduationCap },
  { value: "10+", label: "Departments", icon: ChartNoAxesColumnIncreasing },
];
const steps = [
  [
    "01",
    "Create Your Account",
    "Register with your institution email and student details. Your institution verifies your account.",
  ],
  ["02", "Access Your Courses", "Sign in and explore courses made available through your institution."],
  [
    "03",
    "Learn and Grow",
    "Study materials, complete assignments and track your progress.",
  ],
];
const courses = [
  {
    name: "Information Technology",
    desc: "Build practical digital skills for a connected world.",
    category: "COMPUTING",
    image:
      "https://images.unsplash.com/photo-1519389950473-47ba0277781c?auto=format&fit=crop&w=900&q=85",
    color: "it",
  },
  {
    name: "Business Management",
    desc: "Develop the skills to lead teams and grow organisations.",
    category: "BUSINESS",
    image:
      "https://images.unsplash.com/photo-1556761175-b413da4baf72?auto=format&fit=crop&w=900&q=85",
    color: "business",
  },
  {
    name: "Electrical Engineering",
    desc: "Learn the systems that power homes, industry and more.",
    category: "ENGINEERING",
    image:
      "https://images.unsplash.com/photo-1473341304170-971dccb5ac1e?auto=format&fit=crop&w=900&q=85",
    color: "engineering",
  },
  {
    name: "Hospitality Management",
    desc: "Create memorable guest experiences through service.",
    category: "HOSPITALITY",
    image:
      "https://images.unsplash.com/photo-1414235077428-338989a2e8c0?auto=format&fit=crop&w=900&q=85",
    color: "hospitality",
  },
];

const studentPhotos = [
  {
    title: "Computer lab",
    location: "Lulu Girls High School, Diani",
    image:
      "https://upload.wikimedia.org/wikipedia/commons/thumb/3/32/LG_Comp_Lab.jpg/960px-LG_Comp_Lab.jpg",
    source: "https://commons.wikimedia.org/wiki/File:LG_Comp_Lab.jpg",
    author: "NjeruMM",
    license: "CC BY-SA 4.0",
    licenseUrl: "https://creativecommons.org/licenses/by-sa/4.0/",
    alt: "Students working in a computer laboratory at Lulu Girls High School in Diani, Kenya",
  },
  {
    title: "Learning together",
    location: "Pwani University",
    image:
      "https://upload.wikimedia.org/wikipedia/commons/thumb/4/48/Students_at_Pwani_University,_Kenya.jpg/960px-Students_at_Pwani_University,_Kenya.jpg",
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
      "https://upload.wikimedia.org/wikipedia/commons/thumb/7/7f/A_student_reading_from_a_laptop.jpg/960px-A_student_reading_from_a_laptop.jpg",
    source:
      "https://commons.wikimedia.org/wiki/File:A_student_reading_from_a_laptop.jpg",
    author: "Jaokov",
    license: "CC BY-SA 4.0",
    licenseUrl: "https://creativecommons.org/licenses/by-sa/4.0/",
    alt: "A Kenyan student reading from a laptop",
  },
  {
    title: "Campus library",
    location: "Kenyatta University, Nairobi",
    image:
      "https://upload.wikimedia.org/wikipedia/commons/thumb/4/4c/Kenyatta_University_Library_View_from_the_Central_Adminstration_Complex.jpg/960px-Kenyatta_University_Library_View_from_the_Central_Adminstration_Complex.jpg",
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
      "https://upload.wikimedia.org/wikipedia/commons/thumb/d/d7/Strathmore-University.jpg/960px-Strathmore-University.jpg",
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
      "https://upload.wikimedia.org/wikipedia/commons/thumb/1/11/Kenyan_Graduate.jpg/960px-Kenyan_Graduate.jpg",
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
      {studentPhotos.map((photo) => (
        <figure className="student-photo-card" key={photo.title}>
          <img
            src={photo.image}
            alt={isDuplicate ? "" : photo.alt}
            loading={isDuplicate ? "lazy" : "eager"}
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
  const [prefersReducedMotion, setPrefersReducedMotion] = useState(() =>
    window.matchMedia("(prefers-reduced-motion: reduce)").matches,
  );

  useEffect(() => {
    const motionPreference = window.matchMedia("(prefers-reduced-motion: reduce)");
    const updateMotionPreference = (event) => setPrefersReducedMotion(event.matches);
    motionPreference.addEventListener("change", updateMotionPreference);
    return () => motionPreference.removeEventListener("change", updateMotionPreference);
  }, []);

  const carouselPaused = prefersReducedMotion;
  const close = () => setMenuOpen(false);
  const login = () => {
    close();
    onLogin();
  };
  const adminLogin = () => {
    close();
    onAdminLogin();
  };
  const nav = [
    ["About", "#about"],
    ["Courses", "#courses"],
    ["Features", "#features"],
    ["Portal preview", "#portal"],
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

        <section className="stats-section" id="about">
          <div className="stats-wrap">
            {stats.map(({ value, label, icon: Icon }) => (
              <div className="stat-item" key={label}>
                <span className="stat-icon">
                  <Icon size={18} />
                </span>
                <div>
                  <b>{value}</b>
                  <small>{label}</small>
                </div>
              </div>
            ))}
          </div>
          <p className="stats-caption">
            Demonstration figures for the design · replace with institutional data
          </p>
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
            {features.map(({ icon: Icon, title, text }, i) => (
              <article className="feature-card" key={title}>
                <span className={`feature-icon feature-color-${i}`}>
                  <Icon size={21} />
                </span>
                <span className="feature-index">0{i + 1}</span>
                <h3>{title}</h3>
                <p>{text}</p>
                <span className="feature-arrow">
                  <ArrowRight size={16} />
                </span>
              </article>
            ))}
          </div>
        </section>

        <section className="portal-preview-section section-pad" id="portal">
          <div className="portal-preview-copy">
            <span className="section-kicker">A CLEAR VIEW OF WHAT’S NEXT</span>
            <h2>
              One student portal.
              <br />
              <span>Your learning, in focus.</span>
            </h2>
            <p>
              Bring courses, assignments and academic progress together in a
              single, easy-to-follow learning space.
            </p>
            <ul className="portal-benefits">
              <li>
                <CheckCircle2 size={17} /> See course progress at a glance
              </li>
              <li>
                <CheckCircle2 size={17} /> Keep track of upcoming coursework
              </li>
              <li>
                <CheckCircle2 size={17} /> Find results and learning resources
              </li>
            </ul>
            <button className="courses-link" onClick={login}>
              Student login <ArrowRight size={16} />
            </button>
          </div>

          <div
            className="portal-preview-card"
            role="region"
            aria-label="Sample student portal interface preview"
          >
            <div className="portal-preview-topbar">
              <span className="portal-preview-brand">
                <span>
                  <GraduationCap size={16} />
                </span>
                EduFlow
              </span>
              <span className="portal-preview-label">SAMPLE PREVIEW</span>
              <span className="portal-preview-avatar">S</span>
            </div>
            <div className="portal-preview-body">
              <aside className="portal-preview-sidebar" aria-hidden="true">
                <span className="is-active">
                  <LayoutDashboard size={15} />
                </span>
                <span>
                  <BookOpen size={15} />
                </span>
                <span>
                  <FileCheck2 size={15} />
                </span>
                <span>
                  <ChartNoAxesColumnIncreasing size={15} />
                </span>
              </aside>
              <div className="portal-preview-main">
                <div className="portal-preview-heading">
                  <div>
                    <small>STUDENT WORKSPACE</small>
                    <h3>Good morning, learner</h3>
                  </div>
                  <span>
                    <CalendarDays size={15} /> This week
                  </span>
                </div>
                <div className="portal-preview-metrics">
                  <div>
                    <small>MY COURSES</small>
                    <b>04</b>
                    <span>Enrolled units</span>
                  </div>
                  <div>
                    <small>PROGRESS</small>
                    <b>68%</b>
                    <span>Across courses</span>
                  </div>
                  <div>
                    <small>TO DO</small>
                    <b>03</b>
                    <span>Upcoming tasks</span>
                  </div>
                </div>
                <div className="portal-preview-lower">
                  <div className="portal-course-progress">
                    <div className="portal-panel-title">
                      <b>Course progress</b>
                      <span>View all</span>
                    </div>
                    <div className="portal-course-row">
                      <span className="portal-course-symbol">IT</span>
                      <div>
                        <b>Information Technology</b>
                        <small>Module 4 of 6</small>
                        <i>
                          <em style={{ width: "72%" }} />
                        </i>
                      </div>
                      <strong>72%</strong>
                    </div>
                    <div className="portal-course-row">
                      <span className="portal-course-symbol portal-course-symbol-green">
                        BM
                      </span>
                      <div>
                        <b>Business Management</b>
                        <small>Module 2 of 5</small>
                        <i>
                          <em style={{ width: "46%" }} />
                        </i>
                      </div>
                      <strong>46%</strong>
                    </div>
                  </div>
                  <div className="portal-next-task">
                    <div className="portal-panel-title">
                      <b>Coming up</b>
                      <MessageSquareText size={14} />
                    </div>
                    <span className="portal-task-date">FRI · 10:00 AM</span>
                    <b>Submit practical report</b>
                    <small>Electrical Engineering</small>
                    <span className="portal-task-status">Assignment</span>
                  </div>
                </div>
                <p className="portal-preview-note">
                  Illustrative interface · sample information only
                </p>
              </div>
            </div>
          </div>
        </section>

        <section className="steps-section section-pad">
          <div className="section-heading">
            <span className="section-kicker">YOUR NEXT CHAPTER</span>
            <h2>
              Start Learning in <span>Three Simple Steps</span>
            </h2>
            <p>
              Getting started is straightforward. Your institution helps you
              every step of the way.
            </p>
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

        <section className="courses-section section-pad" id="courses">
          <div className="courses-heading">
            <div className="section-heading section-heading-left">
              <span className="section-kicker">LEARN WITH PURPOSE</span>
              <h2>
                Explore <span>Popular Courses</span>
              </h2>
              <p>
                Discover career-focused fields from colleges and TVET
                institutions.
              </p>
            </div>
            <button className="courses-link" onClick={login}>
              Explore learning <ArrowRight size={16} />
            </button>
          </div>
          <div className="course-grid">
            {courses.map((course) => (
              <article className="course-card" key={course.name}>
                <div
                  className={`course-image course-${course.color}`}
                  style={{
                    backgroundImage: `linear-gradient(180deg,transparent 45%,rgba(12,31,68,.35)),url("${course.image}")`,
                  }}
                  role="img"
                  aria-label={`${course.name} learning`}
                >
                  <span className="course-category">{course.category}</span>
                  <span className="course-image-mark">
                    <GraduationCap size={19} />
                  </span>
                </div>
                <div className="course-info">
                  <h3>{course.name}</h3>
                  <p>{course.desc}</p>
                  <button onClick={login}>
                    Learn more <ArrowRight size={14} />
                  </button>
                </div>
              </article>
            ))}
          </div>
          <p className="sample-note">
            Course examples shown for demonstration. Offerings depend on your
            institution.
          </p>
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
            <div className="social-links">
              <span role="img" aria-label="Email contact details coming soon"><Mail size={15} /></span>
              <span role="img" aria-label="Professional social links coming soon"><UsersRound size={15} /></span>
              <span role="img" aria-label="Instagram profile coming soon"><Camera size={15} /></span>
            </div>
          </div>
          <div className="footer-links">
            <h3>Explore</h3>
            <a href="#home">Home</a>
            <a href="#about">About EduFlow</a>
            <a href="#courses">Popular courses</a>
            <a href="#features">Platform features</a>
          </div>
          <div className="footer-links">
            <h3>Learning</h3>
            <a href="#features">Student resources</a>
            <a href="#features">Lecturer tools</a>
            <a href="#contact">Help &amp; support</a>
            <button onClick={login}>Sign in to your account</button>
          </div>
          <div className="footer-links footer-contact">
            <h3>Get in touch</h3>
            <span>Made for learning in Kenya</span>
            <span>Contact details coming soon.</span>
            <span>Nairobi, Kenya</span>
          </div>
        </div>
        <PhotoCredits />
        <div className="footer-bottom">
          <span>
            © {new Date().getFullYear()} EduFlow LMS. All rights reserved.
          </span>
          <span>
            Designed for colleges and TVET institutions in Kenya{" "}
            <span className="kenya-dot">●</span>
          </span>
        </div>
      </footer>
    </div>
  );
}
