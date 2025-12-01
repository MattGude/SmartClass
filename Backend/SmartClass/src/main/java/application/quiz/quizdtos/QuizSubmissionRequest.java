package application.quiz.quizdtos;

import jakarta.validation.constraints.NotNull;
import java.util.Map;

/**
 * DTO for quiz submission request
 */
public class QuizSubmissionRequest {
    @NotNull(message = "Quiz attempt ID is required")
    private Long quizAttemptId;

    @NotNull(message = "User ID is required")
    private Long userId;

    @NotNull(message = "Answers are required")
    private Map<Long, String> answers;

    public Long getQuizAttemptId() {
        return quizAttemptId;
    }

    public void setQuizAttemptId(Long quizAttemptId) {
        this.quizAttemptId = quizAttemptId;
    }

    public Long getUserId() {
        return userId;
    }

    public void setUserId(Long userId) {
        this.userId = userId;
    }

    public Map<Long, String> getAnswers() {
        return answers;
    }

    public void setAnswers(Map<Long, String> answers) {
        this.answers = answers;
    }
}