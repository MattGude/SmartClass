import React, { useState, useEffect } from "react";
import { useParams, useNavigate } from "react-router-dom";
import Navbar from "../components/Navbar";
import { apiFetch } from "../utils/apiFetch";
import { getSessionUser } from "../utils/getSessionUser";
import { getUserFromLocalStorage } from "../utils/getUserFromLocalStorage";
import { BACKEND_URL } from "../config";

const QuizResults = () => {
  const { attemptId } = useParams();
  const navigate = useNavigate();
  const [results, setResults] = useState(null);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState("");
  const [courseId, setCourseId] = useState(null);
  const [isProfessor, setIsProfessor] = useState(false);
  const [editingScores, setEditingScores] = useState({});
  const [saving, setSaving] = useState(false);
  const [expandedImage, setExpandedImage] = useState(null);

  useEffect(() => {
    // Scroll to top when component mounts
    window.scrollTo(0, 0);
    
    const fetchResults = async () => {
      try {
        // Check if current user is professor
        let user = await getSessionUser();
        if (!user) {
          // Fallback to localStorage if API call fails
          user = getUserFromLocalStorage();
          console.log("Using localStorage user:", user);
        } else {
          console.log("Using API user:", user);
        }
        
        // Check baseRole from either source
        if (user && (user.baseRole === "PROFESSOR" || user.base_role === "professor")) {
          console.log("User is a professor, enabling editing");
          setIsProfessor(true);
        } else {
          console.log("User is not a professor or not logged in");
        }

        const response = await apiFetch(`/api/quiz/attempt/${attemptId}/results`);
        if (response.ok) {
          const data = await response.json();
          console.log("Quiz results data:", data);
          console.log("Question results:", data.questionResults);
          // Log option explanations for debugging
          if (data.questionResults) {
            data.questionResults.forEach((qr, idx) => {
              console.log(`Question ${idx} optionExplanations:`, qr.optionExplanations);
            });
          }
          setResults(data);
          // Extract courseId from the quiz data if available
          if (data.quizId) {
            // Fetch quiz details to get course ID
            const quizResponse = await apiFetch(`/api/quiz/${data.quizId}`);
            if (quizResponse.ok) {
              const quizData = await quizResponse.json();
              if (quizData.courseId) {
                setCourseId(quizData.courseId);
              }
            }
          }
        } else {
          const errorText = await response.text();
          console.error("Failed to load quiz results:", response.status, errorText);
          setError(`Failed to load quiz results: ${errorText || response.statusText}`);
        }
      } catch (err) {
        console.error("Error fetching results:", err);
        setError("Error loading quiz results. Please try again.");
      } finally {
        setLoading(false);
      }
    };

    fetchResults();
  }, [attemptId]);

  const getScoreColor = (score, total) => {
    const percentage = (score / total) * 100;
    if (percentage >= 80) return "success";
    if (percentage >= 60) return "warning";
    return "danger";
  };

  const handleScoreEdit = (questionId, newScore) => {
    setEditingScores(prev => ({
      ...prev,
      [questionId]: newScore
    }));
  };

  const handleSaveScore = async (questionId) => {
    setSaving(true);
    try {
      const pointsAwarded = editingScores[questionId];
      const response = await apiFetch('/api/quiz/attempt/grade', {
        method: 'PUT',
        headers: {
          'Content-Type': 'application/json',
        },
        body: JSON.stringify({
          attemptId: parseInt(attemptId),
          questionId: questionId,
          pointsAwarded: pointsAwarded
        })
      });

      if (response.ok) {
        const updatedResults = await response.json();
        setResults(updatedResults);
        // Clear the editing state for this question
        setEditingScores(prev => {
          const newState = { ...prev };
          delete newState[questionId];
          return newState;
        });
      } else {
        const errorText = await response.text();
        console.error(`Failed to update score: ${errorText}`);
      }
    } catch (err) {
      console.error('Error updating score:', err);
    } finally {
      setSaving(false);
    }
  };

  const renderQuestionResult = (questionResult) => {
    const isEditing = editingScores.hasOwnProperty(questionResult.questionId);
    const currentScore = isEditing 
      ? editingScores[questionResult.questionId] 
      : (questionResult.correct ? 1 : 0);

    return (
      <div key={questionResult.questionId} className="card mb-3">
        <div className="card-body">
          <div className="d-flex justify-content-between align-items-start mb-2">
            <h6 className="card-title mb-0">{questionResult.questionText}</h6>
            <div className="d-flex align-items-center gap-2">
              <span className={`badge bg-${questionResult.correct ? 'success' : 'danger'}`}>
                {questionResult.correct ? 'Correct' : 'Incorrect'}
              </span>
              {isProfessor && (
                <div className="d-flex align-items-center gap-2">
                  <select
                    className="form-select form-select-sm"
                    style={{ width: '80px' }}
                    value={currentScore}
                    onChange={(e) => handleScoreEdit(questionResult.questionId, parseInt(e.target.value))}
                    disabled={saving}
                  >
                    <option value={0}>0/1</option>
                    <option value={1}>1/1</option>
                  </select>
                  {isEditing && (
                    <button
                      className="btn btn-sm btn-primary"
                      onClick={() => handleSaveScore(questionResult.questionId)}
                      disabled={saving}
                    >
                      {saving ? 'Saving...' : 'Save'}
                    </button>
                  )}
                </div>
              )}
            </div>
          </div>

          <div className="row mt-3">
            <div className="col-md-6">
              <h6>{isProfessor ? 'Student Answer:' : 'Your Answer:'}</h6>
              <div className="p-2 bg-light rounded">
                {renderAnswer(questionResult.studentAnswer, questionResult.questionType, questionResult.options, questionResult)}
              </div>
            </div>
            <div className="col-md-6">
              <h6>Correct Answer:</h6>
              <div className="p-2 bg-success bg-opacity-10 border border-success rounded">
                {renderCorrectAnswer(questionResult)}
              </div>
            </div>
          </div>

          {questionResult.options && questionResult.options.length > 0 && (
            <div className="mt-3">
              <h6>All Options:</h6>
              <ul className="list-group">
                {questionResult.options.map((option, index) => {
                  const hasExplanation = questionResult.optionExplanations && 
                                        questionResult.optionExplanations[index] && 
                                        questionResult.optionExplanations[index].trim() !== "";
                  
                  return (
                    <li key={index} className="list-group-item">
                      <div>
                        <div className="mb-1">
                          <strong>{option}</strong>
                        </div>
                        {hasExplanation && (
                          <div className="ps-3 text-muted" style={{ fontSize: "0.9em", borderLeft: "3px solid #6c757d", paddingLeft: "10px" }}>
                            <em>{questionResult.optionExplanations[index]}</em>
                          </div>
                        )}
                      </div>
                    </li>
                  );
                })}
              </ul>
            </div>
          )}
        </div>
      </div>
    );
  };

  const renderAnswer = (answer, questionType, options, questionResult) => {
    // Check if a file was uploaded for write-in questions
    const normalizedType = questionType ? questionType.toLowerCase() : '';
    
    // Handle write-in questions with files
    if (normalizedType === 'writein' && questionResult?.hasFile) {
      const fileName = questionResult.fileName || '';
      const fileExtension = fileName.toLowerCase().split('.').pop();
      const isImage = ['jpg', 'jpeg', 'png', 'gif', 'bmp', 'webp'].includes(fileExtension);
      const downloadUrl = `${BACKEND_URL}/api/quiz/answer/${questionResult.answerId}/download`;

      // Parse text answer if it exists
      let textAnswer = null;
      if (answer) {
        try {
          const parsed = JSON.parse(answer);
          if (parsed.answer && parsed.answer.trim()) {
            textAnswer = parsed.answer;
          }
        } catch {
          if (answer.trim()) {
            textAnswer = answer;
          }
        }
      }

      return (
        <div>
          {textAnswer && (
            <div className="mb-3">
              <strong>Written Answer:</strong>
              <div className="p-2 bg-white border rounded mt-1">
                {textAnswer}
              </div>
            </div>
          )}
          
          {isImage ? (
            <div>
              <div className="mb-2">
                <strong>Uploaded Image:</strong> {fileName}
              </div>
              <img 
                src={downloadUrl}
                alt={fileName}
                onClick={() => setExpandedImage(downloadUrl)}
                style={{
                  maxWidth: "100%",
                  maxHeight: "400px",
                  border: "1px solid #dee2e6",
                  borderRadius: "4px",
                  cursor: "pointer",
                  transition: "transform 0.15s"
                }}
                className="img-fluid"
                onMouseEnter={(e) => (e.currentTarget.style.transform = "scale(1.02)")}
                onMouseLeave={(e) => (e.currentTarget.style.transform = "scale(1.0)")}
              />
              <div className="mt-2">
                <a
                  href={downloadUrl}
                  className="btn btn-sm btn-outline-primary"
                  download={fileName}
                >
                  <i className="bi bi-download"></i> Download
                </a>
              </div>
            </div>
          ) : (
            <div>
              <div className="mb-2">
                <i className="bi bi-file-earmark-check text-success"></i>{' '}
                <strong>File uploaded:</strong> {fileName}
              </div>
              <a
                href={downloadUrl}
                className="btn btn-sm btn-primary"
                download={fileName}
              >
                <i className="bi bi-download"></i> Download File
              </a>
            </div>
          )}
        </div>
      );
    }

    if (!answer) return <em>No answer provided</em>;

    try {
      const parsed = JSON.parse(answer);
      
      // Normalize questionType to lowercase for comparison
      const normalizedType = questionType ? questionType.toLowerCase() : '';
      
      if (normalizedType === 'multchoice' && parsed.answer !== undefined && options && options.length > 0) {
        // For multiple choice, convert index to option text
        const answerIndex = typeof parsed.answer === 'number' ? parsed.answer : parseInt(parsed.answer);
        return options[answerIndex] || `Option ${answerIndex}`;
      }
      
      if (normalizedType === 'selectmultiple' && parsed.answers && Array.isArray(parsed.answers)) {
        // For multi-select, convert indices to option texts
        return (
          <ul className="mb-0">
            {parsed.answers.map((ansIndex, idx) => {
              const index = typeof ansIndex === 'number' ? ansIndex : parseInt(ansIndex);
              const optionText = (options && options[index]) || `Option ${index}`;
              return <li key={idx}>{optionText}</li>;
            })}
          </ul>
        );
      }

      // For true/false and write-in
      if (parsed.answer !== undefined) {
        const answer = parsed.answer;
        // Capitalize true/false
        if (normalizedType === 'truefalse') {
          return answer === 'true' ? 'True' : answer === 'false' ? 'False' : answer;
        }
        return answer;
      }

      // Fallback
      return answer;
    } catch {
      // If parsing fails, return as-is
      return answer;
    }
  };

  const renderCorrectAnswer = (questionResult) => {
    const { correctAnswer, questionType, options } = questionResult;
    
    if (!correctAnswer) return "Manual grading required";

    try {
      // Normalize questionType to lowercase for comparison
      const normalizedType = questionType ? questionType.toLowerCase() : '';
      
      if (normalizedType === 'multchoice' && options && options.length > 0) {
        // correctAnswer is the index, convert to option text
        const index = typeof correctAnswer === 'number' ? correctAnswer : parseInt(correctAnswer);
        return options[index] || `Option ${index}`;
      }
      
      if (normalizedType === 'selectmultiple' && options && options.length > 0) {
        // correctAnswer could be array of indices
        const parsed = Array.isArray(correctAnswer) ? correctAnswer : JSON.parse(correctAnswer);
        return (
          <ul className="mb-0">
            {parsed.map((idx, i) => {
              const index = typeof idx === 'number' ? idx : parseInt(idx);
              const optionText = options[index] || `Option ${index}`;
              return <li key={i}>{optionText}</li>;
            })}
          </ul>
        );
      }

      // For true/false and write-in
      if (normalizedType === 'truefalse') {
        return correctAnswer === 'true' ? 'True' : correctAnswer === 'false' ? 'False' : correctAnswer;
      }
      return correctAnswer;
    } catch {
      return correctAnswer;
    }
  };

  if (loading) {
    return (
      <div>
        <Navbar />
        <div className="container py-5 mt-5 text-center">
          <div className="spinner-border" role="status">
            <span className="visually-hidden">Loading...</span>
          </div>
          <p className="mt-2">Loading quiz results...</p>
        </div>
      </div>
    );
  }

  if (error) {
    return (
      <div>
        <Navbar />
        <div className="container py-5 mt-5">
          <div className="alert alert-danger">
            <h5>Error</h5>
            <p>{error}</p>
            <button className="btn btn-primary" onClick={() => navigate(-1)}>
              Go Back
            </button>
          </div>
        </div>
      </div>
    );
  }

  if (!results) {
    return (
      <div>
        <Navbar />
        <div className="container py-5 mt-5">
          <div className="alert alert-warning">
            <p>Results not found.</p>
          </div>
        </div>
      </div>
    );
  }

  const scorePercentage = results.totalQuestions > 0 ? ((results.score / results.totalQuestions) * 100).toFixed(1) : 0;

  return (
    <>
      <Navbar />
      <div style={{ minHeight: '100vh', paddingTop: '80px', paddingBottom: '50px' }}>
      <div className="container py-5">
        <div className="row justify-content-center">
          <div className="col-lg-10">
            {isProfessor && (
              <div className="alert alert-info mb-4">
                <i className="bi bi-info-circle me-2"></i>
                <strong>Professor View:</strong> You can manually adjust question scores using the dropdown menus.
              </div>
            )}

            {/* Results Summary */}
            <div className="card mb-4">
              <div className="card-header">
                <h4 className="mb-0">Quiz Results: {results.quizName}</h4>
                {isProfessor && results.studentName && (
                  <p className="mb-0 text-muted mt-1">Student: {results.studentName}</p>
                )}
              </div>
              <div className="card-body text-center">
                <div className="row">
                  <div className="col-md-4">
                    <div className={`display-4 text-${getScoreColor(results.score, results.totalQuestions)} fw-bold`}>
                      {results.score}/{results.totalQuestions}
                    </div>
                    <p className="text-muted">Questions Correct</p>
                  </div>
                  <div className="col-md-4">
                    <div className={`display-4 text-${getScoreColor(results.score, results.totalQuestions)} fw-bold`}>
                      {scorePercentage}%
                    </div>
                    <p className="text-muted">Score</p>
                  </div>
                  <div className="col-md-4">
                    <div className="display-4 text-primary fw-bold">
                      {results.totalQuestions || 0}
                    </div>
                    <p className="text-muted">Total Questions</p>
                  </div>
                </div>

                <div className="mt-4">
                  <div className="progress" style={{ height: '20px' }}>
                    <div
                      className={`progress-bar bg-${getScoreColor(results.score, results.totalQuestions)}`}
                      style={{ width: `${scorePercentage}%` }}
                    >
                      {scorePercentage}%
                    </div>
                  </div>
                </div>

                <div className="mt-4">
                  <p className="text-muted">
                    Completed on {results.completedAt ? new Date(results.completedAt).toLocaleString() : 'Unknown'}
                  </p>
                </div>
              </div>
            </div>

            {/* Detailed Results */}
            <div className="card">
              <div className="card-header">
                <h5 className="mb-0">Question Details</h5>
              </div>
              <div className="card-body">
                {results.questionResults && results.questionResults.length > 0 ? (
                  results.questionResults.map(renderQuestionResult)
                ) : (
                  <p className="text-muted">No question details available.</p>
                )}
              </div>
            </div>

            {/* Action Buttons */}
            <div className="text-center mt-4">
              <button
                className="btn btn-primary me-2"
                onClick={() => {
                  if (courseId) {
                    // Navigate to appropriate view based on user role
                    console.log("Back to Course clicked - isProfessor:", isProfessor, "courseId:", courseId);
                    const coursePath = isProfessor ? `/manage/${courseId}` : `/class/${courseId}`;
                    console.log("Navigating to:", coursePath);
                    navigate(coursePath, { state: { activeTab: "quizzes" } });
                  } else {
                    navigate(-1);
                  }
                }}
              >
                <i className="bi bi-arrow-left"></i> Back to Course
              </button>
              <button
                className="btn btn-outline-primary"
                onClick={() => window.print()}
              >
                <i className="bi bi-printer"></i> Print Results
              </button>
            </div>
            
            {expandedImage && (
              <div
                className="expanded-image-overlay"
                onClick={() => setExpandedImage(null)}
                style={{
                  position: "fixed",
                  top: 0,
                  left: 0,
                  width: "100vw",
                  height: "100vh",
                  background: "rgba(0,0,0,0.8)",
                  display: "flex",
                  justifyContent: "center",
                  alignItems: "center",
                  zIndex: 9999,
                  cursor: "zoom-out"
                }}
              >
                <img
                  src={expandedImage}
                  alt="Expanded"
                  style={{
                    maxWidth: "95%",
                    maxHeight: "95%",
                    borderRadius: "12px",
                    boxShadow: "0 0 20px rgba(0,0,0,0.5)"
                  }}
                />
              </div>
            )}
          </div>
        </div>
      </div>
      </div>
    </>
  );
};

export default QuizResults;