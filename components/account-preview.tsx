
"use client";

import Link from "next/link";
import { useRouter } from "next/navigation";
import { useState, useEffect, useRef, type FormEvent } from "react";
import {
  ArrowRight,
  LockKeyhole,
  ShieldCheck,
} from "lucide-react";
import { authClient } from "@/lib/auth-client";


export default function AccountPreview({
  mode,
}: {
  mode: "login" | "register" | "admin";
}) {
  const register = mode === "register";
  const admin = mode === "admin";
  const router = useRouter();

  const [error, setError] = useState("");
  const [pending, setPending] = useState(false);

  const particleRef = useRef<HTMLDivElement>(null);

  // Floating particle animation - LEFT SIDE ONLY
  useEffect(() => {
    const container = particleRef.current;
    if (!container) return;

    const particles: HTMLSpanElement[] = [];
    const total = 65;

    for (let i = 0; i < total; i++) {
      const particle = document.createElement("span");

      const size = Math.random() * 3 + 3;
      const duration = Math.random() * 150 + 10;

      particle.className = "account-particle";

      particle.style.left = `${Math.random() * 100}%`;
      particle.style.top = `${Math.random() * 100}%`;
      particle.style.width = `${size}px`;
      particle.style.height = `${size}px`;

      particle.style.setProperty("--duration", `${duration}s`);
      particle.style.setProperty("--delay", `${Math.random() * -20}s`);
      particle.style.setProperty(
        "--drift",
        `${Math.random() * 100 - 50}px`
      );

      container.appendChild(particle);
      particles.push(particle);
    }

    return () => {
      particles.forEach((particle) => particle.remove());
    };
  }, []);

  async function submit(event: FormEvent<HTMLFormElement>) {
    event.preventDefault();

    if (pending) return;

    const data = new FormData(event.currentTarget);

    const email = String(data.get("email") || "").trim();
    const password = String(data.get("password") || "");

    setError("");
    setPending(true);

    try {
      const result = register
        ? await authClient.signUp.email({
            name: String(data.get("name") || "").trim(),
            email,
            password,
            phoneNumber: String(data.get("phoneNumber") || "").trim(),
            schoolOrCollege: String(
              data.get("schoolOrCollege") || ""
            ).trim(),
          })
        : await authClient.signIn.email({
            email,
            password,
          });

      if (result.error) {
        setError(
          "Unable to complete this request. Please check your details and try again."
        );
        return;
      }

      router.push(admin ? "/admin" : "/student");
      router.refresh();

    } catch {
      setError("Unable to connect right now. Please try again.");
    } finally {
      setPending(false);
    }
  }

  return (
    <main className="account-page">

      {/* LEFT SIDE */}
      <div className="account-left">

        {/* Animated particles */}
        <div
          className="account-particles"
          ref={particleRef}
          aria-hidden="true"
        />

        <Link href="/" className="account-brand">
          <span className="brand-name">
            <img
              src="https://www.greenefxmedia.com/img/efx.webp"
              alt="GreenEFX"
              width={200}
              height={92}
            />
          </span>
        </Link>

        <div className="account-message">

          <div className="eyebrow">
            <span /> ONE PLATFORM. EVERY MILESTONE.
          </div>

          <h1>
            Every journey
           
            starts  <br />with <em>learning.</em>
          </h1>

          <p>
            From the first enquiry to the final certificate, bring
            your entire learning community together.
          </p>

          <div className="account-quote">
            <span>“</span>

            <p>
              A more connected experience for the people shaping tomorrow.
            </p>

            <strong>GREENEFX IT TRAINING</strong>
          </div>

        </div>

        <div className="account-left-footer">
          Powered by GREENEFX Media 
        </div>

      </div>

      {/* RIGHT SIDE - NO PARTICLE ANIMATION */}
      <div className="account-right">

        <div className="account-form-wrap">

          <div className="account-form-icon">
            <LockKeyhole size={20} />
          </div>

          <div className="eyebrow">
            <span />
            {admin ? "ADMINISTRATOR ACCESS" : "STUDENT ACCESS"}
          </div>

          <h2>
            {register
              ? "Create your account"
              : admin
                ? "Admin sign in"
                : "Welcome back"}
          </h2>

          <p className="account-description">
            {register
              ? "Get started with your GreenEFX account."
              : admin
                ? "Sign in to the management workspace."
                : "Sign in to your student account."}
          </p>

          <div className="account-alert">
            <ShieldCheck size={18} />

            <span>
              {admin
                ? "Administrator access is restricted to approved accounts."
                : "Your account is protected with secure authentication."}
            </span>
          </div>

          <form className="account-form" onSubmit={submit}>

            {register && (
              <>
                <label>
                  Full name

                  <input
                    name="name"
                    type="text"
                    placeholder="Enter your full name"
                    autoComplete="name"
                    maxLength={100}
                    required
                  />
                </label>

                <label>
                  Phone number

                  <input
                    name="phoneNumber"
                    type="tel"
                    placeholder="Enter your phone number"
                    autoComplete="tel"
                    maxLength={25}
                    pattern="[+0-9 ()-]{7,25}"
                    required
                  />
                </label>

                <label>
                  School or college

                  <input
                    name="schoolOrCollege"
                    type="text"
                    placeholder="Enter your school or college name"
                    autoComplete="organization"
                    maxLength={160}
                    required
                  />
                </label>
              </>
            )}

            <label>
              Email address

              <input
                name="email"
                type="email"
                placeholder="you@example.com"
                autoComplete="email"
                maxLength={254}
                required
              />
            </label>

            <label>
              Password

              <input
                name="password"
                type="password"
                placeholder={
                  register
                    ? "Create a password (at least 8 characters)"
                    : "Enter your password"
                }
                autoComplete={
                  register ? "new-password" : "current-password"
                }
                minLength={8}
                maxLength={128}
                required
              />
            </label>

            {error && (
              <p className="account-error" role="alert">
                {error}
              </p>
            )}

            <button type="submit" disabled={pending}>
              {pending
                ? "Please wait…"
                : register
                  ? "Create account"
                  : "Sign in"}

              <ArrowRight size={16} />
            </button>

          </form>

          {!admin && (
            <p className="account-switch">
              {register
                ? "Already have an account?"
                : "New User?"}{" "}

              <Link href={register ? "/login" : "/register"}>
                {register ? "Sign in" : "Create an account"}
              </Link>
            </p>
          )}

          {!register && (
            <p className="account-switch">
              {admin ? "A student?" : "Manage the institute?"}{" "}

              <Link href={admin ? "/login" : "/admin/login"}>
                {admin ? "Student sign in" : "Admin sign in"}
              </Link>
            </p>
          )}

        </div>

        {/* <div className="account-right-footer">
          Secure learning starts here <span>•</span> GreenEFX 
        </div> */}

      </div>

    </main>
  );
}
