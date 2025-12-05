
package application.quiz;

import application.quiz.quizdtos.CreateQuizRequest;
import application.quiz.quizdtos.QuizDTO;
import application.quiz.quizdtos.QuestionDTO;
import application.quiz.quizdtos.QuizSubmissionRequest;
import application.quiz.quizdtos.QuizAttemptDTO;
import application.quiz.quizdtos.QuizTakingDTO;
import application.quiz.quizdtos.ManualGradeRequest;
import jakarta.validation.Valid;
import org.springframework.http.ResponseEntity;
import org.springframework.web.bind.annotation.*;

import java.util.List;

/**
 * REST Controller for quiz operations
 * 
 * @author Ryan Lin
 */
@RestController
@RequestMapping("/api/quiz")
public class QuizController {

    private final QuizService quizService;

    public QuizController(QuizService quizService) {
        this.quizService = quizService;
    }

    /**
     * Create a new quiz
     * 
     * @param request the quiz creation data
     * @return response with created quiz ID
     */
    @PostMapping("/create")
    public ResponseEntity<String> createQuiz(@Valid @RequestBody CreateQuizRequest request) {
        try {
            System.out.println("[QuizController] Received create request: name=" + request.getQuizName()
                    + ", courseId=" + request.getCourseId()
                    + ", questions=" + (request.getQuestions() != null ? request.getQuestions().size() : 0));
            Quiz createdQuiz = quizService.createQuiz(request);
            return ResponseEntity.ok("Quiz created with ID: " + createdQuiz.getId());
        } catch (org.springframework.web.server.ResponseStatusException rse) {
            String reason = rse.getReason() != null ? rse.getReason() : rse.getClass().getSimpleName();
            System.err.println("[QuizController] Create quiz failed: " + reason);
            return ResponseEntity.status(rse.getStatusCode()).body(reason);
        } catch (Exception e) {
            String message = e.getMessage() != null && !e.getMessage().isEmpty()
                    ? e.getMessage()
                    : e.getClass().getSimpleName();
            System.err.println("[QuizController] Unexpected error creating quiz: " + message);
            return ResponseEntity.status(500).body("Unexpected error: " + message);
        }
    }

    /**
     * Get all quizzes for a course
     * 
     * @param courseId the course ID
     * @return list of quizzes
     */
    @GetMapping("/course/{courseId}")
    public ResponseEntity<List<QuizDTO>> getQuizzesForCourse(@PathVariable Long courseId) {
        try {
            List<QuizDTO> quizzes = quizService.getQuizzesForCourse(courseId);
            return ResponseEntity.ok(quizzes);
        } catch (org.springframework.web.server.ResponseStatusException rse) {
            String reason = rse.getReason() != null ? rse.getReason() : rse.getClass().getSimpleName();
            System.err.println("[QuizController] Get quizzes failed: " + reason);
            return ResponseEntity.status(rse.getStatusCode()).body(null);
        } catch (Exception e) {
            String message = e.getMessage() != null && !e.getMessage().isEmpty()
                    ? e.getMessage()
                    : e.getClass().getSimpleName();
            System.err.println("[QuizController] Unexpected error loading quizzes: " + message);
            return ResponseEntity.status(500).body(null);
        }
    }

    /**
     * Get a specific quiz with questions
     * 
     * @param quizId the quiz ID
     * @return quiz with questions
     */
    @GetMapping("/{quizId}")
    public ResponseEntity<QuizDTO> getQuiz(@PathVariable Long quizId) {
        QuizDTO quiz = quizService.getQuiz(quizId);
        return ResponseEntity.ok(quiz);
    }

