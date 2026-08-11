package com.laplace.ode.controller;

import com.laplace.ode.dto.SolveRequest;
import com.laplace.ode.dto.SolveResponse;
import com.laplace.ode.model.Calculation;
import com.laplace.ode.model.User;
import com.laplace.ode.repository.CalculationRepository;
import com.laplace.ode.repository.UserRepository;
import com.laplace.ode.service.LaplaceSolverEngine;
import org.springframework.beans.factory.annotation.Autowired;
import org.springframework.http.ResponseEntity;
import org.springframework.security.core.Authentication;
import org.springframework.security.core.context.SecurityContextHolder;
import org.springframework.web.bind.annotation.*;

import java.util.List;
import java.util.Map;

@RestController
@RequestMapping("/api/calculator")
@CrossOrigin(origins = "*")
public class CalculatorController {

    @Autowired
    private LaplaceSolverEngine solverEngine;

    @Autowired
    private CalculationRepository calculationRepository;

    @Autowired
    private UserRepository userRepository;

    @PostMapping("/solve")
    public ResponseEntity<SolveResponse> solveOde(@RequestBody SolveRequest request) {
        SolveResponse response = solverEngine.solveOde(request);

        // Save calculation if user is authenticated
        Authentication auth = SecurityContextHolder.getContext().getAuthentication();
        if (auth != null && auth.isAuthenticated() && !auth.getPrincipal().equals("anonymousUser")) {
            userRepository.findByUsername(auth.getName()).ifPresent(user -> {
                Calculation calc = Calculation.builder()
                        .user(user)
                        .equation(request.getEquation())
                        .initialConditions(response.getInitialConditionsLatex())
                        .latexSolution(response.getFinalSolutionLatex())
                        .orderOfOde(request.getD2y0() != null ? 2 : 1)
                        .favorite(false)
                        .build();
                calculationRepository.save(calc);
            });
        }

        return ResponseEntity.ok(response);
    }

    @GetMapping("/history")
    public ResponseEntity<?> getHistory() {
        Authentication auth = SecurityContextHolder.getContext().getAuthentication();
        if (auth == null || !auth.isAuthenticated() || auth.getPrincipal().equals("anonymousUser")) {
            return ResponseEntity.ok(List.of());
        }
        User user = userRepository.findByUsername(auth.getName()).orElse(null);
        if (user == null) return ResponseEntity.ok(List.of());

        List<Calculation> history = calculationRepository.findByUserOrderByCreatedAtDesc(user);
        return ResponseEntity.ok(history);
    }

    @PostMapping("/favorite/{id}")
    public ResponseEntity<?> toggleFavorite(@PathVariable Long id) {
        return calculationRepository.findById(id).map(calc -> {
            calc.setFavorite(!calc.getFavorite());
            calculationRepository.save(calc);
            return ResponseEntity.ok(Map.of("favorite", calc.getFavorite()));
        }).orElse(ResponseEntity.notFound().build());
    }

    @DeleteMapping("/history/{id}")
    public ResponseEntity<?> deleteCalculation(@PathVariable Long id) {
        calculationRepository.deleteById(id);
        return ResponseEntity.ok(Map.of("message", "Calculation deleted successfully"));
    }
}
