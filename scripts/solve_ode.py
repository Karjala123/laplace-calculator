import sys
import json
import re
import argparse
import sympy as sp

def clean_latex(latex_str):
    s = str(latex_str)
    s = s.replace(r'\operatorname{sin}', r'\sin')
    s = s.replace(r'\operatorname{cos}', r'\cos')
    s = s.replace(r'\operatorname{exp}', r'e^')
    s = s.replace(r'\cdot', ' ')
    s = s.replace(r'{\left(t \right)}', 't')
    s = s.replace(r'\left(t \right)', 't')
    return s

def solve():
    parser = argparse.ArgumentParser(description="Solve ODE using SymPy and output JSON")
    parser.add_argument("--eq", type=str, required=True, help="ODE equation string")
    parser.add_argument("--y0", type=float, default=0.0, help="Initial condition y(0)")
    parser.add_argument("--dy0", type=float, default=0.0, help="Initial condition y'(0)")

    args = parser.parse_args()

    t = sp.Symbol('t', real=True)
    s = sp.Symbol('s', real=True)
    y = sp.Function('y')

    raw = args.eq.strip()
    if '=' in raw:
        lhs_str, rhs_str = raw.split('=', 1)
    else:
        lhs_str, rhs_str = raw, "0"

    def prepare_expr(expr_str):
        st = expr_str.strip()
        st = re.sub(r"y''", "y(t).diff(t, 2)", st)
        st = re.sub(r"y'", "y(t).diff(t)", st)
        st = re.sub(r"(\d+)\s*y\(t\)", r"\1*y(t)", st)
        st = re.sub(r"(\d+)\s*y", r"\1*y(t)", st)
        st = re.sub(r"(?<![a-zA-Z0-9_])y(?![a-zA-Z0-9_\(\'])", "y(t)", st)
        st = re.sub(r"(\d+)\s*([a-zA-Z\(])", r"\1*\2", st)
        st = re.sub(r"e\^\((.*?)\)", r"exp(\1)", st)
        st = re.sub(r"e\^([^\s\+\-\*\/\)]+)", r"exp(\1)", st)
        st = re.sub(r"e-([^\s\+\-\*\/\)]+)", r"exp(-\1)", st)
        return st

    lhs_sympy = prepare_expr(lhs_str)
    rhs_sympy = prepare_expr(rhs_str)

    local_dict = {
        't': t, 'y': y, 's': s,
        'sin': sp.sin, 'cos': sp.cos, 'tan': sp.tan,
        'exp': sp.exp, 'sinh': sp.sinh, 'cosh': sp.cosh
    }

    try:
        lhs_expr = sp.sympify(lhs_sympy, locals=local_dict)
        rhs_expr = sp.sympify(rhs_sympy, locals=local_dict)
        eq = sp.Eq(lhs_expr, rhs_expr)

        order = 2 if ("diff(t, 2)" in lhs_sympy or "diff(t, 2)" in str(lhs_expr)) else 1
        ics = {y(0): args.y0}
        if order == 2:
            ics[y(t).diff(t).subs(t, 0)] = args.dy0

        sol = sp.dsolve(eq, y(t), ics=ics)
        sol_rhs = sp.simplify(sol.rhs)
        final_latex = clean_latex(sp.latex(sol_rhs))

        # Graph points
        t_vals = [round(i * 0.2, 2) for i in range(51)]
        y_vals = []
        for tv in t_vals:
            try:
                val = float(sol_rhs.subs(t, tv).evalf())
                if abs(val) > 1e6:
                    val = 0.0
                y_vals.append(round(val, 4))
            except:
                y_vals.append(0.0)

        out = {
            "success": True,
            "finalSolutionLatex": final_latex,
            "plotPoints": {"t": t_vals, "y": y_vals}
        }
        print(json.dumps(out))
    except Exception as e:
        print(json.dumps({"success": False, "error": str(e)}))

if __name__ == "__main__":
    solve()
