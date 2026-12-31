import { useState, useEffect } from 'react';
import { MemoryItem, ProjectItem, FeatureItem, QuickTaskItem } from '../types/memory';

const DEFAULT_MEMORIES: MemoryItem[] = [
  { id: '1', category: 'PERSONAL', title: 'User Identity', content: 'My name is Sonu', createdAt: new Date().toISOString() },
  { id: '2', category: 'PROTOCOLS', title: 'Mark-85 Security', content: 'Stark defense protocols remain fully engaged, sir.', createdAt: new Date().toISOString() }
];

const DEFAULT_PROJECTS: ProjectItem[] = [
  { id: '1', name: 'Android Termux Suite', status: 'DEVELOPMENT', details: 'Pure python termux-api bridge with torch and battery telemetry.', updatedAt: new Date().toISOString() },
  { id: '2', name: 'Holographic UI', status: 'PLANNED', details: 'Iron Man Stark HUD interface with arc reactor core.', updatedAt: new Date().toISOString() }
];

const DEFAULT_FEATURES: FeatureItem[] = [
  { id: '1', featureName: 'Advanced AI Memory', description: 'sqlite3 persistent memory engine', status: 'ACTIVE' },
  { id: '2', featureName: '3D Model Generator', description: 'Stark CAD mesh synthesis', status: 'PLANNED' },
  { id: '3', featureName: 'AI Research Engine', description: 'Deep web synthesis and Wikipedia summaries', status: 'ACTIVE' },
  { id: '4', featureName: 'Robotics Engineer', description: 'Legion automated diagnostics', status: 'DEVELOPMENT' },
  { id: '5', featureName: 'Android Device Control', description: 'Termux + Termux:API native integration', status: 'ACTIVE' },
  { id: '6', featureName: 'Windows Laptop Control', description: 'Remote terminal bridge and screenshot capture', status: 'ACTIVE' },
  { id: '7', featureName: 'Automatic Project Assembly Guide', description: 'Step by step Stark build instructions', status: 'PLANNED' }
];

const DEFAULT_QUICK_TASKS: QuickTaskItem[] = [
  { id: '1', title: 'Calibrate Arc Reactor Power Output', status: 'IN_PROGRESS', priority: 'HIGH', createdAt: new Date().toISOString() },
  { id: '2', title: 'Verify Termux Python Bridge Permissions', status: 'COMPLETED', priority: 'HIGH', createdAt: new Date().toISOString() },
  { id: '3', title: 'Upload Voice Greeting to ~/jarvis_greeting.mp3', status: 'PENDING', priority: 'MEDIUM', createdAt: new Date().toISOString() },
  { id: '4', title: 'Sync Laptop Remote Screenshot Server', status: 'IN_PROGRESS', priority: 'HIGH', createdAt: new Date().toISOString() }
];

export function useJarvisMemoryStore() {
  const [memories, setMemories] = useState<MemoryItem[]>(() => {
    try {
      const stored = localStorage.getItem('jarvis_memories');
      return stored ? JSON.parse(stored) : DEFAULT_MEMORIES;
    } catch {
      return DEFAULT_MEMORIES;
    }
  });

  const [projects, setProjects] = useState<ProjectItem[]>(() => {
    try {
      const stored = localStorage.getItem('jarvis_projects');
      return stored ? JSON.parse(stored) : DEFAULT_PROJECTS;
    } catch {
      return DEFAULT_PROJECTS;
    }
  });

  const [features, setFeatures] = useState<FeatureItem[]>(() => {
    try {
      const stored = localStorage.getItem('jarvis_features');
      return stored ? JSON.parse(stored) : DEFAULT_FEATURES;
    } catch {
      return DEFAULT_FEATURES;
    }
  });

  const [quickTasks, setQuickTasks] = useState<QuickTaskItem[]>(() => {
    try {
      const stored = localStorage.getItem('jarvis_quick_tasks');
      return stored ? JSON.parse(stored) : DEFAULT_QUICK_TASKS;
    } catch {
      return DEFAULT_QUICK_TASKS;
    }
  });

  useEffect(() => {
    try {
      localStorage.setItem('jarvis_memories', JSON.stringify(memories));
    } catch {}
  }, [memories]);

  useEffect(() => {
    try {
      localStorage.setItem('jarvis_projects', JSON.stringify(projects));
    } catch {}
  }, [projects]);

  useEffect(() => {
    try {
      localStorage.setItem('jarvis_features', JSON.stringify(features));
    } catch {}
  }, [features]);

  useEffect(() => {
    try {
      localStorage.setItem('jarvis_quick_tasks', JSON.stringify(quickTasks));
    } catch {}
  }, [quickTasks]);

  const remember = (category: string, title: string, content: string): MemoryItem => {
    const item: MemoryItem = {
      id: Date.now().toString(),
      category: category.toUpperCase(),
      title,
      content,
      createdAt: new Date().toISOString(),
    };
    setMemories((prev: MemoryItem[]) => [item, ...prev]);
    return item;
  };

  const searchMemory = (keyword: string): MemoryItem[] => {
    const query = keyword.toLowerCase();
    return memories.filter((m: MemoryItem) => m.title.toLowerCase().includes(query) || m.content.toLowerCase().includes(query) || m.category.toLowerCase().includes(query));
  };

  const addProject = (name: string, status: string, details: string): ProjectItem => {
    const item: ProjectItem = {
      id: Date.now().toString(),
      name,
      status,
      details,
      updatedAt: new Date().toISOString(),
    };
    setProjects((prev: ProjectItem[]) => [item, ...prev]);
    return item;
  };

  const addFeature = (featureName: string, description: string): FeatureItem => {
    const item: FeatureItem = {
      id: Date.now().toString(),
      featureName,
      description,
      status: 'PLANNED',
    };
    setFeatures((prev: FeatureItem[]) => [item, ...prev]);
    return item;
  };

  const addQuickTask = (title: string, priority: 'HIGH' | 'MEDIUM' | 'LOW' = 'MEDIUM'): QuickTaskItem => {
    const item: QuickTaskItem = {
      id: Date.now().toString(),
      title,
      status: 'PENDING',
      priority,
      createdAt: new Date().toISOString(),
    };
    setQuickTasks((prev: QuickTaskItem[]) => [item, ...prev]);
    return item;
  };

  const updateQuickTaskStatus = (id: string, status: 'PENDING' | 'IN_PROGRESS' | 'COMPLETED') => {
    setQuickTasks((prev: QuickTaskItem[]) => prev.map((t: QuickTaskItem) => t.id === id ? { ...t, status } : t));
  };

  const deleteQuickTask = (id: string) => {
    setQuickTasks((prev: QuickTaskItem[]) => prev.filter((t: QuickTaskItem) => t.id !== id));
  };

  return {
    memories,
    projects,
    features,
    quickTasks,
    remember,
    searchMemory,
    addProject,
    addFeature,
    addQuickTask,
    updateQuickTaskStatus,
    deleteQuickTask,
  };
}
