import { useEffect, useMemo, useState } from "react";
import {
  ArrowLeft,
  ArrowRight,
  BookOpen,
  Building2,
  CalendarDays,
  CheckCircle2,
  ChevronRight,
  ChevronDown,
  CircleHelp,
  Compass,
  Download,
  GraduationCap,
  Library,
  MapPin,
  Menu,
  Microscope,
  Monitor,
  Phone,
  ShieldCheck,
  Trophy,
  UsersRound,
  X,
} from "lucide-react";
import { Brand, collegePhotos, PhotoCredits } from "./HomePage.jsx";
import { supabase } from "../lib/supabase.js";
import { school } from "../config/school.js";

const navigation = [
  { label: "Home", route: "/" },
  { label: "About Us", route: "/about" },
  { label: "Academics", route: "/academics", items: [["Departments", "/academics"], ["Courses", "/academics"]] },
  { label: "Admissions", route: "/admissions" },
  { label: "Campus Life", route: "/campus-life" },
  { label: "News & Events", route: "/news" },
  { label: "Contact Us", route: "/contact" },
];

const pageContent = {
  "/about": {
    title: "About Lakeview Crest College",
    intro: "Learn about our institution, leadership and guiding principles.",
    section: "College profile",
  },
  "/academics": {
    title: "Academics & Programmes",
    intro: "Explore published courses and academic departments at Lakeview Crest College.",
    section: "Published course catalogue",
  },
  "/admissions": {
    title: "Admissions",
    intro: "Find application information and next steps. Dates, fees and requirements will be published when confirmed by the Admissions Office.",
    section: "Application information",
  },
  "/campus-life": {
    title: "Campus Life",
    intro: "Explore learning spaces, student activities and community life.",
    section: "Life on campus",
  },
  "/news": {
    title: "News & Events",
    intro: "College notices and event updates will be published here when available.",
    section: "Latest updates",
  },
  "/contact": {
    title: "Contact Lakeview Crest College",
    intro: "Contact and location details will be updated after they are confirmed by the College.",
    section: "Contact information",
  },
  "/course": {
    title: "Course details",
    intro: "Published programme details from the College catalogue.",
    section: "Programme information",
  },
};

const admissionSteps = [
  "Browse and select a course.",
  "Check the course entry requirements.",
  "Complete the online application.",
  "Submit the required information.",
  "Wait for the admission decision and instructions.",
  "Download the admission letter and prepare for registration.",
];

function routeHref(route, courseId) {
  const page = route === "/" ? "home" : route.slice(1);
  const query = new URLSearchParams({ page });
  if (courseId) query.set("id", courseId);
  return `?${query.toString()}`;
}

function Link({ route, courseId, onNavigate, children, className }) {
  const href = routeHref(route, courseId);
  return (
    <a
      className={className}
      href={href}
      onClick={(event) => {
        if (event.button !== 0 || event.metaKey || event.ctrlKey || event.shiftKey || event.altKey) return;
        event.preventDefault();
        onNavigate(route, courseId);
      }}
    >
      {children}
    </a>
  );
}

