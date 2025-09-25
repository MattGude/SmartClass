import React, { useState } from "react";

const WriteInQuestion = ({ questionText, onAnswer }) => {
  const [question, setQuestion] = useState("");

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

export default WriteInQuestion;
