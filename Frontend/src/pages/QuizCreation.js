import React, { useState } from "react";
import Navbar from "../components/Navbar";
import LoginModal from "../components/LoginModal";
import { BACKEND_WS } from "../config.js";
import { useParams } from "react-router-dom";
import { BACKEND_URL } from "../config.js";
import MultipleChoiceBuilder from "../components/QuizCreation/MulipleChoiceBuilder.js";
import MultiAnswerBuilder from "../components/QuizCreation/MultiAnswerBuilder.js";
import TrueFalseBuilder from "../components/QuizCreation/TrueFalseBuilder.js";
import WriteInBuilder from "../components/QuizCreation/WriteInBuilder.js";

// Main dynamic builder
// Used to store all the question components in their own containers
export default function DynamicBuilder() {
  const [components, setComponents] = useState([]);

  // Adds components / questions to list of components
  const addComponent = (type) => {
    const id = Date.now();
    let initialContent = "";

    setComponents([...components, { id, type, content: initialContent }]);
  };

  // Removes the component / question clicked on
  const removeComponent = (id) => {
    setComponents(components.filter((c) => c.id !== id));
  };

  // Handle sending the finished quiz to the server
  const handleSubmit = () => {
    // TODO: send the questions to the backend
  };

  return (
    <>
      <Navbar />
      <div className="p-6 space-y-4">
        {/* TODO: Place the quiz's name as the name */}
        <h1 className="text-2xl font-bold">Quiz Name</h1>

        {/* Render dynamic components */}
        <div className="space-y-4">
          {components.map((comp) => (
            <div
              key={comp.id}
              className="relative border p-4 rounded bg-gray-50 shadow"
            >
              {/* Delete question button */}
              <button
                type="button"
                class="btn-close"
                aria-label="Close"
                onClick={() => removeComponent(comp.id)}
              ></button>

              {/* Write-in question type */}
              {comp.type === "writein" && <WriteInBuilder />}

              {/* Multiple choice question type */}
              {comp.type === "multchoice" && <MultipleChoiceBuilder />}

              {/* Multiple answers question type */}
              {comp.type === "selectmultiple" && <MultiAnswerBuilder />}
              {/* True/False question type */}
              {comp.type === "truefalse" && <TrueFalseBuilder />}
            </div>
          ))}
        </div>

        {/* Stays below the already created questions */}

        {/* Dropdown menu to choose question type */}
        <div>
          <div
            class="dropdown"
            style={{
              display: "flex",
              justifyContent: "center", // Centers horizontally
            }}
          >
            <h3
              style={{
                marginRight: 30,
                justifyContent: "center", // Centers horizontally
              }}
            >
              Add Question
            </h3>
            <button
              class="btn btn-secondary btn-lg dropdown-toggle"
              type="button"
              data-bs-toggle="dropdown"
              aria-expanded="false"
            >
              Type
            </button>
            <ul class="dropdown-menu">
              <li>
                <a
                  class="dropdown-item"
                  href="#"
                  onClick={() => addComponent("writein")}
                >
                  Write in answer
                </a>
              </li>
              <li>
                <a
                  class="dropdown-item"
                  href="#"
                  onClick={() => addComponent("multchoice")}
                >
                  Multiple Choice
                </a>
              </li>
              <li>
                <a
                  class="dropdown-item"
                  href="#"
                  onClick={() => addComponent("selectmultiple")}
                >
                  Select Multiple Options
                </a>
              </li>
              <li>
                <a
                  class="dropdown-item"
                  href="#"
                  onClick={() => addComponent("truefalse")}
                >
                  True/False
                </a>
              </li>
            </ul>
          </div>
        </div>
      </div>
    </>
  );
}
