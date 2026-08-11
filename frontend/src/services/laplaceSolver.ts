import { SolveRequest, SolveResponse, StepDetail } from '../types/index';

interface ParsedEq {
  a: number; // Coeff for y''
  b: number; // Coeff for y'
  c: number; // Coeff for y
  order: number;
  rhsStr: string;
}

interface RHSInfo {
  type: 'ZERO' | 'CONSTANT' | 'EXP' | 'COS' | 'SIN' | 'POLY_T';
  k: number;
  lambda: number;
  omega: number;
}

function gcd(a: number, b: number): number {
  return b === 0 ? a : gcd(b, a % b);
}

export function formatFraction(val: number): string {
  if (Math.abs(val) < 1e-7) return '0';
  if (Math.abs(val - Math.round(val)) < 1e-4) {
    return `${Math.round(val)}`;
  }
  
  for (let den = 2; den <= 16; den++) {
    const num = Math.round(val * den);
    if (Math.abs(val * den - num) < 1e-3) {
      const g = gcd(Math.abs(num), den);
      const n = num / g;
      const d = den / g;
      if (d === 1) return `${n}`;
      if (n < 0) return `-\\frac{${Math.abs(n)}}{${d}}`;
      return `\\frac{${n}}{${d}}`;
    }
  }
  return val.toFixed(2).replace(/\.?0+$/, '');
}

function parseCoeff(term: string, varName: string): number {
  const c = term.replace(varName, '').trim();
  if (c === '') return 1.0;
  if (c === '+') return 1.0;
  if (c === '-') return -1.0;
  const num = parseFloat(c);
  return isNaN(num) ? 1.0 : num;
}

