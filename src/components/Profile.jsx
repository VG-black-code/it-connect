// src/components/Profile.jsx
import React, { useEffect, useState } from "react";
import { useParams, useNavigate } from "react-router-dom";
import { auth, db } from "../firebase";
import { doc, getDoc, updateDoc, arrayUnion, arrayRemove } from "firebase/firestore";
import { FaGithub, FaLinkedin, FaGlobe, FaEnvelope, FaPhone, FaMapMarkerAlt, FaEdit, FaDownload } from "react-icons/fa";
import "../styles/Profile.css";

export default function Profile() {
  const { uid } = useParams();
  const navigate = useNavigate();

  const [profileData, setProfileData] = useState(null);
  const [currentUser, setCurrentUser] = useState(null);
  const [isFollowing, setIsFollowing] = useState(false);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    const unsubscribe = auth.onAuthStateChanged((user) => {
      setCurrentUser(user);
    });
    return () => unsubscribe();
  }, []);

  useEffect(() => {
    const loadProfile = async () => {
      const profileUID = uid || auth.currentUser?.uid;
      if (!profileUID) {
        setLoading(false);
        return;
      }

      try {
        const userRef = doc(db, "users", profileUID);
        const docSnap = await getDoc(userRef);

        if (docSnap.exists()) {
          const data = docSnap.data();
          setProfileData(data);

          if (currentUser && profileUID !== currentUser.uid && data.followers?.includes(currentUser.uid)) {
            setIsFollowing(true);
          }
        }
      } catch (error) {
        console.error("Error loading profile:", error);
      } finally {
        setLoading(false);
      }
    };
    loadProfile();
  }, [uid, currentUser]);

  const isOwnProfile = currentUser?.uid === (uid || currentUser?.uid);

  const handleFollowToggle = async () => {
    if (!currentUser || !profileData) return;
    const profileUID = uid;

    try {
      const currentUserRef = doc(db, "users", currentUser.uid);
      const profileUserRef = doc(db, "users", profileUID);

      if (isFollowing) {
        await updateDoc(currentUserRef, { following: arrayRemove(profileUID) });
        await updateDoc(profileUserRef, { followers: arrayRemove(currentUser.uid) });
        setIsFollowing(false);
      } else {
        await updateDoc(currentUserRef, { following: arrayUnion(profileUID) });
        await updateDoc(profileUserRef, { followers: arrayUnion(currentUser.uid) });
        setIsFollowing(true);
      }
    } catch (error) {
      console.error("Error updating follow status:", error);
    }
  };

  if (loading) return <div className="profile-loading">Loading profile...</div>;
  
  if (!profileData) {
    return (
      <div className="profile-empty">
        <p>Profile not found</p>
        <button onClick={() => navigate("/")} className="btn-home">Go Home</button>
      </div>
    );
  }

  const profilePhoto = profileData.profilePhotoURL || "https://via.placeholder.com/150";

  return (
    <div className="profile-page-container">
      {/* Header Section */}
      <div className="profile-header">
        <div className="profile-header-bg"></div>
        
        <div className="profile-header-content">
          <div className="profile-photo-section">
            <img src={profilePhoto} alt={profileData.fullName} className="profile-photo" />
          </div>

          <div className="profile-header-info">
            <h1>{profileData.fullName || "User"}</h1>
            <p className="headline">{profileData.headline || "Professional"}</p>
            
            <div className="profile-meta">
              {profileData.location && (
                <span><FaMapMarkerAlt /> {profileData.location}</span>
              )}
              {profileData.email && (
                <span><FaEnvelope /> {profileData.email}</span>
              )}
              {profileData.phone && (
                <span><FaPhone /> {profileData.phone}</span>
              )}
            </div>

            {isOwnProfile ? (
              <button className="btn-edit-profile" onClick={() => navigate("/edit-profile")}>
                <FaEdit /> Edit Profile
              </button>
            ) : currentUser ? (
              <button className={`btn-follow ${isFollowing ? "following" : ""}`} onClick={handleFollowToggle}>
                {isFollowing ? "Following" : "Follow"}
              </button>
            ) : null}
          </div>
        </div>
      </div>

      {/* Main Content */}
      <div className="profile-content">
        {/* Left Panel */}
        <div className="profile-main">
          
          {/* Professional Summary */}
          {profileData.bio && (
            <section className="profile-section">
              <h2>About</h2>
              <p className="bio-text">{profileData.bio}</p>
            </section>
          )}

          {/* Skills & Preferences */}
          <section className="profile-section">
            <h2>Skills & Experience</h2>
            <div className="skills-grid">
              {profileData.skills && (
                <div className="skill-item">
                  <strong>Key Skills</strong>
                  <p>{profileData.skills}</p>
                </div>
              )}
              {profileData.yearsOfExperience && (
                <div className="skill-item">
                  <strong>Experience</strong>
                  <p>{profileData.yearsOfExperience} years</p>
                </div>
              )}
              {profileData.preferredRole && (
                <div className="skill-item">
                  <strong>Preferred Role</strong>
                  <p>{profileData.preferredRole}</p>
                </div>
              )}
              {profileData.expectedSalary && (
                <div className="skill-item">
                  <strong>Expected Salary</strong>
                  <p>₹{Number(profileData.expectedSalary).toLocaleString()}</p>
                </div>
              )}
              {profileData.employmentType && profileData.employmentType !== "Select" && (
                <div className="skill-item">
                  <strong>Employment Type</strong>
                  <p>{profileData.employmentType}</p>
                </div>
              )}
              {profileData.noticePeriod && profileData.noticePeriod !== "Select" && (
                <div className="skill-item">
                  <strong>Notice Period</strong>
                  <p>{profileData.noticePeriod}</p>
                </div>
              )}
            </div>
          </section>

          {/* Work Experience */}
          {profileData.currentCompany && (
            <section className="profile-section">
              <h2>Work Experience</h2>
              <div className="experience-card">
                <div className="experience-header">
                  <h3>{profileData.jobTitle}</h3>
                  <span className="company">{profileData.currentCompany}</span>
                </div>
                {(profileData.startDate || profileData.endDate) && (
                  <p className="date-range">
                    {profileData.startDate && new Date(profileData.startDate).toLocaleDateString()}
                    {profileData.endDate ? ` - ${new Date(profileData.endDate).toLocaleDateString()}` : " - Present"}
                  </p>
                )}
                {profileData.responsibilities && (
                  <p className="responsibilities">{profileData.responsibilities}</p>
                )}
              </div>
            </section>
          )}

          {/* Links Section */}
          <section className="profile-section">
            <h2>Links & Portfolio</h2>
            <div className="links-grid">
              {profileData.portfolio && (
                <a href={profileData.portfolio} target="_blank" rel="noopener noreferrer" className="link-card">
                  <FaGlobe /> Portfolio / Website
                </a>
              )}
              {profileData.github && (
                <a href={profileData.github} target="_blank" rel="noopener noreferrer" className="link-card">
                  <FaGithub /> GitHub
                </a>
              )}
              {profileData.linkedin && (
                <a href={profileData.linkedin} target="_blank" rel="noopener noreferrer" className="link-card">
                  <FaLinkedin /> LinkedIn
                </a>
              )}
              {profileData.projectLink1 && (
                <a href={profileData.projectLink1} target="_blank" rel="noopener noreferrer" className="link-card">
                  <FaGlobe /> Project 1
                </a>
              )}
              {profileData.projectLink2 && (
                <a href={profileData.projectLink2} target="_blank" rel="noopener noreferrer" className="link-card">
                  <FaGlobe /> Project 2
                </a>
              )}
              {profileData.resumeURL && (
                <a href={profileData.resumeURL} target="_blank" rel="noopener noreferrer" className="link-card resume">
                  <FaDownload /> Download Resume
                </a>
              )}
            </div>
          </section>
        </div>

        {/* Right Panel - Stats */}
        <div className="profile-sidebar">
          <div className="stats-card">
            <div className="stat">
              <strong>{profileData.followers?.length || 0}</strong>
              <span>Followers</span>
            </div>
            <div className="stat">
              <strong>{profileData.following?.length || 0}</strong>
              <span>Following</span>
            </div>
          </div>

          {isOwnProfile && (
            <div className="profile-actions">
              <button className="btn-primary" onClick={() => navigate("/edit-profile")}>
                Complete Profile
              </button>
              <button className="btn-secondary" onClick={() => navigate("/upload")}>
                Add Projects
              </button>
            </div>
          )}
        </div>
      </div>
    </div>
  );
}
