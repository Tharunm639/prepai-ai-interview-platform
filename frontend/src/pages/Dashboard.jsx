import { useState, useEffect } from 'react';
import { useAuth } from '../context/AuthContext';
import { api } from '../services/api';
import { Link } from 'react-router-dom';
import { ScoreBarChart, TrendLineChart, TopicDonutChart } from '../components/Charts';
import { PlayCircle, Target, TrendingUp, Award } from 'lucide-react';

export default function Dashboard() {
  const { user } = useAuth();
  const [sessions, setSessions] = useState([]);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    async function fetchDashboardData() {
      if (!user) return;
      try {
        const fetchedSessions = await api.getInterviews();
        // Limit to 10 for dashboard
        setSessions(fetchedSessions.slice(0, 10));
      } catch (error) {
        console.error('Error fetching dashboard data:', error);
      } finally {
        setLoading(false);
      }
    }

    fetchDashboardData();
  }, [user]);

  if (loading) {
    return (
      <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-8 animate-pulse">
        <div className="h-8 bg-slate-200 dark:bg-slate-700 rounded w-1/4 mb-8"></div>
        <div className="grid grid-cols-1 md:grid-cols-3 gap-6 mb-8">
          {[1, 2, 3].map(i => <div key={i} className="h-32 bg-slate-200 dark:bg-slate-700 rounded-xl"></div>)}
        </div>
        <div className="grid grid-cols-1 lg:grid-cols-2 gap-6 mb-8">
          <div className="h-64 bg-slate-200 dark:bg-slate-700 rounded-xl"></div>
          <div className="h-64 bg-slate-200 dark:bg-slate-700 rounded-xl"></div>
        </div>
      </div>
    );
  }

  // Calculate metrics
  const totalInterviews = sessions.length;
  const avgScore = totalInterviews > 0 
    ? Math.round(sessions.reduce((acc, curr) => acc + curr.score, 0) / totalInterviews) 
    : 0;
  const bestScore = totalInterviews > 0 
    ? Math.max(...sessions.map(s => s.score)) 
    : 0;

  // Prepare chart data
  const chartData = [...sessions].reverse().map(s => ({
    name: new Date(s.date).toLocaleDateString(undefined, { month: 'short', day: 'numeric' }),
    score: s.score
  }));

  const topicData = [
    { name: 'DSA', value: 35 },
    { name: 'System Design', value: 25 },
    { name: 'React', value: 20 },
    { name: 'Node.js', value: 20 },
  ]; // Mock data for donut chart since we don't have topic level breakdown yet.

  return (
    <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-8">
      <div className="flex flex-col sm:flex-row justify-between items-start sm:items-center mb-8 gap-4">
        <div>
          <h1 className="text-3xl font-bold text-slate-900 dark:text-white">
            Welcome back, {user?.name || 'User'}! 👋
          </h1>
          <p className="mt-2 text-slate-600 dark:text-slate-400">
            Target Role: <span className="font-medium text-primary">{user?.targetRole || 'Not set'}</span>
          </p>
        </div>
        <Link to="/interview" className="btn-primary inline-flex items-center gap-2">
          <PlayCircle className="w-5 h-5" />
          Start Mock Interview
        </Link>
      </div>

      {/* Metrics Cards */}
      <div className="grid grid-cols-1 md:grid-cols-3 gap-6 mb-8">
        <div className="card flex items-center p-6">
          <div className="p-3 rounded-lg bg-blue-100 dark:bg-blue-900/30 text-blue-600 dark:text-blue-400 mr-4">
            <Target className="w-8 h-8" />
          </div>
          <div>
            <p className="text-sm font-medium text-slate-500 dark:text-slate-400">Total Interviews</p>
            <h3 className="text-2xl font-bold text-slate-900 dark:text-white">{totalInterviews}</h3>
          </div>
        </div>
        <div className="card flex items-center p-6">
          <div className="p-3 rounded-lg bg-emerald-100 dark:bg-emerald-900/30 text-emerald-600 dark:text-emerald-400 mr-4">
            <TrendingUp className="w-8 h-8" />
          </div>
          <div>
            <p className="text-sm font-medium text-slate-500 dark:text-slate-400">Average Score</p>
            <h3 className="text-2xl font-bold text-slate-900 dark:text-white">{avgScore}%</h3>
          </div>
        </div>
        <div className="card flex items-center p-6">
          <div className="p-3 rounded-lg bg-amber-100 dark:bg-amber-900/30 text-amber-600 dark:text-amber-400 mr-4">
            <Award className="w-8 h-8" />
          </div>
          <div>
            <p className="text-sm font-medium text-slate-500 dark:text-slate-400">Best Score</p>
            <h3 className="text-2xl font-bold text-slate-900 dark:text-white">{bestScore}%</h3>
          </div>
        </div>
      </div>

      {/* Charts */}
      {totalInterviews > 0 ? (
        <div className="grid grid-cols-1 lg:grid-cols-2 gap-6 mb-8">
          <div className="card h-96 flex flex-col">
            <h3 className="text-lg font-semibold text-slate-900 dark:text-white mb-4">Recent Performance</h3>
            <div className="flex-1 min-h-0">
              <ScoreBarChart data={chartData} />
            </div>
          </div>
          <div className="card h-96 flex flex-col">
            <h3 className="text-lg font-semibold text-slate-900 dark:text-white mb-4">Score Trend</h3>
            <div className="flex-1 min-h-0">
              <TrendLineChart data={chartData} />
            </div>
          </div>
        </div>
      ) : (
        <div className="card text-center py-16 mb-8">
          <div className="mx-auto w-16 h-16 bg-slate-100 dark:bg-slate-800 rounded-full flex items-center justify-center mb-4">
            <Target className="w-8 h-8 text-slate-400" />
          </div>
          <h3 className="text-lg font-semibold text-slate-900 dark:text-white mb-2">No interviews yet</h3>
          <p className="text-slate-500 dark:text-slate-400 max-w-sm mx-auto mb-6">
            Start your first mock interview to get AI-powered feedback and track your progress here.
          </p>
          <Link to="/interview" className="btn-primary">
            Start First Interview
          </Link>
        </div>
      )}

      {/* Recent Interviews List */}
      {totalInterviews > 0 && (
        <div className="card overflow-hidden">
          <h3 className="text-lg font-semibold text-slate-900 dark:text-white mb-4 px-2">Recent Sessions</h3>
          <div className="overflow-x-auto">
            <table className="w-full text-left border-collapse">
              <thead>
                <tr className="border-b border-slate-200 dark:border-slate-700">
                  <th className="py-3 px-4 text-sm font-semibold text-slate-600 dark:text-slate-400">Role & Date</th>
                  <th className="py-3 px-4 text-sm font-semibold text-slate-600 dark:text-slate-400">Score</th>
                  <th className="py-3 px-4 text-sm font-semibold text-slate-600 dark:text-slate-400 hidden sm:table-cell">Topics</th>
                  <th className="py-3 px-4 text-sm font-semibold text-slate-600 dark:text-slate-400">Action</th>
                </tr>
              </thead>
              <tbody>
                {sessions.slice(0, 5).map((session) => (
                  <tr key={session._id} className="border-b border-slate-100 dark:border-slate-800 last:border-0 hover:bg-slate-50 dark:hover:bg-slate-800/50 transition-colors">
                    <td className="py-4 px-4">
                      <div className="font-medium text-slate-900 dark:text-slate-100">{session.role}</div>
                      <div className="text-sm text-slate-500">{new Date(session.date).toLocaleDateString()}</div>
                    </td>
                    <td className="py-4 px-4">
                      <span className={`inline-flex items-center px-2.5 py-0.5 rounded-full text-xs font-medium ${
                        session.score >= 80 ? 'bg-emerald-100 text-emerald-800 dark:bg-emerald-900/30 dark:text-emerald-400' :
                        session.score >= 60 ? 'bg-blue-100 text-blue-800 dark:bg-blue-900/30 dark:text-blue-400' :
                        'bg-amber-100 text-amber-800 dark:bg-amber-900/30 dark:text-amber-400'
                      }`}>
                        {session.score}%
                      </span>
                    </td>
                    <td className="py-4 px-4 hidden sm:table-cell">
                      <div className="flex flex-wrap gap-1">
                        {session.topics?.slice(0, 2).map((topic, i) => (
                          <span key={i} className="text-xs bg-slate-100 dark:bg-slate-700 text-slate-600 dark:text-slate-300 px-2 py-1 rounded">
                            {topic}
                          </span>
                        ))}
                        {session.topics?.length > 2 && (
                          <span className="text-xs text-slate-500 py-1">+{session.topics.length - 2} more</span>
                        )}
                      </div>
                    </td>
                    <td className="py-4 px-4">
                      <Link to={`/history/${session._id}`} className="text-sm font-medium text-primary hover:text-blue-600">
                        View Details
                      </Link>
                    </td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        </div>
      )}
    </div>
  );
}
