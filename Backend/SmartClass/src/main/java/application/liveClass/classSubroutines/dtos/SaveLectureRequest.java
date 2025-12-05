package application.liveClass.classSubroutines.dtos;

import lombok.Getter;
import lombok.NoArgsConstructor;
import lombok.Setter;

import java.time.LocalDateTime;
import java.util.List;

@Getter
@Setter
@NoArgsConstructor
public class SaveLectureRequest {
    private Long conversationId;
    private Long classId;
    private String name;
    private List<String> messages;
    private LocalDateTime createdAt;
    private LocalDateTime endedAt;
}
