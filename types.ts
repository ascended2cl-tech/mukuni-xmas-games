
export type AppPhase = 'landing' | 'transition' | 'game';

export interface TriviaQuestion {
  question: string;
  options: string[];
  answer: number;
  hostCommentary?: string;
}

export interface GameState {
  currentQuestionIndex: number;
  score: number;
  isGameOver: boolean;
  questions: TriviaQuestion[];
  isRulesAccepted: boolean;
  currentHostMessage: string;
  userName: string;
  roomCode: string;
}
