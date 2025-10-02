import React, { useState, useEffect } from "react";

const WriteInBuilder = ({ data, onChange }) => {
  // Initialize local state from data prop
  const [question, setQuestion] = useState(data.question || "");

  // Push updates to parent whenever question changes
  useEffect(() => {
    if (onChange) {
      onChange({ question });
    }
  }, [question]);

  return (
    <form className="p-3 border rounded">
      <div className="mb-3">
        <h3>Write In Question</h3>
        <label className="form-label">Question:</label>
        <input
          type="text"
          className="form-control"
          placeholder="Enter your question"
          value={question}
          onChange={(e) => setQuestion(e.target.value)}
          required
        />
      </div>
    </form>
  );
};

export default WriteInBuilder;
