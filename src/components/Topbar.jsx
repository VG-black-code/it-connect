import { Link, NavLink } from "react-router-dom";
import { MagnifyingGlassIcon, BellIcon, PlusIcon } from "@heroicons/react/24/outline";
import logo from "../LOD1.png";

export default function Topbar() {
  return (
    <header className="sticky top-0 z-40 bg-white/80 backdrop-blur border-b border-slate-100">
      <div className="mx-auto max-w-7xl px-4 sm:px-6 lg:px-8 h-16 flex items-center justify-between">
        <div className="flex items-center gap-3">
          <Link to="/" className="flex items-center gap-2">
            <div className="h-9 w-9 rounded-lg bg-brand-600 grid place-items-center text-white font-bold">T</div>
            <span className="text-lg font-semibold">TechConnect</span>
          </Link>
          <nav className="hidden md:flex items-center gap-1 ml-6">
            <TopLink to="/" label="Home" />
            <TopLink to="/posts" label="Posts" />
            <TopLink to="/projects" label="Projects" />
          </nav>
        </div>

        <div className="flex items-center gap-3 w-96 max-w-full">
          <div className="relative flex-1">
            <MagnifyingGlassIcon className="h-5 w-5 absolute left-3 top-2.5 text-slate-400" />
            <input className="input pl-10" placeholder="Search" />
          </div>
          <button className="btn-ghost h-10 w-10 rounded-full">
            <BellIcon className="h-5 w-5" />
          </button>
          <img src={logo} alt="User" className="h-9 w-9 rounded-full object-cover ring-2 ring-brand-100" />
        </div>
      </div>
    </header>
  );
}

function TopLink({ to, label }) {
  return (
    <NavLink
      to={to}
      className={({ isActive }) =>
        `px-4 py-2 rounded-lg text-sm font-medium ${
          isActive ? "bg-slate-100 text-slate-900" : "text-slate-600 hover:bg-slate-50"
        }`
      }
    >
      {label}
    </NavLink>
  );
}
