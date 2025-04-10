package user.usersubroutines;

import lombok.Getter;
import lombok.NoArgsConstructor;
import lombok.Setter;

@Getter
@Setter
@NoArgsConstructor
public class UserDataTransfer {
    private String username;
    private String email;
    private String password;
    private String accountType;
}
