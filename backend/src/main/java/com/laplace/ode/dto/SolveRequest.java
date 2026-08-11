package com.laplace.ode.dto;

public class SolveRequest {
    private String equation;
    private Double y0;
    private Double dy0;
    private Double d2y0;
    private String variable;

    public SolveRequest() {}

    public SolveRequest(String equation, Double y0, Double dy0, Double d2y0, String variable) {
        this.equation = equation;
        this.y0 = y0;
        this.dy0 = dy0;
        this.d2y0 = d2y0;
        this.variable = variable;
    }

    public String getEquation() { return equation; }
    public void setEquation(String equation) { this.equation = equation; }

    public Double getY0() { return y0; }
    public void setY0(Double y0) { this.y0 = y0; }

    public Double getDy0() { return dy0; }
    public void setDy0(Double dy0) { this.dy0 = dy0; }

    public Double getD2y0() { return d2y0; }
    public void setD2y0(Double d2y0) { this.d2y0 = d2y0; }

    public String getVariable() { return variable; }
    public void setVariable(String variable) { this.variable = variable; }

    public static Builder builder() { return new Builder(); }

    public static class Builder {
        private String equation;
        private Double y0;
        private Double dy0;
        private Double d2y0;
        private String variable;

        public Builder equation(String equation) { this.equation = equation; return this; }
        public Builder y0(Double y0) { this.y0 = y0; return this; }
        public Builder dy0(Double dy0) { this.dy0 = dy0; return this; }
        public Builder d2y0(Double d2y0) { this.d2y0 = d2y0; return this; }
        public Builder variable(String variable) { this.variable = variable; return this; }

        public SolveRequest build() {
            return new SolveRequest(equation, y0, dy0, d2y0, variable);
        }
    }
}
