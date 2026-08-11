package com.laplace.ode.dto;

public class RegisterRequest {
    private String username;
    private String email;
    private String password;
    private String fullName;
    private String college;
    private String course;

    public RegisterRequest() {}

    public RegisterRequest(String username, String email, String password, String fullName, String college, String course) {
        this.username = username;
        this.email = email;
        this.password = password;
        this.fullName = fullName;
        this.college = college;
        this.course = course;
    }

    public String getUsername() { return username; }
    public void setUsername(String username) { this.username = username; }

    public String getEmail() { return email; }
    public void setEmail(String email) { this.email = email; }

    public String getPassword() { return password; }
    public void setPassword(String password) { this.password = password; }

    public String getFullName() { return fullName; }
    public void setFullName(String fullName) { this.fullName = fullName; }

    public String getCollege() { return college; }
    public void setCollege(String college) { this.college = college; }

    public String getCourse() { return course; }
    public void setCourse(String course) { this.course = course; }
}
