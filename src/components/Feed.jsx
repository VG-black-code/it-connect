import React, { useEffect, useState } from "react";
import { collection, onSnapshot, orderBy, query } from "firebase/firestore";
import { db } from "../firebase";

export default function Feed() {
  const [posts, setPosts] = useState([]);

  useEffect(() => {
    // Real-time updates
    const q = query(collection(db, "posts"), orderBy("createdAt", "desc"));
    const unsubscribe = onSnapshot(q, (snapshot) => {
      const postData = snapshot.docs.map((doc) => ({
        id: doc.id,
        ...doc.data(),
      }));
      setPosts(postData);
    });

    return () => unsubscribe();
  }, []);

  return (
    <div className="flex-1 space-y-6">
      {posts.length === 0 ? (
        <p className="text-center text-gray-500 mt-10">No posts yet — upload something!</p>
      ) : (
        posts.map((post) => (
          <div
            key={post.id}
            className="bg-white shadow-md rounded-2xl p-4 border border-gray-100"
          >
            {/* User Info */}
            <div className="flex items-center mb-3">
              <img
                src={post.userPhoto || "/default-avatar.png"}
                alt={post.userName}
                className="w-10 h-10 rounded-full mr-3 object-cover"
              />
              <div>
                <h3 className="font-semibold text-gray-800">{post.userName}</h3>
                <p className="text-xs text-gray-500">
                  {post.createdAt?.toDate
                    ? post.createdAt.toDate().toLocaleString()
                    : "Just now"}
                </p>
              </div>
            </div>

            {/* Image / Video */}
            {post.imageUrl && (
              <div className="mb-3">
                {post.imageUrl.endsWith(".mp4") ? (
                  <video
                    src={post.imageUrl}
                    controls
                    className="rounded-lg w-full object-cover"
                  />
                ) : (
                  <img
                    src={post.imageUrl}
                    alt="Post"
                    className="rounded-lg w-full object-cover"
                  />
                )}
              </div>
            )}

            {/* Caption */}
            {post.caption && (
              <p className="text-gray-700 text-sm">{post.caption}</p>
            )}
          </div>
        ))
      )}
    </div>
  );
}