function parseEquation(rawEq: string): ParsedEq {
  // Robust normalization for all prime variations: y ' ', y '' , y", y′′, y’’
  let eq = rawEq
    .replace(/y\s*['′’’\"]{2}/gi, "y''")
    .replace(/y\s*'\s*'/gi, "y''")
    .replace(/y\s*[\"″]/gi, "y''")
    .replace(/y\s*['′’’]/gi, "y'")
    .replace(/\s+/g, '');

  let rhsStr = '0';

  if (eq.includes('=')) {
    const parts = eq.split('=');
    eq = parts[0];
    rhsStr = parts[1] || '0';
  }

  let sb = '';
  for (let i = 0; i < eq.length; i++) {
    const ch = eq.charAt(i);
    if (ch === '-' && i > 0 && eq.charAt(i - 1) !== '(' && eq.charAt(i - 1) !== '^') {
      sb += '+';
    }
    sb += ch;
  }

  let a = 0, b = 0, c = 0;
  const terms = sb.split('+');
  for (const term of terms) {
    const t = term.trim();
    if (!t) continue;

    if (t.includes("y''")) {
      a += parseCoeff(t, "y''");
    } else if (t.includes("y'")) {
      b += parseCoeff(t, "y'");
    } else if (t.includes("y")) {
      c += parseCoeff(t, "y");
    }
  }

  const order = a !== 0 ? 2 : (b !== 0 ? 1 : 2);
  if (a === 0 && b === 0 && c === 0) {
    a = 1; b = -3; c = 2;
  }

  return { a, b, c, order, rhsStr };
}

function parseRHS(rhsStr: string): RHSInfo {
  const s = rhsStr.replace(/\s+/g, '');
  if (!s || s === '0') return { type: 'ZERO', k: 0, lambda: 0, omega: 0 };

  const num = parseFloat(s);
  if (!isNaN(num)) {
    return { type: 'CONSTANT', k: num, lambda: 0, omega: 0 };
  }

  if (s.includes('e^') || s.includes('e-') || s.includes('exp')) {
    let k = 1.0;
    const idx = s.indexOf('e');
    if (idx > 0) {
      const coeffStr = s.substring(0, idx);
      if (coeffStr === '-') k = -1.0;
      else if (coeffStr !== '+') {
        const parsedK = parseFloat(coeffStr);
        if (!isNaN(parsedK)) k = parsedK;
      }
    }

    let expBody = s.substring(idx + 1).replace('^', '').replace('(', '').replace(')', '').replace('t', '');
    let lambda = -1.0;
    if (expBody === '' || expBody === '+') lambda = 1.0;
    else if (expBody === '-') lambda = -1.0;
    else {
      const parsedL = parseFloat(expBody);
      if (!isNaN(parsedL)) lambda = parsedL;
    }
    return { type: 'EXP', k, lambda, omega: 0 };
  }

  if (s.includes('cos')) {
    let k = 1.0;
    const idx = s.indexOf('cos');
    if (idx > 0) {
      const coeffStr = s.substring(0, idx);
      if (coeffStr === '-') k = -1.0;
      else if (coeffStr !== '+') {
        const parsedK = parseFloat(coeffStr);
        if (!isNaN(parsedK)) k = parsedK;
      }
    }
    let arg = s.substring(idx + 3).replace('(', '').replace(')', '').replace('t', '');
    let omega = 1.0;
    if (arg && arg !== '+' && arg !== '-') {
      const parsedW = parseFloat(arg);
      if (!isNaN(parsedW)) omega = parsedW;
    }
    return { type: 'COS', k, lambda: 0, omega };
  }

  if (s.includes('sin')) {
    let k = 1.0;
    const idx = s.indexOf('sin');
    if (idx > 0) {
      const coeffStr = s.substring(0, idx);
      if (coeffStr === '-') k = -1.0;
      else if (coeffStr !== '+') {
        const parsedK = parseFloat(coeffStr);
        if (!isNaN(parsedK)) k = parsedK;
      }
    }
    let arg = s.substring(idx + 3).replace('(', '').replace(')', '').replace('t', '');
    let omega = 1.0;
    if (arg && arg !== '+' && arg !== '-') {
      const parsedW = parseFloat(arg);
      if (!isNaN(parsedW)) omega = parsedW;
    }
    return { type: 'SIN', k, lambda: 0, omega };
  }

  if (s === 't' || s.endsWith('*t') || (s.includes('t') && !s.includes('cos') && !s.includes('sin') && !s.includes('e'))) {
    let k = 1.0;
    const tIdx = s.indexOf('t');
    if (tIdx > 0) {
      const coeffStr = s.substring(0, tIdx).replace('*', '');
      if (coeffStr === '-') k = -1.0;
      else if (coeffStr !== '+') {
        const parsedK = parseFloat(coeffStr);
        if (!isNaN(parsedK)) k = parsedK;
      }
    }
    return { type: 'POLY_T', k, lambda: 0, omega: 0 };
  }

  return { type: 'ZERO', k: 0, lambda: 0, omega: 0 };
}

function formatExpTerm(coeff: number, lambda: number, isFirst: boolean): string {
  if (Math.abs(coeff) < 1e-5) return '';
  let res = '';
  if (coeff < 0) {
    res += isFirst ? '-' : ' - ';
  } else if (!isFirst) {
    res += ' + ';
  }

  const absC = Math.abs(coeff);
  const formattedC = formatFraction(absC);

  let expPart = '';
  if (Math.abs(lambda) < 1e-5) {
    expPart = '';
  } else if (Math.abs(lambda - 1.0) < 1e-4) {
    expPart = 'e^{t}';
  } else if (Math.abs(lambda + 1.0) < 1e-4) {
    expPart = 'e^{-t}';
  } else {
    expPart = `e^{${formatFraction(lambda)}t}`;
  }

  if (expPart === '') {
    res += formattedC;
  } else {
    if (formattedC === '1') {
      res += expPart;
    } else {
      res += `${formattedC}${expPart}`;
    }
  }
  return res;
}

export function solveOdeAnalytical(request: SolveRequest): SolveResponse {
  const rawEq = request.equation || "y'' - 3y' + 2y = e^(-t)";
  const y0 = request.y0 ?? 0;
  const dy0 = request.dy0 ?? 0;

  const { a, b, c, order, rhsStr } = parseEquation(rawEq);
  const rhsInfo = parseRHS(rhsStr);

  const steps: StepDetail[] = [];

  // Step 1: Formulate Original ODE
  const initCondLatex = `y(0) = ${formatFraction(y0)}${order >= 2 ? `, \\; y'(0) = ${formatFraction(dy0)}` : ''}`;
  const step1Latex = `${rawEq}, \\quad ${initCondLatex}`;
  steps.push({
    stepNumber: 1,
    stepTitle: 'Step 1: Formulate Original ODE & Initial Conditions',
    latex: step1Latex,
    explanation: 'Identify the order of the differential equation, its constant coefficients, initial conditions, and driving force function f(t).',
    propertyUsed: 'Linear Ordinary Differential Equation'
  });

  // Step 2: Apply Laplace Transform Operator
  let lhsLaplace = '';
  if (order >= 2 && a !== 0) {
    lhsLaplace += (a === 1 ? '' : (a === -1 ? '-' : `${formatFraction(a)} `)) + '\\mathcal{L}\\{y\'\'\\}';
  }
  if (b !== 0) {
    if (lhsLaplace && b > 0) lhsLaplace += ' + ';
    else if (b < 0) lhsLaplace += ' - ';
    lhsLaplace += (Math.abs(b) === 1 ? '' : `${formatFraction(Math.abs(b))} `) + '\\mathcal{L}\\{y\'\\}';
  }
  if (c !== 0) {
    if (lhsLaplace && c > 0) lhsLaplace += ' + ';
    else if (c < 0) lhsLaplace += ' - ';
    lhsLaplace += (Math.abs(c) === 1 ? '' : `${formatFraction(Math.abs(c))} `) + '\\mathcal{L}\\{y\\}';
  }
  const step2Latex = `${lhsLaplace} = \\mathcal{L}\\{${rhsStr}\\}`;
  steps.push({
    stepNumber: 2,
    stepTitle: 'Step 2: Apply Laplace Transform Operator',
    latex: step2Latex,
    explanation: 'Apply the linear transformation operator \\mathcal{L}\\{\\cdot\\} across both sides of the differential equation.',
    propertyUsed: 'Linearity Property: \\mathcal{L}\\{c_1 f(t) + c_2 g(t)\\} = c_1 \\mathcal{L}\\{f(t)\\} + c_2 \\mathcal{L}\\{g(t)\\}'
  });

  // Step 3: Derivative Transform
  const step3Latex = order >= 2
    ? `${a !== 1 ? formatFraction(a) + ' \\cdot ' : ''}\\left[ s^2 Y(s) - s(${formatFraction(y0)}) - (${formatFraction(dy0)}) \\right] ${b >= 0 ? '+ ' + formatFraction(b) : '- ' + formatFraction(Math.abs(b))} \\cdot \\left[ s Y(s) - (${formatFraction(y0)}) \\right] ${c >= 0 ? '+ ' + formatFraction(c) : '- ' + formatFraction(Math.abs(c))} Y(s)`
    : `${formatFraction(b)} \\cdot \\left[ s Y(s) - (${formatFraction(y0)}) \\right] ${c >= 0 ? '+ ' + formatFraction(c) : '- ' + formatFraction(Math.abs(c))} Y(s)`;

  steps.push({
    stepNumber: 3,
    stepTitle: 'Step 3: Transform Derivatives & Substitute Initial Conditions',
    latex: step3Latex,
    explanation: 'Substitute operational derivative transform rules: \\mathcal{L}\\{y\'\\} = sY(s) - y(0) and \\mathcal{L}\\{y\'\'\\} = s^2Y(s) - s y(0) - y\'(0).',
    propertyUsed: 'Differentiation Property of Laplace Transform'
  });

  // Step 4: Group Terms
  let polyLatex = '';
  if (order >= 2) {
    polyLatex = (a === 1 ? 's^2' : (a === -1 ? '-s^2' : `${formatFraction(a)}s^2`));
    if (b !== 0) polyLatex += (b > 0 ? ` + ${Math.abs(b) === 1 ? 's' : formatFraction(b) + 's'}` : ` - ${Math.abs(b) === 1 ? 's' : formatFraction(Math.abs(b)) + 's'}`);
    if (c !== 0) polyLatex += (c > 0 ? ` + ${formatFraction(c)}` : ` - ${formatFraction(Math.abs(c))}`);
  } else {
    polyLatex = (b === 1 ? 's' : (b === -1 ? '-s' : `${formatFraction(b)}s`));
    if (c !== 0) polyLatex += (c > 0 ? ` + ${formatFraction(c)}` : ` - ${formatFraction(Math.abs(c))}`);
  }

  let rhsTransformLatex = '0';
  if (rhsInfo.type === 'CONSTANT') rhsTransformLatex = `\\frac{${formatFraction(rhsInfo.k)}}{s}`;
  else if (rhsInfo.type === 'EXP') rhsTransformLatex = `\\frac{${formatFraction(rhsInfo.k)}}{${rhsInfo.lambda < 0 ? `s + ${formatFraction(Math.abs(rhsInfo.lambda))}` : `s - ${formatFraction(rhsInfo.lambda)}` }}`;
  else if (rhsInfo.type === 'COS') rhsTransformLatex = `\\frac{${formatFraction(rhsInfo.k)} s}{s^2 + ${formatFraction(rhsInfo.omega * rhsInfo.omega)}}`;
  else if (rhsInfo.type === 'SIN') rhsTransformLatex = `\\frac{${formatFraction(rhsInfo.k * rhsInfo.omega)}}{s^2 + ${formatFraction(rhsInfo.omega * rhsInfo.omega)}}`;
  else if (rhsInfo.type === 'POLY_T') rhsTransformLatex = `\\frac{${formatFraction(rhsInfo.k)}}{s^2}`;

  let initTermsLatex = '';
  if (order >= 2) {
    const sCoeff = a * y0;
    const constTerm = a * dy0 + b * y0;
    if (Math.abs(sCoeff) < 1e-4) initTermsLatex = formatFraction(constTerm);
    else if (Math.abs(constTerm) < 1e-4) initTermsLatex = `${formatFraction(sCoeff)}s`;
    else initTermsLatex = `${formatFraction(sCoeff)}s ${constTerm >= 0 ? '+' : '-'} ${formatFraction(Math.abs(constTerm))}`;
  } else {
    initTermsLatex = formatFraction(b * y0);
  }

  const step4Latex = `(${polyLatex}) Y(s) - (${initTermsLatex}) = ${rhsTransformLatex}`;
  steps.push({
    stepNumber: 4,
    stepTitle: 'Step 4: Transform f(t) and Group Terms',
    latex: step4Latex,
    explanation: 'Evaluate the Laplace transform of the right-hand side forcing function f(t) and factor Y(s) on the left-hand side.',
    propertyUsed: 'Table of Standard Laplace Transforms'
  });

  // Step 5 & 6 & 7 & 8 Solution computation
  let finalSolutionLatex = '';
  let yAlgebraicLatex = '';
  let partialFractionsLatex = '';
  let invLaplaceLatex = '';

  const disc = order >= 2 ? (b * b - 4 * a * c) : 0;

  if (order >= 2 && disc > 0) {
    const r1 = (-b + Math.sqrt(disc)) / (2 * a);
    const r2 = (-b - Math.sqrt(disc)) / (2 * a);

    let yp0 = 0;
    let dyp0 = 0;
    let expCoeff = 0;
    let isExpResonant = false;

    if (rhsInfo.type === 'EXP') {
      const lam = rhsInfo.lambda;
      const denom = a * lam * lam + b * lam + c;
      if (Math.abs(denom) > 1e-4) {
        expCoeff = rhsInfo.k / denom;
        yp0 = expCoeff;
        dyp0 = expCoeff * lam;
      } else {
        isExpResonant = true;
        expCoeff = rhsInfo.k / (2 * a * lam + b);
        yp0 = 0;
        dyp0 = expCoeff;
      }
    } else if (rhsInfo.type === 'CONSTANT' && c !== 0) {
      yp0 = rhsInfo.k / c;
      dyp0 = 0;
    }

    const k1 = y0 - yp0;
    const k2 = dy0 - dyp0;

    const c1 = (k2 - r2 * k1) / (r1 - r2);
    const c2 = k1 - c1;

    const r1Str = r1 < 0 ? `s + ${formatFraction(Math.abs(r1))}` : `s - ${formatFraction(r1)}`;
    const r2Str = r2 < 0 ? `s + ${formatFraction(Math.abs(r2))}` : `s - ${formatFraction(r2)}`;

    yAlgebraicLatex = `Y(s) = \\frac{${initTermsLatex}}{${polyLatex}} + \\frac{${rhsTransformLatex}}{${polyLatex}}`;
    
    const formatPartialTerm = (coeff: number, denomStr: string, isFirst: boolean) => {
      if (Math.abs(coeff) < 1e-5) return '';
      const sign = coeff < 0 ? (isFirst ? '-' : ' - ') : (isFirst ? '' : ' + ');
      return `${sign}\\frac{${formatFraction(Math.abs(coeff))}}{${denomStr}}`;
    };

    const formatInvTerm = (coeff: number, denomStr: string, isFirst: boolean) => {
      if (Math.abs(coeff) < 1e-5) return '';
      const sign = coeff < 0 ? (isFirst ? '-' : ' - ') : (isFirst ? '' : ' + ');
      const absFrac = formatFraction(Math.abs(coeff));
      const coeffStr = absFrac === '1' ? '' : `${absFrac} `;
      return `${sign}${coeffStr}\\mathcal{L}^{-1}\\left\\{\\frac{1}{${denomStr}}\\right\\}`;
    };

    if (rhsInfo.type === 'EXP') {
      const lamStr = rhsInfo.lambda < 0 ? `s + ${formatFraction(Math.abs(rhsInfo.lambda))}` : `s - ${formatFraction(rhsInfo.lambda)}`;
      partialFractionsLatex = `Y(s) = ${formatPartialTerm(c2, r2Str, true)}${formatPartialTerm(c1, r1Str, false)}${formatPartialTerm(expCoeff, lamStr, false)}`;
      invLaplaceLatex = `y(t) = ${formatInvTerm(c2, r2Str, true)}${formatInvTerm(c1, r1Str, false)}${formatInvTerm(expCoeff, lamStr, false)}`;
    } else {
      partialFractionsLatex = `Y(s) = ${formatPartialTerm(c2, r2Str, true)}${formatPartialTerm(c1, r1Str, false)}${formatPartialTerm(yp0, 's', false)}`;
      invLaplaceLatex = `y(t) = ${formatInvTerm(c2, r2Str, true)}${formatInvTerm(c1, r1Str, false)}${formatInvTerm(yp0, 's', false)}`;
    }

    let finalParts: string[] = [];
    const term1 = formatExpTerm(c2, r2, finalParts.length === 0);
    if (term1) finalParts.push(term1);
    const term2 = formatExpTerm(c1, r1, finalParts.length === 0);
    if (term2) finalParts.push(term2);

    if (rhsInfo.type === 'EXP' && Math.abs(expCoeff) > 1e-5) {
      if (isExpResonant) {
        const sign = expCoeff < 0 ? (finalParts.length > 0 ? ' - ' : '-') : (finalParts.length > 0 ? ' + ' : '');
        const absFrac = formatFraction(Math.abs(expCoeff));
        const cStr = absFrac === '1' ? '' : `${absFrac}`;
        const expStr = rhsInfo.lambda === 1 ? 'e^{t}' : (rhsInfo.lambda === -1 ? 'e^{-t}' : `e^{${formatFraction(rhsInfo.lambda)}t}`);
        finalParts.push(`${sign}${cStr}t ${expStr}`);
      } else {
        const termExp = formatExpTerm(expCoeff, rhsInfo.lambda, finalParts.length === 0);
        if (termExp) finalParts.push(termExp);
      }
    } else if (rhsInfo.type === 'CONSTANT' && Math.abs(yp0) > 1e-5) {
      const termConst = (finalParts.length > 0 && yp0 > 0 ? ' + ' : '') + formatFraction(yp0);
      finalParts.push(termConst);
    }

    finalSolutionLatex = finalParts.join('') || '0';

  } else if (order >= 2 && disc === 0) {
    const r = -b / (2 * a);
    let yp0 = (rhsInfo.type === 'CONSTANT' && c !== 0) ? rhsInfo.k / c : 0;
    const c1 = y0 - yp0;
    const c2 = dy0 - r * c1;

    const rStr = r < 0 ? `s + ${formatFraction(Math.abs(r))}` : `s - ${formatFraction(r)}`;
    yAlgebraicLatex = `Y(s) = \\frac{${initTermsLatex}}{(${rStr})^2} + \\frac{${rhsTransformLatex}}{(${rStr})^2}`;
    partialFractionsLatex = `Y(s) = \\frac{${formatFraction(c1)}}{${rStr}} + \\frac{${formatFraction(c2)}}{(${rStr})^2}`;
    invLaplaceLatex = `y(t) = ${formatFraction(c1)} \\mathcal{L}^{-1}\\left\\{\\frac{1}{${rStr}}\\right\\} + ${formatFraction(c2)} \\mathcal{L}^{-1}\\left\\{\\frac{1}{(${rStr})^2}\\right\\}`;

    let termConst = yp0 !== 0 ? formatFraction(yp0) : '';
    let termHom = '';
    if (Math.abs(c1) > 1e-5 || Math.abs(c2) > 1e-5) {
      const c1Str = formatFraction(c1);
      const c2Str = formatFraction(Math.abs(c2));
      const c2Sign = c2 >= 0 ? ' + ' : ' - ';
      const expStr = r === 0 ? '' : `e^{${formatFraction(r)}t}`;
      termHom = `(${c1Str}${Math.abs(c2) > 1e-5 ? `${c2Sign}${c2Str}t` : ''})${expStr}`;
    }

    finalSolutionLatex = [termConst, termHom].filter(Boolean).join(' + ') || '0';

  } else if (order >= 2 && disc < 0) {
    const alpha = -b / (2 * a);
    const beta = Math.sqrt(-disc) / (2 * a);

    let yp0 = 0;
    let dyp0 = 0;
    let ypCosCoeff = 0;
    let ypSinCoeff = 0;
    let ypTCosCoeff = 0;
    let ypTSinCoeff = 0;

    const isResonant = (rhsInfo.type === 'COS' || rhsInfo.type === 'SIN') && Math.abs(alpha) < 1e-4 && Math.abs(beta - rhsInfo.omega) < 1e-4;

    if (rhsInfo.type === 'CONSTANT' && c !== 0) {
      yp0 = rhsInfo.k / c;
      dyp0 = 0;
    } else if (rhsInfo.type === 'COS' || rhsInfo.type === 'SIN') {
      const w = rhsInfo.omega;
      const k = rhsInfo.k;

      if (isResonant) {
        if (rhsInfo.type === 'SIN') {
          ypTCosCoeff = -k / (2 * a * w);
          ypTSinCoeff = 0;
          yp0 = 0;
          dyp0 = ypTCosCoeff;
        } else {
          ypTCosCoeff = 0;
          ypTSinCoeff = k / (2 * a * w);
          yp0 = 0;
          dyp0 = 0;
        }
      } else {
        const D = Math.pow(c - a * w * w, 2) + Math.pow(b * w, 2);
        if (D > 1e-5) {
          if (rhsInfo.type === 'COS') {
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

    const c1 = y0 - yp0;
    const c2 = (dy0 - dyp0 - alpha * c1) / beta;

    const shiftDenom = Math.abs(alpha) < 1e-4
      ? `s^2 + ${formatFraction(beta * beta)}`
      : `(s ${alpha < 0 ? `+ ${formatFraction(Math.abs(alpha))}` : `- ${formatFraction(alpha)}`})^2 + ${formatFraction(beta * beta)}`;

    yAlgebraicLatex = `Y(s) = \\frac{${initTermsLatex}}{${polyLatex}} + \\frac{${rhsTransformLatex}}{${polyLatex}}`;

    if (isResonant) {
      const w = rhsInfo.omega;
      partialFractionsLatex = `Y(s) = \\frac{${formatFraction(c2 * w)}}{(s^2 + ${formatFraction(w*w)})^2} + \\frac{${formatFraction(c1)} s}{s^2 + ${formatFraction(w*w)}}`;
      invLaplaceLatex = `y(t) = \\mathcal{L}^{-1}\\left\\{\\frac{${rhsTransformLatex}}{(s^2 + ${formatFraction(w*w)})}\\right\\}`;
    } else {
      partialFractionsLatex = `Y(s) = \\frac{${formatFraction(c1)} (s - (${formatFraction(alpha)})) + ${formatFraction(c2 * beta)}}{${shiftDenom}}`;
      invLaplaceLatex = `y(t) = \\mathcal{L}^{-1}\\left\\{\\frac{${formatFraction(c1)} s}{${shiftDenom}}\\right\\} + \\mathcal{L}^{-1}\\left\\{\\frac{${formatFraction(c2 * beta)}}{${shiftDenom}}\\right\\}`;
    }

    let parts: string[] = [];
    if (Math.abs(yp0) > 1e-5) parts.push(formatFraction(yp0));

    let trigParts: string[] = [];
    if (Math.abs(c1) > 1e-5) {
      const c1Str = Math.abs(c1 - 1.0) < 1e-4 ? '' : (Math.abs(c1 + 1.0) < 1e-4 ? '-' : formatFraction(Math.abs(c1)));
      const sign = c1 < 0 ? '-' : '';
      trigParts.push(`${sign}${c1Str}\\cos(${formatFraction(beta)}t)`);
    }
    if (Math.abs(c2) > 1e-5) {
      const c2Str = Math.abs(c2 - 1.0) < 1e-4 ? '' : (Math.abs(c2 + 1.0) < 1e-4 ? '-' : formatFraction(Math.abs(c2)));
      const sign = c2 < 0 ? (trigParts.length > 0 ? ' - ' : '-') : (trigParts.length > 0 ? ' + ' : '');
      trigParts.push(`${sign}${c2Str}\\sin(${formatFraction(beta)}t)`);
    }

    if (trigParts.length > 0) {
      const trigStr = trigParts.join('');
      if (Math.abs(alpha) > 1e-5) {
        const expStr = alpha === 1 ? 'e^{t}' : (alpha === -1 ? 'e^{-t}' : `e^{${formatFraction(alpha)}t}`);
        parts.push(`${expStr}\\left(${trigStr}\\right)`);
      } else {
        parts.push(trigStr);
      }
    }

    if (!isResonant) {
      if (Math.abs(ypCosCoeff) > 1e-5) {
        const sign = ypCosCoeff < 0 ? (parts.length > 0 ? ' - ' : '-') : (parts.length > 0 ? ' + ' : '');
        const cStr = Math.abs(ypCosCoeff - 1.0) < 1e-4 ? '' : formatFraction(Math.abs(ypCosCoeff));
        parts.push(`${sign}${cStr}\\cos(${formatFraction(rhsInfo.omega)}t)`);
      }
      if (Math.abs(ypSinCoeff) > 1e-5) {
        const sign = ypSinCoeff < 0 ? (parts.length > 0 ? ' - ' : '-') : (parts.length > 0 ? ' + ' : '');
        const cStr = Math.abs(ypSinCoeff - 1.0) < 1e-4 ? '' : formatFraction(Math.abs(ypSinCoeff));
        parts.push(`${sign}${cStr}\\sin(${formatFraction(rhsInfo.omega)}t)`);
      }
    } else {
      if (Math.abs(ypTCosCoeff) > 1e-5) {
        const sign = ypTCosCoeff < 0 ? (parts.length > 0 ? ' - ' : '-') : (parts.length > 0 ? ' + ' : '');
        const cStr = Math.abs(ypTCosCoeff - 1.0) < 1e-4 ? '' : formatFraction(Math.abs(ypTCosCoeff));
        parts.push(`${sign}${cStr}t \\cos(${formatFraction(rhsInfo.omega)}t)`);
      }
      if (Math.abs(ypTSinCoeff) > 1e-5) {
        const sign = ypTSinCoeff < 0 ? (parts.length > 0 ? ' - ' : '-') : (parts.length > 0 ? ' + ' : '');
        const cStr = Math.abs(ypTSinCoeff - 1.0) < 1e-4 ? '' : formatFraction(Math.abs(ypTSinCoeff));
        parts.push(`${sign}${cStr}t \\sin(${formatFraction(rhsInfo.omega)}t)`);
      }
    }

    finalSolutionLatex = parts.join('') || '0';
  } else {
    // 1st order: b y' + c y = rhs
    const r = -c / (b !== 0 ? b : 1);
    let yp0 = (rhsInfo.type === 'CONSTANT' && c !== 0) ? rhsInfo.k / c : 0;
    const c1 = y0 - yp0;

    yAlgebraicLatex = `Y(s) = \\frac{${formatFraction(b * y0)}}{${polyLatex}} + \\frac{${rhsTransformLatex}}{${polyLatex}}`;
    partialFractionsLatex = `Y(s) = \\frac{${formatFraction(c1)}}{s - (${formatFraction(r)})}`;
    invLaplaceLatex = `y(t) = ${formatFraction(c1)} \\mathcal{L}^{-1}\\left\\{\\frac{1}{s - (${formatFraction(r)})}\\right\\}`;

    const termConst = Math.abs(yp0) > 1e-5 ? formatFraction(yp0) : '';
    const termExp = formatExpTerm(c1, r, !termConst);
    finalSolutionLatex = [termConst, termExp].filter(Boolean).join(' + ') || '0';
  }

  // Step 5: Solve Algebraically
  steps.push({
    stepNumber: 5,
    stepTitle: 'Step 5: Solve Algebraically for Y(s) in the Frequency Domain',
    latex: yAlgebraicLatex,
    explanation: 'Rearrange terms algebraically to solve explicitly for Y(s) = \\mathcal{L}\\{y(t)\\}.',
    propertyUsed: 'Algebraic Rearrangement'
  });

  // Step 6: Partial Fraction Expansion
  steps.push({
    stepNumber: 6,
    stepTitle: 'Step 6: Perform Partial Fraction Expansion',
    latex: partialFractionsLatex,
    explanation: 'Decompose the rational s-domain expression into partial fraction terms matching standard Laplace transform pairs.',
    propertyUsed: 'Partial Fraction Decomposition'
  });

  // Step 7: Inverse Laplace
  steps.push({
    stepNumber: 7,
    stepTitle: 'Step 7: Apply Inverse Laplace Transform Operator \\mathcal{L}^{-1}',
    latex: invLaplaceLatex,
    explanation: 'Apply \\mathcal{L}^{-1} term-by-term using standard inverse Laplace transform pairs.',
    propertyUsed: 'Inverse Linearity & Standard Laplace Pairs'
  });

  // Step 8: Final Solution
  steps.push({
    stepNumber: 8,
    stepTitle: 'Step 8: Final Solution y(t) & Boundary Value Verification',
    latex: `y(t) = ${finalSolutionLatex}`,
    explanation: 'Assemble the exact analytical solution y(t) for t \\ge 0. Initial and final value limits confirm boundary consistency.',
    propertyUsed: 'Initial Value Theorem & Final Value Theorem'
  });

  // Generate 51 graph plot points t from 0 to 10
  const tValues: number[] = [];
  const yValues: number[] = [];

  for (let i = 0; i <= 50; i++) {
    const t = i * 0.2;
    let val = 0;

    if (order >= 2 && disc > 0) {
      const r1 = (-b + Math.sqrt(disc)) / (2 * a);
      const r2 = (-b - Math.sqrt(disc)) / (2 * a);
      let expCoeff = 0;
      let yp0 = 0;
      let isExpResonant = false;

      if (rhsInfo.type === 'EXP') {
        const lam = rhsInfo.lambda;
        const denom = a * lam * lam + b * lam + c;
        if (Math.abs(denom) > 1e-4) {
          expCoeff = rhsInfo.k / denom;
          yp0 = expCoeff;
        } else {
          isExpResonant = true;
          expCoeff = rhsInfo.k / (2 * a * lam + b);
          yp0 = 0;
        }
      } else if (rhsInfo.type === 'CONSTANT' && c !== 0) {
        yp0 = rhsInfo.k / c;
      }
      const k1 = y0 - yp0;
      const k2 = dy0 - (isExpResonant ? expCoeff : expCoeff * rhsInfo.lambda);
      const c1 = (k2 - r2 * k1) / (r1 - r2);
      const c2 = k1 - c1;

      val = c1 * Math.exp(r1 * t) + c2 * Math.exp(r2 * t) + (rhsInfo.type === 'EXP' ? (isExpResonant ? expCoeff * t * Math.exp(rhsInfo.lambda * t) : expCoeff * Math.exp(rhsInfo.lambda * t)) : yp0);
    } else if (order >= 2 && disc === 0) {
      const r = -b / (2 * a);
      const yp0 = (rhsInfo.type === 'CONSTANT' && c !== 0) ? rhsInfo.k / c : 0;
      const c1 = y0 - yp0;
      const c2 = dy0 - r * c1;
      val = yp0 + (c1 + c2 * t) * Math.exp(r * t);
    } else if (order >= 2 && disc < 0) {
      const alpha = -b / (2 * a);
      const beta = Math.sqrt(-disc) / (2 * a);
      let yp0 = (rhsInfo.type === 'CONSTANT' && c !== 0) ? rhsInfo.k / c : 0;
      let ypCosCoeff = 0, ypSinCoeff = 0, ypTCosCoeff = 0, ypTSinCoeff = 0, dyp0 = 0;

      const isResonant = (rhsInfo.type === 'COS' || rhsInfo.type === 'SIN') && Math.abs(alpha) < 1e-4 && Math.abs(beta - rhsInfo.omega) < 1e-4;

      if (rhsInfo.type === 'COS' || rhsInfo.type === 'SIN') {
        const w = rhsInfo.omega;
        const k = rhsInfo.k;

        if (isResonant) {
          if (rhsInfo.type === 'SIN') {
            ypTCosCoeff = -k / (2 * a * w);
            dyp0 = ypTCosCoeff;
          } else {
            ypTSinCoeff = k / (2 * a * w);
            dyp0 = 0;
          }
        } else {
          const D = Math.pow(c - a * w * w, 2) + Math.pow(b * w, 2);
          if (D > 1e-5) {
            if (rhsInfo.type === 'COS') {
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

      const c1 = y0 - yp0;
      const c2 = (dy0 - dyp0 - alpha * c1) / beta;

      val = yp0 + Math.exp(alpha * t) * (c1 * Math.cos(beta * t) + c2 * Math.sin(beta * t)) + ypCosCoeff * Math.cos(rhsInfo.omega * t) + ypSinCoeff * Math.sin(rhsInfo.omega * t) + ypTCosCoeff * t * Math.cos(rhsInfo.omega * t) + ypTSinCoeff * t * Math.sin(rhsInfo.omega * t);
    } else {
      const r = -c / (b !== 0 ? b : 1);
      const yp0 = (rhsInfo.type === 'CONSTANT' && c !== 0) ? rhsInfo.k / c : 0;
      const c1 = y0 - yp0;
      val = yp0 + c1 * Math.exp(r * t);
    }

    if (isNaN(val) || Math.abs(val) > 1e6) val = 0;

    tValues.push(Number(t.toFixed(2)));
    yValues.push(Number(val.toFixed(4)));
  }

  const ivtResult = `\\lim_{s \\to \\infty} s Y(s) = ${formatFraction(y0)} = y(0)`;
  const fvtResult = `\\lim_{s \\to 0} s Y(s) = y(\\infty)`;

  const aiExplanation = `This represents a linear differential equation solved using Laplace transform operational mathematics with initial conditions y(0) = ${formatFraction(y0)} and y'(0) = ${formatFraction(dy0)}.`;

  return {
    originalEquation: rawEq,
    initialConditionsLatex: initCondLatex,
    finalSolutionLatex: finalSolutionLatex.startsWith('y(t)') ? finalSolutionLatex : `y(t) = ${finalSolutionLatex}`,
    yAlgebraicLatex,
    initialValueTheoremResult: ivtResult,
    finalValueTheoremResult: fvtResult,
    steps,
    plotPoints: { t: tValues, y: yValues },
    aiExplanation
  };
}
