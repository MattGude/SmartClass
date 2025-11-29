
package application.quiz;

import application.quiz.quizdtos.CreateQuizRequest;
import application.quiz.quizdtos.QuizDTO;
import application.quiz.quizdtos.QuizSubmissionRequest;
import jakarta.validation.Valid;
import org.springframework.http.ResponseEntity;
import org.springframework.web.bind.annotation.*;

import java.util.List;

/**
 * REST Controller for quiz operations
 * @author Ryan Lin
 */
@RestController
@RequestMapping("/api/quiz")
public class QuizController {

    /**
     * Delete a quiz by ID
     * @param quizId the quiz ID
     * @return response
     */
    @DeleteMapping("/{quizId}")
    public ResponseEntity<String> deleteQuiz(@PathVariable Long quizId) {
        quizService.deleteQuiz(quizId);
        return ResponseEntity.ok("Quiz deleted");
    }

    private final QuizService quizService;

    public QuizController(QuizService quizService) {
        this.quizService = quizService;
    }

    /**
     * Create a new quiz
     * @param request the quiz creation data
     * @return response with created quiz ID
     */
    @PostMapping("/create")
    public ResponseEntity<String> createQuiz(@Valid @RequestBody CreateQuizRequest request) {
        Quiz createdQuiz = quizService.createQuiz(request);
        return ResponseEntity.ok("Quiz created with ID: " + createdQuiz.getId());
    }

    /**
     * Get all quizzes for a course
     * @param courseId the course ID
     * @return list of quizzes
     */
    @GetMapping("/course/{courseId}")
    public ResponseEntity<List<QuizDTO>> getQuizzesForCourse(@PathVariable Long courseId) {
        List<QuizDTO> quizzes = quizService.getQuizzesForCourse(courseId);
        return ResponseEntity.ok(quizzes);
    }

    /**
     * Get a specific quiz with questions
     * @param quizId the quiz ID
     * @return quiz with questions
     */
    @GetMapping("/{quizId}")
    public ResponseEntity<QuizDTO> getQuiz(@PathVariable Long quizId) {
        QuizDTO quiz = quizService.getQuiz(quizId);
        return ResponseEntity.ok(quiz);
    }

    /**
     * Submit a quiz attempt
     * @param quizId the quiz ID
     * @param request the submission data
     * @return response with score
     */
    @PostMapping("/{quizId}/submit")
    public ResponseEntity<String> submitQuiz(@PathVariable Long quizId, @Valid @RequestBody QuizSubmissionRequest request) {
    int score = quizService.submitQuiz(quizId, request.getUserId(), request.getAnswers());
    // Return JSON object with score
    return ResponseEntity.ok("{" + "\"score\":" + score + "}");
    }

    /**
     * Get a student's quiz submission and score
     * @param quizId the quiz ID
     * @param userId the user ID
     * @return submission and score
     */
    @GetMapping("/{quizId}/submission/{userId}")
    public ResponseEntity<QuizSubmission> getQuizSubmission(@PathVariable Long quizId, @PathVariable Long userId) {
        QuizSubmission submission = quizService.getQuizSubmission(quizId, userId);
        if (submission == null) {
            return ResponseEntity.notFound().build();
        }
        return ResponseEntity.ok(submission);
    }
}