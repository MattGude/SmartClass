package application.user;

import application.user.usersubroutines.userdtos.UserDataTransfer;
import application.user.usersubroutines.UserService;
import jakarta.transaction.Transactional;
import org.junit.jupiter.api.Assertions;
import org.junit.jupiter.api.Test;
import org.springframework.beans.factory.annotation.Autowired;
import org.springframework.boot.test.autoconfigure.jdbc.AutoConfigureTestDatabase;
import org.springframework.boot.test.autoconfigure.orm.jpa.DataJpaTest;
import org.springframework.boot.test.context.SpringBootTest;
import org.springframework.test.context.ActiveProfiles;

@SpringBootTest
@ActiveProfiles("test")
@Transactional
@AutoConfigureTestDatabase(replace = AutoConfigureTestDatabase.Replace.NONE)
public class UserServiceTest {

   /* @Autowired
    private UserService userService;


    @Test
    void shouldRegisterTwoUsers() {
        UserDataTransfer udt1 = new UserDataTransfer();
        udt1.setUsername("user1");
        udt1.setEmail("test@test.com");
        udt1.setPassword("password");
        UserDataTransfer udt2 = new UserDataTransfer();
        udt2.setUsername("user2");
        udt2.setEmail("tester@tester.com");
        udt2.setPassword("pass");
        User user1 = userService.registerUser(udt1);
        User user2 = userService.registerUser(udt2);
        Assertions.assertAll(
                () -> Assertions.assertNotNull(user1.getId(), "User 1 ID should not be NULL"),
                () -> Assertions.assertEquals("user1", user1.getUsername(), "User 1 username mismatch"),
                () -> Assertions.assertEquals("test@test.com", user1.getEmail(), "User 1 email mismatch"),

                () -> Assertions.assertNotNull(user2.getId(), "User 2 ID should not be NULL"),
                () -> Assertions.assertEquals("user2", user2.getUsername(), "User 2 username mismatch"),
                () -> Assertions.assertEquals("tester@tester.com", user2.getEmail(), "User 2 email mismatch")
        );
    }*/
}
