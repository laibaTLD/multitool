
import React, { useState, useRef } from 'react';
import ToolHeader from '../components/ToolHeader';
import FileUpload from '../components/FileUpload';
import Button from '../components/Button';
import { DownloadIcon, XCircleIcon } from '../components/icons';
import { fileToArrayBuffer, downloadBlob } from '../utils/fileUtils';
import { PDFDocument } from 'pdf-lib';

const MergePdf: React.FC = () => {
  const [files, setFiles] = useState<File[]>([]);
  const [isLoading, setIsLoading] = useState(false);
  const [result, setResult] = useState<Blob | null>(null);
  const [error, setError] = useState<string | null>(null);

  // For drag and drop reordering
  const dragItem = useRef<number | null>(null);
  const dragOverItem = useRef<number | null>(null);

  const handleDragStart = (e: React.DragEvent<HTMLLIElement>, index: number) => {
    dragItem.current = index;
    e.dataTransfer.effectAllowed = 'move';
  };

  const handleDragEnter = (e: React.DragEvent<HTMLLIElement>, index: number) => {
    dragOverItem.current = index;
    const list = [...files];
    const draggedItemContent = list[dragItem.current!];
    list.splice(dragItem.current!, 1);
    list.splice(dragOverItem.current!, 0, draggedItemContent);
    dragItem.current = dragOverItem.current;
    dragOverItem.current = null;
    setFiles(list);
  };
  
  const removeFile = (index: number) => {
    const newFiles = [...files];
    newFiles.splice(index, 1);
    setFiles(newFiles);
  };

  const handleMerge = async () => {
    if (files.length < 2) {
      setError('Please select at least two PDF files to merge.');
      return;
    }
    setError(null);
    setIsLoading(true);
    setResult(null);

    try {
      const mergedPdf = await PDFDocument.create();

      for (const file of files) {
        const arrayBuffer = await fileToArrayBuffer(file);
        const pdf = await PDFDocument.load(arrayBuffer);
        const copiedPages = await mergedPdf.copyPages(pdf, pdf.getPageIndices());
        copiedPages.forEach((page) => mergedPdf.addPage(page));
      }
      
      const mergedPdfBytes = await mergedPdf.save();
      const ab = mergedPdfBytes.buffer.slice(
        mergedPdfBytes.byteOffset,
        mergedPdfBytes.byteOffset + mergedPdfBytes.byteLength
      ) as ArrayBuffer;
      const blob = new Blob([ab], { type: 'application/pdf' });
      setResult(blob);
    } catch (e) {
      console.error(e);
      setError('Failed to merge PDFs. One or more files may be corrupted or password-protected.');
    } finally {
      setIsLoading(false);
    }
  };

  const handleDownload = () => {
      if (result) {
          downloadBlob(result, 'merged.pdf');
      }
  };
  
  const onFilesSelected = (selectedFiles: File[]) => {
    setFiles(prevFiles => [...prevFiles, ...selectedFiles]);
    setResult(null);
    setError(null);
  };

  return (
    <div>
      <ToolHeader
        title="Merge PDF"
        description="Combine multiple PDF files into one document. Drag and drop to reorder the files."
      />
      
      <div className="space-y-6">
        <FileUpload 
          files={[]} // Pass empty array as we manage files with reordering below
          onFilesSelected={onFilesSelected}
          acceptedFileTypes="application/pdf"
          multiple={true}
        />

        {files.length > 0 && (
          <div className="mt-4">
            <h3 className="font-semibold text-gray-300">Files to merge (drag to reorder):</h3>
            <ul className="mt-2 space-y-2">
              {files.map((file, index) => (
                <li 
                  key={index} 
                  className="flex justify-between items-center p-2 bg-gray-700 rounded-md cursor-grab"
                  draggable
                  onDragStart={(e) => handleDragStart(e, index)}
                  onDragEnter={(e) => handleDragEnter(e, index)}
                  onDragOver={(e) => e.preventDefault()}
                >
                  <span className="text-sm text-gray-200 truncate">{file.name}</span>
                  <button onClick={() => removeFile(index)} className="text-gray-400 hover:text-white">
                    <XCircleIcon className="w-5 h-5" />
                  </button>
                </li>
              ))}
            </ul>
          </div>
        )}

        {error && <p className="text-red-400">{error}</p>}

        <Button onClick={handleMerge} disabled={files.length < 2 || isLoading} isLoading={isLoading}>
          Merge PDFs
        </Button>

        {result && (
          <div className="p-4 bg-gray-800 rounded-lg">
            <h3 className="text-lg font-semibold text-green-400">Merge Complete!</h3>
            <p className="text-gray-300 mt-1">Your PDF files have been successfully merged into a single document.</p>
            <Button className="mt-4" onClick={handleDownload}>
              <DownloadIcon className="w-5 h-5 mr-2" />
              Download Merged PDF
            </Button>
          </div>
        )}
      </div>
    </div>
  );
};

export default MergePdf;
