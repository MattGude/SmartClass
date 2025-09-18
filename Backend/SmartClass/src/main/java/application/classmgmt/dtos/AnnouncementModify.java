package application.classmgmt.dtos;

import jakarta.validation.constraints.NotNull;
import lombok.Getter;
import lombok.NoArgsConstructor;
import lombok.Setter;


public record AnnouncementModify(String contents) {
}
