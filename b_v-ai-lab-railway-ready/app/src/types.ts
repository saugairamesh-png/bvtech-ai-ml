export interface Dataset {
  name: string;
  size: number;
  columns: string[];
  rowCount: number;
  missingValues: Record<string, number>;
  duplicates: number;
  preview: any[];
  type: "classification" | "regression";
}

export interface PerformanceMetrics {
  accuracy?: number;
  precision?: number;
  recall?: number;
  f1?: number;
  auc?: number;
  logLoss?: number;
  specificity?: number;
  rocData?: { x: number; y: number }[];
  r2?: number;
  mae?: number;
  mse?: number;
  rmse?: number;
}

export interface ChatMessage {
  role: "user" | "ai";
  text: string;
}
