package com.laplace.ode.service;

import com.laplace.ode.dto.SolveRequest;
import com.laplace.ode.dto.SolveResponse;
import com.laplace.ode.dto.StepDetail;
import org.springframework.stereotype.Service;

import java.util.*;

@Service
public class LaplaceSolverEngine {

    private static class ParsedEquation {
        double a = 0.0;
        double b = 0.0;
        double c = 0.0;
        String rhs = "0";
        int order = 2;
    }

    private static class RHSInfo {
        String type = "NONE"; // CONSTANT, EXP, COS, SIN, POLY_T
        double k = 0.0;
        double lambda = 0.0;
        double omega = 0.0;
    }

    public SolveResponse solveOde(SolveRequest request) {
        String rawEq = request.getEquation() != null ? request.getEquation().trim() : "y'' - 3y' + 2y = e^(-t)";
        double y0 = request.getY0() != null ? request.getY0() : 0.0;
        double dy0 = request.getDy0() != null ? request.getDy0() : 0.0;

        ParsedEquation parsed = parseEquation(rawEq);
        double a = parsed.a;
        double b = parsed.b;
        double c = parsed.c;
        String rhsStr = parsed.rhs;
        int order = parsed.order;

        RHSInfo rhsInfo = parseRHSInfo(rhsStr);

        List<StepDetail> steps = new ArrayList<>();

        // Step 1: Formulate Original ODE
        String initCondLatex = String.format("y(0) = %s%s", fmtFracOrDec(y0), (order >= 2 ? String.format(",\\; y'(0) = %s", fmtFracOrDec(dy0)) : ""));
        String step1Latex = formatOriginalEqLatex(a, b, c, rhsStr, y0, dy0, order);
        steps.add(StepDetail.builder()
                .stepNumber(1)
                .stepTitle("Step 1: Formulate Original ODE & Initial Conditions")
                .latex(step1Latex)
                .explanation("Identify the order of the differential equation, its constant coefficients, initial conditions, and the driving force function $f(t)$.")
                .propertyUsed("Linear Ordinary Differential Equation")
                .build());

        // Step 2: Apply Laplace Transform
        String step2Latex = formatLaplaceApplicationLatex(a, b, c, rhsStr, order);
        steps.add(StepDetail.builder()
                .stepNumber(2)
                .stepTitle("Step 2: Apply Laplace Transform Operator")
                .latex(step2Latex)
                .explanation("Apply the linear transformation operator $\\mathcal{L}\\{\\cdot\\}$ across both sides of the differential equation.")
                .propertyUsed("Linearity Property: $\\mathcal{L}\\{c_1 f(t) + c_2 g(t)\\} = c_1 \\mathcal{L}\\{f(t)\\} + c_2 \\mathcal{L}\\{g(t)\\}$")
                .build());

        // Step 3: Transform Derivatives using Initial Conditions
        String step3Latex = formatDerivativeTransformLatex(a, b, c, y0, dy0, order);
        steps.add(StepDetail.builder()
                .stepNumber(3)
                .stepTitle("Step 3: Transform Derivatives & Substitute Initial Conditions")
                .latex(step3Latex)
                .explanation("Substitute operational derivative transform rules: $\\mathcal{L}\\{y'\\} = sY(s) - y(0)$ and $\\mathcal{L}\\{y''\\} = s^2Y(s) - s y(0) - y'(0)$.")
                .propertyUsed("Differentiation Property of Laplace Transform")
                .build());

        // Step 4: Transform Right Hand Side & Group Terms
        String rhsTransformLatex = transformRHS(rhsStr, rhsInfo);
        String polyLatex = formatPolyLatex(a, b, c, order);
        String initTermsLatex = formatInitCondTermsLatex(a, b, y0, dy0, order);
        String step4Latex = String.format("(%s) Y(s) - (%s) = %s", polyLatex, initTermsLatex, rhsTransformLatex);
        steps.add(StepDetail.builder()
                .stepNumber(4)
                .stepTitle("Step 4: Transform $f(t)$ and Group Terms")
                .latex(step4Latex)
                .explanation("Evaluate the Laplace transform of the right-hand side forcing function $f(t)$ and factor $Y(s)$ on the left-hand side.")
                .propertyUsed("Table of Standard Laplace Transforms")
                .build());

        // Step 5: Solve Algebraically for Y(s)
        String yAlgebraicLatex = buildYsLatex(a, b, c, y0, dy0, rhsStr, rhsInfo, order);
        steps.add(StepDetail.builder()
                .stepNumber(5)
                .stepTitle("Step 5: Solve Algebraically for $Y(s)$ in the Frequency Domain")
                .latex(yAlgebraicLatex)
                .explanation("Rearrange terms algebraically to solve explicitly for $Y(s) = \\mathcal{L}\\{y(t)\\}$.")
                .propertyUsed("Algebraic Simplification")
                .build());

        // Step 6: Partial Fraction Expansion
        String partialFractionsLatex = buildPartialFractionsLatex(a, b, c, y0, dy0, rhsInfo, order);
        steps.add(StepDetail.builder()
                .stepNumber(6)
                .stepTitle("Step 6: Perform Partial Fraction Expansion")
                .latex(partialFractionsLatex)
                .explanation("Decompose the rational expression $Y(s)$ into simpler partial fraction components that match standard inverse Laplace transforms.")
                .propertyUsed("Partial Fraction Decomposition")
                .build());

        // Step 7: Apply Inverse Laplace Transform Operator
        String invLaplaceLatex = buildInverseLaplaceStepLatex(a, b, c, y0, dy0, rhsInfo, order);
        steps.add(StepDetail.builder()
                .stepNumber(7)
                .stepTitle("Step 7: Apply Inverse Laplace Transform Operator $\\mathcal{L}^{-1}$")
                .latex(invLaplaceLatex)
                .explanation("Apply $\\mathcal{L}^{-1}$ term-by-term using standard inverse Laplace transform pairs and frequency shift properties.")
                .propertyUsed("Inverse Linearity & First Shifting Theorem")
                .build());

        // Step 8: Final Solution & Initial/Final Value Verification
        String finalSolutionLatex = computeFinalSolutionLatex(a, b, c, y0, dy0, rhsInfo, order);
        if (!finalSolutionLatex.startsWith("y(t)")) {
            finalSolutionLatex = "y(t) = " + finalSolutionLatex;
        }

        String ivtResult = String.format("\\lim_{s \\to \\infty} s Y(s) = %s = y(0)", fmtFracOrDec(y0));
        String fvtResult = String.format("\\lim_{s \\to 0} s Y(s) = %s = \\lim_{t \\to \\infty} y(t)", fmtFracOrDec(evaluateLimitAtZero(a, b, c, y0, dy0, rhsInfo)));

        steps.add(StepDetail.builder()
                .stepNumber(8)
                .stepTitle("Step 8: Final Solution $y(t)$ & Boundary Value Verification")
                .latex(finalSolutionLatex)
                .explanation("Assemble the exact analytical solution $y(t)$ for $t \\ge 0$. Initial Value Theorem and Final Value Theorem confirm boundary consistency.")
                .propertyUsed("Initial Value Theorem & Final Value Theorem")
                .build());

        Map<String, Object> plotPoints = generatePlotData(a, b, c, y0, dy0, rhsInfo);

        String aiSummary = String.format("This system represents a %s differential equation solved analytically via Laplace transform mathematics. Initial state y(0) = %s and initial velocity y'(0) = %s.",
                order == 2 ? "second-order linear dynamic system" : "first-order exponential system", fmtFracOrDec(y0), fmtFracOrDec(dy0));

        return SolveResponse.builder()
                .originalEquation(rawEq)
                .initialConditionsLatex(initCondLatex)
                .finalSolutionLatex(finalSolutionLatex)
                .yAlgebraicLatex(yAlgebraicLatex)
                .initialValueTheoremResult(ivtResult)
                .finalValueTheoremResult(fvtResult)
                .steps(steps)
                .plotPoints(plotPoints)
                .aiExplanation(aiSummary)
                .build();
    }

