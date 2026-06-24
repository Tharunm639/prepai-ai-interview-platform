import { useState, useCallback } from 'react';
import { useDropzone } from 'react-dropzone';
import { useAuth } from '../context/AuthContext';
import { useGemini } from '../hooks/useGemini';
import { getResumeAnalyzerPrompt } from '../utils/prompts';
import { api } from '../services/api';
import { toast } from 'react-hot-toast';
import * as pdfjsLib from 'pdfjs-dist';
import { UploadCloud, FileText, CheckCircle, AlertCircle, Briefcase, GraduationCap } from 'lucide-react';

// Initialize PDF.js worker
pdfjsLib.GlobalWorkerOptions.workerSrc = `//cdnjs.cloudflare.com/ajax/libs/pdf.js/\${pdfjsLib.version}/pdf.worker.min.mjs`;

export default function ResumeAnalyzer() {
  const { user } = useAuth();
  const { generate, isLoading } = useGemini();
  const [analysis, setAnalysis] = useState(null);

  const extractTextFromPDF = async (file) => {
    try {
      const arrayBuffer = await file.arrayBuffer();
      const pdf = await pdfjsLib.getDocument({ data: arrayBuffer }).promise;
      
      let fullText = '';
      for (let i = 1; i <= pdf.numPages; i++) {
        const page = await pdf.getPage(i);
        const textContent = await page.getTextContent();
        const pageText = textContent.items.map(item => item.str).join(' ');
        fullText += pageText + '\\n';
      }
      return fullText;
    } catch (error) {
      console.error('PDF parsing error:', error);
      throw new Error('Could not read PDF file. Make sure it is not password protected.');
    }
  };

  const onDrop = useCallback(async (acceptedFiles) => {
    const file = acceptedFiles[0];
    if (!file) return;

    if (file.type !== 'application/pdf') {
      toast.error('Please upload a PDF file');
      return;
    }

    try {
      toast.loading('Extracting text from PDF...', { id: 'pdf-upload' });
      const text = await extractTextFromPDF(file);
      
      toast.loading('Analyzing resume...', { id: 'pdf-upload' });
      const prompt = getResumeAnalyzerPrompt(text);
      const result = await generate(prompt, 'Analyzing resume...');
      
      // Save to Backend
      const analysisData = {
        date: new Date().toISOString(),
        ...result
      };
      
      if (user) {
        await api.createResumeAnalysis(analysisData);
      }
      
      setAnalysis(analysisData);
      toast.success('Analysis complete!', { id: 'pdf-upload' });
      
    } catch (error) {
      toast.error(error.message || 'Failed to analyze resume', { id: 'pdf-upload' });
    }
  }, [generate, user]);

  const { getRootProps, getInputProps, isDragActive } = useDropzone({
    onDrop,
    accept: { 'application/pdf': ['.pdf'] },
    maxFiles: 1
  });

  return (
    <div className="max-w-5xl mx-auto px-4 sm:px-6 lg:px-8 py-8">
      <div className="mb-8 text-center">
        <h1 className="text-3xl font-bold text-slate-900 dark:text-white">Resume Analyzer</h1>
        <p className="mt-2 text-slate-600 dark:text-slate-400">
          Upload your resume to get instant ATS scoring, keyword analysis, and actionable feedback.
        </p>
      </div>

      {!analysis && (
        <div 
          {...getRootProps()} 
          className={`card border-2 border-dashed flex flex-col items-center justify-center p-12 cursor-pointer transition-colors ${
            isDragActive 
              ? 'border-primary bg-blue-50 dark:bg-blue-900/10' 
              : 'border-slate-300 dark:border-slate-700 hover:border-primary hover:bg-slate-50 dark:hover:bg-slate-800/50'
          }`}
        >
          <input {...getInputProps()} />
          <div className="w-16 h-16 bg-blue-100 dark:bg-blue-900/30 text-primary rounded-full flex items-center justify-center mb-4">
            {isLoading ? (
               <div className="animate-spin rounded-full h-8 w-8 border-b-2 border-primary"></div>
            ) : (
               <UploadCloud className="w-8 h-8" />
            )}
          </div>
          <h3 className="text-xl font-semibold text-slate-900 dark:text-white mb-2">
            {isLoading ? 'Analyzing...' : isDragActive ? 'Drop your PDF here' : 'Drag & drop your resume PDF'}
          </h3>
          <p className="text-slate-500 dark:text-slate-400 text-sm">
            Or click to browse files (Max 5MB)
          </p>
        </div>
      )}

      {analysis && (
        <div className="space-y-8 animate-in fade-in slide-in-from-bottom-4 duration-500">
          <div className="flex justify-between items-center">
            <h2 className="text-2xl font-bold text-slate-900 dark:text-white">Analysis Results</h2>
            <button 
              onClick={() => setAnalysis(null)}
              className="btn-secondary"
            >
              Analyze Another Resume
            </button>
          </div>

          <div className="grid grid-cols-1 md:grid-cols-3 gap-6">
            {/* ATS Score */}
            <div className="card flex flex-col items-center justify-center py-8">
              <div className="relative w-32 h-32 flex items-center justify-center mb-4">
                <svg className="w-full h-full transform -rotate-90" viewBox="0 0 36 36">
                  <path
                    className="text-slate-200 dark:text-slate-700"
                    strokeWidth="4"
                    stroke="currentColor"
                    fill="none"
                    d="M18 2.0845 a 15.9155 15.9155 0 0 1 0 31.831 a 15.9155 15.9155 0 0 1 0 -31.831"
                  />
                  <path
                    className={`${analysis.atsScore >= 80 ? 'text-emerald-500' : analysis.atsScore >= 60 ? 'text-blue-500' : 'text-amber-500'}`}
                    strokeDasharray={`${analysis.atsScore}, 100`}
                    strokeWidth="4"
                    strokeLinecap="round"
                    stroke="currentColor"
                    fill="none"
                    d="M18 2.0845 a 15.9155 15.9155 0 0 1 0 31.831 a 15.9155 15.9155 0 0 1 0 -31.831"
                  />
                </svg>
                <div className="absolute flex flex-col items-center">
                  <span className="text-3xl font-bold text-slate-900 dark:text-white">{analysis.atsScore}</span>
                </div>
              </div>
              <h3 className="text-lg font-semibold text-slate-900 dark:text-white">ATS Compatibility Score</h3>
              <p className="text-sm text-slate-500 text-center mt-2 px-4">
                {analysis.atsScore >= 80 ? 'Great! Your resume is highly ATS friendly.' : 
                 analysis.atsScore >= 60 ? 'Good, but there is room for optimization.' : 
                 'Your resume might struggle to pass ATS systems. Please revise.'}
              </p>
            </div>

            {/* Strengths & Weaknesses */}
            <div className="card md:col-span-2 grid grid-cols-1 sm:grid-cols-2 gap-6">
              <div>
                <h4 className="flex items-center gap-2 text-emerald-700 dark:text-emerald-400 font-semibold mb-4 border-b border-slate-100 dark:border-slate-700 pb-2">
                  <CheckCircle className="w-5 h-5" /> Key Strengths
                </h4>
                <ul className="space-y-3">
                  {analysis.strengths?.map((s, i) => (
                    <li key={i} className="flex gap-2 text-sm text-slate-700 dark:text-slate-300">
                      <span className="text-emerald-500 shrink-0">•</span> {s}
                    </li>
                  ))}
                </ul>
              </div>
              <div>
                <h4 className="flex items-center gap-2 text-amber-700 dark:text-amber-400 font-semibold mb-4 border-b border-slate-100 dark:border-slate-700 pb-2">
                  <AlertCircle className="w-5 h-5" /> Areas to Improve
                </h4>
                <ul className="space-y-3">
                  {analysis.weaknesses?.map((w, i) => (
                    <li key={i} className="flex gap-2 text-sm text-slate-700 dark:text-slate-300">
                      <span className="text-amber-500 shrink-0">•</span> {w}
                    </li>
                  ))}
                </ul>
              </div>
            </div>
          </div>

          <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
            {/* Skills & Missing Keywords */}
            <div className="card space-y-6">
              <div>
                <h4 className="font-semibold text-slate-900 dark:text-white mb-3">Detected Skills</h4>
                <div className="flex flex-wrap gap-2">
                  {analysis.skills?.map((skill, i) => (
                    <span key={i} className="px-3 py-1 bg-blue-50 text-blue-700 dark:bg-blue-900/30 dark:text-blue-300 text-sm rounded-full border border-blue-100 dark:border-blue-800">
                      {skill}
                    </span>
                  ))}
                </div>
              </div>
              <div>
                <h4 className="font-semibold text-slate-900 dark:text-white mb-3">Missing Keywords to Consider</h4>
                <div className="flex flex-wrap gap-2">
                  {analysis.missingKeywords?.map((kw, i) => (
                    <span key={i} className="px-3 py-1 bg-amber-50 text-amber-700 dark:bg-amber-900/30 dark:text-amber-300 text-sm rounded-full border border-amber-100 dark:border-amber-800">
                      {kw}
                    </span>
                  ))}
                </div>
              </div>
            </div>

            {/* Recommended Roles */}
            <div className="card">
              <h4 className="font-semibold text-slate-900 dark:text-white mb-4">Recommended Roles</h4>
              <div className="space-y-3">
                {analysis.recommendedRoles?.map((role, i) => (
                  <div key={i} className="flex items-center justify-between p-3 rounded-lg border border-slate-200 dark:border-slate-700 hover:border-primary transition-colors cursor-pointer group">
                    <span className="font-medium text-slate-700 dark:text-slate-300 group-hover:text-primary transition-colors">{role}</span>
                    <Briefcase className="w-4 h-4 text-slate-400 group-hover:text-primary transition-colors" />
                  </div>
                ))}
              </div>
            </div>
          </div>
        </div>
      )}
    </div>
  );
}
