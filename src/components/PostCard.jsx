import React, { useEffect, useState } from "react";
import {
  Heart,
  MessageCircle,
  Share2,
  Star,
  X,
} from "lucide-react";
import { useNavigate } from "react-router-dom";
import {
  doc,
  updateDoc,
  arrayUnion,
  arrayRemove,
  getDoc,
  collection,
  addDoc,
  query,
  where,
  getDocs,
  deleteDoc,
} from "firebase/firestore";
import { db } from "../firebase";
import "../styles/PostCard.css";

export default function PostCard({ post, currentUser }) {
  const [isLiked, setIsLiked] = useState(false);
  const [likeCount, setLikeCount] = useState(post.likes?.length || 0);
  const [showComments, setShowComments] = useState(false);
  const [comments, setComments] = useState([]);
  const [newComment, setNewComment] = useState("");
  const [rating, setRating] = useState(0);
  const [userRating, setUserRating] = useState(0);
  const [author, setAuthor] = useState(null);
  const [showModal, setShowModal] = useState(false);
  const [modalType, setModalType] = useState(null); // 'image' or 'video'
  const navigate = useNavigate();

  // Check if current user liked the post
  useEffect(() => {
    if (currentUser && post.likes?.includes(currentUser.uid)) {
      setIsLiked(true);
    }
  }, [currentUser, post]);

  // Fetch post author
  useEffect(() => {
    const fetchAuthor = async () => {
      try {
        const userDoc = await getDoc(doc(db, "users", post.authorId));
        if (userDoc.exists()) {
          setAuthor(userDoc.data());
        }
      } catch (err) {
        console.error("Error fetching author:", err);
      }
    };
    fetchAuthor();
  }, [post.authorId]);

  // Fetch comments
  useEffect(() => {
    const fetchComments = async () => {
      try {
        const q = query(
          collection(db, "comments"),
          where("postId", "==", post.id)
        );
        const snap = await getDocs(q);
        const commentsData = await Promise.all(
          snap.docs.map(async (d) => {
            const userData = await getDoc(doc(db, "users", d.data().userId));
            return {
              id: d.id,
              ...d.data(),
              userInfo: userData.data(),
            };
          })
        );
        setComments(commentsData);
      } catch (err) {
        console.error("Error fetching comments:", err);
      }
    };
    if (showComments) {
      fetchComments();
    }
  }, [showComments, post.id]);

  // Like post
  const handleLike = async () => {
    if (!currentUser) {
      navigate("/login");
      return;
    }

    try {
      const postRef = doc(db, "posts", post.id);
      if (isLiked) {
        await updateDoc(postRef, {
          likes: arrayRemove(currentUser.uid),
        });
        setLikeCount(likeCount - 1);
      } else {
        await updateDoc(postRef, {
          likes: arrayUnion(currentUser.uid),
        });
        setLikeCount(likeCount + 1);
      }
      setIsLiked(!isLiked);
    } catch (err) {
      console.error("Error liking post:", err);
    }
  };

  // Add comment
  const handleAddComment = async () => {
    if (!currentUser || !newComment.trim()) return;

    try {
      await addDoc(collection(db, "comments"), {
        postId: post.id,
        userId: currentUser.uid,
        text: newComment,
        createdAt: new Date(),
      });
      setNewComment("");
      // Refresh comments
      const q = query(
        collection(db, "comments"),
        where("postId", "==", post.id)
      );
      const snap = await getDocs(q);
      const commentsData = await Promise.all(
        snap.docs.map(async (d) => {
          const userData = await getDoc(doc(db, "users", d.data().userId));
          return {
            id: d.id,
            ...d.data(),
            userInfo: userData.data(),
          };
        })
      );
      setComments(commentsData);
    } catch (err) {
      console.error("Error adding comment:", err);
    }
  };

  // Delete comment
  const handleDeleteComment = async (commentId) => {
    try {
      await deleteDoc(doc(db, "comments", commentId));
      setComments(comments.filter((c) => c.id !== commentId));
    } catch (err) {
      console.error("Error deleting comment:", err);
    }
  };

  // Rate post
  const handleRate = async (stars) => {
    if (!currentUser) {
      navigate("/login");
      return;
    }

    try {
      const postRef = doc(db, "posts", post.id);
      const ratings = post.ratings || {};
      ratings[currentUser.uid] = stars;

      await updateDoc(postRef, { ratings });
      setUserRating(stars);

      // Calculate average rating
      const allRatings = Object.values(ratings);
      const avg =
        allRatings.reduce((a, b) => a + b, 0) / allRatings.length;
      setRating(avg);
    } catch (err) {
      console.error("Error rating post:", err);
    }
  };

  // Share post
  const handleShare = async () => {
    const message = `Check out this post: ${post.caption || post.description}`;
    if (navigator.share) {
      try {
        await navigator.share({
          text: message,
          url: window.location.href,
        });
      } catch (err) {
        console.error("Error sharing:", err);
      }
    } else {
      // Fallback: copy to clipboard
      navigator.clipboard.writeText(window.location.href);
      alert("Link copied to clipboard!");
    }
  };

  // Open modal to view full image/video
  const openModal = (type) => {
    setModalType(type);
    setShowModal(true);
  };

  const closeModal = () => {
    setShowModal(false);
    setModalType(null);
  };

  if (!author) return null;

  return (
    <>
      <div className="post-card">
        {/* Author info */}
        <div className="post-author">
          <img
            src={author.photoURL || "/default-avatar.png"}
            alt={author.displayName}
            className="author-pic"
            onClick={() => navigate(`/profile/${post.authorId}`)}
          />
          <div className="author-info">
            <h4 onClick={() => navigate(`/profile/${post.authorId}`)}>
              {author.displayName || author.email}
            </h4>
            <p className="post-date">
              {post.createdAt?.toDate?.() &&
                new Date(post.createdAt.toDate()).toLocaleDateString()}
            </p>
          </div>
        </div>

        {/* Post content */}
        <div className="post-content">
          {post.caption && <p className="post-caption">{post.caption}</p>}

          {/* Media grid */}
          <div className="post-media-grid">
            {post.image && (
              <div
                className="media-item image-item"
                onClick={() => openModal("image")}
              >
                <img src={post.image} alt="post" />
                <div className="media-overlay">Click to view</div>
              </div>
            )}
            {post.video && (
              <div
                className="media-item video-item"
                onClick={() => openModal("video")}
              >
                <video src={post.video} />
                <div className="media-overlay">Click to view</div>
              </div>
            )}
          </div>
        </div>

        {/* Rating */}
        {post.ratings && Object.keys(post.ratings).length > 0 && (
          <div className="post-rating">
            <div className="rating-display">
              <span className="rating-stars">
                {"★".repeat(Math.round(rating))}
              </span>
              <span className="rating-value">
                {rating.toFixed(1)} ({Object.keys(post.ratings).length})
              </span>
            </div>
          </div>
        )}

        {/* Actions */}
        <div className="post-actions">
          <button
            className={`action-btn ${isLiked ? "liked" : ""}`}
            onClick={handleLike}
          >
            <Heart size={18} fill={isLiked ? "currentColor" : "none"} />
            <span>{likeCount}</span>
          </button>
          <button
            className="action-btn"
            onClick={() => setShowComments(!showComments)}
          >
            <MessageCircle size={18} />
            <span>{comments.length}</span>
          </button>
          <button className="action-btn" onClick={handleShare}>
            <Share2 size={18} />
            <span>Share</span>
          </button>
        </div>

        {/* Rating section */}
        <div className="post-rating-section">
          <p className="rating-label">Rate this post:</p>
          <div className="star-rating">
            {[1, 2, 3, 4, 5].map((star) => (
              <button
                key={star}
                className={`star ${star <= userRating ? "active" : ""}`}
                onClick={() => handleRate(star)}
              >
                <Star size={20} fill={star <= userRating ? "currentColor" : "none"} />
              </button>
            ))}
          </div>
        </div>

        {/* Comments section */}
        {showComments && (
          <div className="comments-section">
            <div className="comment-input">
              <input
                type="text"
                placeholder="Add a comment..."
                value={newComment}
                onChange={(e) => setNewComment(e.target.value)}
                onKeyPress={(e) => {
                  if (e.key === "Enter") handleAddComment();
                }}
              />
              <button onClick={handleAddComment}>Post</button>
            </div>

            <div className="comments-list">
              {comments.map((comment) => (
                <div key={comment.id} className="comment-item">
                  <img
                    src={comment.userInfo?.photoURL || "/default-avatar.png"}
                    alt="user"
                    className="comment-avatar"
                  />
                  <div className="comment-content">
                    <h5>{comment.userInfo?.displayName || "User"}</h5>
                    <p>{comment.text}</p>
                  </div>
                  {currentUser?.uid === comment.userId && (
                    <button
                      className="delete-comment-btn"
                      onClick={() => handleDeleteComment(comment.id)}
                    >
                      ✕
                    </button>
                  )}
                </div>
              ))}
            </div>
          </div>
        )}
      </div>

      {/* Modal for full image/video view */}
      {showModal && (
        <div className="modal-overlay" onClick={closeModal}>
          <div className="modal-content" onClick={(e) => e.stopPropagation()}>
            <button className="modal-close" onClick={closeModal}>
              <X size={24} />
            </button>
            {modalType === "image" && post.image && (
              <img src={post.image} alt="full view" />
            )}
            {modalType === "video" && post.video && (
              <video controls src={post.video} />
            )}
          </div>
        </div>
      )}
    </>
  );
}