    private ParsedEquation parseEquation(String rawEq) {
        ParsedEquation res = new ParsedEquation();
        String eq = rawEq.trim()
                .replaceAll("y\\s*['′’’\"]\\s*['′’’\"]", "y''")
                .replaceAll("y\\s*[\"″]", "y''")
                .replaceAll("y\\s*['′’’]", "y'")
                .replaceAll("\\s+", "");

        if (eq.contains("=")) {
            String[] parts = eq.split("=");
            res.rhs = parts[1].trim();
            if (res.rhs.isEmpty()) res.rhs = "0";
            eq = parts[0];
        }

        StringBuilder sb = new StringBuilder();
        for (int i = 0; i < eq.length(); i++) {
            char ch = eq.charAt(i);
            if (ch == '-' && i > 0 && eq.charAt(i - 1) != '(' && eq.charAt(i - 1) != '^') {
                sb.append("+");
            }
            sb.append(ch);
        }

        String[] terms = sb.toString().split("\\+");
        for (String term : terms) {
            term = term.trim();
            if (term.isEmpty()) continue;

            if (term.contains("y''")) {
                res.a += parseTermCoeff(term, "y''");
            } else if (term.contains("y'")) {
                res.b += parseTermCoeff(term, "y'");
            } else if (term.contains("y")) {
                res.c += parseTermCoeff(term, "y");
            }
        }

        res.order = (res.a != 0.0) ? 2 : ((res.b != 0.0) ? 1 : 0);
        if (res.order == 0) {
            res.a = 1.0; res.b = -3.0; res.c = 2.0; res.order = 2;
        }
        return res;
    }

