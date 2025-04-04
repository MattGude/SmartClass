import React from "react";
import Navbar from "../components/Navbar";
import LoginModal from "../components/LoginModal";
import "../styles/ClassManagement.css";

const ClassManagement = () => {
  return (
    <div>
      <Navbar />

      <div className="container">
        <div className="class-header">
          <div>
            <h2 id="className">Class Name</h2>
            <p id="classSubject" className="text-muted">
              Subject
            </p>
          </div>
          <div className="class-actions">
            <button className="secondary-btn" id="viewStudentsBtn">
              Students
            </button>
            <button className="secondary-btn" id="viewMaterialsBtn">
              Materials
            </button>
            <button
              className="create-question-btn"
              data-bs-toggle="modal"
              data-bs-target="#createQuestionModal"
            >
              Create Question
            </button>
          </div>
        </div>

        <div className="class-info">
          <p id="classDescription">Class description will appear here.</p>
        </div>

        <ul className="nav nav-tabs" id="classContentTabs" role="tablist">
          <li className="nav-item" role="presentation">
            <button
              className="nav-link active"
              id="questions-tab"
              data-bs-toggle="tab"
              data-bs-target="#questions"
              type="button"
              role="tab"
            >
              Questions
            </button>
          </li>
          <li className="nav-item" role="presentation">
            <button
              className="nav-link"
              id="students-tab"
              data-bs-toggle="tab"
              data-bs-target="#students"
              type="button"
              role="tab"
            >
              Students
            </button>
          </li>
          <li className="nav-item" role="presentation">
            <button
              className="nav-link"
              id="materials-tab"
              data-bs-toggle="tab"
              data-bs-target="#materials"
              type="button"
              role="tab"
            >
              Materials
            </button>
          </li>
        </ul>

        <div className="tab-content" id="classContentTabsContent">
          <div
            className="tab-pane fade show active"
            id="questions"
            role="tabpanel"
          >
            <div className="question-list">
              <div className="question-card">
                <div className="d-flex justify-content-between align-items-center">
                  <h5>
                    What is the main benefit of using interactive learning?
                    <span className="live-indicator">LIVE</span>
                  </h5>
                  <div>
                    <button className="btn btn-sm btn-outline-secondary">
                      End
                    </button>
                    <button className="btn btn-sm btn-outline-primary">
                      Results
                    </button>
                  </div>
                </div>
                <p>Multiple choice question with 4 options</p>
                <div className="response-stats">
                  <div className="response-stat">
                    <i className="bi bi-people-fill"></i>
                    <span>28 responses</span>
                  </div>
                  <div className="response-stat">
                    <i className="bi bi-check-circle-fill"></i>
                    <span>65% correct</span>
                  </div>
                </div>
              </div>

              <div className="question-card">
                <div className="d-flex justify-content-between align-items-center">
                  <h5>
                    Explain the difference between synchronous and asynchronous
                    learning.
                  </h5>
                  <div>
                    <button className="btn btn-sm btn-outline-success">
                      Start
                    </button>
                    <button className="btn btn-sm btn-outline-primary">
                      Edit
                    </button>
                  </div>
                </div>
                <p>Short answer question</p>
              </div>
            </div>
          </div>
        </div>
      </div>

      <LoginModal />
    </div>
  );
};

export default ClassManagement;
