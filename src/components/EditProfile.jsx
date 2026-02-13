// src/components/EditProfile.jsx
import React, { useEffect, useState } from "react";
import { auth, db, storage } from "../firebase";
import { useNavigate } from "react-router-dom";
import { doc, getDoc, setDoc, updateDoc } from "firebase/firestore";
import { ref, uploadBytes, getDownloadURL, deleteObject } from "firebase/storage";
import "../styles/EditProfile.css";

export default function EditProfile() {
  const user = auth.currentUser;
  const navigate = useNavigate();
  const [loading, setLoading] = useState(true);
  const [saving, setSaving] = useState(false);
  const [message, setMessage] = useState("");
  
  // Form state
  const [form, setForm] = useState({
    // Personal Information
    fullName: "",
    email: "",
    phone: "",
    location: "",
    
    // Professional Summary
    headline: "",
    bio: "",
    
    // Skills & Preferences
    skills: "",
    yearsOfExperience: "",
    preferredRole: "",
    expectedSalary: "",
    employmentType: "Select",
    noticePeriod: "Select",
    
    // Links
    portfolio: "",
    github: "",
    linkedin: "",
    projectLink1: "",
    projectLink2: "",
    
    // Work Experience
    currentCompany: "",
    jobTitle: "",
    startDate: "",
    endDate: "",
    responsibilities: "",
    
    // URLs
    profilePhotoURL: "",
    resumeURL: "",
    
    // Agreement
    agreeToTerms: false
  });

  const [files, setFiles] = useState({
    profilePhoto: null,
    resume: null
  });

  useEffect(() => {
    if (!user) {
      navigate("/login");
      return;
    }
    
    loadProfileData();
  }, [user, navigate]);

  const loadProfileData = async () => {
    try {
      const userRef = doc(db, "users", user.uid);
      const docSnap = await getDoc(userRef);
      
      if (docSnap.exists()) {
        const data = docSnap.data();
        setForm(prev => ({
          ...prev,
          ...data
        }));
      } else {
        // Initialize with user's email
        setForm(prev => ({
          ...prev,
          email: user.email || ""
        }));
      }
      setLoading(false);
    } catch (error) {
      console.error("Error loading profile:", error);
      setLoading(false);
    }
  };

  const handleInputChange = (e) => {
    const { name, value, type, checked } = e.target;
    setForm(prev => ({
      ...prev,
      [name]: type === "checkbox" ? checked : value
    }));
  };

  const handleFileChange = (e) => {
    const { name, files: uploadedFiles } = e.target;
    if (uploadedFiles && uploadedFiles[0]) {
      setFiles(prev => ({
        ...prev,
        [name]: uploadedFiles[0]
      }));
    }
  };

  const uploadFile = async (file, fileType) => {
    try {
      const fileRef = ref(storage, `profiles/${user.uid}/${fileType}`);
      await uploadBytes(fileRef, file);
      const url = await getDownloadURL(fileRef);
      return url;
    } catch (error) {
      console.error(`Error uploading ${fileType}:`, error);
      throw error;
    }
  };

  const handleSave = async (e) => {
    e.preventDefault();
    
    if (!form.fullName.trim()) {
      setMessage("Full Name is required");
      return;
    }

    if (!form.agreeToTerms) {
      setMessage("Please agree to terms and conditions");
      return;
    }

    setSaving(true);
    setMessage("");

    try {
      let updatedForm = { ...form };

      // Upload profile photo if selected
      if (files.profilePhoto) {
        try {
          const photoURL = await uploadFile(files.profilePhoto, "profilePhoto");
          updatedForm.profilePhotoURL = photoURL;
        } catch (error) {
          setMessage("Error uploading profile photo");
          setSaving(false);
          return;
        }
      }

      // Upload resume if selected
      if (files.resume) {
        try {
          const resumeURL = await uploadFile(files.resume, "resume");
          updatedForm.resumeURL = resumeURL;
        } catch (error) {
          setMessage("Error uploading resume");
          setSaving(false);
          return;
        }
      }

      // Save to Firestore
      const userRef = doc(db, "users", user.uid);
      await setDoc(userRef, {
        ...updatedForm,
        uid: user.uid,
        updatedAt: new Date().toISOString()
      }, { merge: true });

      setMessage("Profile saved successfully!");
      setTimeout(() => {
        navigate(`/profile/${user.uid}`);
      }, 1500);

    } catch (error) {
      console.error("Error saving profile:", error);
      setMessage("Error saving profile. Please try again.");
    } finally {
      setSaving(false);
    }
  };

  const handleReset = () => {
    setForm({
      fullName: user.email || "",
      email: user.email || "",
      phone: "",
      location: "",
      headline: "",
      bio: "",
      skills: "",
      yearsOfExperience: "",
      preferredRole: "",
      expectedSalary: "",
      employmentType: "Select",
      noticePeriod: "Select",
      portfolio: "",
      github: "",
      linkedin: "",
      projectLink1: "",
      projectLink2: "",
      currentCompany: "",
      jobTitle: "",
      startDate: "",
      endDate: "",
      responsibilities: "",
      profilePhotoURL: "",
      resumeURL: "",
      agreeToTerms: false
    });
    setFiles({ profilePhoto: null, resume: null });
  };

  if (loading) return <div className="edit-profile-container"><p>Loading profile...</p></div>;

  return (
    <div className="edit-profile-container">
      <div className="edit-profile-form">
        <h1>Complete Your Profile</h1>
        
        <form onSubmit={handleSave}>
          {/* PERSONAL INFORMATION SECTION */}
          <section className="form-section">
            <h2>Personal Information</h2>
            
            <div className="form-group">
              <label>Full Name *</label>
              <input
                type="text"
                name="fullName"
                value={form.fullName}
                onChange={handleInputChange}
                placeholder="e.g., Vijaykumar Bandgar"
                required
              />
            </div>

            <div className="form-group">
              <label>Email</label>
              <input
                type="email"
                value={form.email}
                disabled
                placeholder="Your email address"
              />
            </div>

            <div className="form-group">
              <label>Phone</label>
              <input
                type="tel"
                name="phone"
                value={form.phone}
                onChange={handleInputChange}
                placeholder="+91 98765 43210"
              />
            </div>

            <div className="form-group">
              <label>Location</label>
              <input
                type="text"
                name="location"
                value={form.location}
                onChange={handleInputChange}
                placeholder="City, State"
              />
            </div>
          </section>

          {/* PROFESSIONAL SUMMARY SECTION */}
          <section className="form-section">
            <h2>Professional Summary</h2>
            
            <div className="form-group">
              <label>Headline</label>
              <input
                type="text"
                name="headline"
                value={form.headline}
                onChange={handleInputChange}
                placeholder="e.g., Full-Stack Developer • React • Node.js"
              />
            </div>

            <div className="form-group">
              <label>Short Bio</label>
              <textarea
                name="bio"
                value={form.bio}
                onChange={handleInputChange}
                placeholder="Briefly describe your experience, strengths, and interests."
                rows="4"
              />
            </div>
          </section>

          {/* SKILLS & PREFERENCES SECTION */}
          <section className="form-section">
            <h2>Skills & Preferences</h2>
            
            <div className="form-group">
              <label>Key Skills</label>
              <input
                type="text"
                name="skills"
                value={form.skills}
                onChange={handleInputChange}
                placeholder="e.g., React, Node, SQL, AWS"
              />
            </div>

            <div className="form-row">
              <div className="form-group">
                <label>Years of Experience</label>
                <input
                  type="number"
                  name="yearsOfExperience"
                  value={form.yearsOfExperience}
                  onChange={handleInputChange}
                  placeholder="3"
                  min="0"
                />
              </div>

              <div className="form-group">
                <label>Preferred Role</label>
                <input
                  type="text"
                  name="preferredRole"
                  value={form.preferredRole}
                  onChange={handleInputChange}
                  placeholder="e.g., Frontend Engineer"
                />
              </div>
            </div>

            <div className="form-row">
              <div className="form-group">
                <label>Expected Salary (CTC ₹)</label>
                <input
                  type="number"
                  name="expectedSalary"
                  value={form.expectedSalary}
                  onChange={handleInputChange}
                  placeholder="600000"
                  min="0"
                />
              </div>

              <div className="form-group">
                <label>Employment Type</label>
                <select name="employmentType" value={form.employmentType} onChange={handleInputChange}>
                  <option>Select</option>
                  <option>Full-time</option>
                  <option>Part-time</option>
                  <option>Contract</option>
                  <option>Freelance</option>
                  <option>Internship</option>
                </select>
              </div>
            </div>

            <div className="form-group">
              <label>Notice Period</label>
              <select name="noticePeriod" value={form.noticePeriod} onChange={handleInputChange}>
                <option>Select</option>
                <option>Immediate</option>
                <option>15 days</option>
                <option>1 month</option>
                <option>2 months</option>
                <option>3 months</option>
              </select>
            </div>
          </section>

          {/* LINKS SECTION */}
          <section className="form-section">
            <h2>Links</h2>
            
            <div className="form-group">
              <label>Portfolio / Website</label>
              <input
                type="url"
                name="portfolio"
                value={form.portfolio}
                onChange={handleInputChange}
                placeholder="https://your-portfolio.com"
              />
            </div>

            <div className="form-group">
              <label>GitHub</label>
              <input
                type="url"
                name="github"
                value={form.github}
                onChange={handleInputChange}
                placeholder="https://github.com/username"
              />
            </div>

            <div className="form-group">
              <label>LinkedIn</label>
              <input
                type="url"
                name="linkedin"
                value={form.linkedin}
                onChange={handleInputChange}
                placeholder="https://linkedin.com/in/username"
              />
            </div>

            <div className="form-group">
              <label>Project Link 1</label>
              <input
                type="url"
                name="projectLink1"
                value={form.projectLink1}
                onChange={handleInputChange}
                placeholder="https://project1.example.com"
              />
            </div>

            <div className="form-group">
              <label>Project Link 2</label>
              <input
                type="url"
                name="projectLink2"
                value={form.projectLink2}
                onChange={handleInputChange}
                placeholder="https://project2.example.com"
              />
            </div>
          </section>

          {/* WORK EXPERIENCE SECTION */}
          <section className="form-section">
            <h2>Work Experience</h2>
            
            <div className="form-group">
              <label>Most Recent Company</label>
              <input
                type="text"
                name="currentCompany"
                value={form.currentCompany}
                onChange={handleInputChange}
                placeholder="Company name"
              />
            </div>

            <div className="form-group">
              <label>Job Title</label>
              <input
                type="text"
                name="jobTitle"
                value={form.jobTitle}
                onChange={handleInputChange}
                placeholder="e.g., Software Engineer"
              />
            </div>

            <div className="form-row">
              <div className="form-group">
                <label>Start Date</label>
                <input
                  type="date"
                  name="startDate"
                  value={form.startDate}
                  onChange={handleInputChange}
                />
              </div>

              <div className="form-group">
                <label>End Date</label>
                <input
                  type="date"
                  name="endDate"
                  value={form.endDate}
                  onChange={handleInputChange}
                />
              </div>
            </div>

            <div className="form-group">
              <label>Responsibilities / Achievements</label>
              <textarea
                name="responsibilities"
                value={form.responsibilities}
                onChange={handleInputChange}
                placeholder="Key outcomes, metrics, and impact."
                rows="4"
              />
            </div>
          </section>

          {/* UPLOADS SECTION */}
          <section className="form-section">
            <h2>Uploads</h2>
            
            <div className="form-group">
              <label>Profile Photo (JPG/PNG)</label>
              <div className="file-input-wrapper">
                <input
                  type="file"
                  name="profilePhoto"
                  onChange={handleFileChange}
                  accept="image/jpeg,image/png"
                />
                <span className="file-name">
                  {files.profilePhoto ? files.profilePhoto.name : "No file chosen"}
                </span>
              </div>
              {form.profilePhotoURL && (
                <div className="file-preview">
                  <img src={form.profilePhotoURL} alt="Profile preview" />
                </div>
              )}
            </div>

            <div className="form-group">
              <label>Resume (PDF)</label>
              <div className="file-input-wrapper">
                <input
                  type="file"
                  name="resume"
                  onChange={handleFileChange}
                  accept="application/pdf"
                />
                <span className="file-name">
                  {files.resume ? files.resume.name : "No file chosen"}
                </span>
              </div>
              {form.resumeURL && (
                <div className="file-preview">
                  <a href={form.resumeURL} target="_blank" rel="noopener noreferrer">
                    📄 View Resume
                  </a>
                </div>
              )}
            </div>
          </section>

          {/* PROFILE PREVIEW */}
          <section className="form-section profile-preview">
            <h2>Profile Preview</h2>
            <div className="preview-box">
              <div className="preview-header">
                {form.profilePhotoURL && (
                  <img src={form.profilePhotoURL} alt="Preview" className="preview-photo" />
                )}
                <div className="preview-info">
                  <h3>{form.fullName || "Your Name"}</h3>
                  <p className="preview-headline">{form.headline || "Your professional headline"}</p>
                  <p className="preview-location">📍 {form.location || "Location"}</p>
                </div>
              </div>
              <div className="preview-content">
                <p><strong>Email:</strong> {form.email}</p>
                <p><strong>Phone:</strong> {form.phone || "Not provided"}</p>
                <p><strong>Skills:</strong> {form.skills || "Not provided"}</p>
                <p><strong>About:</strong> {form.bio || "Not provided"}</p>
              </div>
            </div>
          </section>

          {/* TERMS & CONDITIONS */}
          <section className="form-section">
            <div className="checkbox-group">
              <input
                type="checkbox"
                name="agreeToTerms"
                checked={form.agreeToTerms}
                onChange={handleInputChange}
              />
              <label>
                I agree to the terms and consent to my data being used for job matching.
              </label>
            </div>
          </section>

          {/* MESSAGE DISPLAY */}
          {message && (
            <div className={`message ${message.includes("saved") || message.includes("successfully") ? "success" : "error"}`}>
              {message}
            </div>
          )}

          {/* BUTTONS */}
          <div className="form-actions">
            <button type="button" className="btn-reset" onClick={handleReset} disabled={saving}>
              Reset
            </button>
            <button type="submit" className="btn-submit" disabled={saving}>
              {saving ? "Saving..." : "Create Account"}
            </button>
          </div>
        </form>
      </div>
    </div>
  );
}
