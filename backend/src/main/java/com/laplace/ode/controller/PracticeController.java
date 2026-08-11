package com.laplace.ode.controller;

import com.laplace.ode.model.PracticeProblem;
import com.laplace.ode.repository.PracticeProblemRepository;
import org.springframework.beans.factory.annotation.Autowired;
import org.springframework.http.ResponseEntity;
import org.springframework.web.bind.annotation.*;

import java.util.List;

@RestController
@RequestMapping("/api/practice")
@CrossOrigin(origins = "*")
public class PracticeController {

    @Autowired
    private PracticeProblemRepository practiceProblemRepository;

    @GetMapping
    public ResponseEntity<List<PracticeProblem>> getPracticeProblems(@RequestParam(required = false) String difficulty) {
        if (difficulty != null && !difficulty.isEmpty()) {
            return ResponseEntity.ok(practiceProblemRepository.findByDifficulty(difficulty));
        }
        return ResponseEntity.ok(practiceProblemRepository.findAll());
    }
}
