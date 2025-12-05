import React, { useState, useEffect } from "react";

export default function TrueFalseBuilder({ data, onChange }) {
  const [componentId] = useState(() => `tf-${Date.now()}-${Math.random()}`);
  const [question, setQuestion] = useState(data?.question || "");
  const [correctAnswer, setCorrectAnswer] = useState(
    data?.correctAnswer || null
  );
  const [optionExplanations, setOptionExplanations] = useState(
    data?.optionExplanations || ["", ""]
  );

  // Update state when data prop changes
  useEffect(() => {
    if (data) {
      setQuestion(data.question || "");
      setCorrectAnswer(data.correctAnswer || null);
      setOptionExplanations(data.optionExplanations || ["", ""]);
    }
  }, [data]);

  const handleQuestionChange = (e) => {
    const newQuestion = e.target.value;
    setQuestion(newQuestion);
    if (onChange) {
      onChange({ question: newQuestion, correctAnswer, optionExplanations });
    }
  };

  const handleAnswerChange = (answer) => {
    setCorrectAnswer(answer);
    if (onChange) {
      onChange({ question, correctAnswer: answer, optionExplanations });
    }
  };

  const handleExplanationChange = (index, value) => {
    const newExplanations = [...optionExplanations];
    newExplanations[index] = value;
    setOptionExplanations(newExplanations);
    if (onChange) {
      onChange({ question, correctAnswer, optionExplanations: newExplanations });
    }
  };

  return (
    <div>
      <div className="mb-3">
        <h5>True/False Question</h5>
        <label className="form-label">Question:</label>
        <input
          type="text"
          className="form-control"
          placeholder="Enter your true/false question"
          value={question}
          onChange={handleQuestionChange}
          required
        />
      </div>

      <label className="form-label">Correct Answer</label>
      <div className="mb-3">
        <div className="form-check">
          <input
            className="form-check-input"
            type="radio"
            name={`tfAnswer-${componentId}`}
            id={`trueOption-${componentId}`}
            value="true"
            checked={correctAnswer === "true"}
            onChange={() => handleAnswerChange("true")}
            required
          />
          <label
            className="form-check-label"
            htmlFor={`trueOption-${componentId}`}
          >
            True
          </label>
        </div>
        <textarea
          className="form-control mt-2"
          placeholder="Explanation for True (optional - shown to students)"
          value={optionExplanations[0] || ""}
          onChange={(e) => handleExplanationChange(0, e.target.value)}
          rows="2"
          style={{ fontSize: "0.9em" }}
        />
      </div>

      <div className="mb-3">
        <div className="form-check">
          <input
            className="form-check-input"
            type="radio"
            name={`tfAnswer-${componentId}`}
            id={`falseOption-${componentId}`}
            value="false"
            checked={correctAnswer === "false"}
            onChange={() => handleAnswerChange("false")}
          />
          <label
            className="form-check-label"
            htmlFor={`falseOption-${componentId}`}
          >
            False
          </label>
        </div>
        <textarea
          className="form-control mt-2"
          placeholder="Explanation for False (optional - shown to students)"
          value={optionExplanations[1] || ""}
          onChange={(e) => handleExplanationChange(1, e.target.value)}
          rows="2"
          style={{ fontSize: "0.9em" }}
        />
      </div>
    </div>
  );
}
