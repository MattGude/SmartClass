package application.courses.coursedtos;

import jakarta.validation.constraints.NotNull;
import lombok.Getter;
import lombok.NoArgsConstructor;
import lombok.Setter;
import application.user.Role;

@Getter
@Setter
@NoArgsConstructor
public class RoleChangeRequest {
    @NotNull private Long profId;
    @NotNull private Long stuId;
    @NotNull private Long courseId;
    @NotNull private Role roleToAssign;
}
