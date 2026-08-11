package com.laplace.ode.controller;

import com.laplace.ode.model.Formula;
import com.laplace.ode.repository.FormulaRepository;
import org.springframework.beans.factory.annotation.Autowired;
import org.springframework.http.ResponseEntity;
import org.springframework.web.bind.annotation.*;

import java.util.List;

@RestController
@RequestMapping("/api/formulas")
@CrossOrigin(origins = "*")
public class FormulaController {

    @Autowired
    private FormulaRepository formulaRepository;

    @GetMapping
    public ResponseEntity<List<Formula>> getAllFormulas(@RequestParam(required = false) String category) {
        if (category != null && !category.isEmpty()) {
            return ResponseEntity.ok(formulaRepository.findByCategory(category));
        }
        return ResponseEntity.ok(formulaRepository.findAll());
    }

    @GetMapping("/search")
    public ResponseEntity<List<Formula>> searchFormulas(@RequestParam String query) {
        return ResponseEntity.ok(formulaRepository.findByNameContainingIgnoreCaseOrDescriptionContainingIgnoreCase(query, query));
    }
}
