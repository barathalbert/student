"use client";

import { useEffect, useState } from "react";
import SignOut from "@/components/sign-out";
import {
  Activity,
  ArrowDownLeft,
  ArrowUpRight,
  Award,
  BookOpen,
  CalendarDays,
  ChevronDown,
  CircleHelp,
  ClipboardCheck,
  CreditCard,
  GraduationCap,
  LayoutDashboard,
  Leaf,
  LibraryBig,
  Menu,
  MessageSquareText,
  Search,
  Settings,
  Users,
  UserRoundPlus,
  Wallet,
  X,
} from "lucide-react";

const navigation = [
  { label: "Dashboard", icon: LayoutDashboard },
  { label: "Enquiries", icon: MessageSquareText },
  { label: "Students", icon: Users },
  { label: "Admissions", icon: UserRoundPlus },
  { label: "Courses", icon: BookOpen },
  { label: "Batches & Schedule", icon: CalendarDays },
  { label: "Attendance", icon: ClipboardCheck },
  { label: "Fees & Payments", icon: CreditCard },
  { label: "Learning", icon: LibraryBig },
  { label: "Examinations", icon: GraduationCap },
  { label: "Certificates", icon: Award },
];

const moduleDetails: Record<
  string,
  { description: string; features: string[] }
> = {
  Enquiries: {
    description:
      "Follow every enquiry from first conversation to confirmed admission.",
    features: [
      "Enquiry registration and lead source",
      "Counsellor assignment and follow-ups",
      "Demo classes and communication history",
      "Conversion and lost enquiry tracking",
    ],
  },
  Students: {
    description:
      "A complete, connected view of every student throughout their journey.",
    features: [
      "Student profiles and unique registration IDs",
      "Guardian and emergency contact details",
      "Documents and educational information",
      "Multiple course enrolments",
    ],
  },
  Admissions: {
    description:
      "Make the transition from enquiry to enrolment feel effortless.",
    features: [
      "Course registration",
      "Admission forms and acknowledgements",
      "Student status management",
      "Printable student ID cards",
    ],
  },
  Courses: {
    description:
      "Bring your courses, curriculum, and learning resources together.",
    features: [
      "Course and syllabus management",
      "Modules, lessons, and practical exercises",
      "Course duration, eligibility, and fees",
      "Certificate requirements",
    ],
  },
  "Batches & Schedule": {
    description: "Keep students, trainers, classrooms, and schedules in sync.",
    features: [
      "Batch creation and capacity",
      "Trainer and classroom allocation",
      "Daily and weekly timetables",
      "Batch transfers and holiday schedules",
    ],
  },
  Attendance: {
    description:
      "Understand participation across every class and practical session.",
    features: [
      "Present, absent, late, and leave records",
      "Theory and practical session tracking",
      "Attendance percentage and eligibility",
      "Student and trainer reports",
    ],
  },
  "Fees & Payments": {
    description:
      "A clearer picture of fee plans, payments, and outstanding balances.",
    features: [
      "Course-wise fees and instalments",
      "Payment history and receipts",
      "Discounts and scholarships",
      "Outstanding balances and refunds",
    ],
  },
  Learning: {
    description:
      "A home for lessons, materials, assignments, and student progress.",
    features: [
      "Video and study material library",
      "Lesson completion tracking",
      "Assignments and practical exercises",
      "Trainer feedback and announcements",
    ],
  },
  Examinations: {
    description:
      "Support meaningful assessment from practice tests to final projects.",
    features: [
      "Question banks and exam scheduling",
      "Theory and practical evaluations",
      "Results and configurable grading",
      "Final projects and mentor reviews",
    ],
  },
  Certificates: {
    description:
      "Recognise student achievement with an approval-led certification process.",
    features: [
      "Eligibility checks",
      "Administrator approval",
      "Unique certificate numbers",
      "Certificate verification and revocation",
    ],
  },
};

