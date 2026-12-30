"use client";

import Image from "next/image";
import Link from "next/link";
import { useEffect, useRef, useState, type FormEvent } from "react";
import { loginCustomer, registerCustomer } from "@/lib/auth";
import { useAuth } from "./auth-provider";
import Icon from "./icon";

type Mode = "login" | "register";

const inputClass =
  "w-full border border-[#C9B8A7] bg-transparent px-4 py-3 text-base text-[#514238] placeholder:text-[#8D7865] focus:border-[#514238]";
const buttonClass =
  "w-full bg-[#514238] px-6 py-3.5 text-xs tracking-[0.14em] text-[#F8F5EF] hover:bg-[#6B594C] disabled:cursor-wait disabled:opacity-60";

export default function AuthPanel() {
  const { session, initialized, signIn, signOut } = useAuth();
  const [mode, setMode] = useState<Mode>("login");
  const [pending, setPending] = useState(false);
  const [error, setError] = useState("");
  const [notice, setNotice] = useState("");
  const [showPassword, setShowPassword] = useState(false);
  const request = useRef<AbortController | null>(null);
  const loginEmail = useRef<HTMLInputElement>(null);

  useEffect(() => () => request.current?.abort(), []);

  function changeMode(nextMode: Mode) {
    if (pending) return;
    setMode(nextMode);
    setError("");
    setNotice("");
    setShowPassword(false);
  }

  async function handleSubmit(event: FormEvent<HTMLFormElement>, action: Mode) {
    event.preventDefault();
    if (pending || request.current) return;

    const form = event.currentTarget;
    const data = new FormData(form);
    const email = String(data.get("email") ?? "").trim();
    const password = String(data.get("password") ?? "");
    const controller = new AbortController();
    request.current = controller;
    setPending(true);
    setError("");
    setNotice("");

    try {
      if (action === "register") {
        const firstName = String(data.get("first_name") ?? "").trim();
        const lastName = String(data.get("last_name") ?? "").trim();
        const phone = String(data.get("phone") ?? "").trim();
        if (!firstName || !lastName || !phone) {
          throw new Error("Please enter your name and phone number.");
        }
        await registerCustomer(
          {
            first_name: firstName,
            last_name: lastName,
            phone,
            email,
            password,
          },
          controller.signal,
        );
        if (controller.signal.aborted) return;
        form.reset();
        if (loginEmail.current) loginEmail.current.value = email;
        setMode("login");
        setShowPassword(false);
        setNotice("Your account has been created. Please log in to continue.");
      } else {
        const customerSession = await loginCustomer(
          { email, password },
          controller.signal,
        );
        if (controller.signal.aborted) return;
        form.reset();
        signIn(customerSession);
      }
    } catch (error) {
      if (!controller.signal.aborted) {
        setError(
          error instanceof Error
            ? error.message
            : "Something went wrong. Please try again.",
        );
      }
    } finally {
      if (!controller.signal.aborted) {
        setPending(false);
        request.current = null;
      }
    }
  }

  if (!initialized) {
    return <p role="status" className="py-16 text-center">Restoring your session…</p>;
  }

  if (session) {
    return (
      <section className="mx-auto max-w-2xl bg-[#F8F5EF] px-6 py-16 text-center sm:px-12">
        <p className="mb-4 text-xs tracking-[0.2em] text-[#6B594C]">
          MAKE YOURSELF AT HOME
        </p>
        <h1 className="font-serif text-4xl">
          Welcome, {session.user.first_name}.
        </h1>
        <p role="status" className="mt-5 text-sm leading-7">
          You’re logged in to Cozy.
        </p>
        {(!session.user.email_verified ||
          session.user.status === "pending_verification") && (
          <p className="mt-3 text-sm leading-6 text-[#6B594C]">
            Your account is pending email verification.
          </p>
        )}
        <Link
          href="/"
          className="mt-8 inline-block bg-[#514238] px-8 py-4 text-xs tracking-widest text-[#F8F5EF] hover:bg-[#6B594C]"
        >
          CONTINUE EXPLORING
        </Link>
        <button
          type="button"
          disabled={pending}
          onClick={async () => {
            setPending(true);
            try {
              await signOut();
            } finally {
              setPending(false);
            }
          }}
          className="mx-auto mt-5 block text-sm underline underline-offset-4 disabled:cursor-wait disabled:opacity-60"
        >
          {pending ? "Logging out…" : "Log out"}
        </button>
      </section>
    );
  }

  return (
    <section
      aria-label="Customer account"
      className="relative mx-auto max-w-6xl overflow-hidden bg-[#F8F5EF]"
    >
      <div className="grid grid-cols-2 border-b border-[#C9B8A7] md:hidden">
        {(["login", "register"] as const).map((item) => (
          <button
            key={item}
            type="button"
            onClick={() => changeMode(item)}
            disabled={pending}
            aria-pressed={mode === item}
            className={`px-4 py-4 text-sm ${mode === item ? "bg-[#514238] text-[#F8F5EF]" : "bg-[#E9E0D5]"}`}
          >
            {item === "login" ? "Log in" : "Register"}
          </button>
        ))}
      </div>
      <div className="grid md:min-h-[680px] md:grid-cols-2">
        <div
          inert={mode !== "login"}
          aria-hidden={mode !== "login"}
          className={`${mode === "login" ? "flex" : "hidden md:flex"} flex-col justify-center px-6 py-12 sm:px-12 lg:px-16`}
        >
          <p className="mb-4 text-xs tracking-[0.2em] text-[#6B594C]">
            WELCOME BACK
          </p>
          <h1 className="font-serif text-4xl tracking-tight">
            Your rituals await.
          </h1>
          <p className="mt-4 text-sm leading-6 text-[#6B594C]">
            Log in and pick up where you left off.
          </p>
          <form
            onSubmit={(event) => handleSubmit(event, "login")}
            className="mt-8 space-y-5"
            aria-busy={pending}
          >
            {mode === "login" && notice && (
              <p
                role="status"
                className="border border-[#C9B8A7] bg-[#E9E0D5] p-3 text-sm leading-6"
              >
                {notice}
              </p>
            )}
            <label className="block space-y-2 text-sm">
              <span>Email address</span>
              <input
                ref={loginEmail}
                name="email"
                type="email"
                autoComplete="email"
                required
                className={inputClass}
                placeholder="you@example.com"
              />
            </label>
            <div className="space-y-2 text-sm">
              <label htmlFor="login-password">Password</label>
              <div className="relative">
                <input
                  id="login-password"
                  name="password"
                  type={showPassword ? "text" : "password"}
                  autoComplete="current-password"
                  required
                  className={`${inputClass} pr-14`}
                  placeholder="Enter your password"
                />
                <button
                  type="button"
                  aria-label={showPassword ? "Hide password" : "Show password"}
                  aria-controls="login-password"
                  onClick={() => setShowPassword((visible) => !visible)}
                  className="absolute inset-y-0 right-0 flex w-12 items-center justify-center text-[#6B594C] hover:text-[#514238]"
                >
                  <Icon
                    name={showPassword ? "eyeOff" : "eye"}
                    className="h-5 w-5"
                  />
                </button>
              </div>
            </div>
            {mode === "login" && error && (
              <p role="alert" className="text-sm leading-6 text-[#8B382E]">
                {error}
              </p>
            )}
            <button type="submit" disabled={pending} className={buttonClass}>
              {pending && mode === "login" ? "SIGNING IN…" : "LOG IN"}
            </button>
          </form>
          <p className="mt-6 text-center text-sm text-[#6B594C]">
            New to Cozy?{" "}
            <button
              type="button"
              disabled={pending}
              onClick={() => changeMode("register")}
              className="font-medium underline underline-offset-4"
            >
              Create an account
            </button>
          </p>
        </div>
        <div
          inert={mode !== "register"}
          aria-hidden={mode !== "register"}
          className={`${mode === "register" ? "flex" : "hidden md:flex"} flex-col justify-center px-6 py-12 sm:px-12 lg:px-16`}
        >
          <p className="mb-4 text-xs tracking-[0.2em] text-[#6B594C]">
            A LITTLE MORE YOU
          </p>
          <h2 className="font-serif text-4xl tracking-tight">
            Make yourself at home.
          </h2>
          <p className="mt-4 text-sm leading-6 text-[#6B594C]">
            Create your account. Find your everyday favorites.
          </p>
          <form
            onSubmit={(event) => handleSubmit(event, "register")}
            className="mt-7 space-y-4"
            aria-busy={pending}
          >
            <div className="grid gap-4 sm:grid-cols-2">
              <label className="block space-y-2 text-sm">
                <span>First name</span>
                <input
                  name="first_name"
                  autoComplete="given-name"
                  required
                  className={inputClass}
                />
              </label>
              <label className="block space-y-2 text-sm">
                <span>Last name</span>
                <input
                  name="last_name"
                  autoComplete="family-name"
                  required
                  className={inputClass}
                />
              </label>
            </div>
            <label className="block space-y-2 text-sm">
              <span>Email address</span>
              <input
                name="email"
                type="email"
                autoComplete="email"
                required
                className={inputClass}
                placeholder="you@example.com"
              />
            </label>
            <label className="block space-y-2 text-sm">
              <span>Phone number</span>
              <input
                name="phone"
                type="tel"
                autoComplete="tel"
                required
                className={inputClass}
              />
            </label>
            <div className="space-y-2 text-sm">
              <label htmlFor="register-password">Password</label>
              <div className="relative">
                <input
                  id="register-password"
                  name="password"
                  type={showPassword ? "text" : "password"}
                  autoComplete="new-password"
                  required
                  className={`${inputClass} pr-14`}
                  placeholder="Create your password"
                />
                <button
                  type="button"
                  aria-label={showPassword ? "Hide password" : "Show password"}
                  aria-controls="register-password"
                  onClick={() => setShowPassword((visible) => !visible)}
                  className="absolute inset-y-0 right-0 flex w-12 items-center justify-center text-[#6B594C] hover:text-[#514238]"
                >
                  <Icon
                    name={showPassword ? "eyeOff" : "eye"}
                    className="h-5 w-5"
                  />
                </button>
              </div>
            </div>
            {mode === "register" && error && (
              <p role="alert" className="text-sm leading-6 text-[#8B382E]">
                {error}
              </p>
            )}
            <button type="submit" disabled={pending} className={buttonClass}>
              {pending && mode === "register"
                ? "CREATING ACCOUNT…"
                : "CREATE ACCOUNT"}
            </button>
          </form>
          <p className="mt-6 text-center text-sm text-[#6B594C]">
            Already feel at home?{" "}
            <button
              type="button"
              disabled={pending}
              onClick={() => changeMode("login")}
              className="font-medium underline underline-offset-4"
            >
              Log in
            </button>
          </p>
        </div>
      </div>
      <div
        className={`absolute inset-y-0 right-0 z-10 hidden w-1/2 overflow-hidden bg-[#C9B8A7] transition-transform duration-700 ease-in-out motion-reduce:transition-none md:block ${mode === "register" ? "-translate-x-full" : "translate-x-0"}`}
      >
        <Image
          src="/images/hero-placeholder.svg"
          alt=""
          fill
          sizes="50vw"
          priority
          className="object-cover"
        />
        <div className="absolute inset-0 bg-linear-to-t from-[#514238] via-[#514238]/25 to-transparent" />
        <div className="absolute inset-x-0 bottom-0 px-10 py-14 text-center text-[#F8F5EF] lg:px-16">
          <p className="mb-4 text-xs tracking-[0.2em]">
            SIMPLE RITUALS. EVERYDAY COMFORT.
          </p>
          <h2 className="font-serif text-4xl leading-tight">
            {mode === "login"
              ? "A little care starts here."
              : "Good to have you back."}
          </h2>
          <p className="mx-auto mt-5 max-w-xs text-sm leading-7 text-[#E9E0D5]">
            {mode === "login"
              ? "A space for your favorites, your rituals, and the little things that feel like you."
              : "Your everyday favorites are waiting. Come on in and make yourself at home."}
          </p>
          <button
            type="button"
            disabled={pending}
            onClick={() => changeMode(mode === "login" ? "register" : "login")}
            className="mt-7 border border-[#F8F5EF] px-10 py-3.5 text-xs tracking-widest hover:bg-[#F8F5EF] hover:text-[#514238] disabled:opacity-60"
          >
            {mode === "login" ? "REGISTER" : "LOG IN"}
          </button>
        </div>
      </div>
    </section>
  );
}
