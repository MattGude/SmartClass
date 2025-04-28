package application.courses.coursedtos;

import jakarta.validation.constraints.NotNull;
import lombok.Getter;
import lombok.NoArgsConstructor;
import lombok.Setter;

@Getter
@Setter
@NoArgsConstructor
public class CourseChangeDTO {
    @NotNull private long creatorId;
    @NotNull private long courseId;
    @NotNull private String updatedCourseName;
}
