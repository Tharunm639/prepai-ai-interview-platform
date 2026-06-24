import { useState, useEffect } from 'react';
import { useInterview } from '../context/InterviewContext';
import { useGemini } from '../hooks/useGemini';
import { useAuth } from '../context/AuthContext';
import { getQuestionsPrompt, getEvaluationPrompt } from '../utils/prompts';
import { api } from '../services/api';
import { toast } from 'react-hot-toast';
import { 
  Briefcase, GraduationCap, BarChart, BookOpen, Building, 
  ChevronRight, Timer, CheckCircle, AlertCircle
} from 'lucide-react';

export default function MockInterview() {
  const { state, dispatch } = useInterview();
  
  if (state.status === 'setup') {
    return <InterviewSetup />;
  }
  
  if (state.status === 'in-progress') {
    return <InterviewSession />;
  }

  if (state.status === 'evaluating') {
    return <InterviewEvaluating />;
  }

  if (state.status === 'completed') {
    return <InterviewResults />;
  }

  return null;
}

function InterviewSetup() {
  const { dispatch } = useInterview();
  const { generate, isLoading } = useGemini();
  const { user } = useAuth();

  const [formData, setFormData] = useState({
    role: user?.targetRole || 'Software Engineer',
    experience: 'Fresher',
    difficulty: 'Beginner',
    topics: ['DSA', 'HR'],
    company: '',
    count: 5
  });

  const availableTopics = ['DSA', 'System Design', 'OOP', 'DBMS', 'OS', 'SQL', 'HR', 'Behavioral', 'React', 'Node.js', 'Python', 'Machine Learning'];

  const handleTopicToggle = (topic) => {
    setFormData(prev => ({
      ...prev,
      topics: prev.topics.includes(topic)
        ? prev.topics.filter(t => t !== topic)
        : [...prev.topics, topic]
    }));
  };

  const handleStart = async (e) => {
    e.preventDefault();
    if (formData.topics.length === 0) {
      toast.error('Please select at least one topic');
      return;
    }

    try {
      const prompt = getQuestionsPrompt(formData);
      const generatedQuestions = await generate(prompt, 'Generating questions...');
      
      if (!Array.isArray(generatedQuestions)) {
         throw new Error('Invalid format received from AI');
      }

      dispatch({
        type: 'START_INTERVIEW',
        payload: {
          setupParams: formData,
          questions: generatedQuestions
        }
      });
    } catch (error) {
      console.error(error);
    }
  };

  return (
    <div className="max-w-4xl mx-auto px-4 sm:px-6 lg:px-8 py-8">
      <div className="mb-8">
        <h1 className="text-3xl font-bold text-slate-900 dark:text-white">Configure Mock Interview</h1>
        <p className="mt-2 text-slate-600 dark:text-slate-400">Tailor your interview experience to your specific goals.</p>
      </div>

      <form onSubmit={handleStart} className="card space-y-8">
        <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
          {/* Role */}
          <div>
            <label className="block text-sm font-medium text-slate-700 dark:text-slate-300 mb-2 flex items-center gap-2">
              <Briefcase className="w-4 h-4" /> Target Role
            </label>
            <input 
              type="text" 
              required
              className="input-field" 
              value={formData.role}
              onChange={(e) => setFormData({...formData, role: e.target.value})}
            />
          </div>

          {/* Experience */}
          <div>
            <label className="block text-sm font-medium text-slate-700 dark:text-slate-300 mb-2 flex items-center gap-2">
              <GraduationCap className="w-4 h-4" /> Experience Level
            </label>
            <select 
              className="input-field"
              value={formData.experience}
              onChange={(e) => setFormData({...formData, experience: e.target.value})}
            >
              <option value="Fresher">Fresher</option>
              <option value="1-3 Years">1-3 Years</option>
              <option value="3-5 Years">3-5 Years</option>
              <option value="5+ Years">5+ Years</option>
            </select>
          </div>

          {/* Difficulty */}
          <div>
            <label className="block text-sm font-medium text-slate-700 dark:text-slate-300 mb-2 flex items-center gap-2">
              <BarChart className="w-4 h-4" /> Difficulty
            </label>
            <select 
              className="input-field"
              value={formData.difficulty}
              onChange={(e) => setFormData({...formData, difficulty: e.target.value})}
            >
              <option value="Beginner">Beginner</option>
              <option value="Intermediate">Intermediate</option>
              <option value="Advanced">Advanced</option>
            </select>
          </div>

          {/* Company */}
          <div>
            <label className="block text-sm font-medium text-slate-700 dark:text-slate-300 mb-2 flex items-center gap-2">
              <Building className="w-4 h-4" /> Target Company (Optional)
            </label>
            <input 
              type="text" 
              placeholder="e.g. Google, Amazon"
              className="input-field" 
              value={formData.company}
              onChange={(e) => setFormData({...formData, company: e.target.value})}
            />
          </div>
          
          {/* Question Count */}
          <div>
            <label className="block text-sm font-medium text-slate-700 dark:text-slate-300 mb-2 flex items-center gap-2">
              <Timer className="w-4 h-4" /> Number of Questions
            </label>
            <select 
              className="input-field"
              value={formData.count}
              onChange={(e) => setFormData({...formData, count: Number(e.target.value)})}
            >
              <option value={5}>5 Questions (Short)</option>
              <option value={10}>10 Questions (Standard)</option>
              <option value={15}>15 Questions (Long)</option>
            </select>
          </div>
        </div>

        {/* Topics */}
        <div>
          <label className="block text-sm font-medium text-slate-700 dark:text-slate-300 mb-4 flex items-center gap-2">
            <BookOpen className="w-4 h-4" /> Topics to Cover
          </label>
          <div className="flex flex-wrap gap-2">
            {availableTopics.map(topic => (
              <button
                key={topic}
                type="button"
                onClick={() => handleTopicToggle(topic)}
                className={`px-4 py-2 rounded-full text-sm font-medium transition-colors ${
                  formData.topics.includes(topic)
                    ? 'bg-primary text-white shadow-md'
                    : 'bg-slate-100 dark:bg-slate-800 text-slate-600 dark:text-slate-300 hover:bg-slate-200 dark:hover:bg-slate-700'
                }`}
              >
                {topic}
              </button>
            ))}
          </div>
        </div>

        <div className="pt-4 border-t border-slate-200 dark:border-slate-700 flex justify-end">
          <button 
            type="submit" 
            disabled={isLoading}
            className="btn-primary flex items-center gap-2 px-8 py-3 text-lg"
          >
            {isLoading ? 'Generating Questions...' : 'Start Interview'}
            {!isLoading && <ChevronRight className="w-5 h-5" />}
          </button>
        </div>
      </form>
    </div>
  );
}

