package com.laplace.ode.service;

import org.springframework.stereotype.Service;

import java.util.*;
import java.util.concurrent.ConcurrentHashMap;

@Service
public class QuizRoomManager {

    public static class Participant {
        private String studentName;
        private int score;
        private int correctAnswers;
        private long submissionTimeMs;

        public Participant(String studentName) {
            this.studentName = studentName;
            this.score = 0;
            this.correctAnswers = 0;
            this.submissionTimeMs = System.currentTimeMillis();
        }

        public String getStudentName() { return studentName; }
        public int getScore() { return score; }
        public void setScore(int score) { this.score = score; }
        public int getCorrectAnswers() { return correctAnswers; }
        public void setCorrectAnswers(int correctAnswers) { this.correctAnswers = correctAnswers; }
        public long getSubmissionTimeMs() { return submissionTimeMs; }
        public void setSubmissionTimeMs(long submissionTimeMs) { this.submissionTimeMs = submissionTimeMs; }
    }

    public static class QuizRoom {
        private String roomCode;
        private String roomName;
        private String hostName;
        private String roomPassword;
        private int maxParticipants;
        private Map<String, Participant> participants = new ConcurrentHashMap<>();

        public QuizRoom(String roomCode, String roomName, String hostName, String roomPassword, int maxParticipants) {
            this.roomCode = roomCode;
            this.roomName = roomName;
            this.hostName = hostName;
            this.roomPassword = roomPassword;
            this.maxParticipants = maxParticipants;
        }

        public String getRoomCode() { return roomCode; }
        public String getRoomName() { return roomName; }
        public String getHostName() { return hostName; }
        public String getRoomPassword() { return roomPassword; }
        public int getMaxParticipants() { return maxParticipants; }
        public Map<String, Participant> getParticipants() { return participants; }
    }

    private final Map<String, QuizRoom> activeRooms = new ConcurrentHashMap<>();

    public QuizRoom createRoom(String roomName, String hostName, String roomPassword, int maxParticipants) {
        String roomCode = String.format("%04d", new Random().nextInt(10000));
        QuizRoom room = new QuizRoom(roomCode, roomName, hostName, roomPassword, maxParticipants);
        activeRooms.put(roomCode, room);
        return room;
    }

    public boolean joinRoom(String roomCode, String roomPassword, String studentName) {
        QuizRoom room = activeRooms.get(roomCode);
        if (room == null) return false;
        if (room.getRoomPassword() != null && !room.getRoomPassword().trim().isEmpty()) {
            if (!room.getRoomPassword().equals(roomPassword)) {
                return false;
            }
        }
        if (room.getParticipants().size() >= room.getMaxParticipants()) return false;
        room.getParticipants().putIfAbsent(studentName, new Participant(studentName));
        return true;
    }

    public boolean submitScore(String roomCode, String studentName, int score, int correctAnswers) {
        QuizRoom room = activeRooms.get(roomCode);
        if (room == null) return false;
        Participant p = room.getParticipants().get(studentName);
        if (p != null) {
            p.setScore(score);
            p.setCorrectAnswers(correctAnswers);
            p.setSubmissionTimeMs(System.currentTimeMillis());
            return true;
        }
        return false;
    }

    public List<Participant> getRoomLeaderboard(String roomCode) {
        QuizRoom room = activeRooms.get(roomCode);
        if (room == null) return Collections.emptyList();
        List<Participant> list = new ArrayList<>(room.getParticipants().values());
        list.sort((a, b) -> Integer.compare(b.getScore(), a.getScore()));
        return list;
    }
}
