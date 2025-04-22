package application.courses.coursedtos;

import application.user.Role;

public record UserSummaryDTO(Long id, String username, String email, String realName, Role baseRole, Role courseRole) {
}
