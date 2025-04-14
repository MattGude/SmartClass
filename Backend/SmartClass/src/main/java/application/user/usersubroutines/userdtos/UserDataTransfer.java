package application.user.usersubroutines.userdtos;

import jakarta.validation.constraints.Email;
import jakarta.validation.constraints.NotNull;
import lombok.Getter;
import lombok.NoArgsConstructor;
import lombok.Setter;
import application.user.Role;

/**
 * DTO for registering a new user
 * @author Michael Geltz
 */
@Getter
@Setter
@NoArgsConstructor
public class UserDataTransfer {
    @NotNull private String username;
    @Email private String email;
    @NotNull private String password;
    @NotNull private Role baseRole;
    @NotNull private String realName;
}
