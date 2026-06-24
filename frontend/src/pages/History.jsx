import { useState, useEffect } from 'react';
import { useAuth } from '../context/AuthContext';
import { api } from '../services/api';
import { Link } from 'react-router-dom';
import { toast } from 'react-hot-toast';
import { Clock, Target, Calendar, Trash2, Eye, Award } from 'lucide-react';

export default function History() {
  const { user } = useAuth();
  const [sessions, setSessions] = useState([]);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    fetchHistory();
  }, [user]);

  async function fetchHistory() {
    if (!user) return;
    try {
      setLoading(true);
      const fetchedSessions = await api.getInterviews();
      setSessions(fetchedSessions);
    } catch (error) {
      console.error('Error fetching history:', error);
      toast.error('Failed to load interview history');
    } finally {
      setLoading(false);
    }
  }

  const handleDelete = async (id) => {
    if (!window.confirm('Are you sure you want to delete this session?')) return;
    
    try {
      await api.deleteInterview(id);
      setSessions(sessions.filter(s => s._id !== id));
      toast.success('Session deleted successfully');
    } catch (error) {
      console.error('Error deleting session:', error);
      toast.error('Failed to delete session');
    }
  };

  if (loading) {
    return (
      <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-8 animate-pulse">
        <div className="h-8 bg-slate-200 dark:bg-slate-700 rounded w-1/4 mb-8"></div>
        <div className="space-y-4">
          {[1, 2, 3, 4].map(i => <div key={i} className="h-24 bg-slate-200 dark:bg-slate-700 rounded-xl"></div>)}
        </div>
      </div>
    );
  }

  return (
    <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-8">
      <div className="flex flex-col sm:flex-row justify-between items-start sm:items-center mb-8 gap-4">
        <div>
          <h1 className="text-3xl font-bold text-slate-900 dark:text-white flex items-center gap-3">
            <Clock className="w-8 h-8 text-primary" />
            Interview History
          </h1>
          <p className="mt-2 text-slate-600 dark:text-slate-400">
            Review your past mock interviews and track your progress over time.
          </p>
        </div>
        <Link to="/interview" className="btn-primary">
          New Interview
        </Link>
      </div>

      {sessions.length === 0 ? (
        <div className="card text-center py-16">
          <div className="mx-auto w-16 h-16 bg-slate-100 dark:bg-slate-800 rounded-full flex items-center justify-center mb-4">
            <Target className="w-8 h-8 text-slate-400" />
          </div>
          <h3 className="text-lg font-semibold text-slate-900 dark:text-white mb-2">No history found</h3>
          <p className="text-slate-500 dark:text-slate-400 max-w-sm mx-auto mb-6">
            You haven't completed any mock interviews yet. Start one to see your results here.
          </p>
        </div>
      ) : (
        <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6">
          {sessions.map((session) => (
            <div key={session._id} className="card hover:shadow-md transition-shadow relative group">
              <div className="flex justify-between items-start mb-4">
                <div>
                  <h3 className="text-lg font-bold text-slate-900 dark:text-white leading-tight mb-1">
                    {session.role}
                  </h3>
                  <div className="flex items-center gap-1 text-sm text-slate-500 dark:text-slate-400">
                    <Calendar className="w-3.5 h-3.5" />
                    {new Date(session.date).toLocaleDateString(undefined, { year: 'numeric', month: 'short', day: 'numeric' })}
                  </div>
                </div>
                <div className={`px-3 py-1 rounded-full text-sm font-bold shrink-0 flex items-center gap-1 ${
                  session.score >= 80 ? 'bg-emerald-100 text-emerald-800 dark:bg-emerald-900/30 dark:text-emerald-400' :
                  session.score >= 60 ? 'bg-blue-100 text-blue-800 dark:bg-blue-900/30 dark:text-blue-400' :
                  'bg-amber-100 text-amber-800 dark:bg-amber-900/30 dark:text-amber-400'
                }`}>
                  <Award className="w-4 h-4" />
                  {session.score}%
                </div>
              </div>
              
              <div className="flex flex-wrap gap-1 mb-6">
                {session.topics?.slice(0, 3).map((topic, i) => (
                  <span key={i} className="text-xs bg-slate-100 dark:bg-slate-800 text-slate-600 dark:text-slate-300 px-2 py-1 rounded border border-slate-200 dark:border-slate-700">
                    {topic}
                  </span>
                ))}
                {session.topics?.length > 3 && (
                  <span className="text-xs text-slate-500 py-1">+{session.topics.length - 3}</span>
                )}
              </div>

              <div className="flex items-center justify-between border-t border-slate-100 dark:border-slate-800 pt-4">
                <span className="text-sm text-slate-500 dark:text-slate-400">
                  {session.totalQuestions} Questions • {session.difficulty}
                </span>
                <div className="flex items-center gap-2">
                  <button 
                    onClick={() => handleDelete(session._id)}
                    className="p-2 text-slate-400 hover:text-red-500 hover:bg-red-50 dark:hover:bg-red-900/20 rounded-lg transition-colors opacity-0 group-hover:opacity-100 focus:opacity-100"
                    title="Delete session"
                  >
                    <Trash2 className="w-4 h-4" />
                  </button>
                  <button 
                    className="text-primary hover:text-blue-700 text-sm font-medium flex items-center gap-1 px-3 py-1.5 hover:bg-blue-50 dark:hover:bg-blue-900/20 rounded-lg transition-colors"
                    onClick={() => toast('Details view coming soon. In a real app this would route to a detailed results page.', { icon: 'ℹ️' })}
                  >
                    <Eye className="w-4 h-4" /> View
                  </button>
                </div>
              </div>
            </div>
          ))}
        </div>
      )}
    </div>
  );
}
