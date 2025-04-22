package application.classmgmt.controllers;

import application.classmgmt.dtos.NewQuestionRequest;
import application.classmgmt.entities.Material;
import application.classmgmt.entities.Question;
import application.classmgmt.entities.Student;
import application.classmgmt.services.ClassService;

import org.springframework.http.ResponseEntity;
import org.springframework.web.bind.annotation.*;

import java.util.List;

@RestController
@RequestMapping("/api/class")
public class ClassManagementController {
    private final ClassService service;

    public ClassManagementController(ClassService service) {
        this.service = service;
    }

    @GetMapping("/questions")
    public List<Question> getQuestions() {
        return service.getQuestions();
    }

    @PostMapping("/questions")
    public ResponseEntity<?> addQuestion(@RequestBody NewQuestionRequest request) {
        service.addQuestion(request);
        return ResponseEntity.ok().build();
    }

    @GetMapping("/students")
    public List<Student> getStudents() {
        return service.getStudents();
    }

    @GetMapping("/materials")
    public List<Material> getMaterials() {
        return service.getMaterials();
    }
}
