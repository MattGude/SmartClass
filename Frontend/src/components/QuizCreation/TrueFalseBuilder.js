import React, { useState, useEffect } from "react";
import QuestionImageUploader from "./QuestionImageUploader";

export default function TrueFalseBuilder({ data, onChange }) {
  const [componentId] = useState(() => `tf-${Date.now()}-${Math.random()}`);
  const [question, setQuestion] = useState(data?.question || "");
  const [correctAnswer, setCorrectAnswer] = useState(
    data?.correctAnswer || null
  );
  const [optionExplanations, setOptionExplanations] = useState(
    data?.optionExplanations || ["", ""]
  );
  const [image, setImage] = useState(data?.image || null);

  // Update state when data prop changes
  useEffect(() => {
    if (data) {
      setQuestion(data.question || "");
      // Normalize correctAnswer to string
      const normalizedAnswer = data.correctAnswer === true ? "true" : 
                              data.correctAnswer === false ? "false" : 
                              data.correctAnswer || null;
      setCorrectAnswer(normalizedAnswer);
      setOptionExplanations(data.optionExplanations || ["", ""]);
      setImage(data.image || null);
    }
  }, [data]);

  const handleQuestionChange = (e) => {
    const newQuestion = e.target.value;
    setQuestion(newQuestion);
    if (onChange) {
      onChange({ ...data, question: newQuestion, correctAnswer, optionExplanations, image });
    }
  };

  const handleAnswerChange = (answer) => {
    setCorrectAnswer(answer);
    if (onChange) {
      onChange({ ...data, question, correctAnswer: answer, optionExplanations, image });
    }
  };

  const handleExplanationChange = (index, value) => {
    const newExplanations = [...optionExplanations];
    newExplanations[index] = value;
    setOptionExplanations(newExplanations);
    if (onChange) {
      onChange({ ...data, question, correctAnswer, optionExplanations: newExplanations, image });
    }
  };

  const handleImageChange = (newImage) => {
    setImage(newImage);
    if (onChange) {
      onChange({ ...data, question, correctAnswer, optionExplanations, image: newImage });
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
          placeholder="Enter your true/false question (optional if image is uploaded)"
          value={question}
          onChange={handleQuestionChange}
          required={!image}
        />
      </div>

      <QuestionImageUploader image={image} onChange={handleImageChange} />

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
