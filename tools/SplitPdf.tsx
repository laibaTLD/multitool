
import React, { useState } from 'react';
import ToolHeader from '../components/ToolHeader';
import FileUpload from '../components/FileUpload';
import Button from '../components/Button';
import { DownloadIcon } from '../components/icons';
import { fileToArrayBuffer, downloadBlob } from '../utils/fileUtils';
import { PDFDocument } from 'pdf-lib';
import JSZip from 'jszip';

// Helper to parse page ranges e.g., "1-3, 5, 8-10"
const parsePageRanges = (rangesStr: string, maxPages: number): number[][] => {
    if (!rangesStr.trim()) {
      return Array.from({ length: maxPages }, (_, i) => [i]);
    }
    
    const ranges: number[][] = [];
    const parts = rangesStr.split(',');

    for (const part of parts) {
        const trimmedPart = part.trim();
        if (trimmedPart.includes('-')) {
            const [start, end] = trimmedPart.split('-').map(num => parseInt(num.trim(), 10));
            if (!isNaN(start) && !isNaN(end) && start <= end && start > 0 && end <= maxPages) {
                const range: number[] = [];
                for (let i = start; i <= end; i++) {
                    range.push(i - 1); // pdf-lib is 0-indexed
                }
                ranges.push(range);
            }
        } else {
            const page = parseInt(trimmedPart, 10);
            if (!isNaN(page) && page > 0 && page <= maxPages) {
                ranges.push([page - 1]); // pdf-lib is 0-indexed
            }
        }
    }
    return ranges.filter(r => r.length > 0);
};

const SplitPdf: React.FC = () => {
  const [files, setFiles] = useState<File[]>([]);
  const [isLoading, setIsLoading] = useState(false);
  const [result, setResult] = useState<Blob | null>(null);
  const [error, setError] = useState<string | null>(null);
  const [ranges, setRanges] = useState('');
  const [isSinglePdf, setIsSinglePdf] = useState(false);

  const handleSplit = async () => {
    if (files.length === 0) {
      setError('Please select a PDF file.');
      return;
    }
    setError(null);
    setIsLoading(true);
    setResult(null);

    try {
        const arrayBuffer = await fileToArrayBuffer(files[0]);
        const pdfDoc = await PDFDocument.load(arrayBuffer);
        const pageRanges = parsePageRanges(ranges, pdfDoc.getPageCount());

        if (pageRanges.length === 0) {
            setError('Invalid page ranges provided. Please check the format and page numbers.');
            setIsLoading(false);
            return;
        }

        if (pageRanges.length > 1) {
            setIsSinglePdf(false);
            const zip = new JSZip();
            for (let i = 0; i < pageRanges.length; i++) {
                const subDoc = await PDFDocument.create();
                const copiedPages = await subDoc.copyPages(pdfDoc, pageRanges[i]);
                copiedPages.forEach(page => subDoc.addPage(page));
                const pdfBytes = await subDoc.save();
                zip.file(`split_part_${i + 1}.pdf`, pdfBytes);
            }
            const zipBlob = await zip.generateAsync({ type: 'blob' });
            setResult(zipBlob);
        } else {
            setIsSinglePdf(true);
            const subDoc = await PDFDocument.create();
            const copiedPages = await subDoc.copyPages(pdfDoc, pageRanges[0]);
            copiedPages.forEach(page => subDoc.addPage(page));
            const pdfBytes = await subDoc.save();
            const ab = pdfBytes.buffer as ArrayBuffer;
            setResult(new Blob([ab], { type: 'application/pdf' }));
        }

    } catch(e) {
        console.error(e);
        setError('Failed to process PDF. It may be corrupted or password-protected.');
    } finally {
        setIsLoading(false);
    }
  };
  
  const handleDownload = () => {
    if (result) {
        const originalName = files[0].name.replace(/\.[^/.]+$/, "");
        if (isSinglePdf) {
            downloadBlob(result, `${originalName}-split.pdf`);
        } else {
            downloadBlob(result, `${originalName}-split.zip`);
        }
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
        title="Split PDF"
        description="Split PDF files into specific page ranges or separate pages."
      />
      
      <div className="space-y-6">
        <FileUpload 
          files={files}
          onFilesSelected={handleFilesSelected}
          acceptedFileTypes="application/pdf"
          multiple={false}
        />
        
        <div>
          <label htmlFor="ranges" className="block mb-2 text-sm font-medium text-gray-300">Page Ranges</label>
          <input
            type="text"
            id="ranges"
            value={ranges}
            onChange={(e) => setRanges(e.target.value)}
            className="bg-gray-700 border border-gray-600 text-white text-sm rounded-lg focus:ring-purple-500 focus:border-purple-500 block w-full p-2.5"
            placeholder="e.g., 1-3, 5, 8-10 or leave blank to split all pages individually"
          />
        </div>

        {error && <p className="text-red-400">{error}</p>}

        <Button onClick={handleSplit} disabled={files.length === 0 || isLoading} isLoading={isLoading}>
          Split PDF
        </Button>

        {result && (
          <div className="p-4 bg-gray-800 rounded-lg">
            <h3 className="text-lg font-semibold text-green-400">Split Complete!</h3>
            <p className="text-gray-300 mt-1">Your PDF has been successfully split based on your criteria.</p>
            <Button className="mt-4" onClick={handleDownload}>
              <DownloadIcon className="w-5 h-5 mr-2" />
              {isSinglePdf ? 'Download PDF' : 'Download ZIP'}
            </Button>
          </div>
        )}
      </div>
    </div>
  );
};

export default SplitPdf;