const metrics = [
  {
    label: "Total enquiries",
    value: "248",
    sub: "Across all courses",
    icon: MessageSquareText,
    tone: "mint",
  },
  {
    label: "Active students",
    value: "156",
    sub: "Currently enrolled",
    icon: Users,
    tone: "blue",
  },
  {
    label: "New admissions",
    value: "32",
    sub: "Latest month",
    icon: UserRoundPlus,
    tone: "peach",
  },
  {
    label: "Active batches",
    value: "18",
    sub: "Across all courses",
    icon: CalendarDays,
    tone: "lavender",
  },
];

const months = [
  { month: "Jul", enquiries: 120, admissions: 22 },
  { month: "Aug", enquiries: 160, admissions: 28 },
  { month: "Sep", enquiries: 145, admissions: 35 },
  { month: "Oct", enquiries: 190, admissions: 38 },
  { month: "Nov", enquiries: 248, admissions: 32 },
];

const courses = [
  { name: "DCA", count: 58, color: "#27865d" },
  { name: "Graphic Design", count: 32, color: "#75b796" },
  { name: "Digital Marketing & AI", count: 28, color: "#aacfb9" },
  { name: "3D Animation & VFX", count: 24, color: "#d6e8d8" },
  { name: "Other courses", count: 14, color: "#eaf0e7" },
];

const pipeline = [
  {
    step: "New enquiry",
    count: "248",
    label: "Start of journey",
    icon: MessageSquareText,
  },
  {
    step: "Admission",
    count: "32",
    label: "New admissions",
    icon: UserRoundPlus,
  },
  { step: "Learning", count: "156", label: "Active students", icon: BookOpen },
  {
    step: "Certification",
    count: "86",
    label: "Certificates issued",
    icon: Award,
  },
];

type Student = {
  id: number;
  name: string;
  course: string;
  batchTiming: string;
  syllabusStatus: string | null;
  testsConducted: number | null;
  createdAt: string;
};

function Sidebar({
  active,
  setActive,
  open,
  setOpen,
}: {
  active: string;
  setActive: (value: string) => void;
  open: boolean;
  setOpen: (value: boolean) => void;
}) {
  return (
    <>
      {open && (
        <button
          className="mobile-overlay"
          onClick={() => setOpen(false)}
          aria-label="Close navigation"
        />
      )}
      <aside className={`sidebar ${open ? "sidebar-open" : ""}`}>
        <div className="brand">
          <div className="brand-mark">
            <Leaf size={21} strokeWidth={2.5} />
          </div>
          <div>
            <div className="brand-name">GreenEFX</div>
            <div className="brand-sub">Admin MANAGEMENT</div>
          </div>
          <button
            className="mobile-close"
            onClick={() => setOpen(false)}
            aria-label="Close navigation"
          >
            <X size={19} />
          </button>
        </div>
        <div className="workspace">
          <div className="workspace-icon">G</div>
          <div>
            <strong>GreenEFX IT Training</strong>
            <span>Management workspace</span>
          </div>
          <ChevronDown size={15} />
        </div>
        <div className="nav-label">WORKSPACE</div>
        <nav aria-label="Main navigation" className="nav-list">
          {navigation.map(({ label, icon: Icon }) => (
            <button
              key={label}
              className={`nav-item ${active === label ? "active" : ""}`}
              onClick={() => {
                setActive(label);
                setOpen(false);
              }}
              aria-current={active === label ? "page" : undefined}
            >
              <Icon size={17} strokeWidth={1.8} />
              <span>{label}</span>
              {label === "Enquiries" && <span className="nav-count">248</span>}
            </button>
          ))}
        </nav>
        <div className="sidebar-bottom">
          <div className="help-card">
            <div className="help-icon">
              <CircleHelp size={17} />
            </div>
            <div>
              <strong>Need a hand?</strong>
              <p>Explore the platform overview.</p>
            </div>
          </div>
          <div className="profile">
            <div className="profile-avatar">GE</div>
            <div>
              <strong>GreenEFX Admin</strong>
              <span>Management workspace</span>
            </div>
            <Settings size={16} />
          </div>
        </div>
      </aside>
    </>
  );
}

