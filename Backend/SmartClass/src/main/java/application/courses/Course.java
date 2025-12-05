package application.courses;

import jakarta.persistence.*;
import lombok.Getter;
import lombok.NoArgsConstructor;
import lombok.Setter;
import org.hibernate.annotations.CreationTimestamp;

import java.time.LocalDateTime;
import java.util.ArrayList;
import java.util.List;

/**
 * Course entity
 * @author Michael Geltz
 */
@Entity
@Getter
@Setter
@NoArgsConstructor
public class Course {
    @Id
    @GeneratedValue(strategy = GenerationType.IDENTITY)
    private long id;

    /**
     * Ex. Senior Design Project 1
     */
    private String courseName;

    @Column(updatable = false)
    @CreationTimestamp
    LocalDateTime createdAt;
    /**
     * A secure code given to the professor on course creation(eventually)
     * Used by a student to enroll in the course
     * Ex. ABC123
     */
    private String courseCode;

    /**
     * The subject or topic of the course
     * Ex. Mathematics, Computer Science, etc.
     */
    private String subject;

    /**
     * The description of the course
     */
    @Column(columnDefinition = "TEXT")
    private String description;

    private long numStudents;

    private long numTAs;

    private long numPeople;

    /**
     * The list of users enrolled in this course, with their specific roles.
     */
    @OneToMany(mappedBy = "courseObject", cascade = CascadeType.ALL, orphanRemoval = true)
    private List<CoursesEnrolled> coursesEnrolled = new ArrayList<>();

    /**
     * The list of quizzes in this course
     */
    @OneToMany(mappedBy = "course", cascade = CascadeType.ALL, orphanRemoval = true)
    private List<application.quiz.Quiz> quizzes = new ArrayList<>();
}
