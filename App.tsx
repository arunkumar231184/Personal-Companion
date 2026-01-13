
import React, { useState, useEffect, useRef } from 'react';
import { AppView, Message, Task } from './types';
import Sidebar from './components/Sidebar';
import ChatInterface from './components/ChatInterface';
import ImageStudio from './components/ImageStudio';
import TaskDashboard from './components/TaskDashboard';

// Define the AIStudio interface to resolve conflicting type declarations for window.aistudio
interface AIStudio {
  hasSelectedApiKey: () => Promise<boolean>;
  openSelectKey: () => Promise<void>;
}

declare global {
  interface Window {
    aistudio: AIStudio;
  }
}

const App: React.FC = () => {
  const [activeView, setActiveView] = useState<AppView>(AppView.CHAT);
  const [messages, setMessages] = useState<Message[]>([]);
  const [tasks, setTasks] = useState<Task[]>([]);
  const [isApiKeySelected, setIsApiKeySelected] = useState<boolean>(false);

  // Check for API key on mount
  useEffect(() => {
    const checkKey = async () => {
      if (window.aistudio) {
        const hasKey = await window.aistudio.hasSelectedApiKey();
        setIsApiKeySelected(hasKey);
      }
    };
    checkKey();
  }, []);

  const handleSelectKey = async () => {
    if (window.aistudio) {
      await window.aistudio.openSelectKey();
      // Assume success per instructions: assume the key selection was successful after triggering openSelectKey()
      setIsApiKeySelected(true);
    }
  };

  /**
   * Reset key selection state and prompt the user to select a key again 
   * if the API returns "Requested entity was not found."
   */
  const handleApiError = (err: any) => {
    if (err?.message?.includes('Requested entity was not found')) {
      setIsApiKeySelected(false);
      handleSelectKey();
    }
  };

  const addMessage = (msg: Omit<Message, 'id' | 'timestamp'>) => {
    const newMessage: Message = {
      ...msg,
      id: crypto.randomUUID(),
      timestamp: Date.now()
    };
    setMessages(prev => [...prev, newMessage]);
  };

  const addTask = (title: string, time: string) => {
    setTasks(prev => [...prev, { id: crypto.randomUUID(), title, time, completed: false }]);
  };

  const toggleTask = (id: string) => {
    setTasks(prev => prev.map(t => t.id === id ? { ...t, completed: !t.completed } : t));
  };

  const deleteTask = (id: string) => {
    setTasks(prev => prev.filter(t => t.id !== id));
  };

  return (
    <div className="flex h-screen bg-slate-50 text-slate-900 overflow-hidden">
      {/* Sidebar Navigation */}
      <Sidebar 
        activeView={activeView} 
        setActiveView={setActiveView} 
      />

      {/* Main Content Area */}
      <main className="flex-1 flex flex-col relative overflow-hidden">
        {activeView === AppView.CHAT && (
          <ChatInterface 
            messages={messages} 
            addMessage={addMessage} 
            addTask={addTask} 
          />
        )}
        
        {activeView === AppView.IMAGE_STUDIO && (
          <ImageStudio 
            isApiKeySelected={isApiKeySelected}
            onSelectKey={handleSelectKey}
            onApiError={handleApiError}
            addMessage={addMessage}
          />
        )}

        {activeView === AppView.TASKS && (
          <TaskDashboard 
            tasks={tasks} 
            toggleTask={toggleTask} 
            deleteTask={deleteTask} 
          />
        )}
      </main>
    </div>
  );
};

export default App;
