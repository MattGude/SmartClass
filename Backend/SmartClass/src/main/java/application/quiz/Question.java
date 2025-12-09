package application.quiz;

import com.fasterxml.jackson.annotation.JsonIgnore;
import jakarta.persistence.*;
import lombok.Getter;
import lombok.NoArgsConstructor;
import lombok.Setter;

/**
 * Question entity representing a single question in a quiz
 * @author Ryan Lin
 */
@Entity
@Getter
@Setter
@NoArgsConstructor
public class Question {
    @Id
    @GeneratedValue(strategy = GenerationType.IDENTITY)
    private long id;

    /**
     * The quiz this question belongs to
     */
    @JsonIgnore
    @ManyToOne(fetch = FetchType.LAZY)
    @JoinColumn(name = "quiz_id")
    private Quiz quiz;

    /**
     * The type of question
     */
    @Enumerated(EnumType.STRING)
    private QuestionType questionType;

    /**
     * The question text
     */
    @Column(length = 1000)
    private String questionText;

    /**
     * JSON-encoded string holding type-specific details.
     * Examples:
     * - Multiple choice: {"options": ["opt1", "opt2"], "correctAnswer": 0}
     * - Multiple answer: {"options": ["opt1", "opt2"], "correctAnswers": [0, 1]}
     * - True/false: {"correctAnswer": "true"}
     * - Write-in: {} (no extra data required)
     */
    @Column(columnDefinition = "TEXT")
    private String questionData;

    /**
     * JSON-encoded array of explanations for each answer option.
     * Used to provide feedback to students about why each option is correct/incorrect.
     * Example: ["This is correct because...", "This is wrong because...", ""]
     */
    @Column(columnDefinition = "TEXT")
    private String optionExplanations;

    /**
     * Position of this question within the quiz.
     */
    private int questionOrder;

    /**
     * Percentage of correct answers.
     */
    @Column(name = "correct_percent", nullable = false)
    private double correctPercent = 0.0;

    /**
     * Indicates if the question is active.
     */
    @Column(name = "live", nullable = false)
    private boolean live = false;

    /**
     * Total number of responses recorded.
     */
    @Column(name = "responses", nullable = false)
    private long responses = 0L;

    /**
     * Optional image data for the question (stored as compressed JPEG)
     */
    @Lob
    @Column(length = 10000000)
    @JsonIgnore
    private byte[] imageData;

    /**
     * Image content type (e.g., "image/jpeg")
     */
    private String imageType;
}
