import React, { useState } from 'react';
import { 
  Brain, 
  CheckCircle2, 
  Clock, 
  Plus, 
  Trash2, 
  ListTodo, 
  Search, 
  FolderKanban, 
  Sparkles,
  BookmarkPlus,
  Play,
  AlertCircle
} from 'lucide-react';
import { MemoryItem, ProjectItem, FeatureItem, QuickTaskItem } from '../types/memory';
import { soundEffects } from '../utils/audioEffects';

interface JarvisMemorySuiteProps {
  memories: MemoryItem[];
  projects: ProjectItem[];
  features: FeatureItem[];
  quickTasks: QuickTaskItem[];
  onRemember: (category: string, title: string, content: string) => void;
  onSearch: (keyword: string) => MemoryItem[];
  onAddProject: (name: string, status: string, details: string) => void;
  onAddFeature: (name: string, description: string) => void;
  onAddQuickTask: (title: string, priority: 'HIGH' | 'MEDIUM' | 'LOW') => void;
  onUpdateTaskStatus: (id: string, status: 'PENDING' | 'IN_PROGRESS' | 'COMPLETED') => void;
  onDeleteTask: (id: string) => void;
}

export const JarvisMemorySuite: React.FC<JarvisMemorySuiteProps> = ({
  memories,
  projects,
  features,
  quickTasks,
  onRemember,
  onSearch,
  onAddProject,
  onAddFeature,
  onAddQuickTask,
  onUpdateTaskStatus,
  onDeleteTask,
}) => {
  const [activeTab, setActiveTab] = useState<'tasks' | 'memories' | 'projects' | 'features'>('tasks');

  // Form states
  const [taskTitle, setTaskTitle] = useState('');
  const [taskPriority, setTaskPriority] = useState<'HIGH' | 'MEDIUM' | 'LOW'>('MEDIUM');

  const [memCategory, setMemCategory] = useState('PERSONAL');
  const [memTitle, setMemTitle] = useState('');
  const [memContent, setMemContent] = useState('');
  const [searchQuery, setSearchQuery] = useState('');
  const [searchResults, setSearchResults] = useState<MemoryItem[] | null>(null);

  const [projName, setProjName] = useState('');
  const [projStatus, setProjStatus] = useState('DEVELOPMENT');
  const [projDetails, setProjDetails] = useState('');

  const [featName, setFeatName] = useState('');
  const [featDesc, setFeatDesc] = useState('');

  const handleCreateTask = (e: React.FormEvent) => {
    e.preventDefault();
    if (!taskTitle.trim()) return;
    soundEffects.playConfirm();
    onAddQuickTask(taskTitle.trim(), taskPriority);
    setTaskTitle('');
  };

  const handleCreateMemory = (e: React.FormEvent) => {
    e.preventDefault();
    if (!memContent.trim()) return;
    soundEffects.playConfirm();
    onRemember(memCategory.trim() || 'PERSONAL', memTitle.trim() || 'Stark Note', memContent.trim());
    setMemTitle('');
    setMemContent('');
  };

  const handleSearchMemories = (e: React.FormEvent) => {
    e.preventDefault();
    if (!searchQuery.trim()) {
      setSearchResults(null);
      return;
    }
    soundEffects.playClick();
    setSearchResults(onSearch(searchQuery.trim()));
  };

  const handleCreateProject = (e: React.FormEvent) => {
    e.preventDefault();
    if (!projName.trim()) return;
    soundEffects.playConfirm();
    onAddProject(projName.trim(), projStatus, projDetails.trim());
    setProjName('');
    setProjDetails('');
  };

  const handleCreateFeature = (e: React.FormEvent) => {
    e.preventDefault();
    if (!featName.trim()) return;
    soundEffects.playConfirm();
    onAddFeature(featName.trim(), featDesc.trim() || 'Stark Future Feature');
    setFeatName('');
    setFeatDesc('');
  };

  return (
    <div className="space-y-6 animate-fade-in">
      {/* Top Header Card */}
      <div className="rounded-2xl border border-cyan-500/30 bg-[#071324]/80 backdrop-blur-md p-5 flex flex-col md:flex-row items-start md:items-center justify-between gap-4">
        <div>
          <div className="flex items-center gap-2">
            <Brain className="w-5 h-5 text-cyan-400" />
            <h2 className="text-base font-bold font-mono tracking-wide text-cyan-200">
              J.A.R.V.I.S. Neural Memory &amp; Quick Tasks Engine
            </h2>
          </div>
          <p className="text-xs text-cyan-400/70 font-mono mt-1 max-w-2xl">
            Persistent SQLite database memory, project tracker, feature pipeline, and automated Quick Tasks manager.
          </p>
        </div>

        {/* Tab Switcher */}
        <div className="flex items-center gap-1 bg-cyan-950/60 p-1 rounded-xl border border-cyan-500/30">
          <button
            onClick={() => setActiveTab('tasks')}
            className={`flex items-center gap-1.5 px-3 py-1.5 rounded-lg text-xs font-mono transition-all ${
              activeTab === 'tasks' ? 'bg-cyan-500 text-black font-semibold' : 'text-cyan-300 hover:text-white'
            }`}
          >
            <ListTodo className="w-3.5 h-3.5" />
            <span>Quick Tasks ({quickTasks.length})</span>
          </button>
          <button
            onClick={() => setActiveTab('memories')}
            className={`flex items-center gap-1.5 px-3 py-1.5 rounded-lg text-xs font-mono transition-all ${
              activeTab === 'memories' ? 'bg-cyan-500 text-black font-semibold' : 'text-cyan-300 hover:text-white'
            }`}
          >
            <Brain className="w-3.5 h-3.5" />
            <span>Memories ({memories.length})</span>
          </button>
          <button
            onClick={() => setActiveTab('projects')}
            className={`flex items-center gap-1.5 px-3 py-1.5 rounded-lg text-xs font-mono transition-all ${
              activeTab === 'projects' ? 'bg-cyan-500 text-black font-semibold' : 'text-cyan-300 hover:text-white'
            }`}
          >
            <FolderKanban className="w-3.5 h-3.5" />
            <span>Projects ({projects.length})</span>
          </button>
          <button
            onClick={() => setActiveTab('features')}
            className={`flex items-center gap-1.5 px-3 py-1.5 rounded-lg text-xs font-mono transition-all ${
              activeTab === 'features' ? 'bg-cyan-500 text-black font-semibold' : 'text-cyan-300 hover:text-white'
            }`}
          >
            <Sparkles className="w-3.5 h-3.5" />
            <span>Features ({features.length})</span>
          </button>
        </div>
      </div>

      {/* TAB 1: Quick Tasks Section */}
      {activeTab === 'tasks' && (
        <div className="grid grid-cols-1 lg:grid-cols-12 gap-6">
          {/* Left: Add Quick Task Form */}
          <div className="lg:col-span-5 rounded-2xl border border-cyan-500/30 bg-[#071324]/80 p-5">
            <h3 className="font-mono text-sm font-semibold text-cyan-200 mb-3 flex items-center gap-2">
              <Plus className="w-4 h-4 text-cyan-400" />
              Add Quick Task
            </h3>
            <form onSubmit={handleCreateTask} className="space-y-4">
              <div>
                <label className="block text-xs font-mono text-cyan-300 mb-1">Task Description</label>
                <input
                  type="text"
                  required
                  value={taskTitle}
                  onChange={(e) => setTaskTitle(e.target.value)}
                  placeholder="e.g. Calibrate Arc Reactor..."
                  className="w-full bg-cyan-950/40 border border-cyan-500/30 rounded-xl px-3 py-2 text-xs text-cyan-100 placeholder-cyan-500/40 font-mono focus:outline-none focus:border-cyan-400"
                />
              </div>

              <div>
                <label className="block text-xs font-mono text-cyan-300 mb-1">Priority Level</label>
                <select
                  value={taskPriority}
                  onChange={(e: any) => setTaskPriority(e.target.value)}
                  className="w-full bg-cyan-950/40 border border-cyan-500/30 rounded-xl px-3 py-2 text-xs text-cyan-100 font-mono focus:outline-none focus:border-cyan-400"
                >
                  <option value="HIGH">HIGH PRIORITY</option>
                  <option value="MEDIUM">MEDIUM PRIORITY</option>
                  <option value="LOW">LOW PRIORITY</option>
                </select>
              </div>

              <button
                type="submit"
                className="w-full py-2.5 rounded-xl bg-cyan-500 text-black font-mono text-xs font-bold hover:bg-cyan-400 shadow-[0_0_12px_rgba(6,182,212,0.4)] transition-all flex items-center justify-center gap-2"
              >
                <Plus className="w-4 h-4" />
                <span>Add Quick Task, Sir</span>
              </button>
            </form>
          </div>

          {/* Right: Quick Tasks List */}
          <div className="lg:col-span-7 rounded-2xl border border-cyan-500/30 bg-[#071324]/80 p-5">
            <div className="flex items-center justify-between mb-4">
              <h3 className="font-mono text-sm font-semibold text-cyan-200 flex items-center gap-2">
                <ListTodo className="w-4 h-4 text-cyan-400" />
                Quick Tasks Queue
              </h3>
              <span className="text-xs font-mono text-cyan-400/60">
                {quickTasks.filter(t => t.status === 'COMPLETED').length} / {quickTasks.length} Completed
              </span>
            </div>

            <div className="space-y-2.5 max-h-[360px] overflow-y-auto pr-1">
              {quickTasks.length === 0 ? (
                <div className="text-center py-10 text-cyan-400/50 font-mono text-xs">
                  No quick tasks currently in queue, Sir.
                </div>
              ) : (
                quickTasks.map((task) => {
                  const isCompleted = task.status === 'COMPLETED';
                  const isInProgress = task.status === 'IN_PROGRESS';
                  return (
                    <div
                      key={task.id}
                      className={`p-3 rounded-xl border flex items-center justify-between gap-3 transition-all ${
                        isCompleted
                          ? 'border-emerald-500/30 bg-emerald-950/20 text-emerald-200'
                          : isInProgress
                          ? 'border-amber-500/40 bg-amber-950/20 text-amber-100'
                          : 'border-cyan-500/20 bg-cyan-950/30 text-cyan-100'
                      }`}
                    >
                      <div className="flex items-center gap-3">
                        <button
                          onClick={() => onUpdateTaskStatus(task.id, isCompleted ? 'PENDING' : 'COMPLETED')}
                          className={`w-5 h-5 rounded-md border flex items-center justify-center transition-colors ${
                            isCompleted ? 'bg-emerald-500 border-emerald-400 text-black' : 'border-cyan-500/50 hover:border-cyan-400'
                          }`}
                        >
                          {isCompleted && <CheckCircle2 className="w-3.5 h-3.5" />}
                        </button>
                        <div>
                          <div className={`text-xs font-mono ${isCompleted ? 'line-through opacity-70' : 'font-medium'}`}>
                            {task.title}
                          </div>
                          <div className="flex items-center gap-2 mt-0.5 text-[10px] font-mono text-cyan-400/60">
                            <span className={`px-1.5 py-0.2 rounded uppercase ${
                              task.priority === 'HIGH' ? 'bg-rose-500/20 text-rose-300' : 'bg-cyan-500/20 text-cyan-300'
                            }`}>
                              {task.priority}
                            </span>
                            <span>Status: {task.status}</span>
                          </div>
                        </div>
                      </div>

                      <div className="flex items-center gap-1.5">
                        {!isCompleted && (
                          <button
                            onClick={() => onUpdateTaskStatus(task.id, isInProgress ? 'COMPLETED' : 'IN_PROGRESS')}
                            className="p-1.5 rounded-lg bg-cyan-500/20 hover:bg-cyan-500 text-cyan-300 hover:text-black font-mono text-[10px] transition-colors"
                            title="Toggle progress"
                          >
                            {isInProgress ? 'Finish' : 'Start'}
                          </button>
                        )}
                        <button
                          onClick={() => onDeleteTask(task.id)}
                          className="p-1.5 rounded-lg bg-rose-500/20 hover:bg-rose-500 text-rose-300 hover:text-black transition-colors"
                          title="Delete task"
                        >
                          <Trash2 className="w-3.5 h-3.5" />
                        </button>
                      </div>
                    </div>
                  );
                })
              )}
            </div>
          </div>
        </div>
      )}

      {/* TAB 2: Memories Section */}
      {activeTab === 'memories' && (
        <div className="grid grid-cols-1 lg:grid-cols-12 gap-6">
          {/* Left: Remember Form & Search */}
          <div className="lg:col-span-5 space-y-4">
            <div className="rounded-2xl border border-cyan-500/30 bg-[#071324]/80 p-5">
              <h3 className="font-mono text-sm font-semibold text-cyan-200 mb-3 flex items-center gap-2">
                <BookmarkPlus className="w-4 h-4 text-cyan-400" />
                Store New Memory (remember command)
              </h3>
              <form onSubmit={handleCreateMemory} className="space-y-3">
                <div>
                  <label className="block text-xs font-mono text-cyan-300 mb-1">Category</label>
                  <input
                    type="text"
                    value={memCategory}
                    onChange={(e) => setMemCategory(e.target.value)}
                    placeholder="e.g. PERSONAL, PROTOCOLS"
                    className="w-full bg-cyan-950/40 border border-cyan-500/30 rounded-xl px-3 py-2 text-xs text-cyan-100 font-mono focus:outline-none focus:border-cyan-400"
                  />
                </div>

                <div>
                  <label className="block text-xs font-mono text-cyan-300 mb-1">Title</label>
                  <input
                    type="text"
                    value={memTitle}
                    onChange={(e) => setMemTitle(e.target.value)}
                    placeholder="e.g. User Identity"
                    className="w-full bg-cyan-950/40 border border-cyan-500/30 rounded-xl px-3 py-2 text-xs text-cyan-100 font-mono focus:outline-none focus:border-cyan-400"
                  />
                </div>

                <div>
                  <label className="block text-xs font-mono text-cyan-300 mb-1">Content</label>
                  <textarea
                    required
                    rows={3}
                    value={memContent}
                    onChange={(e) => setMemContent(e.target.value)}
                    placeholder="e.g. My name is Sonu"
                    className="w-full bg-cyan-950/40 border border-cyan-500/30 rounded-xl px-3 py-2 text-xs text-cyan-100 font-mono focus:outline-none focus:border-cyan-400 resize-none"
                  />
                </div>

                <button
                  type="submit"
                  className="w-full py-2.5 rounded-xl bg-cyan-500 text-black font-mono text-xs font-bold hover:bg-cyan-400 transition-all shadow-[0_0_12px_rgba(6,182,212,0.4)]"
                >
                  Remember, Sir
                </button>
              </form>
            </div>

            {/* Search Box */}
            <div className="rounded-2xl border border-cyan-500/30 bg-[#071324]/80 p-5">
              <h3 className="font-mono text-sm font-semibold text-cyan-200 mb-3 flex items-center gap-2">
                <Search className="w-4 h-4 text-cyan-400" />
                Search Database (search command)
              </h3>
              <form onSubmit={handleSearchMemories} className="flex gap-2">
                <input
                  type="text"
                  value={searchQuery}
                  onChange={(e) => setSearchQuery(e.target.value)}
                  placeholder="e.g. Sonu..."
                  className="flex-1 bg-cyan-950/40 border border-cyan-500/30 rounded-xl px-3 py-2 text-xs text-cyan-100 font-mono focus:outline-none focus:border-cyan-400"
                />
                <button
                  type="submit"
                  className="px-4 py-2 rounded-xl bg-cyan-500/20 border border-cyan-500/40 text-cyan-300 hover:bg-cyan-500 hover:text-black font-mono text-xs transition-all"
                >
                  Search
                </button>
              </form>

              {searchResults !== null && (
                <div className="mt-3 p-3 rounded-xl bg-cyan-950/50 border border-cyan-500/30 space-y-2">
                  <div className="text-[10px] font-mono text-cyan-400 uppercase">
                    Found {searchResults.length} matching memory records:
                  </div>
                  {searchResults.map(r => (
                    <div key={r.id} className="text-xs font-mono text-cyan-100 border-t border-cyan-500/20 pt-1.5">
                      <span className="text-amber-300">[{r.category}]</span> {r.title}: {r.content}
                    </div>
                  ))}
                </div>
              )}
            </div>
          </div>

          {/* Right: All Memories List */}
          <div className="lg:col-span-7 rounded-2xl border border-cyan-500/30 bg-[#071324]/80 p-5">
            <h3 className="font-mono text-sm font-semibold text-cyan-200 mb-4 flex items-center gap-2">
              <Brain className="w-4 h-4 text-cyan-400" />
              SQLite Memory Bank ({memories.length} Records)
            </h3>

            <div className="space-y-3 max-h-[460px] overflow-y-auto pr-1">
              {memories.map((m) => (
                <div key={m.id} className="p-3.5 rounded-xl border border-cyan-500/20 bg-cyan-950/30 space-y-1">
                  <div className="flex items-center justify-between">
                    <span className="text-[10px] px-2 py-0.5 rounded bg-cyan-500/20 text-cyan-300 border border-cyan-500/40 font-mono">
                      {m.category}
                    </span>
                    <span className="text-[10px] font-mono text-cyan-400/50">
                      {new Date(m.createdAt).toLocaleTimeString([], { hour: '2-digit', minute: '2-digit' })}
                    </span>
                  </div>
                  <div className="font-semibold text-xs text-cyan-100 font-mono mt-1">{m.title}</div>
                  <div className="text-xs text-cyan-300 font-mono bg-black/40 p-2 rounded-lg border border-cyan-500/20">
                    {m.content}
                  </div>
                </div>
              ))}
            </div>
          </div>
        </div>
      )}

      {/* TAB 3: Projects Section */}
      {activeTab === 'projects' && (
        <div className="grid grid-cols-1 lg:grid-cols-12 gap-6">
          <div className="lg:col-span-5 rounded-2xl border border-cyan-500/30 bg-[#071324]/80 p-5">
            <h3 className="font-mono text-sm font-semibold text-cyan-200 mb-3 flex items-center gap-2">
              <FolderKanban className="w-4 h-4 text-cyan-400" />
              Add Stark Project
            </h3>
            <form onSubmit={handleCreateProject} className="space-y-3">
              <div>
                <label className="block text-xs font-mono text-cyan-300 mb-1">Project Name</label>
                <input
                  type="text"
                  required
                  value={projName}
                  onChange={(e) => setProjName(e.target.value)}
                  placeholder="e.g. Iron Legion OS"
                  className="w-full bg-cyan-950/40 border border-cyan-500/30 rounded-xl px-3 py-2 text-xs text-cyan-100 font-mono focus:outline-none focus:border-cyan-400"
                />
              </div>

              <div>
                <label className="block text-xs font-mono text-cyan-300 mb-1">Status</label>
                <select
                  value={projStatus}
                  onChange={(e) => setProjStatus(e.target.value)}
                  className="w-full bg-cyan-950/40 border border-cyan-500/30 rounded-xl px-3 py-2 text-xs text-cyan-100 font-mono focus:outline-none focus:border-cyan-400"
                >
                  <option value="DEVELOPMENT">DEVELOPMENT</option>
                  <option value="PLANNED">PLANNED</option>
                  <option value="ACTIVE">ACTIVE</option>
                  <option value="COMPLETED">COMPLETED</option>
                </select>
              </div>

              <div>
                <label className="block text-xs font-mono text-cyan-300 mb-1">Details</label>
                <textarea
                  rows={3}
                  value={projDetails}
                  onChange={(e) => setProjDetails(e.target.value)}
                  placeholder="Project specifications..."
                  className="w-full bg-cyan-950/40 border border-cyan-500/30 rounded-xl px-3 py-2 text-xs text-cyan-100 font-mono focus:outline-none focus:border-cyan-400 resize-none"
                />
              </div>

              <button
                type="submit"
                className="w-full py-2.5 rounded-xl bg-cyan-500 text-black font-mono text-xs font-bold hover:bg-cyan-400 transition-all shadow-[0_0_12px_rgba(6,182,212,0.4)]"
              >
                Add Project, Sir
              </button>
            </form>
          </div>

          <div className="lg:col-span-7 rounded-2xl border border-cyan-500/30 bg-[#071324]/80 p-5">
            <h3 className="font-mono text-sm font-semibold text-cyan-200 mb-4">
              Active Projects Registry ({projects.length})
            </h3>
            <div className="space-y-3 max-h-[420px] overflow-y-auto pr-1">
              {projects.map(p => (
                <div key={p.id} className="p-4 rounded-xl border border-cyan-500/20 bg-cyan-950/30 space-y-2">
                  <div className="flex items-center justify-between">
                    <span className="font-semibold text-xs text-cyan-100 font-mono">{p.name}</span>
                    <span className="text-[10px] px-2 py-0.5 rounded bg-purple-500/20 text-purple-300 border border-purple-500/40 font-mono">
                      {p.status}
                    </span>
                  </div>
                  <p className="text-xs text-cyan-300 font-mono">{p.details}</p>
                </div>
              ))}
            </div>
          </div>
        </div>
      )}

      {/* TAB 4: Features Section */}
      {activeTab === 'features' && (
        <div className="grid grid-cols-1 lg:grid-cols-12 gap-6">
          <div className="lg:col-span-5 rounded-2xl border border-cyan-500/30 bg-[#071324]/80 p-5">
            <h3 className="font-mono text-sm font-semibold text-cyan-200 mb-3 flex items-center gap-2">
              <Sparkles className="w-4 h-4 text-cyan-400" />
              Add Future Feature (feature command)
            </h3>
            <form onSubmit={handleCreateFeature} className="space-y-3">
              <div>
                <label className="block text-xs font-mono text-cyan-300 mb-1">Feature Name</label>
                <input
                  type="text"
                  required
                  value={featName}
                  onChange={(e) => setFeatName(e.target.value)}
                  placeholder="e.g. Holographic AI Interface"
                  className="w-full bg-cyan-950/40 border border-cyan-500/30 rounded-xl px-3 py-2 text-xs text-cyan-100 font-mono focus:outline-none focus:border-cyan-400"
                />
              </div>

              <div>
                <label className="block text-xs font-mono text-cyan-300 mb-1">Description</label>
                <textarea
                  rows={3}
                  value={featDesc}
                  onChange={(e) => setFeatDesc(e.target.value)}
                  placeholder="Feature scope..."
                  className="w-full bg-cyan-950/40 border border-cyan-500/30 rounded-xl px-3 py-2 text-xs text-cyan-100 font-mono focus:outline-none focus:border-cyan-400 resize-none"
                />
              </div>

              <button
                type="submit"
                className="w-full py-2.5 rounded-xl bg-cyan-500 text-black font-mono text-xs font-bold hover:bg-cyan-400 transition-all shadow-[0_0_12px_rgba(6,182,212,0.4)]"
              >
                Add Future Feature, Sir
              </button>
            </form>
          </div>

          <div className="lg:col-span-7 rounded-2xl border border-cyan-500/30 bg-[#071324]/80 p-5">
            <h3 className="font-mono text-sm font-semibold text-cyan-200 mb-4">
              Future Features Roadmap ({features.length})
            </h3>
            <div className="space-y-2.5 max-h-[420px] overflow-y-auto pr-1">
              {features.map(f => (
                <div key={f.id} className="p-3.5 rounded-xl border border-cyan-500/20 bg-cyan-950/30 flex items-center justify-between gap-3">
                  <div>
                    <div className="font-semibold text-xs text-cyan-100 font-mono">{f.featureName}</div>
                    <div className="text-[11px] text-cyan-400/70 font-mono mt-0.5">{f.description}</div>
                  </div>
                  <span className={`text-[10px] px-2 py-0.5 rounded font-mono uppercase ${
                    f.status === 'ACTIVE' ? 'bg-emerald-500/20 text-emerald-300' : 'bg-amber-500/20 text-amber-300'
                  }`}>
                    {f.status}
                  </span>
                </div>
              ))}
            </div>
          </div>
        </div>
      )}
    </div>
  );
};
