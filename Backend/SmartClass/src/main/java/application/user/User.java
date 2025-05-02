package application.user;


import application.courses.CoursesEnrolled;
import application.liveClass.entities.Conversation;
import com.fasterxml.jackson.annotation.JsonManagedReference;
import jakarta.persistence.*;
import lombok.Getter;
import lombok.NoArgsConstructor;
import lombok.Setter;
import org.hibernate.annotations.CreationTimestamp;

import java.time.LocalDateTime;
import java.util.HashSet;
import java.util.List;
import java.util.Set;

/**
 * User entity
 * @author Michael Geltz
 */
@Entity
@Getter
@Setter
@NoArgsConstructor
public class User {
    @Id
    @GeneratedValue(strategy= GenerationType.IDENTITY)
    private long id;

    private String username;
    /**
     * unique, valid email, Ex. tester@tester.com
     */
    private String email;
    private String password;
    /**
     * Real name asked for post registration
     */
    private String realName;
    /**
     * Tracks when an account was created
     */
    @CreationTimestamp
    @Column(updatable = false)
    private LocalDateTime createdAt;

    /**
     * A user's defined role on creation, STUDENT or PROFESSOR
     */
    @Enumerated(EnumType.STRING)
    private Role baseRole;


    /**
     * A list of course enrollments for the user and what their role is within those courses
     */
    @OneToMany(mappedBy = "user", cascade = CascadeType.ALL, orphanRemoval = true)
    private List<CoursesEnrolled> roles;


    /**
     * A list of conversations the user is registered for in the database
     */
    @ManyToMany(mappedBy = "participants")
    private Set<Conversation> conversations = new HashSet<>();

}