function Topbar({
  active,
  setOpen,
}: {
  active: string;
  setOpen: (value: boolean) => void;
}) {
  return (
    <header className="topbar">
      <div className="top-left">
        <button
          className="menu-button"
          onClick={() => setOpen(true)}
          aria-label="Open navigation"
        >
          <Menu size={21} />
        </button>
        <span className="crumb-muted">Workspace</span>
        <span className="crumb-slash">/</span>
        <strong>{active}</strong>
      </div>
      <div className="top-right">
        <span className="demo-pill">
          <span /> PROPOSAL PREVIEW
        </span>
        <div className="top-divider" />
        <SignOut />
      </div>
    </header>
  );
}

function Dashboard({ setActive }: { setActive: (value: string) => void }) {
  return (
    <>
      <div className="page-heading">
        <div>
          <div className="eyebrow">
            <span /> MANAGEMENT OVERVIEW
          </div>
          <h1>
            Good morning, GreenEFX <span className="heading-dot">.</span>
          </h1>
          <p>Here&apos;s a look at your student journey, all in one place.</p>
        </div>
        <div className="heading-date">
          <CalendarDays size={16} />
          <span>Proposal snapshot</span>
          <ChevronDown size={15} />
        </div>
      </div>
      <div className="notice">
        <div className="notice-icon">
          <Activity size={16} />
        </div>
        <p>
          <strong>A little context:</strong> You&apos;re viewing illustrative
          figures from the GreenEFX GreenEFX proposal, not live student records.
        </p>
        <span>PREVIEW DATA</span>
      </div>
      <div className="section-heading">
        <div>
          <h2>At a glance</h2>
          <p>The numbers that keep your institute moving.</p>
        </div>
        <span className="section-caption">
          OVERVIEW <span> / </span> 01
        </span>
      </div>
      <div className="metrics-grid">
        {metrics.map(({ label, value, sub, icon: Icon, tone }) => (
          <article className="metric-card" key={label}>
            <div className="metric-top">
              <div className={`metric-icon ${tone}`}>
                <Icon size={19} />
              </div>
              <ArrowUpRight size={16} className="metric-arrow" />
            </div>
            <p>{label}</p>
            <div className="metric-value">{value}</div>
            <div className="metric-sub">
              <span />
              {sub}
            </div>
          </article>
        ))}
      </div>
      <div className="main-grid">
        <section className="card trend-card">
          <div className="card-heading">
            <div>
              <div className="card-kicker">GROWTH OVERVIEW</div>
              <h2>Enquiries & admissions</h2>
              <p>A snapshot of your enrolment journey.</p>
            </div>
            <span className="date-tag">
              Jul – Nov <ChevronDown size={14} />
            </span>
          </div>
          <div className="legend">
            <span>
              <i className="legend-dark" /> Enquiries
            </span>
            <span>
              <i className="legend-light" /> Admissions
            </span>
          </div>
          <div
            className="bar-chart"
            role="img"
            aria-label="Monthly enquiries and admissions: July 120 and 22; August 160 and 28; September 145 and 35; October 190 and 38; November 248 and 32."
          >
            <div className="axis">
              <span>250</span>
              <span>200</span>
              <span>150</span>
              <span>100</span>
              <span>50</span>
              <span>0</span>
            </div>
            <div className="plot">
              <div className="grid-lines">
                <i />
                <i />
                <i />
                <i />
                <i />
                <i />
              </div>
              <div className="bar-groups">
                {months.map((m) => (
                  <div className="bar-column" key={m.month}>
                    <div className="bar-pair">
                      <div
                        className="bar bar-dark"
                        style={{ height: `${(m.enquiries / 250) * 100}%` }}
                        title={`${m.enquiries} enquiries`}
                      />
                      <div
                        className="bar bar-light"
                        style={{ height: `${(m.admissions / 250) * 100}%` }}
                        title={`${m.admissions} admissions`}
                      />
                    </div>
                    <span>{m.month}</span>
                  </div>
                ))}
              </div>
            </div>
          </div>
        </section>
        <section className="card course-card">
          <div className="card-heading">
            <div>
              <div className="card-kicker">YOUR LEARNERS</div>
              <h2>Students by course</h2>
              <p>Where your students are learning.</p>
            </div>
            <button
              className="icon-button"
              onClick={() => setActive("Students")}
              aria-label="View students"
            >
              <ArrowUpRight size={17} />
            </button>
          </div>
          <div className="course-total">
            <strong>156</strong>
            <span>active students</span>
          </div>
          <div className="stacked-bar" aria-label="Student course breakdown">
            {courses.map((course) => (
              <span
                key={course.name}
                style={{
                  width: `${(course.count / 156) * 100}%`,
                  background: course.color,
                }}
              />
            ))}
          </div>
          <div className="course-list">
            {courses.map((course) => (
              <div key={course.name}>
                <span>
                  <i style={{ background: course.color }} />
                  {course.name}
                </span>
                <strong>{course.count}</strong>
              </div>
            ))}
          </div>
        </section>
      </div>
      <div className="bottom-grid">
        <section className="card journey-card">
          <div className="card-heading">
            <div>
              <div className="card-kicker">FROM ENQUIRY TO EXCELLENCE</div>
              <h2>The student journey</h2>
              <p>Every milestone, connected in one place.</p>
            </div>
            <span className="small-tag">LIFECYCLE</span>
          </div>
          <div className="journey-steps">
            {pipeline.map(({ step, count, label, icon: Icon }, index) => (
              <div className="journey-step" key={step}>
                <div className="step-line">
                  <div className="step-icon">
                    <Icon size={16} />
                  </div>
                  {index < pipeline.length - 1 && (
                    <div className="step-connector" />
                  )}
                </div>
                <strong>{count}</strong>
                <b>{step}</b>
                <span>{label}</span>
              </div>
            ))}
          </div>
        </section>
        <section className="card finance-card">
          <div className="card-heading">
            <div>
              <div className="card-kicker">FINANCIAL OVERVIEW</div>
              <h2>Fees at a glance</h2>
              <p>A quick view of collections.</p>
            </div>
            <div className="finance-icon">
              <Wallet size={18} />
            </div>
          </div>
          <div className="finance-row">
            <div className="finance-symbol collected">
              <ArrowDownLeft size={17} />
            </div>
            <div>
              <span>Fees collected</span>
              <strong>₹4,85,000</strong>
            </div>
            <span className="finance-label">COLLECTED</span>
          </div>
          <div className="finance-row">
            <div className="finance-symbol outstanding">
              <ArrowUpRight size={17} />
            </div>
            <div>
              <span>Outstanding fees</span>
              <strong>₹1,25,000</strong>
            </div>
            <span className="finance-label due">PENDING</span>
          </div>
        </section>
      </div>
      <footer className="footer">
        <span>
          © GreenEFX <i /> Built for every step of the journey.
        </span>
        <span>Internal concept preview</span>
      </footer>
    </>
  );
}

