import { createContext, useContext, useReducer } from 'react';

const InterviewContext = createContext();

const initialState = {
  status: 'setup', // setup, in-progress, evaluating, completed
  setupParams: null, // role, experience, difficulty, etc.
  questions: [], // The generated questions
  currentIndex: 0, // Current question index
  answers: [], // User's answers
  evaluation: null, // The final evaluation result
  sessionId: null, // Firestore document ID if saved
};

function interviewReducer(state, action) {
  switch (action.type) {
    case 'START_INTERVIEW':
      return {
        ...initialState,
        status: 'in-progress',
        setupParams: action.payload.setupParams,
        questions: action.payload.questions,
        answers: new Array(action.payload.questions.length).fill(''),
      };
    case 'SAVE_ANSWER':
      const newAnswers = [...state.answers];
      newAnswers[state.currentIndex] = action.payload;
      return { ...state, answers: newAnswers };
    case 'NEXT_QUESTION':
      return { ...state, currentIndex: state.currentIndex + 1 };
    case 'PREV_QUESTION':
      return { ...state, currentIndex: Math.max(0, state.currentIndex - 1) };
    case 'START_EVALUATION':
      return { ...state, status: 'evaluating' };
    case 'FINISH_EVALUATION':
      return { 
        ...state, 
        status: 'completed', 
        evaluation: action.payload.evaluation,
        sessionId: action.payload.sessionId || null
      };
    case 'RESET':
      return initialState;
    default:
      return state;
  }
}

export function InterviewProvider({ children }) {
  const [state, dispatch] = useReducer(interviewReducer, initialState);

  return (
    <InterviewContext.Provider value={{ state, dispatch }}>
      {children}
    </InterviewContext.Provider>
  );
}

export function useInterview() {
  return useContext(InterviewContext);
}