    /**
     * Update an existing quiz
     * 
     * @param quizId  the quiz ID to update
     * @param request the quiz update data
     * @return response with success message
     */
    @PutMapping("/{quizId}")
    public ResponseEntity<String> updateQuiz(@PathVariable Long quizId, @Valid @RequestBody CreateQuizRequest request) {
        try {
            System.out.println(
                    "[QuizController] Received update request for quiz " + quizId + ": name=" + request.getQuizName()
                            + ", courseId=" + request.getCourseId()
                            + ", questions=" + (request.getQuestions() != null ? request.getQuestions().size() : 0));
            if (request.getQuestions() != null) {
                for (int i = 0; i < request.getQuestions().size(); i++) {
                    QuestionDTO q = request.getQuestions().get(i);
                    System.out.println(
                            "  Question " + i + ": type=" + q.getType() + ", question='" + q.getQuestion() + "'");
                }
            }
            Quiz updatedQuiz = quizService.updateQuiz(quizId, request);
            return ResponseEntity.ok("Quiz updated successfully with ID: " + updatedQuiz.getId());
        } catch (org.springframework.web.server.ResponseStatusException rse) {
            String reason = rse.getReason() != null ? rse.getReason() : rse.getClass().getSimpleName();
            System.err.println("[QuizController] Update quiz failed: " + reason);
            return ResponseEntity.status(rse.getStatusCode()).body(reason);
        } catch (Exception e) {
            String message = e.getMessage() != null && !e.getMessage().isEmpty()
                    ? e.getMessage()
                    : e.getClass().getSimpleName();
            System.err.println("[QuizController] Unexpected error updating quiz: " + message);
            e.printStackTrace();
            return ResponseEntity.status(500).body("Unexpected error: " + message);
        }
    }

    /**
     * Publish a quiz (make it visible to students)
     * 
     * @param quizId the quiz ID
     * @return response with success message
     */
    @PutMapping("/{quizId}/publish")
    public ResponseEntity<String> publishQuiz(@PathVariable Long quizId) {
        quizService.publishQuiz(quizId);
        return ResponseEntity.ok("Quiz published successfully");
    }

    /**
     * Unpublish a quiz (hide it from students)
     * 
     * @param quizId the quiz ID
     * @return response with success message
     */
    @PutMapping("/{quizId}/unpublish")
    public ResponseEntity<String> unpublishQuiz(@PathVariable Long quizId) {
        quizService.unpublishQuiz(quizId);
        return ResponseEntity.ok("Quiz unpublished successfully");
    }

    /**
     * Get all published quizzes for a course
     * 
     * @param courseId the course ID
     * @return list of published quizzes
     */
    @GetMapping("/course/{courseId}/published")
    public ResponseEntity<List<QuizDTO>> getPublishedQuizzesForCourse(@PathVariable Long courseId) {
        List<QuizDTO> quizzes = quizService.getPublishedQuizzesForCourse(courseId);
        return ResponseEntity.ok(quizzes);
    }

    /**
     * Start a quiz attempt for a student
     * 
     * @param quizId    the quiz ID
     * @param studentId the student ID
     * @return the quiz attempt
     */
    @PostMapping("/{quizId}/start/{studentId}")
    public ResponseEntity<QuizAttempt> startQuizAttempt(@PathVariable Long quizId, @PathVariable Long studentId) {
        QuizAttempt attempt = quizService.startQuizAttempt(quizId, studentId);
        return ResponseEntity.ok(attempt);
    }

    /**
     * Get quiz questions for taking (includes question IDs and data)
     * 
     * @param quizId the quiz ID
     * @return the quiz with questions including IDs
     */
    @GetMapping("/{quizId}/take")
    public ResponseEntity<QuizTakingDTO> getQuizForTaking(@PathVariable Long quizId) {
        QuizTakingDTO quiz = quizService.getQuizForTaking(quizId);
        return ResponseEntity.ok(quiz);
    }

    /**
     * Submit answers for a quiz attempt
     * 
     * @param request the submission request
     * @return the completed quiz attempt with results
     */
    @PostMapping("/submit")
    public ResponseEntity<QuizAttemptDTO> submitQuizAnswers(@Valid @RequestBody QuizSubmissionRequest request) {
        try {
            System.out.println("[QuizController] Received quiz submission: attemptId=" + request.getQuizAttemptId()
                    + ", answers=" + (request.getAnswers() != null ? request.getAnswers().size() : 0));
            QuizAttemptDTO result = quizService.submitQuizAnswers(request);
            return ResponseEntity.ok(result);
        } catch (Exception e) {
            System.err.println("[QuizController] Error submitting quiz: " + e.getMessage());
            e.printStackTrace();
            throw e;
        }
    }

