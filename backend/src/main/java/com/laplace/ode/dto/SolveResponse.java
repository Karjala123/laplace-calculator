package com.laplace.ode.dto;

import java.util.List;
import java.util.Map;

public class SolveResponse {
    private String originalEquation;
    private String initialConditionsLatex;
    private String finalSolutionLatex;
    private String yAlgebraicLatex;
    private String initialValueTheoremResult;
    private String finalValueTheoremResult;
    private List<StepDetail> steps;
    private Map<String, Object> plotPoints;
    private String aiExplanation;

    public SolveResponse() {}

    public SolveResponse(String originalEquation, String initialConditionsLatex, String finalSolutionLatex,
                         String yAlgebraicLatex, String initialValueTheoremResult, String finalValueTheoremResult,
                         List<StepDetail> steps, Map<String, Object> plotPoints, String aiExplanation) {
        this.originalEquation = originalEquation;
        this.initialConditionsLatex = initialConditionsLatex;
        this.finalSolutionLatex = finalSolutionLatex;
        this.yAlgebraicLatex = yAlgebraicLatex;
        this.initialValueTheoremResult = initialValueTheoremResult;
        this.finalValueTheoremResult = finalValueTheoremResult;
        this.steps = steps;
        this.plotPoints = plotPoints;
        this.aiExplanation = aiExplanation;
    }

    public String getOriginalEquation() { return originalEquation; }
    public void setOriginalEquation(String originalEquation) { this.originalEquation = originalEquation; }

    public String getInitialConditionsLatex() { return initialConditionsLatex; }
    public void setInitialConditionsLatex(String initialConditionsLatex) { this.initialConditionsLatex = initialConditionsLatex; }

    public String getFinalSolutionLatex() { return finalSolutionLatex; }
    public void setFinalSolutionLatex(String finalSolutionLatex) { this.finalSolutionLatex = finalSolutionLatex; }

    public String getyAlgebraicLatex() { return yAlgebraicLatex; }
    public void setyAlgebraicLatex(String yAlgebraicLatex) { this.yAlgebraicLatex = yAlgebraicLatex; }

    public String getInitialValueTheoremResult() { return initialValueTheoremResult; }
    public void setInitialValueTheoremResult(String initialValueTheoremResult) { this.initialValueTheoremResult = initialValueTheoremResult; }

    public String getFinalValueTheoremResult() { return finalValueTheoremResult; }
    public void setFinalValueTheoremResult(String finalValueTheoremResult) { this.finalValueTheoremResult = finalValueTheoremResult; }

    public List<StepDetail> getSteps() { return steps; }
    public void setSteps(List<StepDetail> steps) { this.steps = steps; }

    public Map<String, Object> getPlotPoints() { return plotPoints; }
    public void setPlotPoints(Map<String, Object> plotPoints) { this.plotPoints = plotPoints; }

    public String getAiExplanation() { return aiExplanation; }
    public void setAiExplanation(String aiExplanation) { this.aiExplanation = aiExplanation; }

    public static Builder builder() { return new Builder(); }

    public static class Builder {
        private String originalEquation;
        private String initialConditionsLatex;
        private String finalSolutionLatex;
        private String yAlgebraicLatex;
        private String initialValueTheoremResult;
        private String finalValueTheoremResult;
        private List<StepDetail> steps;
        private Map<String, Object> plotPoints;
        private String aiExplanation;

        public Builder originalEquation(String originalEquation) { this.originalEquation = originalEquation; return this; }
        public Builder initialConditionsLatex(String initialConditionsLatex) { this.initialConditionsLatex = initialConditionsLatex; return this; }
        public Builder finalSolutionLatex(String finalSolutionLatex) { this.finalSolutionLatex = finalSolutionLatex; return this; }
        public Builder yAlgebraicLatex(String yAlgebraicLatex) { this.yAlgebraicLatex = yAlgebraicLatex; return this; }
        public Builder initialValueTheoremResult(String initialValueTheoremResult) { this.initialValueTheoremResult = initialValueTheoremResult; return this; }
        public Builder finalValueTheoremResult(String finalValueTheoremResult) { this.finalValueTheoremResult = finalValueTheoremResult; return this; }
        public Builder steps(List<StepDetail> steps) { this.steps = steps; return this; }
        public Builder plotPoints(Map<String, Object> plotPoints) { this.plotPoints = plotPoints; return this; }
        public Builder aiExplanation(String aiExplanation) { this.aiExplanation = aiExplanation; return this; }

        public SolveResponse build() {
            return new SolveResponse(originalEquation, initialConditionsLatex, finalSolutionLatex,
                    yAlgebraicLatex, initialValueTheoremResult, finalValueTheoremResult, steps, plotPoints, aiExplanation);
        }
    }
}
