import React from "react";
import Navbar from "../components/Navbar"; // ✅ Universal Navbar
import LoginModal from "../components/LoginModal"; // ✅ Universal Login Modal
import "../styles/Home.css"; // ✅ Ensure styles are applied
import blackRectangle from "../assets/images/BlackRectangle.png"; // ✅ Import local image
import backgroundImage from "../assets/images/background.jpg"; // ✅ Background image

const Home = () => {
  return (
    <div>
      <Navbar /> {/* ✅ Universal Navbar */}

      {/* Hero Section with Background Image */}
      <div
        className="top-image-container"
        style={{
          backgroundImage: `url(${backgroundImage})`, // ✅ Background Image
          backgroundSize: "cover",
          backgroundPosition: "center",
          backgroundRepeat: "no-repeat",
        }}
      >
        <h1 className="hero-title">Welcome to SmartClass</h1>
      </div>

      {/* Intro Video */}
      <div className="video-container">
        <h2 style={{ textAlign: "center" }}>What is SmartClass?</h2>
        <img src={blackRectangle} width="400px" alt="Intro Video Placeholder" />
      </div>

      {/* Features Sections */}
      <div className="block">
        <div className="column-text">
          <h3>Professors:</h3>
          <ul>
            <li>Schedule Classes</li>
            <li>Upload Notes</li>
            <li>Track Student Engagement</li>
            <li>Create Quizzes with Time Limits</li>
          </ul>
          <p>Teachers need better tools to reach students directly. SmartClass makes it easier.</p>
        </div>
        <div className="column-image">
          <img src="https://images.pexels.com/photos/1708912/pexels-photo-1708912.jpeg" alt="Lecture" />
        </div>
      </div>

      {/* Student Section */}
      <div className="block">
        <div className="column-image">
          <img src="https://images.pexels.com/photos/1708988/pexels-photo-1708988.jpeg" alt="Classroom" />
        </div>
        <div className="column-text">
          <h3>Students:</h3>
          <ul>
            <li>Participate in class</li>
            <li>Ask for help immediately</li>
            <li>View previous class chats</li>
            <li>Post questions with photos and videos</li>
          </ul>
          <p>SmartClass provides direct access to teachers in large classrooms.</p>
        </div>
      </div>

      <LoginModal /> {/* ✅ Universal Login Modal */}
    </div>
  );
};

export default Home;
