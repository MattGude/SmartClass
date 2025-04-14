package application.courses.coursedtos;

import jakarta.validation.constraints.NotNull;
import lombok.Getter;
import lombok.NoArgsConstructor;
import lombok.Setter;
import application.user.Role;

/**
 * DTO for assigning a user into a course
 * @author Michael Geltz
 */
@Getter
@Setter
@NoArgsConstructor
public class AssignUserRequest {
    @NotNull private Long userId;
    @NotNull private Long courseId;
    @NotNull private Role role;
    @NotNull private String courseCode;
}
