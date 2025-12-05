import React, { useEffect, useState } from "react";
import { useParams, Navigate } from "react-router-dom";
import { apiFetch } from "../utils/apiFetch";
import { getUserFromLocalStorage } from "../utils/getUserFromLocalStorage";

const TakeQuiz = () => {
  const { quizId } = useParams();
  const [quiz, setQuiz] = useState(null);
  const [answers, setAnswers] = useState({});
  const [submitted, setSubmitted] = useState(false);
  const [result, setResult] = useState(null);
  const [error, setError] = useState("");
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    window.scrollTo(0, 0);
    const fetchQuiz = async () => {
      setLoading(true);
      try {
        const res = await apiFetch(`/api/quiz/${quizId}`);
        if (res.ok) {
          const data = await res.json();
          // Format createdAt as MM/DD/YYYY if present
          if (data.createdAt) {
            const d = new Date(data.createdAt);
            data.createdAtFormatted = `${(d.getMonth()+1).toString().padStart(2, '0')}/${d.getDate().toString().padStart(2, '0')}/${d.getFullYear()}`;
          }
          setQuiz(data);
        } else {
          setError("Quiz not found or unavailable.");
        }
      } catch (err) {
        setError("Error loading quiz.");
      } finally {
        setLoading(false);
      }
    };
    fetchQuiz();
  }, [quizId]);

  useEffect(() => {
    // Check if already submitted (user-specific)
    const fetchResult = async () => {
      try {
        const user = getUserFromLocalStorage();
        if (!user || !user.id) return;
        const res = await apiFetch(`/api/quiz/${quizId}/submission/${user.id}`);
        if (res.ok) {
          const data = await res.json();
          if (data) {
            setSubmitted(true);
            setResult(data);
          }
        }
      } catch {}
    };
    fetchResult();
  }, [quizId]);

  const handleChange = (qIdx, value) => {
      setAnswers({ ...answers, [qIdx]: value }); // For MC and TF, value is index (for MC) or string (for TF)
  };

  const handleMultiChange = (qIdx, idx) => {
    const prev = answers[qIdx] || [];
    if (prev.includes(idx)) {
      setAnswers({ ...answers, [qIdx]: prev.filter(i => i !== idx) });
    } else {
      setAnswers({ ...answers, [qIdx]: [...prev, idx] });
    }
  };

  const handleSubmit = async () => {
    if (!quiz) return;
    if (Object.keys(answers).length !== quiz.questions.length) {
      setError("Answer all questions before submitting.");
      return;
    }
    setError("");
    try {
      const user = getUserFromLocalStorage();
      if (!user || !user.id) {
        setError("User not logged in. Please log in again.");
        return;
      }
      // For MC, answers should be indices; for multi, arrays of indices; for tf/writein, values
      const formattedAnswers = quiz.questions.map((q, idx) => {
        if (q.type === "mc") {
          return answers[idx]; // index
        } else if (q.type === "multi") {
          // answers[idx] is already array of indices, just stringify
          const indices = Array.isArray(answers[idx]) ? answers[idx] : [];
          return JSON.stringify(indices);
        } else {
          return answers[idx];
        }
      });
      const res = await apiFetch(`/api/quiz/${quizId}/submit`, {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ userId: user.id, answers: formattedAnswers }),
      });
      if (res.ok) {
        const data = await res.json();
        setResult(data);
        setSubmitted(true);
      } else {
        let msg = "Failed to submit quiz.";
        try {
          const errText = await res.text();
          if (errText && (errText.toLowerCase().includes("already attempted") || errText.toLowerCase().includes("already submitted"))) {
            msg = "You have already attempted this quiz. You can only take it once.";
          }
        } catch {}
        setError(msg);
      }
    } catch (err) {
      setError("Error submitting quiz.");
    }
  };

  if (loading) return <div className="container mt-5">Loading quiz...</div>;
  if (error) return <div className="container mt-5 text-danger">{error}</div>;
  if (!quiz) return <div className="container mt-5">Quiz not found.</div>;

  if (submitted) {
    return (
      <div className="container mt-5">
        <h2>Quiz Already Attempted</h2>
        {quiz.createdAtFormatted && <div className="mb-2 text-muted">Created: {quiz.createdAtFormatted}</div>}
        <div className="alert alert-info">You have already attempted this quiz. You can only take it once.</div>
        {result && (
          <>
            <h4>Quiz Results</h4>
            <div className="alert alert-info">Score: {result.score} / {quiz.questions.length}</div>
            {result.feedback && <div className="mb-3">{result.feedback}</div>}
            <h4>Review</h4>
            <ol>
              {quiz.questions.map((q, i) => {
                let userAnswer = "N/A";
                if (Array.isArray(result.answers) && result.answers[i] !== undefined) {
                  const ans = result.answers[i];
                  if (q.type === "mc" && Array.isArray(q.options)) {
                    // If answer is a string, parse as int index; if number, use as index
                    let idx = typeof ans === "string" ? parseInt(ans, 10) : ans;
                    if (!isNaN(idx) && q.options[idx] !== undefined) {
                      userAnswer = `"${q.options[idx]}"`;
                    } else {
                      userAnswer = ans;
                    }
                  } else if (q.type === "multi" && Array.isArray(q.options)) {
                    // If answer is a string, parse as array of indices
                    let indices = [];
                    if (typeof ans === "string") {
                      try { indices = JSON.parse(ans); } catch { indices = []; }
                    } else if (Array.isArray(ans)) {
                      indices = ans;
                    }
                    if (Array.isArray(indices) && indices.length > 0) {
                      userAnswer = indices.map(idx => q.options[idx]).map(opt => `"${opt}"`).join(", ");
                    } else {
                      userAnswer = "";
                    }
                  } else if (q.type === "tf") {
                    userAnswer = ans === "true" ? "True" : ans === "false" ? "False" : ans;
                  } else {
                    userAnswer = Array.isArray(ans) ? ans.join(", ") : ans;
                  }
                }
                const correctArr = Array.isArray(result.correct) ? result.correct : [];
                const isCorrect = correctArr[i];
                let correctDisplay = "N/A";
                if (q.type === "multi" && Array.isArray(q.correctAnswers) && Array.isArray(q.options)) {
                  correctDisplay = q.correctAnswers.map(idx => q.options[idx]).join(", ");
                } else if (q.type === "mc" && typeof q.correctAnswer === "number" && Array.isArray(q.options)) {
                  correctDisplay = q.options[q.correctAnswer];
                } else if (q.type === "tf" && typeof q.correctAnswer === "string") {
                  correctDisplay = q.correctAnswer.charAt(0).toUpperCase() + q.correctAnswer.slice(1);
                } else if (q.type === "writein" && typeof q.correctAnswer === "string") {
                  correctDisplay = q.correctAnswer;
                }
                return (
                  <li key={i} className="mb-2">
                    <div><strong>{q.question}</strong></div>
                    <div>Your answer: {userAnswer}</div>
                    <div>Correct answer: {correctDisplay}</div>
                    <div>{isCorrect === true ? <span className="text-success">Correct</span> : isCorrect === false ? <span className="text-danger">Incorrect</span> : <span className="text-muted">N/A</span>}</div>
                  </li>
                );
              })}
            </ol>
          </>
        )}
      </div>
    );
  }

  return (
    <div className="container mt-5">
      <h2>{quiz.quizName}</h2>
      {quiz.createdAtFormatted && <div className="mb-2 text-muted">Created: {quiz.createdAtFormatted}</div>}
      <form onSubmit={e => { e.preventDefault(); handleSubmit(); }}>
        <ol>
          {quiz.questions.map((q, i) => (
            <li key={i} className="mb-4">
              <div><strong>{q.question}</strong></div>
              {q.type === "writein" && (
                <input className="form-control mt-2" value={answers[i] || ""} onChange={e => handleChange(i, e.target.value)} />
              )}
              {q.type === "mc" && q.options.map((opt, idx) => (
                <div key={idx} className="form-check">
                  <input type="radio" className="form-check-input" id={`mc-q${i}-opt${idx}`} name={`mc-q${i}`} value={idx} checked={answers[i] === idx} onChange={() => handleChange(i, idx)} />
                  <label className="form-check-label" htmlFor={`mc-q${i}-opt${idx}`}>{opt}</label>
                </div>
              ))}
              {q.type === "multi" && q.options.map((opt, idx) => (
                <div key={idx} className="form-check">
                  <input type="checkbox" className="form-check-input" id={`multi-q${i}-opt${idx}`} checked={answers[i]?.includes(idx)} onChange={() => handleMultiChange(i, idx)} />
                  <label className="form-check-label" htmlFor={`multi-q${i}-opt${idx}`}>{opt}</label>
                </div>
              ))}
              {q.type === "tf" && (
                <div>
                  <label className="me-2"><input type="radio" id={`tf-q${i}-true`} name={`tf-q${i}`} checked={answers[i] === "true"} onChange={() => handleChange(i, "true")} /> True</label>
                  <label><input type="radio" id={`tf-q${i}-false`} name={`tf-q${i}`} checked={answers[i] === "false"} onChange={() => handleChange(i, "false")} /> False</label>
                </div>
              )}
            </li>
          ))}
        </ol>
        {error && <div className="alert alert-danger">{error}</div>}
        <button className="btn btn-primary" type="submit" disabled={submitted}>Submit Quiz</button>
      </form>
    </div>
  );
};

export default TakeQuiz;
