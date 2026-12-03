
"use client";

import { useState, useEffect, useRef } from "react";
import Link from "next/link";
import {
  LayoutDashboard,
  BookOpen,
  CalendarDays,
  ClipboardCheck,
  CreditCard,
  Award,
  GraduationCap,
  ChevronDown,
  CheckCircle2,
  XCircle,
  Clock,
  CalendarCheck,
  TrendingUp,
} from "lucide-react";

import { authClient } from "@/lib/auth-client";
import SignOut from "@/components/sign-out";

export default function AttendancePage() {
  const [userMenuOpen, setUserMenuOpen] = useState(false);
  const menuRef = useRef<HTMLDivElement>(null);

  const { data: session, isPending } = authClient.useSession();

  const studentName = session?.user?.name || "Student";
  const studentEmail = session?.user?.email || "";

  const initial =
    studentName.trim().charAt(0).toUpperCase() || "S";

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

  const attendanceStats = [
    {
      title: "Total classes",
      value: "—",
      description: "Classes conducted",
      icon: CalendarDays,
      color: "bg-blue-100 text-blue-700",
    },
    {
      title: "Present",
      value: "—",
      description: "Classes attended",
      icon: CheckCircle2,
      color: "bg-green-100 text-green-700",
    },
    {
      title: "Absent",
      value: "—",
      description: "Classes missed",
      icon: XCircle,
      color: "bg-red-100 text-red-700",
    },
    {
      title: "Attendance rate",
      value: "—",
      description: "Overall attendance",
      icon: TrendingUp,
      color: "bg-purple-100 text-purple-700",
    },
  ];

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
            <LayoutDashboard size={17} />
            <span>Dashboard</span>
          </Link>

          <Link className="nav-item" href="/student/learning">
            <BookOpen size={17} />
            <span>My courses</span>
          </Link>

          <Link className="nav-item" href="/student/learning#schedule">
            <CalendarDays size={17} />
            <span>My schedule</span>
          </Link>

          <Link
            className="nav-item active"
            href="/student/attendance"
          >
            <ClipboardCheck size={17} />
            <span>My attendance</span>
          </Link>

          <Link className="nav-item" href="/student/learning#fees">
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

              {userMenuOpen && (
                <div className="user-dropdown" role="menu">

                  <div className="user-dropdown-info">

                    <div className="dropdown-avatar">
                      {initial}
                    </div>

                    <div className="dropdown-user-details">
                      <strong>{studentName}</strong>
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

        {/* ATTENDANCE PAGE */}
        <main className="learner-content">

          {/* HEADING */}
          <div className="page-heading">

            <div>
              <div className="eyebrow">
                <span />
                STUDENT ACTIVITY
              </div>

              <h1>
                My Attendance
                <span className="heading-dot">.</span>
              </h1>

              <p>
                Welcome back, {isPending ? "Student" : studentName}.
                Track your class attendance and participation.
              </p>
            </div>

            <div className="learner-welcome-icon">
              <ClipboardCheck size={24} />
            </div>

          </div>

          {/* ATTENDANCE OVERVIEW */}
          <section className="mt-8">

            <div className="section-heading learner-section-heading">
              <div>
                <h2>Attendance overview</h2>
                <p>
                  Your overall class attendance summary.
                </p>
              </div>

              <span className="section-caption">
                ATTENDANCE <span>/</span> 01
              </span>
            </div>

            <div className="grid grid-cols-1 gap-5 sm:grid-cols-2 xl:grid-cols-4">

              {attendanceStats.map((item) => {
                const Icon = item.icon;

                return (
                  <div
                    key={item.title}
                    className="metric-card rounded-2xl border border-gray-200 bg-white p-6 shadow-sm transition-all duration-300 hover:-translate-y-1 hover:shadow-lg"
                  >

                    <div className="flex items-center justify-between">
                      <div
                        className={`flex h-11 w-11 items-center justify-center rounded-xl ${item.color}`}
                      >
                        <Icon size={20} />
                      </div>

                      <span className="text-2xl font-bold text-gray-900">
                        {item.value}
                      </span>
                    </div>

                    <h3 className="mt-5 font-bold text-gray-900">
                      {item.title}
                    </h3>

                    <p className="mt-1 text-sm text-gray-500">
                      {item.description}
                    </p>

                  </div>
                );
              })}

            </div>
          </section>

          {/* ATTENDANCE PROGRESS */}
          <section className="mt-8 rounded-2xl border border-gray-200 bg-white p-6 shadow-sm md:p-8">

            <div className="flex flex-wrap items-center justify-between gap-4">

              <div className="flex items-center gap-3">
                <div className="flex h-11 w-11 items-center justify-center rounded-xl bg-green-100 text-green-700">
                  <CalendarCheck size={21} />
                </div>

                <div>
                  <h2 className="font-bold text-gray-900">
                    Attendance progress
                  </h2>
                  <p className="text-sm text-gray-500">
                    Your attendance percentage
                  </p>
                </div>
              </div>

              <span className="rounded-full bg-gray-100 px-4 py-2 text-sm font-semibold text-gray-500">
                Awaiting records
              </span>

            </div>

            <div className="mt-7">
              <div className="mb-2 flex justify-between text-sm">
                <span className="font-medium text-gray-600">
                  Overall progress
                </span>
                <span className="font-bold text-gray-900">
                  —
                </span>
              </div>

              <div className="h-3 overflow-hidden rounded-full bg-gray-100">
                <div className="h-full w-0 rounded-full bg-[#146B46]" />
              </div>

              <p className="mt-3 text-xs text-gray-400">
                Attendance progress will be calculated when your
                attendance records are available.
              </p>
            </div>

          </section>

          {/* ATTENDANCE HISTORY */}
          <section className="mt-8">

            <div className="section-heading learner-section-heading">
              <div>
                <h2>Attendance history</h2>
                <p>
                  Review your daily attendance records.
                </p>
              </div>

              <span className="section-caption">
                CLASS RECORDS <span>/</span> 02
              </span>
            </div>

            <div className="overflow-hidden rounded-2xl border border-gray-200 bg-white shadow-sm">

              <div className="overflow-x-auto">

                <table className="w-full min-w-[650px] text-left">

                  <thead className="border-b border-gray-200 bg-gray-50">
                    <tr>
                      <th className="px-6 py-4 text-xs font-semibold uppercase tracking-wider text-gray-500">
                        Date
                      </th>

                      <th className="px-6 py-4 text-xs font-semibold uppercase tracking-wider text-gray-500">
                        Course
                      </th>

                      <th className="px-6 py-4 text-xs font-semibold uppercase tracking-wider text-gray-500">
                        Class time
                      </th>

                      <th className="px-6 py-4 text-xs font-semibold uppercase tracking-wider text-gray-500">
                        Status
                      </th>
                    </tr>
                  </thead>

                  <tbody>
                    <tr>
                      <td colSpan={4} className="px-6 py-14 text-center">

                        <div className="mx-auto flex h-14 w-14 items-center justify-center rounded-2xl bg-gray-100 text-gray-500">
                          <Clock size={25} />
                        </div>

                        <h3 className="mt-4 font-bold text-gray-900">
                          No attendance records found
                        </h3>

                        <p className="mx-auto mt-2 max-w-sm text-sm leading-6 text-gray-500">
                          Your attendance history will appear here
                          after your trainer records your class attendance.
                        </p>

                      </td>
                    </tr>
                  </tbody>

                </table>

              </div>
            </div>
          </section>

          {/* ATTENDANCE INFORMATION */}
          <section className="mt-8 rounded-2xl border border-green-100 bg-green-50 p-6">

            <div className="flex items-start gap-4">

              <div className="flex h-10 w-10 shrink-0 items-center justify-center rounded-xl bg-white text-green-700">
                <GraduationCap size={21} />
              </div>

              <div>
                <h3 className="font-bold text-gray-900">
                  Attendance information
                </h3>

                <p className="mt-1 text-sm leading-6 text-gray-600">
                  Your trainer or administrator updates your attendance
                  records. If you notice any incorrect information,
                  please contact your training centre.
                </p>
              </div>

            </div>
          </section>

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
