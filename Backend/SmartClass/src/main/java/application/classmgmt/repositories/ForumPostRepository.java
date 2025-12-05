package application.classmgmt.repositories;

import application.classmgmt.entities.ForumPost;
import org.springframework.data.jpa.repository.JpaRepository;
import java.util.List;

public interface ForumPostRepository extends JpaRepository<ForumPost, Long> {
    List<ForumPost> findByClassIdOrderByTimestampDesc(Long classId);

    List<ForumPost> findByClassIdAndForumTypeOrderByTimestampDesc(Long classId, String forumType);

    List<ForumPost> findByParentId(Long parentId);
}
