package com.laplace.ode.model;

import jakarta.persistence.*;

@Entity
@Table(name = "practice_problems")
public class PracticeProblem {

    @Id
    @GeneratedValue(strategy = GenerationType.IDENTITY)
    private Long id;

    @Column(nullable = false)
    private String title;

    @Column(nullable = false)
    private String difficulty;

    @Column(nullable = false, length = 500)
    private String equationLatex;

    @Column(length = 250)
    private String initialConditions;

    @Column(nullable = false, length = 500)
    private String correctSolutionLatex;

    @Column(columnDefinition = "TEXT")
    private String hint1;

    @Column(columnDefinition = "TEXT")
    private String hint2;

    @Column(columnDefinition = "TEXT")
    private String fullExplanation;

    private Integer pointsReward;

    public PracticeProblem() {}

    public PracticeProblem(Long id, String title, String difficulty, String equationLatex, String initialConditions,
                           String correctSolutionLatex, String hint1, String hint2, String fullExplanation, Integer pointsReward) {
        this.id = id;
        this.title = title;
        this.difficulty = difficulty;
        this.equationLatex = equationLatex;
        this.initialConditions = initialConditions;
        this.correctSolutionLatex = correctSolutionLatex;
        this.hint1 = hint1;
        this.hint2 = hint2;
        this.fullExplanation = fullExplanation;
        this.pointsReward = pointsReward;
    }

    public Long getId() { return id; }
    public void setId(Long id) { this.id = id; }

    public String getTitle() { return title; }
    public void setTitle(String title) { this.title = title; }

    public String getDifficulty() { return difficulty; }
    public void setDifficulty(String difficulty) { this.difficulty = difficulty; }

    public String getEquationLatex() { return equationLatex; }
    public void setEquationLatex(String equationLatex) { this.equationLatex = equationLatex; }

    public String getInitialConditions() { return initialConditions; }
    public void setInitialConditions(String initialConditions) { this.initialConditions = initialConditions; }

    public String getCorrectSolutionLatex() { return correctSolutionLatex; }
    public void setCorrectSolutionLatex(String correctSolutionLatex) { this.correctSolutionLatex = correctSolutionLatex; }

    public String getHint1() { return hint1; }
    public void setHint1(String hint1) { this.hint1 = hint1; }

    public String getHint2() { return hint2; }
    public void setHint2(String hint2) { this.hint2 = hint2; }

    public String getFullExplanation() { return fullExplanation; }
    public void setFullExplanation(String fullExplanation) { this.fullExplanation = fullExplanation; }

    public Integer getPointsReward() { return pointsReward; }
    public void setPointsReward(Integer pointsReward) { this.pointsReward = pointsReward; }

    public static Builder builder() { return new Builder(); }

    public static class Builder {
        private Long id;
        private String title;
        private String difficulty;
        private String equationLatex;
        private String initialConditions;
        private String correctSolutionLatex;
        private String hint1;
        private String hint2;
        private String fullExplanation;
        private Integer pointsReward;

        public Builder id(Long id) { this.id = id; return this; }
        public Builder title(String title) { this.title = title; return this; }
        public Builder difficulty(String difficulty) { this.difficulty = difficulty; return this; }
        public Builder equationLatex(String equationLatex) { this.equationLatex = equationLatex; return this; }
        public Builder initialConditions(String initialConditions) { this.initialConditions = initialConditions; return this; }
        public Builder correctSolutionLatex(String correctSolutionLatex) { this.correctSolutionLatex = correctSolutionLatex; return this; }
        public Builder hint1(String hint1) { this.hint1 = hint1; return this; }
        public Builder hint2(String hint2) { this.hint2 = hint2; return this; }
        public Builder fullExplanation(String fullExplanation) { this.fullExplanation = fullExplanation; return this; }
        public Builder pointsReward(Integer pointsReward) { this.pointsReward = pointsReward; return this; }

        public PracticeProblem build() {
            return new PracticeProblem(id, title, difficulty, equationLatex, initialConditions, correctSolutionLatex, hint1, hint2, fullExplanation, pointsReward);
        }
    }
}
