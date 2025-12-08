package application.classmgmt.services;

import application.classmgmt.dtos.NewForumPostRequest;
import application.classmgmt.entities.Material;
import application.classmgmt.entities.ForumPost;
import application.classmgmt.entities.Section;
import application.classmgmt.repositories.MaterialRepository;
import application.classmgmt.repositories.ForumPostRepository;
import application.classmgmt.repositories.SectionRepository;

import org.apache.poi.ss.usermodel.*;
import org.apache.poi.xssf.usermodel.XSSFWorkbook;
import org.springframework.stereotype.Service;
import org.springframework.web.multipart.MultipartFile;

import java.io.ByteArrayOutputStream;
import java.io.IOException;
import java.util.List;
import java.util.Map;
import java.util.Set;
import java.util.Arrays;
import java.util.stream.Collectors;
import java.time.LocalDateTime;

@Service
public class ClassService {

    private final ForumPostRepository forumPostRepository;
    private final MaterialRepository materialRepository;
    private final SectionRepository sectionRepository;

    public ClassService(ForumPostRepository forumPostRepository,
            MaterialRepository materialRepository,
            SectionRepository sectionRepository) {
        this.forumPostRepository = forumPostRepository;
        this.materialRepository = materialRepository;
        this.sectionRepository = sectionRepository;
    }

    // Forum Post Operations
    public List<ForumPost> getQuestions() {
        return forumPostRepository.findAll();
    }

    public ForumPost createForumPost(NewForumPostRequest request, MultipartFile image, MultipartFile file) throws IOException {
        ForumPost post = new ForumPost();
        post.setClassId(request.getClassId());
        post.setPostedBy(request.getPostedBy());
        post.setRealName(request.getRealName());
        post.setContent(request.getContent());
        post.setTimestamp(request.getTimestamp());
        post.setUserId(request.getUserId());
        post.setParentId(request.getParentId());
        
        // Handle image upload
        if (image != null && !image.isEmpty()) {
            post.setImageData(image.getBytes());
            post.setImageType(image.getContentType());
            post.setImageUrl("/api/class/forum/image/" + post.getId());
        }
        
        // Handle general file upload
        if (file != null && !file.isEmpty()) {
            post.setFileData(file.getBytes());
            post.setFileName(file.getOriginalFilename());
            post.setFileType(file.getContentType());
            post.setFileSize(file.getSize());
        }
        
        ForumPost savedPost = forumPostRepository.save(post);
        
        // Update image URL with actual ID
        if (image != null && !image.isEmpty()) {
            savedPost.setImageUrl("/api/class/forum/image/" + savedPost.getId());
            forumPostRepository.save(savedPost);
        }
        
        return savedPost;
    }

    public List<ForumPost> getForumPostsByClassId(Long classId) {
        return forumPostRepository.findByClassIdOrderByTimestampDesc(classId);
    }

    public byte[] generatePostParticipationReport(Long classId, Long postId) throws IOException {
        List<ForumPost> threadPosts = forumPostRepository.findThreadPosts(classId, postId);

        Map<Long, Long> postCountsByUser = threadPosts.stream()
                .filter(p -> p.getUserId() != null)
                .collect(Collectors.groupingBy(
                        ForumPost::getUserId,
                        Collectors.counting()
                ));

        Workbook workbook = new XSSFWorkbook();
        Sheet sheet = workbook.createSheet("Participation");

        String[] headers = {"Full Name", "ISU Net ID", "Post Count"};
        Row header = sheet.createRow(0);

        for (int i = 0; i < headers.length; i++) {
            header.createCell(i).setCellValue(headers[i]);
        }

        int row = 1;
        for (Map.Entry<Long, Long> entry : postCountsByUser.entrySet()) {
            ForumPost sample = threadPosts.stream()
                    .filter(p -> p.getUserId().equals(entry.getKey()))
                    .findFirst()
                    .orElse(null);

            if (sample != null) {
                Row r = sheet.createRow(row++);
                r.createCell(0).setCellValue(sample.getRealName());
                r.createCell(1).setCellValue(sample.getPostedBy());
                r.createCell(2).setCellValue(entry.getValue());
            }
        }

        for (int i = 0; i < headers.length; i++) sheet.autoSizeColumn(i);

        ByteArrayOutputStream stream = new ByteArrayOutputStream();
        workbook.write(stream);
        workbook.close();
        return stream.toByteArray();
    }

    // Material Management
    public List<Material> getMaterials() {
        return materialRepository.findAll();
    }

    public List<Material> getMaterialsByCourseId(Long courseId) {
        return materialRepository.findByCourseId(courseId);
    }