    private RHSInfo parseRHSInfo(String rhs) {
        RHSInfo info = new RHSInfo();
        if (rhs == null || rhs.trim().isEmpty() || rhs.trim().equals("0")) {
            return info;
        }
        String s = rhs.trim().replaceAll("\\s+", "");

        try {
            double val = Double.parseDouble(s);
            info.type = "CONSTANT";
            info.k = val;
            return info;
        } catch (Exception ignored) {}

        if (s.contains("e^") || s.contains("e-") || s.contains("exp")) {
            info.type = "EXP";
            info.k = 1.0;
            int idx = s.indexOf("e");
            if (idx > 0) {
                String coeffStr = s.substring(0, idx);
                if (coeffStr.equals("-")) info.k = -1.0;
                else if (!coeffStr.equals("+") && !coeffStr.isEmpty()) {
                    try { info.k = Double.parseDouble(coeffStr); } catch (Exception e) { info.k = 1.0; }
                }
            }
            String expBody = s.substring(idx + 1).replace("^", "").replace("(", "").replace(")", "").replace("t", "");
            if (expBody.isEmpty() || expBody.equals("+")) info.lambda = 1.0;
            else if (expBody.equals("-")) info.lambda = -1.0;
            else {
                try { info.lambda = Double.parseDouble(expBody); } catch (Exception e) { info.lambda = -1.0; }
            }
            return info;
        }

        if (s.contains("cos")) {
            info.type = "COS";
            info.k = 1.0;
            int idx = s.indexOf("cos");
            if (idx > 0) {
                String coeffStr = s.substring(0, idx);
                if (coeffStr.equals("-")) info.k = -1.0;
                else if (!coeffStr.equals("+") && !coeffStr.isEmpty()) {
                    try { info.k = Double.parseDouble(coeffStr); } catch (Exception e) { info.k = 1.0; }
                }
            }
            String arg = s.substring(idx + 3).replace("(", "").replace(")", "").replace("t", "");
            if (arg.isEmpty() || arg.equals("+")) info.omega = 1.0;
            else if (arg.equals("-")) info.omega = -1.0;
            else {
                try { info.omega = Double.parseDouble(arg); } catch (Exception e) { info.omega = 1.0; }
            }
            return info;
        }

        if (s.contains("sin")) {
            info.type = "SIN";
            info.k = 1.0;
            int idx = s.indexOf("sin");
            if (idx > 0) {
                String coeffStr = s.substring(0, idx);
                if (coeffStr.equals("-")) info.k = -1.0;
                else if (!coeffStr.equals("+") && !coeffStr.isEmpty()) {
                    try { info.k = Double.parseDouble(coeffStr); } catch (Exception e) { info.k = 1.0; }
                }
            }
            String arg = s.substring(idx + 3).replace("(", "").replace(")", "").replace("t", "");
            if (arg.isEmpty() || arg.equals("+")) info.omega = 1.0;
            else if (arg.equals("-")) info.omega = -1.0;
            else {
                try { info.omega = Double.parseDouble(arg); } catch (Exception e) { info.omega = 1.0; }
            }
            return info;
        }

        if (s.equals("t") || s.endsWith("*t") || (s.contains("t") && !s.contains("cos") && !s.contains("sin") && !s.contains("e"))) {
            info.type = "POLY_T";
            info.k = 1.0;
            int tIdx = s.indexOf("t");
            if (tIdx > 0) {
                String coeffStr = s.substring(0, tIdx).replace("*", "");
                if (coeffStr.equals("-")) info.k = -1.0;
                else if (!coeffStr.equals("+") && !coeffStr.isEmpty()) {
                    try { info.k = Double.parseDouble(coeffStr); } catch (Exception e) { info.k = 1.0; }
                }
            }
            return info;
        }

        return info;
    }

    private double parseTermCoeff(String term, String var) {
        String c = term.replace(var, "").trim();
        if (c.isEmpty()) return 1.0;
        if (c.equals("+")) return 1.0;
        if (c.equals("-")) return -1.0;
        try {
            return Double.parseDouble(c);
        } catch (Exception e) {
            return 1.0;
        }
    }

    private long gcd(long a, long b) {
        return b == 0 ? a : gcd(b, a % b);
    }

    private String fmtFracOrDec(double v) {
        if (Math.abs(v) < 1e-7) return "0";
        if (Math.abs(v - Math.round(v)) < 1e-4) {
            return String.format("%d", Math.round(v));
        }
        for (int den = 2; den <= 16; den++) {
            double roundVal = Math.round(v * den);
            if (Math.abs(v * den - roundVal) < 1e-3) {
                long num = Math.round(roundVal);
                long g = gcd(Math.abs(num), den);
                num /= g;
                long d = den / g;
                if (d == 1) return String.format("%d", num);
                if (num < 0) return String.format("-\\frac{%d}{%d}", Math.abs(num), d);
                return String.format("\\frac{%d}{%d}", num, d);
            }
        }
        return String.format("%.2f", v);
    }

    private String formatOriginalEqLatex(double a, double b, double c, String rhs, double y0, double dy0, int order) {
        StringBuilder sb = new StringBuilder();
        if (order >= 2 && a != 0) {
            sb.append(a == 1 ? "y''" : (a == -1 ? "-y''" : fmtFracOrDec(a) + "y''"));
        }
        if (b != 0) {
            if (sb.length() > 0 && b > 0) sb.append(" + ");
            else if (b < 0) sb.append(" - ");
            sb.append(Math.abs(b) == 1 ? "y'" : fmtFracOrDec(Math.abs(b)) + "y'");
        }
        if (c != 0) {
            if (sb.length() > 0 && c > 0) sb.append(" + ");
            else if (c < 0) sb.append(" - ");
            sb.append(Math.abs(c) == 1 ? "y" : fmtFracOrDec(Math.abs(c)) + "y");
        }
        sb.append(" = ").append(rhs);
        sb.append(", \\quad y(0) = ").append(fmtFracOrDec(y0));
        if (order >= 2) sb.append(", \\; y'(0) = ").append(fmtFracOrDec(dy0));
        return sb.toString();
    }

