
import React, { useState, useCallback } from 'react';
import { UploadCloudIcon, XCircleIcon } from './icons';

interface FileUploadProps {
  onFilesSelected: (files: File[]) => void;
  acceptedFileTypes: string;
  multiple?: boolean;
  files: File[];
}

const FileUpload: React.FC<FileUploadProps> = ({ onFilesSelected, acceptedFileTypes, multiple = false, files }) => {
  const [isDragging, setIsDragging] = useState(false);

  const handleDragEnter = (e: React.DragEvent<HTMLLabelElement>) => {
    e.preventDefault();
    e.stopPropagation();
    setIsDragging(true);
  };

  const handleDragLeave = (e: React.DragEvent<HTMLLabelElement>) => {
    e.preventDefault();
    e.stopPropagation();
    setIsDragging(false);
  };

  const handleDragOver = (e: React.DragEvent<HTMLLabelElement>) => {
    e.preventDefault();
    e.stopPropagation();
  };

  const handleDrop = useCallback((e: React.DragEvent<HTMLLabelElement>) => {
    e.preventDefault();
    e.stopPropagation();
    setIsDragging(false);
    if (e.dataTransfer.files && e.dataTransfer.files.length > 0) {
      const selectedFiles = Array.from(e.dataTransfer.files);
      onFilesSelected(selectedFiles);
    }
  }, [onFilesSelected]);

  const handleFileChange = (e: React.ChangeEvent<HTMLInputElement>) => {
    if (e.target.files && e.target.files.length > 0) {
      const selectedFiles = Array.from(e.target.files);
      onFilesSelected(selectedFiles);
    }
  };

  const removeFile = (index: number) => {
    const newFiles = [...files];
    newFiles.splice(index, 1);
    onFilesSelected(newFiles);
  };

  return (
    <div>
      <label
        onDragEnter={handleDragEnter}
        onDragLeave={handleDragLeave}
        onDragOver={handleDragOver}
        onDrop={handleDrop}
        className={`flex justify-center w-full h-48 px-4 transition bg-gray-800 border-2 ${
          isDragging ? 'border-purple-400' : 'border-gray-600'
        } border-dashed rounded-md appearance-none cursor-pointer hover:border-gray-500 focus:outline-none`}
      >
        <span className="flex flex-col items-center justify-center space-y-2 text-gray-400">
          <UploadCloudIcon className="w-12 h-12" />
          <span className="font-medium">
            Drag & drop files or <span className="text-purple-400 underline">browse</span>
          </span>
          <span className="text-sm">Accepted formats: {acceptedFileTypes.split(',').join(', ')}</span>
        </span>
        <input
          type="file"
          name="file_upload"
          className="hidden"
          accept={acceptedFileTypes}
          multiple={multiple}
          onChange={handleFileChange}
        />
      </label>
      {files.length > 0 && (
        <div className="mt-4">
          <h3 className="font-semibold text-gray-300">Selected files:</h3>
          <ul className="mt-2 space-y-2">
            {files.map((file, index) => (
              <li key={index} className="flex justify-between items-center p-2 bg-gray-700 rounded-md">
                <span className="text-sm text-gray-200 truncate">{file.name}</span>
                <button onClick={() => removeFile(index)} className="text-gray-400 hover:text-white">
                  <XCircleIcon className="w-5 h-5" />
                </button>
              </li>
            ))}
          </ul>
        </div>
      )}
    </div>
  );
};

export default FileUpload;
