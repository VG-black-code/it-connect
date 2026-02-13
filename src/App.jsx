import React, { useState } from "react";
import { Routes, Route } from "react-router-dom";
import Navbar from "./components/Navbar";
import Profile from "./components/Profile";
import EditProfile from "./components/EditProfile";
import Feed from "./components/Feed";
// import Sidebar from "./components/Sidebar";
import Rightbar from "./components/Rightbar";
import Upload from "./pages/Upload";
import Posts from "./pages/Posts";
import Login from "./components/Login";
import Signup from "./components/Signup";
import ForgotPassword from "./components/ForgotPassword";
import ResetPassword from "./components/ResetPassword";
import NotFound from "./components/NotFound";

export default function App() {
  const [currentUserInfo, setCurrentUserInfo] = useState(null); // ✅ store profile info for navbar

  return (
    <div className="min-h-screen bg-gray-100">
      <Navbar userInfo={currentUserInfo} /> {/* Pass current user info to Navbar */}

      <Routes>
        <Route
          path="/"
          element={
            <div className="flex flex-col md:flex-row gap-6 p-4 max-w-7xl mx-auto mt-20">
              {/* <Sidebar /> */}
              <Feed />
              <Rightbar />
            </div>
          }
        />
        <Route
          path="/profile"
          element={<Profile onProfileUpdate={setCurrentUserInfo} />}
        />
        <Route
          path="/edit-profile"
          element={<EditProfile />}
        />
        <Route
          path="/profile/:uid"
          element={<Profile onProfileUpdate={setCurrentUserInfo} />}
        />
        <Route
          path="/upload"
          element={<Upload />}
        />
        <Route
          path="/posts"
          element={<Posts />}
        />
        <Route
          path="/login"
          element={<Login />}
        />
        <Route
          path="/forgot-password"
          element={<ForgotPassword />}
        />
        <Route
          path="/auth/action"
          element={<ResetPassword />}
        />
        <Route
          path="/signup"
          element={<Signup />}
        />
        <Route
          path="*"
          element={<NotFound />}
        />
      </Routes>
    </div>
  );
}
