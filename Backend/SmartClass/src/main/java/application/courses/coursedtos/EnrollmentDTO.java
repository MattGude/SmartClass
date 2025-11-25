package application.courses.coursedtos;

import application.user.Role;
import lombok.Getter;
import lombok.NoArgsConstructor;
import lombok.Setter;


public record EnrollmentDTO(String username, String courseName, Long courseId, Role role, String courseCode, String subject, String description) {
}
