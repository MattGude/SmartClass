package courses;

import jakarta.persistence.*;
import lombok.Getter;
import lombok.Setter;
import user.Role;
import user.User;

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

    @Enumerated
    private Role role;
}
