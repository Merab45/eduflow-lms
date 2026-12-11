import { useEffect, useState } from "react";
import {
  ArrowDown,
  ArrowRight,
  BookOpen,
  CalendarDays,
  ChevronRight,
  CircleHelp,
  Compass,
  GraduationCap,
  Library,
  MapPin,
  Menu,
  Microscope,
  Monitor,
  Music2,
  Phone,
  School as SchoolIcon,
  ShieldCheck,
  Trophy,
  UsersRound,
  X,
} from "lucide-react";
import { supabase } from "../lib/supabase.js";
import { school } from "../config/school.js";
import "./home.css";

const photoFallback =
  "https://upload.wikimedia.org/wikipedia/commons/thumb/1/13/Kenyan_primary_school.jpg/960px-Kenyan_primary_school.jpg";

/** Illustrative Kenyan education photography; these are not Lakeview photos. */
const schoolPhotos = [
  {
    title: "A teacher and pupil learning together",
    image:
      "https://upload.wikimedia.org/wikipedia/commons/thumb/1/13/Kenyan_primary_school.jpg/960px-Kenyan_primary_school.jpg",
    source: "https://commons.wikimedia.org/wiki/File:Kenyan_primary_school.jpg",
    author: "Abz123m",
    license: "CC BY-SA 4.0",
    alt: "Teacher and pupil engagement in a Kenyan primary school",
  },
  {
    title: "Learning with technology",
    image:
      "https://thumb.wikimedia.org/wikipedia/commons/thumb/3/32/LG_Comp_Lab.jpg/960px-LG_Comp_Lab.jpg",
    source: "https://commons.wikimedia.org/wiki/File:LG_Comp_Lab.jpg",
    author: "NjeruMM",
    license: "CC BY-SA 4.0",
    alt: "Students working in a Kenyan school computer laboratory",
  },
  {
    title: "A school science lesson",
    image:
      "https://thumb.wikimedia.org/wikipedia/commons/thumb/7/76/UIS_Science_Lab.jpg/960px-UIS_Science_Lab.jpg",
    source: "https://commons.wikimedia.org/wiki/File:UIS_Science_Lab.jpg",
    author: "Uptown School",
    license: "CC BY-SA 4.0",
    alt: "Primary students conducting a science experiment",
  },
  {
    title: "School football and teamwork",
    image:
      "https://thumb.wikimedia.org/wikipedia/commons/thumb/3/36/Football_training_%28Kenya%29.jpg/960px-Football_training_%28Kenya%29.jpg",
    source: "https://commons.wikimedia.org/wiki/File:Football_training_(Kenya).jpg",
    author: "Adrie Manolo",
    license: "CC BY-SA 4.0",
    alt: "Children training football on a pitch in Kenya",
  },
  {
    title: "Students learning in Lamu",
    image:
      "https://thumb.wikimedia.org/wikipedia/commons/thumb/1/1d/Students_at_Shela_Primary_School-_Lamu%2C_Kenya.jpg/960px-Students_at_Shela_Primary_School-_Lamu%2C_Kenya.jpg",
    source:
      "https://commons.wikimedia.org/wiki/File:Students_at_Shela_Primary_School-_Lamu,_Kenya.jpg",
    author: "Queen Asali",
    license: "CC BY-SA 4.0",
    alt: "Students taking part in a digital learning session at Shela Primary School in Lamu",
  },
  {
    title: "Reading in a school library",
    image:
      "https://thumb.wikimedia.org/wikipedia/commons/thumb/2/2d/Male_Kenyan_students_at_Shela_Primary_School_-_Lamu_county.jpg/960px-Male_Kenyan_students_at_Shela_Primary_School_-_Lamu_county.jpg",
    source:
      "https://commons.wikimedia.org/wiki/File:Male_Kenyan_students_at_Shela_Primary_School_-_Lamu_county.jpg",
    author: "Queen Asali",
    license: "CC BY-SA 4.0",
    alt: "Kenyan students in a school library in Lamu County",
  },
  {
    title: "A Kenyan school campus",
    image:
      "https://thumb.wikimedia.org/wikipedia/commons/thumb/d/de/Administration_block_at_Nairobi_School.jpg/960px-Administration_block_at_Nairobi_School.jpg",
    source:
      "https://commons.wikimedia.org/wiki/File:Administration_block_at_Nairobi_School.jpg",
    author: "Ogjoske",
    license: "CC BY-SA 4.0",
    alt: "Administration building at a school in Nairobi, Kenya",
  },
];

