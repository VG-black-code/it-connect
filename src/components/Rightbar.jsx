import React, { useState } from "react";

export default function Rightbar() {
  const [following, setFollowing] = useState(false);

  return (
    <aside className="space-y-6">
      {/* Trending */}
      <div className="card p-5">
        <h4 className="font-semibold mb-4">Trending Projects</h4>

        <div className="flex items-center justify-between py-2">
          <div>
            <div className="trend-title font-medium">React Boilerplate</div>
            <div className="text-slate-500 text-xs">#starter</div>
          </div>
          <span className="badge">↻ 120</span>
        </div>

        <div className="flex items-center justify-between py-2">
          <div>
            <div className="trend-title font-medium">ML-API</div>
            <div className="text-slate-500 text-xs">#ml</div>
          </div>
          <span className="badge">↻ 96</span>
        </div>
      </div>

      {/* Featured creator */}
      <div className="card p-5">
        <h4 className="font-semibold mb-4">Featured Creator</h4>
        <div className="flex items-center gap-3">
          <img
            src="https://i.pravatar.cc/60?img=47"
            alt="Karan Mehta"
            className="h-10 w-10 rounded-full"
          />
          <div className="flex-1">
            <div className="name text-sm font-medium">Karan Mehta</div>
            <div className="text-slate-500 text-xs">DevOps</div>
          </div>
          <button
            onClick={() => setFollowing((v) => !v)}
            className={`px-3 py-1.5 text-sm rounded-lg border transition-colors ${
              following
                ? "bg-slate-100 text-slate-700 border-slate-200"
                : "bg-brand-600 text-white border-brand-600 hover:bg-brand-700"
            }`}
          >
            {following ? "Following" : "Follow"}
          </button>
        </div>
      </div>
    </aside>
  );
}
