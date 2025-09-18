package application.classmgmt.controllers;

import org.springframework.beans.factory.annotation.Value;
import org.springframework.http.MediaType;
import org.springframework.http.HttpStatus;
import org.springframework.http.ResponseEntity;
import org.springframework.web.bind.annotation.*;
import org.springframework.web.multipart.MultipartFile;
import org.springframework.util.StringUtils;

import java.nio.file.Files;
import java.nio.file.Path;
import java.nio.file.Paths;
import application.classmgmt.entities.ForumPost;
import application.classmgmt.repositories.ForumPostRepository;
import org.springframework.beans.factory.annotation.Autowired;

@RestController
@RequestMapping("/api/class/forum")
public class ForumController {

    @Autowired
    private ForumPostRepository forumPostRepository;

    @Value("${forum.image.upload-dir:C:/Users/Ryan/OneDrive/Documents/ISU/Senior Design/sddec25-10/Backend/SmartClass/uploads}")
    private String uploadDir;

    @PostMapping(value = "/post", consumes = MediaType.MULTIPART_FORM_DATA_VALUE)
    public ResponseEntity<?> createForumPost(
            @RequestParam("classId") Long classId,
            @RequestParam("postedBy") String postedBy,
            @RequestParam("realName") String realName,
            @RequestParam("content") String content,
            @RequestParam("timestamp") String timestamp,
            @RequestParam("userId") Long userId,
            @RequestParam(value = "parentId", required = false) Long parentId,
            @RequestParam(value = "image", required = false) MultipartFile image
    ) {
        try {
            String imageUrl = null;
            if (image != null && !image.isEmpty()) {
                String filename = System.currentTimeMillis() + "_" + StringUtils.cleanPath(image.getOriginalFilename());
                Path uploadPath = Paths.get(uploadDir);
                if (!Files.exists(uploadPath)) {
                    Files.createDirectories(uploadPath);
                }
                Path filePath = uploadPath.resolve(filename);
                System.out.println("Saving to: " + filePath.toAbsolutePath());
                image.transferTo(filePath.toFile());
                imageUrl = "/uploads/" + filename;
            }

            ForumPost post = new ForumPost();
            post.setClassId(classId);
            post.setPostedBy(postedBy);
            post.setRealName(realName);
            post.setContent(content);
            post.setTimestamp(timestamp);
            post.setUserId(userId);
            post.setParentId(parentId);
            post.setImageUrl(imageUrl);

            ForumPost saved = forumPostRepository.save(post);
            return ResponseEntity.ok(saved);
        } catch (Exception e) {
            e.printStackTrace();
            return ResponseEntity.status(HttpStatus.INTERNAL_SERVER_ERROR).body("Error: " + e.getMessage());
        }
    }

}
