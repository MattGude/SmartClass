package application.announcements.controllers;


import application.announcements.dtos.CreateAnnouncementDTO;
import application.announcements.entities.Announcement;
import application.announcements.services.AnnouncementService;
import org.springframework.http.ResponseEntity;
import org.springframework.web.bind.annotation.*;
import java.util.List;

@RestController
@RequestMapping("/api/class/announcements")
public class AnnouncementController {

    private final AnnouncementService announcementService;

    public AnnouncementController(AnnouncementService announcementService) {
        this.announcementService = announcementService;
    }

    @PostMapping("/create")
    public ResponseEntity<Announcement> createAnnouncement(@RequestBody CreateAnnouncementDTO dto) {
        Announcement saved = announcementService.createAnnouncement(
                new Announcement(dto.title(), dto.content(), dto.courseId(), dto.teacherId(), dto.realName())
        );
        return ResponseEntity.ok(saved);
    }

    @GetMapping("/{classId}")
    public ResponseEntity<List<Announcement>> getClassAnnouncements(@PathVariable("classId") Long classId) {
        return ResponseEntity.ok(announcementService.getAnnouncementsForCourse(classId));
    }

    @DeleteMapping("/delete/{id}")
    public ResponseEntity<Void> deleteAnnouncement(@PathVariable Long id) {
        announcementService.deleteAnnouncement(id);
        return ResponseEntity.noContent().build();
    }

//    @PutMapping("/update/{id}")
//    public ResponseEntity<Announcement> updateAnnouncement(
//            @PathVariable Long id,
//            @RequestBody CreateAnnouncementDTO dto) {
//        Announcement updated = announcementService.updateAnnouncement(id, dto.title(), dto.content());
//        return ResponseEntity.ok(updated);
//    }
}
