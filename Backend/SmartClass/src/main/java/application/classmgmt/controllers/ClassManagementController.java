package application.classmgmt.controllers;

import application.classmgmt.dtos.NewForumPostRequest;
import application.classmgmt.entities.Material;
import application.classmgmt.entities.ForumPost;
import application.classmgmt.repositories.ForumPostRepository;
import application.classmgmt.services.ClassService;

import org.springframework.beans.factory.annotation.Autowired;
import org.springframework.http.HttpStatus;
import org.springframework.http.ResponseEntity;
import org.springframework.web.bind.annotation.*;
import org.springframework.web.multipart.MultipartFile;

import java.util.List;
import java.util.Map;
import java.util.Optional;

@RestController
@RequestMapping("/api/class")
public class ClassManagementController {
    private final ClassService service;

    public ClassManagementController(ClassService service) {
        this.service = service;
    }

    @GetMapping("/questions")
    public List<ForumPost> getQuestions() {
        return service.getQuestions();
    }

    @Autowired
    private ClassService classService;

    @Autowired
    private ForumPostRepository forumPostRepository;

    @PostMapping("/forum/post")
    public ResponseEntity<ForumPost> createForumPost(@RequestBody NewForumPostRequest request) {
        ForumPost createdPost = classService.createForumPost(request);
        return ResponseEntity.status(HttpStatus.CREATED).body(createdPost);
    }

    @GetMapping("/forum/{classId}")
    public ResponseEntity<List<ForumPost>> getForumPosts(@PathVariable Long classId) {
        List<ForumPost> posts = classService.getForumPostsByClassId(classId);
        return ResponseEntity.ok(posts);
    }

    @PutMapping("/forum/update/{postId}")
    public ResponseEntity<ForumPost> updateForumPost(@PathVariable Long postId, @RequestBody Map<String, String> body) {
        Optional<ForumPost> optionalPost = forumPostRepository.findById(postId);
        if (optionalPost.isPresent()) {
            ForumPost post = optionalPost.get();
            Long userId = Long.valueOf(body.get("userId")); // Get user ID from request

            if (!post.getUserId().equals(userId)) {
                return ResponseEntity.status(HttpStatus.FORBIDDEN).build(); // Block unauthorized edit
            }

            String newContent = body.get("content");
            post.setContent(newContent);
            forumPostRepository.save(post);
            return ResponseEntity.ok(post);
        } else {
            return ResponseEntity.status(HttpStatus.NOT_FOUND).build();
        }
    }

    @DeleteMapping("/forum/delete/{postId}")
    public ResponseEntity<String> deleteForumPost(@PathVariable Long postId, @RequestBody Map<String, String> body) {
        Optional<ForumPost> optionalPost = forumPostRepository.findById(postId);
        if (optionalPost.isPresent()) {
            ForumPost post = optionalPost.get();
            Long userId = Long.valueOf(body.get("userId")); // Get user ID from request

            if (!post.getUserId().equals(userId)) {
                return ResponseEntity.status(HttpStatus.FORBIDDEN).body("Not authorized to delete this post.");
            }

            // Delete replies first
            List<ForumPost> replies = forumPostRepository.findByParentId(postId);
            forumPostRepository.deleteAll(replies);

            // Delete parent post
            forumPostRepository.deleteById(postId);
            return ResponseEntity.ok("Post and its replies deleted successfully");
        } else {
            return ResponseEntity.status(HttpStatus.NOT_FOUND).body("Post not found");
        }
    }

    @GetMapping("/materials")
    public List<Material> getMaterials() {
        return service.getMaterials();
    }

    @GetMapping("/materials/{courseId}")
    public List<Material> getMaterialsByCourse(@PathVariable Long courseId) {
        return service.getMaterialsByCourseId(courseId);
    }

    @PostMapping("/upload")
    public ResponseEntity<String> uploadMaterial(
            @RequestParam("file") MultipartFile file,
            @RequestParam("courseId") Long courseId) {
        try {
            service.saveMaterial(file, courseId);
            return ResponseEntity.ok("Upload successful");
        } catch (Exception e) {
            return ResponseEntity.status(HttpStatus.INTERNAL_SERVER_ERROR).body("Upload failed: " + e.getMessage());
        }
    }

}