function CourseCatalogue({ courses, isLoading, error, onNavigate, detailed = false }) {
  const [search, setSearch] = useState("");
  const [department, setDepartment] = useState("");
  const [level, setLevel] = useState("");
  const departments = useMemo(() => [...new Set(courses.map((course) => course.department).filter(Boolean))].sort(), [courses]);
  const levels = useMemo(() => [...new Set(courses.map((course) => course.level).filter(Boolean))].sort(), [courses]);
  const visibleCourses = courses.filter((course) => {
    const matchSearch = `${course.name} ${course.course_code ?? ""} ${course.department ?? ""}`.toLowerCase().includes(search.toLowerCase());
    return matchSearch && (!department || course.department === department) && (!level || course.level === level);
  });

  if (isLoading) return <p className="college-notice-card">Loading published College courses…</p>;
  if (error) return <p className="college-notice-card" role="status">The course catalogue is unavailable right now. Try again later.</p>;
  if (!courses.length) return <p className="college-notice-card">No published course records are available yet. The College administrator can add verified programmes in course management.</p>;

  return (
    <>
      {detailed && (
        <div className="college-course-filters">
          <label>Search courses<input value={search} onChange={(event) => setSearch(event.target.value)} placeholder="Course name, code or department" /></label>
          <label>Department<select value={department} onChange={(event) => setDepartment(event.target.value)}><option value="">All departments</option>{departments.map((name) => <option key={name}>{name}</option>)}</select></label>
          <label>Qualification level<select value={level} onChange={(event) => setLevel(event.target.value)}><option value="">All levels</option>{levels.map((name) => <option key={name}>{name}</option>)}</select></label>
        </div>
      )}
      {visibleCourses.length ? (
        <div className="college-course-grid">
          {(detailed ? visibleCourses : visibleCourses.slice(0, 3)).map((course, index) => (
            <article className="college-course-card" key={course.id}>
              <img className="college-course-photo" src={collegePhotos[index % collegePhotos.length].image} alt={`Illustrative Kenyan college learning photo for ${course.name}; not a Lakeview Crest course image`} loading="lazy" />
              <span className="college-card-icon"><BookOpen size={20} /></span>
              <small>{course.course_code || "PUBLISHED COURSE"}</small>
              <h3>{course.name}</h3>
              <p>{[course.department, course.level, course.duration].filter(Boolean).join(" · ") || "Programme details to be confirmed"}</p>
              {course.description && <p className="college-course-description">{course.description}</p>}
              {course.entry_requirements && <p><b>Entry:</b> {course.entry_requirements}</p>}
              <Link route="/course" courseId={course.id} onNavigate={onNavigate} className="college-inline-link">Course details <ChevronRight size={15} /></Link>
            </article>
          ))}
        </div>
      ) : <p className="college-notice-card">No published courses match those filters.</p>}
    </>
  );
}

