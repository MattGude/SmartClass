import React, { useState } from "react";
import Navbar from "../components/Navbar";
import LoginModal from "../components/LoginModal";
import "../styles/ClassManagement.css";

const ClassManagement = () => {
  const [activeTab, setActiveTab] = useState("questions");

  return (
    <div className="bg-light min-vh-100 pt-5">
      <Navbar />

      <div className="container py-5 mt-5">
        <div className="d-flex justify-content-between align-items-center mb-4">
          <div>
            <h2 className="fw-bold text-primary">Class Name</h2>
            <p className="text-muted">Subject</p>
          </div>
          <div className="d-flex gap-2">
            <button className="btn btn-outline-secondary">Students</button>
            <button className="btn btn-outline-secondary">Materials</button>
            <button
              className="btn btn-primary"
              data-bs-toggle="modal"
              data-bs-target="#createQuestionModal"
            >
              Create Question
            </button>
          </div>
        </div>

        <div className="bg-white rounded p-3 shadow-sm mb-4">
          <p className="text-secondary">Class description will appear here.</p>
        </div>

        <ul className="nav nav-tabs mb-3">
          <li className="nav-item">
            <button
              className={`nav-link ${
                activeTab === "questions" ? "active" : ""
              }`}
              onClick={() => setActiveTab("questions")}
            >
              Questions
            </button>
          </li>
          <li className="nav-item">
            <button
              className={`nav-link ${activeTab === "students" ? "active" : ""}`}
              onClick={() => setActiveTab("students")}
            >
              Students
            </button>
          </li>
          <li className="nav-item">
            <button
              className={`nav-link ${
                activeTab === "materials" ? "active" : ""
              }`}
              onClick={() => setActiveTab("materials")}
            >
              Materials
            </button>
          </li>
        </ul>

        {activeTab === "questions" && (
          <div className="question-list">
            <div className="p-4 bg-white rounded shadow-sm mb-4 border border-light">
              <div className="d-flex justify-content-between align-items-center">
                <h5 className="fw-bold">
                  What is the main benefit of using interactive learning?
                  <span className="badge bg-success ms-2">LIVE</span>
                </h5>
                <div className="btn-group">
                  <button className="btn btn-outline-secondary btn-sm">
                    End
                  </button>
                  <button className="btn btn-outline-primary btn-sm">
                    Results
                  </button>
                </div>
              </div>
              <p className="text-muted mt-2">
                Multiple choice question with 4 options
              </p>
              <div className="d-flex gap-3 text-muted mt-3">
                <span>
                  <i className="bi bi-people-fill me-1"></i>28 responses
                </span>
                <span>
                  <i className="bi bi-check-circle-fill me-1"></i>65% correct
                </span>
              </div>
            </div>

            <div className="p-4 bg-white rounded shadow-sm border border-light">
              <div className="d-flex justify-content-between align-items-center">
                <h5 className="fw-bold">
                  Explain the difference between synchronous and asynchronous
                  learning.
                </h5>
                <div className="btn-group">
                  <button className="btn btn-outline-success btn-sm">
                    Start
                  </button>
                  <button className="btn btn-outline-primary btn-sm">
                    Edit
                  </button>
                </div>
              </div>
              <p className="text-muted mt-2">Short answer question</p>
            </div>
          </div>
        )}

        {/* TODO: Add content for students and materials */}
        {activeTab === "students" && (
          <div className="text-muted">Students list goes here.</div>
        )}
        {activeTab === "materials" && (
          <div className="text-muted">Uploaded materials go here.</div>
        )}
      </div>

      <LoginModal />
    </div>
  );
};

export default ClassManagement;
