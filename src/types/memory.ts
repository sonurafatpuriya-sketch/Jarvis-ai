export interface MemoryItem {
  id: string;
  category: string;
  title: string;
  content: string;
  createdAt: string;
}

export interface ProjectItem {
  id: string;
  name: string;
  status: string;
  details: string;
  updatedAt: string;
}

export interface FeatureItem {
  id: string;
  featureName: string;
  description: string;
  status: string;
}

export interface QuickTaskItem {
  id: string;
  title: string;
  status: 'PENDING' | 'IN_PROGRESS' | 'COMPLETED';
  priority: 'HIGH' | 'MEDIUM' | 'LOW';
  createdAt: string;
}
