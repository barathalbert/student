import {
  Award,
  BookOpen,
  CalendarDays,
  CircleHelp,
  ClipboardCheck,
  CreditCard,
  GraduationCap,
  LayoutDashboard,
  Leaf,
  Mail,
  Phone,
  School,
  UserRound,
  ArrowUpRight,
} from "lucide-react";
import SignOut from "@/components/sign-out";
import ChangePassword from "@/components/change-password";

type Student = {
  name: string;
  email: string;
  phoneNumber: string;
  schoolOrCollege: string;
};

const sections = [
  { label: "Dashboard", href: "#overview", icon: LayoutDashboard },
  { label: "My courses", href: "#learning", icon: BookOpen },
  { label: "My schedule", href: "#learning", icon: CalendarDays },
  { label: "My attendance", href: "#learning", icon: ClipboardCheck },
  { label: "Fees & payments", href: "#learning", icon: CreditCard },
  { label: "My certificates", href: "#learning", icon: Award },
  { label: "My profile", href: "#profile", icon: UserRound },
  { label: "Account security", href: "#security", icon: CircleHelp },
];

export default function StudentDashboard({ student }: { student: Student }) {
  const initial = student.name.trim().charAt(0).toUpperCase() || "S";
  return (
    <div className="learner-shell">
      <aside className="learner-sidebar">
        <div className="brand">
          
          <div>
            <div className="brand-name">
           <span className="brand-name">
            <img
              src="https://www.greenefxmedia.com/img/efx.webp"
              alt="Edu360"
              width={200}
              height={72}
            />
          </span>
            </div>
          
          </div>
        </div>
        <hr/>
        <div className="nav-label mt-5">MY WORKSPACE</div>
        <nav className="learner-nav" aria-label="Student navigation">
          {sections.map(({ label, href, icon: Icon }, i) => (
            <a
              className={`nav-item ${i === 0 ? "active" : ""}`}
              href={href}
              key={label}
            >
              <Icon size={17} strokeWidth={1.8} />
              <span>{label}</span>
            </a>
          ))}
        </nav>
        <div className="learner-sidebar-bottom">
          <div className="help-card">
            <div className="help-icon">
              <CircleHelp size={17} />
            </div>
            <div>
              <strong>Here to help</strong>
              <p>Contact your training centre for assistance.</p>
            </div>
          </div>
          <div className="profile">
            <div className="profile-avatar">{initial}</div>
            <div className="learner-name">
              <strong>{student.name}</strong>
              <span>Student account</span>
            </div>
          </div>
        </div>
      </aside>
      <div className="learner-main">
        <header className="topbar learner-topbar">
          <div className="top-left">
            <span className="crumb-muted">Student workspace</span>
            <span className="crumb-slash">/</span>
            <strong>Dashboard</strong>
          </div>
          <div className="top-right">
            <span className="learner-account-badge">
              <span /> STUDENT ACCOUNT
            </span>
            <div className="top-divider" />
            <SignOut />
          </div>
        </header>
        <main className="learner-content" id="overview">
          <div className="page-heading">
            <div>
              <div className="eyebrow">
                <span /> YOUR LEARNING SPACE
              </div>
              <h1>
                Welcome, {student.name}
                <span className="heading-dot">.</span>
              </h1>
              <p>Your journey at GreenEFX, all in one place.</p>
            </div>
            <div className="learner-welcome-icon">
              <GraduationCap size={24} />
            </div>
          </div>
          <div className="learner-hero">
            <div>
              <div className="learner-hero-label">
                YOUR NEXT CHAPTER STARTS HERE
              </div>
              <h2>Let&apos;s make progress together.</h2>
              <p>
                Your student account is ready. Your course and learning
                information will appear here once it has been set up by your
                training centre.
              </p>
              <a href="#profile">
                View my profile <ArrowUpRight size={15} />
              </a>
            </div>
            <div className="learner-hero-art" aria-hidden="true">
              <BookOpen size={56} strokeWidth={1.1} />
            </div>
          </div>
          <div className="section-heading learner-section-heading">
            <div>
              <h2>Your overview</h2>
              <p>A quick look at your learning journey.</p>
            </div>
            <span className="section-caption">
              STUDENT PORTAL <span> / </span> 01
            </span>
          </div>
          <div className="learner-metrics" id="learning">
            {[
              {
                label: "My courses",
                icon: BookOpen,
                detail: "Course details not available yet",
                tone: "mint",
              },
              {
                label: "Class schedule",
                icon: CalendarDays,
                detail: "Schedule not available yet",
                tone: "blue",
              },
              {
                label: "Attendance",
                icon: ClipboardCheck,
                detail: "Attendance not available yet",
                tone: "peach",
              },
              {
                label: "Certificates",
                icon: Award,
                detail: "Certificates not available yet",
                tone: "lavender",
              },
            ].map(({ label, icon: Icon, detail, tone }) => (
              <article className="metric-card" key={label}>
                <div className={`metric-icon ${tone}`}>
                  <Icon size={19} />
                </div>
                <p>{label}</p>
                <strong className="learner-empty">Not available yet</strong>
                <div className="metric-sub">{detail}</div>
              </article>
            ))}
          </div>
          <div className="learner-lower">
            <section className="card learner-profile-card" id="profile">
              <div className="card-heading">
                <div>
                  <div className="card-kicker">YOUR DETAILS</div>
                  <h2>My profile</h2>
                  <p>Your registration information.</p>
                </div>
                <div className="learner-profile-avatar">{initial}</div>
              </div>
              <dl className="learner-details">
                <div>
                  <dt>
                    <UserRound size={15} /> Full name
                  </dt>
                  <dd>{student.name}</dd>
                </div>
                <div>
                  <dt>
                    <Mail size={15} /> Email address
                  </dt>
                  <dd>{student.email}</dd>
                </div>
                <div>
                  <dt>
                    <Phone size={15} /> Phone number
                  </dt>
                  <dd>{student.phoneNumber}</dd>
                </div>
                <div>
                  <dt>
                    <School size={15} /> School or college
                  </dt>
                  <dd>{student.schoolOrCollege}</dd>
                </div>
              </dl>
            </section>
            <section className="card learner-start-card">
              <div className="card-kicker">KEEP LEARNING</div>
              <h2>Your learning, in one place</h2>
              <p>
                As your institute sets up Edu360, this space will bring together
                your classes, materials and progress.
              </p>
              <div className="learner-empty-icon">
                <BookOpen size={27} />
              </div>
              <strong>No course information yet</strong>
              <span>Contact your training centre for course details.</span>
            </section>
          </div>
          <ChangePassword />
          <footer className="footer">
            <span>
              © GreenEFX  <i /> Built for every step of the journey.
            </span>
            <span>Student workspace</span>
          </footer>
        </main>
      </div>
    </div>
  );
}
