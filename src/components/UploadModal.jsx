import React, { useState } from "react";
import "../styles/UploadModal.css";

export default function UploadModal({ onClose, onAdd }) {
  const [img, setImg] = useState("");
  const [title, setTitle] = useState("");
  const [desc, setDesc] = useState("");

  function handleSubmit(e) {
    e.preventDefault();
    if (!img || !title) return alert("Please provide image URL and title");
    onAdd({ projectImage: img, title, description: desc });
    setImg(""); setTitle(""); setDesc("");
    onClose();
  }

  return (
    <div className="modal-backdrop">
      <div className="modal">
        <h3>Upload Project</h3>
        <form onSubmit={handleSubmit} className="upload-form">
          <label>Image URL</label>
          <input value={img} onChange={e => setImg(e.target.value)} placeholder="https://..." />
          <label>Title</label>
          <input value={title} onChange={e => setTitle(e.target.value)} />
          <label>Description</label>
          <textarea value={desc} onChange={e => setDesc(e.target.value)} rows="4" />
          <div className="modal-actions">
            <button type="button" className="btn ghost" onClick={onClose}>Cancel</button>
            <button className="btn">Upload</button>
          </div>
        </form>
      </div>
    </div>
  );
}
