
import React, { useState } from 'react';
import ToolHeader from '../components/ToolHeader';
import FileUpload from '../components/FileUpload';
import Button from '../components/Button';
import { DownloadIcon } from '../components/icons';
import { downloadDataUrl } from '../utils/fileUtils';

const ImageCompressor: React.FC = () => {
  const [files, setFiles] = useState<File[]>([]);
  const [quality, setQuality] = useState(0.7);
  const [isLoading, setIsLoading] = useState(false);
  const [resultUrl, setResultUrl] = useState<string | null>(null);
  const [error, setError] = useState<string | null>(null);
  const [originalSize, setOriginalSize] = useState(0);
  const [compressedSize, setCompressedSize] = useState(0);

  const handleCompress = () => {
    if (files.length === 0) {
      setError('Please select an image file.');
      return;
    }
    setError(null);
    setIsLoading(true);
    setResultUrl(null);
    setOriginalSize(files[0].size);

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
          ctx.drawImage(img, 0, 0);
          const compressedUrl = canvas.toDataURL('image/jpeg', quality);
          setCompressedSize(compressedUrl.length); // Approximation, not exact file size
          setResultUrl(compressedUrl);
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
        downloadDataUrl(resultUrl, `${originalName}-compressed.jpg`);
    }
  }
  
  const formatBytes = (bytes: number, decimals = 2) => {
    if (bytes === 0) return '0 Bytes';
    const k = 1024;
    const dm = decimals < 0 ? 0 : decimals;
    const sizes = ['Bytes', 'KB', 'MB', 'GB'];
    const i = Math.floor(Math.log(bytes) / Math.log(k));
    return parseFloat((bytes / Math.pow(k, i)).toFixed(dm)) + ' ' + sizes[i];
  }

  return (
    <div>
      <ToolHeader
        title="Image Compressor"
        description="Reduce image file size while maintaining high visual quality."
      />
      
      <div className="space-y-6">
        <FileUpload 
          files={files}
          onFilesSelected={handleFilesSelected}
          acceptedFileTypes="image/jpeg, image/png"
          multiple={false}
        />
        
        <div className="flex flex-col">
            <label htmlFor="quality" className="mb-2 font-medium text-gray-300">Compression Quality: {Math.round(quality*100)}%</label>
            <input 
                type="range" 
                id="quality" 
                min="0.1" 
                max="1.0" 
                step="0.05" 
                value={quality} 
                onChange={(e) => setQuality(parseFloat(e.target.value))}
                className="w-full h-2 bg-gray-700 rounded-lg appearance-none cursor-pointer accent-purple-500"
            />
        </div>

        {error && <p className="text-red-400">{error}</p>}

        <Button onClick={handleCompress} disabled={files.length === 0 || isLoading} isLoading={isLoading}>
          Compress Image
        </Button>

        {resultUrl && (
          <div className="p-4 bg-gray-800 rounded-lg">
            <h3 className="text-lg font-semibold text-green-400">Compression Complete!</h3>
            <div className="flex flex-wrap items-center gap-8 mt-4">
                <div className="p-2 bg-gray-900 rounded-md">
                    <img src={resultUrl} alt="Compressed" className="max-w-xs max-h-48 rounded" />
                </div>
                <div>
                    <p className="text-gray-300">Original size: <span className="font-semibold text-white">{formatBytes(originalSize)}</span></p>
                    <p className="text-gray-300">Compressed size: <span className="font-semibold text-white">~{formatBytes(compressedSize)}</span></p>
                    <p className="text-green-400 font-bold text-xl mt-2">~{Math.round(100 - (compressedSize / originalSize * 100))}% smaller</p>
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

export default ImageCompressor;
