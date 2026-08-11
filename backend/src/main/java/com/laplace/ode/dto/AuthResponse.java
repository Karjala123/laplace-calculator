package com.laplace.ode.dto;

public class AuthResponse {
    private String token;
    private String username;
    private String email;
    private String role;
    private String fullName;
    private String college;
    private String course;

    public AuthResponse() {}

    public AuthResponse(String token, String username, String email, String role, String fullName, String college, String course) {
        this.token = token;
        this.username = username;
        this.email = email;
        this.role = role;
        this.fullName = fullName;
        this.college = college;
        this.course = course;
    }

    public String getToken() { return token; }
    public void setToken(String token) { this.token = token; }

    public String getUsername() { return username; }
    public void setUsername(String username) { this.username = username; }

    public String getEmail() { return email; }
    public void setEmail(String email) { this.email = email; }

    public String getRole() { return role; }
    public void setRole(String role) { this.role = role; }

    public String getFullName() { return fullName; }
    public void setFullName(String fullName) { this.fullName = fullName; }

    public String getCollege() { return college; }
    public void setCollege(String college) { this.college = college; }

    public String getCourse() { return course; }
    public void setCourse(String course) { this.course = course; }

    public static Builder builder() { return new Builder(); }

    public static class Builder {
        private String token;
        private String username;
        private String email;
        private String role;
        private String fullName;
        private String college;
        private String course;

        public Builder token(String token) { this.token = token; return this; }
        public Builder username(String username) { this.username = username; return this; }
        public Builder email(String email) { this.email = email; return this; }
        public Builder role(String role) { this.role = role; return this; }
        public Builder fullName(String fullName) { this.fullName = fullName; return this; }
        public Builder college(String college) { this.college = college; return this; }
        public Builder course(String course) { this.course = course; return this; }

        public AuthResponse build() {
            return new AuthResponse(token, username, email, role, fullName, college, course);
        }
    }
}
