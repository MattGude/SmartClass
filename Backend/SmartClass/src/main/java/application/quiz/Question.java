package application.quiz;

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
     * JSON data containing question-specific information
     * For multiple choice: {"options": ["opt1", "opt2"], "correctAnswer": 0}
     * For multi answer: {"options": ["opt1", "opt2"], "correctAnswers": [0, 1]}
     * For true/false: {"correctAnswer": "true"}
     * For write-in: {} (no additional data needed)
     */
    @Column(columnDefinition = "TEXT")
    private String questionData;

    /**
     * Order of the question in the quiz
     */
    private int questionOrder;
}

enum QuestionType {
    WRITEIN,
    MULTCHOICE,
    SELECTMULTIPLE,
    TRUEFALSE
}