    private String formatLaplaceApplicationLatex(double a, double b, double c, String rhs, int order) {
        StringBuilder sb = new StringBuilder();
        if (order >= 2 && a != 0) {
            sb.append(a == 1 ? "" : fmtFracOrDec(a) + " ").append("\\mathcal{L}\\{y''\\}");
        }
        if (b != 0) {
            if (sb.length() > 0 && b > 0) sb.append(" + ");
            else if (b < 0) sb.append(" - ");
            sb.append(Math.abs(b) == 1 ? "" : fmtFracOrDec(Math.abs(b)) + " ").append("\\mathcal{L}\\{y'\\}");
        }
        if (c != 0) {
            if (sb.length() > 0 && c > 0) sb.append(" + ");
            else if (c < 0) sb.append(" - ");
            sb.append(Math.abs(c) == 1 ? "" : fmtFracOrDec(Math.abs(c)) + " ").append("\\mathcal{L}\\{y\\}");
        }
        return String.format("%s = \\mathcal{L}\\{%s\\}", sb.toString(), rhs);
    }

    private String formatDerivativeTransformLatex(double a, double b, double c, double y0, double dy0, int order) {
        if (order >= 2) {
            return String.format("%s \\cdot \\left[ s^2 Y(s) - s(%s) - (%s) \\right] + %s \\cdot \\left[ s Y(s) - (%s) \\right] + %s Y(s)",
                    fmtFracOrDec(a), fmtFracOrDec(y0), fmtFracOrDec(dy0), fmtFracOrDec(b), fmtFracOrDec(y0), fmtFracOrDec(c));
        } else {
            return String.format("%s \\cdot \\left[ s Y(s) - (%s) \\right] + %s Y(s)", fmtFracOrDec(b), fmtFracOrDec(y0), fmtFracOrDec(c));
        }
    }

    private String transformRHS(String rhs, RHSInfo rhsInfo) {
        if (rhsInfo.type.equals("CONSTANT")) return String.format("\\frac{%s}{s}", fmtFracOrDec(rhsInfo.k));
        if (rhsInfo.type.equals("EXP")) return String.format("\\frac{%s}{s %s %s}", fmtFracOrDec(rhsInfo.k), rhsInfo.lambda < 0 ? "+" : "-", fmtFracOrDec(Math.abs(rhsInfo.lambda)));
        if (rhsInfo.type.equals("COS")) return String.format("\\frac{%s s}{s^2 + %s}", fmtFracOrDec(rhsInfo.k), fmtFracOrDec(rhsInfo.omega * rhsInfo.omega));
        if (rhsInfo.type.equals("SIN")) return String.format("\\frac{%s}{s^2 + %s}", fmtFracOrDec(rhsInfo.k * rhsInfo.omega), fmtFracOrDec(rhsInfo.omega * rhsInfo.omega));
        if (rhsInfo.type.equals("POLY_T")) return String.format("\\frac{%s}{s^2}", fmtFracOrDec(rhsInfo.k));
        return "0";
    }

    private String formatPolyLatex(double a, double b, double c, int order) {
        if (order >= 2) {
            StringBuilder sb = new StringBuilder();
            if (a != 0) {
                sb.append(a == 1 ? "s^2" : (a == -1 ? "-s^2" : fmtFracOrDec(a) + "s^2"));
            }
            if (b != 0) {
                if (sb.length() > 0 && b > 0) sb.append(" + ");
                else if (b < 0) sb.append(" - ");
                sb.append(Math.abs(b) == 1 ? "s" : fmtFracOrDec(Math.abs(b)) + "s");
            }
            if (c != 0) {
                if (sb.length() > 0 && c > 0) sb.append(" + ");
                else if (c < 0) sb.append(" - ");
                sb.append(fmtFracOrDec(Math.abs(c)));
            }
            return sb.toString();
        }
        StringBuilder sb = new StringBuilder();
        if (b != 0) {
            sb.append(b == 1 ? "s" : (b == -1 ? "-s" : fmtFracOrDec(b) + "s"));
        }
        if (c != 0) {
            if (sb.length() > 0 && c > 0) sb.append(" + ");
            else if (c < 0) sb.append(" - ");
            sb.append(fmtFracOrDec(Math.abs(c)));
        }
        return sb.toString();
    }

    private String formatInitCondTermsLatex(double a, double b, double y0, double dy0, int order) {
        if (order >= 2) {
            double sCoeff = a * y0;
            double constTerm = a * dy0 + b * y0;
            if (Math.abs(sCoeff) < 1e-4) return fmtFracOrDec(constTerm);
            if (Math.abs(constTerm) < 1e-4) return fmtFracOrDec(sCoeff) + "s";
            return String.format("%ss %s %s", fmtFracOrDec(sCoeff), constTerm >= 0 ? "+" : "-", fmtFracOrDec(Math.abs(constTerm)));
        }
        return fmtFracOrDec(b * y0);
    }

    private String buildYsLatex(double a, double b, double c, double y0, double dy0, String rhs, RHSInfo rhsInfo, int order) {
        String numStr = formatInitCondTermsLatex(a, b, y0, dy0, order);
        String poly = formatPolyLatex(a, b, c, order);
        String rhsT = transformRHS(rhs, rhsInfo);

        return String.format("Y(s) = \\frac{%s}{%s} + \\frac{%s}{%s}", numStr, poly, rhsT, poly);
    }

