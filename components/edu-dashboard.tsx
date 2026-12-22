"use client";

import { Fragment, useEffect, useRef, useState, type ReactNode } from "react";
import Image from "next/image";
import SignOut from "@/components/sign-out";
import { createPortal } from "react-dom";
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
  LibraryBig,
  Menu,
  MessageSquareText,
  Search,
  Settings,
  Users,
  UserRoundPlus,
  Wallet,
  X,
  User,
} from "lucide-react";
import ThemeToggle from "@/components/theme-toggle";

const navigation = [
  { label: "Dashboard", icon: LayoutDashboard },
  { label: "Enquiries", icon: MessageSquareText },
  { label: "Students", icon: Users },
  { label: "Admissions", icon: UserRoundPlus },
  { label: "Courses", icon: BookOpen },
  { label: "Batches & Schedule", icon: CalendarDays },
  { label: "Attendance", icon: ClipboardCheck },
  { label: "Fees & Payments", icon: CreditCard },
  { label: "Faculty", icon: LibraryBig },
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

const coursePalette = ["#22865d", "#75b796", "#aacfb9", "#d6e8d8", "#eaf0e7"];
const SYLLABUS_OPTIONS = ["Not Started", "In Progress", "Completed"];

type Student = {
  mobile: string;
  phone: string;
  id: number;
  name: string;
  course: string;
  batchTiming: string;
  syllabusStatus: string | null;
  testsConducted: number | null;
  systemNo?: number | null; // saved PC number (1-8) in the batch slot
  address?: string | null; // NEW: student's address (from /api/students)
  photoUrl?: string | null; // NEW: student's photo URL (from /api/students)
  facultyId?: number | null; // NEW: assigned faculty (from /api/students)
  createdAt: string;
};

// One fetch, shared by the Dashboard and the Students page
function useStudents() {
  const [students, setStudents] = useState<Student[]>([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState("");
  const [version, setVersion] = useState(0);

  useEffect(() => {
    fetch("/api/students")
      .then((r) => {
        if (!r.ok) throw new Error();
        return r.json();
      })
      .then((data) => {
        setStudents(data);
        setError("");
      })
      .catch(() => setError("Could not load student records."))
      .finally(() => setLoading(false));
  }, [version]);

  return { students, loading, error, reload: () => setVersion((v) => v + 1) };
}

type CoursePart = {
  label: string;
  title: string | null;
  topics: string[];
};

type Course = {
  id: number;
  name: string;
  category: string;
  duration: string;
  fee: number | null;
  feeNote: string | null;
  parts: CoursePart[];
};

// Courses (with parts and fees) from the database; reload() refetches
function useCourses() {
  const [courses, setCourses] = useState<Course[]>([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState("");
  const [version, setVersion] = useState(0);

  useEffect(() => {
    fetch("/api/courses")
      .then((r) => {
        if (!r.ok) throw new Error();
        return r.json();
      })
      .then((data) => {
        setCourses(data);
        setError("");
      })
      .catch(() => setError("Could not load courses."))
      .finally(() => setLoading(false));
  }, [version]);

  return { courses, loading, error, reload: () => setVersion((v) => v + 1) };
}

type AttendanceStatus = "Present" | "Absent" | "Late" | "Leave";
const ATTENDANCE_STATUSES: AttendanceStatus[] = [
  "Present",
  "Absent",
  "Late",
  "Leave",
];

type AttendanceRecord = {
  id: number;
  studentId: number;
  date: string; // YYYY-MM-DD
  status: AttendanceStatus;
  note: string | null;
};

function todayStr() {
  const d = new Date();
  const mm = String(d.getMonth() + 1).padStart(2, "0");
  const dd = String(d.getDate()).padStart(2, "0");
  return `${d.getFullYear()}-${mm}-${dd}`;
}

// 2026-12-04 -> 04/12/2026
function fmtDate(value: string) {
  return value.split("-").reverse().join("/");
}

// true when a YYYY-MM-DD date falls on a Sunday (holiday)
function isSunday(value: string) {
  const [y, m, d] = value.split("-").map(Number);
  if (!y || !m || !d) return false;
  return new Date(y, m - 1, d).getDay() === 0;
}

// the day before a YYYY-MM-DD date
function previousDay(value: string) {
  const [y, m, d] = value.split("-").map(Number);
  const dt = new Date(y, m - 1, d - 1);
  const mm = String(dt.getMonth() + 1).padStart(2, "0");
  const dd = String(dt.getDate()).padStart(2, "0");
  return `${dt.getFullYear()}-${mm}-${dd}`;
}

const SUNDAY_MESSAGE = "Sunday is a holiday. Please choose another date.";

function parseYMD(value: string) {
  const [y, m, d] = value.split("-").map(Number);
  return y && m && d ? new Date(y, m - 1, d) : undefined;
}

function toYMD(d: Date) {
  const mm = String(d.getMonth() + 1).padStart(2, "0");
  const dd = String(d.getDate()).padStart(2, "0");
  return `${d.getFullYear()}-${mm}-${dd}`;
}

// Calendar popup where every Sunday is greyed out and cannot be clicked
function NoSundayDatePicker({
  value,
  onChange,
  ariaLabel,
}: {
  value: string;
  onChange: (value: string) => void;
  ariaLabel: string;
}) {
  return (
    <input
      type="date"
      aria-label={ariaLabel}
      value={value}
      onChange={(e) => {
        const nextValue = e.target.value;
        if (nextValue && !isSunday(nextValue)) onChange(nextValue);
      }}
    />
  );
}

// Mon-Sat days in a month (Sundays are holidays), like the attendance sheet
function workingDaysIn(month: string) {
  const [y, m] = month.split("-").map(Number);
  const total = new Date(y, m, 0).getDate();
  let count = 0;
  for (let d = 1; d <= total; d++) {
    if (new Date(y, m - 1, d).getDay() !== 0) count++;
  }
  return count;
}

// Attendance records for one month (YYYY-MM); reload() refetches
function useAttendance(month: string) {
  const [records, setRecords] = useState<AttendanceRecord[]>([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState("");
  const [version, setVersion] = useState(0);

  useEffect(() => {
    setLoading(true);
    fetch(`/api/attendance?month=${month}`)
      .then((r) => {
        if (!r.ok) throw new Error();
        return r.json();
      })
      .then((data) => {
        setRecords(data);
        setError("");
      })
      .catch(() => setError("Could not load attendance."))
      .finally(() => setLoading(false));
  }, [month, version]);

  return { records, loading, error, reload: () => setVersion((v) => v + 1) };
}

// NEW: Monday-Saturday of a week; offset 0 = this week, -1 = last week
function weekRange(offset: number) {
  const n = new Date();
  const monday = new Date(
    n.getFullYear(),
    n.getMonth(),
    n.getDate() - ((n.getDay() + 6) % 7) + offset * 7,
  );
  const saturday = new Date(
    monday.getFullYear(),
    monday.getMonth(),
    monday.getDate() + 5,
  );
  return { start: toYMD(monday), end: toYMD(saturday) };
}

// NEW: attendance for one week (handles weeks that cross two months)
function useWeekAttendance(start: string, end: string) {
  const a = useAttendance(start.slice(0, 7));
  const b = useAttendance(end.slice(0, 7));
  const seen = new Map<number, AttendanceRecord>();
  [...a.records, ...b.records].forEach((r) => {
    if (r.date >= start && r.date <= end) seen.set(r.id, r);
  });
  return {
    records: [...seen.values()],
    loading: a.loading || b.loading,
    error: a.error || b.error,
  };
}

type Enquiry = {
  followUpBy: string;
  id: number;
  enquiryNo: string;
  enquiryDate: string;
  studentName: string;
  dateOfBirth: string | null;
  age: number | null;
  mobile: string;
  whatsapp: string | null;
  email: string | null;
  guardianName: string | null;
  guardianMobile: string | null;
  address: string | null;
  city: string | null;
  pinCode: string | null;
  qualification: string | null;
  institution: string | null;
  currentYear: string | null;
  courses: string[];
  knowledgeLevel: string | null;
  softwareKnown: string | null;
  hasComputer: boolean | null;
  trainingMode: string | null;
  preferredBatch: string | null;
  preferredDays: string | null;
  courseDuration: string | null;
  expectedJoining: string | null;
  purposes: string[];
  sources: string[];
  referredBy: string | null;
  additionalRequirements: string | null;
  consent: boolean;
  createdAt: string;
};

// Student enquiry forms from the database; reload() refetches
function useStudentEnquiries() {
  const [rows, setRows] = useState<Enquiry[]>([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState("");
  const [version, setVersion] = useState(0);

  useEffect(() => {
    fetch("/api/enquiries/forms")
      .then((r) => {
        if (!r.ok) throw new Error();
        return r.json();
      })
      .then((data) => {
        setRows(data);
        setError("");
      })
      .catch(() => setError("Could not load enquiries."))
      .finally(() => setLoading(false));
  }, [version]);

  return { rows, loading, error, reload: () => setVersion((v) => v + 1) };
}

type Admission = {
  id: number;
  admissionNo: string;
  admissionDate: string;
  enquiryId: number | null;
  studentName: string;
  dateOfBirth: string | null;
  mobile: string;
  email: string | null;
  guardianName: string | null;
  guardianMobile: string | null;
  address: string | null;
  courseName: string;
  batchTiming: string | null;
  joiningDate: string | null;
  totalFee: number;
  discount: number;
  feePaid: number;
  balance: number;
  paymentMode: string | null;
  status: string;
  notes: string | null;
  createdAt: string;
};

// New admissions from the database; reload() refetches
function useAdmissions() {
  const [rows, setRows] = useState<Admission[]>([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState("");
  const [version, setVersion] = useState(0);

  useEffect(() => {
    fetch("/api/new-admissions")
      .then((r) => {
        if (!r.ok) throw new Error();
        return r.json();
      })
      .then((data) => {
        setRows(data);
        setError("");
      })
      .catch(() => setError("Could not load admissions."))
      .finally(() => setLoading(false));
  }, [version]);

  return { rows, loading, error, reload: () => setVersion((v) => v + 1) };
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
    new Set(all.filter((p) => year === "All" || p.y === +year).map((p) => p.m)),
  ).sort((a, b) => a - b);
  const days = Array.from(
    new Set(
      all
        .filter(
          (p) =>
            (year === "All" || p.y === +year) &&
            (month === "All" || p.m === +month),
        )
        .map((p) => p.d),
    ),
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
    rows.some((r) => getDateParts(r[k]) !== null),
  );
  return (
    candidates.find((k) => /date|created|added|enquir/i.test(k)) ??
    candidates[0] ??
    null
  );
}

// One fetch of the previous admission records; reload() refetches
function useEnquiries() {
  const [rows, setRows] = useState<Row[]>([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState("");
  const [version, setVersion] = useState(0);

  useEffect(() => {
    fetch("/api/enquiries")
      .then(async (r) => {
        const data = await r.json();
        if (!r.ok) throw new Error(data?.error ?? "Request failed");
        return data as Row[];
      })
      .then((data) => {
        setRows(data);
        setError("");
      })
      .catch((e: Error) =>
        setError(`Could not load records. ${e.message ?? ""}`.trim()),
      )
      .finally(() => setLoading(false));
  }, [version]);

  return { rows, loading, error, reload: () => setVersion((v) => v + 1) };
}

// Logged-in user's display name (falls back to "Admin")
function useSessionName() {
  const [name, setName] = useState("Admin");

  useEffect(() => {
    // Same NextAuth-style endpoint used by SettingsMenu
    fetch("/api/auth/session")
      .then((r) => (r.ok ? r.json() : null))
      .then((s) => {
        const who = String(s?.user?.name || s?.user?.email || "").trim();
        if (who) setName(who);
      })
      .catch(() => {});
  }, []);

  return name;
}

// Settings popover: shows the login session and the sign-out button
function SettingsMenu() {
  const [open, setOpen] = useState(false);
  const [email, setEmail] = useState<string | null>(null);
  const [since, setSince] = useState("");
  const ref = useRef<HTMLDivElement>(null);

  // Load session info each time the menu opens
  useEffect(() => {
    if (!open) return;

    // Assumption: NextAuth-style endpoint. Adjust if your auth differs.
    fetch("/api/auth/session")
      .then((r) => (r.ok ? r.json() : null))
      .then((s) => setEmail(s?.user?.email ?? s?.user?.name ?? null))
      .catch(() => setEmail(null));

    // Approximate login time: first time this tab opened the menu
    try {
      let t = sessionStorage.getItem("greenefx-login-at");
      if (!t) {
        t = new Date().toISOString();
        sessionStorage.setItem("greenefx-login-at", t);
      }
      setSince(
        new Date(t).toLocaleString("en-IN", {
          dateStyle: "medium",
          timeStyle: "short",
        }),
      );
    } catch {
      setSince("");
    }
  }, [open]);

  // Close on outside click or Escape
  useEffect(() => {
    if (!open) return;
    const onDown = (e: MouseEvent) => {
      if (ref.current && !ref.current.contains(e.target as Node))
        setOpen(false);
    };
    const onKey = (e: KeyboardEvent) => {
      if (e.key === "Escape") setOpen(false);
    };
    document.addEventListener("mousedown", onDown);
    document.addEventListener("keydown", onKey);
    return () => {
      document.removeEventListener("mousedown", onDown);
      document.removeEventListener("keydown", onKey);
    };
  }, [open]);

  return (
    <div className="settings-menu" ref={ref}>
      <button
        type="button"
        className="settings-trigger"
        onClick={() => setOpen((v) => !v)}
        aria-label="Settings"
        aria-expanded={open}
        aria-haspopup="menu"
      >
        <Settings size={16} />
      </button>
      {open && (
        <div className="settings-popover" role="menu">
          <div className="settings-session">
            <span className="settings-label">LOGIN SESSION</span>
            <strong>{email ?? "Signed in"}</strong>
            {since && <small>Logged in since {since}</small>}
            <small className="settings-active">
              <i /> Active session
            </small>
          </div>
          <div className="settings-divider" />
          <div className="settings-signout">
            <SignOut />
          </div>
        </div>
      )}
    </div>
  );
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
  const userName = useSessionName();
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
          <Image
            src="/logo.png"
            alt="GreenEFX logo"
            width={250}
            height={90}
            style={{ objectFit: "contain" }}
            priority
          />
          <div></div>
          <button
            className="mobile-close"
            onClick={() => setOpen(false)}
            aria-label="Close navigation"
          >
            <X size={19} />
          </button>
        </div>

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
              <Icon size={22} strokeWidth={1.8} />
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
              <CircleHelp size={22} />
            </div>
            <div>
              <strong>Need a hand?</strong>
              <p>Explore the platform overview.</p>
            </div>
          </div>
          <div className="profile">
            <div>
              <strong>{userName}</strong>
              <span>GreenEFX · Management workspace</span>
            </div>
            <SettingsMenu />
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
  const initial = useSessionName().charAt(0).toUpperCase();

  return (
    <header className="topbar">
      <div className="top-right">
        <ThemeToggle />
        <div className="profile-avatar bolder">{initial}</div>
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
  oldAdmissions,
  newAdmissions,
  feesLoading,
  feesError,
}: {
  setActive: (value: string) => void;
  students: Student[];
  loading: boolean;
  enquiries: Row[];
  enquiriesLoading: boolean;
  oldAdmissions: Row[];
  newAdmissions: Admission[];
  feesLoading: boolean;
  feesError: boolean;
}) {
  const userName = useSessionName();

  // "Active" = syllabus not yet completed. Change this rule if you define it differently.
  const activeStudents = students.filter(
    (s) => s.syllabusStatus !== "Completed",
  );
  const activeCount = activeStudents.length;
  const completedCount = students.length - activeCount;

  // Chart period: "3" / "6" / "12" = last N months, or a year such as "2026"
  const [range, setRange] = useState("6");
  // Dashboard period (top-right dropdown): all / month / 3m / year
  const [period, setPeriod] = useState("month");
  const enquiryDateKey = findDateKey(enquiries);
  const today = new Date();

  const yearsWithData = Array.from(
    new Set([
      today.getFullYear(),
      ...enquiries
        .map((r) => (enquiryDateKey ? getDateParts(r[enquiryDateKey]) : null))
        .filter((p): p is DateParts => p !== null)
        .map((p) => p.y),
      ...students
        .map((s) => getDateParts(s.createdAt))
        .filter((p): p is DateParts => p !== null)
        .map((p) => p.y),
    ]),
  ).sort((a, b) => b - a);

  const isYear = range.length === 4;
  const monthCount = isYear ? 12 : Number(range);

  const monthly = Array.from({ length: monthCount }, (_, i) => {
    const dt = isYear
      ? new Date(Number(range), i, 1)
      : new Date(
          today.getFullYear(),
          today.getMonth() - (monthCount - 1 - i),
          1,
        );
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
  // The cards and journey always use the current month, whatever the chart shows
  const curY = today.getFullYear();
  const curM = today.getMonth() + 1;
  const latest = {
    month: MONTH_NAMES[curM - 1].slice(0, 3),
    year: curY,
    admissions: students.filter((s) => {
      const p = getDateParts(s.createdAt);
      return !!p && p.y === curY && p.m === curM;
    }).length,
  };
  const chartMax = Math.max(
    5,
    Math.ceil(
      Math.max(...monthly.map((m) => Math.max(m.enquiries, m.admissions))) / 5,
    ) * 5,
  );
  // Period filter for the cards and the student journey
  const threeMonthsStart = new Date(curY, curM - 3, 1); // first day, 2 months back
  const inPeriod = (p: DateParts | null) => {
    if (period === "all") return true;
    if (!p) return false;
    if (period === "month") return p.y === curY && p.m === curM;
    if (period === "year") return p.y === curY;
    return new Date(p.y, p.m - 1, p.d) >= threeMonthsStart; // "3m"
  };
  const periodLabels: Record<string, string> = {
    all: "All time",
    month: `${latest.month} ${latest.year}`,
    "3m": "Last 3 months",
    year: `Year ${curY}`,
  };
  const enquiriesInPeriod = enquiryDateKey
    ? enquiries.filter((r) => inPeriod(getDateParts(r[enquiryDateKey])))
    : enquiries;
  const admissionsInPeriod =
    period === "all"
      ? latest.admissions // keep the original "current month" figure for All time
      : students.filter((s) => inPeriod(getDateParts(s.createdAt))).length;
  const admissionsSub =
    period === "all"
      ? `Added in ${latest.month} ${latest.year}`
      : `Added: ${periodLabels[period]}`;
  const enquiryTotal = enquiriesLoading
    ? "…"
    : String(enquiriesInPeriod.length);
  const admissionsLatest = loading ? "…" : String(admissionsInPeriod);

  // Where each card's arrow button goes
  const metricTargets: Record<string, string> = {
    "Total enquiries": "Enquiries",
    "Active students": "Students",
    "New admissions": "Admissions",
    "Active batches": "Batches & Schedule",
  };

  const metricCards = metrics.map((m) => {
    if (m.label === "Total enquiries") return { ...m, value: enquiryTotal };
    if (m.label === "Active students")
      return { ...m, value: loading ? "…" : String(activeCount) };
    if (m.label === "New admissions")
      return {
        ...m,
        value: admissionsLatest,
        sub: admissionsSub,
      };
    return m;
  });

  // Students by course (live)
  const counts = new Map<string, number>();
  activeStudents.forEach((s) =>
    counts.set(s.course, (counts.get(s.course) ?? 0) + 1),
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
      label:
        period === "all"
          ? `Added in ${latest.month}`
          : `Added: ${periodLabels[period]}`,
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

  // Fees: previous records + new admissions (live)
  const oldFees = oldFeeTotals(oldAdmissions);
  const feesPaid = oldFees
    ? oldFees.paid + newAdmissions.reduce((sum, a) => sum + a.feePaid, 0)
    : null;
  const feesPending = oldFees
    ? oldFees.remaining + newAdmissions.reduce((sum, a) => sum + a.balance, 0)
    : null;
  const feeText = (n: number | null) =>
    feesLoading ? "…" : feesError || n === null ? "—" : rupee(n);

  return (
    <>
      <div className="page-heading">
        <div>
          <div className="eyebrow">
            <span /> MANAGEMENT OVERVIEW
          </div>
          <h1>
            Welcome, {userName}
            <span className="heading-dot">.</span>
          </h1>
          <p>Here&apos;s a look at your student journey, all in one place.</p>
        </div>
        <label className="heading-date">
          <CalendarDays size={16} />
          <select
            aria-label="Dashboard period"
            value={period}
            onChange={(e) => setPeriod(e.target.value)}
            style={{
              border: 0,
              background: "transparent",
              font: "inherit",
              color: "inherit",
              cursor: "pointer",
              outline: "none",
            }}
          >
            <option value="all">All time</option>
            <option value="month">This month</option>
            <option value="3m">Last 3 months</option>
            <option value="year">This year</option>
          </select>
        </label>
      </div>
      <div className="notice">
        <div className="notice-icon">
          <Activity size={16} />
        </div>
        <p>
          <strong>A little context:</strong> Enquiry, student and fee numbers
          are live. Batches are illustrative, from the GreenEFX proposal.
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
              {metricTargets[label] && (
                <button
                  type="button"
                  className="icon-button"
                  onClick={() => setActive(metricTargets[label])}
                  aria-label={`Open ${metricTargets[label]}`}
                  title={`Open ${metricTargets[label]}`}
                >
                  <ArrowUpRight size={16} />
                </button>
              )}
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
            <label className="date-tag">
              <select
                aria-label="Chart period"
                value={range}
                onChange={(e) => setRange(e.target.value)}
                style={{
                  border: 0,
                  background: "transparent",
                  font: "inherit",
                  color: "inherit",
                  cursor: "pointer",
                  outline: "none",
                }}
              >
                <option value="3">Last 3 months</option>
                <option value="6">Last 6 months</option>
                <option value="12">Last 12 months</option>
                {yearsWithData.map((y) => (
                  <option key={y} value={String(y)}>
                    {y} (Jan – Dec)
                  </option>
                ))}
              </select>
            </label>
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
                        style={{
                          height: `${(m.admissions / chartMax) * 100}%`,
                        }}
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
              <ArrowUpRight size={22} />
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
              <ArrowDownLeft size={22} />
            </div>
            <div>
              <span>Fees collected</span>
              <strong>{feeText(feesPaid)}</strong>
            </div>
            <span className="finance-label">COLLECTED</span>
          </div>
          <div className="finance-row">
            <div className="finance-symbol outstanding">
              <ArrowUpRight size={22} />
            </div>
            <div>
              <span>Outstanding fees</span>
              <strong>{feeText(feesPending)}</strong>
            </div>
            <span className="finance-label due">PENDING</span>
          </div>
        </section>
      </div>
      <footer className="footer">
        <p className="powered-by">
          Powered by <span>GreenEFX</span>
        </p>
      </footer>
    </>
  );
}

// Student photo; falls back to a default avatar when there is no photo or it fails to load
function StudentPhoto({ name, url }: { name: string; url?: string | null }) {
  const [failed, setFailed] = useState(false);

  if (url && !failed) {
    return (
      // eslint-disable-next-line @next/next/no-img-element
      <img
        className="stu-photo"
        src={url}
        alt={`${name} photo`}
        onError={() => setFailed(true)}
      />
    );
  }

  return (
    <div
      className="stu-photo stu-photo-empty"
      role="img"
      aria-label={`${name} (no photo)`}
    >
      <svg viewBox="0 0 64 64" width="100%" height="100%" aria-hidden="true">
        <rect width="64" height="64" fill="#eaf0e7" />
        <circle cx="32" cy="24" r="11" fill="#75b796" />
        <path d="M10 64c0-14 9.8-22 22-22s22 8 22 22z" fill="#75b796" />
      </svg>
    </div>
  );
}

const normName = (v: unknown) =>
  String(v ?? "")
    .toLowerCase()
    .replace(/\s+/g, " ")
    .trim();

// Looks up a student's address from the admission records (new + previous) by name
function buildAddressLookup(newAdmissions: Admission[], oldAdmissions: Row[]) {
  const map = new Map<string, string>();

  // Previous records: columns found by name
  const keys = oldAdmissions.length ? Object.keys(oldAdmissions[0]) : [];
  const nameKey =
    keys.find((k) => /student.?name/i.test(k)) ??
    keys.find((k) => /^name$/i.test(k)) ??
    keys.find(
      (k) =>
        /name/i.test(k) && !/guardian|parent|father|mother|course/i.test(k),
    ) ??
    null;
  const addressKey = keys.find((k) => /address/i.test(k)) ?? null;
  if (nameKey && addressKey) {
    oldAdmissions.forEach((r) => {
      const a = String(r[addressKey] ?? "").trim();
      if (a) map.set(normName(r[nameKey]), a);
    });
  }

  // New admissions are applied last, so they win over older records
  newAdmissions.forEach((a) => {
    if (a.address?.trim()) map.set(normName(a.studentName), a.address.trim());
  });

  return (name: string) => map.get(normName(name)) ?? null;
}

// Looks up a student's phone number from the admission records (new + previous) by name
function buildPhoneLookup(newAdmissions: Admission[], oldAdmissions: Row[]) {
  const map = new Map<string, string>();

  const keys = oldAdmissions.length ? Object.keys(oldAdmissions[0]) : [];
  const nameKey =
    keys.find((k) => /student.?name/i.test(k)) ??
    keys.find((k) => /^name$/i.test(k)) ??
    keys.find(
      (k) =>
        /name/i.test(k) && !/guardian|parent|father|mother|course/i.test(k),
    ) ??
    null;
  const phoneKey =
    keys.find(
      (k) =>
        /mobile|phone|contact/i.test(k) &&
        !/guardian|parent|father|mother/i.test(k),
    ) ?? null;

  if (nameKey && phoneKey) {
    oldAdmissions.forEach((r) => {
      const p = String(r[phoneKey] ?? "").trim();
      if (p) map.set(normName(r[nameKey]), p);
    });
  }

  // New admissions are applied last, so they win over older records
  newAdmissions.forEach((a) => {
    if (a.mobile?.trim()) map.set(normName(a.studentName), a.mobile.trim());
  });

  return (name: string) => map.get(normName(name)) ?? null;
}

// Add these imports at the top of your file:
// import { createPortal } from "react-dom";
// import { useEffect } from "react";   // merge with your existing react import

// Fields shown explicitly below. Any other simple field on the student
// (text, number, boolean) is listed automatically under them.
const SHOWN_FIELDS = new Set([
  "id",
  "name",
  "course",
  "batchTiming",
  "facultyId",
  "syllabusStatus",
  "testsConducted",
  "createdAt",
  "mobile",
  "phone",
  "address",
  "photoUrl",
]);

const fieldLabel = (key: string) =>
  key.replace(/([A-Z])/g, " $1").replace(/^./, (c) => c.toUpperCase());

function DetailRow({
  label,
  children,
}: {
  label: string;
  children: React.ReactNode;
}) {
  return (
    <tr>
      <th style={{ width: "40%", textAlign: "left" }}>{label}</th>
      <td>{children}</td>
    </tr>
  );
}
function StudentPopup({
  student,
  facultyName,
  address,
  phone,
  uploading,
  message,
  onUpload,
  onRemove,
  onClose,
}: {
  student: Student;
  facultyName: string;
  address?: string;
  phone?: string;
  uploading: boolean;
  message: string;
  onUpload: (file: File) => void;
  onRemove: () => void;
  onClose: () => void;
}) {
  // Load enquiry forms and keep the ones for this student
  const { rows: allEnquiries, loading: enquiriesLoading } =
    useStudentEnquiries();

  const digits = (v: unknown) =>
    String(v ?? "").replace(/\D/g, "").slice(-10);
  const clean = (v: string) => v.toLowerCase().replace(/[^a-z]/g, "");

  const byPhone = phone
    ? allEnquiries.filter((e) => digits(e.mobile) === digits(phone))
    : [];
  const enquiries = byPhone.length
    ? byPhone
    : allEnquiries.filter((e) => clean(e.studentName) === clean(student.name));

  // Close on Escape
  useEffect(() => {
    const onKey = (e: KeyboardEvent) => e.key === "Escape" && onClose();
    window.addEventListener("keydown", onKey);
    return () => window.removeEventListener("keydown", onKey);
  }, [onClose]);

  // Any other simple fields the student record has
  const extras = Object.entries(student as unknown as Record<string, unknown>)
    .filter(
      ([k, v]) =>
        !SHOWN_FIELDS.has(k) &&
        v !== null &&
        v !== undefined &&
        v !== "" &&
        typeof v !== "object",
    )
    .map(([k, v]): [string, string] => [fieldLabel(k), String(v)]);

  const rows: [string, ReactNode][] = [
    ["Student ID", student.id],
    ["Name", student.name],
    ["Course", student.course || "—"],
    ["Batch timing", student.batchTiming || "—"],
    ["Faculty", facultyName],
    ["Syllabus status", student.syllabusStatus ?? "—"],
    ["Tests conducted", student.testsConducted ?? "—"],
    ["Added on", new Date(student.createdAt).toLocaleDateString("en-IN")],
    [
      "Phone number",
      phone ? <a href={`tel:${phone}`}>{phone}</a> : "No phone number saved",
    ],
    ["Address", address || "No address saved"],
    ...extras,
  ];

  return createPortal(
    <div
      onClick={onClose}
      style={{
        position: "fixed",
        inset: 0,
        background: "rgba(0,0,0,0.55)",
        display: "grid",
        placeItems: "center",
        zIndex: 1000,
        padding: 16,
      }}
    >
      <div
        role="dialog"
        aria-modal="true"
        aria-label={`${student.name} details`}
        onClick={(e) => e.stopPropagation()}
        style={{
          background: "var(--card, #fff)",
          color: "inherit",
          borderRadius: 12,
          padding: 20,
          width: "min(1100px, 100%)",
          maxHeight: "90vh",
          overflowY: "auto",
          display: "grid",
          gap: 14,
          justifyItems: "center",
        }}
      >
        <h3 style={{ margin: 0 }}> <strong>{student.name}</strong></h3>

        {student.photoUrl ? (
          // eslint-disable-next-line @next/next/no-img-element
          <img
            src={student.photoUrl}
            alt={student.name}
            style={{
              width: 100,
              height: 100,
              objectFit: "cover",
              borderRadius: "50%",
            }}
          />
        ) : (
          <StudentPhoto name={student.name} url={null} />
        )}

        <div className="att-actions">
          <label
            className="course-btn ghost enq-view-btn"
            style={{ cursor: uploading ? "default" : "pointer" }}
          >
            {uploading
              ? "Please wait…"
              : student.photoUrl
                ? "Edit photo"
                : "Upload photo"}
            <input
              type="file"
              accept="image/*"
              hidden
              disabled={uploading}
              onChange={(e) => {
                const file = e.target.files?.[0];
                e.target.value = "";
                if (file) onUpload(file);
              }}
            />
          </label>
          {student.photoUrl && (
            <button
              type="button"
              className="course-btn ghost att-danger"
              disabled={uploading}
              onClick={onRemove}
            >
              Remove photo
            </button>
          )}
        </div>
        {message && <p className="att-message">{message}</p>}

        {enquiriesLoading ? (
          <p>Loading details…</p>
        ) : enquiries.length > 0 ? (
          <div style={{ width: "100%" }}>
            <h1><strong>Enquiry details</strong></h1>
            {enquiries.map((e) => (
              <div
                className="enq-details"
                key={e.id}
                style={{ marginBottom: 14 }}
              >
                {[
                  ["Enquiry no.", e.enquiryNo],
                  ["Enquiry date", fmtDate(e.enquiryDate)],
                  ["Student name", e.studentName],
                  ["Mobile", e.mobile],
                  ["Follow-up by", e.followUpBy || "Not assigned"],
                  ...enquiryDetails(e),
                  ["Consent", e.consent ? "Yes" : "No"],
                ].map(([label, value]) => (
                  <div key={label}>
                    <span>{label}</span>
                    <strong>{value}</strong>
                  </div>
                ))}
              </div>
            ))}
          </div>
        ) : (
          <div style={{ width: "100%", overflowX: "auto" }}>
            <table className="data-table">
              <tbody>
                {rows.map(([label, value]) => (
                  <DetailRow key={label} label={label}>
                    {value}
                  </DetailRow>
                ))}
              </tbody>
            </table>
          </div>
        )}

        <button type="button" className="course-btn" onClick={onClose}>
          Close
        </button>
      </div>
    </div>,
    document.body,
  );
}
function StudentsView({
  students,
  loading,
  error,
  newAdmissions,
  oldAdmissions,
  enquiries,
  faculty,
  onAssigned,
}: {
  students: Student[];
  loading: boolean;
  error: string;
  newAdmissions: Admission[];
  oldAdmissions: Row[];
  enquiries: Enquiry[];
  faculty: Faculty[]; // list of faculty to choose from
  onAssigned: () => void; // reload students after assigning / uploading
}) {
  const addressFor = buildAddressLookup(newAdmissions, oldAdmissions);
  const phoneFor = buildPhoneLookup(newAdmissions, oldAdmissions);
  const [query, setQuery] = useState("");
  const [course, setCourse] = useState("All");
  const [popupId, setPopupId] = useState<number | null>(null); // student shown in the popup
  const [assignMsg, setAssignMsg] = useState("");
  const [uploadingId, setUploadingId] = useState<number | null>(null);
  const [photoMsg, setPhotoMsg] = useState("");
  const [syllabusEdits, setSyllabusEdits] = useState<Record<number, string>>(
    {},
  );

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

  // Save one or more fields for a student. Returns true if saved.
  const updateStudent = async (
    s: Student,
    changes: { facultyId?: number | null; syllabusStatus?: string | null },
    failMessage: string,
  ) => {
    setAssignMsg("");
    try {
      const res = await fetch(`/api/students/${s.id}`, {
        method: "PUT",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify(changes),
      });
      const data = await res.json().catch(() => ({}));
      if (!res.ok)
        throw new Error(data?.error ?? `${failMessage} (${res.status})`);
      onAssigned(); // reload students
      return true;
    } catch (e) {
      setAssignMsg((e as Error).message);
      return false;
    }
  };

  // Save the assigned faculty for one student
  const assignFaculty = (s: Student, value: string) =>
    updateStudent(
      s,
      { facultyId: value ? Number(value) : null },
      "Could not assign faculty.",
    );

  // Save the syllabus status for one student
  const updateSyllabus = async (s: Student, value: string) => {
    setSyllabusEdits((prev) => ({ ...prev, [s.id]: value })); // show it now
    const saved = await updateStudent(
      s,
      { syllabusStatus: value || null },
      "Could not update syllabus status.",
    );
    if (!saved) {
      // undo the change
      setSyllabusEdits((prev) => {
        const next = { ...prev };
        delete next[s.id];
        return next;
      });
    }
  };

  // Upload a new photo for one student
  const uploadPhoto = async (s: Student, file: File) => {
    if (!file.type.startsWith("image/")) {
      setPhotoMsg("Please choose an image file.");
      return;
    }
    if (file.size > 2 * 1024 * 1024) {
      setPhotoMsg("Image must be smaller than 2 MB.");
      return;
    }
    setUploadingId(s.id);
    setPhotoMsg("");
    try {
      const body = new FormData();
      body.append("photo", file);
      const res = await fetch(`/api/students/${s.id}/photo`, {
        method: "POST",
        body, // don't set Content-Type, the browser adds the boundary
      });
      const data = await res.json().catch(() => ({}));
      if (!res.ok)
        throw new Error(data?.error ?? "Could not upload the photo.");
      setPhotoMsg("Photo updated.");
      onAssigned(); // reload students so the new photoUrl shows
    } catch (e) {
      setPhotoMsg((e as Error).message);
    } finally {
      setUploadingId(null);
    }
  };

  const openPopup = (id: number) => {
    setPhotoMsg("");
    setPopupId(id);
  };

  // Look the student up again so the popup shows the new photo after a reload
  const popupStudent =
    popupId === null ? null : (students.find((s) => s.id === popupId) ?? null);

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

      {assignMsg && <p className="att-message">{assignMsg}</p>}

      <div className="card table-card">
        <table className="data-table">
          <thead>
            <tr>
              <th>ID</th>
              <th>Name</th>
              <th>Course</th>
              <th>Batch timing</th>
              <th>Faculty</th>
              <th>Syllabus status</th>
              <th>Tests</th>
              <th>Added on</th>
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
                  No students found.
                </td>
              </tr>
            )}
            {filtered.map((s) => {
              const syllabus = syllabusEdits[s.id] ?? s.syllabusStatus ?? "";
              return (
                <tr key={s.id}>
                  <td>{s.id}</td>
                  <td>
                    <button
                      type="button"
                      className="stu-name-btn"
                      aria-haspopup="dialog"
                      onClick={() => openPopup(s.id)}
                      style={{ display: "flex", alignItems: "center", gap: 10 }}
                    >
                      {s.photoUrl ? (
                        // eslint-disable-next-line @next/next/no-img-element
                        <img
                          src={s.photoUrl}
                          alt=""
                          width={30}
                          height={30}
                          style={{
                            borderRadius: "50%",
                            objectFit: "contain",
                            flexShrink: 0,
                          }}
                        />
                      ) : (
                        // no photo: show the first letter of the name
                        <span
                          aria-hidden="true"
                          style={{
                            width: 36,
                            height: 36,
                            borderRadius: "50%",
                            background: "#e5e7eb",
                            color: "#374151",
                            display: "flex",
                            alignItems: "center",
                            justifyContent: "center",
                            fontWeight: 600,
                            flexShrink: 0,
                          }}
                        >
                          {s.name.charAt(0).toUpperCase()}
                        </span>
                      )}
                      <strong>{s.name}</strong>
                    </button>
                  </td>
                  <td>{s.course}</td>
                  <td>{s.batchTiming}</td>
                  <td>
                    <select
                      aria-label={`Faculty for ${s.name}`}
                      value={s.facultyId ?? ""}
                      onChange={(e) => assignFaculty(s, e.target.value)}
                    >
                      <option value="">Not assigned</option>
                      {faculty.map((f) => (
                        <option key={f.id} value={f.id}>
                          {f.name}
                        </option>
                      ))}
                    </select>
                  </td>
                  <td>
                    <select
                      aria-label={`Syllabus status for ${s.name}`}
                      className={`status ${
                        syllabus === "Completed"
                          ? "status-completed"
                          : "status-active"
                      }`}
                      value={syllabus}
                      onChange={(e) => updateSyllabus(s, e.target.value)}
                    >
                      <option value="">—</option>
                      {syllabus && !SYLLABUS_OPTIONS.includes(syllabus) && (
                        <option value={syllabus}>{syllabus}</option>
                      )}
                      {SYLLABUS_OPTIONS.map((o) => (
                        <option key={o} value={o}>
                          {o}
                        </option>
                      ))}
                    </select>
                  </td>
                  <td>{s.testsConducted ?? "—"}</td>
                  <td>{new Date(s.createdAt).toLocaleDateString("en-IN")}</td>
                </tr>
              );
            })}
          </tbody>
        </table>
      </div>

     {popupStudent && (
  <StudentPopup
    student={popupStudent}
    enquiries={(enquiries ?? []).filter(
      (e) => normName(e.studentName) === normName(popupStudent.name),
    )}
    address={
      popupStudent.address || addressFor(popupStudent.name) || undefined
    }
    phone={
      popupStudent.mobile ||
      popupStudent.phone ||
      phoneFor(popupStudent.name) ||
      undefined
    }
    uploading={uploadingId === popupStudent.id}
    message={photoMsg}
    onUpload={(file) => uploadPhoto(popupStudent, file)}
    onClose={() => setPopupId(null)}
    facultyName={
      faculty.find((f) => f.id === popupStudent.facultyId)?.name ??
      "Not assigned"
    }
    onRemove={() => setPhotoMsg("Remove is not set up yet.")}
  />
)}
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
  extra,
  onEdit,
  idKey = "id",
}: {
  eyebrow: string;
  title: string;
  noun: string;
  emptyText: string;
  rows: Row[];
  loading: boolean;
  error: string;
  extra?: ReactNode;
  onEdit?: (row: Row) => void; // when given, each row gets View and Edit buttons
  idKey?: string; // column that identifies a row (e.g. "sno")
}) {
  const [query, setQuery] = useState("");
  const [openKey, setOpenKey] = useState<string | null>(null);

  const columns = rows.length ? Object.keys(rows[0]) : [];
  const colSpan = Math.max(columns.length, 1) + (onEdit ? 1 : 0);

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

      {extra}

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
              {onEdit && <th />}
            </tr>
          </thead>
          <tbody>
            {error && (
              <tr>
                <td colSpan={colSpan} className="empty">
                  {error}
                </td>
              </tr>
            )}
            {!error && !loading && filtered.length === 0 && (
              <tr>
                <td colSpan={colSpan} className="empty">
                  {emptyText}
                </td>
              </tr>
            )}
            {filtered.map((row, i) => {
              const key = String(row[idKey] ?? i);
              return (
                <Fragment key={key}>
                  <tr>
                    {columns.map((c) => (
                      <td key={c}>{formatCell(row[c])}</td>
                    ))}
                    {onEdit && (
                      <td>
                        <div className="att-actions">
                          <button
                            type="button"
                            className="course-btn ghost enq-view-btn"
                            onClick={() =>
                              setOpenKey((k) => (k === key ? null : key))
                            }
                          >
                            {openKey === key ? "Hide" : "View"}
                          </button>
                          <button
                            type="button"
                            className="course-btn ghost enq-view-btn"
                            onClick={() => {
                              onEdit(row);
                              window.scrollTo({ top: 0, behavior: "smooth" });
                            }}
                          >
                            Edit
                          </button>
                        </div>
                      </td>
                    )}
                  </tr>
                  {onEdit && openKey === key && (
                    <tr>
                      <td colSpan={colSpan}>
                        <div className="enq-details">
                          {columns.map((c) => (
                            <div key={c}>
                              <span>{toLabel(c)}</span>
                              <strong>{formatCell(row[c])}</strong>
                            </div>
                          ))}
                        </div>
                      </td>
                    </tr>
                  )}
                </Fragment>
              );
            })}
          </tbody>
        </table>
      </div>
    </div>
  );
}

type PartDraft = { label: string; title: string; topics: string };

// Form for adding a new course (details, fee and syllabus parts)
function AddCourseForm({
  course,
  onSaved,
  onCancel,
}: {
  course?: Course; // when given, the form edits this course
  onSaved: () => void;
  onCancel: () => void;
}) {
  const [name, setName] = useState(course?.name ?? "");
  const [category, setCategory] = useState(course?.category ?? "Diploma");
  const [duration, setDuration] = useState(course?.duration ?? "");
  const [fee, setFee] = useState(course?.fee != null ? String(course.fee) : "");
  const [feeNote, setFeeNote] = useState(course?.feeNote ?? "");
  const [parts, setParts] = useState<PartDraft[]>(
    course?.parts.length
      ? course.parts.map((p) => ({
          label: p.label,
          title: p.title ?? "",
          topics: p.topics.join(", "),
        }))
      : [{ label: "", title: "", topics: "" }],
  );
  const [saving, setSaving] = useState(false);
  const [formError, setFormError] = useState("");

  const updatePart = (i: number, patch: Partial<PartDraft>) =>
    setParts((list) => list.map((p, n) => (n === i ? { ...p, ...patch } : p)));

  const save = async () => {
    if (!name.trim() || !duration.trim()) {
      setFormError("Enter a course name and a duration.");
      return;
    }
    if (fee.trim() && !(Number(fee) >= 0)) {
      setFormError("Fee must be a number.");
      return;
    }
    setSaving(true);
    setFormError("");
    try {
      const res = await fetch(
        course ? `/api/courses/${course.id}` : "/api/courses",
        {
          method: course ? "PUT" : "POST",
          headers: { "Content-Type": "application/json" },
          body: JSON.stringify({
            name: name.trim(),
            category,
            duration: duration.trim(),
            fee: fee.trim() ? Number(fee) : null,
            feeNote: feeNote.trim() || null,
            parts: parts
              .filter(
                (p) => p.label.trim() || p.title.trim() || p.topics.trim(),
              )
              .map((p, i) => ({
                label: p.label.trim() || `Part ${i + 1}`,
                title: p.title.trim() || null,
                topics: p.topics
                  .split(",")
                  .map((t) => t.trim())
                  .filter(Boolean),
              })),
          }),
        },
      );
      const data = await res.json().catch(() => ({}));
      if (!res.ok) throw new Error(data?.error ?? "Could not save the course.");
      onSaved();
    } catch (e) {
      setFormError((e as Error).message);
      setSaving(false);
    }
  };

  return (
    <div className="card course-form">
      <h2>{course ? "Edit course" : "Add a course"}</h2>
      <div className="course-form-grid">
        <label>
          Course name
          <input
            value={name}
            onChange={(e) => setName(e.target.value)}
            placeholder="Diploma in Animation"
          />
        </label>
        <label>
          Type
          <select
            value={category}
            onChange={(e) => setCategory(e.target.value)}
          >
            <option>Diploma</option>
            <option>Short course</option>
            <option>Certificate</option>
          </select>
        </label>
        <label>
          Duration
          <input
            value={duration}
            onChange={(e) => setDuration(e.target.value)}
            placeholder="4-6 Months"
          />
        </label>
        <label>
          Total fee (₹)
          <input
            type="number"
            min="0"
            value={fee}
            onChange={(e) => setFee(e.target.value)}
            placeholder="25000"
          />
        </label>
        <label className="wide">
          Fee structure
          <input
            value={feeNote}
            onChange={(e) => setFeeNote(e.target.value)}
            placeholder="₹5,000 at admission, then 4 monthly instalments"
          />
        </label>
      </div>

      <div className="course-form-parts">
        <strong>Syllabus parts</strong>
        {parts.map((p, i) => (
          <div className="course-form-part" key={i}>
            <input
              value={p.label}
              onChange={(e) => updatePart(i, { label: e.target.value })}
              placeholder={`Part ${i + 1}`}
              aria-label="Part label"
            />
            <input
              value={p.title}
              onChange={(e) => updatePart(i, { title: e.target.value })}
              placeholder="Heading (optional)"
              aria-label="Part heading"
            />
            <input
              value={p.topics}
              onChange={(e) => updatePart(i, { topics: e.target.value })}
              placeholder="Topics, separated by commas"
              aria-label="Part topics"
            />
            {parts.length > 1 && (
              <button
                type="button"
                className="course-btn ghost"
                onClick={() => setParts((l) => l.filter((_, n) => n !== i))}
                aria-label="Remove part"
              >
                <X size={15} />
              </button>
            )}
          </div>
        ))}
        <button
          type="button"
          className="course-btn ghost"
          onClick={() =>
            setParts((l) => [...l, { label: "", title: "", topics: "" }])
          }
        >
          + Add part
        </button>
      </div>

      {formError && <p className="course-form-error">{formError}</p>}
      <div className="course-form-actions">
        <button
          type="button"
          className="course-btn"
          onClick={save}
          disabled={saving}
        >
          {saving ? "Saving…" : course ? "Update course" : "Save course"}
        </button>
        <button
          type="button"
          className="course-btn ghost"
          onClick={onCancel}
          disabled={saving}
        >
          Cancel
        </button>
      </div>
    </div>
  );
}

// Course catalogue as cards, read from the database
function CoursesView({
  courses,
  loading,
  error,
  onAdded,
}: {
  courses: Course[];
  loading: boolean;
  error: string;
  onAdded: () => void;
}) {
  const [query, setQuery] = useState("");
  const [showForm, setShowForm] = useState(false);
  const [editing, setEditing] = useState<Course | null>(null);
  const [message, setMessage] = useState("");

  const q = query.toLowerCase();
  const filtered = courses.filter(
    (c) =>
      c.name.toLowerCase().includes(q) ||
      c.parts.some(
        (p) =>
          (p.title ?? "").toLowerCase().includes(q) ||
          p.topics.some((t) => t.toLowerCase().includes(q)),
      ),
  );

  const removeCourse = async (c: Course) => {
    if (
      !window.confirm(`Delete the course "${c.name}"? This cannot be undone.`)
    )
      return;
    try {
      await deleteRecord(
        `/api/courses/${c.id}`,
        "Could not delete the course.",
      );
      if (editing?.id === c.id) setEditing(null);
      setMessage(`Course "${c.name}" deleted.`);
      onAdded(); // reloads the course list
    } catch (e) {
      setMessage((e as Error).message);
    }
  };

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
          : `${filtered.length} of ${courses.length} courses shown.`}
      </p>

      <div className="table-toolbar">
        <div className="search-box">
          <Search size={16} />
          <input
            placeholder="Search by course, part or topic"
            value={query}
            onChange={(e) => setQuery(e.target.value)}
          />
        </div>
        <button
          type="button"
          className="course-btn"
          onClick={() => {
            setEditing(null);
            setShowForm((v) => !v);
            setMessage("");
          }}
        >
          {showForm ? "Close" : "+ Add course"}
        </button>
      </div>

      {message && <p className="att-message">{message}</p>}

      {(showForm || editing) && (
        <AddCourseForm
          key={editing?.id ?? "new"}
          course={editing ?? undefined}
          onCancel={() => {
            setShowForm(false);
            setEditing(null);
          }}
          onSaved={() => {
            setShowForm(false);
            setEditing(null);
            onAdded();
          }}
        />
      )}

      {error && <div className="card course-empty">{error}</div>}
      {!error && !loading && filtered.length === 0 && (
        <div className="card course-empty">No courses found.</div>
      )}

      <div className="course-grid">
        {filtered.map((c) => (
          <article className="card course-tile" key={c.id}>
            <div className="course-tile-top">
              <span className="course-tag">{c.category}</span>
              <span className="course-duration">
                <CalendarDays size={14} /> {c.duration}
              </span>
            </div>
            <h3>{c.name}</h3>

            <div className="course-fee">
              <div>
                <span>Total fee</span>
                <strong>{c.fee != null ? rupee(c.fee) : "Not set"}</strong>
              </div>
              {c.feeNote && <p>{c.feeNote}</p>}
            </div>

            <div className="course-parts">
              {c.parts.map((p) => (
                <div key={p.label}>
                  <b>
                    {p.label}
                    {p.title ? ` – ${p.title}` : ""}
                  </b>
                  {p.topics.length > 0 && <span>{p.topics.join(", ")}</span>}
                </div>
              ))}
            </div>

            <div className="att-actions" style={{ marginTop: "auto" }}>
              <button
                type="button"
                className="course-btn ghost"
                onClick={() => {
                  setShowForm(false);
                  setEditing(c);
                  setMessage("");
                  window.scrollTo({ top: 0, behavior: "smooth" });
                }}
              >
                Edit
              </button>
              <button
                type="button"
                className="course-btn ghost att-danger"
                onClick={() => removeCourse(c)}
              >
                Delete
              </button>
            </div>
          </article>
        ))}
      </div>
    </div>
  );
}
type DayDraft = { status: AttendanceStatus | ""; note: string };

// Attendance: mark a day, edit / delete records, and a monthly summary
// ---- Week helpers (add these above the component, or in your utils file) ----
const DAY_SHORT = ["Mon", "Tue", "Wed", "Thu", "Fri", "Sat"];

const shiftDate = (d: string, n: number) => {
  const [y, m, dd] = d.split("-").map(Number);
  return new Date(Date.UTC(y, m - 1, dd + n)).toISOString().slice(0, 10);
};

// Monday of the week that contains d (a Sunday belongs to the week before it)
const mondayOf = (d: string) => {
  const [y, m, dd] = d.split("-").map(Number);
  const dow = new Date(Date.UTC(y, m - 1, dd)).getUTCDay(); // 0 = Sunday
  return shiftDate(d, dow === 0 ? -6 : 1 - dow);
};

function AttendanceView({
  students,
  studentsLoading,
  studentsError,
}: {
  students: Student[];
  studentsLoading: boolean;
  studentsError: string;
}) {
  const [tab, setTab] = useState<"day" | "weekly" | "records" | "summary">(
    "day",
  );
  // Start on today, or on the day before when today is a Sunday
  const [date, setDate] = useState(() => {
    const t = todayStr();
    return isSunday(t) ? previousDay(t) : t;
  });
  const [month, setMonth] = useState(todayStr().slice(0, 7));
  const [weekDate, setWeekDate] = useState(todayStr()); // any date inside the week
  const [query, setQuery] = useState("");
  const [batch, setBatch] = useState("All");
  const [statusFilter, setStatusFilter] = useState("All");
  const [draft, setDraft] = useState<Record<number, DayDraft>>({});
  const [saving, setSaving] = useState(false);
  const [message, setMessage] = useState("");
  const [editingId, setEditingId] = useState<number | null>(null);
  const [edit, setEdit] = useState<{
    date: string;
    status: AttendanceStatus;
    note: string;
  }>({ date: "", status: "Present", note: "" });

  const safeDate = date || todayStr();
  const safeMonth = month || todayStr().slice(0, 7);
  const safeWeekDate = weekDate || todayStr();
  const viewMonth = tab === "day" ? safeDate.slice(0, 7) : safeMonth;

  // Weekly view: Monday to Saturday of the chosen week
  const weekStart = mondayOf(safeWeekDate);
  const weekDays = Array.from({ length: 6 }, (_, i) => shiftDate(weekStart, i));
  const weekLabel = `${fmtDate(weekDays[0])} – ${fmtDate(weekDays[5])}`;

  // A week can span two months, so load both (same month twice when it doesn't)
  const monthA = tab === "weekly" ? weekDays[0].slice(0, 7) : viewMonth;
  const monthB = tab === "weekly" ? weekDays[5].slice(0, 7) : viewMonth;
  const att = useAttendance(monthA);
  const attB = useAttendance(monthB);
  const reloadAll = () => {
    att.reload();
    attB.reload();
  };

  const [vy, vm] = viewMonth.split("-").map(Number);
  const monthLabel = `${MONTH_NAMES[vm - 1]} ${vy}`;

  const byId = new Map(students.map((s) => [s.id, s] as const));
  const batches = [
    "All",
    ...Array.from(new Set(students.map((s) => s.batchTiming).filter(Boolean))),
  ];
  const q = query.toLowerCase();
  const matchesStudent = (s: Student) =>
    (!q ||
      s.name.toLowerCase().includes(q) ||
      s.course.toLowerCase().includes(q)) &&
    (batch === "All" || s.batchTiming === batch);

  const headers = { "Content-Type": "application/json" };

  // ----- Mark a day -----
  const dayStudents = students.filter(matchesStudent);
  const dayRecords = new Map(
    att.records
      .filter((r) => r.date === safeDate)
      .map((r) => [r.studentId, r] as const),
  );
  const existingFor = (id: number): DayDraft => ({
    status: dayRecords.get(id)?.status ?? "",
    note: dayRecords.get(id)?.note ?? "",
  });
  const valueFor = (id: number): DayDraft => draft[id] ?? existingFor(id);
  const setRow = (id: number, patch: Partial<DayDraft>) =>
    setDraft((d) => ({
      ...d,
      [id]: { ...(d[id] ?? existingFor(id)), ...patch },
    }));

  const markAllPresent = () =>
    setDraft((d) => {
      const next = { ...d };
      dayStudents.forEach((s) => {
        next[s.id] = { ...(d[s.id] ?? existingFor(s.id)), status: "Present" };
      });
      return next;
    });

  const saveDay = async () => {
    if (isSunday(safeDate)) {
      setMessage(SUNDAY_MESSAGE);
      return;
    }
    const rows = Object.entries(draft)
      .filter(([, v]) => v.status !== "")
      .map(([id, v]) => ({
        studentId: Number(id),
        status: v.status,
        note: v.note.trim() || null,
      }));
    if (!rows.length) {
      setMessage(
        "Nothing to save yet. Choose a status for at least one student.",
      );
      return;
    }
    setSaving(true);
    setMessage("");
    try {
      const res = await fetch("/api/attendance", {
        method: "POST",
        headers,
        body: JSON.stringify({ date: safeDate, records: rows }),
      });
      const data = await res.json().catch(() => ({}));
      if (!res.ok) throw new Error(data?.error ?? "Could not save attendance.");
      setDraft({});
      setMessage(`Saved ${rows.length} records for ${fmtDate(safeDate)}.`);
      reloadAll();
    } catch (e) {
      setMessage((e as Error).message);
    } finally {
      setSaving(false);
    }
  };

  // ----- Weekly view -----
  const weekRecordMap = new Map<string, AttendanceRecord>();
  [...att.records, ...attB.records].forEach((r) => {
    if (weekDays.includes(r.date))
      weekRecordMap.set(`${r.studentId}|${r.date}`, r);
  });
  const today = todayStr();
  const elapsedDays = weekDays.filter((d) => d <= today).length;
  const weekly = students
    .filter(matchesStudent)
    .map((s) => {
      const cells = weekDays.map((d) => weekRecordMap.get(`${s.id}|${d}`));
      const count = (st: AttendanceStatus) =>
        cells.filter((c) => c?.status === st).length;
      const present = count("Present");
      const late = count("Late");
      return {
        s,
        cells,
        present,
        late,
        absent: count("Absent"),
        leave: count("Leave"),
        pct: elapsedDays ? ((present + late) / elapsedDays) * 100 : 0,
      };
    })
    .sort((a, b) => a.s.name.localeCompare(b.s.name));
  const weekRecordCount = weekRecordMap.size;

  // ----- Records: edit / update / delete -----
  const recordRows = att.records
    .filter((r) => {
      const name = byId.get(r.studentId)?.name ?? `Student ${r.studentId}`;
      return (
        (!q || name.toLowerCase().includes(q)) &&
        (statusFilter === "All" || r.status === statusFilter)
      );
    })
    .sort(
      (a, b) =>
        b.date.localeCompare(a.date) ||
        (byId.get(a.studentId)?.name ?? "").localeCompare(
          byId.get(b.studentId)?.name ?? "",
        ),
    );

  const startEdit = (r: AttendanceRecord) => {
    setEditingId(r.id);
    setEdit({ date: r.date, status: r.status, note: r.note ?? "" });
    setMessage("");
  };

  const saveEdit = async (id: number) => {
    if (isSunday(edit.date)) {
      setMessage(SUNDAY_MESSAGE);
      return;
    }
    setSaving(true);
    setMessage("");
    try {
      const res = await fetch(`/api/attendance/${id}`, {
        method: "PUT",
        headers,
        body: JSON.stringify({
          date: edit.date,
          status: edit.status,
          note: edit.note.trim() || null,
        }),
      });
      const data = await res.json().catch(() => ({}));
      if (!res.ok)
        throw new Error(data?.error ?? "Could not update the record.");
      setEditingId(null);
      setMessage("Record updated.");
      reloadAll();
    } catch (e) {
      setMessage((e as Error).message);
    } finally {
      setSaving(false);
    }
  };

  const removeRecord = async (id: number) => {
    if (!window.confirm("Delete this attendance record?")) return;
    setMessage("");
    try {
      const res = await fetch(`/api/attendance/${id}`, { method: "DELETE" });
      const data = await res.json().catch(() => ({}));
      if (!res.ok)
        throw new Error(data?.error ?? "Could not delete the record.");
      setMessage("Record deleted.");
      reloadAll();
    } catch (e) {
      setMessage((e as Error).message);
    }
  };

  // ----- Monthly summary -----
  const workingDays = workingDaysIn(viewMonth);
  const summary = students
    .filter(matchesStudent)
    .map((s) => {
      const mine = att.records.filter((r) => r.studentId === s.id);
      const count = (st: AttendanceStatus) =>
        mine.filter((r) => r.status === st).length;
      const present = count("Present");
      const late = count("Late");
      return {
        s,
        present,
        late,
        absent: count("Absent"),
        leave: count("Leave"),
        pct: workingDays ? ((present + late) / workingDays) * 100 : 0,
      };
    })
    .sort((a, b) => a.s.name.localeCompare(b.s.name));

  const busy =
    studentsLoading || att.loading || (tab === "weekly" && attB.loading);
  const loadError =
    studentsError || att.error || (tab === "weekly" ? attB.error : "");

  return (
    <div className="module-view">
      <div className="eyebrow">
        <span /> ATTENDANCE RECORDS
      </div>
      <h1>
        Attendance<span className="heading-dot">.</span>
      </h1>
      <p className="module-intro">
        {busy
          ? "Loading…"
          : tab === "weekly"
            ? `${students.length} students · ${weekRecordCount} records for ${weekLabel}.`
            : `${students.length} students · ${att.records.length} records in ${monthLabel}.`}
      </p>

      <div className="att-tabs">
        {(
          [
            ["day", "Mark attendance"],
            ["weekly", "Weekly"],
            ["records", "Records"],
            ["summary", "Monthly summary"],
          ] as const
        ).map(([key, label]) => (
          <button
            key={key}
            type="button"
            className={`course-btn ${tab === key ? "" : "ghost"}`}
            onClick={() => {
              setTab(key);
              setMessage("");
              setEditingId(null);
            }}
          >
            {label}
          </button>
        ))}
      </div>

      <div className="table-toolbar">
        {tab === "day" ? (
          <NoSundayDatePicker
            ariaLabel="Attendance date"
            value={date}
            onChange={(v) => {
              setDate(v);
              setDraft({});
              setMessage("");
            }}
          />
        ) : tab === "weekly" ? (
          <>
            <button
              type="button"
              className="course-btn ghost"
              onClick={() => setWeekDate(shiftDate(weekStart, -7))}
            >
              ← Prev week
            </button>
            <input
              type="date"
              aria-label="Any date in the week"
              value={weekDate}
              onChange={(e) => setWeekDate(e.target.value)}
            />
            <button
              type="button"
              className="course-btn ghost"
              onClick={() => setWeekDate(shiftDate(weekStart, 7))}
            >
              Next week →
            </button>
          </>
        ) : (
          <input
            type="month"
            aria-label="Month"
            value={month}
            onChange={(e) => setMonth(e.target.value)}
          />
        )}
        <div className="search-box">
          <Search size={16} />
          <input
            placeholder="Search by student or course"
            value={query}
            onChange={(e) => setQuery(e.target.value)}
          />
        </div>
        {tab !== "records" && (
          <select
            aria-label="Filter by batch"
            value={batch}
            onChange={(e) => setBatch(e.target.value)}
          >
            {batches.map((b) => (
              <option key={b} value={b}>
                {b === "All" ? "All batches" : b}
              </option>
            ))}
          </select>
        )}
        {tab === "records" && (
          <select
            aria-label="Filter by status"
            value={statusFilter}
            onChange={(e) => setStatusFilter(e.target.value)}
          >
            <option value="All">All statuses</option>
            {ATTENDANCE_STATUSES.map((st) => (
              <option key={st}>{st}</option>
            ))}
          </select>
        )}
        {tab === "day" && (
          <>
            <button
              type="button"
              className="course-btn ghost"
              onClick={markAllPresent}
            >
              Mark all present
            </button>
            <button
              type="button"
              className="course-btn"
              onClick={saveDay}
              disabled={saving}
            >
              {saving ? "Saving…" : "Save attendance"}
            </button>
          </>
        )}
      </div>

      {message && <p className="att-message">{message}</p>}

      <div className="card table-card">
        {tab === "day" && (
          <table className="data-table">
            <thead>
              <tr>
                <th>Student</th>
                <th>Course</th>
                <th>Batch timing</th>
                <th>Status</th>
                <th>Note</th>
              </tr>
            </thead>
            <tbody>
              {loadError && (
                <tr>
                  <td colSpan={5} className="empty">
                    {loadError}
                  </td>
                </tr>
              )}
              {!loadError && !busy && dayStudents.length === 0 && (
                <tr>
                  <td colSpan={5} className="empty">
                    No students found.
                  </td>
                </tr>
              )}
              {dayStudents.map((s) => {
                const v = valueFor(s.id);
                return (
                  <tr key={s.id}>
                    <td>
                      <strong>{s.name}</strong>
                    </td>
                    <td>{s.course}</td>
                    <td>{s.batchTiming}</td>
                    <td>
                      <select
                        aria-label={`Status for ${s.name}`}
                        value={v.status}
                        onChange={(e) =>
                          setRow(s.id, {
                            status: e.target.value as AttendanceStatus | "",
                          })
                        }
                      >
                        <option value="">Not marked</option>
                        {ATTENDANCE_STATUSES.map((st) => (
                          <option key={st}>{st}</option>
                        ))}
                      </select>
                    </td>
                    <td>
                      <input
                        className="att-note"
                        aria-label={`Note for ${s.name}`}
                        value={v.note}
                        placeholder="Optional"
                        onChange={(e) => setRow(s.id, { note: e.target.value })}
                      />
                    </td>
                  </tr>
                );
              })}
            </tbody>
          </table>
        )}

        {tab === "weekly" && (
          <table className="data-table">
            <thead>
              <tr>
                <th>Student</th>
                <th>Course</th>
                <th>Batch timing</th>
                {weekDays.map((d, i) => (
                  <th key={d}>
                    {DAY_SHORT[i]}
                    <div
                      style={{ fontSize: 11, fontWeight: 400, opacity: 0.7 }}
                    >
                      {fmtDate(d)}
                    </div>
                  </th>
                ))}
                <th>Present</th>
                <th>Late</th>
                <th>Absent</th>
                <th>Leave</th>
                <th>Attendance %</th>
              </tr>
            </thead>
            <tbody>
              {loadError && (
                <tr>
                  <td colSpan={12} className="empty">
                    {loadError}
                  </td>
                </tr>
              )}
              {!loadError && !busy && weekly.length === 0 && (
                <tr>
                  <td colSpan={12} className="empty">
                    No students found.
                  </td>
                </tr>
              )}
              {weekly.map((row) => (
                <tr key={row.s.id}>
                  <td>
                    <strong>{row.s.name}</strong>
                  </td>
                  <td>{row.s.course}</td>
                  <td>{row.s.batchTiming}</td>
                  {row.cells.map((c, i) => (
                    <td key={weekDays[i]}>
                      {c ? (
                        <span
                          className={`att-pill att-${c.status}`}
                          title={c.note ? `${c.status} – ${c.note}` : c.status}
                        >
                          {c.status}
                        </span>
                      ) : (
                        <span style={{ opacity: 0.4 }}>—</span>
                      )}
                    </td>
                  ))}
                  <td>{row.present}</td>
                  <td>{row.late}</td>
                  <td>{row.absent}</td>
                  <td>{row.leave}</td>
                  <td>{row.pct.toFixed(1)}%</td>
                </tr>
              ))}
            </tbody>
          </table>
        )}

        {tab === "records" && (
          <table className="data-table">
            <thead>
              <tr>
                <th>Date</th>
                <th>Student</th>
                <th>Course</th>
                <th>Batch timing</th>
                <th>Status</th>
                <th>Note</th>
                <th>Actions</th>
              </tr>
            </thead>
            <tbody>
              {loadError && (
                <tr>
                  <td colSpan={7} className="empty">
                    {loadError}
                  </td>
                </tr>
              )}
              {!loadError && !busy && recordRows.length === 0 && (
                <tr>
                  <td colSpan={7} className="empty">
                    No attendance records for {monthLabel}.
                  </td>
                </tr>
              )}
              {recordRows.map((r) => {
                const s = byId.get(r.studentId);
                const editing = editingId === r.id;
                return (
                  <tr key={r.id}>
                    <td>
                      {editing ? (
                        <NoSundayDatePicker
                          ariaLabel="Record date"
                          value={edit.date}
                          onChange={(v) => setEdit((x) => ({ ...x, date: v }))}
                        />
                      ) : (
                        fmtDate(r.date)
                      )}
                    </td>
                    <td>
                      <strong>{s?.name ?? `Student ${r.studentId}`}</strong>
                    </td>
                    <td>{s?.course ?? "—"}</td>
                    <td>{s?.batchTiming ?? "—"}</td>
                    <td>
                      {editing ? (
                        <select
                          value={edit.status}
                          onChange={(e) =>
                            setEdit((x) => ({
                              ...x,
                              status: e.target.value as AttendanceStatus,
                            }))
                          }
                        >
                          {ATTENDANCE_STATUSES.map((st) => (
                            <option key={st}>{st}</option>
                          ))}
                        </select>
                      ) : (
                        <span className={`att-pill att-${r.status}`}>
                          {r.status}
                        </span>
                      )}
                    </td>
                    <td>
                      {editing ? (
                        <input
                          className="att-note"
                          value={edit.note}
                          onChange={(e) =>
                            setEdit((x) => ({ ...x, note: e.target.value }))
                          }
                        />
                      ) : (
                        r.note || "—"
                      )}
                    </td>
                    <td>
                      <div className="att-actions">
                        {editing ? (
                          <>
                            <button
                              type="button"
                              className="course-btn"
                              disabled={saving || !edit.date}
                              onClick={() => saveEdit(r.id)}
                            >
                              Update
                            </button>
                            <button
                              type="button"
                              className="course-btn ghost"
                              onClick={() => setEditingId(null)}
                            >
                              Cancel
                            </button>
                          </>
                        ) : (
                          <>
                            <button
                              type="button"
                              className="course-btn ghost"
                              onClick={() => startEdit(r)}
                            >
                              Edit
                            </button>
                            <button
                              type="button"
                              className="course-btn ghost att-danger"
                              onClick={() => removeRecord(r.id)}
                            >
                              Delete
                            </button>
                          </>
                        )}
                      </div>
                    </td>
                  </tr>
                );
              })}
            </tbody>
          </table>
        )}

        {tab === "summary" && (
          <table className="data-table">
            <thead>
              <tr>
                <th>Student</th>
                <th>Course</th>
                <th>Batch timing</th>
                <th>Present</th>
                <th>Late</th>
                <th>Absent</th>
                <th>Leave</th>
                <th>Attendance %</th>
              </tr>
            </thead>
            <tbody>
              {loadError && (
                <tr>
                  <td colSpan={8} className="empty">
                    {loadError}
                  </td>
                </tr>
              )}
              {!loadError && !busy && summary.length === 0 && (
                <tr>
                  <td colSpan={8} className="empty">
                    No students found.
                  </td>
                </tr>
              )}
              {summary.map((row) => (
                <tr key={row.s.id}>
                  <td>
                    <strong>{row.s.name}</strong>
                  </td>
                  <td>{row.s.course}</td>
                  <td>{row.s.batchTiming}</td>
                  <td>{row.present}</td>
                  <td>{row.late}</td>
                  <td>{row.absent}</td>
                  <td>{row.leave}</td>
                  <td>{row.pct.toFixed(1)}%</td>
                </tr>
              ))}
            </tbody>
          </table>
        )}
      </div>

      {tab === "weekly" && (
        <p className="att-message">
          Attendance % = (Present + Late) ÷ {elapsedDays} working day(s) so far
          in {weekLabel} (Monday to Saturday). Pick any date to jump to its
          week.
        </p>
      )}

      {tab === "summary" && (
        <p className="att-message">
          Attendance % = (Present + Late) ÷ {workingDays} working days in{" "}
          {monthLabel} (Monday to Saturday).
        </p>
      )}
    </div>
  );
}

const ENQ_QUALIFICATIONS = [
  "School Student",
  "10th Completed",
  "12th Completed",
  "Diploma",
  "Undergraduate",
  "Postgraduate",
  "Working Professional",
  "Other",
];

const ENQ_COURSE_GROUPS = [
  {
    title: "Computer Education",
    items: [
      "Basic Computer Course",
      "Diploma in Computer Applications (DCA)",
      "MS Office",
      "Desktop Publishing (DTP)",
    ],
  },
  {
    title: "Graphics, Animation & Visual Effects",
    items: [
      "Graphic Design",
      "2D Animation",
      "3D Modeling & Animation",
      "Visual Effects (VFX)",
      "Video Editing",
      "Unreal Engine",
      "3D Modeling & 3D Printing",
    ],
  },
  {
    title: "Digital Marketing & Artificial Intelligence",
    items: [
      "Digital Marketing",
      "Social Media Marketing & Digital Ads",
      "AI-Powered Content Creation",
      "AI Video Production",
      "Other",
    ],
  },
];

const ENQ_LEVELS = ["Beginner", "Intermediate", "Advanced"];
const ENQ_MODES = ["Classroom", "Online", "Hybrid"];
const ENQ_BATCHES = ["Morning", "Afternoon", "Evening"];
const ENQ_DAYS = ["Weekdays", "Weekends"];
const ENQ_DURATIONS = ["1 Month", "3 Months", "6 Months", "Other"];
const ENQ_PURPOSES = [
  "Career Development",
  "Job Opportunity",
  "Higher Education",
  "Freelancing",
  "Business Development",
  "Personal Skill Development",
  "Other",
];
const ENQ_SOURCES = [
  "Instagram",
  "Facebook",
  "YouTube",
  "Google Search",
  "Website",
  "WhatsApp",
  "Friends / Relatives",
  "School / College",
  "Advertisement",
  "Walk-in",
  "Referral",
];

type EnquiryDraft = {
  enquiryDate: string;
  studentName: string;
  dateOfBirth: string;
  age: string;
  mobile: string;
  whatsapp: string;
  email: string;
  guardianName: string;
  guardianMobile: string;
  address: string;
  city: string;
  pinCode: string;
  qualification: string;
  qualificationOther: string;
  institution: string;
  currentYear: string;
  courses: string[];
  courseOther: string;
  knowledgeLevel: string;
  softwareKnown: string;
  hasComputer: string;
  trainingMode: string;
  preferredBatch: string;
  preferredDays: string;
  courseDuration: string;
  durationOther: string;
  expectedJoining: string;
  purposes: string[];
  purposeOther: string;
  sources: string[];
  referredBy: string;
  additionalRequirements: string;
  consent: boolean;
};

const emptyEnquiry = (): EnquiryDraft => ({
  enquiryDate: todayStr(),
  studentName: "",
  dateOfBirth: "",
  age: "",
  mobile: "",
  whatsapp: "",
  email: "",
  guardianName: "",
  guardianMobile: "",
  address: "",
  city: "",
  pinCode: "",
  qualification: "",
  qualificationOther: "",
  institution: "",
  currentYear: "",
  courses: [],
  courseOther: "",
  knowledgeLevel: "",
  softwareKnown: "",
  hasComputer: "",
  trainingMode: "",
  preferredBatch: "",
  preferredDays: "",
  courseDuration: "",
  durationOther: "",
  expectedJoining: "",
  purposes: [],
  purposeOther: "",
  sources: [],
  referredBy: "",
  additionalRequirements: "",
  consent: false,
});

function ageFromDob(dob: string) {
  const b = new Date(dob);
  if (!dob || Number.isNaN(b.getTime())) return "";
  const n = new Date();
  let age = n.getFullYear() - b.getFullYear();
  const m = n.getMonth() - b.getMonth();
  if (m < 0 || (m === 0 && n.getDate() < b.getDate())) age--;
  return age >= 0 ? String(age) : "";
}

// "Other" + typed text -> "Other: typed text"
function withOther(list: string[], other: string) {
  return list.map((x) =>
    x === "Other" ? (other.trim() ? `Other: ${other.trim()}` : "Other") : x,
  );
}

// "Other: typed text" -> "Other" + the typed text (used when editing)
function splitOther(values: string[]) {
  let other = "";
  const list = values.map((v) => {
    if (v.startsWith("Other: ")) {
      other = v.slice(7);
      return "Other";
    }
    return v;
  });
  return { list, other };
}

function draftFromEnquiry(e: Enquiry): EnquiryDraft {
  const qual = splitOther(e.qualification ? [e.qualification] : []);
  const dur = splitOther(e.courseDuration ? [e.courseDuration] : []);
  const crs = splitOther(e.courses);
  const pur = splitOther(e.purposes);
  return {
    enquiryDate: e.enquiryDate,
    studentName: e.studentName,
    dateOfBirth: e.dateOfBirth ?? "",
    age: e.age != null ? String(e.age) : "",
    mobile: e.mobile,
    whatsapp: e.whatsapp ?? "",
    email: e.email ?? "",
    guardianName: e.guardianName ?? "",
    guardianMobile: e.guardianMobile ?? "",
    address: e.address ?? "",
    city: e.city ?? "",
    pinCode: e.pinCode ?? "",
    qualification: qual.list[0] ?? "",
    qualificationOther: qual.other,
    institution: e.institution ?? "",
    currentYear: e.currentYear ?? "",
    courses: crs.list,
    courseOther: crs.other,
    knowledgeLevel: e.knowledgeLevel ?? "",
    softwareKnown: e.softwareKnown ?? "",
    hasComputer: e.hasComputer == null ? "" : e.hasComputer ? "Yes" : "No",
    trainingMode: e.trainingMode ?? "",
    preferredBatch: e.preferredBatch ?? "",
    preferredDays: e.preferredDays ?? "",
    courseDuration: dur.list[0] ?? "",
    durationOther: dur.other,
    expectedJoining: e.expectedJoining ?? "",
    purposes: pur.list,
    purposeOther: pur.other,
    sources: e.sources,
    referredBy: e.referredBy ?? "",
    additionalRequirements: e.additionalRequirements ?? "",
    consent: e.consent,
  };
}

function ChipGroup({
  options,
  selected,
  onToggle,
}: {
  options: string[];
  selected: string[];
  onToggle: (option: string) => void;
}) {
  return (
    <div className="enq-chips">
      {options.map((o) => (
        <button
          type="button"
          key={o}
          className={`enq-chip ${selected.includes(o) ? "on" : ""}`}
          aria-pressed={selected.includes(o)}
          onClick={() => onToggle(o)}
        >
          {o}
        </button>
      ))}
    </div>
  );
}

// The student enquiry form, saved to the database
function EnquiryForm({
  enquiry,
  onSaved,
  onCancel,
}: {
  enquiry?: Enquiry; // when given, the form edits this enquiry
  onSaved: (enquiryNo: string) => void;
  onCancel: () => void;
}) {
  const [f, setF] = useState<EnquiryDraft>(() =>
    enquiry ? draftFromEnquiry(enquiry) : emptyEnquiry(),
  );
  const [saving, setSaving] = useState(false);
  const [formError, setFormError] = useState("");

  const set = (patch: Partial<EnquiryDraft>) =>
    setF((x) => ({ ...x, ...patch }));
  const toggle = (key: "courses" | "purposes" | "sources", option: string) =>
    setF((x) => ({
      ...x,
      [key]: x[key].includes(option)
        ? x[key].filter((v) => v !== option)
        : [...x[key], option],
    }));
  const pick = (
    key:
      | "qualification"
      | "knowledgeLevel"
      | "hasComputer"
      | "trainingMode"
      | "preferredBatch"
      | "preferredDays"
      | "courseDuration",
    option: string,
  ) => setF((x) => ({ ...x, [key]: x[key] === option ? "" : option }));

  const text = (v: string) => v.trim() || null;

  const save = async () => {
    if (!f.studentName.trim()) return setFormError("Enter the student name.");
    if (!/^\d{10}$/.test(f.mobile))
      return setFormError("Mobile number must be exactly 10 digits.");
    if (f.whatsapp && !/^\d{10}$/.test(f.whatsapp))
      return setFormError("WhatsApp number must be exactly 10 digits.");
    if (f.guardianMobile && !/^\d{10}$/.test(f.guardianMobile))
      return setFormError("Guardian mobile number must be exactly 10 digits.");
    if (!f.consent)
      return setFormError("Tick the student consent box to save the enquiry.");

    setSaving(true);
    setFormError("");
    try {
      const res = await fetch(
        enquiry ? `/api/enquiries/forms/${enquiry.id}` : "/api/enquiries/forms",
        {
          method: enquiry ? "PUT" : "POST",
          headers: { "Content-Type": "application/json" },
          body: JSON.stringify({
            enquiryDate: f.enquiryDate || todayStr(),
            studentName: f.studentName.trim(),
            dateOfBirth: text(f.dateOfBirth),
            age: f.age.trim() ? Number(f.age) : null,
            mobile: f.mobile.trim(),
            whatsapp: text(f.whatsapp),
            email: text(f.email),
            guardianName: text(f.guardianName),
            guardianMobile: text(f.guardianMobile),
            address: text(f.address),
            city: text(f.city),
            pinCode: text(f.pinCode),
            qualification: f.qualification
              ? withOther([f.qualification], f.qualificationOther)[0]
              : null,
            institution: text(f.institution),
            currentYear: text(f.currentYear),
            courses: withOther(f.courses, f.courseOther),
            knowledgeLevel: text(f.knowledgeLevel),
            softwareKnown: text(f.softwareKnown),
            hasComputer: f.hasComputer ? f.hasComputer === "Yes" : null,
            trainingMode: text(f.trainingMode),
            preferredBatch: text(f.preferredBatch),
            preferredDays: text(f.preferredDays),
            courseDuration: f.courseDuration
              ? withOther([f.courseDuration], f.durationOther)[0]
              : null,
            expectedJoining: text(f.expectedJoining),
            purposes: withOther(f.purposes, f.purposeOther),
            sources: f.sources,
            referredBy: text(f.referredBy),
            additionalRequirements: text(f.additionalRequirements),
            consent: f.consent,
          }),
        },
      );
      const data = await res.json().catch(() => ({}));
      if (!res.ok)
        throw new Error(
          `${data?.error ?? "Could not save the enquiry."} (HTTP ${res.status})`,
        );
      onSaved(data.enquiryNo ?? enquiry?.enquiryNo ?? "");
    } catch (e) {
      setFormError((e as Error).message);
      setSaving(false);
    }
  };

  return (
    <div className="card course-form">
      <h2>
        {enquiry ? `Edit enquiry ${enquiry.enquiryNo}` : "New student enquiry"}
      </h2>
      <p className="att-message">Learn. Create. Build your future.</p>

      <h3 className="enq-section">1. Student information</h3>
      <div className="course-form-grid">
        <label>
          Enquiry date
          <input
            type="date"
            value={f.enquiryDate}
            onChange={(e) => set({ enquiryDate: e.target.value })}
          />
        </label>
        <label>
          Student name *
          <input
            value={f.studentName}
            onChange={(e) => set({ studentName: e.target.value })}
          />
        </label>
        <label>
          Date of birth
          <input
            type="date"
            value={f.dateOfBirth}
            onChange={(e) =>
              set({
                dateOfBirth: e.target.value,
                age: ageFromDob(e.target.value),
              })
            }
          />
        </label>
        <label>
          Age
          <input
            type="number"
            min="0"
            value={f.age}
            onChange={(e) => set({ age: e.target.value })}
          />
        </label>
        <label>
          Mobile number *
          <input
            type="tel"
            inputMode="numeric"
            maxLength={10}
            placeholder="10-digit number"
            value={f.mobile}
            onChange={(e) =>
              set({ mobile: e.target.value.replace(/\D/g, "").slice(0, 10) })
            }
          />
        </label>
        <label>
          WhatsApp number
          <input
            type="tel"
            inputMode="numeric"
            maxLength={10}
            placeholder="10-digit number"
            value={f.whatsapp}
            onChange={(e) =>
              set({ whatsapp: e.target.value.replace(/\D/g, "").slice(0, 10) })
            }
          />
        </label>
        <label>
          Email ID
          <input
            type="email"
            value={f.email}
            onChange={(e) => set({ email: e.target.value })}
          />
        </label>
        <label>
          Father / Mother / Guardian name
          <input
            value={f.guardianName}
            onChange={(e) => set({ guardianName: e.target.value })}
          />
        </label>
        <label>
          Parent / Guardian mobile number
          <input
            type="tel"
            inputMode="numeric"
            maxLength={10}
            placeholder="10-digit number"
            value={f.guardianMobile}
            onChange={(e) =>
              set({
                guardianMobile: e.target.value.replace(/\D/g, "").slice(0, 10),
              })
            }
          />
        </label>
        <label className="wide">
          Residential address
          <textarea
            rows={2}
            value={f.address}
            onChange={(e) => set({ address: e.target.value })}
          />
        </label>
        <label>
          City / District
          <input
            value={f.city}
            onChange={(e) => set({ city: e.target.value })}
          />
        </label>
        <label>
          PIN code
          <input
            value={f.pinCode}
            onChange={(e) => set({ pinCode: e.target.value })}
          />
        </label>
      </div>

      <h3 className="enq-section">2. Educational qualification</h3>
      <ChipGroup
        options={ENQ_QUALIFICATIONS}
        selected={[f.qualification]}
        onToggle={(o) => pick("qualification", o)}
      />
      <div className="course-form-grid">
        {f.qualification === "Other" && (
          <label>
            Other qualification
            <input
              value={f.qualificationOther}
              onChange={(e) => set({ qualificationOther: e.target.value })}
            />
          </label>
        )}
        <label>
          School / College / Company name
          <input
            value={f.institution}
            onChange={(e) => set({ institution: e.target.value })}
          />
        </label>
        <label>
          Current qualification / Year
          <input
            value={f.currentYear}
            onChange={(e) => set({ currentYear: e.target.value })}
          />
        </label>
      </div>

      <h3 className="enq-section">3. Course interested in</h3>
      {ENQ_COURSE_GROUPS.map((g) => (
        <div key={g.title} className="enq-group">
          <strong>{g.title}</strong>
          <ChipGroup
            options={g.items}
            selected={f.courses}
            onToggle={(o) => toggle("courses", o)}
          />
        </div>
      ))}
      {f.courses.includes("Other") && (
        <div className="course-form-grid">
          <label>
            Other course
            <input
              value={f.courseOther}
              onChange={(e) => set({ courseOther: e.target.value })}
            />
          </label>
        </div>
      )}

      <h3 className="enq-section">4. Existing computer knowledge</h3>
      <ChipGroup
        options={ENQ_LEVELS}
        selected={[f.knowledgeLevel]}
        onToggle={(o) => pick("knowledgeLevel", o)}
      />
      <div className="course-form-grid">
        <label className="wide">
          Software known
          <input
            value={f.softwareKnown}
            onChange={(e) => set({ softwareKnown: e.target.value })}
          />
        </label>
      </div>
      <div className="enq-group">
        <strong>Do you have a computer or laptop at home?</strong>
        <ChipGroup
          options={["Yes", "No"]}
          selected={[f.hasComputer]}
          onToggle={(o) => pick("hasComputer", o)}
        />
      </div>

      <h3 className="enq-section">5. Preferred training schedule</h3>
      <div className="enq-group">
        <strong>Training mode</strong>
        <ChipGroup
          options={ENQ_MODES}
          selected={[f.trainingMode]}
          onToggle={(o) => pick("trainingMode", o)}
        />
      </div>
      <div className="enq-group">
        <strong>Preferred batch</strong>
        <ChipGroup
          options={ENQ_BATCHES}
          selected={[f.preferredBatch]}
          onToggle={(o) => pick("preferredBatch", o)}
        />
      </div>
      <div className="enq-group">
        <strong>Preferred days</strong>
        <ChipGroup
          options={ENQ_DAYS}
          selected={[f.preferredDays]}
          onToggle={(o) => pick("preferredDays", o)}
        />
      </div>
      <div className="enq-group">
        <strong>Course duration</strong>
        <ChipGroup
          options={ENQ_DURATIONS}
          selected={[f.courseDuration]}
          onToggle={(o) => pick("courseDuration", o)}
        />
      </div>
      <div className="course-form-grid">
        {f.courseDuration === "Other" && (
          <label>
            Other duration
            <input
              value={f.durationOther}
              onChange={(e) => set({ durationOther: e.target.value })}
            />
          </label>
        )}
        <label>
          Expected joining date
          <input
            type="date"
            value={f.expectedJoining}
            onChange={(e) => set({ expectedJoining: e.target.value })}
          />
        </label>
      </div>

      <h3 className="enq-section">6. Purpose of learning</h3>
      <ChipGroup
        options={ENQ_PURPOSES}
        selected={f.purposes}
        onToggle={(o) => toggle("purposes", o)}
      />
      {f.purposes.includes("Other") && (
        <div className="course-form-grid">
          <label>
            Other purpose
            <input
              value={f.purposeOther}
              onChange={(e) => set({ purposeOther: e.target.value })}
            />
          </label>
        </div>
      )}

      <h3 className="enq-section">7. How did you hear about us?</h3>
      <ChipGroup
        options={ENQ_SOURCES}
        selected={f.sources}
        onToggle={(o) => toggle("sources", o)}
      />
      <div className="course-form-grid">
        <label className="wide">
          Referred by
          <input
            value={f.referredBy}
            onChange={(e) => set({ referredBy: e.target.value })}
          />
        </label>
      </div>

      <h3 className="enq-section">8. Additional requirements</h3>
      <div className="course-form-grid">
        <label className="wide">
          <textarea
            rows={3}
            aria-label="Additional requirements"
            value={f.additionalRequirements}
            onChange={(e) => set({ additionalRequirements: e.target.value })}
          />
        </label>
      </div>

      <h3 className="enq-section">9. Student consent</h3>
      <label className="enq-consent">
        <input
          type="checkbox"
          checked={f.consent}
          onChange={(e) => set({ consent: e.target.checked })}
        />
        <span>
          I confirm that the information provided above is correct. I agree to
          be contacted by GreenEFX Media regarding course details, admission,
          counselling and training opportunities.
        </span>
      </label>

      {formError && <p className="course-form-error">{formError}</p>}
      <div className="course-form-actions">
        <button
          type="button"
          className="course-btn"
          onClick={save}
          disabled={saving}
        >
          {saving ? "Saving…" : enquiry ? "Update enquiry" : "Save enquiry"}
        </button>
        <button
          type="button"
          className="course-btn ghost"
          onClick={onCancel}
          disabled={saving}
        >
          Cancel
        </button>
      </div>
    </div>
  );
}

function enquiryDetails(e: Enquiry): [string, string][] {
  const v = (x: string | null | undefined) => x || "—";
  const l = (x: string[]) => (x.length ? x.join(", ") : "—");
  return [
    ["Date of birth", e.dateOfBirth ? fmtDate(e.dateOfBirth) : "—"],
    ["Age", e.age != null ? String(e.age) : "—"],
    ["WhatsApp", v(e.whatsapp)],
    ["Email", v(e.email)],
    ["Parent / guardian", v(e.guardianName)],
    ["Guardian mobile", v(e.guardianMobile)],
    ["Address", v(e.address)],
    ["City / district", v(e.city)],
    ["PIN code", v(e.pinCode)],
    ["Qualification", v(e.qualification)],
    ["School / college / company", v(e.institution)],
    ["Current qualification / year", v(e.currentYear)],
    ["Courses interested", l(e.courses)],
    ["Computer knowledge", v(e.knowledgeLevel)],
    ["Software known", v(e.softwareKnown)],
    [
      "Computer at home",
      e.hasComputer == null ? "—" : e.hasComputer ? "Yes" : "No",
    ],
    ["Training mode", v(e.trainingMode)],
    ["Preferred batch", v(e.preferredBatch)],
    ["Preferred days", v(e.preferredDays)],
    ["Course duration", v(e.courseDuration)],
    ["Expected joining", e.expectedJoining ? fmtDate(e.expectedJoining) : "—"],
    ["Purpose of learning", l(e.purposes)],
    ["Heard about us", l(e.sources)],
    ["Referred by", v(e.referredBy)],
    ["Additional requirements", v(e.additionalRequirements)],
  ];
}

// Enquiries: count, add (saved to the database) and list
const FOLLOW_UP_STAFF = ["Dinesh", "Hema", "Logu"];

function EnquiriesView({
  rows,
  loading,
  error,
  onAdded,
}: {
  rows: Enquiry[];
  loading: boolean;
  error: string;
  onAdded: () => void;
}) {
  const [query, setQuery] = useState("");
  const [showForm, setShowForm] = useState(false);
  const [message, setMessage] = useState("");
  const [openId, setOpenId] = useState<number | null>(null);
  const [editing, setEditing] = useState<Enquiry | null>(null);
  const dateFilter = useDateFilter(rows, (r) => r.enquiryDate);

  const q = query.toLowerCase();
  const filtered = rows.filter(
    (r) =>
      (!q ||
        r.studentName.toLowerCase().includes(q) ||
        r.mobile.includes(q) ||
        r.enquiryNo.toLowerCase().includes(q) ||
        r.courses.some((c) => c.toLowerCase().includes(q)) ||
        (r.followUpBy ?? "").toLowerCase().includes(q)) &&
      dateFilter.matches(r),
  );

  const removeEnquiry = async (r: Enquiry) => {
    if (
      !window.confirm(
        `Delete enquiry ${r.enquiryNo} (${r.studentName})? This cannot be undone.`,
      )
    )
      return;
    try {
      await deleteRecord(
        `/api/enquiries/forms/${r.id}`,
        "Could not delete the enquiry.",
      );
      if (openId === r.id) setOpenId(null);
      if (editing?.id === r.id) setEditing(null);
      setMessage(`Enquiry ${r.enquiryNo} deleted.`);
      onAdded(); // reloads the list
    } catch (e) {
      setMessage((e as Error).message);
    }
  };

  const updateFollowUp = async (r: Enquiry, followUpBy: string) => {
    try {
      const res = await fetch("/api/enquiries/forms", {
        method: "PATCH",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ id: r.id, followUpBy: followUpBy || null }),
      });
      const data = await res.json().catch(() => ({}));
      if (!res.ok)
        throw new Error(
          `${data?.error ?? "Could not update the follow-up."} (HTTP ${res.status})`,
        );
      setMessage(`Follow-up for ${r.enquiryNo} updated.`);
      onAdded();
    } catch (e) {
      setMessage((e as Error).message);
    }
  };

  const today = todayStr();
  const weekAgo = new Date(Date.now() - 6 * 864e5).toLocaleDateString("sv-SE");
  const show = (n: number) => (loading ? "…" : error ? "—" : String(n));
  const stats = [
    {
      label: "Total enquiries",
      value: show(rows.length),
      sub: "All time",
      icon: MessageSquareText,
      tone: "mint",
    },
    {
      label: "This month",
      value: show(
        rows.filter((r) => r.enquiryDate.startsWith(today.slice(0, 7))).length,
      ),
      sub: `${MONTH_NAMES[Number(today.slice(5, 7)) - 1]} ${today.slice(0, 4)}`,
      icon: CalendarDays,
      tone: "blue",
    },
    {
      label: "Last 7 days",
      value: show(rows.filter((r) => r.enquiryDate >= weekAgo).length),
      sub: "Recent enquiries",
      icon: Activity,
      tone: "peach",
    },
    {
      label: "Today",
      value: show(rows.filter((r) => r.enquiryDate === today).length),
      sub: fmtDate(today),
      icon: ClipboardCheck,
      tone: "lavender",
    },
  ];

  return (
    <div className="module-view">
      <div className="eyebrow">
        <span /> ENQUIRY RECORDS
      </div>
      <h1>
        Enquiries<span className="heading-dot">.</span>
      </h1>
      <p className="module-intro">
        {loading
          ? "Loading…"
          : `${filtered.length} of ${rows.length} enquiries shown.`}
      </p>

      <div className="metrics-grid">
        {stats.map(({ label, value, sub, icon: Icon, tone }) => (
          <article className="metric-card" key={label}>
            <div className="metric-top">
              <div className={`metric-icon ${tone}`}>
                <Icon size={19} />
              </div>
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

      <div className="table-toolbar">
        <div className="search-box">
          <Search size={16} />
          <input
            placeholder="Search by name, mobile, number, course or follow-up"
            value={query}
            onChange={(e) => setQuery(e.target.value)}
          />
        </div>
        {dateFilter.controls}
        <button
          type="button"
          className="course-btn"
          onClick={() => {
            setEditing(null);
            setShowForm((v) => !v);
            setMessage("");
          }}
        >
          {showForm ? "Close" : "+ Add enquiry"}
        </button>
      </div>

      {message && <p className="att-message">{message}</p>}

      {(showForm || editing) && (
        <EnquiryForm
          key={editing?.id ?? "new"}
          enquiry={editing ?? undefined}
          onCancel={() => {
            setShowForm(false);
            setEditing(null);
          }}
          onSaved={(no) => {
            setMessage(`Enquiry ${no} ${editing ? "updated" : "saved"}.`);
            setShowForm(false);
            setEditing(null);
            onAdded();
          }}
        />
      )}

      <div className="card table-card">
        <table className="data-table">
          <thead>
            <tr>
              <th>Enquiry no.</th>
              <th>Date</th>
              <th>Student</th>
              <th>Mobile</th>
              <th>Courses</th>
              <th>Qualification</th>
              <th>Batch</th>
              <th>Heard about us</th>
              <th>Joining</th>
              <th>Follow-up by</th>
              <th />
            </tr>
          </thead>
          <tbody>
            {error && (
              <tr>
                <td colSpan={11} className="empty">
                  {error}
                </td>
              </tr>
            )}
            {!error && !loading && filtered.length === 0 && (
              <tr>
                <td colSpan={11} className="empty">
                  {rows.length === 0
                    ? "No enquiries yet. Use “+ Add enquiry” to record the first one."
                    : "No enquiries match your search or date filter."}
                </td>
              </tr>
            )}
            {filtered.map((r) => (
              <Fragment key={r.id}>
                <tr>
                  <td>{r.enquiryNo}</td>
                  <td>{fmtDate(r.enquiryDate)}</td>
                  <td>
                    <strong>{r.studentName}</strong>
                  </td>
                  <td>{r.mobile}</td>
                  <td>{r.courses.length ? r.courses.join(", ") : "—"}</td>
                  <td>{r.qualification ?? "—"}</td>
                  <td>{r.preferredBatch ?? "—"}</td>
                  <td>{r.sources.length ? r.sources.join(", ") : "—"}</td>
                  <td>
                    {r.expectedJoining ? fmtDate(r.expectedJoining) : "—"}
                  </td>
                  <td>
                    <select
                      aria-label={`Follow-up for ${r.studentName}`}
                      value={r.followUpBy ?? ""}
                      onChange={(e) => updateFollowUp(r, e.target.value)}
                    >
                      <option value="">Not assigned</option>
                      {FOLLOW_UP_STAFF.map((name) => (
                        <option key={name}>{name}</option>
                      ))}
                    </select>
                  </td>
                  <td>
                    <div className="att-actions">
                      <button
                        type="button"
                        className="course-btn ghost enq-view-btn"
                        onClick={() =>
                          setOpenId((id) => (id === r.id ? null : r.id))
                        }
                      >
                        {openId === r.id ? "Hide" : "View"}
                      </button>
                      <button
                        type="button"
                        className="course-btn ghost enq-view-btn"
                        onClick={() => {
                          setShowForm(false);
                          setEditing(r);
                          setMessage("");
                          window.scrollTo({ top: 0, behavior: "smooth" });
                        }}
                      >
                        Edit
                      </button>
                      <button
                        type="button"
                        className="course-btn ghost enq-view-btn att-danger"
                        onClick={() => removeEnquiry(r)}
                      >
                        Delete
                      </button>
                    </div>
                  </td>
                </tr>
                {openId === r.id && (
                  <tr>
                    <td colSpan={11}>
                      <div className="enq-details">
                        {enquiryDetails(r).map(([label, value]) => (
                          <div key={label}>
                            <span>{label}</span>
                            <strong>{value}</strong>
                          </div>
                        ))}
                      </div>
                    </td>
                  </tr>
                )}
              </Fragment>
            ))}
          </tbody>
        </table>
      </div>
    </div>
  );
}

const ADM_PAYMENT_MODES = ["Cash", "UPI", "Card", "Bank transfer", "Cheque"];
const ADM_STATUSES = ["Active", "Completed", "Dropped"];

type AdmissionDraft = {
  admissionDate: string;
  enquiryId: string;
  studentName: string;
  dateOfBirth: string;
  mobile: string;
  email: string;
  guardianName: string;
  guardianMobile: string;
  address: string;
  courseName: string;
  batchTiming: string;
  joiningDate: string;
  totalFee: string;
  discount: string;
  feePaid: string;
  paymentMode: string;
  status: string;
  notes: string;
};

const emptyAdmission = (): AdmissionDraft => ({
  admissionDate: todayStr(),
  enquiryId: "",
  studentName: "",
  dateOfBirth: "",
  mobile: "",
  email: "",
  guardianName: "",
  guardianMobile: "",
  address: "",
  courseName: "",
  batchTiming: "",
  joiningDate: "",
  totalFee: "",
  discount: "",
  feePaid: "",
  paymentMode: "",
  status: "Active",
  notes: "",
});

// Fills the form from a saved admission (used by Edit)
const draftFromAdmission = (a: Admission): AdmissionDraft => ({
  admissionDate: a.admissionDate,
  enquiryId: a.enquiryId != null ? String(a.enquiryId) : "",
  studentName: a.studentName,
  dateOfBirth: a.dateOfBirth ?? "",
  mobile: a.mobile,
  email: a.email ?? "",
  guardianName: a.guardianName ?? "",
  guardianMobile: a.guardianMobile ?? "",
  address: a.address ?? "",
  courseName: a.courseName,
  batchTiming: a.batchTiming ?? "",
  joiningDate: a.joiningDate ?? "",
  totalFee: String(a.totalFee),
  discount: String(a.discount),
  feePaid: String(a.feePaid),
  paymentMode: a.paymentMode ?? "",
  status: a.status,
  notes: a.notes ?? "",
});

const amount = (v: string) => (v.trim() ? Number(v) : 0);

// Form for a new admission, or for editing one (when `admission` is given)
function AdmissionForm({
  admission,
  courses,
  enquiries,
  batchOptions,
  onSaved,
  onCancel,
}: {
  admission?: Admission;
  courses: Course[];
  enquiries: Enquiry[];
  batchOptions: string[];
  onSaved: (admissionNo: string) => void;
  onCancel: () => void;
}) {
  const [f, setF] = useState<AdmissionDraft>(() =>
    admission ? draftFromAdmission(admission) : emptyAdmission(),
  );
  const [saving, setSaving] = useState(false);
  const [formError, setFormError] = useState("");

  const set = (patch: Partial<AdmissionDraft>) =>
    setF((x) => ({ ...x, ...patch }));

  // Pick an enquiry to copy the student's details from
  const pickEnquiry = (id: string) => {
    const e = enquiries.find((x) => String(x.id) === id);
    if (!e) return set({ enquiryId: "" });
    set({
      enquiryId: id,
      studentName: e.studentName,
      dateOfBirth: e.dateOfBirth ?? "",
      mobile: e.mobile,
      email: e.email ?? "",
      guardianName: e.guardianName ?? "",
      guardianMobile: e.guardianMobile ?? "",
      address: [e.address, e.city, e.pinCode].filter(Boolean).join(", "),
      joiningDate: e.expectedJoining ?? "",
    });
  };

  // Picking a saved course fills in its fee
  const pickCourse = (name: string) => {
    const c = courses.find((x) => x.name === name);
    set({
      courseName: name,
      ...(c?.fee != null ? { totalFee: String(c.fee) } : {}),
    });
  };

  const total = amount(f.totalFee);
  const discount = amount(f.discount);
  const paid = amount(f.feePaid);
  const balance = total - discount - paid;
  const text = (v: string) => v.trim() || null;

  const save = async () => {
    if (!f.studentName.trim()) return setFormError("Enter the student name.");
    if (f.mobile.replace(/\D/g, "").length < 10)
      return setFormError("Enter a valid mobile number (10 digits).");
    if (!f.courseName.trim()) return setFormError("Choose or enter a course.");
    if ([total, discount, paid].some((n) => !Number.isFinite(n) || n < 0))
      return setFormError("Fee amounts must be numbers of 0 or more.");
    if (balance < 0)
      return setFormError(
        "The amount paid is more than the fee after discount.",
      );

    setSaving(true);
    setFormError("");
    try {
      const res = await fetch("/api/new-admissions", {
        method: admission ? "PUT" : "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({
          id: admission?.id,
          admissionDate: f.admissionDate || todayStr(),
          enquiryId: f.enquiryId ? Number(f.enquiryId) : null,
          studentName: f.studentName.trim(),
          dateOfBirth: text(f.dateOfBirth),
          mobile: f.mobile.trim(),
          email: text(f.email),
          guardianName: text(f.guardianName),
          guardianMobile: text(f.guardianMobile),
          address: text(f.address),
          courseName: f.courseName.trim(),
          batchTiming: text(f.batchTiming),
          joiningDate: text(f.joiningDate),
          totalFee: total,
          discount,
          feePaid: paid,
          paymentMode: text(f.paymentMode),
          status: f.status,
          notes: text(f.notes),
        }),
      });
      const data = await res.json().catch(() => ({}));
      if (!res.ok)
        throw new Error(
          `${data?.error ?? "Could not save the admission."} (HTTP ${res.status})`,
        );
      onSaved(data.admissionNo ?? admission?.admissionNo ?? "");
    } catch (e) {
      setFormError((e as Error).message);
      setSaving(false);
    }
  };

  return (
    <div className="card course-form">
      <h2>
        {admission
          ? `Edit admission ${admission.admissionNo}`
          : "New admission"}
      </h2>

      <datalist id="adm-courses">
        {courses.map((c) => (
          <option key={c.id} value={c.name} />
        ))}
      </datalist>
      <datalist id="adm-batches">
        {batchOptions.map((b) => (
          <option key={b} value={b} />
        ))}
      </datalist>

      <h3 className="enq-section">1. Student details</h3>
      <div className="course-form-grid">
        <label className="wide">
          Copy details from an enquiry (optional)
          <select
            value={f.enquiryId}
            onChange={(e) => pickEnquiry(e.target.value)}
          >
            <option value="">— Not from an enquiry —</option>
            {enquiries.map((e) => (
              <option key={e.id} value={e.id}>
                {e.enquiryNo} · {e.studentName} · {e.mobile}
              </option>
            ))}
          </select>
        </label>
        <label>
          Admission date
          <input
            type="date"
            value={f.admissionDate}
            onChange={(e) => set({ admissionDate: e.target.value })}
          />
        </label>
        <label>
          Student name *
          <input
            value={f.studentName}
            onChange={(e) => set({ studentName: e.target.value })}
          />
        </label>
        <label>
          Date of birth
          <input
            type="date"
            value={f.dateOfBirth}
            onChange={(e) => set({ dateOfBirth: e.target.value })}
          />
        </label>
        <label>
          Mobile number *
          <input
            type="tel"
            value={f.mobile}
            onChange={(e) => set({ mobile: e.target.value })}
          />
        </label>
        <label>
          Email ID
          <input
            type="email"
            value={f.email}
            onChange={(e) => set({ email: e.target.value })}
          />
        </label>
        <label>
          Parent / Guardian name
          <input
            value={f.guardianName}
            onChange={(e) => set({ guardianName: e.target.value })}
          />
        </label>
        <label>
          Parent / Guardian mobile
          <input
            type="tel"
            value={f.guardianMobile}
            onChange={(e) => set({ guardianMobile: e.target.value })}
          />
        </label>
        <label className="wide">
          Address
          <textarea
            rows={2}
            value={f.address}
            onChange={(e) => set({ address: e.target.value })}
          />
        </label>
      </div>

      <h3 className="enq-section">2. Course and batch</h3>
      <div className="course-form-grid">
        <label>
          Course *
          <input
            list="adm-courses"
            value={f.courseName}
            onChange={(e) => pickCourse(e.target.value)}
            placeholder="Choose or type a course"
          />
        </label>
        <label>
          Batch timing
          <input
            list="adm-batches"
            value={f.batchTiming}
            onChange={(e) => set({ batchTiming: e.target.value })}
            placeholder="e.g. 10:00 AM-11:00 AM"
          />
        </label>
        <label>
          Joining date
          <input
            type="date"
            value={f.joiningDate}
            onChange={(e) => set({ joiningDate: e.target.value })}
          />
        </label>
        <label>
          Status
          <select
            value={f.status}
            onChange={(e) => set({ status: e.target.value })}
          >
            {ADM_STATUSES.map((st) => (
              <option key={st}>{st}</option>
            ))}
          </select>
        </label>
      </div>

      <h3 className="enq-section">3. Fees</h3>
      <div className="course-form-grid">
        <label>
          Total fee (₹)
          <input
            type="number"
            min="0"
            value={f.totalFee}
            onChange={(e) => set({ totalFee: e.target.value })}
          />
        </label>
        <label>
          Discount (₹)
          <input
            type="number"
            min="0"
            value={f.discount}
            onChange={(e) => set({ discount: e.target.value })}
          />
        </label>
        <label>
          {admission ? "Total amount paid (₹)" : "Amount paid now (₹)"}
          <input
            type="number"
            min="0"
            value={f.feePaid}
            onChange={(e) => set({ feePaid: e.target.value })}
          />
        </label>
        <label>
          Payment mode
          <select
            value={f.paymentMode}
            onChange={(e) => set({ paymentMode: e.target.value })}
          >
            <option value="">Not paid yet</option>
            {ADM_PAYMENT_MODES.map((m) => (
              <option key={m}>{m}</option>
            ))}
          </select>
        </label>
        <label className="wide">
          Notes
          <input
            value={f.notes}
            onChange={(e) => set({ notes: e.target.value })}
            placeholder="Optional"
          />
        </label>
      </div>
      <p className="att-message">
        Balance to pay: <strong>{rupee(Math.max(balance, 0))}</strong>
      </p>

      {formError && <p className="course-form-error">{formError}</p>}
      <div className="course-form-actions">
        <button
          type="button"
          className="course-btn"
          onClick={save}
          disabled={saving}
        >
          {saving
            ? "Saving…"
            : admission
              ? "Update admission"
              : "Save admission"}
        </button>
        <button
          type="button"
          className="course-btn ghost"
          onClick={onCancel}
          disabled={saving}
        >
          Cancel
        </button>
      </div>
    </div>
  );
}

function admissionDetails(a: Admission, enquiryNo: string): [string, string][] {
  const v = (x: string | null | undefined) => x || "—";
  return [
    ["Date of birth", a.dateOfBirth ? fmtDate(a.dateOfBirth) : "—"],
    ["Email", v(a.email)],
    ["Parent / guardian", v(a.guardianName)],
    ["Guardian mobile", v(a.guardianMobile)],
    ["Address", v(a.address)],
    ["Joining date", a.joiningDate ? fmtDate(a.joiningDate) : "—"],
    ["Total fee", rupee(a.totalFee)],
    ["Discount", rupee(a.discount)],
    ["Payment mode", v(a.paymentMode)],
    ["From enquiry", v(enquiryNo)],
    ["Notes", v(a.notes)],
  ];
}

// "2006-12-02" or "2006-12-02T00:00:00.000Z" -> "2006-12-02" (for date inputs)
function toDateInput(value: unknown) {
  const p = getDateParts(value);
  if (!p) return "";
  return `${p.y}-${String(p.m).padStart(2, "0")}-${String(p.d).padStart(2, "0")}`;
}

// Editor for previous admission records (fields come from the data)
function OldAdmissionForm({
  row,
  idKey,
  onSaved,
  onCancel,
}: {
  row: Row;
  idKey: string;
  onSaved: () => void;
  onCancel: () => void;
}) {
  // Skip the key column, created / updated timestamps and nested objects
  const keys = Object.keys(row).filter(
    (k) =>
      k !== idKey &&
      !/created|updated/i.test(k) &&
      (row[k] === null || typeof row[k] !== "object"),
  );

  const kindOf = (k: string) => {
    if (/dob|doj|date/i.test(k)) return "date";
    if (/fee|paid|balance|amount/i.test(k)) return "number";
    return "text";
  };

  const initial = Object.fromEntries(
    keys.map((k) => [
      k,
      kindOf(k) === "date" ? toDateInput(row[k]) : String(row[k] ?? ""),
    ]),
  ) as Record<string, string>;

  const [f, setF] = useState<Record<string, string>>(initial);
  const [saving, setSaving] = useState(false);
  const [formError, setFormError] = useState("");

  // Balance = Course fee - Paid
  const feeKey = keys.find((k) => /fee/i.test(k) && !/paid|balance/i.test(k));
  const paidKey = keys.find((k) => /paid/i.test(k));
  const balanceKey = keys.find((k) => /balance/i.test(k));

  const change = (k: string, value: string) =>
    setF((x) => {
      const next = { ...x, [k]: value };
      if (balanceKey && feeKey && paidKey && (k === feeKey || k === paidKey)) {
        const bal = Number(next[feeKey] || 0) - Number(next[paidKey] || 0);
        next[balanceKey] = Number.isFinite(bal) ? bal.toFixed(2) : "";
      }
      return next;
    });

  const save = async () => {
    // Send only the fields that were changed
    const changes: Record<string, unknown> = {};
    for (const k of keys) {
      if (f[k] === initial[k]) continue;
      const s = f[k].trim();
      if (kindOf(k) === "number") {
        if (s && !Number.isFinite(Number(s)))
          return setFormError(`${toLabel(k)} must be a number.`);
        changes[k] = s ? Number(s) : null;
      } else {
        changes[k] = s || null;
      }
    }
    if (!Object.keys(changes).length)
      return setFormError("Nothing was changed.");

    if (feeKey && paidKey && Number(f[paidKey] || 0) > Number(f[feeKey] || 0))
      return setFormError("Paid amount is more than the course fee.");

    setSaving(true);
    setFormError("");
    try {
      const res = await fetch(
        `/api/enquiries/${encodeURIComponent(String(row[idKey]))}?key=${encodeURIComponent(idKey)}`,
        {
          method: "PUT",
          headers: { "Content-Type": "application/json" },
          body: JSON.stringify(changes),
        },
      );
      const data = await res.json().catch(() => ({}));
      if (!res.ok)
        throw new Error(
          `${data?.error ?? "Could not update the record."} (HTTP ${res.status})`,
        );
      onSaved();
    } catch (e) {
      setFormError((e as Error).message);
      setSaving(false);
    }
  };

  return (
    <div className="card course-form">
      <h2>
        Edit previous admission · {toLabel(idKey)} {String(row[idKey])}
      </h2>
      <div className="course-form-grid">
        {keys.map((k) => {
          const kind = kindOf(k);
          return (
            <label key={k} className={/address/i.test(k) ? "wide" : undefined}>
              {toLabel(k)}
              <input
                type={
                  kind === "number"
                    ? "number"
                    : kind === "date"
                      ? "date"
                      : "text"
                }
                step={kind === "number" ? "0.01" : undefined}
                min={kind === "number" ? "0" : undefined}
                readOnly={k === balanceKey}
                value={f[k]}
                onChange={(e) => change(k, e.target.value)}
              />
            </label>
          );
        })}
      </div>

      {formError && <p className="course-form-error">{formError}</p>}
      <div className="course-form-actions">
        <button
          type="button"
          className="course-btn"
          onClick={save}
          disabled={saving}
        >
          {saving ? "Saving…" : "Update record"}
        </button>
        <button
          type="button"
          className="course-btn ghost"
          onClick={onCancel}
          disabled={saving}
        >
          Cancel
        </button>
      </div>
    </div>
  );
}

// Admissions: add and edit new admissions; previous records can be viewed and edited in a second tab
function AdmissionsView({
  rows,
  loading,
  error,
  onAdded,
  courses,
  enquiries,
  batchOptions,
  oldRecords,
}: {
  rows: Admission[];
  loading: boolean;
  error: string;
  onAdded: () => void;
  courses: Course[];
  enquiries: Enquiry[];
  batchOptions: string[];
  oldRecords: {
    rows: Row[];
    loading: boolean;
    error: string;
    reload: () => void;
  };
}) {
  const [tab, setTab] = useState<"new" | "old">("new");
  const [query, setQuery] = useState("");
  const [showForm, setShowForm] = useState(false);
  const [message, setMessage] = useState("");
  const [openId, setOpenId] = useState<number | null>(null);
  const [editing, setEditing] = useState<Admission | null>(null);
  const [editingOld, setEditingOld] = useState<Row | null>(null);
  const [oldMessage, setOldMessage] = useState("");
  const dateFilter = useDateFilter(rows, (r) => r.admissionDate);

  // Previous records are identified by their Sno / id column
  const oldKeys = oldRecords.rows.length ? Object.keys(oldRecords.rows[0]) : [];
  const oldIdKey =
    oldKeys.find((k) => /^(id|sno)$/i.test(k)) ?? oldKeys[0] ?? "id";

  const tabs = (
    <div className="att-tabs">
      {(
        [
          ["new", "New admissions"],
          ["old", "Previous records"],
        ] as const
      ).map(([key, label]) => (
        <button
          key={key}
          type="button"
          className={`course-btn ${tab === key ? "" : "ghost"}`}
          onClick={() => setTab(key)}
        >
          {label}
        </button>
      ))}
    </div>
  );

  if (tab === "old") {
    const oldReady = !oldRecords.loading && !oldRecords.error;
    const newReady = !loading && !error;
    const count = (n: number, ready: boolean, failed: string) =>
      failed ? "—" : ready ? String(n) : "…";

    const oldStats = [
      {
        label: "Previous admissions",
        value: count(oldRecords.rows.length, oldReady, oldRecords.error),
        sub: "From earlier records",
        icon: UserRoundPlus,
        tone: "mint",
      },
      {
        label: "New admissions",
        value: count(rows.length, newReady, error),
        sub: "Added in this system",
        icon: UserRoundPlus,
        tone: "blue",
      },
      {
        label: "Total admissions",
        value: count(
          oldRecords.rows.length + rows.length,
          oldReady && newReady,
          oldRecords.error || error,
        ),
        sub: "Previous + new",
        icon: Users,
        tone: "peach",
      },
    ];

    return (
      <RecordsView
        eyebrow="PREVIOUS RECORDS"
        title="Admissions"
        noun="admissions"
        emptyText="No admissions found."
        rows={oldRecords.rows}
        loading={oldRecords.loading}
        error={oldRecords.error}
        idKey={oldIdKey}
        onEdit={(r) => {
          setEditingOld(r);
          setOldMessage("");
        }}
        extra={
          <>
            {tabs}
            {oldMessage && <p className="att-message">{oldMessage}</p>}
            {editingOld && (
              <OldAdmissionForm
                key={String(editingOld[oldIdKey])}
                row={editingOld}
                idKey={oldIdKey}
                onCancel={() => setEditingOld(null)}
                onSaved={() => {
                  setEditingOld(null);
                  setOldMessage("Previous admission record updated.");
                  oldRecords.reload();
                }}
              />
            )}
            <div className="metrics-grid">
              {oldStats.map(({ label, value, sub, icon: Icon, tone }) => (
                <article className="metric-card" key={label}>
                  <div className="metric-top">
                    <div className={`metric-icon ${tone}`}>
                      <Icon size={19} />
                    </div>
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
          </>
        }
      />
    );
  }

  const q = query.toLowerCase();
  const filtered = rows.filter(
    (r) =>
      (!q ||
        r.studentName.toLowerCase().includes(q) ||
        r.mobile.includes(q) ||
        r.admissionNo.toLowerCase().includes(q) ||
        r.courseName.toLowerCase().includes(q)) &&
      dateFilter.matches(r),
  );

  const month = todayStr().slice(0, 7);
  const show = (text: string) => (loading ? "…" : error ? "—" : text);
  const stats = [
    {
      label: "Total admissions",
      value: show(String(rows.length)),
      sub: "All time",
      icon: UserRoundPlus,
      tone: "mint",
    },
    {
      label: "This month",
      value: show(
        String(rows.filter((r) => r.admissionDate.startsWith(month)).length),
      ),
      sub: `${MONTH_NAMES[Number(month.slice(5)) - 1]} ${month.slice(0, 4)}`,
      icon: CalendarDays,
      tone: "blue",
    },
    {
      label: "Fees collected",
      value: show(rupee(rows.reduce((sum, r) => sum + r.feePaid, 0))),
      sub: "From new admissions",
      icon: Wallet,
      tone: "peach",
    },
    {
      label: "Balance due",
      value: show(rupee(rows.reduce((sum, r) => sum + r.balance, 0))),
      sub: "Still to collect",
      icon: CreditCard,
      tone: "lavender",
    },
  ];

  const statusClass = (st: string) =>
    st === "Completed"
      ? "status status-completed"
      : st === "Dropped"
        ? "att-pill att-Absent"
        : "status status-active";

  return (
    <div className="module-view">
      <div className="eyebrow">
        <span /> ADMISSION RECORDS
      </div>
      <h1>
        Admissions<span className="heading-dot">.</span>
      </h1>
      <p className="module-intro">
        {loading
          ? "Loading…"
          : `${filtered.length} of ${rows.length} admissions shown.`}
      </p>

      {tabs}

      <div className="metrics-grid">
        {stats.map(({ label, value, sub, icon: Icon, tone }) => (
          <article className="metric-card" key={label}>
            <div className="metric-top">
              <div className={`metric-icon ${tone}`}>
                <Icon size={19} />
              </div>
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

      <div className="table-toolbar">
        <div className="search-box">
          <Search size={16} />
          <input
            placeholder="Search by name, mobile, number or course"
            value={query}
            onChange={(e) => setQuery(e.target.value)}
          />
        </div>
        {dateFilter.controls}
        <button
          type="button"
          className="course-btn"
          onClick={() => {
            setEditing(null);
            setShowForm((v) => !v);
            setMessage("");
          }}
        >
          {showForm ? "Close" : "+ Add admission"}
        </button>
      </div>

      {message && <p className="att-message">{message}</p>}

      {(showForm || editing) && (
        <AdmissionForm
          key={editing?.id ?? "new"}
          admission={editing ?? undefined}
          courses={courses}
          enquiries={enquiries}
          batchOptions={batchOptions}
          onCancel={() => {
            setShowForm(false);
            setEditing(null);
          }}
          onSaved={(no) => {
            setMessage(
              no
                ? `Admission ${no} ${editing ? "updated" : "saved"}.`
                : editing
                  ? "Admission updated."
                  : "Admission saved.",
            );
            setShowForm(false);
            setEditing(null);
            onAdded();
          }}
        />
      )}

      <div className="card table-card">
        <table className="data-table">
          <thead>
            <tr>
              <th>Admission no.</th>
              <th>Date</th>
              <th>Student</th>
              <th>Mobile</th>
              <th>Course</th>
              <th>Batch</th>
              <th>Total fee</th>
              <th>Paid</th>
              <th>Balance</th>
              <th>Status</th>
              <th />
            </tr>
          </thead>
          <tbody>
            {error && (
              <tr>
                <td colSpan={11} className="empty">
                  {error}
                </td>
              </tr>
            )}
            {!error && !loading && filtered.length === 0 && (
              <tr>
                <td colSpan={11} className="empty">
                  No new admissions yet. Use “+ Add admission” to add the first
                  one.
                </td>
              </tr>
            )}
            {filtered.map((r) => (
              <Fragment key={r.id}>
                <tr>
                  <td style={{ whiteSpace: "nowrap" }}>{r.admissionNo}</td>
                  <td style={{ whiteSpace: "nowrap" }}>
                    {fmtDate(r.admissionDate)}
                  </td>
                  <td>
                    <strong>{r.studentName}</strong>
                  </td>
                  <td style={{ whiteSpace: "nowrap" }}>{r.mobile}</td>
                  <td>{r.courseName}</td>
                  <td>{r.batchTiming ?? "—"}</td>
                  <td>{rupee(r.totalFee - r.discount)}</td>
                  <td>{rupee(r.feePaid)}</td>
                  <td>{rupee(r.balance)}</td>
                  <td>
                    <span className={statusClass(r.status)}>{r.status}</span>
                  </td>
                  <td>
                    <div className="att-actions">
                      <button
                        type="button"
                        className="course-btn ghost enq-view-btn"
                        onClick={() =>
                          setOpenId((id) => (id === r.id ? null : r.id))
                        }
                      >
                        {openId === r.id ? "Hide" : "View"}
                      </button>
                      <button
                        type="button"
                        className="course-btn ghost enq-view-btn"
                        onClick={() => {
                          setShowForm(false);
                          setEditing(r);
                          setMessage("");
                          window.scrollTo({ top: 0, behavior: "smooth" });
                        }}
                      >
                        Edit
                      </button>
                    </div>
                  </td>
                </tr>
                {openId === r.id && (
                  <tr>
                    <td colSpan={11}>
                      <div className="enq-details">
                        {admissionDetails(
                          r,
                          enquiries.find((e) => e.id === r.enquiryId)
                            ?.enquiryNo ?? "",
                        ).map(([label, value]) => (
                          <div key={label}>
                            <span>{label}</span>
                            <strong>{value}</strong>
                          </div>
                        ))}
                      </div>
                    </td>
                  </tr>
                )}
              </Fragment>
            ))}
          </tbody>
        </table>
      </div>
    </div>
  );
}

// ============================================================
// BATCHES & SCHEDULE: system timetable (8 PCs per time slot) + batch list
// ============================================================

const SYSTEM_COUNT = 8;

// "10:00 AM-11:00 AM" -> minutes from midnight, used to sort slots
function startMinutes(timing: string) {
  const m = /(\d{1,2})(?::(\d{2}))?\s*(AM|PM)/i.exec(timing);
  if (!m) return 99999;
  let h = Number(m[1]) % 12;
  if (m[3].toUpperCase() === "PM") h += 12;
  return h * 60 + Number(m[2] ?? 0);
}

type BatchTab = "timetable" | "batches";

function BatchTabs({
  tab,
  setTab,
}: {
  tab: BatchTab;
  setTab: (t: BatchTab) => void;
}) {
  return (
    <div className="att-tabs">
      {(
        [
          ["timetable", "System timetable"],
          ["batches", "Batch list"],
        ] as const
      ).map(([key, label]) => (
        <button
          key={key}
          type="button"
          className={`course-btn ${tab === key ? "" : "ghost"}`}
          onClick={() => setTab(key)}
        >
          {label}
        </button>
      ))}
    </div>
  );
}

// Put a slot's students on the PCs: saved PC numbers first, the rest by name
function seatSlot(list: Student[]) {
  const sorted = [...list].sort((a, b) => a.name.localeCompare(b.name));
  const seats: (Student | null)[] = Array(SYSTEM_COUNT).fill(null);
  const rest: Student[] = [];
  sorted.forEach((s) => {
    const n = s.systemNo ?? 0;
    if (n >= 1 && n <= SYSTEM_COUNT && !seats[n - 1]) seats[n - 1] = s;
    else rest.push(s);
  });
  const overflow: Student[] = [];
  rest.forEach((s) => {
    const i = seats.indexOf(null);
    if (i === -1) overflow.push(s);
    else seats[i] = s;
  });
  return { seats, overflow };
}

type SlotDraft = Record<
  number,
  {
    facultyId: string | number | readonly string[] | undefined;
    systemNo: string;
    batchTiming: string;
  }
>;

// Timetable: which student sits at which system (PC) in each time slot.
// View shows the slot's details, Edit changes PC / timing, Update saves.
// NOTE: update your SlotDraft type (wherever it is defined) to:
//
// type SlotDraft = Record<
//   string,
//   { systemNo: string; batchTiming: string; facultyId: string }
// >;
//
// Your PUT /api/students/:id must also accept `facultyId`.

function ScheduleView({
  students,
  loading,
  error,
  tab,
  setTab,
  onChanged,
}: {
  students: Student[];
  loading: boolean;
  error: string;
  tab: BatchTab;
  setTab: (t: BatchTab) => void;
  onChanged: () => void;
}) {
  const [query, setQuery] = useState("");
  const [openSlot, setOpenSlot] = useState<string | null>(null);
  const [editSlot, setEditSlot] = useState<string | null>(null);
  const [draft, setDraft] = useState<SlotDraft>({});
  const [saving, setSaving] = useState(false);
  const [message, setMessage] = useState("");

  const faculty = useFaculty();
  const facultyName = (s: Student) =>
    faculty.loading
      ? "…"
      : faculty.error
        ? "Faculty unavailable"
        : (faculty.rows.find((f) => f.id === s.facultyId)?.name ??
          "No faculty");

  // Completed students are not scheduled
  const active = students.filter((s) => s.syllabusStatus !== "Completed");

  const slotMap = new Map<string, Student[]>();
  active.forEach((s) => {
    const timing = s.batchTiming?.trim() || "Unassigned";
    slotMap.set(timing, [...(slotMap.get(timing) ?? []), s]);
  });

  const slots = [...slotMap.entries()]
    .map(([timing, list]) => {
      const { seats, overflow } = seatSlot(list);
      return { timing, seats, overflow, total: list.length };
    })
    .sort((a, b) => startMinutes(a.timing) - startMinutes(b.timing));

  const slotNames = slots
    .map((s) => s.timing)
    .filter((t) => t !== "Unassigned");

  const q = query.toLowerCase();
  const matches = (s: Student) =>
    !q ||
    s.name.toLowerCase().includes(q) ||
    s.course.toLowerCase().includes(q) ||
    facultyName(s).toLowerCase().includes(q);
  const filtered = slots.filter(
    (sl) =>
      !q ||
      sl.timing.toLowerCase().includes(q) ||
      [...sl.seats, ...sl.overflow].some((s) => s && matches(s)),
  );

  const overCapacity = slots.filter((s) => s.overflow.length > 0).length;

  const startEdit = (sl: (typeof slots)[number]) => {
    const next: SlotDraft = {};
    sl.seats.forEach((s, i) => {
      if (s)
        next[s.id] = {
          systemNo: String(i + 1),
          batchTiming: s.batchTiming ?? "",
          facultyId: s.facultyId ? String(s.facultyId) : "",
        };
    });
    sl.overflow.forEach((s) => {
      next[s.id] = {
        systemNo: "",
        batchTiming: s.batchTiming ?? "",
        facultyId: s.facultyId ? String(s.facultyId) : "",
      };
    });
    setDraft(next);
    setEditSlot(sl.timing);
    setOpenSlot(null);
    setMessage("");
  };

  const cancelEdit = () => {
    setEditSlot(null);
    setDraft({});
  };

  const updateSlot = async (sl: (typeof slots)[number]) => {
    const all = [...sl.seats.filter((s): s is Student => !!s), ...sl.overflow];

    // A PC can only hold one student in a slot
    const used = new Map<string, string>();
    for (const s of all) {
      const d = draft[s.id];
      if (!d || !d.systemNo || d.batchTiming.trim() !== (s.batchTiming ?? ""))
        continue; // moving to another slot is checked there
      const other = used.get(d.systemNo);
      if (other) {
        setMessage(`PC ${d.systemNo} is given to both ${other} and ${s.name}.`);
        return;
      }
      used.set(d.systemNo, s.name);
    }

    const changes = all
      .map((s) => {
        const d = draft[s.id];
        const oldPc = String(
          sl.seats.findIndex((x) => x?.id === s.id) + 1 || "",
        );
        const oldFaculty = s.facultyId ? String(s.facultyId) : "";
        const timing = d.batchTiming.trim();
        const changed =
          d.systemNo !== (oldPc === "0" ? "" : oldPc) ||
          timing !== (s.batchTiming ?? "") ||
          d.facultyId !== oldFaculty;
        return changed
          ? {
              id: s.id,
              systemNo: d.systemNo ? Number(d.systemNo) : null,
              batchTiming: timing,
              facultyId: d.facultyId || null, // use Number(d.facultyId) if your ids are numbers
            }
          : null;
      })
      .filter((c): c is NonNullable<typeof c> => c !== null);

    if (!changes.length) {
      setMessage("Nothing was changed.");
      return;
    }
    if (changes.some((c) => !c.batchTiming)) {
      setMessage("Batch timing cannot be empty.");
      return;
    }

    setSaving(true);
    setMessage("");
    try {
      for (const c of changes) {
        const res = await fetch(`/api/students/${c.id}`, {
          method: "PUT",
          headers: { "Content-Type": "application/json" },
          body: JSON.stringify({
            systemNo: c.systemNo,
            batchTiming: c.batchTiming,
            facultyId: c.facultyId,
          }),
        });
        const data = await res.json().catch(() => ({}));
        if (!res.ok)
          throw new Error(
            `${data?.error ?? "Could not update the timetable."} (HTTP ${res.status})`,
          );
      }
      setMessage(`Updated ${changes.length} student(s) in ${sl.timing}.`);
      cancelEdit();
      onChanged();
    } catch (e) {
      setMessage((e as Error).message);
    } finally {
      setSaving(false);
    }
  };

  const colCount = SYSTEM_COUNT + 3;

  return (
    <div className="module-view">
      <div className="eyebrow">
        <span /> BATCH DETAILS
      </div>
      <h1>
        Batches &amp; Schedule<span className="heading-dot">.</span>
      </h1>
      <p className="module-intro">
        {loading
          ? "Loading…"
          : `${SYSTEM_COUNT} systems · ${slots.length} time slots · ${active.length} active students${
              overCapacity ? ` · ${overCapacity} slot(s) over capacity` : ""
            }.`}
      </p>

      <BatchTabs tab={tab} setTab={setTab} />

      <div className="table-toolbar">
        <div className="search-box">
          <Search size={16} />
          <input
            placeholder="Search by student, course, faculty or timing"
            value={query}
            onChange={(e) => setQuery(e.target.value)}
          />
        </div>
      </div>

      {message && <p className="att-message">{message}</p>}

      <datalist id="slot-names">
        {slotNames.map((t) => (
          <option key={t} value={t} />
        ))}
      </datalist>

      <div className="card table-card">
        <table className="data-table">
          <thead>
            <tr>
              <th>Time slot</th>
              {Array.from({ length: SYSTEM_COUNT }, (_, i) => (
                <th key={i}>PC {i + 1}</th>
              ))}
              <th>Students</th>
              <th />
            </tr>
          </thead>
          <tbody>
            {error && (
              <tr>
                <td colSpan={colCount} className="empty">
                  {error}
                </td>
              </tr>
            )}
            {!error && !loading && filtered.length === 0 && (
              <tr>
                <td colSpan={colCount} className="empty">
                  No schedule found.
                </td>
              </tr>
            )}
            {filtered.map((sl) => {
              const editing = editSlot === sl.timing;
              const members = [
                ...sl.seats.filter((s): s is Student => !!s),
                ...sl.overflow,
              ];
              return (
                <Fragment key={sl.timing}>
                  <tr>
                    <td>
                      <strong>{sl.timing}</strong>
                    </td>
                    {sl.seats.map((s, i) => (
                      <td
                        key={i}
                        style={
                          q && s && matches(s)
                            ? { background: "#eaf0e7" }
                            : undefined
                        }
                      >
                        {s ? (
                          <>
                            <strong>{s.name}</strong>
                            <div style={{ fontSize: 12, opacity: 0.7 }}>
                              {s.course}
                            </div>
                            <div style={{ fontSize: 12, fontWeight: 600 }}>
                              {facultyName(s)}
                            </div>
                          </>
                        ) : (
                          <span style={{ opacity: 0.4 }}>Free</span>
                        )}
                      </td>
                    ))}
                    <td>
                      <span
                        className={
                          sl.overflow.length
                            ? "att-pill att-Absent"
                            : "status status-active"
                        }
                      >
                        {sl.total} / {SYSTEM_COUNT}
                      </span>
                    </td>
                    <td>
                      <div className="att-actions">
                        {editing ? (
                          <>
                            <button
                              type="button"
                              className="course-btn enq-view-btn"
                              disabled={saving}
                              onClick={() => updateSlot(sl)}
                            >
                              {saving ? "Saving…" : "Update"}
                            </button>
                            <button
                              type="button"
                              className="course-btn ghost enq-view-btn"
                              disabled={saving}
                              onClick={cancelEdit}
                            >
                              Cancel
                            </button>
                          </>
                        ) : (
                          <>
                            <button
                              type="button"
                              className="course-btn ghost enq-view-btn"
                              onClick={() => {
                                setOpenSlot((t) =>
                                  t === sl.timing ? null : sl.timing,
                                );
                                cancelEdit();
                              }}
                            >
                              {openSlot === sl.timing ? "Hide" : "View"}
                            </button>
                            <button
                              type="button"
                              className="course-btn ghost enq-view-btn"
                              onClick={() => startEdit(sl)}
                            >
                              Edit
                            </button>
                          </>
                        )}
                      </div>
                    </td>
                  </tr>

                  {sl.overflow.length > 0 && !editing && (
                    <tr>
                      <td colSpan={colCount}>
                        <strong>Over capacity – needs another slot:</strong>{" "}
                        {sl.overflow
                          .map(
                            (s) => `${s.name} (${s.course}, ${facultyName(s)})`,
                          )
                          .join(", ")}
                      </td>
                    </tr>
                  )}

                  {openSlot === sl.timing && !editing && (
                    <tr>
                      <td colSpan={colCount}>
                        <table className="data-table">
                          <thead>
                            <tr>
                              <th>Student</th>
                              <th>Course</th>
                              <th>Faculty</th>
                              <th>System</th>
                              <th>Syllabus status</th>
                              <th>Tests</th>
                              <th>Added on</th>
                            </tr>
                          </thead>
                          <tbody>
                            {members.map((s) => {
                              const pc = sl.seats.findIndex(
                                (x) => x?.id === s.id,
                              );
                              return (
                                <tr key={s.id}>
                                  <td>
                                    <strong>{s.name}</strong>
                                  </td>
                                  <td>{s.course}</td>
                                  <td>{facultyName(s)}</td>
                                  <td>
                                    {pc >= 0 ? `PC ${pc + 1}` : "No system"}
                                  </td>
                                  <td>{s.syllabusStatus ?? "—"}</td>
                                  <td>{s.testsConducted ?? "—"}</td>
                                  <td>
                                    {new Date(s.createdAt).toLocaleDateString(
                                      "en-IN",
                                    )}
                                  </td>
                                </tr>
                              );
                            })}
                          </tbody>
                        </table>
                      </td>
                    </tr>
                  )}

                  {editing && (
                    <tr>
                      <td colSpan={colCount}>
                        <table className="data-table">
                          <thead>
                            <tr>
                              <th>Student</th>
                              <th>Course</th>
                              <th>Faculty</th>
                              <th>System</th>
                              <th>Batch timing</th>
                            </tr>
                          </thead>
                          <tbody>
                            {members.map((s) => {
                              const d = draft[s.id];
                              if (!d) return null;
                              return (
                                <tr key={s.id}>
                                  <td>
                                    <strong>{s.name}</strong>
                                  </td>
                                  <td>{s.course}</td>
                                  <td>
                                    <select
                                      aria-label={`Faculty for ${s.name}`}
                                      value={d.facultyId}
                                      disabled={
                                        faculty.loading || !!faculty.error
                                      }
                                      onChange={(e) =>
                                        setDraft((x) => ({
                                          ...x,
                                          [s.id]: {
                                            ...x[s.id],
                                            facultyId: e.target.value,
                                          },
                                        }))
                                      }
                                    >
                                      <option value="">No faculty</option>
                                      {faculty.rows.map((f) => (
                                        <option key={f.id} value={String(f.id)}>
                                          {f.name}
                                        </option>
                                      ))}
                                    </select>
                                  </td>
                                  <td>
                                    <select
                                      aria-label={`System for ${s.name}`}
                                      value={d.systemNo}
                                      onChange={(e) =>
                                        setDraft((x) => ({
                                          ...x,
                                          [s.id]: {
                                            ...x[s.id],
                                            systemNo: e.target.value,
                                          },
                                        }))
                                      }
                                    >
                                      <option value="">No system</option>
                                      {Array.from(
                                        { length: SYSTEM_COUNT },
                                        (_, i) => (
                                          <option key={i} value={String(i + 1)}>
                                            PC {i + 1}
                                          </option>
                                        ),
                                      )}
                                    </select>
                                  </td>
                                  <td>
                                    <input
                                      list="slot-names"
                                      aria-label={`Batch timing for ${s.name}`}
                                      value={d.batchTiming}
                                      onChange={(e) =>
                                        setDraft((x) => ({
                                          ...x,
                                          [s.id]: {
                                            ...x[s.id],
                                            batchTiming: e.target.value,
                                          },
                                        }))
                                      }
                                    />
                                  </td>
                                </tr>
                              );
                            })}
                          </tbody>
                        </table>
                      </td>
                    </tr>
                  )}
                </Fragment>
              );
            })}
          </tbody>
        </table>
      </div>
      <p className="att-message">
        Click Edit to change a student&apos;s faculty, PC or time slot, then
        Update to save. Completed students are not scheduled.
      </p>
    </div>
  );
}
// The batch list, worked out from the student records
function BatchListView({
  students,
  loading,
  error,
  tab,
  setTab,
}: {
  students: Student[];
  loading: boolean;
  error: string;
  tab: BatchTab;
  setTab: (t: BatchTab) => void;
}) {
  const [query, setQuery] = useState("");

  const grouped = new Map<string, Student[]>();
  students.forEach((s) => {
    const timing = s.batchTiming?.trim() || "Unassigned";
    grouped.set(timing, [...(grouped.get(timing) ?? []), s]);
  });

  const batchList = [...grouped.entries()]
    .map(([timing, list]) => {
      const completed = list.filter(
        (s) => s.syllabusStatus === "Completed",
      ).length;
      const latest = list
        .map((s) => new Date(s.createdAt).getTime())
        .filter((t) => !Number.isNaN(t))
        .sort((a, b) => b - a)[0];
      return {
        timing,
        total: list.length,
        active: list.length - completed,
        completed,
        courses: Array.from(new Set(list.map((s) => s.course).filter(Boolean))),
        tests: list.reduce((sum, s) => sum + (s.testsConducted ?? 0), 0),
        latest: latest ? new Date(latest).toLocaleDateString("en-IN") : "—",
      };
    })
    .sort((a, b) => b.total - a.total);

  const q = query.toLowerCase();
  const filtered = batchList.filter(
    (b) =>
      b.timing.toLowerCase().includes(q) ||
      b.courses.some((c) => c.toLowerCase().includes(q)),
  );

  return (
    <div className="module-view">
      <div className="eyebrow">
        <span /> BATCH DETAILS
      </div>
      <h1>
        Batches &amp; Schedule<span className="heading-dot">.</span>
      </h1>
      <p className="module-intro">
        {loading
          ? "Loading…"
          : `${filtered.length} of ${batchList.length} batches shown.`}
      </p>

      <BatchTabs tab={tab} setTab={setTab} />

      <div className="table-toolbar">
        <div className="search-box">
          <Search size={16} />
          <input
            placeholder="Search by timing or course"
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
              <th>Batch timing</th>
              <th>Courses</th>
              <th>Students</th>
              <th>Active</th>
              <th>Completed</th>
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
                  No batches found.
                </td>
              </tr>
            )}
            {filtered.map((b, i) => (
              <tr key={b.timing}>
                <td>{i + 1}</td>
                <td>
                  <strong>{b.timing}</strong>
                </td>
                <td>{b.courses.length ? b.courses.join(", ") : "—"}</td>
                <td>{b.total}</td>
                <td>{b.active}</td>
                <td>{b.completed}</td>
                <td>{b.tests}</td>
                <td>{b.latest}</td>
              </tr>
            ))}
          </tbody>
        </table>
      </div>
    </div>
  );
}

// Batches & Schedule page: system timetable (default) + batch list
function BatchesView({
  students,
  loading,
  error,
  onChanged,
}: {
  students: Student[];
  loading: boolean;
  error: string;
  onChanged: () => void;
}) {
  const [tab, setTab] = useState<BatchTab>("timetable");

  return tab === "timetable" ? (
    <ScheduleView
      students={students}
      loading={loading}
      error={error}
      tab={tab}
      setTab={setTab}
      onChanged={onChanged}
    />
  ) : (
    <BatchListView
      students={students}
      loading={loading}
      error={error}
      tab={tab}
      setTab={setTab}
    />
  );
}

function toNumber(value: unknown) {
  const n = Number(String(value ?? "").replace(/[^0-9.-]/g, ""));
  return Number.isFinite(n) ? n : 0;
}

const rupee = (n: number) => `₹${n.toLocaleString("en-IN")}`;

// Paid / remaining totals from the previous admission records (columns found by name).
// Returns null when rows exist but the paid/remaining columns can't be found.
function oldFeeTotals(rows: Row[]) {
  if (!rows.length) return { paid: 0, remaining: 0 };
  const keys = Object.keys(rows[0]);
  const paidKey =
    keys.find(
      (k) =>
        /paid|received|collected/i.test(k) &&
        !/unpaid|remain|balance|due|pending/i.test(k),
    ) ?? null;
  const remainingKey =
    keys.find((k) => /remain|balance|pending|due|unpaid/i.test(k)) ?? null;
  const totalKey =
    keys.find(
      (k) =>
        /total|course.?fee|^fees?$|fee.?amount/i.test(k) &&
        k !== paidKey &&
        k !== remainingKey,
    ) ?? null;

  if (!paidKey || (!remainingKey && !totalKey)) return null;

  let paid = 0;
  let remaining = 0;
  rows.forEach((row) => {
    const p = toNumber(row[paidKey]);
    paid += p;
    remaining += remainingKey
      ? toNumber(row[remainingKey])
      : Math.max(toNumber(row[totalKey!]) - p, 0);
  });
  return { paid, remaining };
}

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
        !/unpaid|remain|balance|due|pending/i.test(k),
    ) ?? null;
  const remainingKey =
    keys.find((k) => /remain|balance|pending|due|unpaid/i.test(k)) ?? null;
  const totalKey =
    keys.find(
      (k) =>
        /total|course.?fee|^fees?$|fee.?amount/i.test(k) &&
        k !== paidKey &&
        k !== remainingKey,
    ) ?? null;

  const canCompute = !!paidKey && (!!remainingKey || !!totalKey);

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
    (r) => !q || r.name.toLowerCase().includes(q) || r.id.includes(q),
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
      <p className="module-intro">
        {" "}
        {detail?.description ?? "Manage your Edu360 records."}
      </p>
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
          {detail?.features?.length ? (
            detail.features.map((feature) => (
              <div key={feature}>
                <span>✓</span>
                {feature}
              </div>
            ))
          ) : (
            <div>No features available yet.</div>
          )}
        </div>
        <div className="module-note">
          <CircleHelp size={22} />
          <span>
            This is a preview. Records, actions, permissions, and integrations
            have not been configured.
          </span>
        </div>
      </div>
    </div>
  );
}
// ============================================================
// FACULTY: add form + all faculty with photos, on one page
// ============================================================

type Faculty = {
  id: number;
  name: string;
  designation: string | null;
  subject: string | null;
  mobile: string | null;
  email: string | null;
  experience: string | null;
  joiningDate: string | null;
  photoUrl: string | null;
  createdAt: string;
};

function useFaculty() {
  const [rows, setRows] = useState<Faculty[]>([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState("");
  const [version, setVersion] = useState(0);

  useEffect(() => {
    fetch("/api/faculty")
      .then((r) => {
        if (!r.ok) throw new Error();
        return r.json();
      })
      .then((data) => {
        setRows(data);
        setError("");
      })
      .catch(() => setError("Could not load faculty."))
      .finally(() => setLoading(false));
  }, [version]);

  return { rows, loading, error, reload: () => setVersion((v) => v + 1) };
}

// Shrinks a photo to max 320px and returns a small JPEG data URL
function photoToDataUrl(file: File, max = 320): Promise<string> {
  return new Promise((resolve, reject) => {
    const url = URL.createObjectURL(file);
    const img = new window.Image(); // window.Image, because "Image" is next/image here
    img.onload = () => {
      const scale = Math.min(1, max / Math.max(img.width, img.height));
      const c = document.createElement("canvas");
      c.width = Math.round(img.width * scale);
      c.height = Math.round(img.height * scale);
      c.getContext("2d")!.drawImage(img, 0, 0, c.width, c.height);
      URL.revokeObjectURL(url);
      resolve(c.toDataURL("image/jpeg", 0.8));
    };
    img.onerror = () => {
      URL.revokeObjectURL(url);
      reject(new Error("Could not read the image."));
    };
    img.src = url;
  });
}

const emptyFaculty = {
  name: "",
  designation: "",
  subject: "",
  mobile: "",
  email: "",
  experience: "",
  joiningDate: "",
  photoUrl: "",
};

function FacultyView({
  rows,
  loading,
  error,
  onChanged,
  students,
}: {
  rows: Faculty[];
  loading: boolean;
  error: string;
  onChanged: () => void;
  students: Student[]; // NEW: used to count each faculty's classes
}) {
  const [f, setF] = useState(emptyFaculty);
  const [editingId, setEditingId] = useState<number | null>(null);
  const [query, setQuery] = useState("");
  const [saving, setSaving] = useState(false);
  const [formError, setFormError] = useState("");
  const [message, setMessage] = useState("");

  // NEW: week selector + attendance for that week
  const [weekOffset, setWeekOffset] = useState(0);
  const week = weekRange(weekOffset);
  const weekAtt = useWeekAttendance(week.start, week.end);

  // NEW: per faculty -> assigned students, and days with a class this week
  // (a "class" = a day on which at least one assigned student was Present/Late)
  const weekStats = (facultyId: number) => {
    const ids = new Set(
      students.filter((s) => s.facultyId === facultyId).map((s) => s.id),
    );
    const days = new Set(
      weekAtt.records
        .filter(
          (r) =>
            ids.has(r.studentId) &&
            (r.status === "Present" || r.status === "Late"),
        )
        .map((r) => r.date),
    );
    return { students: ids.size, classes: days.size };
  };

  const set = (patch: Partial<typeof emptyFaculty>) =>
    setF((x) => ({ ...x, ...patch }));
  const text = (v: string) => v.trim() || null;

  const resetForm = () => {
    setF(emptyFaculty);
    setEditingId(null);
    setFormError("");
  };

  const onPhoto = async (file?: File) => {
    if (!file) return;
    if (!file.type.startsWith("image/"))
      return setFormError("Please choose an image file.");
    try {
      set({ photoUrl: await photoToDataUrl(file) });
      setFormError("");
    } catch (e) {
      setFormError((e as Error).message);
    }
  };

  const save = async () => {
    if (!f.name.trim()) return setFormError("Enter the faculty name.");
    if (f.mobile && !/^\d{10}$/.test(f.mobile))
      return setFormError("Mobile number must be exactly 10 digits.");

    setSaving(true);
    setFormError("");
    try {
      const res = await fetch(
        editingId ? `/api/faculty/${editingId}` : "/api/faculty",
        {
          method: editingId ? "PUT" : "POST",
          headers: { "Content-Type": "application/json" },
          body: JSON.stringify({
            name: f.name.trim(),
            designation: text(f.designation),
            subject: text(f.subject),
            mobile: text(f.mobile),
            email: text(f.email),
            experience: text(f.experience),
            joiningDate: text(f.joiningDate),
            photoUrl: f.photoUrl || null,
          }),
        },
      );
      const data = await res.json().catch(() => ({}));
      if (!res.ok)
        throw new Error(
          `${data?.error ?? "Could not save the faculty."} (HTTP ${res.status})`,
        );
      setMessage(editingId ? "Faculty updated." : "Faculty added.");
      resetForm();
      onChanged();
    } catch (e) {
      setFormError((e as Error).message);
    } finally {
      setSaving(false);
    }
  };

  const startEdit = (x: Faculty) => {
    setEditingId(x.id);
    setF({
      name: x.name,
      designation: x.designation ?? "",
      subject: x.subject ?? "",
      mobile: x.mobile ?? "",
      email: x.email ?? "",
      experience: x.experience ?? "",
      joiningDate: x.joiningDate ? toDateInput(x.joiningDate) : "",
      photoUrl: x.photoUrl ?? "",
    });
    setFormError("");
    setMessage("");
    window.scrollTo({ top: 0, behavior: "smooth" });
  };

  const remove = async (x: Faculty) => {
    if (!window.confirm(`Delete ${x.name}? This cannot be undone.`)) return;
    try {
      await deleteRecord(
        `/api/faculty/${x.id}`,
        "Could not delete the faculty.",
      );
      if (editingId === x.id) resetForm();
      setMessage(`${x.name} deleted.`);
      onChanged();
    } catch (e) {
      setMessage((e as Error).message);
    }
  };

  const q = query.toLowerCase();
  const filtered = rows.filter(
    (x) =>
      !q ||
      x.name.toLowerCase().includes(q) ||
      (x.subject ?? "").toLowerCase().includes(q) ||
      (x.designation ?? "").toLowerCase().includes(q) ||
      (x.mobile ?? "").includes(q),
  );

  return (
    <div className="module-view">
      <div className="eyebrow">
        <span /> FACULTY RECORDS
      </div>
      <h1>
        Faculty<span className="heading-dot">.</span>
      </h1>
      <p className="module-intro">
        {loading
          ? "Loading…"
          : `${filtered.length} of ${rows.length} faculty shown.`}
      </p>

      {/* ---------- Add / edit form (always visible) ---------- */}
      <div className="card course-form">
        <h2>{editingId ? `Edit ${f.name || "faculty"}` : "Add new faculty"}</h2>

        <div className="fac-photo-row">
          <div className="fac-photo-wrap">
            <StudentPhoto name={f.name || "Faculty"} url={f.photoUrl} />
          </div>
          <div className="att-actions">
            <label className="course-btn ghost" style={{ cursor: "pointer" }}>
              {f.photoUrl ? "Change photo" : "Upload photo"}
              <input
                type="file"
                accept="image/*"
                hidden
                onChange={(e) => {
                  onPhoto(e.target.files?.[0]);
                  e.target.value = "";
                }}
              />
            </label>
            {f.photoUrl && (
              <button
                type="button"
                className="course-btn ghost"
                onClick={() => set({ photoUrl: "" })}
              >
                Remove
              </button>
            )}
          </div>
        </div>

        <div className="course-form-grid">
          <label>
            Faculty name *
            <input
              value={f.name}
              onChange={(e) => set({ name: e.target.value })}
            />
          </label>
          <label>
            Designation
            <input
              value={f.designation}
              onChange={(e) => set({ designation: e.target.value })}
              placeholder="Senior Trainer"
            />
          </label>
          <label>
            Subject / Course handled
            <input
              value={f.subject}
              onChange={(e) => set({ subject: e.target.value })}
              placeholder="3D Animation"
            />
          </label>
          <label>
            Mobile number
            <input
              type="tel"
              inputMode="numeric"
              maxLength={10}
              placeholder="10-digit number"
              value={f.mobile}
              onChange={(e) =>
                set({ mobile: e.target.value.replace(/\D/g, "").slice(0, 10) })
              }
            />
          </label>
          <label>
            Email ID
            <input
              type="email"
              value={f.email}
              onChange={(e) => set({ email: e.target.value })}
            />
          </label>
          <label>
            Experience
            <input
              value={f.experience}
              onChange={(e) => set({ experience: e.target.value })}
              placeholder="5 years"
            />
          </label>
          <label>
            Joining date
            <input
              type="date"
              value={f.joiningDate}
              onChange={(e) => set({ joiningDate: e.target.value })}
            />
          </label>
        </div>

        {formError && <p className="course-form-error">{formError}</p>}
        <div className="course-form-actions">
          <button
            type="button"
            className="course-btn"
            onClick={save}
            disabled={saving}
          >
            {saving ? "Saving…" : editingId ? "Update faculty" : "Save faculty"}
          </button>
          {(editingId || f.name || f.photoUrl) && (
            <button
              type="button"
              className="course-btn ghost"
              onClick={resetForm}
              disabled={saving}
            >
              {editingId ? "Cancel edit" : "Clear"}
            </button>
          )}
        </div>
      </div>

      {message && <p className="att-message">{message}</p>}

      {/* ---------- Search + week selector ---------- */}
      <div className="table-toolbar">
        <div className="search-box">
          <Search size={16} />
          <input
            placeholder="Search by name, subject or mobile"
            value={query}
            onChange={(e) => setQuery(e.target.value)}
          />
        </div>
        <button
          type="button"
          className="course-btn ghost"
          onClick={() => setWeekOffset((w) => w - 1)}
        >
          ← Previous
        </button>
        <strong>
          {fmtDate(week.start)} – {fmtDate(week.end)}
          {weekOffset === 0 ? " (this week)" : ""}
        </strong>
        <button
          type="button"
          className="course-btn ghost"
          disabled={weekOffset >= 0}
          onClick={() => setWeekOffset((w) => w + 1)}
        >
          Next →
        </button>
      </div>
      {weekAtt.error && <p className="att-message">{weekAtt.error}</p>}

      {error && <div className="card course-empty">{error}</div>}
      {!error && !loading && filtered.length === 0 && (
        <div className="card course-empty">No faculty found.</div>
      )}

      {/* ---------- All faculty ---------- */}
      <div className="table-responsive faculty-table-wrap">
        <table className="table faculty-table">
          <thead>
            <tr>
              <th>#</th>
              <th>Faculty</th>
              <th>Designation</th>
              <th>Subject</th>
              <th>Experience</th>
              <th>Students</th>
              <th>Classes this week</th>
              <th>Mobile</th>
              <th>Email</th>
              <th>Joined Date</th>
              <th>Actions</th>
            </tr>
          </thead>

          <tbody>
            {filtered.length > 0 ? (
              filtered.map((x, index) => {
                const st = weekStats(x.id);
                return (
                  <tr key={x.id}>
                    <td>{index + 1}</td>

                    <td>
                      <div className="faculty-info">
                        <div className="faculty-avatar">
                          <StudentPhoto name={x.name} url={x.photoUrl} />
                        </div>
                        <strong>{x.name}</strong>
                      </div>
                    </td>

                    <td>{x.designation || "-"}</td>

                    <td>{x.subject || "-"}</td>

                    <td>{x.experience || "-"}</td>

                    <td>{st.students}</td>

                    <td>
                      <strong>{weekAtt.loading ? "…" : st.classes}</strong>
                    </td>

                    <td>
                      {x.mobile ? (
                        <a href={`tel:${x.mobile}`}>{x.mobile}</a>
                      ) : (
                        "-"
                      )}
                    </td>

                    <td>
                      {x.email ? (
                        <a href={`mailto:${x.email}`}>{x.email}</a>
                      ) : (
                        "-"
                      )}
                    </td>

                    <td>
                      {x.joiningDate
                        ? fmtDate(toDateInput(x.joiningDate))
                        : "-"}
                    </td>

                    <td>
                      <div className="faculty-actions">
                        <button
                          type="button"
                          className="course-btn ghost"
                          onClick={() => startEdit(x)}
                        >
                          Edit
                        </button>

                        <button
                          type="button"
                          className="course-btn ghost att-danger"
                          onClick={() => remove(x)}
                        >
                          Delete
                        </button>
                      </div>
                    </td>
                  </tr>
                );
              })
            ) : (
              <tr>
                <td colSpan={11} className="faculty-empty">
                  No faculty records found.
                </td>
              </tr>
            )}
          </tbody>
        </table>
      </div>
    </div>
  );
}
export default function EduDashboard() {
  const [active, setActive] = useState("Dashboard");
  const [open, setOpen] = useState(false);
  const { students, loading, error, reload: reloadStudents } = useStudents();
  const admissions = useEnquiries();
  const courseData = useCourses();
  const enquiryData = useStudentEnquiries();
  const newAdmissions = useAdmissions();
  const facultyData = useFaculty();
  // Back/Forward can restore this page from the browser's cache without asking
  // the server again. Reload in that case so the login check runs.
  useEffect(() => {
    const onShow = (e: PageTransitionEvent) => {
      if (e.persisted) window.location.reload();
    };
    window.addEventListener("pageshow", onShow);
    return () => window.removeEventListener("pageshow", onShow);
  }, []);

  return (
    <div className="app-shell">
      <Sidebar
        active={active}
        setActive={setActive}
        open={open}
        setOpen={setOpen}
        admissionCount={
          newAdmissions.loading || admissions.loading
            ? "…"
            : String(newAdmissions.rows.length + admissions.rows.length)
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
              enquiries={enquiryData.rows}
              enquiriesLoading={enquiryData.loading}
              oldAdmissions={admissions.rows}
              newAdmissions={newAdmissions.rows}
              feesLoading={admissions.loading || newAdmissions.loading}
              feesError={!!admissions.error || !!newAdmissions.error}
            />
          ) : active === "Enquiries" ? (
            <EnquiriesView
              rows={enquiryData.rows}
              loading={enquiryData.loading}
              error={enquiryData.error}
              onAdded={enquiryData.reload}
            />
          ) : active === "Admissions" ? (
            <AdmissionsView
              rows={newAdmissions.rows}
              loading={newAdmissions.loading}
              error={newAdmissions.error}
              onAdded={newAdmissions.reload}
              courses={courseData.courses}
              enquiries={enquiryData.rows}
              batchOptions={Array.from(
                new Set(students.map((s) => s.batchTiming).filter(Boolean)),
              )}
              oldRecords={admissions}
            />
          ) : active === "Attendance" ? (
            <AttendanceView
              students={students}
              studentsLoading={loading}
              studentsError={error}
            />
          ) : active === "Courses" ? (
            <CoursesView
              courses={courseData.courses}
              loading={courseData.loading}
              error={courseData.error}
              onAdded={courseData.reload}
            />
          ) : active === "Batches & Schedule" ? (
            <BatchesView
              students={students}
              loading={loading}
              error={error}
              onChanged={reloadStudents}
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
              newAdmissions={newAdmissions.rows}
              oldAdmissions={admissions.rows}
              faculty={facultyData.rows}
              onAssigned={reloadStudents}
            />
          ) : active === "Faculty" ? (
            <FacultyView
              rows={facultyData.rows}
              loading={facultyData.loading}
              error={facultyData.error}
              onChanged={facultyData.reload}
              students={students}
            />
          ) : (
            <ModuleView active={active} setActive={setActive} />
          )}
        </main>
      </div>
    </div>
  );
}
async function deleteRecord(url: string, failMessage: string) {
  const res = await fetch(url, { method: "DELETE" });
  const data = await res.json().catch(() => ({}));
  if (!res.ok) throw new Error(data?.error ?? failMessage);
}
