package application.courses.coursedtos;

import jakarta.validation.constraints.NotNull;
import jakarta.validation.constraints.NotBlank;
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
    @NotNull private Role role;
    @NotBlank private String courseCode;
}
