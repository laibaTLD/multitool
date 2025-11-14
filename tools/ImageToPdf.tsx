
import React, { useState } from 'react';
import ToolHeader from '../components/ToolHeader';
import FileUpload from '../components/FileUpload';
import Button from '../components/Button';
import { DownloadIcon } from '../components/icons';
import { downloadBlob } from '../utils/fileUtils';
import { jsPDF } from 'jspdf';

const ImageToPdf: React.FC = () => {
  const [files, setFiles] = useState<File[]>([]);
  const [isLoading, setIsLoading] = useState(false);
  const [result, setResult] = useState<Blob | null>(null);
  const [error, setError] = useState<string | null>(null);

  const handleConvert = async () => {
    if (files.length === 0) {
      setError('Please select at least one image file.');
      return;
    }
    setError(null);
    setIsLoading(true);
    setResult(null);

    try {
      const doc = new jsPDF();
      
      for (let i = 0; i < files.length; i++) {
        const file = files[i];
        const image = await new Promise<HTMLImageElement>((resolve, reject) => {
          const img = new Image();
          img.onload = () => resolve(img);
          img.onerror = reject;
          img.src = URL.createObjectURL(file);
        });

        const imgWidth = image.width;
        const imgHeight = image.height;
        const pdfWidth = doc.internal.pageSize.getWidth();
        const pdfHeight = doc.internal.pageSize.getHeight();
        
        const ratio = Math.min(pdfWidth / imgWidth, pdfHeight / imgHeight);
        const width = imgWidth * ratio;
        const height = imgHeight * ratio;

        if (i > 0) {
          doc.addPage();
        }
        
        doc.addImage(image, file.type.split('/')[1].toUpperCase(), (pdfWidth - width) / 2, (pdfHeight - height) / 2, width, height);
        URL.revokeObjectURL(image.src);
      }
      
      const pdfBlob = doc.output('blob');
      setResult(pdfBlob);
    } catch (e) {
      console.error(e);
      setError('An error occurred during PDF creation.');
    } finally {
      setIsLoading(false);
    }
  };
  
  const handleDownload = () => {
    if (result) {
      downloadBlob(result, 'converted.pdf');
    }
  };

  return (
    <div>
      <ToolHeader
        title="Image to PDF Converter"
        description="Convert one or multiple images (PNG, JPG) into a single PDF document."
      />
      
      <div className="space-y-6">
        <FileUpload 
          files={files}
          onFilesSelected={(selectedFiles) => {
            setFiles(selectedFiles);
            setResult(null);
            setError(null);
          }}
          acceptedFileTypes="image/png, image/jpeg"
          multiple={true}
        />

        {error && <p className="text-red-400">{error}</p>}

        <Button onClick={handleConvert} disabled={files.length === 0 || isLoading} isLoading={isLoading}>
          Convert to PDF
        </Button>

        {result && (
          <div className="p-4 bg-gray-800 rounded-lg">
            <h3 className="text-lg font-semibold text-green-400">Conversion Complete!</h3>
            <p className="text-gray-300 mt-1">Your images have been successfully converted to a PDF.</p>
            <Button className="mt-4" onClick={handleDownload}>
              <DownloadIcon className="w-5 h-5 mr-2" />
              Download PDF
            </Button>
          </div>
        )}
      </div>
    </div>
  );
};

export default ImageToPdf;
