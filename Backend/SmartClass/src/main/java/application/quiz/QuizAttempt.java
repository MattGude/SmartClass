package application.quiz;

import application.user.User;
import com.fasterxml.jackson.annotation.JsonIgnore;
import jakarta.persistence.*;
import lombok.Getter;
import lombok.NoArgsConstructor;
import lombok.Setter;
import org.hibernate.annotations.CreationTimestamp;

import java.time.LocalDateTime;
import java.util.ArrayList;
import java.util.List;

/**
 * QuizAttempt entity representing a student's attempt at taking a quiz
 * 
 * @author Ryan Lin
 */
@Entity
@Getter
@Setter
@NoArgsConstructor
public class QuizAttempt {
    @Id
    @GeneratedValue(strategy = GenerationType.IDENTITY)
    private Long id;

    /**
     * The quiz being attempted
     */
    @JsonIgnore
    @ManyToOne(fetch = FetchType.LAZY)
    @JoinColumn(name = "quiz_id")
    private Quiz quiz;

    /**
     * The student taking the quiz
     */
    @JsonIgnore
    @ManyToOne(fetch = FetchType.LAZY)
    @JoinColumn(name = "student_id")
    private User student;

    /**
     * When the quiz attempt was started
     */
    @Column(updatable = false)
    @CreationTimestamp
    private LocalDateTime startedAt;

    /**
     * When the quiz attempt was completed (null if not completed)
     */
    @Column
    private LocalDateTime completedAt;

    /**
     * Number of correct answers
     */
    @Column
    private Integer score;

    /**
     * Total number of questions in the quiz
     */
    @Column
    private Integer totalQuestions;

    /**
     * The student's answers for each question
     */
    @JsonIgnore
    @OneToMany(mappedBy = "quizAttempt", cascade = CascadeType.ALL, orphanRemoval = true)
    private List<StudentAnswer> answers = new ArrayList<>();
}