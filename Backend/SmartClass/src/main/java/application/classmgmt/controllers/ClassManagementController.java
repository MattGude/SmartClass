package application.classmgmt.controllers;

import application.classmgmt.entities.Material;
import application.classmgmt.entities.ForumPost;
import application.classmgmt.entities.Section;
import application.classmgmt.repositories.ForumPostRepository;
import application.classmgmt.services.ClassService;
import application.user.User;
import application.user.Role;
import application.user.usersubroutines.UserRepository;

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

    @Autowired
    private UserRepository userRepository;

    @GetMapping("/forum/{classId}")
    public ResponseEntity<List<ForumPost>> getForumPosts(
            @PathVariable Long classId,
            @RequestParam(value = "forumType", required = false) String forumType) {
        List<ForumPost> posts;
        if (forumType != null && !forumType.isEmpty()) {
            posts = forumPostRepository.findByClassIdAndForumTypeOrderByTimestampDesc(classId, forumType);
        } else {
            posts = classService.getForumPostsByClassId(classId);
        }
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

            // Check if user owns the post OR is a professor
            Optional<User> userOptional = userRepository.findById(userId);
            boolean isProfessor = userOptional.isPresent() && 
                                  userOptional.get().getBaseRole() == Role.PROFESSOR;
            boolean isOwner = post.getUserId().equals(userId);

            if (!isOwner && !isProfessor) {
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
    public ResponseEntity<?> uploadMaterial(
            @RequestParam("file") MultipartFile file,
            @RequestParam("courseId") Long courseId,
            @RequestParam(value = "sectionId", required = false) Long sectionId) {
        try {
            Material savedMaterial = (sectionId != null) ?
                service.saveMaterial(file, courseId, sectionId) :
                service.saveMaterial(file, courseId);

            // Create a response object without the binary data
            Map<String, Object> response = Map.of(
                "id", savedMaterial.getId(),
                "filename", savedMaterial.getFileName(),
                "fileType", savedMaterial.getFileType(),
                "fileSize", savedMaterial.getFileSize(),
                "uploadDate", savedMaterial.getUploadDate(),
                "courseId", savedMaterial.getCourseId(),
                "sectionId", savedMaterial.getSection() != null ? savedMaterial.getSection().getId() : null,
                "downloadUrl", "/api/class/download/" + savedMaterial.getId(),
                "viewUrl", "/api/class/view/" + savedMaterial.getId()
            );

            return ResponseEntity.ok(response);
        } catch (Exception e) {
            return ResponseEntity.status(HttpStatus.INTERNAL_SERVER_ERROR)
                .body(Map.of("error", "Upload failed: " + e.getMessage()));
        }
    }

    @GetMapping("/download/{materialId}")
    public ResponseEntity<byte[]> downloadMaterial(@PathVariable Long materialId) {
        try {
            Material material = service.getMaterialById(materialId);
            if (material == null) {
                return ResponseEntity.notFound().build();
            }

            return ResponseEntity.ok()
                .header("Content-Disposition", "attachment; filename=\"" + material.getFileName() + "\"")
                .header("Content-Type", material.getFileType())
                .header("Content-Length", String.valueOf(material.getFileSize()))
                .body(material.getData());
        } catch (Exception e) {
            return ResponseEntity.status(HttpStatus.INTERNAL_SERVER_ERROR).build();
        }
    }

    @GetMapping("/view/{materialId}")
    public ResponseEntity<byte[]> viewMaterial(@PathVariable Long materialId) {
        try {
            Material material = service.getMaterialById(materialId);
            if (material == null) {
                return ResponseEntity.notFound().build();
            }

            return ResponseEntity.ok()
                .header("Content-Type", material.getFileType())
                .header("Content-Length", String.valueOf(material.getFileSize()))
                .body(material.getData());
        } catch (Exception e) {
            return ResponseEntity.status(HttpStatus.INTERNAL_SERVER_ERROR).build();
        }
    }

    @DeleteMapping("/material/{materialId}")
    public ResponseEntity<?> deleteMaterial(@PathVariable Long materialId) {
        try {
            Material material = service.getMaterialById(materialId);
            if (material == null) {
                return ResponseEntity.status(HttpStatus.NOT_FOUND)
                    .body(Map.of("error", "Material not found"));
            }

            service.deleteMaterial(materialId);
            return ResponseEntity.ok()
                .body(Map.of("message", "Material deleted successfully"));
        } catch (Exception e) {
            return ResponseEntity.status(HttpStatus.INTERNAL_SERVER_ERROR)
                .body(Map.of("error", "Failed to delete material: " + e.getMessage()));
        }
    }

    // Section Management Endpoints
    @GetMapping("/sections/{courseId}")
    public ResponseEntity<List<Section>> getSectionsByCourse(@PathVariable Long courseId) {
        try {
            List<Section> sections = service.getSectionsByCourseId(courseId);
            return ResponseEntity.ok(sections);
        } catch (Exception e) {
            return ResponseEntity.status(HttpStatus.INTERNAL_SERVER_ERROR).build();
        }
    }

    @PostMapping("/sections")
    public ResponseEntity<?> createSection(
            @RequestParam("name") String name,
            @RequestParam("description") String description,
            @RequestParam("courseId") Long courseId,
            @RequestParam("createdBy") String createdBy) {
        try {
            Section section = service.createSection(name, description, courseId, createdBy);
            return ResponseEntity.ok(section);
        } catch (Exception e) {
            return ResponseEntity.status(HttpStatus.INTERNAL_SERVER_ERROR)
                .body(Map.of("error", "Failed to create section: " + e.getMessage()));
        }
    }

    @PutMapping("/sections/{sectionId}")
    public ResponseEntity<?> updateSection(
            @PathVariable Long sectionId,
            @RequestParam("name") String name,
            @RequestParam("description") String description) {
        try {
            Section section = service.updateSection(sectionId, name, description);
            if (section != null) {
                return ResponseEntity.ok(section);
            } else {
                return ResponseEntity.notFound().build();
            }
        } catch (Exception e) {
            return ResponseEntity.status(HttpStatus.INTERNAL_SERVER_ERROR)
                .body(Map.of("error", "Failed to update section: " + e.getMessage()));
        }
    }

    @DeleteMapping("/sections/{sectionId}")
    public ResponseEntity<?> deleteSection(@PathVariable Long sectionId) {
        try {
            service.deleteSection(sectionId);
            return ResponseEntity.ok().body(Map.of("message", "Section deleted successfully"));
        } catch (Exception e) {
            return ResponseEntity.status(HttpStatus.INTERNAL_SERVER_ERROR)
                .body(Map.of("error", "Failed to delete section: " + e.getMessage()));
        }
    }

    @GetMapping("/sections/{sectionId}/materials")
    public ResponseEntity<List<Material>> getMaterialsBySection(@PathVariable Long sectionId) {
        try {
            List<Material> materials = service.getMaterialsBySection(sectionId);
            return ResponseEntity.ok(materials);
        } catch (Exception e) {
            return ResponseEntity.status(HttpStatus.INTERNAL_SERVER_ERROR).build();
        }
    }

}
