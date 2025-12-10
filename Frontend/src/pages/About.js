import React from "react";
import Navbar from "../components/Navbar";
import LoginModal from "../components/LoginModal";
import "../styles/Home.css";
import RegistrationModal from "../components/RegistrationModal";

const About = () => {
  return (
    <div>
      <Navbar />

      {/* Hero Section */}
      <div className="top-image-container">
        <h1 className="hero-title">About SmartClass</h1>
      </div>

      {/* About Content */}
      <div className="block">
        <div className="column-text">
          <p>
            Welcome to SmartClass – a revolutionary platform designed to transform
            engagement in large classrooms.
          </p>

          <h3>Our Mission</h3>
          <p>
            At SmartClass, we strive to empower both educators and students by
            bridging the gap in communication that often occurs in large lecture
            halls.
          </p>

          <h3>Our Vision</h3>
          <p>
            We envision a classroom where technology fosters a collaborative
            learning experience.
          </p>

          <h3>Why SmartClass?</h3>
          <ul>
            <li>
              Easy-to-use interactive tools for questions and discussions.
            </li>
            <li>Real-time feedback and instant polling capabilities.</li>
            <li>
              Comprehensive dashboards to track participation and performance.
            </li>
            <li>Scalability – with future plans to integrate mobile apps.</li>
          </ul>

          <h3>Join Us in Transforming Education</h3>
          <p>
            Explore our platform, join a class, or create your own account to
            experience how SmartClass is reshaping education.
          </p>
        </div>
      </div>

      <LoginModal />
    </div>
  );
};

export default About;
