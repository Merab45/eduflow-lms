import { useEffect, useState } from "react";
import {
  ArrowDown,
  ArrowRight,
  ArrowUp,
  BookOpen,
  CalendarDays,
  ChevronDown,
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
import { loadPublishedCourses } from "../lib/courseCatalogue.js";
import { school } from "../config/school.js";
import "./home.css";

const photoFallback =
  "https://thumb.wikimedia.org/wikipedia/commons/thumb/d/d7/Strathmore-University.jpg/960px-Strathmore-University.jpg";

/** Illustrative Kenyan higher-education photography; none depict Lakeview Crest College. */
export const collegePhotos = [
  {
    title: "University students attending a lecture",
    image:
      "https://thumb.wikimedia.org/wikipedia/commons/thumb/0/00/Prof._Bwisa_in_class_at_JKUAT.jpg/500px-Prof._Bwisa_in_class_at_JKUAT.jpg",
    source: "https://commons.wikimedia.org/wiki/File:Prof._Bwisa_in_class_at_JKUAT.jpg",
    author: "BenOdhiambo",
    license: "CC BY-SA 4.0",
    licenseUrl: "https://creativecommons.org/licenses/by-sa/4.0/",
    alt: "Professor teaching a lecture at Jomo Kenyatta University of Agriculture and Technology",
  },
  {
    title: "Students walking to class",
    image:
      "https://thumb.wikimedia.org/wikipedia/commons/thumb/d/d7/Strathmore-University.jpg/960px-Strathmore-University.jpg",
    source: "https://commons.wikimedia.org/wiki/File:Strathmore-University.jpg",
    author: "Strathmore University Kenya",
    license: "CC BY-SA 4.0",
    licenseUrl: "https://creativecommons.org/licenses/by-sa/4.0/",
    alt: "Students walking to class at Strathmore University in Kenya",
  },
  {
    title: "A Kenyan university science laboratory",
    image:
      "https://thumb.wikimedia.org/wikipedia/commons/thumb/2/29/Physics_Lab_Kenyatta_Univ_Nairobi_May19_R1600590.jpg/960px-Physics_Lab_Kenyatta_Univ_Nairobi_May19_R1600590.jpg",
    source: "https://commons.wikimedia.org/wiki/File:Physics_Lab_Kenyatta_Univ_Nairobi_May19_R1600590.jpg",
    author: "Timothy A. Gonsalves",
    license: "CC BY-SA 4.0",
    licenseUrl: "https://creativecommons.org/licenses/by-sa/4.0/",
    alt: "Physics laboratories at Kenyatta University in Nairobi",
  },
  {
    title: "Computer learning facilities",
    image:
      "https://thumb.wikimedia.org/wikipedia/commons/thumb/9/9e/KenyattaUnivComputerCentre.jpg/960px-KenyattaUnivComputerCentre.jpg",
    source: "https://commons.wikimedia.org/wiki/File:KenyattaUnivComputerCentre.jpg",
    author: "Thorkild Tylleskar",
    license: "CC BY-SA 4.0",
    licenseUrl: "https://creativecommons.org/licenses/by-sa/4.0/",
    alt: "Computer centre at Kenyatta University in Nairobi",
  },
  {
    title: "Student group learning at Pwani University",
    image:
      "https://thumb.wikimedia.org/wikipedia/commons/thumb/4/48/Students_at_Pwani_University%2C_Kenya.jpg/960px-Students_at_Pwani_University%2C_Kenya.jpg",
    source: "https://commons.wikimedia.org/wiki/File:Students_at_Pwani_University,_Kenya.jpg",
    author: "Ms Kabintie",
    license: "CC BY-SA 4.0",
    licenseUrl: "https://creativecommons.org/licenses/by-sa/4.0/",
    alt: "Students taking part in a learning session at Pwani University",
  },
  {
    title: "University library in Nairobi",
    image:
      "https://thumb.wikimedia.org/wikipedia/commons/thumb/2/2b/KenyattaUnivLibrary.jpg/960px-KenyattaUnivLibrary.jpg",
    source: "https://commons.wikimedia.org/wiki/File:KenyattaUnivLibrary.jpg",
    author: "Thorkild Tylleskar",
    license: "CC BY-SA 4.0",
    licenseUrl: "https://creativecommons.org/licenses/by-sa/4.0/",
    alt: "Main library at Kenyatta University in Nairobi",
  },
  {
    title: "Graduation at a Kenyan technical college",
    image:
      "https://thumb.wikimedia.org/wikipedia/commons/thumb/c/cc/Graduands_during_RVTTI_9th_Graduation.jpg/960px-Graduands_during_RVTTI_9th_Graduation.jpg",
    source: "https://commons.wikimedia.org/wiki/File:Graduands_during_RVTTI_9th_Graduation.jpg",
    author: "Tapkei Kimutai",
    license: "CC0 1.0",
    licenseUrl: "https://creativecommons.org/publicdomain/zero/1.0/",
    alt: "Graduands during Rift Valley Technical Training Institute graduation",
  },
  {
    title: "Campus sports at the Technical University of Kenya",
    image:
      "https://thumb.wikimedia.org/wikipedia/commons/thumb/a/a1/Technical_University_of_Kenya_sports_day_in_Nyayo_Stadium.jpg/960px-Technical_University_of_Kenya_sports_day_in_Nyayo_Stadium.jpg",
    source: "https://commons.wikimedia.org/wiki/File:Technical_University_of_Kenya_sports_day_in_Nyayo_Stadium.jpg",
    author: "Luckimg2",
    license: "CC BY-SA 4.0",
    licenseUrl: "https://creativecommons.org/licenses/by-sa/4.0/",
    alt: "Athletes from the Technical University of Kenya lining up before a race",
  },
];

const navigation = [
  { label: "Home", href: "?page=home", route: "/" },
  { label: "About Us", href: "?page=about", route: "/about" },
  { label: "Academics", route: "/academics", items: [["Departments", "/academics"], ["Courses & Programmes", "/academics"]] },
  { label: "Admissions", href: "?page=admissions", route: "/admissions" },
  { label: "Campus Life", href: "?page=campus-life", route: "/campus-life" },
  { label: "News & Events", href: "?page=news", route: "/news" },
  { label: "Contact Us", href: "?page=contact", route: "/contact" },
];

const facilities = [
  [SchoolIcon, "Lecture rooms", "Classroom details to be confirmed.", collegePhotos[0]],
  [Microscope, "Science & practical labs", "Laboratory details to be confirmed.", collegePhotos[2]],
  [Monitor, "Computer laboratories", "Computing facilities to be confirmed.", collegePhotos[3]],
  [Library, "Library & learning resources", "Library resources to be confirmed.", collegePhotos[5]],
];

const academicAreas = [
  [BookOpen, "Academic departments", "Department names will be added once confirmed."],
  [GraduationCap, "Courses & programmes", "Explore the College’s published course catalogue."],
  [Compass, "Curriculum", "Approved curriculum details are to be confirmed."],
  [Library, "Academic support", "Student learning support details are to be confirmed."],
];

const activities = [
  [Trophy, "Sports & recreation", "Add the College’s confirmed sports and teams."],
  [Music2, "Clubs & societies", "Add the clubs and activities offered."],
  [UsersRound, "Student community", "Share how learners take part in campus life."],
];

const collegeBenefits = [
  [Microscope, "Practical learning", "Programme-specific practical learning information will be confirmed by the College."],
  [Monitor, "Learning facilities", "Verified details about available campus facilities will be added here."],
  [GraduationCap, "Lecturer expertise", "Meet the College teaching team when verified staff profiles are ready."],
  [ShieldCheck, "Student support", "Student services and support contacts will be published once confirmed."],
  [Compass, "Career development", "Career preparation and guidance details are to be confirmed."],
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

export function Brand({ onClick }) {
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
    const preloaded = collegePhotos.map((photo) => {
      const image = new Image();
      image.src = photo.image;
      return image;
    });
    return () => preloaded.forEach((image) => image.src = "");
  }, []);

  const renderGroup = (isDuplicate = false) => (
    <div className="school-photo-group" aria-hidden={isDuplicate ? "true" : undefined}>
      {collegePhotos.map((photo, index) => (
        <figure className="school-photo-card" key={`${isDuplicate ? "copy-" : ""}${photo.title}`}>
          <img
            src={photo.image}
            alt={isDuplicate ? "" : photo.alt}
            loading="eager"
            fetchPriority={!isDuplicate && index < 3 ? "high" : "auto"}
            decoding="async"
            onError={(event) => {
              if (event.currentTarget.src !== photoFallback) {
                event.currentTarget.src = photoFallback;
              }
            }}
          />
          <figcaption>
            <span>KENYAN COLLEGE LIFE</span>
            <strong>{photo.title}</strong>
          </figcaption>
        </figure>
      ))}
    </div>
  );

  return (
    <div className={`school-carousel${compact ? " school-carousel-compact" : ""} ${className}`}>
      <div className="school-carousel-viewport" role="region" aria-label="Illustrative photographs of Kenyan college and university life">
        <div className="school-carousel-track">
          {renderGroup()}
          {renderGroup(true)}
        </div>
      </div>
    </div>
  );
}

