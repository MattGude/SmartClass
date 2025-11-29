package application.liveClass.classSubroutines.repositories;

import application.liveClass.entities.Lecture;
import org.springframework.data.jpa.repository.JpaRepository;

import java.util.List;

/**
 * Lecture repository interface for getting CRUD methods from JpaRepository
 */
public interface LectureRepository extends JpaRepository<Lecture, Long> {
    /**
     * Gets all lectures for a specific conversation
     * @param conversationId - The conversation ID to retrieve lectures from
     * @return - List of lectures from given conversation_id
     */
    List<Lecture> findByConversationIdOrderByCreatedAtDesc(Long conversationId);

    /**
     * Gets all lectures for a specific class
     * @param classId - The class ID to retrieve lectures from
     * @return - List of lectures from given class_id
     */
    List<Lecture> findByClassIdOrderByCreatedAtDesc(Long classId);

    /**
     * Gets all lectures for a specific conversation and class
     * @param conversationId - The conversation ID
     * @param classId - The class ID
     * @return - List of lectures matching both criteria
     */
    List<Lecture> findByConversationIdAndClassIdOrderByCreatedAtDesc(Long conversationId, Long classId);
}
