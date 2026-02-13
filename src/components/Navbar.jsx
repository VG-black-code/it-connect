import React, { useEffect, useState, useRef } from "react";
import { Link, useNavigate } from "react-router-dom";
import { auth, db } from "../firebase";
import {
  onAuthStateChanged,
  signOut
} from "firebase/auth";
import {
  collection,
  query,
  where,
  orderBy,
  limit,
  onSnapshot,
  getDocs,
  startAt,
  endAt,
  serverTimestamp,
  updateDoc,
  doc
} from "firebase/firestore";
import "../styles/Navbar.css";
import { Bell, Search, Menu, Home, Layers, User } from "lucide-react";

export default function Navbar() {
  const [user, setUser] = useState(null);
  const [searchQuery, setSearchQuery] = useState("");
  const [searchResults, setSearchResults] = useState([]);
  const [showSearchDropdown, setShowSearchDropdown] = useState(false);
  const [notifications, setNotifications] = useState([]);
  const [notifOpen, setNotifOpen] = useState(false);
  const [mobileOpen, setMobileOpen] = useState(false);
  const navigate = useNavigate();
  const searchTimeout = useRef(null);
  const dropdownRef = useRef(null);
  const notifRef = useRef(null);

  // auth listener
  useEffect(() => {
    const unsubscribe = onAuthStateChanged(auth, (u) => setUser(u));
    return () => unsubscribe();
  }, []);

  // real-time notifications listener
  useEffect(() => {
    if (!user) {
      setNotifications([]);
      return;
    }
    const q = query(
      collection(db, "notifications"),
      where("recipientId", "==", user.uid),
      orderBy("createdAt", "desc"),
      limit(20)
    );
    const unsub = onSnapshot(q, (snap) => {
      const items = snap.docs.map((d) => ({ id: d.id, ...d.data() }));
      setNotifications(items);
    });
    return () => unsub();
  }, [user]);

  // debounced search (tries firestore range query using displayNameLower field,
  // otherwise fetch limited users and filter locally)
  useEffect(() => {
    if (searchTimeout.current) clearTimeout(searchTimeout.current);
    if (!searchQuery || searchQuery.trim().length < 1) {
      setSearchResults([]);
      return;
    }

    searchTimeout.current = setTimeout(async () => {
      const qText = searchQuery.trim().toLowerCase();
      try {
        // Preferred: range query on displayNameLower (fast & indexed)
        const q = query(
          collection(db, "users"),
          orderBy("displayNameLower"),
          startAt(qText),
          endAt(qText + "\uf8ff"),
          limit(10)
        );
        const snap = await getDocs(q);
        if (!snap.empty) {
          const res = snap.docs.map((d) => ({ id: d.id, ...d.data() }));
          setSearchResults(res);
          setShowSearchDropdown(true);
          return;
        }
      } catch (err) {
        // if range query fails (missing index or displayNameLower), fallback
        console.warn("Range search failed, falling back to client filtering", err);
      }

      // Fallback: fetch few users and filter client-side (less ideal)
      try {
        const q2 = query(collection(db, "users"), orderBy("displayName"), limit(50));
        const snap2 = await getDocs(q2);
        const all = snap2.docs.map((d) => ({ id: d.id, ...d.data() }));
        const filtered = all.filter((u) =>
          (u.displayName || "").toLowerCase().includes(qText)
        ).slice(0, 10);
        setSearchResults(filtered);
        setShowSearchDropdown(true);
      } catch (err) {
        console.error("Search fallback failed", err);
      }
    }, 350); // 350ms debounce

    return () => {
      if (searchTimeout.current) clearTimeout(searchTimeout.current);
    };
  }, [searchQuery]);

  // click outside to close dropdowns
  useEffect(() => {
    function handleClick(e) {
      if (dropdownRef.current && !dropdownRef.current.contains(e.target)) {
        setShowSearchDropdown(false);
      }
      if (notifRef.current && !notifRef.current.contains(e.target)) {
        setNotifOpen(false);
      }
    }
    window.addEventListener("click", handleClick);
    return () => window.removeEventListener("click", handleClick);
  }, []);

  const handleLogout = async () => {
    await signOut(auth);
    setUser(null);
    navigate("/login");
  };

  const goToProfile = (uid) => {
    setShowSearchDropdown(false);
    setSearchQuery("");
    navigate(`/profile/${uid}`);
  };

  const markAsRead = async (notifId) => {
    try {
      const nDoc = doc(db, "notifications", notifId);
      await updateDoc(nDoc, { read: true });
    } catch (err) {
      console.error("Failed to mark read", err);
    }
  };

  const handleNotifClick = (notif) => {
    // example: navigate to profile or post depending on type
    if (notif.type === "follow" && notif.actorId) navigate(`/profile/${notif.actorId}`);
    if (notif.type === "comment" && notif.postId) navigate(`/project/${notif.postId}`);
    markAsRead(notif.id);
    setNotifOpen(false);
  };

  const handleMobileToggle = () => {
    setMobileOpen((v) => !v);
  };

  const menu = [
    { name: "Home", icon: <Home size={18} />, path: "/" },
    { name: "Search", icon: <Search size={18} />, path: "/search" },
    { name: "Posts", icon: <Layers size={18} />, path: "/posts" },
    { name: "Messages", icon: <Bell size={18} />, path: "/messages" },
    { name: "Profile", icon: <User size={18} />, path: "/profile" },
    { name: "Edit Profile", icon: <User size={18} />, path: "/edit-profile" },
  ];

  return (
    <nav className="navbar">
      <div className="nav-left">
        <div className="mobile-menu-btn" onClick={handleMobileToggle} aria-label="Open menu">
          <div className={`hamburger-unique ${mobileOpen ? "open" : ""}`}>
            <span className="bar" />
            <span className="bar" />
            <span className="bar" />
          </div>
        </div>
        <h1 className="logo" onClick={() => navigate("/")}>TechConnect</h1>
      </div>

      {/* center search (responsive) */}
      <div className={`search-area ${mobileOpen ? "mobile-open" : ""}`}>
        <div className="search-input-wrapper" ref={dropdownRef}>
          <Search size={16} className="search-icon" />
          <input
            value={searchQuery}
            onChange={(e) => setSearchQuery(e.target.value)}
            onFocus={() => { if (searchResults.length) setShowSearchDropdown(true); }}
            placeholder="Search users..."
            className="search-input"
          />
          {showSearchDropdown && searchResults.length > 0 && (
            <div className="search-dropdown">
              {searchResults.map((u) => (
                <div key={u.uid || u.id} className="search-item" onClick={() => goToProfile(u.uid || u.id)}>
                  <img src={u.photoURL || "/default-avatar.png"} alt="u" className="search-item-img" />
                  <div className="search-item-info">
                    <div className="search-item-name">{u.displayName || u.email || "User"}</div>
                    <div className="search-item-sub">{u.role || ""}</div>
                  </div>
                </div>
              ))}
            </div>
          )}
          {showSearchDropdown && searchResults.length === 0 && (
            <div className="search-dropdown no-res">No users found</div>
          )}
        </div>
      </div>

      <div className="nav-right">
        {/* notifications */}
        {user && (
          <div className="notif-wrapper" ref={notifRef}>
            <button className="notif-btn" onClick={() => setNotifOpen((v) => !v)} aria-label="Notifications">
              <Bell size={18} />
              {notifications.some(n => !n.read) && <span className="notif-dot" />}
            </button>

            {notifOpen && (
              <div className="notif-dropdown">
                <div className="notif-header">Notifications</div>
                <div className="notif-list">
                  {notifications.length === 0 && <div className="notif-empty">No notifications</div>}
                  {notifications.map((n) => (
                    <div key={n.id} className={`notif-row ${n.read ? "read" : "unread"}`} onClick={() => handleNotifClick(n)}>
                      <div className="notif-msg">{n.message}</div>
                      <div className="notif-time small">{n.createdAt?.toDate ? n.createdAt.toDate().toLocaleString() : ""}</div>
                    </div>
                  ))}
                </div>
                <div className="notif-footer">
                  <Link to="/notifications" onClick={() => setNotifOpen(false)}>See all</Link>
                </div>
              </div>
            )}
          </div>
        )}

        {/* auth / profile */}
        {user ? (
          <>
            <Link to={`/profile/${user.uid}`}>
              <img src={user.photoURL || "/default-avatar.png"} alt="profile" className="nav-profile-pic" />
            </Link>
            <span className="nav-username">{user.displayName || user.email}</span>
            <button className="logout-btn" onClick={handleLogout}>Logout</button>
          </>
        ) : (
          <div className="nav-auth">
            <Link to="/login"><button className="login-btn">Login</button></Link>
            <Link to="/signup"><button className="signup-btn">Sign Up</button></Link>
          </div>
        )}
      </div>

      {/* Sidebar overlay for mobile */}
      {mobileOpen && (
        <div className="sidebar-overlay" onClick={() => setMobileOpen(false)}>
          <div className="sidebar-panel" onClick={(e) => e.stopPropagation()}>
            <div className="sidebar-panel-header">
              <div className="hamburger-close" onClick={() => setMobileOpen(false)}>
                <span />
                <span />
              </div>
              <div className="sidebar-title">Menu</div>
            </div>
            <div className="sidebar-panel-menu">
              {menu.map((m) => (
                <button
                  key={m.name}
                  className="sidebar-panel-item"
                  onClick={() => {
                    setMobileOpen(false);
                    navigate(m.path);
                  }}
                >
                  <span className="icon">{m.icon}</span>
                  <span className="label">{m.name}</span>
                </button>
              ))}
            </div>
          </div>
        </div>
      )}
    </nav>
  );
}
