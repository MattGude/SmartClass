package application.courses.coursedtos;

import jakarta.validation.constraints.NotNull;
import lombok.Getter;
import lombok.NoArgsConstructor;
import lombok.Setter;

@Getter
@Setter
@NoArgsConstructor
public class CourseDataTransfer {
    @NotNull private String courseName;
    @NotNull private String courseCode;
    @NotNull private Long creatorId;
}
