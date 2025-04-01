package courses;

import org.springframework.web.bind.annotation.*;
import user.User;

@RestController
@RequestMapping("/api")
public class CourseController {
    /**
     * Testing connection to front end
     * Receives values and sends back a greeting message
     * @param name Name of person to greet
     * @return String with a greeting
     */
    @GetMapping("/greet")
    public String greetUser(@RequestParam String name) {
        return "Hello, " + name + "!";

    }

    /**
     * Takes user login info, compares against a preset account, returns
     * whether sign in was successful or not
     * @param username User's username
     * @param password User's account password
     * @return String of success or failure
     */
    @GetMapping("/userLogin")
    public String userLogin(@RequestParam String username, @RequestParam String password) {
        if(username.equals("lwpfantz") && password.equals("password")) {
            return "Sign in successful";
        }
        else
            return "Username or password incorrect! Sign in denied.";
    }
}
