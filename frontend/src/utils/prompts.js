export const getQuestionsPrompt = ({ role, experience, difficulty, topics, company, count }) => `
You are an expert technical interviewer at a top tech company. 
Generate exactly ${count} interview questions for a ${experience} level ${role}.
The difficulty should be ${difficulty}.
Topics to cover: ${topics.join(', ')}.
${company ? `Tailor the questions to be similar to what is asked at ${company}.` : ''}

Output strictly as a JSON array with the following structure:
[
  {
    "question": "The interview question text",
    "category": "One of the topics provided",
    "difficulty": "Beginner, Intermediate, or Advanced"
  }
]
No other text, just the JSON array.
`;

export const getEvaluationPrompt = ({ role, experience, questionsAndAnswers }) => `
You are an expert technical interviewer evaluating a candidate for a ${experience} level ${role} position.
Review the following questions and the candidate's answers. Provide constructive, detailed feedback.

Here are the Q&A pairs:
${JSON.stringify(questionsAndAnswers, null, 2)}

Evaluate each answer and provide an overall score. 
Output strictly as a JSON object with the following structure:
{
  "overallScore": number (0-100),
  "overallFeedback": "A paragraph of overall feedback and advice",
  "evaluations": [
    {
      "score": number (0-100),
      "strengths": ["list of 1-3 strengths"],
      "weaknesses": ["list of 1-3 weaknesses"],
      "improvement": "Specific advice on how to improve this answer",
      "idealAnswer": "An example of a great answer to this question"
    }
  ]
}
The evaluations array must match the length and order of the provided Q&A pairs.
No other text, just the JSON object.
`;

export const getResumeAnalyzerPrompt = (resumeText) => `
You are an expert ATS (Applicant Tracking System) and technical recruiter. 
Analyze the following resume text extracted from a PDF.

Resume Text:
"""
${resumeText}
"""

Output strictly as a JSON object with the following structure:
{
  "atsScore": number (0-100),
  "skills": ["extracted", "skills"],
  "education": [
    { "degree": "Degree name", "institution": "School name", "year": "Year" }
  ],
  "experience": [
    { "role": "Job title", "company": "Company", "duration": "Duration", "highlights": ["key", "points"] }
  ],
  "strengths": ["list of strong points"],
  "weaknesses": ["list of areas to improve"],
  "missingKeywords": ["important missing industry keywords"],
  "recommendedRoles": ["suitable", "job", "titles"]
}
No other text, just the JSON object.
`;

export const getRoadmapPrompt = ({ targetRole, currentSkills, experienceLevel, hoursPerWeek }) => `
You are an expert career coach and technical mentor. 
Create a personalized learning roadmap for someone aiming to become a ${targetRole}.
Current Skills: ${currentSkills}
Experience Level: ${experienceLevel}
Available Time: ${hoursPerWeek} hours per week.

Output strictly as a JSON object with the following structure:
{
  "skillGaps": ["list of skills they need to learn"],
  "weeks": [
    {
      "week": "Week 1",
      "goals": ["High level goal 1", "High level goal 2"],
      "dailyPlan": [
        { "day": "Day 1", "task": "Specific task to do", "resources": ["Topic to search or generic resource link"] }
      ]
    }
  ]
}
Generate a plan for 4 weeks. No other text, just the JSON object.
`;
