
import React, { useState } from 'react';
import ToolHeader from '../components/ToolHeader';
import FileUpload from '../components/FileUpload';
import Button from '../components/Button';
import { DownloadIcon } from '../components/icons';
import { fileToBase64, downloadDataUrl } from '../utils/fileUtils';
import { removeBackground } from '../services/geminiService';

const BackgroundRemover: React.FC = () => {
  const [files, setFiles] = useState<File[]>([]);
  const [isLoading, setIsLoading] = useState(false);
  const [resultUrl, setResultUrl] = useState<string | null>(null);
  const [error, setError] = useState<string | null>(null);

  const handleRemoveBackground = async () => {
    if (files.length === 0) {
      setError('Please select an image file.');
      return;
    }
    setError(null);
    setIsLoading(true);
    setResultUrl(null);

    try {
      const file = files[0];
      const base64Image = await fileToBase64(file);
      const resultBase64 = await removeBackground(base64Image, file.type);
      setResultUrl(`data:image/png;base64,${resultBase64}`);
    } catch (e: any) {
      setError(e.message || 'An unknown error occurred.');
    } finally {
      setIsLoading(false);
    }
  };
  
  const handleFilesSelected = (selectedFiles: File[]) => {
    setFiles(selectedFiles.slice(0, 1));
    setResultUrl(null);
    setError(null);
  };
  
  const handleDownload = () => {
    if(resultUrl) {
        const originalName = files[0].name.replace(/\.[^/.]+$/, "");
        downloadDataUrl(resultUrl, `${originalName}-no-bg.png`);
    }
  }

  return (
    <div>
      <ToolHeader
        title="Background Remover"
        description="Automatically remove the background from an image using AI."
      />
      
      <div className="space-y-6">
        <FileUpload 
          files={files}
          onFilesSelected={handleFilesSelected}
          acceptedFileTypes="image/jpeg, image/png"
          multiple={false}
        />

        {error && <p className="text-red-400 bg-red-900/50 p-3 rounded-md">{error}</p>}

        <Button onClick={handleRemoveBackground} disabled={files.length === 0 || isLoading} isLoading={isLoading}>
          Remove Background
        </Button>

        {resultUrl && (
          <div className="p-4 bg-gray-800 rounded-lg">
            <h3 className="text-lg font-semibold text-green-400">Background Removed!</h3>
            <div className="flex flex-wrap items-center gap-8 mt-4">
                <div className="p-2 bg-gray-900 rounded-md inline-block">
                  <p className="text-sm text-gray-400 mb-2 text-center">Original</p>
                  <img src={URL.createObjectURL(files[0])} alt="Original" className="max-w-xs max-h-48 rounded" />
                </div>
                <div className="p-2 bg-gray-900 rounded-md inline-block">
                  <p className="text-sm text-gray-400 mb-2 text-center">Result</p>
                  <img src={resultUrl} alt="Background Removed" className="max-w-xs max-h-48 rounded" />
                </div>
            </div>
            <Button onClick={handleDownload} className="mt-6">
              <DownloadIcon className="w-5 h-5 mr-2" />
              Download Image
            </Button>
          </div>
        )}
      </div>
    </div>
  );
};

export default BackgroundRemover;
