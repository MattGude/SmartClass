package application.quiz;

import com.fasterxml.jackson.annotation.JsonIgnore;
import jakarta.persistence.*;
import lombok.Getter;
import lombok.NoArgsConstructor;
import lombok.Setter;

/**
 * StudentAnswer entity representing a student's answer to a specific question
 * 
 * @author Ryan Lin
 */
@Entity
@Getter
@Setter
@NoArgsConstructor
public class StudentAnswer {
    @Id
    @GeneratedValue(strategy = GenerationType.IDENTITY)
    private Long id;

    /**
     * The quiz attempt this answer belongs to
     */
    @JsonIgnore
    @ManyToOne(fetch = FetchType.LAZY)
    @JoinColumn(name = "quiz_attempt_id")
    private QuizAttempt quizAttempt;

    /**
     * The question being answered
     */
    @JsonIgnore
    @ManyToOne(fetch = FetchType.LAZY)
    @JoinColumn(name = "question_id")
    private Question question;

    /**
     * The student's answer (stored as JSON string for complex answer types)
     */
    @Column(columnDefinition = "TEXT")
    private String studentAnswer;

    /**
     * Whether this answer is correct
     */
    @Column
    private Boolean isCorrect;

    /**
     * File name for uploaded documents (write-in questions)
     */
    @Column
    private String fileName;

    /**
     * File data for uploaded documents
     */
    @Lob
    @Column(length = 10000000)
    @JsonIgnore
    private byte[] fileData;

    /**
     * File type/MIME type
     */
    @Column
    private String fileType;
}