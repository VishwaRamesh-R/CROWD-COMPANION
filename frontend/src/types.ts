// Central types for CrowdCompanion

export interface Zone {
  id: string;
  name: string;
  capacity: number;
  count: number;
  density: 'low' | 'medium' | 'high';
  x: number;
  y: number;
  w: number;
  h: number;
}

export interface QueueEntry {
  id: string;
  name: string;
  zone: string;
  rating: number;
  speciality: string;
  queueLength: number;
  waitMinutes: number;
}

export interface Alert {
  id: string;
  zoneId: string;
  zoneName: string;
  message: string;
  severity: 'low' | 'medium' | 'high';
  timestamp: string;
}

export interface PathStep {
  id: string;
  name: string;
  density: string;
}

export interface RouteResult {
  path: PathStep[];
  estimatedMinutes: number;
}

export interface HistoryPoint {
  timestamp: string;
  avgDensity: number;
  totalCount: number;
}

export interface Prediction {
  hour: number;
  expectedDensity: 'low' | 'medium' | 'high';
}
