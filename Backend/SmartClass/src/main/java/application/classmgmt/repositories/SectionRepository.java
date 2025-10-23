package application.classmgmt.repositories;

import application.classmgmt.entities.Section;
import org.springframework.data.jpa.repository.JpaRepository;
import org.springframework.stereotype.Repository;

import java.util.List;

@Repository
public interface SectionRepository extends JpaRepository<Section, Long> {
    List<Section> findByCourseIdOrderByDisplayOrderAsc(Long courseId);
    List<Section> findByCourseId(Long courseId);
}