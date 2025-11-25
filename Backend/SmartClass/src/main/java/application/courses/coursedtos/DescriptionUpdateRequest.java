package application.courses.coursedtos;

import jakarta.validation.constraints.NotBlank;
import lombok.AllArgsConstructor;
import lombok.Getter;
import lombok.NoArgsConstructor;
import lombok.Setter;

/**
 * DTO for updating a course's description
 */
@Getter
@Setter
@NoArgsConstructor
@AllArgsConstructor
public class DescriptionUpdateRequest {
    @NotBlank(message = "Description cannot be blank")
    private String description;
}
