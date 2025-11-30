package application.courses.coursedtos;

import java.time.LocalDate;
import java.time.LocalDateTime;
import java.util.List;

public record CourseInformationDTO(Long courseId, String courseName, String courseCode, String subject, String description, LocalDateTime createdAt, Long numStudents, Long numPeople, Long numTAs,
                                   List<UserSummaryDTO> enrolledUsers) {
}