function InterviewSession() {
  const { state, dispatch } = useInterview();
  const { generate } = useGemini();
  const { user } = useAuth();
  const [currentAnswer, setCurrentAnswer] = useState(state.answers[state.currentIndex] || '');
  const [timeLeft, setTimeLeft] = useState(120); // 2 minutes per question

  const question = state.questions[state.currentIndex];
  const isLastQuestion = state.currentIndex === state.questions.length - 1;

  useEffect(() => {
    setCurrentAnswer(state.answers[state.currentIndex] || '');
    setTimeLeft(120);
  }, [state.currentIndex]);

  useEffect(() => {
    if (timeLeft <= 0) return;
    const timer = setInterval(() => setTimeLeft(prev => prev - 1), 1000);
    return () => clearInterval(timer);
  }, [timeLeft]);

  const handleNext = () => {
    dispatch({ type: 'SAVE_ANSWER', payload: currentAnswer });
    if (!isLastQuestion) {
      dispatch({ type: 'NEXT_QUESTION' });
    } else {
      finishAndEvaluate();
    }
  };

  const finishAndEvaluate = async () => {
    // Save the final answer first
    dispatch({ type: 'SAVE_ANSWER', payload: currentAnswer });
    dispatch({ type: 'START_EVALUATION' });

    try {
      const qna = state.questions.map((q, i) => ({
        question: q.question,
        category: q.category,
        userAnswer: i === state.currentIndex ? currentAnswer : state.answers[i] || 'No answer provided'
      }));

      const prompt = getEvaluationPrompt({
        role: state.setupParams.role,
        experience: state.setupParams.experience,
        questionsAndAnswers: qna
      });

      const evaluation = await generate(prompt, 'Evaluating your answers...');
      
      // Save to Backend
      const sessionData = {
        role: state.setupParams.role,
        experience: state.setupParams.experience,
        difficulty: state.setupParams.difficulty,
        topics: state.setupParams.topics,
        score: evaluation.overallScore,
        totalQuestions: state.questions.length,
        date: new Date().toISOString(),
        questions: qna.map((item, i) => ({
          ...item,
          ...evaluation.evaluations[i]
        }))
      };

      const savedSession = await api.createInterview(sessionData);

      dispatch({ 
        type: 'FINISH_EVALUATION', 
        payload: { evaluation, sessionId: savedSession._id } 
      });

    } catch (error) {
      console.error("Evaluation failed", error);
      // Even if failed, let user see they completed it, but handle error state gracefully in real app.
      toast.error('Evaluation failed. Please try again.');
      // Revert to in-progress to allow retry
      dispatch({ type: 'START_INTERVIEW', payload: { setupParams: state.setupParams, questions: state.questions } });
    }
  };

  return (
    <div className="max-w-4xl mx-auto px-4 sm:px-6 lg:px-8 py-8">
      {/* Progress */}
      <div className="mb-8">
        <div className="flex justify-between items-center mb-2">
          <span className="text-sm font-medium text-slate-500 dark:text-slate-400">
            Question {state.currentIndex + 1} of {state.questions.length}
          </span>
          <span className={`text-sm font-medium flex items-center gap-1 ${timeLeft < 30 ? 'text-red-500' : 'text-slate-500 dark:text-slate-400'}`}>
            <Timer className="w-4 h-4" /> {Math.floor(timeLeft / 60)}:{(timeLeft % 60).toString().padStart(2, '0')}
          </span>
        </div>
        <div className="w-full bg-slate-200 dark:bg-slate-700 rounded-full h-2.5">
          <div 
            className="bg-primary h-2.5 rounded-full transition-all duration-300" 
            style={{ width: `${((state.currentIndex + 1) / state.questions.length) * 100}%` }}
          ></div>
        </div>
      </div>

      {/* Question Card */}
      <div className="card mb-6">
        <div className="flex gap-2 mb-4">
          <span className="px-2.5 py-0.5 rounded-full text-xs font-medium bg-blue-100 text-blue-800 dark:bg-blue-900/30 dark:text-blue-400">
            {question.category}
          </span>
          <span className="px-2.5 py-0.5 rounded-full text-xs font-medium bg-purple-100 text-purple-800 dark:bg-purple-900/30 dark:text-purple-400">
            {question.difficulty}
          </span>
        </div>
        <h2 className="text-xl md:text-2xl font-semibold text-slate-900 dark:text-white leading-relaxed">
          {question.question}
        </h2>
      </div>

      {/* Answer Area */}
      <div className="mb-6">
        <label className="block text-sm font-medium text-slate-700 dark:text-slate-300 mb-2">
          Your Answer
        </label>
        <textarea
          rows={8}
          className="input-field resize-y"
          placeholder="Type your answer here..."
          value={currentAnswer}
          onChange={(e) => setCurrentAnswer(e.target.value)}
        ></textarea>
      </div>

      <div className="flex justify-between items-center">
        <button
          className="btn-secondary"
          onClick={() => {
             // Let them skip
             setCurrentAnswer('Skipped');
             handleNext();
          }}
        >
          Skip Question
        </button>
        <button
          className="btn-primary flex items-center gap-2 px-6"
          onClick={handleNext}
        >
          {isLastQuestion ? 'Finish & Evaluate' : 'Next Question'}
          {!isLastQuestion && <ChevronRight className="w-5 h-5" />}
        </button>
      </div>
    </div>
  );
}

