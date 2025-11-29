import React, { useState } from "react";
import { useNavigate, useLocation } from "react-router-dom";
import { apiFetch } from "../utils/apiFetch";

const QUESTION_TYPES = [
  { value: "writein", label: "Write-in Answer" },
  { value: "mc", label: "Multiple Choice (Single Answer)" },
  { value: "multi", label: "Select Multiple Options" },
  { value: "tf", label: "True/False" },
];

const emptyQuestion = {
  type: "writein",
  question: "",
  options: ["", ""], // for MC/multi
  answer: "", // for writein/tf/mc
  answers: [], // for multi
};

const QuizCreation = () => {
  const navigate = useNavigate();
  const location = useLocation();
  const params = new URLSearchParams(location.search);
  const courseId = params.get("courseId");

  const [quizName, setQuizName] = useState("");
  const [questions, setQuestions] = useState([]);
  const [current, setCurrent] = useState({ ...emptyQuestion });
  const [error, setError] = useState("");
  const [saving, setSaving] = useState(false);

  const handleAddQuestion = () => {
    if (!current.question.trim()) {
      setError("Question text required");
      return;
    }
    if ((current.type === "mc" || current.type === "multi") && current.options.some(opt => !opt.trim())) {
      setError("All options must be filled");
      return;
    }
    if (current.type === "mc" && !current.answer) {
      setError("Select the correct answer");
      return;
    }
    if (current.type === "multi" && (!current.answers || current.answers.length === 0)) {
      setError("Select at least one correct answer");
      return;
    }
    if (current.type === "tf" && !["true", "false"].includes(current.answer)) {
      setError("Select True or False");
      return;
    }
    setQuestions([...questions, current]);
    setCurrent({ ...emptyQuestion });
    setError("");
  };

  const handleOptionChange = (idx, value) => {
    const opts = [...current.options];
    opts[idx] = value;
    setCurrent({ ...current, options: opts });
  };

  const handleAddOption = () => {
    setCurrent({ ...current, options: [...current.options, ""] });
  };

  const handleRemoveOption = (idx) => {
    const opts = current.options.filter((_, i) => i !== idx);
    setCurrent({ ...current, options: opts });
  };

  const handleSaveQuiz = async () => {
    if (!quizName.trim()) {
      setError("Quiz name required");
      return;
    }
    if (questions.length === 0) {
      setError("Add at least one question");
      return;
    }
    setSaving(true);
    try {
      // Transform questions for backend compatibility
      const transformedQuestions = questions.map(q => {
        if (q.type === "mc") {
          // Multiple Choice: options (array), correctAnswer (index)
          const correctAnswer = q.options.findIndex(opt => opt === q.answer);
          return {
            type: q.type,
            question: q.question,
            options: q.options,
            correctAnswer,
          };
        } else if (q.type === "multi") {
          // Multi-select: options (array), correctAnswers (array of indices)
          const correctAnswers = q.options
            .map((opt, idx) => (q.answers.includes(opt) ? idx : -1))
            .filter(idx => idx !== -1);
          return {
            type: q.type,
            question: q.question,
            options: q.options,
            correctAnswers,
          };
        } else if (q.type === "tf") {
          // True/False: correctAnswer (string), options always ["true", "false"]
          return {
            type: q.type,
            question: q.question,
            options: ["true", "false"],
            correctAnswer: q.answer,
          };
        } else if (q.type === "writein") {
          // Write-in: correctAnswer (string)
          return {
            type: q.type,
            question: q.question,
            correctAnswer: q.answer,
          };
        }
        return q;
      });
      const res = await apiFetch(`/api/quiz/create`, {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({
          courseId,
          quizName,
          questions: transformedQuestions,
        }),
      });
      if (res.ok) {
        alert("Quiz created!");
        navigate(-1);
      } else {
        setError("Failed to save quiz");
      }
    } catch (err) {
      setError("Error saving quiz");
    } finally {
      setSaving(false);
    }
  };

  return (
    <div className="container mt-5">
      <h2>Create Quiz</h2>
      <div className="mb-3">
        <label className="form-label">Quiz Name</label>
        <input className="form-control" value={quizName} onChange={e => setQuizName(e.target.value)} />
      </div>
      <hr />
      <h4>Add Question</h4>
      <div className="mb-2">
        <label>Type:</label>
        <select className="form-select" value={current.type} onChange={e => setCurrent({ ...current, type: e.target.value, options: ["", ""], answer: "", answers: [] })}>
          {QUESTION_TYPES.map(qt => <option key={qt.value} value={qt.value}>{qt.label}</option>)}
        </select>
      </div>
      <div className="mb-2">
        <label>Question:</label>
        <input className="form-control" value={current.question} onChange={e => setCurrent({ ...current, question: e.target.value })} />
      </div>
      {(current.type === "mc" || current.type === "multi") && (
        <div className="mb-2">
          <label>Options:</label>
          {current.options.map((opt, idx) => (
            <div key={idx} className="d-flex mb-1 align-items-center">
              <input className="form-control me-2" value={opt} onChange={e => handleOptionChange(idx, e.target.value)} />
              {current.type === "mc" ? (
                <input type="radio" name="mc-answer" checked={current.answer === opt} onChange={() => setCurrent({ ...current, answer: opt })} />
              ) : (
                <input type="checkbox" checked={current.answers.includes(opt)} onChange={e => {
                  if (e.target.checked) setCurrent({ ...current, answers: [...current.answers, opt] });
                  else setCurrent({ ...current, answers: current.answers.filter(a => a !== opt) });
                }} />
              )}
              {current.options.length > 2 && (
                <button className="btn btn-sm btn-danger ms-2" onClick={() => handleRemoveOption(idx)}>&times;</button>
              )}
            </div>
          ))}
          <button className="btn btn-sm btn-secondary mt-1" onClick={handleAddOption}>Add Option</button>
        </div>
      )}
      {current.type === "tf" && (
        <div className="mb-2">
          <label>Answer:</label>
          <div>
            <label className="me-2"><input type="radio" name="tf-answer" checked={current.answer === "true"} onChange={() => setCurrent({ ...current, answer: "true" })} /> True</label>
            <label><input type="radio" name="tf-answer" checked={current.answer === "false"} onChange={() => setCurrent({ ...current, answer: "false" })} /> False</label>
          </div>
        </div>
      )}
      {current.type === "writein" && (
        <div className="mb-2">
          <label>Correct Answer:</label>
          <input className="form-control" value={current.answer} onChange={e => setCurrent({ ...current, answer: e.target.value })} />
        </div>
      )}
      {error && <div className="alert alert-danger">{error}</div>}
      <button className="btn btn-primary me-2" onClick={handleAddQuestion}>Add Question</button>
      <hr />
      <h4>Questions</h4>
      {questions.length === 0 ? (
        <div className="text-muted">No questions added yet.</div>
      ) : (
        <div className="mb-2 text-muted">{questions.length} question{questions.length !== 1 ? 's' : ''} in this quiz</div>
      )}
      <ol>
        {questions.map((q, i) => (
          <li key={i} className="mb-2">
            <strong>{q.question}</strong> <span className="badge bg-secondary ms-2">{QUESTION_TYPES.find(t => t.value === q.type)?.label}</span>
            <div>
              {q.type === "mc" && q.options.map((opt, idx) => (
                <div key={idx}>{opt} {q.answer === opt && <b>(correct)</b>}</div>
              ))}
              {q.type === "multi" && q.options.map((opt, idx) => (
                <div key={idx}>{opt} {q.answers.includes(opt) && <b>(correct)</b>}</div>
              ))}
              {q.type === "tf" && <div>Correct: {q.answer === "true" ? "True" : "False"}</div>}
              {q.type === "writein" && <div>Correct: {q.answer}</div>}
            </div>
          </li>
        ))}
      </ol>
      <button className="btn btn-success" onClick={handleSaveQuiz} disabled={saving}>Save Quiz</button>
    </div>
  );
};

export default QuizCreation;