export default function CollegeInfoPage({ page, courseId, onNavigate, onLogin, onAdminLogin, onRegister }) {
  const [menuOpen, setMenuOpen] = useState(false);
  const [courses, setCourses] = useState([]);
  const [coursesLoading, setCoursesLoading] = useState(false);
  const [coursesError, setCoursesError] = useState(false);
  const [course, setCourse] = useState(null);
  const [contactNotice, setContactNotice] = useState("");
  const content = pageContent[page] ?? pageContent["/about"];

  useEffect(() => {
    if (!supabase || !["/academics", "/admissions", "/course"].includes(page)) return;
    let active = true;
    setCoursesLoading(true);
    supabase.from("courses")
      .select("id, name, course_code, department, level, duration, entry_requirements, description, examining_body, study_mode, intake")
      .eq("published", true)
      .eq("verification_status", "approved")
      .order("name", { ascending: true })
      .then(({ data, error }) => {
        if (!active) return;
        if (error) setCoursesError(true);
        else {
          setCourses(data ?? []);
          setCourse((data ?? []).find((item) => String(item.id) === String(courseId)) ?? null);
        }
      })
      .catch(() => active && setCoursesError(true))
      .finally(() => active && setCoursesLoading(false));
    return () => { active = false; };
  }, [page, courseId]);

  const handleContactPreview = (event) => {
    event.preventDefault();
    setContactNotice("This contact form is not connected yet, so the message was not sent. Please use the College’s official contact details once they are published.");
  };

  const title = page === "/course" && course ? course.name : content.title;

  return (
    <div className="public-home college-info-page" id="top">
      <div className="school-notice-bar"><span><ShieldCheck size={14} /> {school.motto}</span><span>Official College information is being confirmed</span></div>
      <header className="school-header">
        <div className="school-nav-wrap">
          <Brand onClick={() => onNavigate("/")} />
          <button className="school-menu-toggle" type="button" onClick={() => setMenuOpen((open) => !open)} aria-label={menuOpen ? "Close navigation menu" : "Open navigation menu"} aria-expanded={menuOpen}>{menuOpen ? <X size={21} /> : <Menu size={21} />}</button>
          <nav className={`school-nav${menuOpen ? " school-nav-open" : ""}`} aria-label="Main navigation">
            {navigation.map((item) => item.items ? (
              <details className="school-nav-dropdown" key={item.label}>
                <summary>{item.label}<ChevronDown size={13} /></summary>
                <div className="school-nav-dropdown-menu">{item.items.map(([label, route]) => <Link key={label} route={route} onNavigate={onNavigate}>{label}</Link>)}</div>
              </details>
            ) : <Link key={item.route} route={item.route} onNavigate={onNavigate}>{item.label}</Link>)}
            <div className="school-mobile-actions">
              <button className="school-mobile-portal" onClick={onLogin}>Student Portal</button>
              <button className="school-mobile-portal" onClick={onLogin}>Staff Portal</button>
              <button className="school-mobile-portal" onClick={onAdminLogin}>Admin Login</button>
              <Link route="/admissions" onNavigate={onNavigate} className="school-staff-link">Apply Now <ArrowRight size={14} /></Link>
            </div>
          </nav>
          <div className="school-desktop-actions">
            <button className="school-login-link" onClick={onLogin}>Student Portal</button>
            <button className="school-login-link" onClick={onLogin}>Staff Portal</button>
            <button className="school-login-link" onClick={onAdminLogin}>Admin Login</button>
            <Link route="/admissions" onNavigate={onNavigate} className="school-staff-link">Apply Now <ArrowRight size={14} /></Link>
          </div>
        </div>
      </header>

      <main className="college-info-main">
        <section className="college-page-hero">
          <div className="section-wrap">
            <p className="college-breadcrumb"><Link route="/" onNavigate={onNavigate}>Home</Link><ChevronRight size={13} /> {title}</p>
            <span className="school-eyebrow">{school.name.toUpperCase()}</span>
            <h1>{title}</h1>
            <p>{page === "/course" && course ? course.description || content.intro : content.intro}</p>
          </div>
        </section>

        <div className="college-page-content section-wrap">
          {page === "/about" && <>
            <section className="college-content-section">
              <span className="school-eyebrow">{content.section}</span>
              <h2>One college. A shared commitment to learning.</h2>
              <p>The College profile and history will be added here after institutional details are confirmed.</p>
              <figure className="college-feature-photo">
                <img src={collegePhotos[1].image} alt="Illustrative Kenyan college campus; not Lakeview Crest College" loading="lazy" />
                <figcaption>Illustrative campus photograph · not Lakeview Crest College</figcaption>
              </figure>
              <div className="college-info-grid">
                {[[Building2, "History & background", "Institutional history to be confirmed by College management."], [Compass, "Vision & mission", "Approved vision and mission statements to be added."], [ShieldCheck, "Core values", "The College’s approved values will be published here."], [GraduationCap, "Strategic objectives", "Current strategic objectives and plans to be confirmed."]].map(([Icon, heading, text]) => <article className="college-info-card" key={heading}><Icon size={22} /><h3>{heading}</h3><p>{text}</p></article>)}
              </div>
            </section>
            <section className="college-content-section college-dark-panel">
              <span className="school-eyebrow">LEADERSHIP & GOVERNANCE</span>
              <h2>Guided by the College community.</h2>
              <p>Principal, management, board and department profiles will be published when names and approved biographies are supplied.</p>
              <figure className="college-leadership-photo">
                <img src={collegePhotos[0].image} alt="Illustrative lecturer teaching at another Kenyan institution; not a Lakeview Crest leader" loading="lazy" />
                <figcaption>Illustrative teaching photograph · official leadership portraits will be added when supplied</figcaption>
              </figure>
              <p className="college-inline-notice">Institutional policies and official documents will appear here after publication by the College.</p>
            </section>
          </>}

          {page === "/academics" && <section className="college-content-section">
            <span className="school-eyebrow">{content.section}</span>
            <h2>Courses from the College catalogue</h2>
            <p>Only published Supabase course records are shown. Use the course level and department fields to explore the confirmed catalogue.</p>
            <div className="college-learning-photo-grid" aria-label="Illustrative Kenyan college learning environments">
              {[collegePhotos[2], collegePhotos[3], collegePhotos[5]].map((photo) => <figure key={photo.title}><img src={photo.image} alt={`${photo.alt}; illustrative, not a Lakeview Crest facility`} loading="lazy" /><figcaption>{photo.title} · illustrative photo</figcaption></figure>)}
            </div>
            <CourseCatalogue courses={courses} isLoading={coursesLoading} error={coursesError} detailed onNavigate={onNavigate} />
            <p className="college-inline-notice">Diploma, certificate, artisan and short-course groupings will be shown when course records include verified programme classifications.</p>
          </section>}

          {page === "/course" && <section className="college-content-section">
            {coursesLoading ? <p className="college-notice-card">Loading course details…</p> : course ? <div className="college-course-detail">
              <span className="school-eyebrow">{course.course_code || "PUBLISHED PROGRAMME"}</span>
              <h2>{course.name}</h2>
              <div className="college-info-grid">
                {[["Course code", course.course_code], ["Department", course.department], ["Qualification level", course.level], ["Entry requirements", course.entry_requirements], ["Duration", course.duration], ["Examining body", course.examining_body], ["Study mode", course.study_mode], ["Available intake", course.intake], ["Description", course.description]].filter(([, value]) => value).map(([label, value]) => <article className="college-info-card" key={label}><small>{label}</small><p>{value}</p></article>)}
              </div>
              <p className="college-inline-notice">Application submissions are not connected yet. Creating a portal account does not submit an application.</p>
              <button className="school-button school-button-gold" onClick={onRegister}>Apply Now <ArrowRight size={16} /></button>
            </div> : <p className="college-notice-card">This course is not currently published in the College catalogue.</p>}
          </section>}

          {page === "/admissions" && <>
            <section className="college-content-section">
              <span className="school-eyebrow">{content.section}</span>
              <h2>Plan your application</h2>
              <p>Intake dates, direct application procedures, KUCCPS participation, fees, funding eligibility and course requirements are pending confirmation by the Admissions Office.</p>
              <figure className="college-feature-photo college-admissions-photo">
                <img src={collegePhotos[4].image} alt="Illustrative students at another Kenyan university; not a Lakeview Crest admissions photo" loading="lazy" />
                <figcaption>Illustrative college students · official admissions details are being confirmed</figcaption>
              </figure>
              <div className="college-admissions-actions">
                <button className="school-button school-button-gold" onClick={onRegister}>Apply Online <ArrowRight size={16} /></button>
                <Link route="/academics" onNavigate={onNavigate} className="school-button school-button-white">View Courses <ArrowRight size={16} /></Link>
              </div>
              <p className="college-inline-notice">The online application system is not connected. Apply Online currently opens portal account registration only and does not submit an admissions application.</p>
            </section>
            <section className="college-content-section">
              <h2>Application steps</h2>
              <ol className="college-step-list">{admissionSteps.map((step, index) => <li key={step}><span>0{index + 1}</span><p>{step}</p></li>)}</ol>
            </section>
            <section className="college-content-section college-dark-panel">
              <h2>Admissions details</h2>
              <div className="college-info-grid">
                {[["Current and upcoming intakes", "To be confirmed by Admissions Office."], ["Documents and joining instructions", "Official checklist and downloadable documents are not available yet."], ["Fees and payment instructions", "No fee information has been supplied; no payment details are published."], ["KUCCPS, HELB/HEF and bursaries", "College participation and current guidance are to be confirmed with the relevant offices."], ["Transfers and readmission", "Policies to be confirmed by the College."], ["Application form downloads", "No official application form or fees structure has been provided yet."]].map(([heading, text]) => <article className="college-info-card" key={heading}><Download size={18} /><h3>{heading}</h3><p>{text}</p></article>)}
              </div>
            </section>
            <section className="college-content-section">
              <h2>Frequently asked questions</h2>
              <details className="college-faq"><summary>Where can I find entry requirements?</summary><p>Course requirements will be shown from the College catalogue when they have been confirmed and published.</p></details>
              <details className="college-faq"><summary>Are intake dates and fees available?</summary><p>Not yet. Check back after the Admissions Office publishes verified dates and fee information.</p></details>
              <details className="college-faq"><summary>How can I contact Admissions?</summary><p>Official admissions contact details are still being confirmed. Use the Contact page for current placeholders.</p></details>
            </section>
          </>}

          {page === "/campus-life" && <>
            <section className="college-content-section">
              <span className="school-eyebrow">{content.section}</span>
              <h2>Learning, activities and community</h2>
              <p>Student activities, sport, clubs, events, leadership and welfare information will be updated as the College confirms them.</p>
              <div className="college-info-grid">{[[Trophy, "Sports & recreation"], [UsersRound, "Clubs & societies"], [Library, "Library"], [Monitor, "Computer laboratories"], [Microscope, "Workshops & practical training"], [CalendarDays, "College events"]].map(([Icon, name]) => <article className="college-info-card" key={name}><Icon size={21} /><h3>{name}</h3><p>Details and schedules to be confirmed by the College.</p></article>)}</div>
            </section>
            <section className="college-content-section"><h2>Campus photo gallery</h2><div className="college-photo-grid">{collegePhotos.map((photo) => <figure key={photo.title}><img src={photo.image} alt={`${photo.alt}; illustrative, not Lakeview Crest College`} loading="lazy" /><figcaption>{photo.title} · another Kenyan institution</figcaption></figure>)}</div><p className="college-inline-notice">These images are illustrative and do not depict Lakeview Crest College. Open the credits for source and license details.</p><PhotoCredits /></section>
          </>}

          {page === "/news" && <section className="college-content-section">
            <span className="school-eyebrow">{content.section}</span>
            <h2>College updates</h2>
            <div className="college-news-photo-grid">{[collegePhotos[6], collegePhotos[7], collegePhotos[4]].map((photo) => <figure key={photo.title}><img src={photo.image} alt={`${photo.alt}; illustrative image, not a Lakeview Crest event`} loading="lazy" /><figcaption>{photo.title} · illustrative, not a College event</figcaption></figure>)}</div>
            <div className="college-notice-card"><CalendarDays size={22} /><div><strong>No published news or event records yet.</strong><p>Announcements, admission notices, graduation updates and event dates will appear here after they are entered into a College news system.</p></div></div>
          </section>}

          {page === "/contact" && <section className="college-content-section">
            <span className="school-eyebrow">{content.section}</span>
            <h2>Get in touch</h2>
            <div className="college-contact-grid">
              <div className="college-info-grid"><article className="college-info-card"><MapPin size={20} /><h3>Location</h3><p>{school.address} · {school.location}</p></article><article className="college-info-card"><Phone size={20} /><h3>Telephone</h3><p>{school.phone}</p></article><article className="college-info-card"><CircleHelp size={20} /><h3>Email & office hours</h3><p>{school.email} · Office hours to be confirmed.</p></article></div>
              <div className="college-map-placeholder"><MapPin size={28} /><strong>Map preview</strong><span>Added after the College location is confirmed.</span></div>
            </div>
            <form className="school-contact-form" onSubmit={handleContactPreview}><label>Your name<input required autoComplete="name" /></label><label>Email address<input type="email" required autoComplete="email" /></label><label>Message<textarea required rows="4" /></label><button className="school-button school-button-gold" type="submit">Preview message <ArrowRight size={15} /></button>{contactNotice && <p className="college-inline-notice" role="status">{contactNotice}</p>}</form>
          </section>}
        </div>
      </main>

      <footer className="college-info-footer">
        <div className="section-wrap college-info-footer-grid">
          <div><Brand onClick={() => onNavigate("/")} /><p>{school.name} · {school.motto}</p></div>
          <div><strong>College</strong>{navigation.slice(0, 3).map((item) => <Link key={item.route} route={item.route} onNavigate={onNavigate}>{item.label}</Link>)}</div>
          <div><strong>Information</strong>{navigation.slice(3).map((item) => <Link key={item.route} route={item.route} onNavigate={onNavigate}>{item.label}</Link>)}</div>
          <div><strong>Portals</strong><button onClick={onLogin}>Student Portal</button><button onClick={onLogin}>Staff Portal</button><button onClick={onAdminLogin}>Admin Login</button></div>
        </div>
        <div className="section-wrap college-info-footer-bottom">© {new Date().getFullYear()} {school.name}<span>Social links to be confirmed by the College.</span><a href="#top"><ArrowLeft size={14} /> Back to top</a></div>
      </footer>
    </div>
  );
}
