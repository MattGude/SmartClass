package application.quiz;

import jakarta.persistence.*;
import lombok.Getter;
import lombok.NoArgsConstructor;
import lombok.Setter;
import org.hibernate.annotations.CreationTimestamp;

import java.time.LocalDateTime;
import java.util.ArrayList;
import java.util.List;

/**
 * Quiz entity representing a quiz in a course
 * @author Ryan Lin
 */
@Entity
@Getter
@Setter
@NoArgsConstructor
public class Quiz {
    @Id
    @GeneratedValue(strategy = GenerationType.IDENTITY)
    private long id;

    /**
     * The name/title of the quiz
     */
    private String quizName;

    /**
     * The course this quiz belongs to
     */
    @ManyToOne(fetch = FetchType.EAGER)
    @JoinColumn(name = "course_id")
    private application.courses.Course course;

    @Column(updatable = false)
    @CreationTimestamp
    private LocalDateTime createdAt;

    /**
     * Whether this quiz is published and visible to students
     */
    @Column
    private Boolean published = false;

    /**
     * When the quiz was published
     */
    @Column
    private LocalDateTime publishedAt;

    /**
     * The list of questions in this quiz
     */
    @OneToMany(mappedBy = "quiz", cascade = CascadeType.ALL, orphanRemoval = true)
    private List<Question> questions = new ArrayList<>();
}