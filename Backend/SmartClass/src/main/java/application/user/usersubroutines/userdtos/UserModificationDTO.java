package application.user.usersubroutines.userdtos;

import jakarta.validation.constraints.NotNull;
import lombok.Getter;
import lombok.NoArgsConstructor;
import lombok.Setter;

@Getter
@Setter
@NoArgsConstructor
public class UserModificationDTO {
    @NotNull String username;
    @NotNull long userId;
    @NotNull String realName;
}
