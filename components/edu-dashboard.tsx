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
    value: "0", // replaced with the live count in Dashboard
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

const coursePalette = ["#27865d", "#75b796", "#aacfb9", "#d6e8d8", "#eaf0e7"];

type Student = {
  id: number;
  name: string;
  course: string;
  batchTiming: string;
  syllabusStatus: string | null;
  testsConducted: number | null;
  createdAt: string;
};

// One fetch, shared by the Dashboard and the Students page
function useStudents() {
  const [students, setStudents] = useState<Student[]>([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState("");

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

  return { students, loading, error };
}

// ---------- Year / Month / Date filter ----------
const MONTH_NAMES = [
  "January",
  "February",
  "March",
  "April",
  "May",
  "June",
  "July",
  "August",
  "September",
  "October",
  "November",
  "December",
];

type DateParts = { y: number; m: number; d: number };

function getDateParts(value: unknown): DateParts | null {
  if (typeof value !== "string") return null;
  // Date-only (2026-12-04): read the parts directly to avoid timezone shifts
  const dateOnly = /^(\d{4})-(\d{2})-(\d{2})$/.exec(value);
  if (dateOnly) {
    return { y: +dateOnly[1], m: +dateOnly[2], d: +dateOnly[3] };
  }
  // Timestamp (2026-12-04T10:30:00Z): use the viewer's local date
  if (/^\d{4}-\d{2}-\d{2}T/.test(value)) {
    const dt = new Date(value);
    if (!Number.isNaN(dt.getTime())) {
      return { y: dt.getFullYear(), m: dt.getMonth() + 1, d: dt.getDate() };
    }
  }
  return null;
}

function useDateFilter<T>(rows: T[], getDate: (row: T) => unknown) {
  const [year, setYear] = useState("All");
  const [month, setMonth] = useState("All");
  const [day, setDay] = useState("All");

  const all = rows
    .map((r) => getDateParts(getDate(r)))
    .filter((p): p is DateParts => p !== null);

  const years = Array.from(new Set(all.map((p) => p.y))).sort((a, b) => b - a);
  const months = Array.from(
    new Set(all.filter((p) => year === "All" || p.y === +year).map((p) => p.m))
  ).sort((a, b) => a - b);
  const days = Array.from(
    new Set(
      all
        .filter(
          (p) =>
            (year === "All" || p.y === +year) &&
            (month === "All" || p.m === +month)
        )
        .map((p) => p.d)
    )
  ).sort((a, b) => a - b);

  const isFiltered = year !== "All" || month !== "All" || day !== "All";

  const matches = (row: T) => {
    if (!isFiltered) return true;
    const p = getDateParts(getDate(row));
    if (!p) return false;
    return (
      (year === "All" || p.y === +year) &&
      (month === "All" || p.m === +month) &&
      (day === "All" || p.d === +day)
    );
  };

  const reset = () => {
    setYear("All");
    setMonth("All");
    setDay("All");
  };

  const controls = (
    <>
      <select
        aria-label="Filter by year"
        value={year}
        onChange={(e) => {
          setYear(e.target.value);
          setMonth("All");
          setDay("All");
        }}
      >
        <option value="All">All years</option>
        {years.map((y) => (
          <option key={y} value={y}>
            {y}
          </option>
        ))}
      </select>
      <select
        aria-label="Filter by month"
        value={month}
        onChange={(e) => {
          setMonth(e.target.value);
          setDay("All");
        }}
      >
        <option value="All">All months</option>
        {months.map((m) => (
          <option key={m} value={m}>
            {MONTH_NAMES[m - 1]}
          </option>
        ))}
      </select>
      <select
        aria-label="Filter by date"
        value={day}
        onChange={(e) => setDay(e.target.value)}
      >
        <option value="All">All dates</option>
        {days.map((d) => (
          <option key={d} value={d}>
            {d}
          </option>
        ))}
      </select>
      {isFiltered && (
        <button type="button" className="back-link" onClick={reset}>
          Clear dates
        </button>
      )}
    </>
  );

  return { matches, controls };
}

// Finds the column that holds dates in rows of unknown shape
function findDateKey(rows: Record<string, unknown>[]) {
  if (!rows.length) return null;
  const candidates = Object.keys(rows[0]).filter((k) =>
    rows.some((r) => getDateParts(r[k]) !== null)
  );
  return (
    candidates.find((k) => /date|created|added|enquir/i.test(k)) ??
    candidates[0] ??
    null
  );
}

// One fetch of the "students" table, shown on the Admissions page
function useEnquiries() {
  const [rows, setRows] = useState<Row[]>([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState("");

  useEffect(() => {
    fetch("/api/enquiries")
      .then(async (r) => {
        const data = await r.json();
        if (!r.ok) throw new Error(data?.error ?? "Request failed");
        return data as Row[];
      })
      .then(setRows)
      .catch((e: Error) =>
        setError(`Could not load records. ${e.message ?? ""}`.trim())
      )
      .finally(() => setLoading(false));
  }, []);

  return { rows, loading, error };
}

function Sidebar({
  active,
  setActive,
  open,
  setOpen,
  admissionCount,
}: {
  active: string;
  setActive: (value: string) => void;
  open: boolean;
  setOpen: (value: boolean) => void;
  admissionCount: string;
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
              {label === "Admissions" && (
                <span className="nav-count">{admissionCount}</span>
              )}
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

function Dashboard({
  setActive,
  students,
  loading,
  enquiries,
  enquiriesLoading,
}: {
  setActive: (value: string) => void;
  students: Student[];
  loading: boolean;
  enquiries: Row[];
  enquiriesLoading: boolean;
}) {
  // "Active" = syllabus not yet completed. Change this rule if you define it differently.
  const activeStudents = students.filter(
    (s) => s.syllabusStatus !== "Completed"
  );
  const activeCount = activeStudents.length;
  const completedCount = students.length - activeCount;

  // Last 6 months, ending with the current month (live)
  const enquiryDateKey = findDateKey(enquiries);
  const today = new Date();
  const monthly = Array.from({ length: 6 }, (_, i) => {
    const dt = new Date(today.getFullYear(), today.getMonth() - (5 - i), 1);
    const y = dt.getFullYear();
    const m = dt.getMonth() + 1;
    const inMonth = (p: DateParts | null) => !!p && p.y === y && p.m === m;
    return {
      month: MONTH_NAMES[m - 1].slice(0, 3),
      year: y,
      enquiries: enquiryDateKey
        ? enquiries.filter((r) => inMonth(getDateParts(r[enquiryDateKey])))
            .length
        : 0,
      admissions: students.filter((s) => inMonth(getDateParts(s.createdAt)))
        .length,
    };
  });
  const latest = monthly[monthly.length - 1];
  const chartMax = Math.max(
    5,
    Math.ceil(
      Math.max(...monthly.map((m) => Math.max(m.enquiries, m.admissions))) / 5
    ) * 5
  );
  const enquiryTotal = enquiriesLoading ? "…" : String(enquiries.length);
  const admissionsLatest = loading ? "…" : String(latest.admissions);

  const metricCards = metrics.map((m) => {
    if (m.label === "Total enquiries") return { ...m, value: enquiryTotal };
    if (m.label === "Active students")
      return { ...m, value: loading ? "…" : String(activeCount) };
    if (m.label === "New admissions")
      return {
        ...m,
        value: admissionsLatest,
        sub: `Added in ${latest.month} ${latest.year}`,
      };
    return m;
  });

  // Students by course (live)
  const counts = new Map<string, number>();
  activeStudents.forEach((s) =>
    counts.set(s.course, (counts.get(s.course) ?? 0) + 1)
  );
  const sorted = [...counts.entries()].sort((a, b) => b[1] - a[1]);
  const otherCount = sorted.slice(4).reduce((sum, [, n]) => sum + n, 0);
  const liveCourses = [
    ...sorted
      .slice(0, 4)
      .map(([name, count], i) => ({ name, count, color: coursePalette[i] })),
    ...(otherCount
      ? [{ name: "Other courses", count: otherCount, color: coursePalette[4] }]
      : []),
  ];

  const pipeline = [
    {
      step: "New enquiry",
      count: enquiryTotal,
      label: "Start of journey",
      icon: MessageSquareText,
    },
    {
      step: "Admission",
      count: admissionsLatest,
      label: `Added in ${latest.month}`,
      icon: UserRoundPlus,
    },
    {
      step: "Learning",
      count: loading ? "…" : String(activeCount),
      label: "Active students",
      icon: BookOpen,
    },
    {
      step: "Certification",
      count: loading ? "…" : String(completedCount),
      label: "Syllabus completed",
      icon: Award,
    },
  ];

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
          <strong>A little context:</strong> Enquiry and student numbers are
          live. Batches and fees are illustrative, from the GreenEFX proposal.
        </p>
        <span>PARTLY LIVE</span>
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
        {metricCards.map(({ label, value, sub, icon: Icon, tone }) => (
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
              {monthly[0].month} - {latest.month} <ChevronDown size={14} />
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
            aria-label={`Monthly enquiries and admissions: ${monthly
              .map((m) => `${m.month} ${m.enquiries} and ${m.admissions}`)
              .join("; ")}.`}
          >
            <div className="axis">
              {[5, 4, 3, 2, 1, 0].map((i) => (
                <span key={i}>{Math.round((chartMax * i) / 5)}</span>
              ))}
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
                {monthly.map((m) => (
                  <div className="bar-column" key={`${m.year}-${m.month}`}>
                    <div className="bar-pair">
                      <div
                        className="bar bar-dark"
                        style={{ height: `${(m.enquiries / chartMax) * 100}%` }}
                        title={`${m.enquiries} enquiries`}
                      />
                      <div
                        className="bar bar-light"
                        style={{ height: `${(m.admissions / chartMax) * 100}%` }}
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
            <strong>{loading ? "…" : activeCount}</strong>
            <span>active students</span>
          </div>
          <div className="stacked-bar" aria-label="Student course breakdown">
            {liveCourses.map((course) => (
              <span
                key={course.name}
                style={{
                  width: `${
                    activeCount ? (course.count / activeCount) * 100 : 0
                  }%`,
                  background: course.color,
                }}
              />
            ))}
          </div>
          <div className="course-list">
            {liveCourses.map((course) => (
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

function StudentsView({
  students,
  loading,
  error,
}: {
  students: Student[];
  loading: boolean;
  error: string;
}) {
  const [query, setQuery] = useState("");
  const [course, setCourse] = useState("All");

  const courseOptions = [
    "All",
    ...Array.from(new Set(students.map((s) => s.course))),
  ];

  const dateFilter = useDateFilter(students, (s) => s.createdAt);

  const filtered = students.filter((s) => {
    const q = query.toLowerCase();
    const matchesQuery =
      s.name.toLowerCase().includes(q) ||
      s.course.toLowerCase().includes(q) ||
      String(s.id).includes(q);
    return (
      matchesQuery &&
      (course === "All" || s.course === course) &&
      dateFilter.matches(s)
    );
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
        {dateFilter.controls}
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

type Row = Record<string, unknown>;

// "created_at" / "batchTiming" -> "Created at" / "Batch timing"
function toLabel(key: string) {
  const spaced = key
    .replace(/_/g, " ")
    .replace(/([a-z])([A-Z])/g, "$1 $2")
    .toLowerCase();
  return spaced.charAt(0).toUpperCase() + spaced.slice(1);
}

function formatCell(value: unknown) {
  if (value === null || value === undefined || value === "") return "—";
  if (typeof value === "boolean") return value ? "Yes" : "No";
  if (
    typeof value === "string" &&
    /^\d{4}-\d{2}-\d{2}T/.test(value) &&
    !Number.isNaN(Date.parse(value))
  ) {
    return new Date(value).toLocaleDateString("en-IN");
  }
  if (typeof value === "object") return JSON.stringify(value);
  return String(value);
}

function RecordsView({
  eyebrow,
  title,
  noun,
  emptyText,
  rows,
  loading,
  error,
}: {
  eyebrow: string;
  title: string;
  noun: string;
  emptyText: string;
  rows: Row[];
  loading: boolean;
  error: string;
}) {
  const [query, setQuery] = useState("");

  const columns = rows.length ? Object.keys(rows[0]) : [];

  const filtered = rows.filter((row) => {
    const q = query.toLowerCase();
    return (
      !q ||
      Object.values(row).some((v) => formatCell(v).toLowerCase().includes(q))
    );
  });

  return (
    <div className="module-view">
      <div className="eyebrow">
        <span /> {eyebrow}
      </div>
      <h1>
        {title}
        <span className="heading-dot">.</span>
      </h1>
      <p className="module-intro">
        {loading
          ? "Loading…"
          : `${filtered.length} of ${rows.length} ${noun} shown.`}
      </p>

      <div className="table-toolbar">
        <div className="search-box">
          <Search size={16} />
          <input
            placeholder={`Search ${noun}`}
            value={query}
            onChange={(e) => setQuery(e.target.value)}
          />
        </div>
      </div>

      <div className="card table-card">
        <table className="data-table">
          <thead>
            <tr>
              {columns.map((c) => (
                <th key={c}>{toLabel(c)}</th>
              ))}
            </tr>
          </thead>
          <tbody>
            {error && (
              <tr>
                <td colSpan={Math.max(columns.length, 1)} className="empty">
                  {error}
                </td>
              </tr>
            )}
            {!error && !loading && filtered.length === 0 && (
              <tr>
                <td colSpan={Math.max(columns.length, 1)} className="empty">
                  {emptyText}
                </td>
              </tr>
            )}
            {filtered.map((row, i) => (
              <tr key={String(row.id ?? i)}>
                {columns.map((c) => (
                  <td key={c}>{formatCell(row[c])}</td>
                ))}
              </tr>
            ))}
          </tbody>
        </table>
      </div>
    </div>
  );
}

// All courses, with details worked out from the student records
function CoursesView({
  students,
  loading,
  error,
}: {
  students: Student[];
  loading: boolean;
  error: string;
}) {
  const [query, setQuery] = useState("");

  const grouped = new Map<string, Student[]>();
  students.forEach((s) => {
    const name = s.course?.trim() || "Unassigned";
    grouped.set(name, [...(grouped.get(name) ?? []), s]);
  });

  const courseList = [...grouped.entries()]
    .map(([name, list]) => {
      const completed = list.filter(
        (s) => s.syllabusStatus === "Completed"
      ).length;
      const latest = list
        .map((s) => new Date(s.createdAt).getTime())
        .filter((t) => !Number.isNaN(t))
        .sort((a, b) => b - a)[0];
      return {
        name,
        total: list.length,
        active: list.length - completed,
        completed,
        timings: Array.from(
          new Set(list.map((s) => s.batchTiming).filter(Boolean))
        ),
        tests: list.reduce((sum, s) => sum + (s.testsConducted ?? 0), 0),
        latest: latest ? new Date(latest).toLocaleDateString("en-IN") : "—",
      };
    })
    .sort((a, b) => b.total - a.total);

  const filtered = courseList.filter((c) =>
    c.name.toLowerCase().includes(query.toLowerCase())
  );

  return (
    <div className="module-view">
      <div className="eyebrow">
        <span /> COURSE DETAILS
      </div>
      <h1>
        Courses<span className="heading-dot">.</span>
      </h1>
      <p className="module-intro">
        {loading
          ? "Loading…"
          : `${filtered.length} of ${courseList.length} courses shown.`}
      </p>

      <div className="table-toolbar">
        <div className="search-box">
          <Search size={16} />
          <input
            placeholder="Search courses"
            value={query}
            onChange={(e) => setQuery(e.target.value)}
          />
        </div>
      </div>

      <div className="card table-card">
        <table className="data-table">
          <thead>
            <tr>
              <th>#</th>
              <th>Course</th>
              <th>Students</th>
              <th>Active</th>
              <th>Completed</th>
              <th>Batch timings</th>
              <th>Tests conducted</th>
              <th>Latest admission</th>
            </tr>
          </thead>
          <tbody>
            {error && (
              <tr>
                <td colSpan={8} className="empty">
                  {error}
                </td>
              </tr>
            )}
            {!error && !loading && filtered.length === 0 && (
              <tr>
                <td colSpan={8} className="empty">
                  No courses found.
                </td>
              </tr>
            )}
            {filtered.map((c, i) => (
              <tr key={c.name}>
                <td>{i + 1}</td>
                <td>
                  <strong>{c.name}</strong>
                </td>
                <td>{c.total}</td>
                <td>{c.active}</td>
                <td>{c.completed}</td>
                <td>{c.timings.length ? c.timings.join(", ") : "—"}</td>
                <td>{c.tests}</td>
                <td>{c.latest}</td>
              </tr>
            ))}
          </tbody>
        </table>
      </div>
    </div>
  );
}

function toNumber(value: unknown) {
  const n = Number(String(value ?? "").replace(/[^0-9.-]/g, ""));
  return Number.isFinite(n) ? n : 0;
}

const rupee = (n: number) => `₹${n.toLocaleString("en-IN")}`;

// Paid and remaining fees, taken from the admission records
function FeesView({
  rows,
  loading,
  error,
}: {
  rows: Row[];
  loading: boolean;
  error: string;
}) {
  const [query, setQuery] = useState("");

  const keys = rows.length ? Object.keys(rows[0]) : [];
  const idKey = keys.find((k) => /^id$/i.test(k)) ?? null;
  const nameKey = keys.find((k) => /name/i.test(k)) ?? null;
  const paidKey =
    keys.find(
      (k) =>
        /paid|received|collected/i.test(k) &&
        !/unpaid|remain|balance|due|pending/i.test(k)
    ) ?? null;
  const remainingKey =
    keys.find((k) => /remain|balance|pending|due|unpaid/i.test(k)) ?? null;
  const totalKey =
    keys.find(
      (k) =>
        /total|course.?fee|^fees?$|fee.?amount/i.test(k) &&
        k !== paidKey &&
        k !== remainingKey
    ) ?? null;

  const canCompute =
    !!paidKey && (!!remainingKey || !!totalKey);

  const records = rows.map((row, i) => {
    const paid = paidKey ? toNumber(row[paidKey]) : 0;
    const remaining = remainingKey
      ? toNumber(row[remainingKey])
      : totalKey
        ? Math.max(toNumber(row[totalKey]) - paid, 0)
        : 0;
    return {
      key: String(row.id ?? i),
      id: idKey ? String(row[idKey] ?? "") : "",
      name: nameKey ? String(row[nameKey] ?? "—") : `Record ${i + 1}`,
      paid,
      remaining,
    };
  });

  const q = query.toLowerCase();
  const filtered = records.filter(
    (r) => !q || r.name.toLowerCase().includes(q) || r.id.includes(q)
  );
  const totalPaid = filtered.reduce((sum, r) => sum + r.paid, 0);
  const totalRemaining = filtered.reduce((sum, r) => sum + r.remaining, 0);
  const overallTotal = totalPaid + totalRemaining;

  return (
    <div className="module-view">
      <div className="eyebrow">
        <span /> FEE RECORDS
      </div>
      <h1>
        Fees &amp; Payments<span className="heading-dot">.</span>
      </h1>
      <p className="module-intro">
        {loading
          ? "Loading…"
          : canCompute
            ? `Total ${rupee(overallTotal)} · Paid ${rupee(totalPaid)} · Remaining ${rupee(totalRemaining)} · ${filtered.length} of ${records.length} admissions shown.`
            : `${records.length} admissions.`}
      </p>

      <div className="table-toolbar">
        <div className="search-box">
          <Search size={16} />
          <input
            placeholder="Search by name or ID"
            value={query}
            onChange={(e) => setQuery(e.target.value)}
          />
        </div>
      </div>

      <div className="card table-card">
        <table className="data-table">
          <thead>
            <tr>
              {idKey && <th>ID</th>}
              <th>Student</th>
              <th>Total fee</th>
              <th>Paid fee</th>
              <th>Remaining fee</th>
            </tr>
          </thead>
          <tbody>
            {error && (
              <tr>
                <td colSpan={5} className="empty">
                  {error}
                </td>
              </tr>
            )}
            {!error && !loading && rows.length > 0 && !canCompute && (
              <tr>
                <td colSpan={5} className="empty">
                  Could not find paid / remaining fee columns. Columns found:{" "}
                  {keys.join(", ")}
                </td>
              </tr>
            )}
            {!error && !loading && rows.length === 0 && (
              <tr>
                <td colSpan={5} className="empty">
                  No admission records found.
                </td>
              </tr>
            )}
            {canCompute &&
              filtered.map((r) => (
                <tr key={r.key}>
                  {idKey && <td>{r.id}</td>}
                  <td>
                    <strong>{r.name}</strong>
                  </td>
                  <td>{rupee(r.paid + r.remaining)}</td>
                  <td>{rupee(r.paid)}</td>
                  <td>{rupee(r.remaining)}</td>
                </tr>
              ))}
          </tbody>
          {canCompute && filtered.length > 0 && (
            <tfoot>
              <tr>
                <td colSpan={idKey ? 2 : 1}>
                  <strong>Overall total</strong>
                </td>
                <td>
                  <strong>{rupee(overallTotal)}</strong>
                </td>
                <td>
                  <strong>{rupee(totalPaid)}</strong>
                </td>
                <td>
                  <strong>{rupee(totalRemaining)}</strong>
                </td>
              </tr>
            </tfoot>
          )}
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
  const { students, loading, error } = useStudents();
  const admissions = useEnquiries();

  return (
    <div className="app-shell">
      <Sidebar
        active={active}
        setActive={setActive}
        open={open}
        setOpen={setOpen}
        admissionCount={
          admissions.loading ? "…" : String(admissions.rows.length)
        }
      />
      <div className="main-shell">
        <Topbar active={active} setOpen={setOpen} />
        <main className="content">
          {active === "Dashboard" ? (
            <Dashboard
              setActive={setActive}
              students={students}
              loading={loading}
              enquiries={[]}
              enquiriesLoading={false}
            />
          ) : active === "Enquiries" ? (
            <RecordsView
              eyebrow="ENQUIRY RECORDS"
              title="Enquiries"
              noun="enquiries"
              emptyText="No enquiries yet."
              rows={[]}
              loading={false}
              error=""
            />
          ) : active === "Admissions" ? (
            <RecordsView
              eyebrow="ADMISSION RECORDS"
              title="Admissions"
              noun="admissions"
              emptyText="No admissions found."
              rows={admissions.rows}
              loading={admissions.loading}
              error={admissions.error}
            />
          ) : active === "Courses" ? (
            <CoursesView
              students={students}
              loading={loading}
              error={error}
            />
          ) : active === "Fees & Payments" ? (
            <FeesView
              rows={admissions.rows}
              loading={admissions.loading}
              error={admissions.error}
            />
          ) : active === "Students" ? (
            <StudentsView
              students={students}
              loading={loading}
              error={error}
            />
          ) : (
            <ModuleView active={active} setActive={setActive} />
          )}
        </main>
      </div>
    </div>
  );
}