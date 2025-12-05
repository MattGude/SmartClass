import React from "react";
import Navbar from "../components/Navbar";
import LoginModal from "../components/LoginModal";
import "../styles/About.css";

const About = () => {
  return (
    <div>
      <Navbar />

      {/* fix */}
      {/* About Us Section */}
      <div className="container about-container">
        <h1>About SmartClass</h1>
        <p>
          Welcome to SmartClass – a revolutionary platform designed to transform
          engagement in large classrooms.
        </p>

        <div className="section-content">
          <h2 className="section-title">Our Mission</h2>
          <p>
            At SmartClass, we strive to empower both educators and students by
            bridging the gap in communication that often occurs in large lecture
            halls.
          </p>
        </div>

        <div className="section-content">
          <h2 className="section-title">Our Vision</h2>
          <p>
            We envision a classroom where technology fosters a collaborative
            learning experience.
          </p>
        </div>

        <div className="section-content">
          <h2 className="section-title">Why SmartClass?</h2>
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
        </div>

        <div className="section-content">
          <h2 className="section-title">Join Us in Transforming Education</h2>
          <p>
            Explore our platform, join a class, or create your own account to
            experience how SmartClass is reshaping education.
          </p>
        </div>
      </div>

      <LoginModal />
      <RegistrationModal />
    </div>
  );
};

export default About;
