package application.courses.coursedtos;

import jakarta.validation.constraints.NotNull;
import jakarta.validation.constraints.NotBlank;
import lombok.AllArgsConstructor;
import lombok.Getter;
import lombok.NoArgsConstructor;
import lombok.Setter;

/**
 * DTO for deleting a course
 */
@Getter
@Setter
@NoArgsConstructor
@AllArgsConstructor
public class DeleteCourseRequest {
    @NotNull(message = "User ID cannot be null")
    private Long userId;
    
    @NotBlank(message = "Password cannot be blank")
    private String rawPass;
}
