package application.quiz.quizdtos;

import jakarta.validation.constraints.Max;
import jakarta.validation.constraints.Min;
import jakarta.validation.constraints.NotNull;

/**
 * DTO for manual grading request
 * 
 * @author Ryan Lin
 */
public class ManualGradeRequest {

    @NotNull
    private Long attemptId;

    @NotNull
    private Long questionId;

    @NotNull
    @Min(0)
    @Max(1)
    private Integer pointsAwarded; // 0 or 1

    // Getters and setters
    public Long getAttemptId() {
        return attemptId;
    }

    public void setAttemptId(Long attemptId) {
        this.attemptId = attemptId;
    }

    public Long getQuestionId() {
        return questionId;
    }

    public void setQuestionId(Long questionId) {
        this.questionId = questionId;
    }

    public Integer getPointsAwarded() {
        return pointsAwarded;
    }

    public void setPointsAwarded(Integer pointsAwarded) {
        this.pointsAwarded = pointsAwarded;
    }
}
