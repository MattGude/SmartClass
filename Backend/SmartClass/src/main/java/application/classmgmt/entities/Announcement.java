package application.classmgmt.entities;

import application.courses.Course;
import application.user.User;
import jakarta.persistence.*;
import lombok.Getter;
import lombok.NoArgsConstructor;
import lombok.Setter;
import org.hibernate.annotations.CreationTimestamp;
import org.springframework.data.annotation.LastModifiedDate;

import java.time.LocalDateTime;

@Getter
@Setter
@NoArgsConstructor
@Entity
@EntityListeners(org.springframework.data.jpa.domain.support.AuditingEntityListener.class)
public class Announcement {

    @Id @GeneratedValue(strategy = GenerationType.IDENTITY)
    private Long announcementId;

    @ManyToOne(fetch = FetchType.LAZY, optional = false)
    @JoinColumn(name = "course_id")
    private Course course;


    @Column(nullable = false, length = 4000)
    private String contents;

    @CreationTimestamp
    @Column(updatable = false)
    private LocalDateTime timePosted;

    @Column(nullable = false)
    private Long userId;

    @LastModifiedDate
    private LocalDateTime lastEdited;

    private boolean edited;
}
