package application.courses;

import jakarta.persistence.*;
import lombok.Getter;
import lombok.NoArgsConstructor;
import lombok.Setter;

import java.util.ArrayList;
import java.util.List;

@Entity
@Getter
@Setter
@NoArgsConstructor
public class Course {
    @Id
    @GeneratedValue(strategy = GenerationType.IDENTITY)
    private long id;

    private String courseName; // ex. Senior Design Project 1 .... etc.
    private String courseCode; // ex. CPRE-4910-S25

    @OneToMany(mappedBy = "courseObject", cascade = CascadeType.ALL, orphanRemoval = true)
    private List<CoursesEnrolled> coursesEnrolled = new ArrayList<>();
}
