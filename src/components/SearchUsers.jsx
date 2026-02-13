// src/components/SearchUsers.jsx
import React, { useState } from "react";
import { searchUsersByUsername } from "../api/profile";
import { useNavigate } from "react-router-dom";

export default function SearchUsers() {
  const [q, setQ] = useState("");
  const [results, setResults] = useState([]);
  const navigate = useNavigate();

  const handleSearch = async (e) => {
    e.preventDefault();
    const res = await searchUsersByUsername(q.trim().toLowerCase());
    setResults(res);
  };

  return (
    <div className="max-w-md mx-auto p-4">
      <form onSubmit={handleSearch} className="flex gap-2">
        <input value={q} onChange={e=>setQ(e.target.value)} placeholder="Search username" className="flex-1 p-2 border rounded" />
        <button className="bg-blue-600 text-white px-3 rounded">Search</button>
      </form>

      <div className="mt-4 space-y-2">
        {results.map(u => (
          <div key={u.id} className="p-2 border rounded flex items-center justify-between">
            <div>
              <div className="font-semibold">{u.displayName || u.username}</div>
              <div className="text-sm text-gray-500">@{u.username}</div>
            </div>
            <button onClick={() => navigate(`/profile/${u.id}`)} className="text-blue-600">View</button>
          </div>
        ))}
      </div>
    </div>
  );
}
