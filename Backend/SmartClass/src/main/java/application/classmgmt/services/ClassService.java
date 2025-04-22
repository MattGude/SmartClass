package application.classmgmt.services;

import application.classmgmt.dtos.NewQuestionRequest;
import application.classmgmt.entities.Material;
import application.classmgmt.entities.Question;
import application.classmgmt.entities.Student;
import application.classmgmt.repositories.MaterialRepository;
import application.classmgmt.repositories.QuestionRepository;
import application.classmgmt.repositories.StudentRepository;

import org.springframework.stereotype.Service;

import java.util.List;

@Service
public class ClassService {
    private final QuestionRepository questionRepo;
    private final StudentRepository studentRepo;
    private final MaterialRepository materialRepo;

    public ClassService(QuestionRepository q, StudentRepository s, MaterialRepository m) {
        this.questionRepo = q;
        this.studentRepo = s;
        this.materialRepo = m;
    }

    public List<Question> getQuestions() {
        return questionRepo.findAll();
    }

    public void addQuestion(NewQuestionRequest dto) {
        Question q = new Question();
        q.setText(dto.text);
        q.setType(dto.type);
        q.setLive(false);
        q.setResponses(0);
        q.setCorrectPercent(0);
        questionRepo.save(q);
    }

    public List<Student> getStudents() {
        return studentRepo.findAll();
    }

    public List<Material> getMaterials() {
        return materialRepo.findAll();
    }
}
