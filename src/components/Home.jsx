import React, { useEffect, useState } from "react";
import { collection, onSnapshot, orderBy, query } from "firebase/firestore";
import { db } from "../firebase";

export default function Home() {
  const [posts, setPosts] = useState([]);

  useEffect(() => {
    const q = query(collection(db, "posts"), orderBy("createdAt", "desc"));
    const unsub = onSnapshot(q, (snapshot) => {
      setPosts(snapshot.docs.map((doc) => ({ id: doc.id, ...doc.data() })));
    });
    return unsub;
  }, []);

  return (
    <div className="flex flex-col items-center p-4 bg-gray-50 min-h-screen">
      {posts.map((post) => (
        <div
          key={post.id}
          className="bg-white shadow-md rounded-2xl w-full max-w-lg mb-6 overflow-hidden"
        >
          <div className="flex items-center gap-3 p-3">
            <img
              src={post.userPhoto || "/default-avatar.png"}
              alt={post.userName}
              className="w-10 h-10 rounded-full object-cover"
            />
            <span className="font-semibold text-gray-800">{post.userName}</span>
          </div>

          {post.imageUrl && (
            <div>
              {post.imageUrl.endsWith(".mp4") ? (
                <video src={post.imageUrl} controls className="w-full" />
              ) : (
                <img
                  src={post.imageUrl}
                  alt="post"
                  className="w-full object-cover"
                />
              )}
            </div>
          )}

          <div className="p-3">
            <p className="text-gray-700">{post.caption}</p>
          </div>
        </div>
      ))}
    </div>
  );
}
