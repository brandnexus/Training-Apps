import React, { useState } from 'react';
import { TEMPLATES } from '../constants';
import { Wand2, Store, ShoppingCart, Hotel, Loader2, PlayCircle } from 'lucide-react';
import { Template } from '../types';

interface SidebarProps {
  onGenerate: (prompt: string) => void;
  onSelectTemplate: (template: Template) => void;
  isLoading: boolean;
}

export const Sidebar: React.FC<SidebarProps> = ({ onGenerate, onSelectTemplate, isLoading }) => {
  const [prompt, setPrompt] = useState('');

  const handleSubmit = () => {
    if (prompt.trim()) {
      onGenerate(prompt);
    }
  };

  const getIcon = (iconName: string) => {
    switch (iconName) {
      case 'Store': return <Store size={18} />;
      case 'ShoppingCart': return <ShoppingCart size={18} />;
      case 'Hotel': return <Hotel size={18} />;
      default: return <PlayCircle size={18} />;
    }
  };

  return (
    <div className="w-96 bg-gray-50 border-r border-gray-200 h-screen flex flex-col p-6 overflow-y-auto">
      <div className="mb-8">
        <div className="flex items-center gap-2 mb-6">
            <div className="bg-indigo-600 p-2 rounded-lg">
                <Wand2 className="text-white w-5 h-5" />
            </div>
            <h1 className="text-xl font-bold text-gray-900 tracking-tight">Journey Mapper</h1>
        </div>

        <div className="space-y-4">
          <div>
            <label className="block text-sm font-semibold text-gray-700 mb-2">
              Describe Your Journey
            </label>
            <textarea
              className="w-full h-32 p-3 text-sm border border-gray-300 rounded-lg focus:ring-2 focus:ring-indigo-500 focus:border-indigo-500 transition-all resize-none shadow-sm"
              placeholder="E.g., A customer discovers us through Google search, visits our website, browses our pricing page, and talks to sales..."
              value={prompt}
              onChange={(e) => setPrompt(e.target.value)}
              disabled={isLoading}
            />
          </div>
          
          <button
            onClick={handleSubmit}
            disabled={isLoading || !prompt.trim()}
            className="w-full flex items-center justify-center gap-2 bg-indigo-600 hover:bg-indigo-700 disabled:bg-indigo-300 text-white py-3 px-4 rounded-lg font-medium transition-colors shadow-sm"
          >
            {isLoading ? (
              <>
                <Loader2 className="animate-spin" size={18} /> Generating Map...
              </>
            ) : (
              <>
                <Wand2 size={18} /> Generate Journey Map
              </>
            )}
          </button>
        </div>
      </div>

      <div className="border-t border-gray-200 pt-6">
        <h3 className="text-xs font-bold text-gray-500 uppercase tracking-wider mb-4">
          Quick Templates
        </h3>
        <div className="space-y-3">
          {TEMPLATES.map((template) => (
            <button
              key={template.id}
              onClick={() => onSelectTemplate(template)}
              disabled={isLoading}
              className="w-full flex items-start gap-3 p-3 rounded-xl hover:bg-white hover:shadow-md hover:border-indigo-100 border border-transparent transition-all group text-left"
            >
              <div className="p-2 bg-white rounded-lg text-gray-500 group-hover:text-indigo-600 group-hover:bg-indigo-50 border border-gray-100 transition-colors">
                {getIcon(template.icon)}
              </div>
              <div>
                <div className="font-semibold text-gray-800 text-sm">{template.name}</div>
                <div className="text-xs text-gray-500 mt-0.5">{template.description}</div>
              </div>
            </button>
          ))}
        </div>
      </div>

      <div className="mt-auto pt-6 border-t border-gray-200">
        <div className="bg-indigo-50 rounded-lg p-4">
            <h4 className="font-semibold text-indigo-900 text-sm mb-1">Pro Tip</h4>
            <p className="text-xs text-indigo-700 leading-relaxed">
                Be specific about customer emotions in your description to get more accurate emotion mapping.
            </p>
        </div>
      </div>
    </div>
  );
};
