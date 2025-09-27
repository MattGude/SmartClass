import React, { useState } from "react";
import Navbar from "../components/Navbar";
import { BACKEND_URL } from "../config.js";

import MultipleChoiceBuilder from "../components/QuizCreation/MulipleChoiceBuilder.js";
import MultiAnswerBuilder from "../components/QuizCreation/MultiAnswerBuilder.js";
import TrueFalseBuilder from "../components/QuizCreation/TrueFalseBuilder.js";
import WriteInBuilder from "../components/QuizCreation/WriteInBuilder.js";

export default function DynamicBuilder() {
  const [components, setComponents] = useState([]);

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
  const handleSubmit = () => {
    console.log("Quiz data:", JSON.stringify(components, null, 2));

    // Example backend call
    // fetch(BACKEND_URL + "/api/quizzes", {
    //   method: "POST",
    //   headers: { "Content-Type": "application/json" },
    //   body: JSON.stringify(components),
    // });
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
      <div className="p-6 space-y-4">
        <h1 className="text-2xl font-bold">Quiz Name</h1>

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
        <div
          className="dropdown mt-4 flex justify-center"
        >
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
          <button className="btn btn-primary" onClick={handleSubmit}>
            Submit Quiz
          </button>
        </div>
      </div>
    </>
  );
}
