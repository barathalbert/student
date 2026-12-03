
"use client";

import { useState, useEffect, useRef } from "react";
import Link from "next/link";
import {
  Award,
  BookOpen,
  CalendarDays,
  CircleHelp,
  ClipboardCheck,
  CreditCard,
  GraduationCap,
  LayoutDashboard,
  Mail,
  Phone,
  School,
  UserRound,
  ArrowUpRight,
  ChevronDown,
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
  { label: "Dashboard", href: "/student#overview", icon: LayoutDashboard },
  { label: "My courses", href: "/student/learning", icon: BookOpen },
  { label: "My schedule", href: "/learning#schedule", icon: CalendarDays },
  { label: "My attendance", href: "/student/attendance", icon: ClipboardCheck },
  { label: "Fees & payments", href: "/learning#fees", icon: CreditCard },
  { label: "My certificates", href: "/student/certificates", icon: Award },
  { label: "My profile", href: "/student/profile", icon: UserRound },
  { label: "Account security", href: "/student#security", icon: CircleHelp },
];

export default function StudentDashboard({
  student,
}: {
  student: Student;
}) {
  const [userMenuOpen, setUserMenuOpen] = useState(false);
  const menuRef = useRef<HTMLDivElement>(null);

  const initial =
    student?.name?.trim()?.charAt(0)?.toUpperCase() || "S";

  useEffect(() => {
    function handleClickOutside(event: MouseEvent) {
      if (
        menuRef.current &&
        !menuRef.current.contains(event.target as Node)
      ) {
        setUserMenuOpen(false);
      }
    }

    function handleEscape(event: KeyboardEvent) {
      if (event.key === "Escape") {
        setUserMenuOpen(false);
      }
    }

    document.addEventListener("mousedown", handleClickOutside);
    document.addEventListener("keydown", handleEscape);

    return () => {
      document.removeEventListener("mousedown", handleClickOutside);
      document.removeEventListener("keydown", handleEscape);
    };
  }, []);

  return (
    <div className="learner-shell">
      {/* SIDEBAR */}
      <aside className="learner-sidebar">
        <div className="brand">
          <img
            src="https://www.greenefxmedia.com/img/efx.webp"
            alt="GreenEFX"
            width={200}
            height={72}
          />
        </div>

        <hr />

        <div className="nav-label mt-5">MY WORKSPACE</div>

        <nav className="learner-nav" aria-label="Student navigation">
          {sections.map(({ label, href, icon: Icon }) => (
            <Link
              className="nav-item"
              href={href}
              key={label}
            >
              <Icon size={17} strokeWidth={1.8} />
              <span>{label}</span>
            </Link>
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

      {/* MAIN CONTENT */}
      <div className="learner-main">

        {/* TOPBAR */}
        <header className="topbar learner-topbar">
          <div className="top-right">
            <div className="top-divider" />

            <div className="user-menu-wrapper" ref={menuRef}>
              <button
                type="button"
                className="user-menu-trigger"
                onClick={() =>
                  setUserMenuOpen((prev) => !prev)
                }
                aria-expanded={userMenuOpen}
                aria-haspopup="menu"
                aria-label="Open account menu"
              >
                <span className="user-avatar">{initial}</span>

                <ChevronDown
                  size={15}
                  className={
                    userMenuOpen ? "rotate-chevron" : ""
                  }
                />
              </button>

              {userMenuOpen && (
                <div className="user-dropdown" role="menu">
                  <div className="user-dropdown-info">
                    <div className="dropdown-avatar">
                      {initial}
                    </div>

                    <div className="dropdown-user-details">
                      <strong>
                        {student.name || "Student"}
                      </strong>
                      <small>{student.email || ""}</small>
                    </div>
                  </div>

                  <div className="dropdown-divider" />

                  <div className="dropdown-account-label">
                    STUDENT ACCOUNT
                  </div>

                  <div className="dropdown-signout">
                    <SignOut />
                  </div>
                </div>
              )}
            </div>
          </div>
        </header>

        {/* DASHBOARD */}
        <main className="learner-content" id="overview">

          {/* PAGE HEADING */}
          <div className="page-heading">
            <div>
              <div className="eyebrow">
                <span /> YOUR LEARNING SPACE
              </div>

              <h1>
                Welcome, {student.name}
                <span className="heading-dot">.</span>
              </h1>

              <p>
                Your journey at GreenEFX, all in one place.
              </p>
            </div>

            <div className="learner-welcome-icon">
              <GraduationCap size={24} />
            </div>
          </div>

          {/* HERO */}
          <div className="learner-hero">
            <div>
              <div className="learner-hero-label">
                YOUR NEXT CHAPTER STARTS HERE
              </div>

              <h2>Let&apos;s make progress together.</h2>

              <p>
                Your student account is ready. Your course and
                learning information will appear here once it
                has been set up by your training centre.
              </p>

              <Link href="/student#profile">
                View my profile <ArrowUpRight size={15} />
              </Link>
            </div>

            <div
              className="learner-hero-art"
              aria-hidden="true"
            >
              <BookOpen size={56} strokeWidth={1.1} />
            </div>
          </div>

          {/* OVERVIEW */}
          <div className="section-heading learner-section-heading">
            <div>
              <h2>Your overview</h2>
              <p>A quick look at your learning journey.</p>
            </div>

            <span className="section-caption">
              STUDENT PORTAL <span> / </span> 01
            </span>
          </div>

          {/* METRIC CARDS */}
          <div
            className="learner-metrics grid grid-cols-1 gap-5 sm:grid-cols-2 xl:grid-cols-4"
            id="learning"
          >
            {[
              {
                label: "My courses",
                icon: BookOpen,
                detail: "Course details not available yet",
                color: "#DCFCE7",
                border: "#86EFAC",
                iconBg: "bg-[#BBF7D0] text-[#166534]",
                href: "/learning",
              },
              {
                label: "Class schedule",
                icon: CalendarDays,
                detail: "Schedule not available yet",
                color: "#DBEAFE",
                border: "#93C5FD",
                iconBg: "bg-[#BFDBFE] text-[#1D4ED8]",
                href: "/learning#schedule",
              },
              {
                label: "Attendance",
                icon: ClipboardCheck,
                detail: "Attendance not available yet",
                color: "#FFEDD5",
                border: "#FDBA74",
                iconBg: "bg-[#FED7AA] text-[#C2410C]",
                href: "/learning#attendance",
              },
              {
                label: "Certificates",
                icon: Award,
                detail: "Certificates not available yet",
                color: "#EDE9FE",
                border: "#C4B5FD",
                iconBg: "bg-[#DDD6FE] text-[#6D28D9]",
                href: "/learning#certificates",
              },
            ].map(
              ({
                label,
                icon: Icon,
                detail,
                color,
                border,
                iconBg,
                href,
              }) => (
                <Link
                  href={href}
                  key={label}
                  className="metric-card block rounded-2xl border p-6 transition-all duration-300 hover:-translate-y-1 hover:shadow-lg"
                  style={{
                    backgroundColor: color,
                    borderColor: border,
                  }}
                >
                  <div
                    className={`flex h-11 w-11 items-center justify-center rounded-xl ${iconBg}`}
                  >
                    <Icon size={19} />
                  </div>

                  <p className="mt-4 text-sm font-semibold text-gray-800">
                    {label}
                  </p>

                  <strong className="mt-2 block text-lg font-bold text-gray-900">
                    Not available yet
                  </strong>

                  <div className="mt-2 text-xs text-gray-600">
                    {detail}
                  </div>
                </Link>
              )
            )}
          </div>

          {/* PROFILE AND LEARNING */}
          <div className="learner-lower">

            {/* PROFILE */}
            <section
              className="card learner-profile-card"
              id="profile"
            >
              <div className="card-heading">
                <div>
                  <div className="card-kicker">
                    YOUR DETAILS
                  </div>

                  <h2>My profile</h2>
                  <p>Your registration information.</p>
                </div>

                <div className="learner-profile-avatar">
                  {initial}
                </div>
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

            {/* LEARNING CARD */}
            <section className="card learner-start-card">
              <div className="card-kicker">
                KEEP LEARNING
              </div>

              <h2>Your learning, in one place</h2>

              <p>
                As your institute sets up GreenEFX, this space
                will bring together your classes, materials
                and progress.
              </p>

              <div className="learner-empty-icon">
                <BookOpen size={27} />
              </div>

              <strong>No course information yet</strong>

              <span>
                Contact your training centre for course details.
              </span>

              <Link
                href="/learning"
                className="mt-4 inline-flex items-center gap-2 text-sm font-semibold text-[#146B46]"
              >
                Explore my courses
                <ArrowUpRight size={15} />
              </Link>
            </section>
          </div>

          {/* ACCOUNT SECURITY */}
          <div id="security">
            <ChangePassword />
          </div>

          {/* FOOTER */}
          <footer className="footer">
            <span>
              © GreenEFX <i /> Built for every step of the journey.
            </span>

            <span>Student workspace</span>
          </footer>
        </main>
      </div>
    </div>
  );
}
