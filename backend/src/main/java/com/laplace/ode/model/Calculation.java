package com.laplace.ode.model;

import jakarta.persistence.*;
import java.time.LocalDateTime;

@Entity
@Table(name = "calculations")
public class Calculation {

    @Id
    @GeneratedValue(strategy = GenerationType.IDENTITY)
    private Long id;

    @ManyToOne(fetch = FetchType.LAZY)
    @JoinColumn(name = "user_id")
    private User user;

    @Column(nullable = false, length = 500)
    private String equation;

    @Column(length = 250)
    private String initialConditions;

    @Column(columnDefinition = "TEXT")
    private String latexSolution;

    @Column(columnDefinition = "TEXT")
    private String stepsJson;

    private Integer orderOfOde;
    private Boolean favorite = false;
    private Boolean isBookmarked = false;

    @Column(name = "created_at", updatable = false)
    private LocalDateTime createdAt;

    public Calculation() {}

    public Calculation(Long id, User user, String equation, String initialConditions, String latexSolution,
                       String stepsJson, Integer orderOfOde, Boolean favorite, Boolean isBookmarked, LocalDateTime createdAt) {
        this.id = id;
        this.user = user;
        this.equation = equation;
        this.initialConditions = initialConditions;
        this.latexSolution = latexSolution;
        this.stepsJson = stepsJson;
        this.orderOfOde = orderOfOde;
        this.favorite = favorite != null ? favorite : false;
        this.isBookmarked = isBookmarked != null ? isBookmarked : false;
        this.createdAt = createdAt;
    }

    @PrePersist
    protected void onCreate() {
        this.createdAt = LocalDateTime.now();
    }

    public Long getId() { return id; }
    public void setId(Long id) { this.id = id; }

    public User getUser() { return user; }
    public void setUser(User user) { this.user = user; }

    public String getEquation() { return equation; }
    public void setEquation(String equation) { this.equation = equation; }

    public String getInitialConditions() { return initialConditions; }
    public void setInitialConditions(String initialConditions) { this.initialConditions = initialConditions; }

    public String getLatexSolution() { return latexSolution; }
    public void setLatexSolution(String latexSolution) { this.latexSolution = latexSolution; }

    public String getStepsJson() { return stepsJson; }
    public void setStepsJson(String stepsJson) { this.stepsJson = stepsJson; }

    public Integer getOrderOfOde() { return orderOfOde; }
    public void setOrderOfOde(Integer orderOfOde) { this.orderOfOde = orderOfOde; }

    public Boolean getFavorite() { return favorite; }
    public void setFavorite(Boolean favorite) { this.favorite = favorite; }

    public Boolean getIsBookmarked() { return isBookmarked; }
    public void setIsBookmarked(Boolean isBookmarked) { this.isBookmarked = isBookmarked; }

    public LocalDateTime getCreatedAt() { return createdAt; }
    public void setCreatedAt(LocalDateTime createdAt) { this.createdAt = createdAt; }

    public static Builder builder() { return new Builder(); }

    public static class Builder {
        private Long id;
        private User user;
        private String equation;
        private String initialConditions;
        private String latexSolution;
        private String stepsJson;
        private Integer orderOfOde;
        private Boolean favorite = false;
        private Boolean isBookmarked = false;
        private LocalDateTime createdAt;

        public Builder id(Long id) { this.id = id; return this; }
        public Builder user(User user) { this.user = user; return this; }
        public Builder equation(String equation) { this.equation = equation; return this; }
        public Builder initialConditions(String initialConditions) { this.initialConditions = initialConditions; return this; }
        public Builder latexSolution(String latexSolution) { this.latexSolution = latexSolution; return this; }
        public Builder stepsJson(String stepsJson) { this.stepsJson = stepsJson; return this; }
        public Builder orderOfOde(Integer orderOfOde) { this.orderOfOde = orderOfOde; return this; }
        public Builder favorite(Boolean favorite) { this.favorite = favorite; return this; }
        public Builder isBookmarked(Boolean isBookmarked) { this.isBookmarked = isBookmarked; return this; }
        public Builder createdAt(LocalDateTime createdAt) { this.createdAt = createdAt; return this; }

        public Calculation build() {
            return new Calculation(id, user, equation, initialConditions, latexSolution, stepsJson, orderOfOde, favorite, isBookmarked, createdAt);
        }
    }
}
