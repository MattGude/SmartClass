package application.user.usersubroutines.userdtos;

import application.user.Role;

public record UserDTO(Long id, String username, String email, String realName, Role baseRole) {
}