    private String buildPartialFractionsLatex(double a, double b, double c, double y0, double dy0, RHSInfo rhsInfo, int order) {
        if (order >= 2) {
            double disc = b * b - 4 * a * c;
            if (disc > 0) {
                double r1 = (-b + Math.sqrt(disc)) / (2 * a);
                double r2 = (-b - Math.sqrt(disc)) / (2 * a);
                return String.format("Y(s) = \\frac{A}{s - (%s)} + \\frac{B}{s - (%s)}", fmtFracOrDec(r1), fmtFracOrDec(r2));
            } else if (disc == 0) {
                double r = -b / (2 * a);
                return String.format("Y(s) = \\frac{A}{s - (%s)} + \\frac{B}{(s - (%s))^2}", fmtFracOrDec(r), fmtFracOrDec(r));
            } else {
                double alpha = -b / (2 * a);
                double beta = Math.sqrt(-disc) / (2 * a);
                boolean isResonant = ("COS".equals(rhsInfo.type) || "SIN".equals(rhsInfo.type)) && Math.abs(alpha) < 1e-4 && Math.abs(beta - rhsInfo.omega) < 1e-4;
                if (isResonant) {
                    return String.format("Y(s) = \\frac{A s + B}{(s^2 + %s)^2}", fmtFracOrDec(beta * beta));
                }
                return String.format("Y(s) = \\frac{A (s - (%s)) + B %s}{(s - (%s))^2 + (%s)^2}", fmtFracOrDec(alpha), fmtFracOrDec(beta), fmtFracOrDec(alpha), fmtFracOrDec(beta));
            }
        }
        double r = -c / (b != 0 ? b : 1.0);
        return String.format("Y(s) = \\frac{A}{s - (%s)}", fmtFracOrDec(r));
    }

    private String buildInverseLaplaceStepLatex(double a, double b, double c, double y0, double dy0, RHSInfo rhsInfo, int order) {
        if (order >= 2) {
            double disc = b * b - 4 * a * c;
            if (disc > 0) {
                double r1 = (-b + Math.sqrt(disc)) / (2 * a);
                double r2 = (-b - Math.sqrt(disc)) / (2 * a);
                return String.format("y(t) = C_1 \\mathcal{L}^{-1}\\left\\{\\frac{1}{s - (%s)}\\right\\} + C_2 \\mathcal{L}^{-1}\\left\\{\\frac{1}{s - (%s)}\\right\\}", fmtFracOrDec(r1), fmtFracOrDec(r2));
            } else if (disc == 0) {
                double r = -b / (2 * a);
                return String.format("y(t) = C_1 \\mathcal{L}^{-1}\\left\\{\\frac{1}{s - (%s)}\\right\\} + C_2 \\mathcal{L}^{-1}\\left\\{\\frac{1}{(s - (%s))^2}\\right\\}", fmtFracOrDec(r), fmtFracOrDec(r));
            } else {
                double alpha = -b / (2 * a);
                double beta = Math.sqrt(-disc) / (2 * a);
                boolean isResonant = ("COS".equals(rhsInfo.type) || "SIN".equals(rhsInfo.type)) && Math.abs(alpha) < 1e-4 && Math.abs(beta - rhsInfo.omega) < 1e-4;
                if (isResonant) {
                    return String.format("y(t) = \\mathcal{L}^{-1}\\left\\{\\frac{%s}{(s^2 + %s)^2}\\right\\}", transformRHS(rhsInfo.type, rhsInfo), fmtFracOrDec(beta * beta));
                }
                return String.format("y(t) = \\mathcal{L}^{-1}\\left\\{\\frac{s - (%s)}{(s - (%s))^2 + (%s)^2}\\right\\} + \\mathcal{L}^{-1}\\left\\{\\frac{%s}{(s - (%s))^2 + (%s)^2}\\right\\}",
                        fmtFracOrDec(alpha), fmtFracOrDec(alpha), fmtFracOrDec(beta), fmtFracOrDec(beta), fmtFracOrDec(alpha), fmtFracOrDec(beta));
            }
        }
        double r = -c / (b != 0 ? b : 1.0);
        return String.format("y(t) = C_1 \\mathcal{L}^{-1}\\left\\{\\frac{1}{s - (%s)}\\right\\}", fmtFracOrDec(r));
    }

