package application.courses.coursedtos;

import jakarta.validation.constraints.NotNull;
import lombok.Getter;
import lombok.NoArgsConstructor;
import lombok.Setter;
import application.user.Role;

/**
 * DTO for changing a user's role in a course
 * @author Michael Geltz
 */
@Getter
@Setter
@NoArgsConstructor
public class RoleChangeRequest {
    @NotNull private Long profId;
    @NotNull private Long stuId;
    @NotNull private Long courseId;
    @NotNull private Role roleToAssign;
}
