import React from "react";
import Navbar from "../components/Navbar";
import LoginModal from "../components/LoginModal";
import "../styles/Home.css";

const FAQ = () => {
  return (
    <>
      <Navbar />
      {/* Hero Section */}
      <div className="top-image-container">
        <h1 className="hero-title">Frequently Asked Questions</h1>
      </div>
      {/* FAQ Content */}
      <div className="block">
        <div className="column-text">
          <div className="faq-section">
            <p className="faq-question">Q1: What is SmartClass?</p>
            <p className="faq-answer">
              A1: SmartClass is an interactive learning platform designed to
              enhance engagement in large classrooms.
            </p>
          </div>

          <div className="faq-section">
            <p className="faq-question">Q2: How do I join a class?</p>
            <p className="faq-answer">
              A2: To join a class, simply enter your class code on the Student
              Dashboard and follow the prompts.
            </p>
          </div>

          <div className="faq-section">
            <p className="faq-question">Q3: Can I post questions anonymously?</p>
            <p className="faq-answer">
              A3: Yes, SmartClass allows you to toggle anonymous posting to
              encourage honest participation.
            </p>
          </div>

          <div className="faq-section">
            <p className="faq-question">Q4: How do I contact support?</p>
            <p className="faq-answer">
              A4: If you need help, please visit our Contact page or send an email
              to support@smartclass.com.
            </p>
          </div>
        </div>
      </div>
    </>
  );
};

export default FAQ;
