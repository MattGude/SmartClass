package application.classmgmt.controllers;

import application.classmgmt.services.ClassService;
import org.springframework.http.MediaType;
import org.springframework.http.HttpStatus;
import org.springframework.http.ResponseEntity;
import org.springframework.web.bind.annotation.*;
import org.springframework.web.multipart.MultipartFile;
import application.classmgmt.entities.ForumPost;
import application.classmgmt.repositories.ForumPostRepository;
import org.springframework.beans.factory.annotation.Autowired;

import java.io.IOException;

@RestController
@RequestMapping("/api/class/forum")
public class ForumController {

    @Autowired
    private ForumPostRepository forumPostRepository;

    @Autowired
    private ClassService classService;

    @PostMapping(value = "/post", consumes = MediaType.MULTIPART_FORM_DATA_VALUE)
    public ResponseEntity<?> createForumPost(
            @RequestParam("classId") Long classId,
            @RequestParam("postedBy") String postedBy,
            @RequestParam("realName") String realName,
            @RequestParam("content") String content,
            @RequestParam("timestamp") String timestamp,
            @RequestParam("userId") Long userId,
            @RequestParam(value = "parentId", required = false) Long parentId,
            @RequestParam(value = "forumType", defaultValue = "qa") String forumType,
            @RequestParam(value = "image", required = false) MultipartFile image,
            @RequestParam(value = "file", required = false) MultipartFile file
    ) {
        try {
            ForumPost post = new ForumPost();
            post.setClassId(classId);
            post.setPostedBy(postedBy);
            post.setRealName(realName);
            post.setContent(content);
            post.setTimestamp(timestamp);
            post.setUserId(userId);
            post.setParentId(parentId);
            post.setForumType(forumType);

            // Store image in database if provided
            if (image != null && !image.isEmpty()) {
                post.setImageData(image.getBytes());
                post.setImageType(image.getContentType());
            }

            // Store general file in database if provided
            if (file != null && !file.isEmpty()) {
                post.setFileData(file.getBytes());
                post.setFileName(file.getOriginalFilename());
                post.setFileType(file.getContentType());
                post.setFileSize(file.getSize());
            }

            ForumPost saved = forumPostRepository.save(post);

            // Set imageUrl to the endpoint where the image can be retrieved
            if (saved.getImageData() != null) {
                saved.setImageUrl("/api/class/forum/image/" + saved.getId());
                forumPostRepository.save(saved);
            }

            return ResponseEntity.ok(saved);
        } catch (Exception e) {
            e.printStackTrace();
            return ResponseEntity.status(HttpStatus.INTERNAL_SERVER_ERROR).body("Error: " + e.getMessage());
        }
    }

    @GetMapping("/{classId}/post/{postId}/participation/download")
    public ResponseEntity<byte[]> downloadDiscussionParticipation(@PathVariable Long classId,
                                                                  @PathVariable Long postId) {
        try {
            byte[] file = classService.generatePostParticipationReport(classId, postId);
            return ResponseEntity.ok()
                    .header("Content-Disposition", "attachment; filename=post_" + postId + "_participation.xlsx")
                    .body(file);
        } catch (Exception e) {
            return ResponseEntity.status(HttpStatus.INTERNAL_SERVER_ERROR).build();
        }

    }

    @GetMapping("/image/{postId}")
    public ResponseEntity<byte[]> getForumImage(@PathVariable Long postId) {
        try {
            ForumPost post = forumPostRepository.findById(postId)
                    .orElseThrow(() -> new RuntimeException("Post not found"));

            if (post.getImageData() == null) {
                return ResponseEntity.notFound().build();
            }

            return ResponseEntity.ok()
                    .contentType(MediaType.parseMediaType(post.getImageType()))
                    .body(post.getImageData());
        } catch (Exception e) {
            return ResponseEntity.status(HttpStatus.INTERNAL_SERVER_ERROR).build();
        }
    }

    @GetMapping("/file/{postId}")
    public ResponseEntity<byte[]> downloadForumFile(@PathVariable Long postId) {
        try {
            ForumPost post = forumPostRepository.findById(postId)
                    .orElseThrow(() -> new RuntimeException("Post not found"));

            if (post.getFileData() == null || post.getFileData().length == 0) {
                return ResponseEntity.notFound().build();
            }

            return ResponseEntity.ok()
                    .header("Content-Disposition", "attachment; filename=\"" + post.getFileName() + "\"")
                    .contentType(MediaType.parseMediaType(post.getFileType()))
                    .body(post.getFileData());
        } catch (Exception e) {
            return ResponseEntity.status(HttpStatus.INTERNAL_SERVER_ERROR).build();
        }
    }

}
