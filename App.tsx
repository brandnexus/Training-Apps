import React, { useState } from 'react';
import { Sidebar } from './components/Sidebar';
import { JourneyVisualizer } from './components/JourneyVisualizer';
import { JourneyMapData, Template } from './types';
import { ECOMMERCE_TEMPLATE } from './constants';
import { generateJourneyMap } from './services/geminiService';
import { AlertCircle, Info } from 'lucide-react';

const App: React.FC = () => {
  const [currentJourney, setCurrentJourney] = useState<JourneyMapData>(ECOMMERCE_TEMPLATE);
  const [isLoading, setIsLoading] = useState(false);
  const [error, setError] = useState<string | null>(null);
  const [infoMessage, setInfoMessage] = useState<string | null>(null);

  const handleGenerate = async (prompt: string) => {
    setIsLoading(true);
    setError(null);
    setInfoMessage(null);
    try {
      const data = await generateJourneyMap(prompt);
      setCurrentJourney(data);
      
      // Check if fallback was used by detecting stage ID prefix
      if (data.stages && data.stages[0]?.id?.startsWith('stage-heur')) {
        setInfoMessage("Offline Mode: Seamlessly mapped your journey locally using smart heuristics. No API key required!");
      }
    } catch (err) {
      const errMsg = err instanceof Error ? err.message : "Failed to generate journey map. Please try again.";
      setError(errMsg);
      console.error(err);
    } finally {
      setIsLoading(false);
    }
  };

  const handleSelectTemplate = (template: Template) => {
    setCurrentJourney(template.data);
    setError(null);
    setInfoMessage(null);
  };

  return (
    <div className="flex h-screen bg-gray-100 font-sans">
      <Sidebar 
        onGenerate={handleGenerate} 
        onSelectTemplate={handleSelectTemplate} 
        isLoading={isLoading}
      />
      
      <main className="flex-1 p-6 h-screen overflow-hidden flex flex-col relative">
        {/* Error Notification */}
        {error && (
          <div className="absolute top-6 right-6 z-50 bg-red-50 border border-red-200 text-red-700 px-4 py-3 rounded-lg shadow-lg flex items-center gap-2 animate-bounce-in">
            <AlertCircle size={18} />
            <span className="text-sm font-medium">{error}</span>
            <button onClick={() => setError(null)} className="ml-2 hover:text-red-900 font-bold">×</button>
          </div>
        )}

        {/* Info/Offline Notification */}
        {infoMessage && (
          <div className="absolute top-6 right-6 z-50 bg-indigo-50 border border-indigo-200 text-indigo-700 px-4 py-3 rounded-lg shadow-lg flex items-center gap-2 animate-fade-in max-w-sm">
            <Info size={18} className="flex-shrink-0" />
            <span className="text-xs font-medium">{infoMessage}</span>
            <button onClick={() => setInfoMessage(null)} className="ml-2 hover:text-indigo-900 font-bold text-sm">×</button>
          </div>
        )}

        {/* Header / Top Bar Area (Visual only for this layout) */}
        <div className="flex justify-end mb-4 gap-3">
            <div className="text-xs text-gray-400 self-center">
              v1.0.2
            </div>
            <button className="px-3 py-1.5 text-xs font-medium bg-white border border-gray-200 rounded-md text-gray-600 hover:text-gray-900">
               Documentation
            </button>
             <button className="px-3 py-1.5 text-xs font-medium bg-white border border-gray-200 rounded-md text-gray-600 hover:text-gray-900">
               Help
            </button>
        </div>

        {/* Main Content Area */}
        <div className="flex-1 min-h-0">
          <JourneyVisualizer data={currentJourney} onUpdateJourney={setCurrentJourney} />
        </div>
      </main>
    </div>
  );
};

export default App;