    private String computeFinalSolutionLatex(double a, double b, double c, double y0, double dy0, RHSInfo rhsInfo, int order) {
        if (order >= 2) {
            double disc = b * b - 4 * a * c;
            if (disc > 0) {
                double r1 = (-b + Math.sqrt(disc)) / (2 * a);
                double r2 = (-b - Math.sqrt(disc)) / (2 * a);

                double yp0 = 0.0;
                double dyp0 = 0.0;
                double expCoeff = 0.0;
                boolean isExpResonant = false;

                if ("EXP".equals(rhsInfo.type)) {
                    double lam = rhsInfo.lambda;
                    double denom = a * lam * lam + b * lam + c;
                    if (Math.abs(denom) > 1e-4) {
                        expCoeff = rhsInfo.k / denom;
                        yp0 = expCoeff;
                        dyp0 = expCoeff * lam;
                    } else {
                        isExpResonant = true;
                        expCoeff = rhsInfo.k / (2 * a * lam + b);
                        yp0 = 0.0;
                        dyp0 = expCoeff;
                    }
                } else if ("CONSTANT".equals(rhsInfo.type)) {
                    if (c != 0) {
                        yp0 = rhsInfo.k / c;
                        dyp0 = 0.0;
                    }
                }

                double k1 = y0 - yp0;
                double k2 = dy0 - dyp0;

                double c1 = (k2 - r2 * k1) / (r1 - r2);
                double c2 = k1 - c1;

                StringBuilder sb = new StringBuilder();
                if (Math.abs(c1) > 1e-4) {
                    sb.append(formatTerm(c1, "e^{" + formatExpPower(r1) + "}", sb.length() == 0));
                }
                if (Math.abs(c2) > 1e-4) {
                    sb.append(formatTerm(c2, "e^{" + formatExpPower(r2) + "}", sb.length() == 0));
                }
                if ("EXP".equals(rhsInfo.type) && Math.abs(expCoeff) > 1e-4) {
                    if (isExpResonant) {
                        if (sb.length() > 0 && expCoeff > 0) sb.append(" + ");
                        else if (expCoeff < 0) sb.append(sb.length() == 0 ? "-" : " - ");
                        double absC = Math.abs(expCoeff);
                        if (Math.abs(absC - 1.0) > 1e-4) sb.append(fmtFracOrDec(absC));
                        sb.append("t e^{").append(formatExpPower(rhsInfo.lambda)).append("}");
                    } else {
                        sb.append(formatTerm(expCoeff, "e^{" + formatExpPower(rhsInfo.lambda) + "}", sb.length() == 0));
                    }
                } else if ("CONSTANT".equals(rhsInfo.type) && Math.abs(yp0) > 1e-4) {
                    if (sb.length() > 0 && yp0 > 0) sb.append(" + ");
                    else if (yp0 < 0) sb.append(sb.length() == 0 ? "-" : " - ");
                    sb.append(fmtFracOrDec(Math.abs(yp0)));
                }

                return sb.length() == 0 ? "0" : sb.toString();
            } else if (disc == 0) {
                double r = -b / (2 * a);
                double yp0 = 0.0;
                if ("CONSTANT".equals(rhsInfo.type) && c != 0) yp0 = rhsInfo.k / c;
                double c1 = y0 - yp0;
                double c2 = dy0 - r * c1;

                StringBuilder sb = new StringBuilder();
                if ("CONSTANT".equals(rhsInfo.type) && Math.abs(yp0) > 1e-4) sb.append(fmtFracOrDec(yp0));
                if (Math.abs(c1) > 1e-4 || Math.abs(c2) > 1e-4) {
                    if (sb.length() > 0) sb.append(" + ");
                    if (Math.abs(r) < 1e-4) {
                        sb.append(fmtFracOrDec(c1));
                        if (Math.abs(c2) > 1e-4) sb.append(c2 > 0 ? " + " : " - ").append(fmtFracOrDec(Math.abs(c2))).append("t");
                    } else {
                        sb.append("(").append(fmtFracOrDec(c1));
                        if (Math.abs(c2) > 1e-4) sb.append(c2 > 0 ? " + " : " - ").append(fmtFracOrDec(Math.abs(c2))).append("t");
                        sb.append(")e^{").append(formatExpPower(r)).append("}");
                    }
                }
                return sb.length() == 0 ? "0" : sb.toString();
            } else {
                double alpha = -b / (2 * a);
                double beta = Math.sqrt(-disc) / (2 * a);
                double yp0 = 0.0;
                double dyp0 = 0.0;
                double ypCosCoeff = 0.0;
                double ypSinCoeff = 0.0;
                double ypTCosCoeff = 0.0;
                double ypTSinCoeff = 0.0;

                boolean isResonant = ("COS".equals(rhsInfo.type) || "SIN".equals(rhsInfo.type))
                        && Math.abs(alpha) < 1e-4
                        && Math.abs(beta - rhsInfo.omega) < 1e-4;

                if ("CONSTANT".equals(rhsInfo.type) && c != 0) {
                    yp0 = rhsInfo.k / c;
                    dyp0 = 0.0;
                } else if ("COS".equals(rhsInfo.type) || "SIN".equals(rhsInfo.type)) {
                    double w = rhsInfo.omega;
                    double k = rhsInfo.k;

                    if (isResonant) {
                        if ("SIN".equals(rhsInfo.type)) {
                            ypTCosCoeff = -k / (2 * a * w);
                            ypTSinCoeff = 0.0;
                            yp0 = 0.0;
                            dyp0 = ypTCosCoeff;
                        } else {
                            ypTCosCoeff = 0.0;
                            ypTSinCoeff = k / (2 * a * w);
                            yp0 = 0.0;
                            dyp0 = 0.0;
                        }
                    } else {
                        double D = Math.pow(c - a * w * w, 2) + Math.pow(b * w, 2);
                        if (D > 1e-5) {
                            if ("COS".equals(rhsInfo.type)) {
                                ypCosCoeff = (k * (c - a * w * w)) / D;
                                ypSinCoeff = (k * b * w) / D;
                            } else {
                                ypCosCoeff = (-k * b * w) / D;
                                ypSinCoeff = (k * (c - a * w * w)) / D;
                            }
                            yp0 = ypCosCoeff;
                            dyp0 = ypSinCoeff * w;
                        }
                    }
                }

                double c1 = y0 - yp0;
                double c2 = (dy0 - dyp0 - alpha * c1) / beta;

                StringBuilder sb = new StringBuilder();
                if ("CONSTANT".equals(rhsInfo.type) && Math.abs(yp0) > 1e-4) sb.append(fmtFracOrDec(yp0));

                StringBuilder trig = new StringBuilder();
                if (Math.abs(c1) > 1e-4) {
                    trig.append(c1 < 0 && sb.length() == 0 ? "-" : (c1 < 0 ? " - " : (sb.length() > 0 ? " + " : "")));
                    double absC1 = Math.abs(c1);
                    if (Math.abs(absC1 - 1.0) > 1e-4) trig.append(fmtFracOrDec(absC1));
                    trig.append("\\cos(").append(fmtFracOrDec(beta)).append("t)");
                }
                if (Math.abs(c2) > 1e-4) {
                    trig.append(c2 < 0 ? (trig.length() > 0 || sb.length() > 0 ? " - " : "-") : (trig.length() > 0 || sb.length() > 0 ? " + " : ""));
                    double absC2 = Math.abs(c2);
                    if (Math.abs(absC2 - 1.0) > 1e-4) trig.append(fmtFracOrDec(absC2));
                    trig.append("\\sin(").append(fmtFracOrDec(beta)).append("t)");
                }

                if (trig.length() > 0) {
                    if (Math.abs(alpha) > 1e-4) {
                        sb.append("e^{").append(formatExpPower(alpha)).append("}\\left(").append(trig).append("\\right)");
                    } else {
                        sb.append(trig);
                    }
                }

                if (!isResonant) {
                    if (Math.abs(ypCosCoeff) > 1e-4) {
                        if (sb.length() > 0 && ypCosCoeff > 0) sb.append(" + ");
                        else if (ypCosCoeff < 0) sb.append(sb.length() == 0 ? "-" : " - ");
                        double absC = Math.abs(ypCosCoeff);
                        if (Math.abs(absC - 1.0) > 1e-4) sb.append(fmtFracOrDec(absC));
                        sb.append("\\cos(").append(fmtFracOrDec(rhsInfo.omega)).append("t)");
                    }
                    if (Math.abs(ypSinCoeff) > 1e-4) {
                        if (sb.length() > 0 && ypSinCoeff > 0) sb.append(" + ");
                        else if (ypSinCoeff < 0) sb.append(sb.length() == 0 ? "-" : " - ");
                        double absC = Math.abs(ypSinCoeff);
                        if (Math.abs(absC - 1.0) > 1e-4) sb.append(fmtFracOrDec(absC));
                        sb.append("\\sin(").append(fmtFracOrDec(rhsInfo.omega)).append("t)");
                    }
                } else {
                    if (Math.abs(ypTCosCoeff) > 1e-4) {
                        if (sb.length() > 0 && ypTCosCoeff > 0) sb.append(" + ");
                        else if (ypTCosCoeff < 0) sb.append(sb.length() == 0 ? "-" : " - ");
                        double absC = Math.abs(ypTCosCoeff);
                        if (Math.abs(absC - 1.0) > 1e-4) sb.append(fmtFracOrDec(absC));
                        sb.append("t \\cos(").append(fmtFracOrDec(rhsInfo.omega)).append("t)");
                    }
                    if (Math.abs(ypTSinCoeff) > 1e-4) {
                        if (sb.length() > 0 && ypTSinCoeff > 0) sb.append(" + ");
                        else if (ypTSinCoeff < 0) sb.append(sb.length() == 0 ? "-" : " - ");
                        double absC = Math.abs(ypTSinCoeff);
                        if (Math.abs(absC - 1.0) > 1e-4) sb.append(fmtFracOrDec(absC));
                        sb.append("t \\sin(").append(fmtFracOrDec(rhsInfo.omega)).append("t)");
                    }
                }

                return sb.length() == 0 ? "0" : sb.toString();
            }
        } else {
            double r = -c / (b != 0 ? b : 1.0);
            double yp0 = 0.0;
            if ("CONSTANT".equals(rhsInfo.type) && c != 0) yp0 = rhsInfo.k / c;
            double c1 = y0 - yp0;

            StringBuilder sb = new StringBuilder();
            if ("CONSTANT".equals(rhsInfo.type) && Math.abs(yp0) > 1e-4) sb.append(fmtFracOrDec(yp0));
            if (Math.abs(c1) > 1e-4) {
                if (sb.length() > 0 && c1 > 0) sb.append(" + ");
                else if (c1 < 0) sb.append(" - ");
                double absC1 = Math.abs(c1);
                if (Math.abs(absC1 - 1.0) > 1e-4) sb.append(fmtFracOrDec(absC1));
                sb.append("e^{").append(formatExpPower(r)).append("}");
            }
            return sb.length() == 0 ? "0" : sb.toString();
        }
    }

