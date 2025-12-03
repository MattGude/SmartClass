package application.courses.coursedtos;

import jakarta.validation.constraints.NotNull;
import lombok.Getter;
import lombok.NoArgsConstructor;
import lombok.Setter;

/**
 * DTO for creating a course
 * @author Michael Geltz
 */
@Getter
@Setter
@NoArgsConstructor
public class CourseDataTransfer {
    @NotNull private String courseName;
    @NotNull private String courseCode;
    @NotNull private Long creatorId;
    private String subject;
    private String description;
}