    public Material getMaterialById(Long materialId) {
        return materialRepository.findById(materialId).orElse(null);
    }

    private static final Set<String> ALLOWED_CONTENT_TYPES = Set.of(
            "image/png",
            "application/pdf",
            "video/mp4",
            "video/avi",
            "video/mov",
            "video/wmv",
            "video/flv",
            "video/webm"
    );

    private static final Set<String> ALLOWED_FILE_EXTENSIONS = Set.of(
            ".png",
            ".pdf",
            ".mp4",
            ".avi",
            ".mov",
            ".wmv",
            ".flv",
            ".webm"
    );

    private static final long MAX_FILE_SIZE = 50 * 1024 * 1024; // 50MB
    private static final long MAX_VIDEO_SIZE = 200 * 1024 * 1024; // 200MB for videos

    public Material saveMaterial(MultipartFile file, Long courseId) throws IOException {
        validateFile(file);

        Material material = new Material();
        material.setCourseId(courseId);
        material.setFileName(file.getOriginalFilename());
        material.setFileType(file.getContentType());
        material.setFileSize(file.getSize());
        material.setUploadDate(LocalDateTime.now());
        material.setData(file.getBytes());

        return materialRepository.save(material);
    }

    public Material saveMaterial(MultipartFile file, Long courseId, Long sectionId) throws IOException {
        validateFile(file);

        Material material = new Material();
        material.setCourseId(courseId);
        material.setFileName(file.getOriginalFilename());
        material.setFileType(file.getContentType());
        material.setFileSize(file.getSize());
        material.setUploadDate(LocalDateTime.now());
        material.setData(file.getBytes());

        if (sectionId != null) {
            Section section = sectionRepository.findById(sectionId).orElse(null);
            material.setSection(section);
        }

        return materialRepository.save(material);
    }

    private void validateFile(MultipartFile file) throws IOException {
        if (file.isEmpty()) {
            throw new IOException("File is empty");
        }

        String originalFilename = file.getOriginalFilename();
        if (originalFilename == null || originalFilename.trim().isEmpty()) {
            throw new IOException("Invalid filename");
        }

        String contentType = file.getContentType();
        if (contentType == null || !ALLOWED_CONTENT_TYPES.contains(contentType)) {
            throw new IOException("File type not allowed. Allowed types: PNG, PDF, MP4, AVI, MOV, WMV, FLV, WEBM");
        }

        String fileExtension = getFileExtension(originalFilename);
        if (!ALLOWED_FILE_EXTENSIONS.contains(fileExtension.toLowerCase())) {
            throw new IOException("File extension not allowed. Allowed extensions: " +
                String.join(", ", ALLOWED_FILE_EXTENSIONS));
        }

        long maxSize = isVideoFile(contentType) ? MAX_VIDEO_SIZE : MAX_FILE_SIZE;
        if (file.getSize() > maxSize) {
            String maxSizeStr = isVideoFile(contentType) ? "200MB" : "50MB";
            throw new IOException("File size exceeds maximum allowed size of " + maxSizeStr);
        }
    }

    private String getFileExtension(String filename) {
        int lastDotIndex = filename.lastIndexOf('.');
        if (lastDotIndex == -1) {
            return "";
        }
        return filename.substring(lastDotIndex);
    }

    private boolean isVideoFile(String contentType) {
        return contentType != null && contentType.startsWith("video/");
    }

    public void deleteMaterial(Long materialId) {
        materialRepository.deleteById(materialId);
    }

    // Section Management
    public List<Section> getSectionsByCourseId(Long courseId) {
        return sectionRepository.findByCourseIdOrderByDisplayOrderAsc(courseId);
    }

    public Section createSection(String name, String description, Long courseId, String createdBy) {
        Section section = new Section(name, description, courseId, createdBy);

        // Set display order to the next available position
        List<Section> existingSections = sectionRepository.findByCourseId(courseId);
        section.setDisplayOrder(existingSections.size() + 1);

        return sectionRepository.save(section);
    }

    public Section getSectionById(Long sectionId) {
        return sectionRepository.findById(sectionId).orElse(null);
    }

    public Section updateSection(Long sectionId, String name, String description) {
        Section section = sectionRepository.findById(sectionId).orElse(null);
        if (section != null) {
            section.setName(name);
            section.setDescription(description);
            return sectionRepository.save(section);
        }
        return null;
    }


    public void deleteSection(Long sectionId) {
        sectionRepository.deleteById(sectionId);
    }

    public List<Material> getMaterialsBySection(Long sectionId) {
        Section section = sectionRepository.findById(sectionId).orElse(null);
        return section != null ? section.getMaterials() : List.of();
    }
}