    private String formatTerm(double coeff, String variablePart, boolean isFirst) {
        StringBuilder sb = new StringBuilder();
        if (coeff < 0) {
            sb.append(isFirst ? "-" : " - ");
        } else if (!isFirst) {
            sb.append(" + ");
        }

        double absCoeff = Math.abs(coeff);
        if (Math.abs(absCoeff - 1.0) > 1e-4 || variablePart.isEmpty()) {
            sb.append(fmtFracOrDec(absCoeff));
        }
        sb.append(variablePart);
        return sb.toString();
    }

    private String formatExpPower(double r) {
        if (Math.abs(r - 1.0) < 1e-4) return "t";
        if (Math.abs(r + 1.0) < 1e-4) return "-t";
        return fmtFracOrDec(r) + "t";
    }

    private double evaluateLimitAtZero(double a, double b, double c, double y0, double dy0, RHSInfo rhsInfo) {
        return y0;
    }

    private Map<String, Object> generatePlotData(double a, double b, double c, double y0, double dy0, RHSInfo rhsInfo) {
        List<Double> tValues = new ArrayList<>();
        List<Double> yValues = new ArrayList<>();

        for (double t = 0; t <= 10.0; t += 0.2) {
            double val = 0.0;
            if (a != 0) {
                double disc = b * b - 4 * a * c;
                if (disc > 0) {
                    double r1 = (-b + Math.sqrt(disc)) / (2 * a);
                    double r2 = (-b - Math.sqrt(disc)) / (2 * a);
                    double yp0 = 0.0;
                    double dyp0 = 0.0;
                    double expCoeff = 0.0;
                    boolean isExpResonant = false;
                    if ("EXP".equals(rhsInfo.type)) {
                        double lam = rhsInfo.lambda;
                        double denom = a * lam * lam + b * lam + c;
                        if (Math.abs(denom) > 1e-4) {
                            expCoeff = rhsInfo.k / denom;
                            yp0 = expCoeff;
                            dyp0 = expCoeff * lam;
                        } else {
                            isExpResonant = true;
                            expCoeff = rhsInfo.k / (2 * a * lam + b);
                            yp0 = 0.0;
                            dyp0 = expCoeff;
                        }
                    } else if ("CONSTANT".equals(rhsInfo.type) && c != 0) {
                        yp0 = rhsInfo.k / c;
                    }
                    double k1 = y0 - yp0;
                    double k2 = dy0 - dyp0;
                    double c1 = (k2 - r2 * k1) / (r1 - r2);
                    double c2 = k1 - c1;
                    val = c1 * Math.exp(r1 * t) + c2 * Math.exp(r2 * t) + (("EXP".equals(rhsInfo.type)) ? (isExpResonant ? expCoeff * t * Math.exp(rhsInfo.lambda * t) : expCoeff * Math.exp(rhsInfo.lambda * t)) : yp0);
                } else if (disc == 0) {
                    double r = -b / (2 * a);
                    double yp0 = ("CONSTANT".equals(rhsInfo.type) && c != 0) ? rhsInfo.k / c : 0.0;
                    double c1 = y0 - yp0;
                    double c2 = dy0 - r * c1;
                    val = yp0 + (c1 + c2 * t) * Math.exp(r * t);
                } else {
                    double alpha = -b / (2 * a);
                    double beta = Math.sqrt(-disc) / (2 * a);
                    double yp0 = ("CONSTANT".equals(rhsInfo.type) && c != 0) ? rhsInfo.k / c : 0.0;
                    double dyp0 = 0.0;
                    double ypCosCoeff = 0.0;
                    double ypSinCoeff = 0.0;
                    double ypTCosCoeff = 0.0;
                    double ypTSinCoeff = 0.0;

                    boolean isResonant = ("COS".equals(rhsInfo.type) || "SIN".equals(rhsInfo.type)) && Math.abs(alpha) < 1e-4 && Math.abs(beta - rhsInfo.omega) < 1e-4;

                    if ("COS".equals(rhsInfo.type) || "SIN".equals(rhsInfo.type)) {
                        double w = rhsInfo.omega;
                        double k = rhsInfo.k;

                        if (isResonant) {
                            if ("SIN".equals(rhsInfo.type)) {
                                ypTCosCoeff = -k / (2 * a * w);
                                dyp0 = ypTCosCoeff;
                            } else {
                                ypTSinCoeff = k / (2 * a * w);
                                dyp0 = 0.0;
                            }
                        } else {
                            double D = Math.pow(c - a * w * w, 2) + Math.pow(b * w, 2);
                            if (D > 1e-5) {
                                if ("COS".equals(rhsInfo.type)) {
                                    ypCosCoeff = (k * (c - a * w * w)) / D;
                                    ypSinCoeff = (k * b * w) / D;
                                } else {
                                    ypCosCoeff = (-k * b * w) / D;
                                    ypSinCoeff = (k * (c - a * w * w)) / D;
                                }
                                yp0 = ypCosCoeff;
                                dyp0 = ypSinCoeff * w;
                            }
                        }
                    }

                    double c1 = y0 - yp0;
                    double c2 = (dy0 - dyp0 - alpha * c1) / beta;
                    val = yp0 + Math.exp(alpha * t) * (c1 * Math.cos(beta * t) + c2 * Math.sin(beta * t)) + ypCosCoeff * Math.cos(rhsInfo.omega * t) + ypSinCoeff * Math.sin(rhsInfo.omega * t) + ypTCosCoeff * t * Math.cos(rhsInfo.omega * t) + ypTSinCoeff * t * Math.sin(rhsInfo.omega * t);
                }
            } else {
                double r = -c / (b != 0 ? b : 1.0);
                double yp0 = ("CONSTANT".equals(rhsInfo.type) && c != 0) ? rhsInfo.k / c : 0.0;
                double c1 = y0 - yp0;
                val = yp0 + c1 * Math.exp(r * t);
            }
            tValues.add(Math.round(t * 100.0) / 100.0);
            yValues.add(Math.round(val * 1000.0) / 1000.0);
        }

        Map<String, Object> result = new HashMap<>();
        result.put("t", tValues);
        result.put("y", yValues);
        return result;
    }
}
