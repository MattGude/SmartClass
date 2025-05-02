package application.classmgmt.services;

import application.classmgmt.dtos.NewForumPostRequest;
import application.classmgmt.entities.Material;
import application.classmgmt.entities.ForumPost;
import application.classmgmt.repositories.MaterialRepository;
import application.classmgmt.repositories.ForumPostRepository;

import org.springframework.stereotype.Service;
import org.springframework.web.multipart.MultipartFile;

import java.io.IOException;
import java.util.List;

@Service
public class ClassService {

    private final ForumPostRepository forumPostRepository;
    private final MaterialRepository materialRepository;

    public ClassService(ForumPostRepository forumPostRepository,
            MaterialRepository materialRepository) {
        this.forumPostRepository = forumPostRepository;
        this.materialRepository = materialRepository;
    }

    // Forum Post Operations
    public List<ForumPost> getQuestions() {
        return forumPostRepository.findAll();
    }

    public ForumPost createForumPost(NewForumPostRequest request) {
        ForumPost post = new ForumPost();
        post.setClassId(request.getClassId());
        post.setPostedBy(request.getPostedBy());
        post.setRealName(request.getRealName());
        post.setContent(request.getContent());
        post.setTimestamp(request.getTimestamp());
        post.setUserId(request.getUserId());
        post.setParentId(request.getParentId());
        return forumPostRepository.save(post);
    }

    public List<ForumPost> getForumPostsByClassId(Long classId) {
        return forumPostRepository.findByClassIdOrderByTimestampDesc(classId);
    }

    // Material Management
    public List<Material> getMaterials() {
        return materialRepository.findAll();
    }

    public List<Material> getMaterialsByCourseId(Long courseId) {
        return materialRepository.findByCourseId(courseId);
    }

    public void saveMaterial(MultipartFile file, Long courseId) throws IOException {
        Material material = new Material();
        material.setCourseId(courseId);
        material.setFileName(file.getOriginalFilename());
        material.setFileType(file.getContentType());
        material.setData(file.getBytes());

        materialRepository.save(material);
    }
}
