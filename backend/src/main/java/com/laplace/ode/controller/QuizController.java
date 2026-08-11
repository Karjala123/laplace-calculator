package com.laplace.ode.controller;

import com.laplace.ode.model.QuizQuestion;
import com.laplace.ode.model.QuizResult;
import com.laplace.ode.repository.QuizQuestionRepository;
import com.laplace.ode.repository.QuizResultRepository;
import com.laplace.ode.repository.UserRepository;
import com.laplace.ode.service.QuizRoomManager;
import org.springframework.beans.factory.annotation.Autowired;
import org.springframework.http.ResponseEntity;
import org.springframework.security.core.Authentication;
import org.springframework.security.core.context.SecurityContextHolder;
import org.springframework.web.bind.annotation.*;

import java.util.List;
import java.util.Map;

@RestController
@RequestMapping("/api/quiz")
@CrossOrigin(origins = "*")
public class QuizController {

    @Autowired
    private QuizQuestionRepository quizQuestionRepository;

    @Autowired
    private QuizResultRepository quizResultRepository;

    @Autowired
    private UserRepository userRepository;

    @Autowired
    private QuizRoomManager quizRoomManager;

    @GetMapping("/questions")
    public ResponseEntity<List<QuizQuestion>> getQuestions(@RequestParam(required = false) String category) {
        if (category != null && !category.isEmpty()) {
            return ResponseEntity.ok(quizQuestionRepository.findByCategory(category));
        }
        return ResponseEntity.ok(quizQuestionRepository.findAll());
    }

    @PostMapping("/questions/add")
    public ResponseEntity<?> addQuestion(@RequestBody QuizQuestion question) {
        if (question.getQuestionText() == null || question.getQuestionText().trim().isEmpty()) {
            return ResponseEntity.badRequest().body(Map.of("message", "Question text is required."));
        }
        QuizQuestion saved = quizQuestionRepository.save(question);
        return ResponseEntity.ok(saved);
    }

    @PostMapping("/questions/bulk-add")
    public ResponseEntity<?> bulkAddQuestions(@RequestBody List<QuizQuestion> questions) {
        if (questions == null || questions.isEmpty()) {
            return ResponseEntity.badRequest().body(Map.of("message", "No valid questions provided."));
        }
        List<QuizQuestion> saved = quizQuestionRepository.saveAll(questions);
        return ResponseEntity.ok(Map.of("count", saved.size(), "message", "Successfully imported " + saved.size() + " questions!"));
    }

    @PostMapping("/submit")
    public ResponseEntity<?> submitQuiz(@RequestBody QuizResult quizResult) {
        Authentication auth = SecurityContextHolder.getContext().getAuthentication();
        if (auth != null && auth.isAuthenticated() && !auth.getPrincipal().equals("anonymousUser")) {
            userRepository.findByUsername(auth.getName()).ifPresent(quizResult::setUser);
        }
        QuizResult saved = quizResultRepository.save(quizResult);
        return ResponseEntity.ok(saved);
    }

    @GetMapping("/leaderboard")
    public ResponseEntity<List<QuizResult>> getLeaderboard() {
        return ResponseEntity.ok(quizResultRepository.findTopLeaderboard());
    }

    // --- Live Quiz Ground Room Endpoints ---

    @PostMapping("/room/create")
    public ResponseEntity<?> createRoom(@RequestBody Map<String, Object> req) {
        String roomName = (String) req.getOrDefault("roomName", "Laplace ODE Test Ground");
        String hostName = (String) req.getOrDefault("hostName", "Instructor");
        String roomPassword = (String) req.getOrDefault("roomPassword", "");
        int maxParticipants = Integer.parseInt(req.getOrDefault("maxParticipants", "20").toString());

        QuizRoomManager.QuizRoom room = quizRoomManager.createRoom(roomName, hostName, roomPassword, maxParticipants);
        return ResponseEntity.ok(Map.of(
                "roomCode", room.getRoomCode(),
                "roomName", room.getRoomName(),
                "hostName", room.getHostName(),
                "hasPassword", !roomPassword.isEmpty(),
                "maxParticipants", room.getMaxParticipants()
        ));
    }

    @PostMapping("/room/join")
    public ResponseEntity<?> joinRoom(@RequestBody Map<String, String> req) {
        String roomCode = req.get("roomCode");
        String roomPassword = req.getOrDefault("roomPassword", "");
        String studentName = req.get("studentName");

        boolean joined = quizRoomManager.joinRoom(roomCode, roomPassword, studentName);
        if (joined) {
            return ResponseEntity.ok(Map.of("message", "Successfully joined room!", "roomCode", roomCode));
        }
        return ResponseEntity.badRequest().body(Map.of("message", "Invalid room code, incorrect password, or room is full (max 20 students)."));
    }

    @PostMapping("/room/submit-score")
    public ResponseEntity<?> submitRoomScore(@RequestBody Map<String, Object> req) {
        String roomCode = (String) req.get("roomCode");
        String studentName = (String) req.get("studentName");
        int score = Integer.parseInt(req.getOrDefault("score", "0").toString());
        int correctAnswers = Integer.parseInt(req.getOrDefault("correctAnswers", "0").toString());

        boolean ok = quizRoomManager.submitScore(roomCode, studentName, score, correctAnswers);
        return ResponseEntity.ok(Map.of("success", ok));
    }

    @GetMapping("/room/{roomCode}/leaderboard")
    public ResponseEntity<?> getRoomLeaderboard(@PathVariable String roomCode) {
        List<QuizRoomManager.Participant> leaderboard = quizRoomManager.getRoomLeaderboard(roomCode);
        return ResponseEntity.ok(leaderboard);
    }
}
