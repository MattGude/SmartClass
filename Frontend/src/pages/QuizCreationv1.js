import React, { useState } from "react";
import Navbar from "../components/Navbar.js";
import LoginModal from "../components/LoginModal.js";
import { BACKEND_WS } from "../config.js";
import { useParams } from 'react-router-dom';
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
export default function DynamicBuilder() {
  const [components, setComponents] = useState([]);

  const addComponent = (type) => {
    const id = Date.now();
    let initialContent;

    if (type === "text") initialContent = "";
    if (type === "image") initialContent = "";
    if (type === "card") initialContent = { title: "", body: "" };

    setComponents([...components, { id, type, content: initialContent }]);
  };

  const updateComponent = (id, newContent) => {
    setComponents(
      components.map((c) =>
        c.id === id ? { ...c, content: newContent } : c
      )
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

        {/* Buttons to add new components */}
        <div className="flex gap-2">
            <button
            onClick={() => addComponent("text")}
            type="button"
                  className="btn-close"
                  data-bs-dismiss="modal"
            >
            Add Text
            </button>
            <button
            onClick={() => addComponent("image")}
            className="px-4 py-2 bg-green-500 text-white rounded"
            >
            Add Image
            </button>
            <button
            onClick={() => addComponent("card")}
            className="px-4 py-2 bg-purple-500 text-white rounded"
            >
            Add Card
            </button>
        </div>

        {/* Render dynamic components */}
        <div className="space-y-4">
            {components.map((comp) => (
            <div
                key={comp.id}
                className="relative border p-4 rounded bg-gray-50 shadow"
            >
                <button
                onClick={() => removeComponent(comp.id)}
                className="absolute top-2 right-2 px-2 py-1 text-xs bg-red-500 text-white rounded"
                >
                ✕
                </button>

                {comp.type === "text" && (
                <TextBlock
                    content={comp.content}
                    onChange={(val) => updateComponent(comp.id, val)}
                />
                )}

                {comp.type === "image" && (
                <ImageBlock
                    content={comp.content}
                    onChange={(val) => updateComponent(comp.id, val)}
                />
                )}

                {comp.type === "card" && (
                <CardBlock
                    content={comp.content}
                    onChange={(val) => updateComponent(comp.id, val)}
                />
                )}
            </div>
            ))}
        </div>
        </div>
    </>
  );
}
