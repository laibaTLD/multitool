
import React, { useState } from 'react';
import ToolHeader from '../components/ToolHeader';
import FileUpload from '../components/FileUpload';
import Button from '../components/Button';
import { DownloadIcon } from '../components/icons';
import { downloadDataUrl } from '../utils/fileUtils';

const PngToJpg: React.FC = () => {
  const [files, setFiles] = useState<File[]>([]);
  const [isLoading, setIsLoading] = useState(false);
  const [resultUrl, setResultUrl] = useState<string | null>(null);
  const [error, setError] = useState<string | null>(null);

  const handleConvert = () => {
    if (files.length === 0) {
      setError('Please select a PNG file.');
      return;
    }
    setError(null);
    setIsLoading(true);
    setResultUrl(null);

    const file = files[0];
    const reader = new FileReader();

    reader.onload = (e) => {
      const img = new Image();
      img.onload = () => {
        const canvas = document.createElement('canvas');
        canvas.width = img.width;
        canvas.height = img.height;
        const ctx = canvas.getContext('2d');
        if (ctx) {
          ctx.fillStyle = "#FFFFFF"; // Set white background for transparency
          ctx.fillRect(0, 0, canvas.width, canvas.height);
          ctx.drawImage(img, 0, 0);
          const jpgUrl = canvas.toDataURL('image/jpeg', 0.9); // 90% quality
          setResultUrl(jpgUrl);
        } else {
            setError('Could not process image.');
        }
        setIsLoading(false);
      };
      img.onerror = () => {
        setError('Could not load image file.');
        setIsLoading(false);
      };
      img.src = e.target?.result as string;
    };
    reader.onerror = () => {
        setError('Failed to read file.');
        setIsLoading(false);
    };
    reader.readAsDataURL(file);
  };
  
  const handleFilesSelected = (selectedFiles: File[]) => {
    setFiles(selectedFiles.slice(0, 1));
    setResultUrl(null);
    setError(null);
  };
  
  const handleDownload = () => {
    if(resultUrl) {
        const originalName = files[0].name.replace(/\.[^/.]+$/, "");
        downloadDataUrl(resultUrl, `${originalName}.jpg`);
    }
  }

  return (
    <div>
      <ToolHeader
        title="PNG to JPG Converter"
        description="Convert PNG files into high-quality JPG format. Transparency will be replaced with a white background."
      />
      
      <div className="space-y-6">
        <FileUpload 
          files={files}
          onFilesSelected={handleFilesSelected}
          acceptedFileTypes="image/png"
          multiple={false}
        />

        {error && <p className="text-red-400">{error}</p>}

        <Button onClick={handleConvert} disabled={files.length === 0 || isLoading} isLoading={isLoading}>
          Convert to JPG
        </Button>

        {resultUrl && (
          <div className="p-4 bg-gray-800 rounded-lg">
            <h3 className="text-lg font-semibold text-green-400">Conversion Complete!</h3>
            <div className="mt-4 p-2 bg-gray-900 rounded-md inline-block">
                <img src={resultUrl} alt="Converted JPG" className="max-w-xs max-h-48 rounded" />
            </div>
            <br />
            <Button onClick={handleDownload} className="mt-4">
              <DownloadIcon className="w-5 h-5 mr-2" />
              Download JPG
            </Button>
          </div>
        )}
      </div>
    </div>
  );
};

export default PngToJpg;
