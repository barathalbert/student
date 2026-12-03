
"use client";

import { useEffect, useRef, useState } from "react";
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
  UserRound,
  Mail,
  Phone,
  School,
  Save,
  Pencil,
  X,
} from "lucide-react";

import { authClient } from "@/lib/auth-client";
import SignOut from "@/components/sign-out";

type ProfileForm = {
  name: string;
  email: string;
  phone: string;
  institution: string;
};

export default function StudentProfilePage() {
  const { data: session, isPending } = authClient.useSession();

  const studentName = session?.user?.name || "Student";
  const studentEmail = session?.user?.email || "";
  const initial = studentName.trim().charAt(0).toUpperCase() || "S";

  const [menuOpen, setMenuOpen] = useState(false);
  const [editing, setEditing] = useState(false);
  const [saving, setSaving] = useState(false);
  const [message, setMessage] = useState("");

  const [profile, setProfile] = useState<ProfileForm>({
    name: "",
    email: "",
    phone: "",
    institution: "",
  });

  const menuRef = useRef<HTMLDivElement>(null);

  useEffect(() => {
    if (session?.user) {
      setProfile((previous) => ({
        ...previous,
        name: session.user.name || "",
        email: session.user.email || "",
      }));
    }
  }, [session]);

  useEffect(() => {
    function handleClickOutside(event: MouseEvent) {
      if (
        menuRef.current &&
        !menuRef.current.contains(event.target as Node)
      ) {
        setMenuOpen(false);
      }
    }

    function handleEscape(event: KeyboardEvent) {
      if (event.key === "Escape") {
        setMenuOpen(false);
      }
    }

    document.addEventListener("mousedown", handleClickOutside);
    document.addEventListener("keydown", handleEscape);

    return () => {
      document.removeEventListener("mousedown", handleClickOutside);
      document.removeEventListener("keydown", handleEscape);
    };
  }, []);

  const handleChange = (field: keyof ProfileForm, value: string) => {
    setProfile((previous) => ({
      ...previous,
      [field]: value,
    }));
  };

  const handleSave = async () => {
    if (!profile.name.trim()) {
      setMessage("Please enter your full name.");
      return;
    }

    setSaving(true);
    setMessage("");

    try {
      const result = await authClient.updateUser({
        name: profile.name.trim(),
      });

      if (result.error) {
        throw new Error(
          result.error.message || "Unable to update profile"
        );
      }

      setEditing(false);
      setMessage("Profile updated successfully.");
    } catch (error) {
      console.error("Profile update error:", error);

      setMessage(
        error instanceof Error
          ? error.message
          : "Unable to update profile."
      );
    } finally {
      setSaving(false);
    }
  };

  const handleCancel = () => {
    setProfile((previous) => ({
      ...previous,
      name: studentName,
      email: studentEmail,
    }));

    setEditing(false);
    setMessage("");
  };

  if (isPending) {
    return (
      <div className="flex min-h-screen items-center justify-center text-sm font-semibold text-[#146B46]">
        Loading your profile...
      </div>
    );
  }

  return (
    <div className="learner-shell">

      {/* SIDEBAR */}
      <aside className="learner-sidebar">

        <div className="brand">
          <Link href="/student">
            <img
              src="https://www.greenefxmedia.com/img/efx.webp"
              alt="GreenEFX"
              width={200}
              height={72}
            />
          </Link>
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
            className="nav-item"
            href="/student/certificates"
          >
            <Award size={17} />
            <span>My certificates</span>
          </Link>

          <Link
            className="nav-item active"
            href="/student/profile"
          >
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
              {initial}
            </div>

            <div className="learner-name">
              <strong>{studentName}</strong>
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
                onClick={() => setMenuOpen((prev) => !prev)}
                aria-expanded={menuOpen}
                aria-haspopup="menu"
                aria-label="Open account menu"
              >
                <span className="user-avatar">
                  {initial}
                </span>

                <ChevronDown
                  size={15}
                  className={menuOpen ? "rotate-chevron" : ""}
                />
              </button>

              {menuOpen && (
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

                  <Link
                    href="/student/profile"
                    className="block px-4 py-3 text-sm text-gray-700 hover:bg-gray-50"
                    onClick={() => setMenuOpen(false)}
                  >
                    My Profile
                  </Link>

                  <div className="dropdown-signout">
                    <SignOut />
                  </div>

                </div>
              )}

            </div>
          </div>
        </header>

        {/* PROFILE PAGE */}
        <main className="learner-content">

          {/* HEADING */}
          <div className="page-heading">

            <div>
              <div className="eyebrow">
                <span />
                ACCOUNT SETTINGS
              </div>

              <h1>
                My Profile
                <span className="heading-dot">.</span>
              </h1>

              <p>
                Manage your personal information and student account.
              </p>
            </div>

            <div className="learner-welcome-icon">
              <UserRound size={24} />
            </div>

          </div>

          {/* PROFILE HERO */}
          <section className="mt-8 flex flex-wrap items-center gap-5 rounded-2xl border border-gray-200 bg-white p-6 shadow-sm md:p-8">

            <div className="flex h-20 w-20 shrink-0 items-center justify-center rounded-full bg-[#146B46] text-3xl font-bold text-white">
              {initial}
            </div>

            <div className="min-w-0 flex-1">
              <h2 className="text-xl font-bold text-gray-900">
                {studentName}
              </h2>

              <p className="mt-1 break-all text-sm text-gray-500">
                {studentEmail}
              </p>

              <span className="mt-3 inline-flex items-center gap-1.5 rounded-full bg-green-50 px-3 py-1.5 text-xs font-semibold text-green-700">
                <CheckCircle2 size={14} />
                Registered Student
              </span>
            </div>

            <button
              type="button"
              onClick={() => {
                setEditing(true);
                setMessage("");
              }}
              className="inline-flex items-center gap-2 rounded-xl bg-[#146B46] px-5 py-3 text-sm font-semibold text-white transition hover:bg-[#105537]"
            >
              <Pencil size={16} />
              Edit Profile
            </button>

          </section>

          {/* PERSONAL INFORMATION */}
          <section className="mt-8 rounded-2xl border border-gray-200 bg-white p-6 shadow-sm md:p-8">

            <div className="mb-7 flex items-center justify-between border-b border-gray-100 pb-5">
              <div>
                <h2 className="text-lg font-bold text-gray-900">
                  Personal Information
                </h2>

                <p className="mt-1 text-sm text-gray-500">
                  Update your personal details.
                </p>
              </div>

              <div className="flex h-11 w-11 items-center justify-center rounded-xl bg-green-50 text-[#146B46]">
                <UserRound size={21} />
              </div>
            </div>

            {message && (
              <div className="mb-6 rounded-xl border border-green-100 bg-green-50 px-4 py-3 text-sm text-green-800">
                {message}
              </div>
            )}

            <div className="grid grid-cols-1 gap-6 md:grid-cols-2">

              {/* NAME */}
              <div>
                <label
                  htmlFor="student-name"
                  className="mb-2 flex items-center gap-2 text-sm font-semibold text-gray-700"
                >
                  <UserRound size={16} className="text-[#146B46]" />
                  Full Name
                </label>

                <input
                  id="student-name"
                  type="text"
                  value={profile.name}
                  disabled={!editing || saving}
                  onChange={(event) =>
                    handleChange("name", event.target.value)
                  }
                  placeholder="Enter your full name"
                  className="h-12 w-full rounded-xl border border-gray-200 bg-white px-4 text-sm text-gray-800 outline-none transition placeholder:text-gray-400 focus:border-[#146B46] focus:ring-2 focus:ring-green-100 disabled:cursor-not-allowed disabled:bg-gray-50"
                />
              </div>

              {/* EMAIL */}
              <div>
                <label
                  htmlFor="student-email"
                  className="mb-2 flex items-center gap-2 text-sm font-semibold text-gray-700"
                >
                  <Mail size={16} className="text-[#146B46]" />
                  Email Address
                </label>

                <input
                  id="student-email"
                  type="email"
                  value={profile.email}
                  disabled
                  readOnly
                  className="h-12 w-full rounded-xl border border-gray-200 bg-gray-50 px-4 text-sm text-gray-500 outline-none"
                />

                <p className="mt-1.5 text-xs text-gray-400">
                  Email is managed by your authentication account.
                </p>
              </div>

              {/* PHONE */}
              <div>
                <label
                  htmlFor="student-phone"
                  className="mb-2 flex items-center gap-2 text-sm font-semibold text-gray-700"
                >
                  <Phone size={16} className="text-[#146B46]" />
                  Phone Number
                </label>

                <input
                  id="student-phone"
                  type="tel"
                  value={profile.phone}
                  disabled={!editing || saving}
                  onChange={(event) =>
                    handleChange("phone", event.target.value)
                  }
                  placeholder="Enter your phone number"
                  className="h-12 w-full rounded-xl border border-gray-200 bg-white px-4 text-sm text-gray-800 outline-none transition placeholder:text-gray-400 focus:border-[#146B46] focus:ring-2 focus:ring-green-100 disabled:cursor-not-allowed disabled:bg-gray-50"
                />
              </div>

              {/* INSTITUTION */}
              <div>
                <label
                  htmlFor="student-institution"
                  className="mb-2 flex items-center gap-2 text-sm font-semibold text-gray-700"
                >
                  <School size={16} className="text-[#146B46]" />
                  School / College
                </label>

                <input
                  id="student-institution"
                  type="text"
                  value={profile.institution}
                  disabled={!editing || saving}
                  onChange={(event) =>
                    handleChange("institution", event.target.value)
                  }
                  placeholder="Enter your school or college"
                  className="h-12 w-full rounded-xl border border-gray-200 bg-white px-4 text-sm text-gray-800 outline-none transition placeholder:text-gray-400 focus:border-[#146B46] focus:ring-2 focus:ring-green-100 disabled:cursor-not-allowed disabled:bg-gray-50"
                />
              </div>

            </div>

            {/* ACTION BUTTONS */}
            {editing && (
              <div className="mt-8 flex flex-wrap justify-end gap-3 border-t border-gray-100 pt-6">

                <button
                  type="button"
                  onClick={handleCancel}
                  disabled={saving}
                  className="inline-flex items-center gap-2 rounded-xl border border-gray-200 px-5 py-3 text-sm font-semibold text-gray-600 transition hover:bg-gray-50 disabled:opacity-50"
                >
                  <X size={16} />
                  Cancel
                </button>

                <button
                  type="button"
                  onClick={handleSave}
                  disabled={saving || !profile.name.trim()}
                  className="inline-flex items-center gap-2 rounded-xl bg-[#146B46] px-5 py-3 text-sm font-semibold text-white transition hover:bg-[#105537] disabled:cursor-not-allowed disabled:opacity-50"
                >
                  <Save size={16} />
                  {saving ? "Saving..." : "Save Changes"}
                </button>

              </div>
            )}

          </section>

          {/* ACCOUNT INFORMATION */}
          <section className="mt-8 rounded-2xl border border-gray-200 bg-white p-6 shadow-sm md:p-8">

            <div className="mb-6 flex items-center justify-between border-b border-gray-100 pb-5">
              <div>
                <h2 className="text-lg font-bold text-gray-900">
                  Account Information
                </h2>

                <p className="mt-1 text-sm text-gray-500">
                  Your GreenEFX account details.
                </p>
              </div>

              <div className="flex h-11 w-11 items-center justify-center rounded-xl bg-green-50 text-[#146B46]">
                <GraduationCap size={22} />
              </div>
            </div>

            <div className="divide-y divide-gray-100">

              <div className="flex flex-wrap items-center justify-between gap-3 py-4">
                <span className="text-sm text-gray-500">
                  Account Type
                </span>

                <strong className="text-sm font-semibold text-gray-800">
                  Student
                </strong>
              </div>

              <div className="flex flex-wrap items-center justify-between gap-3 py-4">
                <span className="text-sm text-gray-500">
                  Account Status
                </span>

                <strong className="inline-flex items-center gap-2 text-sm font-semibold text-green-700">
                  <CheckCircle2 size={16} />
                  Active
                </strong>
              </div>
<div className="flex flex-wrap items-center justify-between gap-3 py-4">
  <span className="text-sm text-gray-500">
    Phone Number
  </span>

  <strong className="break-all text-sm font-semibold text-gray-800">
    {profile.phone || "Not available"}
  </strong>
</div>
              <div className="flex flex-wrap items-center justify-between gap-3 py-4">
                <span className="text-sm text-gray-500">
                  Registered Email
                </span>

                <strong className="break-all text-sm font-semibold text-gray-800">
                  {studentEmail || "Not available"}
                </strong>
              </div>
<div className="flex flex-wrap items-center justify-between gap-3 py-4">
  <span className="text-sm text-gray-500">
    School / College
  </span>

  <strong className="break-all text-sm font-semibold text-gray-800">
    {profile.institution || "Not available"}
  </strong>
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
