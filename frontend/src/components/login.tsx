import { useState, type FormEvent } from "react";
import { ArrowRight, User, } from "lucide-react";
import logo from "../assets/MQTT_logo.png";

interface LoginProps {
  onLogin: (name: string) => void;
}

export default function Login({ onLogin }: LoginProps) {
  const [name, setName] = useState("");
  const [touched, setTouched] = useState(false);

  const isValid = name.trim().length > 0;
  const showError = touched && !isValid;

  const handleSubmit = (e: FormEvent<HTMLFormElement>) => {
    e.preventDefault();
    setTouched(true);
    if (!isValid) return;
    onLogin(name.trim());
  };

  return (
    <div className="min-h-screen grid lg:grid-cols-2 bg-white">
      {/* Brand panel */}
      <aside className="relative hidden lg:flex flex-col justify-between overflow-hidden bg-slate-950 p-14 text-white">
        {/* Decorative glows */}
        <div className="pointer-events-none absolute -top-32 -left-32 h-96 w-96 rounded-full bg-emerald-500/20 blur-3xl" />
        <div className="pointer-events-none absolute -bottom-40 -right-24 h-[28rem] w-[28rem] rounded-full bg-teal-400/10 blur-3xl" />
        <div
          className="pointer-events-none absolute inset-0 opacity-[0.07]"
          style={{
            backgroundImage:
              "linear-gradient(to right, #fff 1px, transparent 1px), linear-gradient(to bottom, #fff 1px, transparent 1px)",
            backgroundSize: "44px 44px",
            maskImage:
              "radial-gradient(ellipse at center, black 30%, transparent 75%)",
            WebkitMaskImage:
              "radial-gradient(ellipse at center, black 30%, transparent 75%)",
          }}
        />

        <div className="relative flex items-center gap-3">
          <div className="flex h-11 w-11 items-center justify-center rounded-xl bg-white p-2 shadow-lg shadow-black/20">
            <img src={logo} alt="MQTT logo" className="h-full w-full object-contain" />
          </div>
          <span className="text-lg font-semibold tracking-tight">MQTT Chat</span>
        </div>

        <div className="relative max-w-md">
          <h2 className="text-5xl font-semibold leading-tight tracking-tight">
            Conversations,
            <span className="block text-green-400 bg-clip-text">
              without the delay.
            </span>
          </h2>
          <p className="mt-4 text-base leading-relaxed text-slate-400">
            A fast, lightweight chat experience that keeps everyone connected in real time.
          </p>
        </div>

        <p className="relative text-xs text-slate-500">
          © {new Date().getFullYear()} MQTT Chat. All rights reserved.
        </p>
      </aside>

      {/* Form panel */}
      <main className="flex items-center justify-center bg-slate-50 px-6 py-12 lg:bg-white">
        <div className="w-full max-w-sm">
          {/* Mobile brand */}
          <div className="mb-10 flex items-center gap-3 lg:hidden">
            <div className="flex h-11 w-11 items-center justify-center rounded-xl bg-white p-2 shadow-md ring-1 ring-slate-200">
              <img src={logo} alt="MQTT logo" className="h-full w-full object-contain" />
            </div>
            <span className="text-lg font-semibold tracking-tight text-slate-900">
              MQTT Chat
            </span>
          </div>

          <div className="rounded-3xl bg-white p-8 shadow-[0_20px_60px_-15px_rgba(15,23,42,0.15)] ring-1 ring-slate-200/70 lg:p-0 lg:shadow-none lg:ring-0">
            <h1 className="text-3xl font-semibold tracking-tight text-slate-900">
              Welcome back
            </h1>
            <p className="mt-2 text-sm text-slate-500">
              Enter your name to join the conversation.
            </p>

            <form onSubmit={handleSubmit} noValidate className="mt-8">
              <label
                htmlFor="name"
                className="mb-2 block text-sm font-medium text-slate-700"
              >
                Display name
              </label>

              <div className="relative">
                <User
                  size={18}
                  className={`pointer-events-none absolute left-4 top-1/2 -translate-y-1/2 transition-colors ${
                    showError ? "text-red-400" : "text-slate-400"
                  }`}
                />
                <input
                  id="name"
                  value={name}
                  onChange={(e) => setName(e.target.value)}
                  onBlur={() => setTouched(true)}
                  placeholder="e.g. Alex Johnson"
                  maxLength={30}
                  autoFocus
                  autoComplete="nickname"
                  aria-invalid={showError}
                  aria-describedby={showError ? "name-error" : undefined}
                  className={`w-full rounded-xl border bg-white py-3.5 pl-11 pr-4 text-sm text-slate-900 placeholder:text-slate-400 outline-none transition focus:ring-4 ${
                    showError
                      ? "border-red-300 focus:border-red-400 focus:ring-red-100"
                      : "border-slate-200 hover:border-slate-300 focus:border-emerald-500 focus:ring-emerald-100"
                  }`}
                />
              </div>

              <div className="mt-2 flex items-center justify-between text-xs">
                {showError ? (
                  <p id="name-error" className="text-red-500">
                    Please enter your name to continue.
                  </p>
                ) : (
                  <span className="text-slate-400">Visible to other participants</span>
                )}
                <span className="tabular-nums text-slate-400">{name.length}/30</span>
              </div>

              <button
                type="submit"
                disabled={!isValid}
                className="group mt-6 flex w-full items-center justify-center gap-2 rounded-xl bg-emerald-600 px-4 py-3.5 text-sm font-semibold text-white shadow-lg shadow-emerald-600/25 transition hover:bg-emerald-700 hover:shadow-emerald-700/30 focus:outline-none focus-visible:ring-4 focus-visible:ring-emerald-200 active:scale-[0.99] disabled:cursor-not-allowed disabled:bg-slate-200 disabled:text-slate-400 disabled:shadow-none"
              >
                Join Chat
                <ArrowRight
                  size={18}
                  className="transition-transform group-hover:translate-x-0.5 group-disabled:translate-x-0"
                />
              </button>
            </form>

            <p className="mt-8 text-center text-xs leading-relaxed text-slate-400">
              By joining, you agree to keep the conversation respectful.
            </p>
          </div>
        </div>
      </main>
    </div>
  );
}
