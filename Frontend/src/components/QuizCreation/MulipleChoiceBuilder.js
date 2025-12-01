import React, { useState, useEffect } from "react";

export default function MultipleChoiceBuilder({ data, onChange }) {
  const [componentId] = useState(() => `mc-${Date.now()}-${Math.random()}`);
  const [question, setQuestion] = useState(data?.question || "");
  const [options, setOptions] = useState(
    data?.options?.length > 0 ? data.options : ["", ""]
  ); // start with two options
  const [correctAnswer, setCorrectAnswer] = useState(
    data?.correctAnswer !== undefined && data?.correctAnswer !== null
      ? parseInt(data.correctAnswer)
      : null
  );

  // Update state when data prop changes
  useEffect(() => {
    if (data) {
      setQuestion(data.question || "");
      setOptions(data.options?.length > 0 ? data.options : ["", ""]);
      setCorrectAnswer(
        data.correctAnswer !== undefined && data.correctAnswer !== null
          ? parseInt(data.correctAnswer)
          : null
      );
    }
  }, [data]);

  const handleQuestionChange = (e) => {
    const newQuestion = e.target.value;
    setQuestion(newQuestion);
    if (onChange) {
      onChange({ question: newQuestion, options, correctAnswer });
    }
  };

  // Update an option
  const handleOptionChange = (index, value) => {
    const newOptions = [...options];
    newOptions[index] = value;
    setOptions(newOptions);
    if (onChange) {
      onChange({ question, options: newOptions, correctAnswer });
    }
  };

  const handleCorrectAnswerChange = (index) => {
    setCorrectAnswer(index);
    if (onChange) {
      onChange({ question, options, correctAnswer: index });
    }
  };

  // Add a new empty option
  const addOption = () => {
    const newOptions = [...options, ""];
    setOptions(newOptions);
    if (onChange) {
      onChange({ question, options: newOptions, correctAnswer });
    }
  };

  return (
    <div>
      <div className="mb-3">
        <h5>Multiple Choice Question</h5>
        <label className="form-label">Question:</label>
        <input
          type="text"
          className="form-control"
          placeholder="Enter your question"
          value={question}
          onChange={handleQuestionChange}
          required
        />
      </div>

      <label className="form-label">Options</label>
      {options.map((option, index) => (
        <div className="input-group mb-2" key={index}>
          <div className="input-group-text">
            <input
              type="radio"
              name={`correctOption-${componentId}`}
              checked={correctAnswer === index}
              onChange={() => handleCorrectAnswerChange(index)}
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
      ))}

      <button type="button" className="btn btn-secondary" onClick={addOption}>
        Add Option
      </button>
    </div>
  );
}
