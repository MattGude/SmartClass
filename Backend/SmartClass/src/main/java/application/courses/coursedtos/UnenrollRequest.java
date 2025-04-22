package application.courses.coursedtos;

import jakarta.validation.constraints.NotNull;
import lombok.Getter;
import lombok.NoArgsConstructor;
import lombok.Setter;

/**
 * DTO for un-enrolling a user from a course securely
 * @author Michael Geltz
 */
@Getter
@Setter
@NoArgsConstructor
public class UnenrollRequest {
    @NotNull String rawPass;
    @NotNull Long userId;
    @NotNull Long courseId;
}