function HeroSlideshow() {
  const [activeIndex, setActiveIndex] = useState(0);

  useEffect(() => {
    const preloadedImages = collegePhotos.map((photo) => {
      const image = new Image();
      image.src = photo.image;
      return image;
    });

    if (window.matchMedia("(prefers-reduced-motion: reduce)").matches) {
      return () => {
        preloadedImages.forEach((image) => { image.src = ""; });
      };
    }

    const intervalId = window.setInterval(() => {
      setActiveIndex((currentIndex) => (currentIndex + 1) % collegePhotos.length);
    }, 3000);

    return () => {
      window.clearInterval(intervalId);
      preloadedImages.forEach((image) => { image.src = ""; });
    };
  }, []);

  const renderPhotoSequence = (isDuplicate = false) => (
    <div className="hero-photo-group" aria-hidden={isDuplicate ? "true" : undefined}>
      {[...collegePhotos].reverse().map((photo, index) => (
        <figure className="hero-slide" key={`${isDuplicate ? "copy-" : ""}${photo.title}`}>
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
        </figure>
      ))}
    </div>
  );

  return (
    <div className="hero-slideshow" role="region" aria-label="Continuous photographs of Kenyan college learning">
      <div
        className="hero-carousel-track"
        style={{
          transform: `translateX(${(activeIndex - collegePhotos.length) * 100}vw)`,
          transition: activeIndex === 0 ? "none" : undefined,
        }}
      >
        {renderPhotoSequence()}
        {renderPhotoSequence(true)}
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

export function PhotoCredits() {
  return (
    <details className="school-photo-credits">
      <summary>Illustrative college photos &amp; credits</summary>
      <p>These photographs show other Kenyan colleges and universities; they are illustrative and do not depict {school.name}. Images are fitted to the carousel frames. Replace them with College-owned photographs when available.</p>
      <ul>
        {collegePhotos.map((photo) => (
          <li key={photo.title}>
            <a href={photo.source} target="_blank" rel="noreferrer">{photo.title}</a>
            {" — "}{photo.author}{" · "}<a href={photo.licenseUrl} target="_blank" rel="noreferrer">{photo.license}</a>
          </li>
        ))}
      </ul>
    </details>
  );
}

export default function HomePage({ onLogin, onStaffLogin, onAdminLogin, onSignOut, onNavigate, onRegister, user, profile }) {
  const [menuOpen, setMenuOpen] = useState(false);
  const [courses, setCourses] = useState([]);
  const [coursesLoading, setCoursesLoading] = useState(true);
  const [coursesError, setCoursesError] = useState("");

  useEffect(() => {
    let isMounted = true;
    const loadCourses = async () => {
      if (!supabase) {
        setCoursesError("The College learning catalogue is not configured in this environment.");
        setCoursesLoading(false);
        return;
      }
      try {
        const { data, error } = await loadPublishedCourses(supabase);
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

  useEffect(() => {
    const page = document.querySelector(".public-home");
    const sections = page?.querySelectorAll("main > section:not(.school-hero)");
    const prefersReducedMotion = window.matchMedia("(prefers-reduced-motion: reduce)").matches;

    if (!page || !sections?.length || prefersReducedMotion || !("IntersectionObserver" in window)) {
      return undefined;
    }

    page.classList.add("reveal-ready");
    const observer = new IntersectionObserver((entries) => {
      entries.forEach((entry) => {
        if (entry.isIntersecting) {
          entry.target.classList.add("section-visible");
          observer.unobserve(entry.target);
        }
      });
    }, { threshold: 0.1 });

    sections.forEach((section) => observer.observe(section));
    return () => observer.disconnect();
  }, []);

  const closeMenu = () => setMenuOpen(false);
  const login = () => { closeMenu(); onLogin(); };
  const staffLogin = () => { closeMenu(); onStaffLogin(); };
  const adminLogin = () => { closeMenu(); onAdminLogin(); };
  const openPage = (route) => { closeMenu(); onNavigate(route); };
  return (
    <div className="public-home" id="top">
      <div className="school-notice-bar">
        <span><ShieldCheck size={14} /> {school.motto}</span>
        <a href="#contact">College information is being confirmed <ArrowRight size={13} /></a>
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
            {navigation.map((item) => (
              item.items ? (
                <details className="school-nav-dropdown" key={item.label}>
                  <summary>{item.label}<ChevronDown size={13} /></summary>
                  <div className="school-nav-dropdown-menu">
                    {item.items.map(([label, route]) => (
                      <a key={`${label}-${route}`} href={`?page=${route.slice(1)}`} onClick={(event) => { event.preventDefault(); openPage(route); }}>{label}</a>
                    ))}
                  </div>
                </details>
              ) : (
                <a key={item.route} href={item.href} onClick={(event) => { event.preventDefault(); openPage(item.route); }}>{item.label}</a>
              )
            ))}
            <div className="school-mobile-actions">
              {user ? (
                <>
                  <span className="school-session-name">{profile?.full_name || user.email}</span>
                  <button className="school-login-link" onClick={onSignOut}>Sign out</button>
                </>
              ) : (
                <>
                  <button className="school-mobile-portal" onClick={login}>Student Portal</button>
                  <button className="school-mobile-portal" onClick={staffLogin}>Staff Portal</button>
                  <button className="school-mobile-portal" onClick={adminLogin}>Admin Login</button>
                </>
              )}
              <a className="school-staff-link" href="?page=admissions" onClick={(event) => { event.preventDefault(); openPage("/admissions"); }}>Apply Now <ArrowRight size={14} /></a>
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
                <button className="school-login-link" onClick={login}>Student Portal</button>
                <button className="school-login-link" onClick={staffLogin}>Staff Portal</button>
                <button className="school-login-link" onClick={adminLogin}>Admin Login</button>
              </>
            )}
            <a className="school-staff-link" href="?page=admissions" onClick={(event) => { event.preventDefault(); openPage("/admissions"); }}>Apply Now <ArrowRight size={15} /></a>
          </div>
        </div>
      </header>

      <main>
        <section className="school-hero" id="home">
          <HeroSlideshow />
          <div className="school-hero-copy">
            <span className="school-hero-kicker"><span /> LAKEVIEW CREST COLLEGE</span>
            <h1>Shape Your Future With <span>Quality Education</span></h1>
            <p className="school-motto">{school.motto}</p>
            <p className="school-hero-description">
              Build academic foundations, develop practical skills and explore innovation and career pathways.
            </p>
            <div className="school-hero-actions">
              <a className="school-button school-button-gold" href="?page=academics" onClick={(event) => { event.preventDefault(); openPage("/academics"); }}>Explore Courses <ArrowRight size={17} /></a>
              <a className="school-button school-button-outline" href="?page=admissions" onClick={(event) => { event.preventDefault(); openPage("/admissions"); }}>Apply for Admission <ArrowRight size={17} /></a>
              <button className="school-button school-button-portal" onClick={login}>Student Portal <ArrowRight size={16} /></button>
            </div>
            <p className="school-profile-note"><CircleHelp size={14} /> Explore college learning while official details are being confirmed.</p>
          </div>
          <a className="school-scroll-cue" href="#welcome"><span>Discover the College</span><ArrowDown size={15} /></a>
        </section>

        <section className="school-welcome section-wrap" id="welcome">
          <figure className="welcome-feature-image">
            <img src={collegePhotos[4].image} alt={collegePhotos[4].alt} loading="lazy" />
            <figcaption>Illustrative Kenyan college learning</figcaption>
          </figure>
          <div className="welcome-message">
            <span className="school-eyebrow">WELCOME TO OUR COLLEGE</span>
            <h2>Learning Today, Leading Tomorrow.</h2>
            <p>Lakeview Crest College supports learning, practical skills and opportunity. Read about our background, vision and leadership.</p>
            <a className="school-text-link" href="?page=about" onClick={(event) => { event.preventDefault(); openPage("/about"); }}>About the College <ArrowRight size={15} /></a>
          </div>
          <div className="welcome-motto-card"><span>OUR MOTTO</span><strong>{school.motto}</strong><small>Official profile details are being confirmed.</small></div>
        </section>

        <section className="school-academics section-wrap" id="courses">
          <div className="school-academics-top">
            <SectionHeading eyebrow="ACADEMICS" title={<>Courses for <span>your next step.</span></>} text="Browse a preview of programmes published in the College course catalogue." />
            <a className="school-text-link" href="?page=academics" onClick={(event) => { event.preventDefault(); openPage("/academics"); }}>View all courses <ArrowRight size={16} /></a>
          </div>
          {coursesLoading ? <p className="school-empty-state">Loading published courses…</p> : coursesError ? <p className="school-empty-state">The course catalogue is not available right now.</p> : courses.length ? (
            <div className="school-course-list">
              {courses.slice(0, 3).map((course, index) => (
                <article key={course.id}>
                  <img
                    className="school-course-photo"
                    src={collegePhotos[index % collegePhotos.length].image}
                    alt={`Illustrative Kenyan college learning photo for ${course.name}; not a Lakeview Crest course image`}
                    loading="lazy"
                  />
                  <span className="course-code">{course.course_code || "PROGRAMME"}</span>
                  <div className="course-card-copy">
                    <h4>{course.name}</h4>
                    <p>{[course.department, course.level, course.duration].filter(Boolean).join(" · ") || "College programme"}</p>
                    {course.description && <small>{course.description}</small>}
                    <a href={`?page=course&id=${encodeURIComponent(course.id)}`} onClick={(event) => { event.preventDefault(); onNavigate("/course", course.id); }}>View course details <ChevronRight size={14} /></a>
                  </div>
                </article>
              ))}
            </div>
          ) : <p className="school-empty-state">No published courses are available yet. Confirmed programme details will appear here.</p>}
        </section>

        <section className="school-facilities section-wrap">
          <SectionHeading eyebrow="CAMPUS HIGHLIGHTS" title={<>Places to learn, create and <span>grow.</span></>} text="Illustrative photographs from other Kenyan institutions. College facilities will be updated with verified details." />
          <div className="school-facility-grid">
            {facilities.slice(1, 4).map(([Icon, title, text, photo]) => (
              <article className="school-facility-card" key={title}>
                <img src={photo.image} alt={photo.alt} loading="lazy" />
                <div className="school-facility-card-copy"><Icon size={18} /><h3>{title}</h3><p>{text}</p></div>
              </article>
            ))}
          </div>
          <a className="school-text-link" href="?page=campus-life" onClick={(event) => { event.preventDefault(); openPage("/campus-life"); }}>Explore Campus Life <ArrowRight size={15} /></a>
        </section>

        <section className="school-news section-wrap">
          <div className="school-academics-top">
            <SectionHeading eyebrow="NEWS & EVENTS" title={<>Updates from <span>{school.shortName}.</span></>} text="Official announcements and event information will appear here when published." />
            <a className="school-text-link" href="?page=news" onClick={(event) => { event.preventDefault(); openPage("/news"); }}>View all news <ArrowRight size={15} /></a>
          </div>
          <figure className="school-news-photo">
            <img src={collegePhotos[6].image} alt="Illustrative graduation at another Kenyan technical college; not a Lakeview Crest event" loading="lazy" />
            <figcaption>Illustrative graduation photo · not a Lakeview Crest event</figcaption>
          </figure>
          <div className="school-news-empty"><span><CalendarDays size={22} /></span><div><strong>No announcements have been published yet.</strong><p>College updates will be shown here when records become available.</p></div></div>
        </section>

        <section className="school-admissions">
          <div className="school-admissions-inner section-wrap">
            <div><span className="school-eyebrow">ADMISSIONS</span><h2>Take the next step with {school.shortName}.</h2><p>Get an overview of application steps and confirmed admissions information.</p><a className="school-button school-button-gold" href="?page=admissions" onClick={(event) => { event.preventDefault(); openPage("/admissions"); }}>Explore Admissions <ArrowRight size={16} /></a></div>
            <figure className="school-admissions-note">
              <img src={collegePhotos[4].image} alt="Illustrative Kenyan college students; not a Lakeview Crest admissions photo" loading="lazy" />
              <figcaption><strong>Admissions details</strong><span>Intake dates, entry requirements and fees are pending confirmation.</span></figcaption>
            </figure>
          </div>
        </section>

        <section className="school-portal section-wrap" id="portal">
          <div className="school-portal-copy">
            <span className="school-eyebrow">{school.shortName.toUpperCase()} ONLINE</span>
            <h2>Your learning community, <span>connected.</span></h2>
            <p>Students and College staff can sign in to their existing role-based learning portals.</p>
          </div>
          <div className="school-portal-actions">
            <button className="school-button school-button-primary" onClick={login}>Student Portal <ArrowRight size={16} /></button>
            <button className="school-button school-button-white" onClick={staffLogin}>Staff Portal <ArrowRight size={16} /></button>
            <button className="school-admin-login" onClick={adminLogin}>Admin Login</button>
          </div>
        </section>

        <section className="school-contact section-wrap" id="contact">
          <div className="school-contact-copy">
            <span className="school-eyebrow">CONTACT US</span>
            <h2>We’d be glad to <span>hear from you.</span></h2>
            <p>View College contact details, location information and office guidance.</p>
            <a className="school-text-link" href="?page=contact" onClick={(event) => { event.preventDefault(); openPage("/contact"); }}>Contact the College <ArrowRight size={15} /></a>
          </div>
          <div className="school-contact-details">
            <div><MapPin size={18} /><span><strong>Location</strong><small>{school.location}</small></span></div>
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
            {navigation.slice(0, 4).map((item) => <a href={item.href || `?page=${item.route.slice(1)}`} key={item.route} onClick={(event) => { event.preventDefault(); openPage(item.route); }}>{item.label}</a>)}
          </div>
          <div className="school-footer-links">
            <strong>Academics &amp; Admissions</strong>
            <a href="?page=academics" onClick={(event) => { event.preventDefault(); openPage("/academics"); }}>Departments &amp; Courses</a>
            <a href="?page=admissions" onClick={(event) => { event.preventDefault(); openPage("/admissions"); }}>Admission information</a>
            <a href="?page=campus-life" onClick={(event) => { event.preventDefault(); openPage("/campus-life"); }}>Campus Life</a>
            <a href="?page=news" onClick={(event) => { event.preventDefault(); openPage("/news"); }}>News &amp; Events</a>
          </div>
          <div className="school-footer-links">
            <strong>Portals</strong>
            <button onClick={login}>Student Login</button>
            <button onClick={login}>Staff Login</button>
            <button onClick={adminLogin}>Admin Login</button>
          </div>
          <div className="school-footer-contact">
            <strong>Contact</strong>
            <span>{school.location}</span>
            <span>{school.phone}</span>
            <span>{school.email}</span>
            <strong className="footer-social-heading">Connect</strong>
            <span>Social media links to be confirmed.</span>
          </div>
        </div>
        <div className="school-footer-bottom section-wrap">
          <span>© {new Date().getFullYear()} {school.name}</span>
          <span>{school.motto}</span>
          <a className="school-back-to-top" href="#top" aria-label="Back to top">
            <ArrowUp size={16} aria-hidden="true" />
            <span>Back to top</span>
          </a>
        </div>
      </footer>
    </div>
  );
}
