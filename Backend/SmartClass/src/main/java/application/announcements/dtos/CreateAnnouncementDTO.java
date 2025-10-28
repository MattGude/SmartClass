package application.announcements.dtos;

public record CreateAnnouncementDTO(Long courseId, Long teacherId,String realName, String title, String content) {
}
