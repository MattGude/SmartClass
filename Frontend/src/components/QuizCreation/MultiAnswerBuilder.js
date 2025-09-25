import React, { useState } from "react";

export default function MultiAnswerBuilder() {
  const [question, setQuestion] = useState("");
  const [options, setOptions] = useState(["", ""]); // start with two options
  const [correctAnswers, setCorrectAnswers] = useState([]); // store indices of correct answers

  const handleOptionChange = (index, value) => {
    const newOptions = [...options];
    newOptions[index] = value;
    setOptions(newOptions);
  };

  const toggleCorrectAnswer = (index) => {
    if (correctAnswers.includes(index)) {
      setCorrectAnswers(correctAnswers.filter((i) => i !== index));
    } else {
      setCorrectAnswers([...correctAnswers, index]);
    }
  };

  const addOption = () => {
    setOptions([...options, ""]);
  };

  const handleSubmit = (e) => {
    e.preventDefault();
    const questionData = {
      question,
      options,
      correctAnswers
    };
    console.log("Multi-answer question created:", questionData);
  };

  return (
    <form onSubmit={handleSubmit} className="p-3 border rounded">
      <div className="mb-3">
        <h3>Multiple Answer Question</h3>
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

      <label className="form-label">Options (select one or more correct answers)</label>
      {options.map((option, index) => (
        <div className="input-group mb-2" key={index}>
          <div className="input-group-text">
            <input
              type="checkbox"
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
      ))}

      <button
        type="button"
        className="btn btn-secondary mb-3"
        onClick={addOption}
      >
        Add Option
      </button>
    </form>
  );
}
