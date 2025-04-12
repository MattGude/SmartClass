package courses.coursedtos;

import jakarta.validation.constraints.NotNull;
import lombok.Getter;
import lombok.NoArgsConstructor;
import lombok.Setter;
import user.Role;

@Getter
@Setter
@NoArgsConstructor
public class AssignUserRequest {
    @NotNull private Long userId;
    @NotNull private Long courseId;
    @NotNull private Role role;
}
