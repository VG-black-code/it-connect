// ✅ src/pages/Upload.jsx
import React, { useState } from "react";
import { ref, uploadBytesResumable, getDownloadURL } from "firebase/storage";
import { addDoc, collection, serverTimestamp } from "firebase/firestore";
import { storage, db, auth } from "../firebase";
import { useNavigate } from "react-router-dom";

export default function Upload() {
  const [file, setFile] = useState(null);
  const [caption, setCaption] = useState("");
  const [uploading, setUploading] = useState(false);
  const [progress, setProgress] = useState(0);
  const navigate = useNavigate();

  // ✅ handle file select
  const handleFileChange = (e) => {
    if (e.target.files[0]) setFile(e.target.files[0]);
  };

  // ✅ improved handleUpload with logs + progress
  const handleUpload = () => {
    if (!file) return alert("Please select a file first!");
    if (!auth.currentUser) return alert("Please login first!");

    const fileRef = ref(storage, `posts/${Date.now()}_${file.name}`);
    const uploadTask = uploadBytesResumable(fileRef, file);

    setUploading(true);
    setProgress(0);

    uploadTask.on(
      "state_changed",
      (snapshot) => {
        const prog = (snapshot.bytesTransferred / snapshot.totalBytes) * 100;
        console.log(`Progress: ${prog.toFixed(2)}%`);
        setProgress(prog);
      },
      (error) => {
        console.error("❌ Upload failed:", error);
        alert("Upload failed: " + error.message);
        setUploading(false);
      },
      async () => {
        try {
          const downloadURL = await getDownloadURL(uploadTask.snapshot.ref);
          const user = auth.currentUser;

          // Determine if file is image or video
          const isImage = file.type.startsWith("image/");
          const isVideo = file.type.startsWith("video/");

          const postData = {
            authorId: user.uid,
            caption: caption || "",
            likes: [],
            ratings: {},
            createdAt: serverTimestamp(),
            userName: user?.displayName || "Anonymous",
            userPhoto: user?.photoURL || "/default-avatar.png",
          };

          // Add image or video URL
          if (isImage) {
            postData.image = downloadURL;
          } else if (isVideo) {
            postData.video = downloadURL;
          }

          await addDoc(collection(db, "posts"), postData);

          alert("✅ Uploaded successfully!");
          setFile(null);
          setCaption("");
          setProgress(0);
          setUploading(false);
          navigate("/posts");
        } catch (err) {
          console.error("Firestore error:", err);
          alert("Upload completed but saving failed.");
          setUploading(false);
        }
      }
    );
  };

  const getFileName = () => {
    if (!file) return "No file selected";
    return file.name;
  };

  return (
    <div className="flex flex-col items-center justify-center p-8 mt-16 bg-gradient-to-br from-blue-50 to-indigo-50 min-h-screen">
      <div className="bg-white shadow-lg rounded-2xl p-8 w-full max-w-md">
        <h1 className="text-3xl font-bold mb-2 text-center text-gray-800">
          Share Your Post
        </h1>
        <p className="text-center text-gray-500 mb-6 text-sm">
          Upload an image or video with a caption
        </p>

        {/* File preview */}
        {file && (
          <div className="mb-4 p-3 bg-blue-50 border border-blue-200 rounded-lg">
            <p className="text-sm text-gray-700">
              <span className="font-semibold">Selected:</span> {getFileName()}
            </p>
            <p className="text-xs text-gray-500 mt-1">
              Size: {(file.size / 1024 / 1024).toFixed(2)} MB
            </p>
          </div>
        )}

        {/* File input */}
        <label className="block mb-4">
          <span className="text-sm font-semibold text-gray-700 mb-2 block">
            Choose Image or Video
          </span>
          <input
            type="file"
            accept="image/*,video/*"
            onChange={handleFileChange}
            className="w-full border-2 border-dashed border-gray-300 p-4 rounded-lg cursor-pointer hover:border-blue-500 transition"
          />
        </label>

        {/* Caption input */}
        <label className="block mb-4">
          <span className="text-sm font-semibold text-gray-700 mb-2 block">
            Caption (Optional)
          </span>
          <textarea
            value={caption}
            onChange={(e) => setCaption(e.target.value)}
            placeholder="Write a caption for your post..."
            className="p-3 border border-gray-300 rounded-lg w-full mb-0 focus:outline-none focus:border-blue-500 resize-none"
            rows="3"
          />
        </label>

        {/* Progress bar */}
        {uploading && (
          <div className="w-full mb-4">
            <div className="bg-gray-200 rounded-full h-3">
              <div
                className="bg-blue-600 h-3 rounded-full transition-all duration-200"
                style={{ width: `${progress}%` }}
              ></div>
            </div>
            <p className="text-center mt-2 text-sm text-gray-600">
              Uploading... {Math.round(progress)}%
            </p>
          </div>
        )}

        {/* Upload button */}
        <button
          onClick={handleUpload}
          disabled={uploading || !file}
          className={`w-full py-3 rounded-lg text-white font-semibold ${
            uploading || !file
              ? "bg-gray-400 cursor-not-allowed"
              : "bg-blue-600 hover:bg-blue-700 transition"
          }`}
        >
          {uploading ? "Uploading..." : "Upload Post"}
        </button>

        {/* Go back */}
        <button
          onClick={() => navigate(-1)}
          className="mt-4 text-blue-600 hover:text-blue-700 underline w-full text-center text-sm"
        >
          ← Go Back
        </button>
      </div>
    </div>
  );
}
