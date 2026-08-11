package com.laplace.ode.controller;

import com.laplace.ode.model.Feedback;
import com.laplace.ode.repository.CalculationRepository;
import com.laplace.ode.repository.FeedbackRepository;
import com.laplace.ode.repository.UserRepository;
import org.springframework.beans.factory.annotation.Autowired;
import org.springframework.http.ResponseEntity;
import org.springframework.web.bind.annotation.*;

import java.util.Map;

@RestController
@RequestMapping("/api/admin")
@CrossOrigin(origins = "*")
public class AdminController {

    @Autowired
    private UserRepository userRepository;

    @Autowired
    private CalculationRepository calculationRepository;

    @Autowired
    private FeedbackRepository feedbackRepository;

    @GetMapping("/stats")
    public ResponseEntity<?> getAdminStats() {
        long totalUsers = userRepository.count();
        long totalCalculations = calculationRepository.count();
        long totalFeedback = feedbackRepository.count();

        return ResponseEntity.ok(Map.of(
                "totalUsers", totalUsers,
                "totalCalculations", totalCalculations,
                "totalFeedback", totalFeedback,
                "systemStatus", "OPERATIONAL",
                "cpuUsage", "14%",
                "memoryUsage", "412 MB / 2048 MB"
        ));
    }

    @GetMapping("/users")
    public ResponseEntity<?> getAllUsers() {
        return ResponseEntity.ok(userRepository.findAll());
    }
}
