import { useEffect, useRef, useState } from "react";
import { Link, useLocation } from "react-router-dom";
import PersonOutlineRoundedIcon from "@mui/icons-material/PersonOutlineRounded";
import LogoutRoundedIcon from "@mui/icons-material/LogoutRounded";
import PlaceOutlinedIcon from "@mui/icons-material/PlaceOutlined";
import { countries } from "../data/countries";
import { useAuth } from "../context/AuthContext";
import { useRegion } from "../context/RegionContext";

/* Country chip for the dark-blue top bar (native <select> = works well on mobile/tablet). */
export function HeaderRegionChip() {
  const { region, setRegionSlug } = useRegion();
  return (
    <label className="relative inline-flex shrink-0 cursor-pointer items-center gap-1 rounded-full bg-white/15 px-2.5 py-0.5 text-[12px] font-bold text-white transition hover:bg-white/25 sm:text-[13px]">
      <PlaceOutlinedIcon sx={{ fontSize: 16 }} />
      <span>{region ? region.flag : "🌍"}</span>
      <span className="max-sm:hidden">{region ? region.label : "Global"}</span>
      <select
        aria-label="Choose your country for local health articles"
        value={region?.slug || ""}
        onChange={(event) => setRegionSlug(event.target.value)}
        className="absolute inset-0 h-full w-full cursor-pointer opacity-0"
      >
        <option value="">Global (all countries)</option>
        {countries.map((item) => <option key={item.slug} value={item.slug}>{item.flag} {item.name}</option>)}
      </select>
    </label>
  );
}

/* Desktop / tablet: Login button, or account menu when signed in. Hidden on phones (use drawer). */
export function HeaderAuthButton() {
  const { user, logout } = useAuth();
  const [open, setOpen] = useState(false);
  const ref = useRef(null);
  const location = useLocation();

  useEffect(() => setOpen(false), [location.pathname]);
  useEffect(() => {
    const close = (event) => { if (ref.current && !ref.current.contains(event.target)) setOpen(false); };
    document.addEventListener("mousedown", close);
    return () => document.removeEventListener("mousedown", close);
  }, []);

  if (!user) {
    return (
      <Link to="/login/" className="inline-flex h-10 shrink-0 items-center gap-1.5 rounded-full bg-[#123c8c] px-4 text-sm font-extrabold text-white transition hover:bg-[#079da7] max-sm:hidden">
        <PersonOutlineRoundedIcon sx={{ fontSize: 20 }} /> Login
      </Link>
    );
  }
  return (
    <div ref={ref} className="relative max-sm:hidden">
      <button type="button" onClick={() => setOpen(!open)} aria-expanded={open} aria-label="Account menu" className="grid h-10 w-10 place-items-center rounded-full bg-[#123c8c] text-sm font-extrabold uppercase text-white transition hover:bg-[#079da7]">
        {user.name?.[0] || "U"}
      </button>
      {open && (
        <div className="absolute right-0 top-12 z-[100] w-56 rounded-xl bg-white p-2 shadow-[0_15px_35px_rgba(15,42,82,0.15)]">
          <p className="truncate px-3 py-2 text-sm font-extrabold text-[#123c8c]">{user.name}</p>
          <button type="button" onClick={logout} className="flex w-full items-center gap-2 rounded-lg px-3 py-2.5 text-left text-sm font-semibold text-[#263b5b] hover:bg-[#eff8f8] hover:text-[#079da7]">
            <LogoutRoundedIcon sx={{ fontSize: 19 }} /> Sign out
          </button>
        </div>
      )}
    </div>
  );
}

/* Mobile drawer block (phones + tablets using the drawer). */
export function MobileAuthLinks({ closeMobile }) {
  const { user, logout } = useAuth();
  if (user) {
    return (
      <div className="flex items-center justify-between gap-3 border-b border-[#edf1f3] py-4">
        <span className="truncate text-[16px] font-bold text-[#263b5b]">Hi, {user.name}</span>
        <button type="button" onClick={() => { logout(); closeMobile(); }} className="rounded-lg bg-[#eff8f7] px-4 py-2 text-sm font-extrabold text-[#079da7]">Sign out</button>
      </div>
    );
  }
  return (
    <div className="grid grid-cols-2 gap-3 border-b border-[#edf1f3] py-4">
      <Link to="/login/" onClick={closeMobile} className="rounded-lg bg-[#123c8c] px-4 py-3 text-center text-[15px] font-extrabold text-white">Login</Link>
      <Link to="/register/" onClick={closeMobile} className="rounded-lg border border-[#123c8c] px-4 py-3 text-center text-[15px] font-extrabold text-[#123c8c]">Register</Link>
    </div>
  );
}
