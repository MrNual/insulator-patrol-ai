export enum InsulatorStatus {
  NORMAL = 'Normal',
  FLASHOVER = 'Flashover',
  BROKEN = 'Broken',
  UNKNOWN = 'Unknown'
}

export interface AnalysisResult {
  status: InsulatorStatus;
  reasoning: string;
  maintenanceAction: string;
  confidenceScore: number; // 0-100
}

export interface HistoryItem extends AnalysisResult {
  id: string;
  timestamp: number;
  imageUrl: string;
}
