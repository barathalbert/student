
"use client";

import { useState, useEffect, useRef } from "react";
import Link from "next/link";
import {
  ArrowUpRight,
  BookOpen,
  CalendarDays,
  ClipboardCheck,
  CreditCard,
  Award,
  GraduationCap,
  ChevronDown,
} from "lucide-react";

import { authClient } from "@/lib/auth-client";
import SignOut from "@/components/sign-out";

const learningSections = [
  {
    id: "schedule",
    title: "My schedule",
    description: "View your upcoming classes and training sessions.",
    icon: CalendarDays,
    color: "bg-blue-100 text-blue-700",
  },
  {
    id: "attendance",
    title: "My attendance",
    description: "Check your class attendance records.",
    icon: ClipboardCheck,
    color: "bg-orange-100 text-orange-700",
  },
  {
    id: "fees",
    title: "Fees & payments",
    description: "View your course fees and payment information.",
    icon: CreditCard,
    color: "bg-green-100 text-green-700",
  },
  {
    id: "certificates",
    title: "My certificates",
    description: "Access your course completion certificates.",
    icon: Award,
    color: "bg-purple-100 text-purple-700",
  },
];

export default function LearningPage() {
  const [userMenuOpen, setUserMenuOpen] = useState(false);
  const menuRef = useRef<HTMLDivElement>(null);

  // Get currently logged-in user from Better Auth
  const { data: session, isPending } = authClient.useSession();

  const studentName = session?.user?.name || "Student";
  const studentEmail = session?.user?.email || "";

  const initial =
    studentName.trim().charAt(0).toUpperCase() || "S";

  // Close dropdown when clicking outside or pressing Escape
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

        <div className="nav-label mt-5">
          MY WORKSPACE
        </div>

        <nav className="learner-nav" aria-label="Student navigation">

          <Link className="nav-item" href="/student#overview">
            <GraduationCap size={17} />
            <span>Dashboard</span>
          </Link>

          <Link
            className="nav-item active"
            href="/student/learning"
          >
            <BookOpen size={17} />
            <span>My courses</span>
          </Link>

          <Link
            className="nav-item"
            href="/student/learning#schedule"
          >
            <CalendarDays size={17} />
            <span>My schedule</span>
          </Link>

          <Link
            className="nav-item"
            href="/student/learning#attendance"
          >
            <ClipboardCheck size={17} />
            <span>My attendance</span>
          </Link>

          <Link
            className="nav-item"
            href="/student/learning#fees"
          >
            <CreditCard size={17} />
            <span>Fees & payments</span>
          </Link>

          <Link
            className="nav-item"
            href="/student/learning#certificates"
          >
            <Award size={17} />
            <span>My certificates</span>
          </Link>

          <Link className="nav-item" href="/student#profile">
            <GraduationCap size={17} />
            <span>My profile</span>
          </Link>

        </nav>

        {/* SIDEBAR BOTTOM */}
        <div className="learner-sidebar-bottom">

          <div className="help-card">
            <div className="help-icon">
              <GraduationCap size={17} />
            </div>

            <div>
              <strong>Here to help</strong>
              <p>
                Contact your training centre for assistance.
              </p>
            </div>
          </div>

          {/* LOGGED-IN STUDENT */}
          <div className="profile">
            <div className="profile-avatar">
              {isPending ? "..." : initial}
            </div>

            <div className="learner-name">
              <strong>
                {isPending ? "Loading..." : studentName}
              </strong>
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

            {/* USER DROPDOWN */}
            <div
              className="user-menu-wrapper"
              ref={menuRef}
            >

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
                <span className="user-avatar">
                  {isPending ? "..." : initial}
                </span>

                <ChevronDown
                  size={15}
                  className={
                    userMenuOpen ? "rotate-chevron" : ""
                  }
                />
              </button>

              {/* DROPDOWN CONTENT */}
              {userMenuOpen && (
                <div
                  className="user-dropdown"
                  role="menu"
                >

                  <div className="user-dropdown-info">

                    <div className="dropdown-avatar">
                      {isPending ? "..." : initial}
                    </div>

                    <div className="dropdown-user-details">
                      <strong>
                        {isPending ? "Loading..." : studentName}
                      </strong>

                      <small>{studentEmail}</small>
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

        {/* PAGE CONTENT */}
        <main className="learner-content">

          {/* PAGE HEADING */}
          <div className="page-heading">

            <div>
              <div className="eyebrow">
                <span />
                YOUR LEARNING SPACE
              </div>

              <h1>
                My Courses
                <span className="heading-dot">.</span>
              </h1>

              <p>
                Welcome back, {isPending ? "Student" : studentName}.
                View your enrolled courses and learning progress.
              </p>
            </div>

            <div className="learner-welcome-icon">
              <BookOpen size={24} />
            </div>

          </div>

          {/* COURSE EMPTY STATE */}
          <section className="card rounded-2xl border border-gray-200 bg-white p-8 text-center shadow-sm md:p-12">

            <div className="mx-auto mb-5 flex h-16 w-16 items-center justify-center rounded-2xl bg-green-100 text-green-700">
              <BookOpen size={30} />
            </div>

            <h2 className="text-xl font-bold text-gray-900">
              No courses available yet
            </h2>

            <p className="mx-auto mt-2 max-w-md text-sm leading-6 text-gray-500">
              Your enrolled courses will appear here once your
              training centre assigns them to your student account.
            </p>

            <Link
              href="/student"
              className="mt-6 inline-flex items-center gap-2 rounded-lg bg-[#146B46] px-5 py-3 text-sm font-semibold text-white transition hover:bg-[#105638]"
            >
              Return to Dashboard
              <ArrowUpRight size={16} />
            </Link>

          </section>

          {/* LEARNING WORKSPACE */}
          <div className="mt-10">

            <div className="section-heading learner-section-heading">

              <div>
                <h2>My learning workspace</h2>
                <p>
                  Manage your learning activities in one place.
                </p>
              </div>

              <span className="section-caption">
                STUDENT PORTAL <span>/</span> 02
              </span>

            </div>

            <div className="grid grid-cols-1 gap-5 sm:grid-cols-2 xl:grid-cols-4">

              {learningSections.map((item) => {
                const Icon = item.icon;

                return (
                  <section
                    key={item.id}
                    id={item.id}
                    className="metric-card rounded-2xl border border-gray-200 bg-white p-6 shadow-sm transition-all duration-300 hover:-translate-y-1 hover:shadow-lg"
                  >

                    <div
                      className={`mb-4 flex h-11 w-11 items-center justify-center rounded-xl ${item.color}`}
                    >
                      <Icon size={20} />
                    </div>

                    <h3 className="font-bold text-gray-900">
                      {item.title}
                    </h3>

                    <p className="mt-2 text-sm leading-6 text-gray-500">
                      {item.description}
                    </p>

                    <span className="mt-4 inline-block text-xs font-semibold text-gray-400">
                      Not available yet
                    </span>

                  </section>
                );
              })}

            </div>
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
