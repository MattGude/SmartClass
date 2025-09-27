import React, { useState, useEffect } from "react";

export default function TrueFalseBuilder( { onChange }) {
  const [question, setQuestion] = useState("");
  const [correctAnswer, setCorrectAnswer] = useState(null); // "true" or "false"

    // Push updates to parent whenever question changes
    useEffect(() => {
      if (onChange) {
        onChange({ question, correctAnswer });
      }
    }, [question, correctAnswer]);

  return (
    <form className="p-3 border rounded">
      <div className="mb-3">
        <h3>True/False Question</h3>
        <label className="form-label">Question:</label>
        <input
          type="text"
          className="form-control"
          placeholder="Enter your true/false question"
          value={question}
          onChange={(e) => setQuestion(e.target.value)}
          required
        />
      </div>

      <label className="form-label">Correct Answer</label>
      <div className="form-check">
        <input
          className="form-check-input"
          type="radio"
          name="tfAnswer"
          id="trueOption"
          value="true"
          checked={correctAnswer === "true"}
          onChange={() => setCorrectAnswer("true")}
          required
        />
        <label className="form-check-label" htmlFor="trueOption">
          True
        </label>
      </div>

      <div className="form-check">
        <input
          className="form-check-input"
          type="radio"
          name="tfAnswer"
          id="falseOption"
          value="false"
          checked={correctAnswer === "false"}
          onChange={() => setCorrectAnswer("false")}
        />
        <label className="form-check-label" htmlFor="falseOption">
          False
        </label>
      </div>
    </form>
  );
}
