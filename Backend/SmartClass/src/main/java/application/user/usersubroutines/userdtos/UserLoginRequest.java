package application.user.usersubroutines.userdtos;

import jakarta.validation.constraints.Email;
import jakarta.validation.constraints.NotNull;
import lombok.Getter;
import lombok.NoArgsConstructor;
import lombok.Setter;

/**
 * DTO for logging in an existing user
 * @author Michael Geltz
 */
@Getter
@Setter
@NoArgsConstructor
public class UserLoginRequest {
    @Email private String email;
    @NotNull private String password;
}
