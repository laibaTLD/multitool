
import React, { useState } from 'react';
import ToolHeader from '../components/ToolHeader';
import Button from '../components/Button';
import { generateMeta } from '../services/geminiService';
import { ClipboardIcon, CheckIcon } from '../components/icons';

interface MetaResult {
    title: string;
    description: string;
}

const MetaGenerator: React.FC = () => {
  const [topic, setTopic] = useState('');
  const [isLoading, setIsLoading] = useState(false);
  const [result, setResult] = useState<MetaResult | null>(null);
  const [error, setError] = useState<string | null>(null);
  const [copied, setCopied] = useState<'title' | 'description' | null>(null);

  const handleGenerate = async () => {
    if (!topic.trim()) {
      setError('Please enter a topic, product, or keyword.');
      return;
    }
    setError(null);
    setIsLoading(true);
    setResult(null);

    try {
        const data = await generateMeta(topic);
        setResult(data);
    } catch (e: any) {
        if (e?.message === 'RATE_LIMIT') {
          setError('You hit the rate limit. Please wait a minute and try again.');
        } else if (e?.message === 'API_KEY_MISSING') {
          setError('API key not configured. Add GEMINI_API_KEY to .env.local and restart the server.');
        } else if (e?.message === 'INVALID_JSON') {
          setError("The AI's response was not valid JSON. Please try again.");
        } else {
          setError('Failed to generate meta content. Please try again.');
        }
        console.error(e);
    } finally {
        setIsLoading(false);
    }
  };

  const handleCopy = (text: string, type: 'title' | 'description') => {
    navigator.clipboard.writeText(text);
    setCopied(type);
    setTimeout(() => setCopied(null), 2000);
  };

  return (
    <div>
      <ToolHeader
        title="Meta Title & Description Generator"
        description="Generate SEO-friendly meta titles and descriptions for landing pages or products using AI."
      />
      
      <div className="space-y-6">
        <div>
          <label htmlFor="topic" className="block mb-2 text-sm font-medium text-gray-300">Topic, Product, or Keywords</label>
          <input
            type="text"
            id="topic"
            value={topic}
            onChange={(e) => setTopic(e.target.value)}
            className="bg-gray-700 border border-gray-600 text-white text-sm rounded-lg focus:ring-purple-500 focus:border-purple-500 block w-full p-2.5"
            placeholder="e.g., 'sustainable coffee beans'"
          />
        </div>

        {error && <p className="text-red-400 bg-red-900/50 p-3 rounded-md">{error}</p>}

        <Button onClick={handleGenerate} disabled={!topic.trim() || isLoading} isLoading={isLoading}>
          Generate
        </Button>

        {result && (
          <div className="p-4 bg-gray-800 rounded-lg space-y-4">
            <div>
              <div className="flex justify-between items-center mb-1">
                <h3 className="text-lg font-semibold text-purple-400">Meta Title</h3>
                <button 
                  onClick={() => handleCopy(result.title, 'title')}
                  className="p-1.5 text-gray-400 hover:text-white hover:bg-gray-700 rounded-md"
                >
                  {copied === 'title' ? <CheckIcon className="w-5 h-5 text-green-400" /> : <ClipboardIcon className="w-5 h-5" />}
                </button>
              </div>
              <p className="text-gray-200 p-3 bg-gray-900 rounded-md">{result.title}</p>
            </div>
            <div>
              <div className="flex justify-between items-center mb-1">
                <h3 className="text-lg font-semibold text-purple-400">Meta Description</h3>
                <button
                  onClick={() => handleCopy(result.description, 'description')}
                  className="p-1.5 text-gray-400 hover:text-white hover:bg-gray-700 rounded-md"
                >
                   {copied === 'description' ? <CheckIcon className="w-5 h-5 text-green-400" /> : <ClipboardIcon className="w-5 h-5" />}
                </button>
              </div>
              <p className="text-gray-200 p-3 bg-gray-900 rounded-md">{result.description}</p>
            </div>
          </div>
        )}
      </div>
    </div>
  );
};

export default MetaGenerator;
