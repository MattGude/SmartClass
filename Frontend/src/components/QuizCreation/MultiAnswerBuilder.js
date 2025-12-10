import React, { useState, useEffect } from "react";
import QuestionImageUploader from "./QuestionImageUploader";

export default function MultiAnswerBuilder({ data, onChange }) {
  const [componentId] = useState(() => `multi-${Date.now()}-${Math.random().toString(36).substr(2, 9)}`);
  const [question, setQuestion] = useState(data?.question || "");
  const [options, setOptions] = useState(data?.options || ["", ""]); // start with two options
  const [optionExplanations, setOptionExplanations] = useState(
    data?.optionExplanations || ["", ""]
  );
  const [correctAnswers, setCorrectAnswers] = useState(
    data?.correctAnswers || []
  ); // store indices of correct answers
  const [image, setImage] = useState(data?.image || null);

  // Update state when data prop changes
  useEffect(() => {
    if (data) {
      setQuestion(data.question || "");
      const loadedOptions = data.options || ["", ""];
      setOptions(loadedOptions);
      
      // Ensure explanations array matches options length
      const loadedExplanations = data.optionExplanations || [];
      const explanations = loadedOptions.map((_, idx) => loadedExplanations[idx] || "");
      setOptionExplanations(explanations);
      
      setCorrectAnswers(data.correctAnswers || []);
      setImage(data.image || null);
    }
  }, [data]);

  const handleQuestionChange = (e) => {
    const newQuestion = e.target.value;
    setQuestion(newQuestion);
    if (onChange) {
      onChange({ ...data, question: newQuestion, options, optionExplanations, correctAnswers, image });
    }
  };

  const handleOptionChange = (index, value) => {
    const newOptions = [...options];
    newOptions[index] = value;
    setOptions(newOptions);
    if (onChange) {
      onChange({ ...data, question, options: newOptions, optionExplanations, correctAnswers, image });
    }
  };

  const handleExplanationChange = (index, value) => {
    const newExplanations = [...optionExplanations];
    newExplanations[index] = value;
    setOptionExplanations(newExplanations);
    if (onChange) {
      onChange({ ...data, question, options, optionExplanations: newExplanations, correctAnswers, image });
    }
  };

  const toggleCorrectAnswer = (index) => {
    let newCorrectAnswers;
    if (correctAnswers.includes(index)) {
      newCorrectAnswers = correctAnswers.filter((i) => i !== index);
    } else {
      newCorrectAnswers = [...correctAnswers, index];
    }
    setCorrectAnswers(newCorrectAnswers);
    if (onChange) {
      onChange({ ...data, question, options, optionExplanations, correctAnswers: newCorrectAnswers, image });
    }
  };

  const addOption = () => {
    const newOptions = [...options, ""];
    const newExplanations = [...optionExplanations, ""];
    setOptions(newOptions);
    setOptionExplanations(newExplanations);
    if (onChange) {
      onChange({ ...data, question, options: newOptions, optionExplanations: newExplanations, correctAnswers, image });
    }
  };

  const handleImageChange = (newImage) => {
    setImage(newImage);
    if (onChange) {
      onChange({ ...data, question, options, optionExplanations, correctAnswers, image: newImage });
    }
  };

  return (
    <div>
      <div className="mb-3">
        <h5>Multiple Answer Question</h5>
        <label className="form-label">Question:</label>
        <input
          type="text"
          className="form-control"
          placeholder="Enter your question (optional if image is uploaded)"
          value={question}
          onChange={handleQuestionChange}
          required={!image}
        />
      </div>

      <QuestionImageUploader image={image} onChange={handleImageChange} />

      <label className="form-label">
        Options (select one or more correct answers)
      </label>
      {options.map((option, index) => (
        <div className="mb-3" key={index}>
          <div className="input-group mb-1">
            <div className="input-group-text">
              <input
                type="checkbox"
                id={`${componentId}-correct-answer-${index}`}
                checked={correctAnswers.includes(index)}
                onChange={() => toggleCorrectAnswer(index)}
              />
            </div>
            <input
              type="text"
              className="form-control"
              placeholder={`Option ${index + 1}`}
              value={option}
              onChange={(e) => handleOptionChange(index, e.target.value)}
              required
            />
          </div>
          <textarea
            className="form-control"
            placeholder={`Explanation for option ${index + 1} (optional - shown to students)`}
            value={optionExplanations[index] || ""}
            onChange={(e) => handleExplanationChange(index, e.target.value)}
            rows="2"
            style={{ fontSize: "0.9em" }}
          />
        </div>
      ))}

      <button type="button" className="btn btn-secondary" onClick={addOption}>
        Add Option
      </button>
    </div>
  );
}
