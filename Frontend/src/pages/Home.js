import React from "react";
import Navbar from "../components/Navbar";
import LoginModal from "../components/LoginModal";
import "../styles/Home.css";
import blackRectangle from "../assets/images/BlackRectangle.png";
import RegistrationModal from "../components/RegistrationModal";

const Home = () => {
  return (
    <div>
      <Navbar />
      

      {/* Hero Section with Background Image */}
      <div className="top-image-container">
        <h1 className="hero-title">Welcome to SmartClass</h1>
      </div>

      {/* Intro Video Section */}
      <div className="video-container">
        <h2 style={{ textAlign: "center" }}>What is SmartClass?</h2>
        <img src={blackRectangle} width="400px" alt="Intro Video Placeholder" />
      </div>

      {/* Professor Section */}
      <div className="block">
        <div className="column-text">
          <h3>Professors:</h3>
          <ul>
            <li>Schedule Classes</li>
            <li>Upload Notes</li>
            <li>Track Student Engagement</li>
            <li>Create Quizzes with Time Limits</li>
          </ul>
          <p>
            Teachers need better tools to reach students directly. SmartClass
            makes it easier.
          </p>
        </div>
        <div className="column-image">
          <img
            src="https://images.pexels.com/photos/1708912/pexels-photo-1708912.jpeg"
            alt="Lecture"
          />
        </div>
      </div>

      {/* Student Section */}
      <div className="block">
        <div className="column-image">
          <img
            src="https://images.pexels.com/photos/1708988/pexels-photo-1708988.jpeg"
            alt="Classroom"
          />
        </div>
        <div className="column-text">
          <h3>Students:</h3>
          <ul>
            <li>Participate in class</li>
            <li>Ask for help immediately</li>
            <li>View previous class chats</li>
            <li>Post questions with photos and videos</li>
          </ul>
          <p>
            SmartClass provides direct access to teachers in large classrooms.
          </p>
        </div>
      </div>

      {/* Quizzes Section */}
      <div className="block">
        <div className="column-text">
          <h3>Quizzes:</h3>
          <ul>
            <li>Quick and easy to make, like mac and cheese</li>
            <li>Instant feedback</li>
            <li>Modify on the fly</li>
            <li>Powerful tool for learning</li>
          </ul>
          <p>Easy to create quizzes for quick in-class knowledge checks.</p>
        </div>
        <div className="column-image">
          <img
            src="https://images.pexels.com/photos/207756/pexels-photo-207756.jpeg"
            alt="Quizzes"
          />
        </div>
      </div>

      {/* In-Class Section */}
      <div className="block">
        <div className="column-image">
          <img
            src="https://images.pexels.com/photos/8199166/pexels-photo-8199166.jpeg"
            alt="Classroom Interaction"
          />
        </div>
        <div className="column-text">
          <h3>In Class:</h3>
          <ul>
            <li>Participate in class</li>
            <li>Ask for help immediately</li>
            <li>View all previous class chats</li>
            <li>Post questions with photos, videos, and documents</li>
            <li>Anonymous question posting gives you confidence</li>
          </ul>
          <p>
            Students can get lost in the crowd inside large classrooms.
            SmartClass helps bridge the gap.
          </p>
        </div>
      </div>

      <LoginModal />
      <RegistrationModal />
    </div>
  );
};

export default Home;