const navigation = [
  ["Home", "#home"],
  ["About Our School", "#about"],
  ["Academics", "#academics"],
  ["Admissions", "#admissions"],
  ["School Life", "#school-life"],
  ["News & Events", "#news"],
  ["Gallery", "#gallery"],
  ["Contact Us", "#contact"],
];

const facilities = [
  [SchoolIcon, "Classrooms", "School facility information to be confirmed."],
  [Microscope, "Science learning", "Laboratory details to be confirmed."],
  [Monitor, "Digital learning", "Computer and technology facilities to be confirmed."],
  [Library, "Library", "Library and reading resources to be confirmed."],
];

const academicAreas = [
  [BookOpen, "Curriculum", "The Academy’s confirmed curriculum will be added here."],
  [GraduationCap, "Learning stages", "Year groups and learning stages are to be confirmed."],
  [Compass, "Academic programmes", "Official programme information is to be confirmed."],
  [Library, "Learning support", "Details of learner support will be added by the school."],
];

const activities = [
  [Trophy, "Sports", "Add the Academy’s confirmed sports and teams."],
  [Music2, "Clubs & creativity", "Add the clubs and creative activities offered."],
  [UsersRound, "Student community", "Share how learners take part in school life."],
];

function Crest({ inverse = false }) {
  return (
    <span className={`school-crest${inverse ? " school-crest-inverse" : ""}`} aria-hidden="true">
      <svg viewBox="0 0 48 54" role="img">
        <path d="M24 2 44 9v16c0 12-8 21-20 27C12 46 4 37 4 25V9L24 2Z" />
        <path className="crest-inner" d="M24 7 39 12v13c0 9-6 16-15 21-9-5-15-12-15-21V12l15-5Z" />
        <path className="crest-book" d="M14 20c4-2 7-1 10 1 3-2 6-3 10-1v13c-4-2-7-1-10 1-3-2-6-3-10-1V20Z" />
        <path className="crest-spine" d="M24 21v13" />
        <path className="crest-star" d="m24 11 1.2 2.6 2.8.3-2.1 1.9.6 2.8-2.5-1.4-2.5 1.4.6-2.8-2.1-1.9 2.8-.3L24 11Z" />
      </svg>
    </span>
  );
}

function Brand({ onClick }) {
  return (
    <a className="school-brand" href="#home" onClick={onClick} aria-label={`${school.name} home`}>
      <Crest />
      <span className="school-brand-words">
        <strong>{school.name}</strong>
        <small>{school.motto}</small>
      </span>
    </a>
  );
}

function PhotoCarousel({ compact = false, className = "" }) {
  useEffect(() => {
    const preloaded = schoolPhotos.map((photo) => {
      const image = new Image();
      image.src = photo.image;
      return image;
    });
    return () => preloaded.forEach((image) => image.src = "");
  }, []);

  const renderGroup = (isDuplicate = false) => (
    <div className="school-photo-group" aria-hidden={isDuplicate ? "true" : undefined}>
      {schoolPhotos.map((photo, index) => (
        <figure className="school-photo-card" key={`${isDuplicate ? "copy-" : ""}${photo.title}`}>
          <img
            src={photo.image}
            alt={isDuplicate ? "" : photo.alt}
            loading="eager"
            fetchPriority={!isDuplicate && index === 0 ? "high" : "auto"}
            decoding="async"
            onError={(event) => {
              if (event.currentTarget.src !== photoFallback) {
                event.currentTarget.src = photoFallback;
              }
            }}
          />
          <figcaption>
            <span>KENYAN SCHOOL LIFE</span>
            <strong>{photo.title}</strong>
          </figcaption>
        </figure>
      ))}
    </div>
  );

  return (
    <div className={`school-carousel${compact ? " school-carousel-compact" : ""} ${className}`}>
      <div className="school-carousel-viewport" role="region" aria-label="Illustrative photographs of Kenyan school life">
        <div className="school-carousel-track">
          {renderGroup()}
          {renderGroup(true)}
        </div>
      </div>
    </div>
  );
}

function SectionHeading({ eyebrow, title, text, align = "left" }) {
  return (
    <div className={`school-section-heading${align === "center" ? " is-centered" : ""}`}>
      <span className="school-eyebrow">{eyebrow}</span>
      <h2>{title}</h2>
      {text && <p>{text}</p>}
    </div>
  );
}

