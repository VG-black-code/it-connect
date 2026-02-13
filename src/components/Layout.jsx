import { Outlet } from "react-router-dom";
import Topbar from "./Topbar";
import Sidebar from "./Sidebar";
import Rightbar from "./Rightbar";

export default function Layout() {
  return (
    <div className="min-h-screen">
      <Topbar />
      <div className="mx-auto max-w-7xl px-4 sm:px-6 lg:px-8 py-6 grid grid-cols-12 gap-6">
        <aside className="col-span-12 md:col-span-3 space-y-6">
          <ProfileCard />
          <Sidebar />
        </aside>
        <main className="col-span-12 md:col-span-6 space-y-6">
          <Composer />
          <Outlet />
        </main>
        <aside className="col-span-12 md:col-span-3 space-y-6">
          <Rightbar />
        </aside>
      </div>
    </div>
  );
}

function ProfileCard() {
  return (
    <div className="card p-5">
      <div className="flex items-center gap-4">
        <img
          src="https://i.pravatar.cc/64?img=12"
          alt="Vijay Kumar"
          className="h-12 w-12 rounded-full"
        />
        <div>
          <p className="font-semibold">Vijay Kumar</p>
          <p className="text-sm text-slate-500">Web Developer</p>
        </div>
      </div>
      <div className="mt-5 grid grid-cols-2 gap-3">
        <div className="card p-3 text-center">
          <p className="text-xl font-semibold">1,200</p>
          <p className="text-xs text-slate-500">Followers</p>
        </div>
        <div className="card p-3 text-center">
          <p className="text-xl font-semibold">500</p>
          <p className="text-xs text-slate-500">Following</p>
        </div>
      </div>
      <button className="btn-primary mt-5 w-full">Upload Project</button>
    </div>
  );
}

function Composer() {
  return (
    <div className="card p-4">
      <input className="input" placeholder="What's on your mind?" />
    </div>
  );
}
