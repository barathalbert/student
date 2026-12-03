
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
  Download,
  FileBadge,
  ShieldCheck,
  Trophy,
  Clock,
  Search,
} from "lucide-react";

import { authClient } from "@/lib/auth-client";
import SignOut from "@/components/sign-out";

export default function CertificatesPage() {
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

  const certificateStats = [
    {
      title: "Total certificates",
      value: "—",
      description: "Certificates issued",
      icon: Award,
      color: "bg-blue-100 text-blue-700",
    },
    {
      title: "Completed courses",
      value: "—",
      description: "Courses completed",
      icon: GraduationCap,
      color: "bg-green-100 text-green-700",
    },
    {
      title: "Pending certificates",
      value: "—",
      description: "Awaiting approval",
      icon: Clock,
      color: "bg-orange-100 text-orange-700",
    },
    {
      title: "Verified certificates",
      value: "—",
      description: "Certificates verified",
      icon: ShieldCheck,
      color: "bg-purple-100 text-purple-700",
    },
  ];

  return (
    <div className="learner-shell">

      {/* SIDEBAR */}
      <aside className="learner-sidebar">

        <div className="brand">
          <img
            src="/img/efx.webp"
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

          <Link
            className="nav-item"
            href="/student/learning#schedule"
          >
            <CalendarDays size={17} />
            <span>My schedule</span>
          </Link>

          <Link
            className="nav-item"
            href="/student/attendance"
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
            className="nav-item active"
            href="/student/certificates"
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

        {/* CERTIFICATES CONTENT */}
        <main className="learner-content">

          {/* PAGE HEADING */}
          <div className="page-heading">

            <div>

              <div className="eyebrow">
                <span />
                YOUR ACHIEVEMENTS
              </div>

              <h1>
                My Certificates
                <span className="heading-dot">.</span>
              </h1>

              <p>
                Welcome back, {isPending ? "Student" : studentName}.
                View and manage your course completion certificates.
              </p>

            </div>

            <div className="learner-welcome-icon">
              <Award size={24} />
            </div>

          </div>

          {/* CERTIFICATE OVERVIEW */}
          <section className="mt-8">

            <div className="section-heading learner-section-heading">

              <div>
                <h2>Certificate overview</h2>
                <p>
                  Your learning achievements at a glance.
                </p>
              </div>

              <span className="section-caption">
                ACHIEVEMENTS <span>/</span> 01
              </span>

            </div>

            <div className="grid grid-cols-1 gap-5 sm:grid-cols-2 xl:grid-cols-4">

              {certificateStats.map((item) => {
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

          {/* ACHIEVEMENT BANNER */}
          <section className="mt-8 overflow-hidden rounded-2xl bg-[#146B46] p-6 text-white shadow-sm md:p-8">

            <div className="flex flex-wrap items-center justify-between gap-6">

              <div className="max-w-xl">

                <div className="mb-3 flex items-center gap-2 text-sm font-medium text-green-100">
                  <Trophy size={17} />
                  YOUR LEARNING JOURNEY
                </div>

                <h2 className="text-2xl font-bold md:text-3xl">
                  Every achievement matters.
                </h2>

                <p className="mt-3 text-sm leading-6 text-green-100">
                  Complete your courses, develop new skills, and
                  earn certificates that showcase your progress.
                </p>

              </div>

              <div className="flex h-24 w-24 items-center justify-center rounded-full border border-white/30 bg-white/10">
                <Award size={48} />
              </div>

            </div>
          </section>

          {/* CERTIFICATE HISTORY */}
          <section className="mt-8">

            <div className="section-heading learner-section-heading">

              <div>
                <h2>My certificate history</h2>
                <p>
                  All your earned and pending certificates.
                </p>
              </div>

              <span className="section-caption">
                CERTIFICATES <span>/</span> 02
              </span>

            </div>

            <div className="overflow-hidden rounded-2xl border border-gray-200 bg-white shadow-sm">

              {/* TABLE HEADER */}
              <div className="flex flex-wrap items-center justify-between gap-4 border-b border-gray-200 p-5">

                <div className="flex items-center gap-3">
                  <div className="flex h-10 w-10 items-center justify-center rounded-xl bg-purple-100 text-purple-700">
                    <FileBadge size={20} />
                  </div>

                  <div>
                    <h3 className="font-bold text-gray-900">
                      Issued certificates
                    </h3>
                    <p className="text-xs text-gray-500">
                      Your completed course certificates
                    </p>
                  </div>
                </div>

                <span className="rounded-full bg-gray-100 px-4 py-2 text-xs font-semibold text-gray-500">
                  No records
                </span>

              </div>

              {/* EMPTY STATE */}
              <div className="px-6 py-14 text-center">

                <div className="mx-auto flex h-16 w-16 items-center justify-center rounded-2xl bg-purple-50 text-purple-600">
                  <Award size={30} />
                </div>

                <h3 className="mt-5 text-lg font-bold text-gray-900">
                  No certificates available yet
                </h3>

                <p className="mx-auto mt-2 max-w-md text-sm leading-6 text-gray-500">
                  Once you successfully complete your courses and
                  your certificates are issued, they will appear here.
                </p>

                <Link
                  href="/student/learning"
                  className="mt-6 inline-flex items-center gap-2 rounded-lg bg-[#146B46] px-5 py-3 text-sm font-semibold text-white transition hover:bg-[#105638]"
                >
                  View my courses
                  <Award size={16} />
                </Link>

              </div>

            </div>
          </section>

          {/* CERTIFICATE INFORMATION */}
          <section className="mt-8 rounded-2xl border border-green-100 bg-green-50 p-6">

            <div className="flex items-start gap-4">

              <div className="flex h-10 w-10 shrink-0 items-center justify-center rounded-xl bg-white text-green-700">
                <ShieldCheck size={21} />
              </div>

              <div>
                <h3 className="font-bold text-gray-900">
                  Certificate verification
                </h3>

                <p className="mt-1 text-sm leading-6 text-gray-600">
                  Certificates issued by your training centre can
                  include a unique certificate number for verification.
                  Contact your administrator if you need help with
                  your certificate.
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