function PhotoCredits() {
  return (
    <details className="school-photo-credits">
      <summary>Illustrative photos &amp; credits</summary>
      <p>These photos show other Kenyan schools and are illustrative only. Replace them with {school.name} photographs when available.</p>
      <ul>
        {schoolPhotos.map((photo) => (
          <li key={photo.title}>
            <a href={photo.source} target="_blank" rel="noreferrer">{photo.title}</a>
            {" — "}{photo.author}{" · "}{photo.license}
          </li>
        ))}
      </ul>
    </details>
  );
}

export default function HomePage({ onLogin, onAdminLogin, onSignOut, user, profile }) {
  const [menuOpen, setMenuOpen] = useState(false);
  const [courses, setCourses] = useState([]);
  const [coursesLoading, setCoursesLoading] = useState(true);
  const [coursesError, setCoursesError] = useState("");

  useEffect(() => {
    let isMounted = true;
    const loadCourses = async () => {
      if (!supabase) {
        setCoursesError("The Academy learning catalogue is not configured in this environment.");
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
        if (isMounted) setCoursesError("The learning catalogue is not available yet.");
      } finally {
        if (isMounted) setCoursesLoading(false);
      }
    };
    loadCourses();
    return () => { isMounted = false; };
  }, []);

  const closeMenu = () => setMenuOpen(false);
  const login = () => { closeMenu(); onLogin(); };
  const adminLogin = () => { closeMenu(); onAdminLogin(); };

  return (
    <div className="public-home">
      <div className="school-notice-bar">
        <span><ShieldCheck size={14} /> {school.motto}</span>
        <a href="#contact">School information is being confirmed <ArrowRight size={13} /></a>
      </div>

      <header className="school-header">
        <div className="school-nav-wrap">
          <Brand onClick={closeMenu} />
          <button
            className="school-menu-toggle"
            type="button"
            onClick={() => setMenuOpen((open) => !open)}
            aria-label={menuOpen ? "Close navigation menu" : "Open navigation menu"}
            aria-expanded={menuOpen}
          >
            {menuOpen ? <X size={21} /> : <Menu size={21} />}
          </button>
          <nav className={`school-nav${menuOpen ? " school-nav-open" : ""}`} aria-label="Main navigation">
            {navigation.map(([label, href]) => (
              <a key={href} href={href} onClick={closeMenu}>{label}</a>
            ))}
            <div className="school-mobile-actions">
              {user ? (
                <>
                  <span className="school-session-name">{profile?.full_name || user.email}</span>
                  <button className="school-login-link" onClick={onSignOut}>Sign out</button>
                </>
              ) : (
                <>
                  <button className="school-login-link" onClick={login}>Student Login</button>
                  <button className="school-staff-link" onClick={login}>Staff Login</button>
                </>
              )}
            </div>
          </nav>
          <div className="school-desktop-actions">
            {user ? (
              <>
                <span className="school-session-name">{profile?.full_name || user.email}</span>
                <button className="school-login-link" onClick={onSignOut}>Sign out</button>
              </>
            ) : (
              <>
                <button className="school-login-link" onClick={login}>Student Login</button>
                <button className="school-staff-link" onClick={login}>Staff Login <ArrowRight size={15} /></button>
              </>
            )}
          </div>
        </div>
      </header>

      <main>
        <section className="school-hero" id="home">
          <div className="school-hero-copy">
            <span className="school-hero-kicker"><span /> A SCHOOL COMMUNITY FOR GROWTH</span>
            <h1>Welcome to <span>{school.name}</span></h1>
            <p className="school-motto">{school.motto}</p>
            <p className="school-hero-description">
              A welcoming place to learn, discover new strengths and prepare for what comes next.
            </p>
            <div className="school-hero-actions">
              <a className="school-button school-button-gold" href="#admissions">Explore admissions <ArrowRight size={17} /></a>
              <button className="school-button school-button-outline" onClick={login}>Student portal <ArrowRight size={16} /></button>
            </div>
            <p className="school-profile-note"><CircleHelp size={14} /> School programmes and contact details will be added once confirmed.</p>
          </div>
          <PhotoCarousel className="hero-photo-carousel" />
          <a className="school-scroll-cue" href="#welcome"><span>Discover our school</span><ArrowDown size={15} /></a>
        </section>

        <section className="school-welcome section-wrap" id="welcome">
          <div className="welcome-emblem"><Crest /></div>
          <div className="welcome-message">
            <span className="school-eyebrow">A MESSAGE OF WELCOME</span>
            <h2>Welcome to a new chapter of learning.</h2>
            <p>
              We are delighted to introduce {school.name}. This school profile is being prepared; confirmed information from the school leadership will be added here.
            </p>
            <span className="editable-signature">Headteacher / Principal name to be confirmed</span>
          </div>
          <div className="welcome-motto-card"><span>OUR MOTTO</span><strong>{school.motto}</strong></div>
        </section>

        <section className="school-about section-wrap" id="about">
          <SectionHeading
            eyebrow="ABOUT OUR SCHOOL"
            title={<>A school identity built around <span>possibility.</span></>}
            text={`Add ${school.name}’s verified story, values and leadership message here.`}
          />
          <div className="school-about-grid">
            <article className="school-about-card school-about-primary">
              <span className="school-about-icon"><Compass size={20} /></span>
              <span className="school-eyebrow">OUR STORY</span>
              <h3>Every learner deserves room to grow.</h3>
              <p>School history, vision and values are editable placeholders until approved details are supplied.</p>
              <a href="#contact">Ask the school <ArrowRight size={15} /></a>
            </article>
            <article className="school-about-card">
              <span className="school-about-icon"><GraduationCap size={20} /></span>
              <span className="school-eyebrow">LEARNING COMMUNITY</span>
              <h3>Learning Today, Leading Tomorrow.</h3>
              <p>The Academy’s educational approach and year groups will be published once confirmed.</p>
            </article>
            <article className="school-about-card">
              <span className="school-about-icon"><MapPin size={20} /></span>
              <span className="school-eyebrow">FIND US</span>
              <h3>{school.location}</h3>
              <p>County, town and directions will be added after the school location is confirmed.</p>
            </article>
          </div>
        </section>

        <section className="school-academics section-wrap" id="academics">
          <div className="school-academics-top">
            <SectionHeading
              eyebrow="ACADEMICS"
              title={<>Learning with <span>purpose.</span></>}
              text="Explore the learning information currently published for the Academy."
            />
            <a className="school-text-link" href="#portal">Open learning portal <ArrowRight size={16} /></a>
          </div>
          <div className="school-academic-areas">
            {academicAreas.map(([Icon, title, text]) => (
              <article className="school-academic-card" key={title}>
                <span><Icon size={20} /></span>
                <div><h3>{title}</h3><p>{text}</p></div>
                <small>DETAILS TO BE CONFIRMED</small>
              </article>
            ))}
          </div>
          <div className="school-course-panel">
            <div className="school-course-panel-head">
              <span><BookOpen size={19} /></span>
              <div><h3>Published learning catalogue</h3><p>Current entries in the connected school catalogue.</p></div>
            </div>
            {coursesLoading ? (
              <p className="school-empty-state">Loading published learning entries…</p>
            ) : coursesError ? (
              <p className="school-empty-state">{coursesError}</p>
            ) : courses.length ? (
              <div className="school-course-list">
                {courses.slice(0, 4).map((course) => (
                  <article key={course.id}>
                    <span>{course.course_code || "LEARNING"}</span>
                    <div><h4>{course.name}</h4><p>{course.level || "School learning area"}{course.duration ? ` · ${course.duration}` : ""}</p></div>
                    <ChevronRight size={17} />
                  </article>
                ))}
              </div>
            ) : (
              <p className="school-empty-state">No learning entries have been published yet. Approved catalogue information will appear here.</p>
            )}
          </div>
        </section>

        <section className="school-admissions" id="admissions">
          <div className="school-admissions-inner section-wrap">
            <div>
              <span className="school-eyebrow">ADMISSIONS</span>
              <h2>Begin your {school.shortName} story.</h2>
              <p>Application dates, entry requirements and the admissions process will be added once confirmed by the school.</p>
              <a className="school-button school-button-gold" href="#contact">Request admissions information <ArrowRight size={17} /></a>
            </div>
            <div className="school-admissions-note">
              <CalendarDays size={22} />
              <strong>Admissions information</strong>
              <span>Dates and application instructions to be confirmed.</span>
            </div>
          </div>
        </section>

        <section className="school-facilities section-wrap" id="facilities">
          <SectionHeading
            eyebrow="SCHOOL FACILITIES"
            title={<>Spaces that support <span>discovery.</span></>}
            text="Facility information is being gathered. These editable topics can be replaced with verified details and Academy photographs."
          />
          <div className="school-facility-grid">
            {facilities.map(([Icon, title, text]) => (
              <article className="school-facility-card" key={title}>
                <Icon size={20} />
                <h3>{title}</h3>
                <p>{text}</p>
              </article>
            ))}
          </div>
        </section>

        <section className="school-life section-wrap" id="school-life">
          <div className="school-life-intro">
            <SectionHeading
              eyebrow="SCHOOL LIFE"
              title={<>A community of <span>curious minds.</span></>}
              text="Student life, clubs and co-curricular activities will be described when the Academy confirms its programme."
            />
            <a className="school-text-link" href="#gallery">View illustrative gallery <ArrowRight size={16} /></a>
          </div>
          <div className="school-activity-list">
            {activities.map(([Icon, title, text]) => (
              <article key={title}>
                <span><Icon size={20} /></span>
                <div><h3>{title}</h3><p>{text}</p></div>
                <small>TO BE CONFIRMED</small>
              </article>
            ))}
          </div>
        </section>

        <section className="school-news section-wrap" id="news">
          <div className="school-academics-top">
            <SectionHeading
              eyebrow="NEWS & EVENTS"
              title={<>What’s happening at <span>{school.shortName}.</span></>}
              text="Official school announcements will be shared here."
            />
            <span className="school-coming-soon"><CalendarDays size={14} /> Updates coming soon</span>
          </div>
          <div className="school-news-empty">
            <span><CalendarDays size={22} /></span>
            <div><strong>No announcements have been published yet.</strong><p>Confirmed news and event dates will appear here.</p></div>
          </div>
        </section>

        <section className="school-gallery section-wrap" id="gallery">
          <div className="school-academics-top">
            <SectionHeading
              eyebrow="GALLERY"
              title={<>A glimpse of Kenyan <span>school life.</span></>}
              text={`Illustrative images from Kenyan schools. These do not depict ${school.name}.`}
            />
          </div>
          <PhotoCarousel compact className="gallery-photo-carousel" />
          <PhotoCredits />
        </section>

        <section className="school-portal section-wrap" id="portal">
          <div className="school-portal-copy">
            <span className="school-eyebrow">{school.shortName.toUpperCase()} ONLINE</span>
            <h2>Your learning community, <span>connected.</span></h2>
            <p>Students and school staff can sign in to their existing role-based learning portals.</p>
          </div>
          <div className="school-portal-actions">
            <button className="school-button school-button-primary" onClick={login}>Student Login <ArrowRight size={16} /></button>
            <button className="school-button school-button-white" onClick={login}>Staff Login <ArrowRight size={16} /></button>
            <button className="school-admin-login" onClick={adminLogin}>School administrator sign in</button>
          </div>
        </section>

        <section className="school-contact section-wrap" id="contact">
          <div className="school-contact-copy">
            <span className="school-eyebrow">CONTACT US</span>
            <h2>We’d be glad to <span>hear from you.</span></h2>
            <p>Contact and location details below are placeholders until the Academy provides verified information.</p>
          </div>
          <div className="school-contact-details">
            <div><MapPin size={18} /><span><strong>Location</strong><small>{school.address} · {school.location}</small></span></div>
            <div><Phone size={18} /><span><strong>Telephone</strong><small>{school.phone}</small></span></div>
            <div><CircleHelp size={18} /><span><strong>Email</strong><small>{school.email}</small></span></div>
          </div>
        </section>
      </main>

      <footer className="school-footer">
        <div className="school-footer-main section-wrap">
          <div className="school-footer-brand">
            <Brand />
            <p>{school.name} — learning today, leading tomorrow.</p>
          </div>
          <div className="school-footer-links">
            <strong>Explore</strong>
            {navigation.slice(0, 5).map(([label, href]) => <a href={href} key={href}>{label}</a>)}
          </div>
          <div className="school-footer-links">
            <strong>Portals</strong>
            <button onClick={login}>Student Login</button>
            <button onClick={login}>Staff Login</button>
            <button onClick={adminLogin}>School administrator</button>
          </div>
          <div className="school-footer-contact">
            <strong>Contact</strong>
            <span>{school.location}</span>
            <span>{school.phone}</span>
            <span>{school.email}</span>
          </div>
        </div>
        <div className="school-footer-bottom section-wrap">
          <span>© {new Date().getFullYear()} {school.name}</span>
          <span>{school.motto}</span>
        </div>
      </footer>
    </div>
  );
}
