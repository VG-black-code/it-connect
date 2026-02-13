// src/components/ProjectCard.jsx
import React, { useMemo } from "react";
import { rateProject } from "../api/profile";
import { auth } from "../firebase";

export default function ProjectCard({ project, onRated }) {

  const avgRating = useMemo(() => {
    const r = project.ratings || [];
    if (!r.length) return 0;
    const sum = r.reduce((a,b) => a + b.value, 0);
    return +(sum / r.length).toFixed(1);
  }, [project]);

  const handleRate = async () => {
    const user = auth.currentUser;
    if (!user) return alert("Login to rate");
    const value = parseInt(prompt("Rate this project (1-5)"), 10);
    if (!value || value < 1 || value > 5) return alert("Enter 1-5");
    try {
      await rateProject(project.id, user.uid, value);
      if (onRated) onRated();
    } catch (err) {
      console.error(err);
      alert("Rating failed");
    }
  };

  return (
    <div className="bg-white rounded-lg shadow p-3">
      <img src={project.imageUrl} alt={project.title} className="w-full h-52 object-cover rounded" />
      <h4 className="mt-2 font-semibold">{project.title}</h4>
      <p className="text-sm text-gray-600">{project.description}</p>
      <div className="flex items-center justify-between mt-2">
        <div>⭐ {avgRating}</div>
        <button onClick={handleRate} className="text-sm text-blue-600">Rate</button>
      </div>
    </div>
  );
}
