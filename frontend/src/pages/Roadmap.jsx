import { useState, useEffect } from 'react';
import { useAuth } from '../context/AuthContext';
import { useGemini } from '../hooks/useGemini';
import { getRoadmapPrompt } from '../utils/prompts';
import { api } from '../services/api';
import { toast } from 'react-hot-toast';
import { Map, Clock, Target, List, ChevronRight, BookOpen } from 'lucide-react';

export default function Roadmap() {
  const { user } = useAuth();
  const { generate, isLoading } = useGemini();
  const [roadmap, setRoadmap] = useState(null);
  const [loadingHistory, setLoadingHistory] = useState(true);
  const [isGenerating, setIsGenerating] = useState(false); // Mode toggle
  
  const [formData, setFormData] = useState({
    targetRole: user?.targetRole || 'Full Stack Developer',
    currentSkills: 'HTML, CSS, basic JS',
    experienceLevel: 'Beginner',
    hoursPerWeek: 10
  });

  useEffect(() => {
    async function fetchLatestRoadmap() {
      if (!user) return;
      try {
        const roadmaps = await api.getRoadmaps();
        
        if (roadmaps && roadmaps.length > 0) {
          setRoadmap(roadmaps[0]);
        } else {
          setIsGenerating(true);
        }
      } catch (error) {
        console.error('Error fetching roadmap:', error);
      } finally {
        setLoadingHistory(false);
      }
    }
    fetchLatestRoadmap();
  }, [user]);

  const handleGenerate = async (e) => {
    e.preventDefault();
    if (!formData.currentSkills) {
      toast.error('Please enter your current skills');
      return;
    }

    try {
      const prompt = getRoadmapPrompt(formData);
      const result = await generate(prompt, 'Generating your personalized roadmap...');
      
      const newRoadmap = {
        createdAt: new Date().toISOString(),
        targetRole: formData.targetRole,
        ...result
      };

      if (user) {
        await api.createRoadmap(newRoadmap);
      }

      setRoadmap(newRoadmap);
      setIsGenerating(false);
      toast.success('Roadmap generated successfully!');
    } catch (error) {
      // Error is handled in useGemini hook
    }
  };

  if (loadingHistory) {
    return (
      <div className="max-w-4xl mx-auto px-4 py-8 animate-pulse">
        <div className="h-8 bg-slate-200 dark:bg-slate-700 rounded w-1/3 mb-8"></div>
        <div className="h-64 bg-slate-200 dark:bg-slate-700 rounded-xl mb-8"></div>
      </div>
    );
  }

  return (
    <div className="max-w-4xl mx-auto px-4 sm:px-6 lg:px-8 py-8">
      <div className="flex flex-col sm:flex-row justify-between items-start sm:items-center mb-8 gap-4">
        <div>
          <h1 className="text-3xl font-bold text-slate-900 dark:text-white flex items-center gap-3">
            <Map className="w-8 h-8 text-primary" />
            Learning Roadmap
          </h1>
          <p className="mt-2 text-slate-600 dark:text-slate-400">
            Your personalized path to becoming a {roadmap?.targetRole || formData.targetRole}.
          </p>
        </div>
        {roadmap && !isGenerating && (
          <button 
            onClick={() => setIsGenerating(true)}
            className="btn-secondary"
          >
            Generate New Plan
          </button>
        )}
      </div>

      {isGenerating ? (
        <form onSubmit={handleGenerate} className="card space-y-6 animate-in fade-in slide-in-from-bottom-4">
          <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
            <div>
              <label className="block text-sm font-medium text-slate-700 dark:text-slate-300 mb-2">
                Target Role
              </label>
              <input 
                type="text" 
                required
                className="input-field" 
                value={formData.targetRole}
                onChange={(e) => setFormData({...formData, targetRole: e.target.value})}
              />
            </div>
            <div>
              <label className="block text-sm font-medium text-slate-700 dark:text-slate-300 mb-2">
                Experience Level
              </label>
              <select 
                className="input-field"
                value={formData.experienceLevel}
                onChange={(e) => setFormData({...formData, experienceLevel: e.target.value})}
              >
                <option value="Beginner">Beginner</option>
                <option value="Intermediate">Intermediate</option>
                <option value="Advanced">Advanced</option>
              </select>
            </div>
            <div className="md:col-span-2">
              <label className="block text-sm font-medium text-slate-700 dark:text-slate-300 mb-2">
                Current Skills (Be honest)
              </label>
              <textarea 
                rows="3"
                className="input-field resize-y" 
                placeholder="e.g. HTML, CSS, JavaScript, Basic React"
                value={formData.currentSkills}
                onChange={(e) => setFormData({...formData, currentSkills: e.target.value})}
              ></textarea>
            </div>
            <div className="md:col-span-2">
              <label className="block text-sm font-medium text-slate-700 dark:text-slate-300 mb-2">
                Hours Available Per Week: {formData.hoursPerWeek}
              </label>
              <input 
                type="range" 
                min="2" 
                max="40" 
                step="2"
                className="w-full accent-primary" 
                value={formData.hoursPerWeek}
                onChange={(e) => setFormData({...formData, hoursPerWeek: Number(e.target.value)})}
              />
            </div>
          </div>
          
          <div className="flex justify-end gap-4 pt-4 border-t border-slate-200 dark:border-slate-700">
            {roadmap && (
              <button 
                type="button"
                onClick={() => setIsGenerating(false)}
                className="btn-secondary"
              >
                Cancel
              </button>
            )}
            <button 
              type="submit" 
              disabled={isLoading}
              className="btn-primary px-8"
            >
              {isLoading ? 'Generating...' : 'Generate Roadmap'}
            </button>
          </div>
        </form>
      ) : roadmap ? (
        <div className="space-y-8 animate-in fade-in">
          {/* Skill Gaps */}
          <div className="card">
            <h3 className="text-lg font-semibold text-slate-900 dark:text-white mb-4 flex items-center gap-2">
              <Target className="w-5 h-5 text-amber-500" />
              Focus Areas & Skill Gaps
            </h3>
            <div className="flex flex-wrap gap-2">
              {roadmap.skillGaps?.map((skill, index) => (
                <span key={index} className="px-3 py-1.5 bg-amber-50 text-amber-700 dark:bg-amber-900/30 dark:text-amber-300 text-sm font-medium rounded-lg border border-amber-100 dark:border-amber-800">
                  {skill}
                </span>
              ))}
            </div>
          </div>

          {/* Timeline */}
          <div className="space-y-6 relative before:absolute before:inset-0 before:ml-5 before:-translate-x-px md:before:mx-auto md:before:translate-x-0 before:h-full before:w-0.5 before:bg-gradient-to-b before:from-transparent before:via-slate-200 dark:before:via-slate-700 before:to-transparent">
            {roadmap.weeks?.map((week, index) => (
              <div key={index} className="relative flex items-center justify-between md:justify-normal md:odd:flex-row-reverse group is-active">
                <div className="flex items-center justify-center w-10 h-10 rounded-full border-4 border-slate-50 dark:border-darkBg bg-primary text-white shrink-0 md:order-1 md:group-odd:-translate-x-1/2 md:group-even:translate-x-1/2 shadow-sm z-10">
                  {index + 1}
                </div>
                
                <div className="w-[calc(100%-3rem)] md:w-[calc(50%-2.5rem)] card p-5 hover:border-primary transition-colors">
                  <div className="flex items-center justify-between mb-2">
                    <h4 className="font-bold text-lg text-slate-900 dark:text-white">{week.week}</h4>
                  </div>
                  
                  <div className="mb-4">
                    <h5 className="text-sm font-semibold text-slate-700 dark:text-slate-300 mb-2 flex items-center gap-1">
                      <Target className="w-4 h-4 text-primary" /> Goals
                    </h5>
                    <ul className="text-sm text-slate-600 dark:text-slate-400 space-y-1 list-disc list-inside">
                      {week.goals?.map((goal, i) => <li key={i}>{goal}</li>)}
                    </ul>
                  </div>

                  <div className="space-y-3">
                    <h5 className="text-sm font-semibold text-slate-700 dark:text-slate-300 flex items-center gap-1">
                      <List className="w-4 h-4 text-emerald-500" /> Daily Plan
                    </h5>
                    {week.dailyPlan?.map((day, i) => (
                      <div key={i} className="bg-slate-50 dark:bg-slate-900/50 p-3 rounded-lg border border-slate-100 dark:border-slate-800">
                        <div className="font-medium text-slate-900 dark:text-slate-100 text-sm mb-1">{day.day}</div>
                        <p className="text-sm text-slate-600 dark:text-slate-400 mb-2">{day.task}</p>
                        <div className="flex flex-wrap gap-1">
                          {day.resources?.map((res, r) => (
                            <span key={r} className="text-xs flex items-center gap-1 text-blue-600 dark:text-blue-400 bg-blue-50 dark:bg-blue-900/30 px-2 py-0.5 rounded">
                              <BookOpen className="w-3 h-3" /> {res}
                            </span>
                          ))}
                        </div>
                      </div>
                    ))}
                  </div>
                </div>
              </div>
            ))}
          </div>
        </div>
      ) : null}
    </div>
  );
}
