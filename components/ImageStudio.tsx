
import React, { useState, useRef } from 'react';
import { ImageGenerationParams, ImageSize, AspectRatio, Message } from '../types';
import { GeminiService } from '../services/geminiService';

interface ImageStudioProps {
  isApiKeySelected: boolean;
  onSelectKey: () => void;
  onApiError: (err: any) => void;
  addMessage: (msg: Omit<Message, 'id' | 'timestamp'>) => void;
}

const ImageStudio: React.FC<ImageStudioProps> = ({ isApiKeySelected, onSelectKey, onApiError, addMessage }) => {
  const [prompt, setPrompt] = useState('');
  const [size, setSize] = useState<ImageSize>('1K');
  const [aspectRatio, setAspectRatio] = useState<AspectRatio>('1:1');
  const [isGenerating, setIsGenerating] = useState(false);
  const [generatedImageUrl, setGeneratedImageUrl] = useState<string | null>(null);
  
  // Edit states
  const [selectedImage, setSelectedImage] = useState<string | null>(null);
  const [editPrompt, setEditPrompt] = useState('');
  const fileInputRef = useRef<HTMLInputElement>(null);

  const handleGenerate = async () => {
    if (!prompt.trim() || isGenerating) return;
    setIsGenerating(true);
    try {
      const url = await GeminiService.generateImage({ prompt, size, aspectRatio });
      setGeneratedImageUrl(url);
    } catch (err: any) {
      console.error(err);
      if (err?.message?.includes('Requested entity was not found')) {
        onApiError(err);
      } else {
        alert("Failed to generate image. Please ensure your API Key is correctly configured.");
      }
    } finally {
      setIsGenerating(false);
    }
  };

  const handleFileChange = (e: React.ChangeEvent<HTMLInputElement>) => {
    const file = e.target.files?.[0];
    if (file) {
      const reader = new FileReader();
      reader.onloadend = () => setSelectedImage(reader.result as string);
      reader.readAsDataURL(file);
    }
  };

  const handleEdit = async () => {
    if (!selectedImage || !editPrompt.trim() || isGenerating) return;
    setIsGenerating(true);
    try {
      const url = await GeminiService.editImage(selectedImage, editPrompt);
      setGeneratedImageUrl(url);
    } catch (err: any) {
      console.error(err);
      if (err?.message?.includes('Requested entity was not found')) {
        onApiError(err);
      } else {
        alert("Failed to edit image.");
      }
    } finally {
      setIsGenerating(false);
    }
  };

  return (
    <div className="flex-1 overflow-y-auto bg-slate-50 p-6 md:p-10 custom-scrollbar">
      <div className="max-w-6xl mx-auto grid grid-cols-1 lg:grid-cols-2 gap-10">
        
        {/* Creation Controls */}
        <div className="space-y-8">
          <div>
            <h1 className="text-3xl font-bold text-slate-800 mb-2">Image Studio</h1>
            <p className="text-slate-500">Generate high-quality visuals or edit existing photos with Nano Banana Pro.</p>
          </div>

          {!isApiKeySelected && (
            <div className="bg-amber-50 border border-amber-200 p-6 rounded-2xl flex flex-col items-center text-center">
              <i className="fas fa-key text-amber-500 text-3xl mb-3"></i>
              <h3 className="font-bold text-amber-800 mb-1">API Key Required</h3>
              <p className="text-sm text-amber-700 mb-4">You need to select a billing-enabled API key to use Gemini 3 Pro Image features.</p>
              <button 
                onClick={onSelectKey}
                className="bg-amber-600 text-white px-6 py-2 rounded-xl font-medium hover:bg-amber-700 transition"
              >
                Select Key
              </button>
              <a 
                href="https://ai.google.dev/gemini-api/docs/billing" 
                target="_blank" 
                className="text-xs text-amber-600 underline mt-3"
              >
                About Billing & API Keys
              </a>
            </div>
          )}

          <div className="bg-white p-6 rounded-2xl shadow-sm border border-slate-100">
            <h3 className="text-lg font-bold text-slate-800 mb-4 flex items-center">
              <i className="fas fa-wand-magic-sparkles mr-2 text-indigo-600"></i>
              Text to Image (Nano Banana Pro)
            </h3>
            <textarea
              value={prompt}
              onChange={(e) => setPrompt(e.target.value)}
              placeholder="Describe what you want to create..."
              className="w-full h-32 p-4 rounded-xl border border-slate-200 focus:ring-2 focus:ring-indigo-500 outline-none text-slate-700 mb-4"
            />
            
            <div className="grid grid-cols-2 gap-4 mb-6">
              <div>
                <label className="text-xs font-bold uppercase text-slate-400 mb-2 block">Resolution</label>
                <div className="flex space-x-2">
                  {(['1K', '2K', '4K'] as ImageSize[]).map((s) => (
                    <button
                      key={s}
                      onClick={() => setSize(s)}
                      className={`flex-1 py-2 text-sm font-semibold rounded-lg border transition ${
                        size === s ? 'bg-indigo-600 text-white border-indigo-600' : 'bg-white text-slate-500 border-slate-200 hover:border-slate-300'
                      }`}
                    >
                      {s}
                    </button>
                  ))}
                </div>
              </div>
              <div>
                <label className="text-xs font-bold uppercase text-slate-400 mb-2 block">Aspect Ratio</label>
                <select 
                  value={aspectRatio}
                  onChange={(e) => setAspectRatio(e.target.value as AspectRatio)}
                  className="w-full py-2 px-3 rounded-lg border border-slate-200 text-sm focus:ring-2 focus:ring-indigo-500 outline-none"
                >
                  <option value="1:1">1:1 Square</option>
                  <option value="16:9">16:9 Landscape</option>
                  <option value="9:16">9:16 Portrait</option>
                  <option value="4:3">4:3 Photo</option>
                </select>
              </div>
            </div>

            <button
              onClick={handleGenerate}
              disabled={!prompt.trim() || isGenerating || !isApiKeySelected}
              className="w-full bg-indigo-600 text-white py-4 rounded-xl font-bold text-lg hover:bg-indigo-700 transition flex items-center justify-center disabled:opacity-50"
            >
              {isGenerating ? <i className="fas fa-circle-notch fa-spin mr-2"></i> : <i className="fas fa-bolt mr-2 text-amber-400"></i>}
              Generate Masterpiece
            </button>
          </div>

          <div className="bg-white p-6 rounded-2xl shadow-sm border border-slate-100">
            <h3 className="text-lg font-bold text-slate-800 mb-4 flex items-center">
              <i className="fas fa-edit mr-2 text-purple-600"></i>
              Edit Image (Nano Banana)
            </h3>
            
            <div 
              onClick={() => fileInputRef.current?.click()}
              className="border-2 border-dashed border-slate-200 rounded-xl p-6 mb-4 flex flex-col items-center justify-center cursor-pointer hover:bg-slate-50 transition"
            >
              {selectedImage ? (
                <img src={selectedImage} alt="Preview" className="max-h-32 rounded-lg" />
              ) : (
                <>
                  <i className="fas fa-cloud-upload-alt text-3xl text-slate-300 mb-2"></i>
                  <span className="text-slate-500 text-sm">Upload image to edit</span>
                </>
              )}
              <input type="file" ref={fileInputRef} className="hidden" onChange={handleFileChange} />
            </div>

            <input
              type="text"
              value={editPrompt}
              onChange={(e) => setEditPrompt(e.target.value)}
              placeholder="e.g., 'Add a retro filter' or 'Change the sky to sunset'"
              className="w-full p-4 rounded-xl border border-slate-200 focus:ring-2 focus:ring-indigo-500 outline-none text-slate-700 mb-4"
            />

            <button
              onClick={handleEdit}
              disabled={!selectedImage || !editPrompt.trim() || isGenerating}
              className="w-full bg-purple-600 text-white py-4 rounded-xl font-bold hover:bg-purple-700 transition disabled:opacity-50"
            >
              Apply Edit
            </button>
          </div>
        </div>

        {/* Display Area */}
        <div className="flex flex-col space-y-6">
          <div className="bg-white p-4 rounded-2xl shadow-md border border-slate-100 flex-1 flex flex-col">
            <div className="flex items-center justify-between mb-4">
              <h3 className="font-bold text-slate-700">Preview</h3>
              {generatedImageUrl && (
                <a 
                  href={generatedImageUrl} 
                  download="aura-creation.png" 
                  className="text-indigo-600 hover:text-indigo-800 text-sm font-medium"
                >
                  <i className="fas fa-download mr-1"></i> Save
                </a>
              )}
            </div>
            
            <div className="flex-1 bg-slate-50 rounded-xl border border-slate-100 flex items-center justify-center relative min-h-[400px]">
              {isGenerating && (
                <div className="absolute inset-0 z-10 bg-white/70 backdrop-blur-sm flex flex-col items-center justify-center text-center p-8">
                  <div className="w-16 h-16 border-4 border-indigo-600 border-t-transparent rounded-full animate-spin mb-4"></div>
                  <p className="text-lg font-bold text-slate-800">Visualizing your vision...</p>
                  <p className="text-sm text-slate-500 mt-2">Good things take a moment.</p>
                </div>
              )}
              
              {generatedImageUrl ? (
                <img 
                  src={generatedImageUrl} 
                  alt="AI Creation" 
                  className="max-w-full max-h-full rounded-lg shadow-lg object-contain"
                />
              ) : (
                <div className="text-center text-slate-400">
                  <i className="fas fa-image text-6xl mb-4 opacity-20"></i>
                  <p>Your creation will appear here</p>
                </div>
              )}
            </div>
          </div>
        </div>

      </div>
    </div>
  );
};

export default ImageStudio;
