package application.classmgmt.entities;

import com.fasterxml.jackson.annotation.JsonIgnore;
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
    private String forumType;
    private String imageUrl;

    @Lob
    @Column(length = 10000000)
    @JsonIgnore
    private byte[] imageData;

    private String imageType;
    
    // File attachment fields (for all file types)
    private String fileName;
    private String fileType;
    private Long fileSize;
    
    @Lob
    @Column(length = 10000000)
    @JsonIgnore
    private byte[] fileData;
}
