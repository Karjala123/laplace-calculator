package com.laplace.ode.config;

import com.laplace.ode.model.*;
import com.laplace.ode.repository.*;
import org.springframework.beans.factory.annotation.Autowired;
import org.springframework.boot.CommandLineRunner;
import org.springframework.security.crypto.password.PasswordEncoder;
import org.springframework.stereotype.Component;

@Component
public class DataInitializer implements CommandLineRunner {

    @Autowired
    private UserRepository userRepository;

    @Autowired
    private FormulaRepository formulaRepository;

    @Autowired
    private PracticeProblemRepository practiceProblemRepository;

    @Autowired
    private QuizQuestionRepository quizQuestionRepository;

    @Autowired
    private PasswordEncoder passwordEncoder;

    @Override
    public void run(String... args) throws Exception {
        // Create Admin User
        if (!userRepository.existsByUsername("admin")) {
            User admin = User.builder()
                    .username("admin")
                    .email("admin@laplaceode.com")
                    .password(passwordEncoder.encode("admin123"))
                    .fullName("System Administrator")
                    .college("MIT Department of Mathematics")
                    .course("Advanced Differential Equations")
                    .role(Role.ROLE_ADMIN)
                    .enabled(true)
                    .build();
            userRepository.save(admin);
        }

        // Create Demo User
        if (!userRepository.existsByUsername("demo")) {
            User demo = User.builder()
                    .username("demo")
                    .email("demo@laplaceode.com")
                    .password(passwordEncoder.encode("demo123"))
                    .fullName("Alex Morgan")
                    .college("Stanford University")
                    .course("Signals & Systems EE201")
                    .role(Role.ROLE_USER)
                    .enabled(true)
                    .build();
            userRepository.save(demo);
        }

        // Seed Comprehensive Formula Library (Textbook reference standards: Kreyszig, Boyce-DiPrima, Spiegel)
        if (formulaRepository.count() == 0) {
            // Elementary Functions
            saveFormula("Constant Function", "Direct Transform", "f(t) = 1", "F(s) = \\frac{1}{s}", "Standard step unit constant", "\\mathcal{L}\\{7\\} = \\frac{7}{s}", true);
            saveFormula("Ramp Function", "Direct Transform", "f(t) = t", "F(s) = \\frac{1}{s^2}", "Linear ramp time function", "\\mathcal{L}\\{t\\} = \\frac{1}{s^2}", true);
            saveFormula("Monomial Power", "Direct Transform", "f(t) = t^n", "F(s) = \\frac{n!}{s^{n+1}}", "Polynomial term for integer n", "\\mathcal{L}\\{t^3\\} = \\frac{6}{s^4}", true);
            saveFormula("Real Power Gamma", "Direct Transform", "f(t) = t^p \\; (p > -1)", "F(s) = \\frac{\\Gamma(p+1)}{s^{p+1}}", "General real power using Euler Gamma function", "\\mathcal{L}\\{t^{1/2}\\} = \\frac{\\sqrt{\\pi}}{2 s^{3/2}}", false);
            saveFormula("Exponential Decay/Growth", "Direct Transform", "f(t) = e^{at}", "F(s) = \\frac{1}{s - a}", "Exponential shift transform pair", "\\mathcal{L}\\{e^{-3t}\\} = \\frac{1}{s + 3}", true);
            saveFormula("Sine Wave", "Direct Transform", "f(t) = \\sin(\\omega t)", "F(s) = \\frac{\\omega}{s^2 + \\omega^2}", "Harmonic sine oscillation", "\\mathcal{L}\\{\\sin(4t)\\} = \\frac{4}{s^2 + 16}", true);
            saveFormula("Cosine Wave", "Direct Transform", "f(t) = \\cos(\\omega t)", "F(s) = \\frac{s}{s^2 + \\omega^2}", "Harmonic cosine oscillation", "\\mathcal{L}\\{\\cos(5t)\\} = \\frac{s}{s^2 + 25}", true);
            saveFormula("Hyperbolic Sine", "Direct Transform", "f(t) = \\sinh(at)", "F(s) = \\frac{a}{s^2 - a^2}", "Hyperbolic sine transform", "\\mathcal{L}\\{\\sinh(2t)\\} = \\frac{2}{s^2 - 4}", false);
            saveFormula("Hyperbolic Cosine", "Direct Transform", "f(t) = \\cosh(at)", "F(s) = \\frac{s}{s^2 - a^2}", "Hyperbolic cosine transform", "\\mathcal{L}\\{\\cosh(3t)\\} = \\frac{s}{s^2 - 9}", false);

            // Damped / Shifted Functions
            saveFormula("Damped Sine Wave", "Direct Transform", "f(t) = e^{at} \\sin(\\omega t)", "F(s) = \\frac{\\omega}{(s-a)^2 + \\omega^2}", "Underdamped harmonic oscillator response", "\\mathcal{L}\\{e^{-2t} \\sin(3t)\\} = \\frac{3}{(s+2)^2 + 9}", true);
            saveFormula("Damped Cosine Wave", "Direct Transform", "f(t) = e^{at} \\cos(\\omega t)", "F(s) = \\frac{s-a}{(s-a)^2 + \\omega^2}", "Underdamped cosine response with exponential envelope", "\\mathcal{L}\\{e^{-t} \\cos(2t)\\} = \\frac{s+1}{(s+1)^2 + 4}", true);
            saveFormula("t-Multiplied Exponential", "Direct Transform", "f(t) = t e^{at}", "F(s) = \\frac{1}{(s-a)^2}", "Critically damped system building block", "\\mathcal{L}\\{t e^{4t}\\} = \\frac{1}{(s-4)^2}", true);
            saveFormula("t-Multiplied Sine", "Direct Transform", "f(t) = t \\sin(\\omega t)", "F(s) = \\frac{2 \\omega s}{(s^2 + \\omega^2)^2}", "Resonant oscillation growth term", "\\mathcal{L}\\{t \\sin(2t)\\} = \\frac{4s}{(s^2+4)^2}", false);
            saveFormula("t-Multiplied Cosine", "Direct Transform", "f(t) = t \\cos(\\omega t)", "F(s) = \\frac{s^2 - \\omega^2}{(s^2 + \\omega^2)^2}", "Resonant cosine driver", "\\mathcal{L}\\{t \\cos(3t)\\} = \\frac{s^2 - 9}{(s^2+9)^2}", false);

            // Operational Properties & Theorems
            saveFormula("Linearity Property", "Property", "a f(t) + b g(t)", "a F(s) + b G(s)", "Linear superposition of transform operators", "\\mathcal{L}\\{3 e^{2t} - 5\\} = 3\\frac{1}{s-2} - \\frac{5}{s}", true);
            saveFormula("First Derivative Property", "Property", "f'(t)", "s F(s) - f(0)", "Derivatives in time domain map to s multiplication minus initial value", "\\mathcal{L}\\{y'\\} = s Y(s) - y(0)", true);
            saveFormula("Second Derivative Property", "Property", "f''(t)", "s^2 F(s) - s f(0) - f'(0)", "Second order derivative mapping incorporating initial state and velocity", "\\mathcal{L}\\{y''\\} = s^2 Y(s) - s y(0) - y'(0)", true);
            saveFormula("N-th Derivative Property", "Property", "f^{(n)}(t)", "s^n F(s) - \\sum_{k=1}^n s^{n-k} f^{(k-1)}(0)", "General higher order derivative transform rule", "\\mathcal{L}\\{y'''\\} = s^3 Y(s) - s^2 y(0) - s y'(0) - y''(0)", false);
            saveFormula("Integration Property", "Property", "\\int_0^t f(\\tau) d\\tau", "\\frac{F(s)}{s}", "Integration in time corresponds to division by s", "\\mathcal{L}\\left\\{\\int_0^t e^{2\\tau} d\\tau\\right\\} = \\frac{1}{s(s-2)}", true);
            saveFormula("First Shifting Theorem (s-shift)", "Property", "e^{at} f(t)", "F(s - a)", "Multiplying by exponential shifts frequency axis by a", "\\mathcal{L}\\{e^{3t} \\cos(t)\\} = \\frac{s-3}{(s-3)^2+1}", true);
            saveFormula("Second Shifting Theorem (t-shift)", "Property", "f(t-a) u(t-a)", "e^{-as} F(s)", "Time delay by a produces exponential factor in s-domain", "\\mathcal{L}\\{(t-2)^2 u(t-2)\\} = e^{-2s} \\frac{2}{s^3}", true);
            saveFormula("Convolution Theorem", "Property", "(f * g)(t) = \\int_0^t f(\\tau) g(t-\\tau) d\\tau", "F(s) \\cdot G(s)", "Time domain convolution equals product of individual s-domain transforms", "\\mathcal{L}\\{e^t * \\sin(t)\\} = \\frac{1}{s-1} \\cdot \\frac{1}{s^2+1}", true);
            saveFormula("Initial Value Theorem", "Property", "\\lim_{t \\to 0^+} f(t)", "\\lim_{s \\to \\infty} s F(s)", "Find initial value directly from s-domain limit", "\\lim_{s \\to \\infty} s \\frac{2}{s(s+4)} = 0 = f(0)", true);
            saveFormula("Final Value Theorem", "Property", "\\lim_{t \\to \\infty} f(t)", "\\lim_{s \\to 0} s F(s)", "Find steady-state asymptotic value if poles are in left half-plane", "\\lim_{s \\to 0} s \\frac{8}{s(s^2+4)} = 2.0 = \\lim_{t \\to \\infty} y(t)", true);
            saveFormula("s-Domain Differentiation", "Property", "t^n f(t)", "(-1)^n \\frac{d^n}{ds^n} F(s)", "Multiplication by t corresponds to derivative with respect to s", "\\mathcal{L}\\{t \\sin(t)\\} = -\\frac{d}{ds}\\left(\\frac{1}{s^2+1}\\right) = \\frac{2s}{(s^2+1)^2}", false);
            saveFormula("s-Domain Integration", "Property", "\\frac{f(t)}{t}", "\\int_s^\\infty F(\\sigma) d\\sigma", "Division by t corresponds to definite integral in s domain", "\\mathcal{L}\\left\\{\\frac{\\sin(t)}{t}\\right\\} = \\arctan\\left(\\frac{1}{s}\\right)", false);

            // Special & Discontinuous Functions
            saveFormula("Heaviside Unit Step", "Special Functions", "u(t - a)", "\\frac{e^{-as}}{s}", "Discontinuous unit step switching on at t = a", "\\mathcal{L}\\{u(t-3)\\} = \\frac{e^{-3s}}{s}", true);
            saveFormula("Dirac Delta Impulse", "Special Functions", "\\delta(t - a)", "e^{-as}", "Idealized infinite intensity impulse at t = a", "\\mathcal{L}\\{\\delta(t-2)\\} = e^{-2s}", true);
            saveFormula("Unit Impulse at Origin", "Special Functions", "\\delta(t)", "1", "Dirac delta impulse applied at time t = 0", "\\mathcal{L}\\{\\delta(t)\\} = 1", true);
            saveFormula("Rectangular Pulse", "Special Functions", "u(t-a) - u(t-b)", "\\frac{e^{-as} - e^{-bs}}{s}", "Finite duration rectangular pulse from t=a to t=b", "\\mathcal{L}\\{u(t-1) - u(t-4)\\} = \\frac{e^{-s} - e^{-4s}}{s}", false);
            saveFormula("Periodic Function Formula", "Special Functions", "f(t+T) = f(t)", "\\frac{1}{1 - e^{-sT}} \\int_0^T e^{-st} f(t) dt", "Transform of periodic waveform with period T", "Square wave / Sawtooth wave driver", false);
            saveFormula("Bessel Function of First Kind", "Special Functions", "J_0(at)", "\\frac{1}{\\sqrt{s^2 + a^2}}", "Zero-order Bessel function transform", "\\mathcal{L}\\{J_0(3t)\\} = \\frac{1}{\\sqrt{s^2+9}}", false);

            // Inverse Transforms
            saveFormula("Inverse Power", "Inverse Transform", "\\frac{1}{s^{n+1}}", "\\frac{t^n}{n!}", "Inverse mapping to monomial power", "\\mathcal{L}^{-1}\\left\\{\\frac{1}{s^4}\\right\\} = \\frac{t^3}{6}", true);
            saveFormula("Inverse Simple Pole", "Inverse Transform", "\\frac{1}{s - a}", "e^{at}", "Inverse mapping to exponential function", "\\mathcal{L}^{-1}\\left\\{\\frac{1}{s+4}\\right\\} = e^{-4t}", true);
            saveFormula("Inverse Quadratic Distinct Poles", "Inverse Transform", "\\frac{1}{(s-a)(s-b)}", "\\frac{e^{at} - e^{bt}}{a - b}", "Inverse mapping of decomposed distinct real poles", "\\mathcal{L}^{-1}\\left\\{\\frac{1}{(s-1)(s-3)}\\right\\} = \\frac{e^{3t} - e^t}{2}", true);
            saveFormula("Inverse Damped Harmonic", "Inverse Transform", "\\frac{1}{(s-a)^2 + \\omega^2}", "\\frac{1}{\\omega} e^{at} \\sin(\\omega t)", "Inverse mapping for underdamped second order system", "\\mathcal{L}^{-1}\\left\\{\\frac{1}{s^2+2s+5}\\right\\} = \\frac{1}{2} e^{-t} \\sin(2t)", true);
        }

        // Seed Practice Problems
        if (practiceProblemRepository.count() == 0) {
            practiceProblemRepository.save(PracticeProblem.builder()
                    .title("First Order Exponential Decay")
                    .difficulty("Easy")
                    .equationLatex("y' + 3y = 0")
                    .initialConditions("y(0) = 4")
                    .correctSolutionLatex("y(t) = 4e^{-3t}")
                    .hint1("Apply Laplace transform to both sides: sY(s) - y(0) + 3Y(s) = 0.")
                    .hint2("Factor out Y(s): (s + 3)Y(s) = 4, so Y(s) = 4/(s+3).")
                    .fullExplanation("Taking inverse Laplace gives y(t) = 4 e^(-3t).")
                    .pointsReward(50)
                    .build());

            practiceProblemRepository.save(PracticeProblem.builder()
                    .title("Unforced Harmonic Oscillator")
                    .difficulty("Medium")
                    .equationLatex("y'' + 9y = 0")
                    .initialConditions("y(0) = 2, y'(0) = 0")
                    .correctSolutionLatex("y(t) = 2\\cos(3t)")
                    .hint1("Recall L{y''} = s^2 Y(s) - s y(0) - y'(0).")
                    .hint2("Solve for Y(s): (s^2 + 9)Y(s) - 2s = 0 => Y(s) = 2s/(s^2 + 9).")
                    .fullExplanation("Inverse Laplace of s/(s^2+9) is cos(3t), so y(t) = 2 cos(3t).")
                    .pointsReward(100)
                    .build());
        }

        // Seed Quiz Questions
        if (quizQuestionRepository.count() == 0) {
            quizQuestionRepository.save(QuizQuestion.builder()
                    .questionText("What is the Laplace transform of the function f(t) = e^{5t}?")
                    .equationLatex("\\mathcal{L}\\{e^{5t}\\}")
                    .optionA("1 / (s - 5)")
                    .optionB("1 / (s + 5)")
                    .optionC("5 / s^2")
                    .optionD("s / (s^2 + 25)")
                    .correctOption("A")
                    .explanation("The standard transform pair for e^(at) is 1/(s - a). Here a = 5.")
                    .category("Transforms")
                    .build());

            quizQuestionRepository.save(QuizQuestion.builder()
                    .questionText("Which property states that L{y'} = s Y(s) - y(0)?")
                    .equationLatex("")
                    .optionA("Linearity Property")
                    .optionB("Differentiation Property")
                    .optionC("Shifting Property")
                    .optionD("Convolution Theorem")
                    .correctOption("B")
                    .explanation("The differentiation property converts derivatives in the time domain into polynomial multiplication in s domain.")
                    .category("Properties")
                    .build());
        }
    }

    private void saveFormula(String name, String category, String tDom, String sDom, String desc, String ex, boolean fav) {
        formulaRepository.save(Formula.builder()
                .name(name)
                .category(category)
                .timeDomainLatex(tDom)
                .sDomainLatex(sDom)
                .description(desc)
                .exampleLatex(ex)
                .isFavorite(fav)
                .build());
    }
}
