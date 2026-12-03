export interface McqItem {
  question: string;
  options: string[];
  correctIndex: number;
  explanation: string;
}

export interface StudyGuideResponse {
  topicTitle: string;
  explanation: string;
  summary: string;
  importantPoints: string[];
  mcqs: McqItem[];
}

export interface ProjectFileItem {
  filename: string;
  language: string;
  description: string;
  content: string;
}

export type ActiveTab = "study" | "code" | "deploy";
