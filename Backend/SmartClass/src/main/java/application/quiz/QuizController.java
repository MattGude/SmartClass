package application.quiz;

import application.quiz.quizdtos.CreateQuizRequest;
import application.quiz.quizdtos.QuizDTO;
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
}