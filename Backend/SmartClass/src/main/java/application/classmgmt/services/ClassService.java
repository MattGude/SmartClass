package application.classmgmt.services;

import application.classmgmt.dtos.AnnouncementPost;
import application.classmgmt.dtos.NewForumPostRequest;
import application.classmgmt.entities.Announcement;
import application.classmgmt.entities.Material;
import application.classmgmt.entities.ForumPost;
import application.classmgmt.repositories.AnnouncementRepository;
import application.classmgmt.repositories.MaterialRepository;
import application.classmgmt.repositories.ForumPostRepository;

import application.courses.Course;
import application.courses.CourseRepository;
import application.courses.CoursesEnrolled;
import application.courses.CoursesEnrolledRepository;
import application.user.Role;
import application.user.User;
import application.user.usersubroutines.UserRepository;
import jakarta.transaction.Transactional;
import org.springframework.beans.factory.annotation.Autowired;
import org.springframework.stereotype.Service;
import org.springframework.web.multipart.MultipartFile;

import java.io.IOException;
import java.util.List;

@Service
public class ClassService {

    private final ForumPostRepository forumPostRepository;
    private final MaterialRepository materialRepository;
    private final UserRepository userRepository;
    private final AnnouncementRepository announcementRepository;
    private final CourseRepository courseRepository;
    private final CoursesEnrolledRepository coursesEnrolledRepository;

    @Autowired
    public ClassService(ForumPostRepository forumPostRepository, MaterialRepository materialRepository, UserRepository userRepository, AnnouncementRepository announcementRepository, CourseRepository courseRepository, CoursesEnrolledRepository coursesEnrolledRepository) {
        this.forumPostRepository = forumPostRepository;
        this.materialRepository = materialRepository;
        this.userRepository = userRepository;
        this.announcementRepository = announcementRepository;
        this.courseRepository = courseRepository;
        this.coursesEnrolledRepository = coursesEnrolledRepository;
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

    @Transactional
    public Announcement postAnnouncement(Long authorUserId, AnnouncementPost announcementPost) {
        Announcement announcement = new Announcement();
        Course course = courseRepository.findById(announcementPost.courseId())
                .orElseThrow(() -> new RuntimeException("Course doesn't exist."));
        CoursesEnrolled coursesEnrolled = coursesEnrolledRepository.findByUserIdAndCourseObjectId(authorUserId, announcementPost.courseId())
                .orElseThrow(() -> new RuntimeException("User not in course."));
        if (coursesEnrolled.getRole() == Role.STUDENT) {
            throw new RuntimeException("Student cannot post announcements.");
        }
        announcement.setCourse(course);
        announcement.setUserId(authorUserId);
        announcement.setContents(announcementPost.contents());
        return announcementRepository.save(announcement);
    }

   public List<Announcement> getAnnouncementsByCourseId(Long courseId) {
        return announcementRepository.findAnnouncementsByCourseId(courseId);
   }

    public boolean canModify(Long requesterId, Announcement announcement) {
        if(announcement.getUserId().equals(requesterId)) {
            return true;
        }
        Long courseId = announcement.getCourse().getId();
        CoursesEnrolled coursesEnrolled = coursesEnrolledRepository.findByUserIdAndCourseObjectId(requesterId, courseId)
                .orElse(null);
        return coursesEnrolled != null && coursesEnrolled.getRole() != Role.STUDENT;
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
