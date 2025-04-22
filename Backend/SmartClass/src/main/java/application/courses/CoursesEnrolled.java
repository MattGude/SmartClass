package application.courses;

import com.fasterxml.jackson.annotation.JsonBackReference;
import jakarta.persistence.*;
import lombok.Getter;
import lombok.Setter;
import application.user.Role;
import application.user.User;

/**
 *Courses Enrolled entity
 * @author Michael Geltz
 */
@Entity
@Getter
@Setter
public class CoursesEnrolled {
    @Id
    @GeneratedValue(strategy = GenerationType.IDENTITY)
    private Long id;

    @ManyToOne
    @JoinColumn(name = "user_id", nullable = false)
    private User user;

    @ManyToOne
    @JoinColumn(name = "course_id", nullable = false)
    private Course courseObject;

    @Enumerated(EnumType.STRING)
    private Role role;
}
