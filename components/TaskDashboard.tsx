
import React from 'react';
import { Task } from '../types';

interface TaskDashboardProps {
  tasks: Task[];
  toggleTask: (id: string) => void;
  deleteTask: (id: string) => void;
}

const TaskDashboard: React.FC<TaskDashboardProps> = ({ tasks, toggleTask, deleteTask }) => {
  return (
    <div className="flex-1 overflow-y-auto p-8 bg-slate-50 custom-scrollbar">
      <div className="max-w-4xl mx-auto">
        <div className="mb-10">
          <h1 className="text-3xl font-bold text-slate-800 mb-2">Memory & Tasks</h1>
          <p className="text-slate-500">Scheduled updates and tasks handled by Aura based on your conversations.</p>
        </div>

        <div className="grid grid-cols-1 md:grid-cols-3 gap-6 mb-10">
          <div className="bg-indigo-600 p-6 rounded-2xl text-white shadow-lg shadow-indigo-100">
            <p className="text-xs uppercase font-bold tracking-widest opacity-70 mb-1">Active Tasks</p>
            <h3 className="text-3xl font-bold">{tasks.filter(t => !t.completed).length}</h3>
          </div>
          <div className="bg-white p-6 rounded-2xl border border-slate-100 shadow-sm">
            <p className="text-xs uppercase font-bold tracking-widest text-slate-400 mb-1">Completed</p>
            <h3 className="text-3xl font-bold text-slate-800">{tasks.filter(t => t.completed).length}</h3>
          </div>
          <div className="bg-white p-6 rounded-2xl border border-slate-100 shadow-sm">
            <p className="text-xs uppercase font-bold tracking-widest text-slate-400 mb-1">Sync Status</p>
            <h3 className="text-xl font-bold text-green-500 flex items-center">
              <i className="fas fa-check-circle mr-2"></i>
              Real-time
            </h3>
          </div>
        </div>

        <div className="bg-white rounded-3xl shadow-sm border border-slate-100 overflow-hidden">
          <div className="p-6 border-b border-slate-100 flex justify-between items-center">
            <h3 className="font-bold text-lg text-slate-800">Upcoming Updates</h3>
            <span className="bg-indigo-50 text-indigo-700 px-3 py-1 rounded-full text-xs font-bold">Automation Enabled</span>
          </div>

          <div className="divide-y divide-slate-50">
            {tasks.length === 0 ? (
              <div className="p-10 text-center text-slate-400">
                <i className="fas fa-calendar-alt text-4xl mb-4 opacity-20"></i>
                <p>No scheduled tasks or memory updates found.</p>
                <p className="text-sm">Ask Aura to "remind me" or "schedule something" in the chat.</p>
              </div>
            ) : (
              tasks.map((task) => (
                <div 
                  key={task.id} 
                  className={`p-6 flex items-center group hover:bg-slate-50 transition ${task.completed ? 'opacity-50' : ''}`}
                >
                  <button 
                    onClick={() => toggleTask(task.id)}
                    className={`w-6 h-6 rounded-full border-2 flex items-center justify-center transition ${
                      task.completed ? 'bg-indigo-600 border-indigo-600' : 'border-slate-300 hover:border-indigo-500'
                    }`}
                  >
                    {task.completed && <i className="fas fa-check text-[10px] text-white"></i>}
                  </button>
                  <div className="ml-4 flex-1">
                    <h4 className={`font-semibold text-slate-800 ${task.completed ? 'line-through' : ''}`}>
                      {task.title}
                    </h4>
                    <p className="text-xs text-slate-500 flex items-center mt-1">
                      <i className="far fa-clock mr-1"></i> {task.time}
                    </p>
                  </div>
                  <button 
                    onClick={() => deleteTask(task.id)}
                    className="opacity-0 group-hover:opacity-100 p-2 text-slate-400 hover:text-red-500 transition"
                  >
                    <i className="fas fa-trash-alt"></i>
                  </button>
                </div>
              ))
            )}
          </div>
        </div>

        <div className="mt-8 p-6 bg-gradient-to-r from-slate-800 to-slate-900 rounded-2xl text-white">
          <div className="flex items-start">
            <div className="bg-white/10 p-3 rounded-xl mr-4">
              <i className="fas fa-shield-halved text-2xl text-indigo-400"></i>
            </div>
            <div>
              <h3 className="font-bold text-lg mb-1">Local Memory Isolation</h3>
              <p className="text-sm text-slate-300">Your conversation history and tasks are stored locally for maximum privacy. Emails are only drafted and shown to you for approval before sending.</p>
            </div>
          </div>
        </div>
      </div>
    </div>
  );
};

export default TaskDashboard;
