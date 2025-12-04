package application;

import application.courses.CoursesEnrolledRepository;
import application.user.User;
import application.user.usersubroutines.UserRepository;
import org.springframework.beans.factory.annotation.Autowired;
import org.springframework.security.core.Authentication;
import org.springframework.security.core.context.SecurityContextHolder;
import org.springframework.stereotype.Service;

@Service("authz")
public class AuthorizationService {
    @Autowired
    private CoursesEnrolledRepository coursesEnrolledRepository;
    @Autowired
    private UserRepository userRepository;


    public boolean canAccessCourse(Long courseId) {
        Authentication auth = SecurityContextHolder.getContext().getAuthentication();
        String email = auth.getName();

        User user = userRepository.findByEmail(email)
                .orElseThrow(() -> new RuntimeException("User not found"));

        return coursesEnrolledRepository.existsByUserIdAndCourseObjectId(user.getId(), courseId);
    }
}
