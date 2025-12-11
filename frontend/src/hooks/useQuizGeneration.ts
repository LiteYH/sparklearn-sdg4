import { useState } from 'react';
import { useAuth } from '@clerk/clerk-react';

const API_BASE_URL = import.meta.env.VITE_API_URL || 'http://localhost:8000/api/v1';

export interface QuizGenerationRequest {
  user_id: string;
  num_questions: number;
  topics?: string[];
  difficulty_preference?: 'easy' | 'medium' | 'hard';
  include_open_ended: boolean;
  question_types?: ('multiple_choice' | 'open_ended' | 'true_false')[];
}

export interface MultipleChoiceOption {
  option_id: string;
  option_text: string;
}

export interface QuestionOutput {
  question_id: number;
  question_type: 'multiple_choice' | 'open_ended' | 'true_false';
  question_text: string;
  options?: MultipleChoiceOption[];
  correct_answer: string;
  solution_steps: string[];
  topic: string;
  difficulty: 'easy' | 'medium' | 'hard';
  marks: number;
  explanation: string;
  latex_expressions: string[];
  common_mistakes: string[];
}

export interface QuizOutput {
  quiz_title: string;
  total_questions: number;
  total_marks: number;
  estimated_duration_minutes: number;
  topics_covered: string[];
  difficulty_distribution: {
    easy: number;
    medium: number;
    hard: number;
  };
  questions: QuestionOutput[];
  personalization_note: string;
}

export interface QuizGenerationResponse {
  quiz_id: string;
  quiz_data: QuizOutput;
  created_at: string;
}

export interface QuestionResult {
  question_id: number;
  is_correct: boolean;
  user_answer: string;
  correct_answer: string;
  marks_earned: number;
  marks_possible: number;
  ai_feedback: string;
  solution_steps: string[];
}

export interface QuizResult {
  quiz_id: string;
  user_id: string;
  total_questions: number;
  correct_answers: number;
  total_marks_earned: number;
  total_marks_possible: number;
  percentage_score: number;
  time_taken_minutes?: number;
  question_results: QuestionResult[];
  overall_feedback: string;
  areas_to_improve: string[];
  areas_of_strength: string[];
  completed_at: string;
}

export interface Answer {
  question_id: number;
  user_answer: string;
  file_index?: number;
}

export const useQuizGeneration = () => {
  const [isLoading, setIsLoading] = useState(false);
  const [error, setError] = useState<string | null>(null);
  const { getToken } = useAuth();

  const generateQuiz = async (request: QuizGenerationRequest): Promise<QuizGenerationResponse | null> => {
    setIsLoading(true);
    setError(null);

    try {
      const token = await getToken();
      const response = await fetch(`${API_BASE_URL}/quiz-generation/generate`, {
        method: 'POST',
        headers: {
          'Content-Type': 'application/json',
          'Authorization': `Bearer ${token}`,
        },
        body: JSON.stringify(request),
      });

      if (!response.ok) {
        const errorData = await response.json();
        throw new Error(errorData.detail || 'Failed to generate quiz');
      }

      const data = await response.json();
      return data;
    } catch (err) {
      const errorMessage = err instanceof Error ? err.message : 'An error occurred';
      setError(errorMessage);
      console.error('Error generating quiz:', err);
      return null;
    } finally {
      setIsLoading(false);
    }
  };

  const submitQuiz = async (
    quizId: string,
    userId: string,
    answers: Answer[]
  ): Promise<QuizResult | null> => {
    setIsLoading(true);
    setError(null);

    try {
      const token = await getToken();
      
      // Use FormData to match backend expectation
      const formData = new FormData();
      formData.append('quiz_id', quizId);
      formData.append('user_id', userId);
      formData.append('answers_json', JSON.stringify(answers));
      // No files to append

      const response = await fetch(`${API_BASE_URL}/quiz-generation/submit`, {
        method: 'POST',
        headers: {
          'Authorization': `Bearer ${token}`,
          // Don't set Content-Type - let browser set it with boundary for FormData
        },
        body: formData,
      });

      if (!response.ok) {
        const errorData = await response.json();
        throw new Error(errorData.detail || 'Failed to submit quiz');
      }

      const data = await response.json();
      return data;
    } catch (err) {
      const errorMessage = err instanceof Error ? err.message : 'An error occurred';
      setError(errorMessage);
      console.error('Error submitting quiz:', err);
      return null;
    } finally {
      setIsLoading(false);
    }
  };

  const submitQuizWithFiles = async (
    quizId: string,
    userId: string,
    answers: Answer[],
    files: File[]
  ): Promise<QuizResult | null> => {
    setIsLoading(true);
    setError(null);

    try {
      const token = await getToken();
      const formData = new FormData();
      formData.append('quiz_id', quizId);
      formData.append('user_id', userId);
      formData.append('answers_json', JSON.stringify(answers));

      files.forEach(file => {
        formData.append('files', file);
      });

      const response = await fetch(`${API_BASE_URL}/quiz-generation/submit`, {
        method: 'POST',
        headers: {
          'Authorization': `Bearer ${token}`,
        },
        body: formData,
      });

      if (!response.ok) {
        const errorData = await response.json();
        throw new Error(errorData.detail || 'Failed to submit quiz with files');
      }

      const data = await response.json();
      return data;
    } catch (err) {
      const errorMessage = err instanceof Error ? err.message : 'An error occurred';
      setError(errorMessage);
      console.error('Error submitting quiz with files:', err);
      return null;
    } finally {
      setIsLoading(false);
    }
  };

  const getQuiz = async (quizId: string): Promise<QuizOutput | null> => {
    setIsLoading(true);
    setError(null);

    try {
      const token = await getToken();
      const response = await fetch(`${API_BASE_URL}/quiz-generation/quiz/${quizId}`, {
        method: 'GET',
        headers: {
          'Authorization': `Bearer ${token}`,
        },
      });

      if (!response.ok) {
        const errorData = await response.json();
        throw new Error(errorData.detail || 'Failed to get quiz');
      }

      const data = await response.json();
      return data;
    } catch (err) {
      const errorMessage = err instanceof Error ? err.message : 'An error occurred';
      setError(errorMessage);
      console.error('Error getting quiz:', err);
      return null;
    } finally {
      setIsLoading(false);
    }
  };

  return {
    generateQuiz,
    submitQuiz,
    submitQuizWithFiles,
    getQuiz,
    isLoading,
    error,
  };
};
