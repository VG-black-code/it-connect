import React from "react";
import { Home, Search, Layers, Bell, User } from "lucide-react";
import { useNavigate, useLocation } from "react-router-dom";
import "../styles/Sidebar.css";

export default function Sidebar() {
  const navigate = useNavigate();
  const location = useLocation();

  const menu = [
    { name: "Home", icon: <Home size={18} />, path: "/" },
    { name: "Search", icon: <Search size={18} />, path: "/search" },
    { name: "Posts", icon: <Layers size={18} />, path: "/posts" },
    { name: "Messages", icon: <Bell size={18} />, path: "/messages" },
    { name: "Profile", icon: <User size={18} />, path: "/profile" },
  ];

  return (
    <aside className="sidebar">
      <div className="sidebar-inner">
        {menu.map((m) => {
          const active = location.pathname === m.path;
          return (
            <button
              key={m.name}
              className={`sidebar-item ${active ? "active" : ""}`}
              onClick={() => navigate(m.path)}
            >
              <span className="icon">{m.icon}</span>
              <span className="label">{m.name}</span>
            </button>
          );
        })}
      </div>
    </aside>
  );
}
