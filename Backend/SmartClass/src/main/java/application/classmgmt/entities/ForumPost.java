package application.classmgmt.entities;

import jakarta.persistence.*;
import lombok.Getter;
import lombok.Setter;

@Entity
@Getter
@Setter
public class ForumPost {
    @Id
    @GeneratedValue(strategy = GenerationType.IDENTITY)
    private Long id;

    private Long classId;
    private String postedBy;
    private String realName;
    private String content;
    private String timestamp;
    private Long userId;
    private Long parentId;
    private String imageUrl;
}
