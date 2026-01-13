
export interface UserProfile {
  name: string;
  level: 'Beginner' | 'Intermediate' | 'Advanced';
  streak: number;
  points: number;
}

export interface VocabularyItem {
  id: string;
  word: string;
  meaning: string;
  example: string;
  pronunciation: string;
}

export interface Lesson {
  id: string;
  title: string;
  description: string;
  content: string;
  difficulty: string;
}

export interface ChatMessage {
  role: 'user' | 'model';
  text: string;
  timestamp: number;
}
