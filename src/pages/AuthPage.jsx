import { useState } from "react";
import { Link, useNavigate, useSearchParams } from "react-router-dom";
import VisibilityOutlinedIcon from "@mui/icons-material/VisibilityOutlined";
import VisibilityOffOutlinedIcon from "@mui/icons-material/VisibilityOffOutlined";
import { useAuth } from "../context/AuthContext";

const field = "w-full min-w-0 rounded-xl border border-[#dce8ed] bg-white px-4 py-3 text-sm font-semibold text-[#19314d] outline-none transition focus:border-[#079da7] focus:ring-2 focus:ring-[#079da7]/15";

// mode = "login" | "register"   (routes: /login/ and /register/)
export default function AuthPage({ mode = "login" }) {
  const isRegister = mode === "register";
  const { login, register } = useAuth();
  const navigate = useNavigate();
  const [params] = useSearchParams();
  const rawRedirect = params.get("redirect") || "/";
  const redirect = rawRedirect.startsWith("/") && !rawRedirect.startsWith("//") ? rawRedirect : "/";

  const [form, setForm] = useState({ name: "", email: "", password: "", role: "reader" });
  const [show, setShow] = useState(false);
  const [error, setError] = useState("");
  const [busy, setBusy] = useState(false);
  const set = (key) => (event) => setForm({ ...form, [key]: event.target.value });

  const submit = async (event) => {
    event.preventDefault();
    setError("");
    if (isRegister && form.name.trim().length < 2) return setError("Please enter your name.");
    if (form.password.length < 8) return setError("Password must be at least 8 characters.");
    setBusy(true);
    try {
      if (isRegister) await register({ name: form.name.trim(), email: form.email.trim(), password: form.password, role: form.role });
      else await login({ email: form.email.trim(), password: form.password });
      navigate(redirect);
    } catch (err) {
      setError(err.message || "Something went wrong. Please try again.");
    } finally { setBusy(false); }
  };

  const other = isRegister ? "/login/" : "/register/";

  return (
    <main className="mx-auto w-[calc(100%-2rem)] max-w-[1400px] py-10 lg:w-[calc(100%-4rem)] max-md:py-7">
      <div className="mx-auto max-w-md rounded-2xl border border-[#e2ebef] bg-white p-7 shadow-[0_8px_25px_rgba(18,60,140,0.05)] max-sm:p-5">
        <p className="mb-1 text-center text-xs font-extrabold uppercase tracking-[.18em] text-[#079da7]">Global Health Sphere</p>
        <h1 className="mb-1 !text-3xl">{isRegister ? "Create your account" : "Welcome back"}</h1>
        <p className="mb-5 text-center text-sm text-[#52647a]">
          {isRegister ? "Join the discussions on the Doctors and Resources pages." : "Log in to vote, post and comment in the community."}
        </p>

        <form onSubmit={submit} className="grid gap-4" noValidate>
          {isRegister && (
            <label className="grid gap-1 text-sm font-bold text-[#19314d]">Name
              <input className={field} value={form.name} onChange={set("name")} autoComplete="name" required />
            </label>
          )}
          <label className="grid gap-1 text-sm font-bold text-[#19314d]">Email
            <input className={field} type="email" value={form.email} onChange={set("email")} autoComplete="email" required />
          </label>
          <label className="grid gap-1 text-sm font-bold text-[#19314d]">Password
            <span className="relative flex items-center">
              <input className={`${field} pr-12`} type={show ? "text" : "password"} value={form.password} onChange={set("password")} autoComplete={isRegister ? "new-password" : "current-password"} required minLength={8} />
              <button type="button" onClick={() => setShow(!show)} aria-label={show ? "Hide password" : "Show password"} className="absolute right-3 text-[#52647a]">
                {show ? <VisibilityOffOutlinedIcon fontSize="small" /> : <VisibilityOutlinedIcon fontSize="small" />}
              </button>
            </span>
          </label>
          {isRegister && (
            <label className="grid gap-1 text-sm font-bold text-[#19314d]">I am a
              <select className={field} value={form.role} onChange={set("role")}>
                <option value="reader">Reader</option>
                <option value="patient_caregiver">Patient / caregiver</option>
                <option value="healthcare_professional">Healthcare professional (self-declared)</option>
              </select>
              <span className="text-xs font-medium text-[#52647a]">A “Verified” badge is only added by our editorial team after credential checks.</span>
            </label>
          )}

          {error && <p role="alert" className="rounded-lg bg-[#fdecea] p-3 text-sm font-semibold text-[#9b2c1f]">{error}</p>}

          <button disabled={busy} className="rounded-xl bg-[#123c8c] px-6 py-3 text-sm font-extrabold text-white shadow-sm transition hover:-translate-y-0.5 hover:bg-[#079da7] disabled:opacity-60">
            {busy ? "Please wait…" : isRegister ? "Create account" : "Login"}
          </button>
        </form>

        {isRegister && (
          <p className="mt-4 text-center text-xs leading-5 text-[#52647a]">
            By registering you agree to our <Link className="font-bold text-[#123c8c] underline" to="/terms-and-conditions/">Terms</Link> and <Link className="font-bold text-[#123c8c] underline" to="/privacy-policy/">Privacy Policy</Link>.
          </p>
        )}
        <p className="mt-4 text-center text-sm text-[#34445d]">
          {isRegister ? "Already have an account?" : "New here?"}{" "}
          <Link className="font-extrabold text-[#123c8c] hover:text-[#079da7]" to={`${other}${rawRedirect !== "/" ? `?redirect=${encodeURIComponent(redirect)}` : ""}`}>
            {isRegister ? "Login" : "Create an account"}
          </Link>
        </p>
      </div>
    </main>
  );
}
