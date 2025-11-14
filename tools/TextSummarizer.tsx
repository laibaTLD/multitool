
import React, { useState } from 'react';
import ToolHeader from '../components/ToolHeader';
import Button from '../components/Button';
import { summarizeText } from '../services/geminiService';
import { ClipboardIcon, CheckIcon } from '../components/icons';

const TextSummarizer: React.FC = () => {
  const [text, setText] = useState('');
  const [isLoading, setIsLoading] = useState(false);
  const [result, setResult] = useState<string | null>(null);
  const [error, setError] = useState<string | null>(null);
  const [copied, setCopied] = useState(false);

  const handleSummarize = async () => {
    if (!text.trim()) {
      setError('Please enter some text to summarize.');
      return;
    }
    setError(null);
    setIsLoading(true);
    setResult(null);

    try {
      const summary = await summarizeText(text);
      setResult(summary);
    } catch (e: any) {
      setError(e.message || 'An unknown error occurred.');
    } finally {
      setIsLoading(false);
    }
  };

  const handleCopy = () => {
    if (result) {
      navigator.clipboard.writeText(result);
      setCopied(true);
      setTimeout(() => setCopied(false), 2000);
    }
  };

  return (
    <div>
      <ToolHeader
        title="Text Summarizer"
        description="Summarize long articles, paragraphs, or documents into concise overviews."
      />
      
      <div className="space-y-6">
        <div>
          <label htmlFor="text-input" className="block mb-2 text-sm font-medium text-gray-300">Text to Summarize</label>
          <textarea
            id="text-input"
            rows={10}
            value={text}
            onChange={(e) => setText(e.target.value)}
            className="bg-gray-700 border border-gray-600 text-white text-sm rounded-lg focus:ring-purple-500 focus:border-purple-500 block w-full p-2.5"
            placeholder="Paste your text here..."
          />
        </div>

        {error && <p className="text-red-400 bg-red-900/50 p-3 rounded-md">{error}</p>}

        <Button onClick={handleSummarize} disabled={!text.trim() || isLoading} isLoading={isLoading}>
          Summarize
        </Button>

        {result && (
          <div className="p-4 bg-gray-800 rounded-lg">
            <div className="flex justify-between items-center mb-2">
              <h3 className="text-lg font-semibold text-purple-400">Summary</h3>
              <button 
                onClick={handleCopy}
                className="p-1.5 text-gray-400 hover:text-white hover:bg-gray-700 rounded-md"
              >
                {copied ? <CheckIcon className="w-5 h-5 text-green-400" /> : <ClipboardIcon className="w-5 h-5" />}
              </button>
            </div>
            <p className="text-gray-200 p-3 bg-gray-900 rounded-md whitespace-pre-wrap">{result}</p>
          </div>
        )}
      </div>
    </div>
  );
};

export default TextSummarizer;
