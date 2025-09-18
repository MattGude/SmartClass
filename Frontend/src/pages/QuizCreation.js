import React, { useState } from "react";
import Navbar from "../components/Navbar";
import LoginModal from "../components/LoginModal";
import { BACKEND_WS } from "../config.js";
import { useParams } from "react-router-dom";
import { BACKEND_URL } from "../config.js";

// Example components
const TextBlock = ({ content, onChange }) => (
  <div className="p-3 bg-white rounded shadow flex flex-col space-y-2">
    <textarea
      value={content}
      onChange={(e) => onChange(e.target.value)}
      className="border rounded p-2 w-full"
      placeholder="Enter some text..."
    />
  </div>
);

const ImageBlock = ({ content, onChange }) => (
  <div className="p-3 bg-white rounded shadow flex flex-col space-y-2">
    <input
      type="text"
      value={content}
      onChange={(e) => onChange(e.target.value)}
      placeholder="Enter image URL"
      className="border rounded p-2"
    />
    {content && (
      <img
        src={content}
        alt="preview"
        className="w-32 h-32 object-cover border rounded"
      />
    )}
  </div>
);

const CardBlock = ({ content, onChange }) => (
  <div className="p-3 bg-white rounded shadow flex flex-col space-y-2">
    <input
      type="text"
      value={content.title}
      onChange={(e) => onChange({ ...content, title: e.target.value })}
      placeholder="Card title"
      className="border rounded p-2"
    />
    <textarea
      value={content.body}
      onChange={(e) => onChange({ ...content, body: e.target.value })}
      placeholder="Card body"
      className="border rounded p-2"
    />
    <div className="p-3 border rounded bg-gray-100">
      <h3 className="font-bold">{content.title}</h3>
      <p>{content.body}</p>
    </div>
  </div>
);

// Main dynamic builder
// Used to store all the question components in their own containers
export default function DynamicBuilder() {
  const [components, setComponents] = useState([]);

  {
    /* Adds components / questions to list of components  */
  }
  const addComponent = (type) => {
    const id = Date.now();
    let initialContent;

    if (type === "writein") initialContent = "";
    if (type === "multchoice") initialContent = "";
    if (type === "selectmultiple") initialContent = "";
    if (type === "truefalse") initialContent = "";

    setComponents([...components, { id, type, content: initialContent }]);
  };

  const updateComponent = (id, newContent) => {
    setComponents(
      components.map((c) => (c.id === id ? { ...c, content: newContent } : c))
    );
  };

  const removeComponent = (id) => {
    setComponents(components.filter((c) => c.id !== id));
  };

  return (
    <>
      <Navbar />
      <div className="p-6 space-y-4">
        <h1 className="text-2xl font-bold">Dynamic Page Builder</h1>

        {/* Dropdown menu to choose question type */}
        <div class="dropdown">
          <button
            class="btn btn-secondary btn-lg dropdown-toggle"
            type="button"
            data-bs-toggle="dropdown"
            aria-expanded="false"
          >
            Dropdown button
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

        {/* Render dynamic components */}
        <div className="space-y-4">
          {components.map((comp) => (
            <div class="card">
              <div class="card-header">Featured</div>
              <div class="card-body">
                <h5 class="card-title">Special title treatment</h5>
                <p class="card-text">
                  With supporting text below as a natural lead-in to additional
                  content.
                </p>
                <a href="#" class="btn btn-primary">
                  Go somewhere
                </a>
              </div>
            </div>
          ))}
        </div>
      </div>
    </>
  );
}
