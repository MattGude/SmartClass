import React, { useState, useEffect } from "react";

const WriteInBuilder = ({ data, onChange }) => {
  const [question, setQuestion] = useState(data?.question || "");

  // Update state when data prop changes
  useEffect(() => {
    if (data) {
      setQuestion(data.question || "");
    }
  }, [data]);

  const handleChange = (e) => {
    const newQuestion = e.target.value;
    setQuestion(newQuestion);
    if (onChange) {
      onChange({ question: newQuestion });
    }
  };

  return (
    <div>
      <div className="mb-3">
        <h5>Write In Question</h5>
        <label className="form-label">Question:</label>
        <input
          type="text"
          className="form-control"
          placeholder="Enter your question"
          value={question}
          onChange={handleChange}
          required
        />
      </div>
    </div>
  );
};

export default WriteInBuilder;
