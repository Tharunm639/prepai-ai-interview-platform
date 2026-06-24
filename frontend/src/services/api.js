const API_URL = import.meta.env.VITE_API_URL || 'http://localhost:5000/api';

export const getHeaders = () => {
  const token = localStorage.getItem('token');
  return {
    'Content-Type': 'application/json',
    ...(token && { 'Authorization': `Bearer ${token}` })
  };
};

const handleErrorResponse = async (res, fallbackMessage) => {
  let errorMessage = fallbackMessage;
  try {
    const contentType = res.headers.get('content-type');
    if (contentType && contentType.includes('application/json')) {
      const err = await res.json();
      errorMessage = err.message || errorMessage;
    } else {
      const text = await res.text();
      errorMessage = text || errorMessage;
    }
  } catch (e) {
    // fallback
  }
  throw new Error(errorMessage);
};

export const api = {
  // Auth
  register: async (userData) => {
    const res = await fetch(`${API_URL}/auth/register`, {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify(userData)
    });
    if (!res.ok) {
      await handleErrorResponse(res, 'Registration failed');
    }
    return res.json();
  },
  
  login: async (credentials) => {
    const res = await fetch(`${API_URL}/auth/login`, {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify(credentials)
    });
    if (!res.ok) {
      await handleErrorResponse(res, 'Login failed');
    }
    return res.json();
  },

  getMe: async () => {
    const res = await fetch(`${API_URL}/auth/me`, {
      headers: getHeaders()
    });
    if (!res.ok) throw new Error('Failed to fetch user');
    return res.json();
  },

  // Interviews
  getInterviews: async () => {
    const res = await fetch(`${API_URL}/interviews`, { headers: getHeaders() });
    if (!res.ok) throw new Error('Failed to fetch interviews');
    return res.json();
  },

  createInterview: async (data) => {
    const res = await fetch(`${API_URL}/interviews`, {
      method: 'POST',
      headers: getHeaders(),
      body: JSON.stringify(data)
    });
    if (!res.ok) throw new Error('Failed to save interview');
    return res.json();
  },

  deleteInterview: async (id) => {
    const res = await fetch(`${API_URL}/interviews/${id}`, {
      method: 'DELETE',
      headers: getHeaders()
    });
    if (!res.ok) throw new Error('Failed to delete interview');
    return res.json();
  },

  // Resumes
  getResumes: async () => {
    const res = await fetch(`${API_URL}/resumes`, { headers: getHeaders() });
    if (!res.ok) throw new Error('Failed to fetch resumes');
    return res.json();
  },

  createResumeAnalysis: async (data) => {
    const res = await fetch(`${API_URL}/resumes`, {
      method: 'POST',
      headers: getHeaders(),
      body: JSON.stringify(data)
    });
    if (!res.ok) throw new Error('Failed to save resume analysis');
    return res.json();
  },

  // Roadmaps
  getRoadmaps: async () => {
    const res = await fetch(`${API_URL}/roadmaps`, { headers: getHeaders() });
    if (!res.ok) throw new Error('Failed to fetch roadmaps');
    return res.json();
  },

  createRoadmap: async (data) => {
    const res = await fetch(`${API_URL}/roadmaps`, {
      method: 'POST',
      headers: getHeaders(),
      body: JSON.stringify(data)
    });
    if (!res.ok) throw new Error('Failed to save roadmap');
    return res.json();
  }
};
