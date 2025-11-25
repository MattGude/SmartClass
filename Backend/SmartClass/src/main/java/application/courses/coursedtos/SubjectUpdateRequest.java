package application.courses.coursedtos;

import jakarta.validation.constraints.NotBlank;
import lombok.AllArgsConstructor;
import lombok.Getter;
import lombok.NoArgsConstructor;
import lombok.Setter;

/**
 * DTO for updating a course's subject
 */
@Getter
@Setter
@NoArgsConstructor
@AllArgsConstructor
public class SubjectUpdateRequest {
    @NotBlank(message = "Subject cannot be blank")
    private String subject;
}
