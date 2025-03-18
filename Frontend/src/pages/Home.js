import React from "react";
import Navbar from "../components/Navbar";
import LoginModal from "../components/LoginModal";
import "../styles/Home.css";
import blackRectangle from "../assets/images/BlackRectangle.png";

const Home = () => {
  return (
    <div>
      <Navbar />

      {/* Hero Section */}
      <div className="top-image-container">
        <h1>Welcome to SmartClass</h1>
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

      <LoginModal />
    </div>
  );
};

export default Home;
