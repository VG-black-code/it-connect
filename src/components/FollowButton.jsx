// src/components/FollowButton.jsx
import React, { useEffect, useState } from "react";
import { auth } from "../firebase";
import { followUser, unfollowUser, getUser } from "../api/profile";

export default function FollowButton({ targetUid }) {
  const current = auth.currentUser;
  const [isFollowing, setIsFollowing] = useState(false);
  const [loading, setLoading] = useState(false);

  useEffect(() => {
    let mounted = true;
    (async () => {
      if (!current) return;
      const me = await getUser(current.uid);
      if (!mounted) return;
      setIsFollowing(!!(me?.following || []).includes(targetUid));
    })();
    return () => (mounted = false);
  }, [current, targetUid]);

  const handleFollow = async () => {
    if (!current) return alert("Login to follow");
    setLoading(true);
    try {
      if (isFollowing) {
        await unfollowUser(current.uid, targetUid);
        setIsFollowing(false);
      } else {
        await followUser(current.uid, targetUid);
        setIsFollowing(true);
      }
    } catch (err) {
      console.error(err);
      alert("Action failed");
    } finally {
      setLoading(false);
    }
  };

  return (
    <button onClick={handleFollow} disabled={loading} className={`px-3 py-1 rounded ${isFollowing ? "bg-gray-200" : "bg-blue-600 text-white"}`}>
      {isFollowing ? "Following" : "Follow"}
    </button>
  );
}
