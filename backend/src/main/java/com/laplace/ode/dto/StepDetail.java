package com.laplace.ode.dto;

public class StepDetail {
    private Integer stepNumber;
    private String stepTitle;
    private String latex;
    private String explanation;
    private String propertyUsed;

    public StepDetail() {}

    public StepDetail(Integer stepNumber, String stepTitle, String latex, String explanation, String propertyUsed) {
        this.stepNumber = stepNumber;
        this.stepTitle = stepTitle;
        this.latex = latex;
        this.explanation = explanation;
        this.propertyUsed = propertyUsed;
    }

    public Integer getStepNumber() { return stepNumber; }
    public void setStepNumber(Integer stepNumber) { this.stepNumber = stepNumber; }

    public String getStepTitle() { return stepTitle; }
    public void setStepTitle(String stepTitle) { this.stepTitle = stepTitle; }

    public String getLatex() { return latex; }
    public void setLatex(String latex) { this.latex = latex; }

    public String getExplanation() { return explanation; }
    public void setExplanation(String explanation) { this.explanation = explanation; }

    public String getPropertyUsed() { return propertyUsed; }
    public void setPropertyUsed(String propertyUsed) { this.propertyUsed = propertyUsed; }

    public static Builder builder() { return new Builder(); }

    public static class Builder {
        private Integer stepNumber;
        private String stepTitle;
        private String latex;
        private String explanation;
        private String propertyUsed;

        public Builder stepNumber(Integer stepNumber) { this.stepNumber = stepNumber; return this; }
        public Builder stepTitle(String stepTitle) { this.stepTitle = stepTitle; return this; }
        public Builder latex(String latex) { this.latex = latex; return this; }
        public Builder explanation(String explanation) { this.explanation = explanation; return this; }
        public Builder propertyUsed(String propertyUsed) { this.propertyUsed = propertyUsed; return this; }

        public StepDetail build() {
            return new StepDetail(stepNumber, stepTitle, latex, explanation, propertyUsed);
        }
    }
}
