import React from 'react';
import { jsPDF } from 'jspdf';
import { SolveResponse } from '../types';
import { FileText, Download, X, FileCode, FileSpreadsheet, Image as ImageIcon } from 'lucide-react';

interface ExportModalProps {
  isOpen: boolean;
  onClose: () => void;
  solutionData: SolveResponse;
}

export const ExportModal: React.FC<ExportModalProps> = ({ isOpen, onClose, solutionData }) => {
  if (!isOpen) return null;

  const exportPDF = () => {
    const doc = new jsPDF();
    doc.setFont('helvetica', 'bold');
    doc.setFontSize(18);
    doc.text('Laplace Transform ODE Solution Report', 14, 20);

    doc.setFontSize(12);
    doc.setFont('helvetica', 'normal');
    doc.text(`Equation: ${solutionData.originalEquation}`, 14, 35);
    doc.text(`Initial Conditions: ${solutionData.initialConditionsLatex}`, 14, 45);
    doc.text(`Final Solution: y(t) = ${solutionData.finalSolutionLatex}`, 14, 55);

    doc.setFont('helvetica', 'bold');
    doc.text('Step-by-Step Breakdown:', 14, 70);

    let y = 80;
    solutionData.steps.forEach((st) => {
      if (y > 270) {
        doc.addPage();
        y = 20;
      }
      doc.setFont('helvetica', 'bold');
      doc.text(`${st.stepTitle}`, 14, y);
      y += 7;
      doc.setFont('helvetica', 'normal');
      doc.text(`Explanation: ${st.explanation}`, 14, y);
      y += 7;
      doc.text(`Latex: ${st.latex}`, 14, y);
      y += 12;
    });

    doc.save('laplace_ode_solution.pdf');
  };

  const exportCSV = () => {
    if (!solutionData.plotPoints) return;
    let csvContent = "data:text/csv;charset=utf-8,Time(t),y(t)\n";
    solutionData.plotPoints.t.forEach((tVal, i) => {
      csvContent += `${tVal},${solutionData.plotPoints?.y[i]}\n`;
    });
    const encodedUri = encodeURI(csvContent);
    const link = document.createElement('a');
    link.setAttribute('href', encodedUri);
    link.setAttribute('download', 'laplace_ode_data.csv');
    document.body.appendChild(link);
    link.click();
    document.body.removeChild(link);
  };

  const exportDOCX = () => {
    let content = `LAPLACE ODE SOLUTION REPORT\n\n`;
    content += `Equation: ${solutionData.originalEquation}\n`;
    content += `Solution: y(t) = ${solutionData.finalSolutionLatex}\n\n`;
    solutionData.steps.forEach(s => {
      content += `${s.stepTitle}\nExplanation: ${s.explanation}\nResult: ${s.latex}\n\n`;
    });

    const blob = new Blob([content], { type: 'application/msword' });
    const url = URL.createObjectURL(blob);
    const link = document.createElement('a');
    link.href = url;
    link.download = 'laplace_ode_solution.doc';
    link.click();
  };

  return (
    <div className="fixed inset-0 z-50 flex items-center justify-center p-4 bg-slate-950/80 backdrop-blur-md">
      <div className="glass-panel max-w-md w-full rounded-2xl p-6 space-y-5 border border-slate-800 shadow-2xl relative animate-in fade-in zoom-in-95">
        <button
          onClick={onClose}
          className="absolute top-4 right-4 text-slate-400 hover:text-white p-1"
        >
          <X className="w-5 h-5" />
        </button>

        <div className="flex items-center gap-3">
          <div className="w-10 h-10 rounded-xl bg-indigo-600/30 text-indigo-400 flex items-center justify-center">
            <Download className="w-5 h-5" />
          </div>
          <div>
            <h3 className="font-bold text-lg text-white">Export Solution</h3>
            <p className="text-xs text-slate-400">Choose your preferred export format</p>
          </div>
        </div>

        <div className="grid grid-cols-2 gap-3 pt-2">
          <button
            onClick={exportPDF}
            className="p-4 rounded-xl bg-slate-900 border border-slate-800 hover:border-indigo-500/50 flex flex-col items-center gap-2 group transition-colors"
          >
            <FileText className="w-6 h-6 text-rose-400 group-hover:scale-110 transition-transform" />
            <span className="text-xs font-semibold text-slate-200">PDF Document</span>
          </button>

          <button
            onClick={exportDOCX}
            className="p-4 rounded-xl bg-slate-900 border border-slate-800 hover:border-indigo-500/50 flex flex-col items-center gap-2 group transition-colors"
          >
            <FileCode className="w-6 h-6 text-blue-400 group-hover:scale-110 transition-transform" />
            <span className="text-xs font-semibold text-slate-200">Word (.doc)</span>
          </button>

          <button
            onClick={exportCSV}
            className="p-4 rounded-xl bg-slate-900 border border-slate-800 hover:border-indigo-500/50 flex flex-col items-center gap-2 group transition-colors"
          >
            <FileSpreadsheet className="w-6 h-6 text-emerald-400 group-hover:scale-110 transition-transform" />
            <span className="text-xs font-semibold text-slate-200">CSV Data</span>
          </button>

          <button
            onClick={onClose}
            className="p-4 rounded-xl bg-slate-900 border border-slate-800 hover:border-indigo-500/50 flex flex-col items-center gap-2 group transition-colors"
          >
            <ImageIcon className="w-6 h-6 text-amber-400 group-hover:scale-110 transition-transform" />
            <span className="text-xs font-semibold text-slate-200">Close</span>
          </button>
        </div>
      </div>
    </div>
  );
};
