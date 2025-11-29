package application.liveClass.services;

import application.liveClass.classSubroutines.repositories.LectureRepository;
import application.liveClass.entities.Lecture;
import org.springframework.stereotype.Service;

import java.util.List;

@Service
public class LectureService {

    private final LectureRepository lectureRepository;

    public LectureService(LectureRepository lectureRepository) {
        this.lectureRepository = lectureRepository;
    }

    /**
     * Gets all lectures for the given conversationId from the database
     * @param conversationId - Id of conversation to get the lectures of
     * @return - List of lectures in conversation
     */
    public List<Lecture> getLecturesForConversation(Long conversationId) {
        return lectureRepository.findByConversationIdOrderByCreatedAtDesc(conversationId);
    }

    /**
     * Gets all lectures for the given classId from the database
     * @param classId - Id of class to get the lectures of
     * @return - List of lectures in class
     */
    public List<Lecture> getLecturesForClass(Long classId) {
        return lectureRepository.findByClassIdOrderByCreatedAtDesc(classId);
    }

    /**
     * Gets all lectures for a specific conversation and class
     * @param conversationId - Id of conversation
     * @param classId - Id of class
     * @return - List of lectures matching both criteria
     */
    public List<Lecture> getLecturesForConversationAndClass(Long conversationId, Long classId) {
        return lectureRepository.findByConversationIdAndClassIdOrderByCreatedAtDesc(conversationId, classId);
    }

    /**
     * Saves a new lecture to SQL database
     * @param lecture - new lecture to save to database
     * @return return lecture from server
     */
    public Lecture saveLecture(Lecture lecture) {
        return lectureRepository.save(lecture);
    }

    /**
     * Deletes a lecture from the database
     * @param lectureId - id of lecture to delete
     */
    public void deleteLecture(Long lectureId) {
        lectureRepository.deleteById(lectureId);
    }
}
