package application.classmgmt.repositories;

import application.classmgmt.entities.ForumPost;
import org.springframework.data.jpa.repository.JpaRepository;
import org.springframework.data.jpa.repository.Query;

import java.util.List;

public interface ForumPostRepository extends JpaRepository<ForumPost, Long> {
    List<ForumPost> findByClassIdOrderByTimestampDesc(Long classId);

    List<ForumPost> findByClassIdAndForumTypeOrderByTimestampDesc(Long classId, String forumType);
    List<ForumPost> findByClassIdAndForumType(Long classId, String forumType);

    List<ForumPost> findByParentId(Long parentId);

    @Query("SELECT p FROM ForumPost p WHERE p.classId = :classId AND (p.id = :postId OR p.parentId = :postId)")
    List<ForumPost> findThreadPosts(Long classId, Long postId);
}
