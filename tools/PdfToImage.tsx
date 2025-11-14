
import React, { useState } from 'react';
import ToolHeader from '../components/ToolHeader';
import FileUpload from '../components/FileUpload';
import Button from '../components/Button';
import { DownloadIcon } from '../components/icons';
import { fileToArrayBuffer, downloadBlob } from '../utils/fileUtils';
import { getDocument, GlobalWorkerOptions } from 'pdfjs-dist';
import pdfWorkerUrl from 'pdfjs-dist/build/pdf.worker.min.mjs?url';
import JSZip from 'jszip';

// Use URL to the bundled worker script for MV3 compatibility
GlobalWorkerOptions.workerSrc = pdfWorkerUrl;

const PdfToImage: React.FC = () => {
  const [files, setFiles] = useState<File[]>([]);
  const [isLoading, setIsLoading] = useState(false);
  const [result, setResult] = useState<Blob | null>(null);
  const [error, setError] = useState<string | null>(null);
  
  const handleConvert = async () => {
    if (files.length === 0) {
      setError('Please select a PDF file.');
      return;
    }
    setError(null);
    setIsLoading(true);
    setResult(null);

    try {
        const arrayBuffer = await fileToArrayBuffer(files[0]);
        const pdf = await getDocument({
          data: arrayBuffer,
          isEvalSupported: false,
          useWorkerFetch: false,
        }).promise;
        const zip = new JSZip();
        
        for (let i = 1; i <= pdf.numPages; i++) {
            const page = await pdf.getPage(i);
            const viewport = page.getViewport({ scale: 2.0 });
            const canvas = document.createElement('canvas');
            canvas.width = Math.ceil(viewport.width);
            canvas.height = Math.ceil(viewport.height);
            const context = canvas.getContext('2d');
            if (!context) throw new Error('Canvas 2D context not available');

            await page.render({ canvasContext: context, viewport: viewport, canvas }).promise;
            
            const imageData = canvas.toDataURL('image/png');
            // We need to convert data URL to blob to add to zip
            const blob = await (await fetch(imageData)).blob();
            zip.file(`page_${i}.png`, blob);
        }

        const zipBlob = await zip.generateAsync({ type: 'blob' });
        setResult(zipBlob);
    } catch (e) {
        console.error(e);
        setError('Failed to process PDF. It may be corrupted or in an unsupported format.');
    } finally {
        setIsLoading(false);
    }
  };
  
  const handleDownload = () => {
    if (result) {
        const originalName = files[0].name.replace(/\.[^/.]+$/, "");
        downloadBlob(result, `${originalName}-images.zip`);
    }
  };
  
  const handleFilesSelected = (selectedFiles: File[]) => {
    setFiles(selectedFiles.slice(0, 1));
    setResult(null);
    setError(null);
  };

  return (
    <div>
      <ToolHeader
        title="PDF to Image Converter"
        description="Extract each page of a PDF as a separate PNG image file."
      />
      
      <div className="space-y-6">
        <FileUpload 
          files={files}
          onFilesSelected={handleFilesSelected}
          acceptedFileTypes="application/pdf"
          multiple={false}
        />

        {error && <p className="text-red-400">{error}</p>}

        <Button onClick={handleConvert} disabled={files.length === 0 || isLoading} isLoading={isLoading}>
          Convert to Images
        </Button>

        {result && (
          <div className="p-4 bg-gray-800 rounded-lg">
            <h3 className="text-lg font-semibold text-green-400">Conversion Complete!</h3>
            <p className="text-gray-300 mt-1">Your PDF has been successfully converted to images (one per page) and zipped.</p>
            <Button className="mt-4" onClick={handleDownload}>
              <DownloadIcon className="w-5 h-5 mr-2" />
              Download ZIP
            </Button>
          </div>
        )}
      </div>
    </div>
  );
};

export default PdfToImage;