function StudentsView() {
  const [students, setStudents] = useState<Student[]>([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState("");
  const [query, setQuery] = useState("");
  const [course, setCourse] = useState("All");

  useEffect(() => {
    fetch("/api/students")
      .then((r) => {
        if (!r.ok) throw new Error();
        return r.json();
      })
      .then(setStudents)
      .catch(() => setError("Could not load student records."))
      .finally(() => setLoading(false));
  }, []);

  const courseOptions = [
    "All",
    ...Array.from(new Set(students.map((s) => s.course))),
  ];

  const filtered = students.filter((s) => {
    const q = query.toLowerCase();
    const matchesQuery =
      s.name.toLowerCase().includes(q) ||
      s.course.toLowerCase().includes(q) ||
      String(s.id).includes(q);
    return matchesQuery && (course === "All" || s.course === course);
  });

  return (
    <div className="module-view">
      <div className="eyebrow">
        <span /> STUDENT RECORDS
      </div>
      <h1>
        Students<span className="heading-dot">.</span>
      </h1>
      <p className="module-intro">
        {loading
          ? "Loading…"
          : `${filtered.length} of ${students.length} students shown.`}
      </p>

      <div className="table-toolbar">
        <div className="search-box">
          <Search size={16} />
          <input
            placeholder="Search by name, ID or course"
            value={query}
            onChange={(e) => setQuery(e.target.value)}
          />
        </div>
        <select value={course} onChange={(e) => setCourse(e.target.value)}>
          {courseOptions.map((c) => (
            <option key={c}>{c}</option>
          ))}
        </select>
      </div>

      <div className="card table-card">
        <table className="data-table">
          <thead>
            <tr>
              <th>ID</th>
              <th>Name</th>
              <th>Course</th>
              <th>Batch timing</th>
              <th>Syllabus status</th>
              <th>Tests</th>
              <th>Added on</th>
            </tr>
          </thead>
          <tbody>
            {error && (
              <tr>
                <td colSpan={7} className="empty">
                  {error}
                </td>
              </tr>
            )}
            {!error && !loading && filtered.length === 0 && (
              <tr>
                <td colSpan={7} className="empty">
                  No students found.
                </td>
              </tr>
            )}
            {filtered.map((s) => (
              <tr key={s.id}>
                <td>{s.id}</td>
                <td>
                  <strong>{s.name}</strong>
                </td>
                <td>{s.course}</td>
                <td>{s.batchTiming}</td>
                <td>
                  <span
                    className={`status ${
                      s.syllabusStatus === "Completed"
                        ? "status-completed"
                        : "status-active"
                    }`}
                  >
                    {s.syllabusStatus ?? "—"}
                  </span>
                </td>
                <td>{s.testsConducted ?? "—"}</td>
                <td>{new Date(s.createdAt).toLocaleDateString("en-IN")}</td>
              </tr>
            ))}
          </tbody>
        </table>
      </div>
    </div>
  );
}

function ModuleView({
  active,
  setActive,
}: {
  active: string;
  setActive: (value: string) => void;
}) {
  const detail = moduleDetails[active];
  const ItemIcon =
    navigation.find((item) => item.label === active)?.icon || BookOpen;
  return (
    <div className="module-view">
      <button className="back-link" onClick={() => setActive("Dashboard")}>
        ← Back to overview
      </button>
      <div className="eyebrow">
        <span /> PLATFORM MODULE
      </div>
      <h1>
        {active}
        <span className="heading-dot">.</span>
      </h1>
      <p className="module-intro">{detail.description}</p>
      <div className="module-panel">
        <div className="module-panel-icon">
          <ItemIcon size={24} />
        </div>
        <div className="card-kicker">PROPOSAL SCOPE</div>
        <h2>A better way to manage {active.toLowerCase()}</h2>
        <p>
          This module is part of the GreenEFX concept. The capabilities below
          describe the proposed scope and are not connected to live data.
        </p>
        <div className="feature-list">
          {detail.features.map((feature) => (
            <div key={feature}>
              <span>✓</span>
              {feature}
            </div>
          ))}
        </div>
        <div className="module-note">
          <CircleHelp size={17} />
          <span>
            This is a preview. Records, actions, permissions, and integrations
            have not been configured.
          </span>
        </div>
      </div>
    </div>
  );
}

export default function EduDashboard() {
  const [active, setActive] = useState("Dashboard");
  const [open, setOpen] = useState(false);
  return (
    <div className="app-shell">
      <Sidebar
        active={active}
        setActive={setActive}
        open={open}
        setOpen={setOpen}
      />
      <div className="main-shell">
        <Topbar active={active} setOpen={setOpen} />
        <main className="content">
          {active === "Dashboard" ? (
            <Dashboard setActive={setActive} />
          ) : active === "Students" ? (
            <StudentsView />
          ) : (
            <ModuleView active={active} setActive={setActive} />
          )}
        </main>
      </div>
    </div>
  );
}