    /**
     * Get quiz results for a completed attempt
     * 
     * @param attemptId the attempt ID
     * @return quiz results
     */
    @GetMapping("/attempt/{attemptId}/results")
    public ResponseEntity<QuizAttemptDTO> getQuizResults(@PathVariable Long attemptId) {
        QuizAttemptDTO results = quizService.getQuizResults(attemptId);
        return ResponseEntity.ok(results);
    }

    /**
     * Get all quiz attempts for a specific quiz (for instructors)
     * 
     * @param quizId the quiz ID
     * @return list of quiz attempts
     */
    @GetMapping("/{quizId}/attempts")
    public ResponseEntity<List<QuizAttemptDTO>> getQuizAttemptsForQuiz(@PathVariable Long quizId) {
        List<QuizAttemptDTO> attempts = quizService.getQuizAttemptsForQuiz(quizId);
        return ResponseEntity.ok(attempts);
    }

    /**
     * Get quiz attempts for a specific student and quiz
     * 
     * @param studentId the student ID
     * @param quizId    the quiz ID
     * @return list of quiz attempts for this student/quiz combination
     */
    @GetMapping("/student/{studentId}/quiz/{quizId}/attempts")
    public ResponseEntity<List<QuizAttemptDTO>> getStudentQuizAttempts(@PathVariable Long studentId,
            @PathVariable Long quizId) {
        List<QuizAttemptDTO> attempts = quizService.getStudentQuizAttempts(studentId, quizId);
        return ResponseEntity.ok(attempts);
    }

    /**
     * Manually grade a question in a quiz attempt
     * 
     * @param request the manual grading request
     * @return updated quiz attempt with new scores
     */
    @PutMapping("/attempt/grade")
    public ResponseEntity<QuizAttemptDTO> manuallyGradeQuestion(@Valid @RequestBody ManualGradeRequest request) {
        try {
            System.out.println("[QuizController] Manual grading request: attemptId=" + request.getAttemptId()
                    + ", questionId=" + request.getQuestionId() 
                    + ", points=" + request.getPointsAwarded());
            QuizAttemptDTO result = quizService.manuallyGradeQuestion(
                    request.getAttemptId(), 
                    request.getQuestionId(), 
                    request.getPointsAwarded());
            return ResponseEntity.ok(result);
        } catch (org.springframework.web.server.ResponseStatusException rse) {
            String reason = rse.getReason() != null ? rse.getReason() : rse.getClass().getSimpleName();
            System.err.println("[QuizController] Manual grading failed: " + reason);
            return ResponseEntity.status(rse.getStatusCode()).body(null);
        } catch (Exception e) {
            String message = e.getMessage() != null && !e.getMessage().isEmpty()
                    ? e.getMessage()
                    : e.getClass().getSimpleName();
            System.err.println("[QuizController] Unexpected error during manual grading: " + message);
            e.printStackTrace();
            return ResponseEntity.status(500).body(null);
        }
    }

    /**
     * Delete a quiz
     * 
     * @param quizId the quiz ID to delete
     * @return response with success message
     */
    @DeleteMapping("/{quizId}")
    public ResponseEntity<String> deleteQuiz(@PathVariable Long quizId) {
        try {
            System.out.println("[QuizController] Received delete request for quiz " + quizId);
            quizService.deleteQuiz(quizId);
            return ResponseEntity.ok("Quiz deleted successfully");
        } catch (org.springframework.web.server.ResponseStatusException rse) {
            String reason = rse.getReason() != null ? rse.getReason() : rse.getClass().getSimpleName();
            System.err.println("[QuizController] Delete quiz failed: " + reason);
            return ResponseEntity.status(rse.getStatusCode()).body(reason);
        } catch (Exception e) {
            String message = e.getMessage() != null && !e.getMessage().isEmpty()
                    ? e.getMessage()
                    : e.getClass().getSimpleName();
            System.err.println("[QuizController] Unexpected error deleting quiz: " + message);
            return ResponseEntity.status(500).body("Unexpected error: " + message);
        }
    }
}