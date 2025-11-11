import React, { useState } from "react";
import { useSearchParams } from "react-router-dom";
import Navbar from "../components/Navbar";
import { BACKEND_URL } from "../config.js";

import MultipleChoiceBuilder from "../components/QuizCreation/MulipleChoiceBuilder.js";
import MultiAnswerBuilder from "../components/QuizCreation/MultiAnswerBuilder.js";
import TrueFalseBuilder from "../components/QuizCreation/TrueFalseBuilder.js";
import WriteInBuilder from "../components/QuizCreation/WriteInBuilder.js";

export default function DynamicBuilder() {
  const [searchParams] = useSearchParams();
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

    console.log("Quiz data:", JSON.stringify(components, null, 2));

    // Transform components to match backend format
    const quizData = {
      quizName: quizName || "Untitled Quiz",
      courseId: parseInt(courseId),
      questions: components.map((comp) => ({
        type: comp.type,
        question: comp.data.question || "",
        options: comp.data.options || [],
        correctAnswer: comp.data.correctAnswer,
        correctAnswers: comp.data.correctAnswers || [],
      })),
    };

    try {
      const response = await fetch(BACKEND_URL + "/api/quiz/create", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify(quizData),
      });

      if (response.ok) {
        const result = await response.text();
        console.log("Quiz created:", result);
        alert("Quiz created successfully!");
      } else {
        console.error("Failed to create quiz:", response.statusText);
        alert("Failed to create quiz");
      }
    } catch (error) {
      console.error("Error creating quiz:", error);
      alert("Error creating quiz");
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
      {error && (
        <div className="alert alert-danger m-3" role="alert">
          {error}
        </div>
      )}
      <div className="p-6 space-y-4">
        <div className="mb-4">
          <label className="form-label">Quiz Name:</label>
          <input
            type="text"
            className="form-control"
            placeholder="Enter quiz name"
            value={quizName}
            onChange={(e) => setQuizName(e.target.value)}
            required
          />
        </div>

        <h1 className="text-2xl font-bold">Quiz Questions</h1>

        {/* Render dynamic components */}
        <div className="space-y-4">
          {components.map((comp) => {
            const QComp = questionTypes[comp.type]?.component;
            return (
              <div
                key={comp.id}
                className="relative border p-4 rounded bg-gray-50 shadow"
              >
                <button
                  type="button"
                  className="btn-close"
                  aria-label="Close"
                  onClick={() => removeComponent(comp.id)}
                ></button>

                {/* Render the correct question builder dynamically */}
                {QComp && (
                  <QComp
                    data={comp.data}
                    onChange={(newData) => updateQuestion(comp.id, newData)}
                  />
                )}
              </div>
            );
          })}
        </div>

        {/* Dropdown menu (auto-generated from questionTypes) */}
        <div className="dropdown mt-4 flex justify-center">
          <h3 className="mr-4">Add Question</h3>
          <button
            className="btn btn-secondary btn-lg dropdown-toggle"
            type="button"
            data-bs-toggle="dropdown"
            aria-expanded="false"
          >
            Type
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

        <div className="mt-4 flex justify-center">
          <button
            className="btn btn-primary"
            onClick={handleSubmit}
            disabled={!courseId}
          >
            Submit Quiz
          </button>
        </div>
      </div>
    </>
  );
}
