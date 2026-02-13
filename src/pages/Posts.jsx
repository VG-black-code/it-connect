import React, { useEffect, useState } from "react";
import { auth, db } from "../firebase";
import {
  collection,
  query,
  where,
  getDocs,
  orderBy,
  doc,
  getDoc,
} from "firebase/firestore";
import { Heart, MessageCircle, Share2, Filter, Image as ImageIcon, Video } from "lucide-react";
import PostCard from "../components/PostCard";
import "../styles/Posts.css";

export default function Posts() {
  const [posts, setPosts] = useState([]);
  const [filteredPosts, setFilteredPosts] = useState([]);
  const [filterType, setFilterType] = useState("all"); // all, image, video
  const [loading, setLoading] = useState(true);
  const [user, setUser] = useState(null);
  const [followedUsers, setFollowedUsers] = useState([]);

  // Get current user
  useEffect(() => {
    const currentUser = auth.currentUser;
    if (currentUser) {
      setUser(currentUser);
    }
  }, []);

  // Fetch followed users
  useEffect(() => {
    if (!user) return;

    const fetchFollowedUsers = async () => {
      try {
        const userDocRef = doc(db, "users", user.uid);
        const userDoc = await getDoc(userDocRef);
        const following = userDoc.data()?.following || [];
        setFollowedUsers([...following, user.uid]); // Include self
      } catch (err) {
        console.error("Error fetching followed users:", err);
      }
    };

    fetchFollowedUsers();
  }, [user]);

  // Fetch posts from current user and followed users
  useEffect(() => {
    if (followedUsers.length === 0) {
      setLoading(false);
      return;
    }

    const fetchPosts = async () => {
      try {
        setLoading(true);
        const allPosts = [];

        // Fetch posts from each followed user
        for (const uid of followedUsers) {
          try {
            const q = query(
              collection(db, "posts"),
              where("authorId", "==", uid),
              orderBy("createdAt", "desc")
            );
            const snap = await getDocs(q);
            const userPosts = snap.docs.map((d) => ({
              id: d.id,
              ...d.data(),
            }));
            allPosts.push(...userPosts);
          } catch (err) {
            console.error(`Error fetching posts for user ${uid}:`, err);
          }
        }

        // Sort all posts by date
        allPosts.sort(
          (a, b) => (b.createdAt?.seconds || 0) - (a.createdAt?.seconds || 0)
        );

        setPosts(allPosts);
      } catch (err) {
        console.error("Error fetching posts:", err);
      } finally {
        setLoading(false);
      }
    };

    fetchPosts();
  }, [followedUsers]);

  // Filter posts based on type
  useEffect(() => {
    let filtered = posts;

    if (filterType === "image") {
      filtered = posts.filter((post) => post.image);
    } else if (filterType === "video") {
      filtered = posts.filter((post) => post.video);
    }

    setFilteredPosts(filtered);
  }, [posts, filterType]);

  return (
    <div className="posts-page">
      <div className="posts-container">
        {/* Header with filter */}
        <div className="posts-header">
          <h1>Posts & Projects</h1>
          <div className="filter-buttons">
            <button
              className={`filter-btn ${filterType === "all" ? "active" : ""}`}
              onClick={() => setFilterType("all")}
            >
              <Filter size={16} />
              All
            </button>
            <button
              className={`filter-btn ${filterType === "image" ? "active" : ""}`}
              onClick={() => setFilterType("image")}
            >
              <ImageIcon size={16} />
              Images
            </button>
            <button
              className={`filter-btn ${filterType === "video" ? "active" : ""}`}
              onClick={() => setFilterType("video")}
            >
              <Video size={16} />
              Videos
            </button>
          </div>
        </div>

        {/* Posts Grid */}
        {loading ? (
          <div className="loading-spinner">Loading posts...</div>
        ) : filteredPosts.length === 0 ? (
          <div className="no-posts">
            <p>No posts yet. Follow users to see their posts!</p>
          </div>
        ) : (
          <div className="posts-grid">
            {filteredPosts.map((post) => (
              <PostCard key={post.id} post={post} currentUser={user} />
            ))}
          </div>
        )}
      </div>
    </div>
  );
}
