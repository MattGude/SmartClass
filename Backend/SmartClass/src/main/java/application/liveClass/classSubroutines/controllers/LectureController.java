package application.liveClass.classSubroutines.controllers;

import application.liveClass.classSubroutines.dtos.LectureDTO;
import application.liveClass.classSubroutines.dtos.SaveLectureRequest;
import application.liveClass.entities.Lecture;
import application.liveClass.entities.Message;
import application.liveClass.services.LectureService;
import application.liveClass.services.MessageService;
import org.springframework.security.access.prepost.PreAuthorize;
import org.springframework.web.bind.annotation.*;

import java.util.List;
import java.util.stream.Collectors;

@RestController
@RequestMapping("/api/lectures")
public class LectureController {
    private final LectureService lectureService;
    private final MessageService messageService;

    public LectureController(LectureService lectureService, MessageService messageService) {
        this.lectureService = lectureService;
        this.messageService = messageService;
    }

    /**
     * Save a new lecture recording
     * @param lectureDTO - the lecture data to save
     * @return - the saved lecture
     */
    @PreAuthorize("@authz.canAccessCourse(#request.classId)")
    @PostMapping("/save")
    public Lecture saveLecture(@RequestBody SaveLectureRequest request) {
        System.out.println("Saving lecture: " + request.getName() + " for class: " + request.getClassId() + " and conversation: " + request.getConversationId());
        List<Message> allMessages = messageService.getMessagesForConversation(request.getConversationId());
        List<String> lectureMessages;
        if (request.getCreatedAt() != null && request.getEndedAt() != null) {
            lectureMessages = allMessages.stream()
                    .filter(msg -> msg.getSentAt().isAfter(request.getCreatedAt())
                        && msg.getSentAt().isBefore(request.getEndedAt()))
                    .map(msg -> {
                        try {
                            return String.format("\"name\":\"%s\",\"message\":\"%s\"}",
                                    msg.getUsername(),
                                    msg.getMessage().replace("\"", "\\\""));
                        } catch (Exception e) {
                            return "";
                        }
                    })
                    .filter(s -> !s.isEmpty())
                    .collect(Collectors.toList());
        }
        else {
            lectureMessages = request.getMessages();
        }
        Lecture lecture = new Lecture(request.getConversationId(), request.getClassId(), request.getName(), lectureMessages);
        return lectureService.saveLecture(lecture);
    }

    /**
     * Get all lectures for a specific conversation
     * @param conversationId - the conversation ID
     * @return - list of lectures
     */
    @GetMapping("/conversation/{conversationId}")
    public List<Lecture> getLecturesByConversation(@PathVariable Long conversationId) {
        System.out.println("Getting lectures for conversation: " + conversationId);
        return lectureService.getLecturesForConversation(conversationId);
    }

    /**
     * Get all lectures for a specific class
     * @param classId - the class ID
     * @return - list of lectures
     */
    @PreAuthorize("@authz.canAccessCourse(#classId)")
    @GetMapping("/class/{classId}")
    public List<Lecture> getLecturesByClass(@PathVariable Long classId) {
        System.out.println("Getting lectures for class: " + classId);
        return lectureService.getLecturesForClass(classId);
    }

    /**
     * Get all lectures for a specific conversation and class
     * @param conversationId - the conversation ID
     * @param classId - the class ID
     * @return - list of lectures
     */
    @PreAuthorize("@authz.canAccessCourse(#classId)")
    @GetMapping("/conversation/{conversationId}/class/{classId}")
    public List<Lecture> getLecturesByConversationAndClass(@PathVariable Long conversationId, @PathVariable Long classId) {
        System.out.println("Getting lectures for conversation: " + conversationId + " and class: " + classId);
        return lectureService.getLecturesForConversationAndClass(conversationId, classId);
    }

    /**
     * Delete a lecture recording
     * @param lectureId - the lecture ID to delete
     */
    @DeleteMapping("/{lectureId}")
    public void deleteLecture(@PathVariable Long lectureId) {
        System.out.println("Deleting lecture: " + lectureId);
        lectureService.deleteLecture(lectureId);
    }
}
