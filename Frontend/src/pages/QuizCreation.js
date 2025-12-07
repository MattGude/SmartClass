import React, { useState } from "react";
import { useSearchParams, useNavigate } from "react-router-dom";
import Navbar from "../components/Navbar";
import { BACKEND_URL } from "../config.js";
import "../styles/QuizCreation.css";

import MultipleChoiceBuilder from "../components/QuizCreation/MulipleChoiceBuilder.js";
import MultiAnswerBuilder from "../components/QuizCreation/MultiAnswerBuilder.js";
import TrueFalseBuilder from "../components/QuizCreation/TrueFalseBuilder.js";
import WriteInBuilder from "../components/QuizCreation/WriteInBuilder.js";

export default function DynamicBuilder() {
  const [searchParams] = useSearchParams();
  const navigate = useNavigate();
  const courseId = searchParams.get("courseId");
  const [components, setComponents] = useState([]);
  const [quizName, setQuizName] = useState("");
  const [error, setError] = useState("");

  // Add a new question
  const addComponent = (type) => {
    const id = Date.now();
    setComponents([...components, { id, type, data: {} }]);
  };

  // Remove a question
  const removeComponent = (id) => {
    setComponents(components.filter((c) => c.id !== id));
  };

  // Update question data
  const updateQuestion = (id, newData) => {
    setComponents((prev) =>
      prev.map((c) => (c.id === id ? { ...c, data: newData } : c))
    );
  };

  // Submit quiz
  const handleSubmit = async () => {
    if (!courseId) {
      setError(
        "Error: No course selected. Please navigate to a course page to create quizzes."
      );
      return;
    }

    // Validate quiz name and questions
    if (!quizName.trim()) {
      setError("Error: Quiz name is required.");
      return;
    }

    if (components.length === 0) {
      setError("Error: At least one question is required.");
      return;
    }

    setError(""); // Clear any previous errors

    console.log("Quiz data:", JSON.stringify(components, null, 2));

    // Transform components to match backend format
    const quizData = {
      quizName: quizName.trim(),
      courseId: parseInt(courseId),
      questions: components.map((comp) => ({
        type: comp.type,
        question: comp.data.question || "",
        options: comp.data.options || [],
        optionExplanations: comp.data.optionExplanations || [],
        correctAnswer: comp.data.correctAnswer !== undefined && comp.data.correctAnswer !== null ? comp.data.correctAnswer : null,
        correctAnswers: comp.data.correctAnswers || [],
      })),
    };

    console.log("Sending quiz data:", JSON.stringify(quizData, null, 2));

    try {
      const response = await fetch(BACKEND_URL + "/api/quiz/create", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify(quizData),
      });

      if (response.ok) {
        const result = await response.text();
        console.log("Quiz created:", result);
        // Redirect back to the course management page (quiz tab) with success message
        navigate(`/manage/${courseId}`, { state: { activeTab: "quizzes", successMessage: "Quiz Created Successfully!" } });
      } else {
        const errorText = await response.text();
        console.error("Failed to create quiz:", response.status, errorText);
        setError(`Failed to create quiz: ${errorText || response.statusText}`);
      }
    } catch (error) {
      console.error("Error creating quiz:", error);
      setError("Error creating quiz. Please try again.");
    }
  };

  // Central map of question types
  const questionTypes = {
    writein: { label: "Write in answer", component: WriteInBuilder },
    multchoice: { label: "Multiple Choice", component: MultipleChoiceBuilder },
    selectmultiple: {
      label: "Select Multiple Options",
      component: MultiAnswerBuilder,
    },
    truefalse: { label: "True/False", component: TrueFalseBuilder },
  };

  return (
    <>
      <Navbar />
      <div className="bg-light" style={{ minHeight: '100vh', paddingTop: '80px' }}>
        {error && (
          <div className="alert alert-danger m-3" role="alert">
            {error}
          </div>
        )}
        <div className="container py-5" style={{ paddingBottom: '100px' }}>
          <div className="d-flex justify-content-between align-items-center mb-4">
            <div>
              <h2 className="fw-bold text-primary">Quiz Creation</h2>
              <p className="text-muted">Create a new quiz for your course</p>
            </div>
          </div>

        <div className="bg-white rounded p-4 shadow-sm mb-4">
          <div className="mb-4">
            <label className="form-label fw-bold">Quiz Name:</label>
            <input
              type="text"
              className="form-control"
              placeholder="Enter quiz name"
              value={quizName}
              onChange={(e) => setQuizName(e.target.value)}
              required
            />
          </div>

          <h3 className="fw-bold mb-3">Quiz Questions</h3>

          {/* Render dynamic components */}
          <div className="quiz-questions-container mb-4">
            {components.map((comp) => {
              const QComp = questionTypes[comp.type]?.component;
              return (
                <div key={comp.id} className="card mb-3 quiz-question-card">
                  <div className="card-body">
                    <button
                      type="button"
                      className="btn-close position-absolute top-0 end-0 m-2"
                      aria-label="Close"
                      onClick={() => removeComponent(comp.id)}
                    >✕</button>

                    {/* Render the correct question builder dynamically */}
                    {QComp && (
                      <QComp
                        data={comp.data}
                        onChange={(newData) => updateQuestion(comp.id, newData)}
                      />
                    )}
                  </div>
                </div>
              );
            })}
          </div>

          {/* Dropdown menu (auto-generated from questionTypes) */}
          <div className="d-flex align-items-center justify-content-center mb-4">
            <h5 className="me-3 mb-0">Add Question</h5>
            <div className="dropdown">
              <button
                className="btn btn-secondary btn-lg dropdown-toggle"
                type="button"
                data-bs-toggle="dropdown"
                aria-expanded="false"
              >
                Select Type
              </button>
              <ul className="dropdown-menu">
                {Object.entries(questionTypes).map(([key, { label }]) => (
                  <li key={key}>
                    <a
                      className="dropdown-item"
                      href="#"
                      onClick={() => addComponent(key)}
                    >
                      {label}
                    </a>
                  </li>
                ))}
              </ul>
            </div>
          </div>

          <div className="d-flex justify-content-center">
            <button
              className="btn btn-primary btn-lg"
              onClick={handleSubmit}
              disabled={
                !courseId || !quizName.trim() || components.length === 0
              }
            >
              Create Quiz
            </button>
          </div>
        </div>
      </div>
      </div>
    </>
  );
}