function InterviewEvaluating() {
  return (
    <div className="min-h-[60vh] flex flex-col items-center justify-center px-4">
      <div className="animate-spin rounded-full h-16 w-16 border-b-4 border-primary mb-6"></div>
      <h2 className="text-2xl font-bold text-slate-900 dark:text-white mb-2">Analyzing your answers...</h2>
      <p className="text-slate-500 dark:text-slate-400 text-center max-w-md">
        Our AI is evaluating your responses, identifying your strengths, and generating personalized improvement suggestions. This might take a minute.
      </p>
    </div>
  );
}

function InterviewResults() {
  const { state, dispatch } = useInterview();
  const { evaluation, questions, answers } = state;

  if (!evaluation) return null;

  return (
    <div className="max-w-5xl mx-auto px-4 sm:px-6 lg:px-8 py-8">
      <div className="flex flex-col md:flex-row justify-between items-start md:items-center mb-8 gap-4">
        <div>
          <h1 className="text-3xl font-bold text-slate-900 dark:text-white">Interview Results</h1>
          <p className="mt-2 text-slate-600 dark:text-slate-400">Detailed feedback and analysis of your performance.</p>
        </div>
        <div className="flex gap-4">
          <button 
            onClick={() => window.print()}
            className="btn-secondary"
          >
            Download Report
          </button>
          <button 
            onClick={() => dispatch({ type: 'RESET' })}
            className="btn-primary"
          >
            Start New Interview
          </button>
        </div>
      </div>

      {/* Overall Score Card */}
      <div className="card mb-8 bg-gradient-to-br from-slate-50 to-blue-50 dark:from-slate-800 dark:to-slate-800/50 border-blue-100 dark:border-blue-900/30">
        <div className="flex flex-col md:flex-row items-center gap-8">
          <div className="relative w-40 h-40 flex items-center justify-center shrink-0">
            <svg className="w-full h-full transform -rotate-90" viewBox="0 0 36 36">
              <path
                className="text-slate-200 dark:text-slate-700"
                strokeWidth="3"
                stroke="currentColor"
                fill="none"
                d="M18 2.0845 a 15.9155 15.9155 0 0 1 0 31.831 a 15.9155 15.9155 0 0 1 0 -31.831"
              />
              <path
                className={`${evaluation.overallScore >= 80 ? 'text-emerald-500' : evaluation.overallScore >= 60 ? 'text-blue-500' : 'text-amber-500'}`}
                strokeDasharray={`${evaluation.overallScore}, 100`}
                strokeWidth="3"
                strokeLinecap="round"
                stroke="currentColor"
                fill="none"
                d="M18 2.0845 a 15.9155 15.9155 0 0 1 0 31.831 a 15.9155 15.9155 0 0 1 0 -31.831"
              />
            </svg>
            <div className="absolute flex flex-col items-center">
              <span className="text-4xl font-bold text-slate-900 dark:text-white">{evaluation.overallScore}%</span>
              <span className="text-xs text-slate-500 font-medium">Overall Score</span>
            </div>
          </div>
          <div>
            <h3 className="text-xl font-bold text-slate-900 dark:text-white mb-2">Overall Feedback</h3>
            <p className="text-slate-700 dark:text-slate-300 leading-relaxed">
              {evaluation.overallFeedback}
            </p>
          </div>
        </div>
      </div>

      {/* Detailed Breakdown */}
      <div className="space-y-8">
        <h3 className="text-2xl font-bold text-slate-900 dark:text-white border-b border-slate-200 dark:border-slate-700 pb-4">Question Breakdown</h3>
        
        {questions.map((q, index) => {
          const evalData = evaluation.evaluations[index];
          if (!evalData) return null;

          return (
            <div key={index} className="card">
              <div className="flex justify-between items-start gap-4 mb-4">
                <h4 className="text-lg font-semibold text-slate-900 dark:text-white">
                  <span className="text-primary mr-2">Q{index + 1}.</span>
                  {q.question}
                </h4>
                <div className={`px-3 py-1 rounded-full text-sm font-bold shrink-0 ${
                  evalData.score >= 80 ? 'bg-emerald-100 text-emerald-800 dark:bg-emerald-900/30 dark:text-emerald-400' :
                  evalData.score >= 60 ? 'bg-blue-100 text-blue-800 dark:bg-blue-900/30 dark:text-blue-400' :
                  'bg-amber-100 text-amber-800 dark:bg-amber-900/30 dark:text-amber-400'
                }`}>
                  {evalData.score}/100
                </div>
              </div>

              <div className="mb-6">
                <p className="text-sm font-medium text-slate-500 dark:text-slate-400 mb-1">Your Answer:</p>
                <div className="p-4 bg-slate-50 dark:bg-slate-900/50 rounded-lg text-slate-700 dark:text-slate-300 whitespace-pre-wrap text-sm border border-slate-200 dark:border-slate-700">
                  {answers[index] || 'No answer provided'}
                </div>
              </div>

              <div className="grid grid-cols-1 md:grid-cols-2 gap-6 mb-6">
                <div>
                  <h5 className="flex items-center gap-2 text-emerald-700 dark:text-emerald-400 font-semibold mb-2 text-sm">
                    <CheckCircle className="w-4 h-4" /> Strengths
                  </h5>
                  <ul className="list-disc list-inside text-slate-600 dark:text-slate-400 text-sm space-y-1">
                    {evalData.strengths?.map((s, i) => <li key={i}>{s}</li>)}
                  </ul>
                </div>
                <div>
                  <h5 className="flex items-center gap-2 text-amber-700 dark:text-amber-400 font-semibold mb-2 text-sm">
                    <AlertCircle className="w-4 h-4" /> Areas for Improvement
                  </h5>
                  <ul className="list-disc list-inside text-slate-600 dark:text-slate-400 text-sm space-y-1">
                    {evalData.weaknesses?.map((w, i) => <li key={i}>{w}</li>)}
                  </ul>
                </div>
              </div>

              <div className="space-y-4">
                <div>
                  <p className="text-sm font-medium text-slate-700 dark:text-slate-300 mb-1">Actionable Advice:</p>
                  <p className="text-sm text-slate-600 dark:text-slate-400">{evalData.improvement}</p>
                </div>
                <div>
                  <p className="text-sm font-medium text-primary mb-1">Ideal Answer Framework:</p>
                  <div className="p-4 bg-blue-50 dark:bg-blue-900/20 rounded-lg text-slate-700 dark:text-slate-300 whitespace-pre-wrap text-sm border border-blue-100 dark:border-blue-900/30">
                    {evalData.idealAnswer}
                  </div>
                </div>
              </div>
            </div>
          );
        })}
      </div>
    </div>
  );
}
