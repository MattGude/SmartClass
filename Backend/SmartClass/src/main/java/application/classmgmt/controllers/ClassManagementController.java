package application.classmgmt.controllers;

import application.classmgmt.dtos.AnnouncementDelete;
import application.classmgmt.dtos.AnnouncementModify;
import application.classmgmt.dtos.AnnouncementPost;
import application.classmgmt.dtos.NewForumPostRequest;
import application.classmgmt.entities.Announcement;
import application.classmgmt.entities.Material;
import application.classmgmt.entities.ForumPost;
import application.classmgmt.repositories.AnnouncementRepository;
import application.classmgmt.repositories.ForumPostRepository;
import application.classmgmt.services.ClassService;

import jakarta.servlet.http.HttpServletRequest;
import jakarta.servlet.http.HttpSession;
import jakarta.validation.Valid;
import org.springframework.beans.factory.annotation.Autowired;
import org.springframework.boot.autoconfigure.security.oauth2.resource.OAuth2ResourceServerProperties;
import org.springframework.http.HttpStatus;
import org.springframework.http.ResponseEntity;
import org.springframework.security.core.annotation.AuthenticationPrincipal;
import org.springframework.security.oauth2.jwt.Jwt;
import org.springframework.web.bind.annotation.*;
import org.springframework.web.multipart.MultipartFile;
import org.springframework.web.server.ResponseStatusException;

import java.util.List;
import java.util.Map;
import java.util.Optional;

@RestController
@RequestMapping("/api/class")
public class ClassManagementController {
    private final ClassService classService;
    private final ForumPostRepository forumPostRepository;
    private final AnnouncementRepository announcementRepository;

    @Autowired
    public ClassManagementController(ClassService service, ForumPostRepository forumPostRepository, AnnouncementRepository announcementRepository) {
        this.classService = service;
        this.forumPostRepository = forumPostRepository;
        this.announcementRepository = announcementRepository;
    }

    private Long currentUserId(HttpServletRequest request) {
        HttpSession session = request.getSession();
        if (session == null) {
            throw new ResponseStatusException(HttpStatus.UNAUTHORIZED, "Not logged in");
        }
    }

    @GetMapping("/questions")
    public List<ForumPost> getQuestions() {
        return classService.getQuestions();
    }



    @PostMapping("/forum/post")
    public ResponseEntity<ForumPost> createForumPost(@RequestBody NewForumPostRequest request) {
        ForumPost createdPost = classService.createForumPost(request);
        return ResponseEntity.status(HttpStatus.CREATED).body(createdPost);
    }

    @PostMapping("/announcements/post")
    public ResponseEntity<String> postAnnouncement(@RequestBody AnnouncementPost announcementPost) {
        Announcement announcement = classService.postAnnouncement(announcementPost);
        return ResponseEntity.ok("Announcement posted!");
    }

    @GetMapping("/announcements/{courseId}")
    public ResponseEntity<List<Announcement>> getAnnouncements(@PathVariable Long courseId) {
        List<Announcement> announcements = classService.getAnnouncementsByCourseId(courseId);
        return ResponseEntity.ok(announcements);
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

    @PutMapping("/announcements/update/{announcementId}")
    public ResponseEntity<String> updateAnnouncement(@Valid @RequestBody AnnouncementModify announcementModify) {
        if (!classService.authenticateAnnouncementCredentials(announcementModify.getCourseId(), announcementModify.getUserId())) {
            return ResponseEntity.status(HttpStatus.FORBIDDEN).build();
        }
        else {
            Announcement announcement = announcementRepository.findAnnoncementByUserIdAndCourseId(announcementModify.getUserId(), announcementModify.getCourseId());
            announcement.setContents(announcementModify.getContents());
            announcement.setEdited(true);
            announcementRepository.save(announcement);
            return ResponseEntity.ok("Announcement modified.");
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

    // To be changed to DELETE mapping when proper user authentication is set up
    @PostMapping("/announcement/delete")
    public ResponseEntity<String> deleteAnnouncement(@Valid @RequestBody AnnouncementDelete announcementDelete) {
        if (!classService.authenticateAnnouncementCredentials(announcementDelete.getUserId(), announcementDelete.getCourseId())) {
            return ResponseEntity.status(HttpStatus.FORBIDDEN).build();
        }
        else {
            Announcement announcement = announcementRepository.getReferenceById(announcementDelete.getAnnouncementId());
            announcementRepository.delete(announcement);
            return ResponseEntity.ok("Announcement deleted");
        }
    }

    @GetMapping("/materials")
    public List<Material> getMaterials() {
        return classService.getMaterials();
    }

    @GetMapping("/materials/{courseId}")
    public List<Material> getMaterialsByCourse(@PathVariable Long courseId) {
        return classService.getMaterialsByCourseId(courseId);
    }

    @PostMapping("/upload")
    public ResponseEntity<String> uploadMaterial(
            @RequestParam("file") MultipartFile file,
            @RequestParam("courseId") Long courseId) {
        try {
            classService.saveMaterial(file, courseId);
            return ResponseEntity.ok("Upload successful");
        } catch (Exception e) {
            return ResponseEntity.status(HttpStatus.INTERNAL_SERVER_ERROR).body("Upload failed: " + e.getMessage());
        }
    }

}
