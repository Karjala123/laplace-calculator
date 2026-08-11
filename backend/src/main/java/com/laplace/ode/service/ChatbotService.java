package com.laplace.ode.service;

import org.springframework.stereotype.Service;
import java.util.*;

@Service
public class ChatbotService {

    public Map<String, Object> getChatResponse(String userQuery) {
        String query = userQuery != null ? userQuery.toLowerCase().trim() : "";

        String title;
        String explanation;
        List<String> derivationSteps = new ArrayList<>();
        String finalLatex;

        if (query.contains("cos") || query.contains("cosine")) {
            title = "Derivation of Laplace Transform of Cosine Wave: L{cos(wt)}";
            explanation = "To derive the transform of cos(wt), we apply the definition integral or Euler's complex exponential representation:";
            derivationSteps.add("Step 1 (Euler Identity): Write cos(wt) as (e^(iwt) + e^(-iwt)) / 2.");
            derivationSteps.add("Step 2 (Apply Definition): L{cos(wt)} = 1/2 [ L{e^(iwt)} + L{e^(-iwt)} ]");
            derivationSteps.add("Step 3 (Evaluate Transforms): L{e^(iwt)} = 1/(s - iw) and L{e^(-iwt)} = 1/(s + iw)");
            derivationSteps.add("Step 4 (Common Denominator): 1/2 [ (s + iw + s - iw) / ((s - iw)(s + iw)) ] = 1/2 [ 2s / (s^2 + w^2) ] = s / (s^2 + w^2)");
            finalLatex = "\\mathcal{L}\\{\\cos(\\omega t)\\} = \\frac{s}{s^2 + \\omega^2} \\quad (\\text{Re}(s) > 0)";

        } else if (query.contains("sin") || query.contains("sine")) {
            title = "Derivation of Laplace Transform of Sine Wave: L{sin(wt)}";
            explanation = "Derivation using integration by parts twice or Euler's identity:";
            derivationSteps.add("Step 1 (Euler Identity): sin(wt) = (e^(iwt) - e^(-iwt)) / (2i).");
            derivationSteps.add("Step 2 (Apply Definition): L{sin(wt)} = 1/(2i) [ 1/(s - iw) - 1/(s + iw) ]");
            derivationSteps.add("Step 3 (Combine Fractions): 1/(2i) [ ((s + iw) - (s - iw)) / (s^2 + w^2) ]");
            derivationSteps.add("Step 4 (Simplify Numerator): 1/(2i) [ 2iw / (s^2 + w^2) ] = w / (s^2 + w^2)");
            finalLatex = "\\mathcal{L}\\{\\sin(\\omega t)\\} = \\frac{\\omega}{s^2 + \\omega^2} \\quad (\\text{Re}(s) > 0)";

        } else if (query.contains("e^{") || query.contains("exp") || query.contains("exponential")) {
            title = "Derivation of Laplace Transform of Exponential Function: L{e^{at}}";
            explanation = "Derivation directly from the fundamental improper integral definition:";
            derivationSteps.add("Step 1 (Integral Definition): L{e^{at}} = integral_0^infinity e^{-st} e^{at} dt");
            derivationSteps.add("Step 2 (Combine Exponents): = integral_0^infinity e^{-(s-a)t} dt");
            derivationSteps.add("Step 3 (Evaluate Antiderivative): = [ -1/(s-a) e^{-(s-a)t} ]_0^infinity");
            derivationSteps.add("Step 4 (Evaluate Limits): For s > a, lim_{t->inf} e^{-(s-a)t} = 0. Upper limit gives 0 - (-1/(s-a)) = 1/(s-a)");
            finalLatex = "\\mathcal{L}\\{e^{at}\\} = \\frac{1}{s - a} \\quad (\\text{Re}(s) > a)";

        } else if (query.contains("derivative") || query.contains("y''") || query.contains("y'")) {
            title = "Derivation of Derivative Property: L{f'(t)} & L{f''(t)}";
            explanation = "Derivation using Integration by Parts (int u dv = uv - int v du):";
            derivationSteps.add("Step 1 (Setup Integral): L{f'(t)} = integral_0^infinity e^{-st} f'(t) dt");
            derivationSteps.add("Step 2 (Integration by Parts): Let u = e^{-st} (du = -s e^{-st} dt) and dv = f'(t)dt (v = f(t)).");
            derivationSteps.add("Step 3 (Evaluate Boundary): [ e^{-st} f(t) ]_0^infinity - integral_0^infinity f(t) (-s e^{-st}) dt");
            derivationSteps.add("Step 4 (Substitute Boundary & Transform): Assuming f(t) does not grow faster than exponential: 0 - f(0) + s L{f(t)} = s F(s) - f(0)");
            finalLatex = "\\mathcal{L}\\{f'(t)\\} = s F(s) - f(0), \\quad \\mathcal{L}\\{f''(t)\\} = s^2 F(s) - s f(0) - f'(0)";

        } else if (query.contains("convolution")) {
            title = "Derivation of Convolution Theorem";
            explanation = "Proof showing L{(f * g)(t)} = F(s) G(s) using double integral transformation:";
            derivationSteps.add("Step 1 (Definition): L{(f * g)(t)} = integral_{t=0}^inf e^{-st} [ integral_{tau=0}^t f(tau) g(t-tau) dtau ] dt");
            derivationSteps.add("Step 2 (Change Integration Order): Region is 0 <= tau <= t < inf. Reversing order: integral_{tau=0}^inf f(tau) [ integral_{t=tau}^inf e^{-st} g(t-tau) dt ] dtau");
            derivationSteps.add("Step 3 (Substitute u = t - tau): dt = du, as t goes tau->inf, u goes 0->inf. Integral becomes integral_{u=0}^inf e^{-s(u+tau)} g(u) du = e^{-s tau} G(s)");
            derivationSteps.add("Step 4 (Factor Out): integral_{tau=0}^inf f(tau) e^{-s tau} dtau . G(s) = F(s) G(s)");
            finalLatex = "\\mathcal{L}\\{(f * g)(t)\\} = F(s) \\cdot G(s) \\quad \\text{where } (f * g)(t) = \\int_0^t f(\\tau) g(t-\\tau) d\\tau";

        } else if (query.contains("heaviside") || query.contains("unit step") || query.contains("u(t")) {
            title = "Derivation of Heaviside Unit Step Function Transform: L{u(t-a)}";
            explanation = "Derivation using step discontinuity limits:";
            derivationSteps.add("Step 1 (Integral Setup): L{u(t-a)} = integral_0^infinity e^{-st} u(t-a) dt");
            derivationSteps.add("Step 2 (Split Domain): Since u(t-a) = 0 for t < a and u(t-a) = 1 for t >= a: integral_a^infinity e^{-st} (1) dt");
            derivationSteps.add("Step 3 (Evaluate Integral): [ -1/s e^{-st} ]_a^infinity = 0 - (-1/s e^{-as}) = e^{-as} / s");
            finalLatex = "\\mathcal{L}\\{u(t-a)\\} = \\frac{e^{-as}}{s} \\quad (a \\ge 0, \\text{Re}(s) > 0)";

        } else if (query.contains("dirac") || query.contains("delta") || query.contains("impulse")) {
            title = "Derivation of Dirac Delta Impulse Transform";
            explanation = "Derivation using sifting property of distribution theory:";
            derivationSteps.add("Step 1 (Limit Definition): Represent delta_eps(t-a) as 1/eps pulse of width eps from t=a to a+eps.");
            derivationSteps.add("Step 2 (Evaluate Transform of Pulse): L{delta_eps(t-a)} = 1/eps integral_a^{a+eps} e^{-st} dt = (e^{-as} - e^{-s(a+eps)}) / (s eps)");
            derivationSteps.add("Step 3 (Apply L'Hopital Limit as eps->0): lim_{eps->0} e^{-as}(1 - e^{-s eps}) / (s eps) = e^{-as}");
            derivationSteps.add("Step 4 (Sifting Property): Or directly by Sifting Property: integral_0^inf e^{-st} delta(t-a) dt = e^{-s a}");
            finalLatex = "\\mathcal{L}\\{\\delta(t-a)\\} = e^{-as} \\quad (a \\ge 0)";

        } else {
            title = "Definition & General Derivation Formula for Laplace Transform";
            explanation = "The Laplace transform maps a time-domain function f(t) defined for t >= 0 into an s-domain complex function F(s):";
            derivationSteps.add("Step 1 (Improper Integral Definition): F(s) = integral_0^infinity e^{-st} f(t) dt = lim_{A->inf} integral_0^A e^{-st} f(t) dt");
            derivationSteps.add("Step 2 (Linear Transformation): L{a f(t) + b g(t)} = a L{f(t)} + b L{g(t)} due to linearity of integration.");
            derivationSteps.add("Step 3 (Existence Condition): Integral converges if f(t) is piecewise continuous and of exponential order |f(t)| <= M e^{c t}.");
            finalLatex = "F(s) = \\mathcal{L}\\{f(t)\\} = \\int_0^\\infty e^{-st} f(t) dt";
        }

        Map<String, Object> response = new HashMap<>();
        response.put("title", title);
        response.put("explanation", explanation);
        response.put("derivationSteps", derivationSteps);
        response.put("latex", finalLatex);
        return response;
    }
}
