
import React, { Suspense, useState } from 'react';
import Header from './components/Header';
import { TOOLS, ToolId } from './constants';
const ImageToPdf = React.lazy(() => import('./tools/ImageToPdf'));
const PdfToImage = React.lazy(() => import('./tools/PdfToImage'));
const PngToJpg = React.lazy(() => import('./tools/PngToJpg'));
const JpgToPng = React.lazy(() => import('./tools/JpgToPng'));
const ImageCompressor = React.lazy(() => import('./tools/ImageCompressor'));
const SplitPdf = React.lazy(() => import('./tools/SplitPdf'));
const MergePdf = React.lazy(() => import('./tools/MergePdf'));

const toolComponents: Record<ToolId, React.ComponentType> = {
  'image-to-pdf': ImageToPdf,
  'pdf-to-image': PdfToImage,
  'png-to-jpg': PngToJpg,
  'jpg-to-png': JpgToPng,
  'image-compressor': ImageCompressor,
  'split-pdf': SplitPdf,
  'merge-pdf': MergePdf,
};

const App: React.FC = () => {
  const [activeTool, setActiveTool] = useState<ToolId>('image-to-pdf');

  const ActiveToolComponent = toolComponents[activeTool];

  return (
    <div className="flex flex-col h-[600px] w-[800px]">
      <Header
        activeTool={activeTool} 
        setActiveTool={setActiveTool}
      />
      
      <main className="flex-1 flex flex-col overflow-hidden">
        <div className="flex-1 overflow-y-auto p-4 md:p-6">
          <div className="max-w-4xl mx-auto">
            <Suspense fallback={<div>Loading tool…</div>}>
              {ActiveToolComponent && <ActiveToolComponent />}
            </Suspense>
          </div>
        </div>
      </main>
    </div>
  );
};

export default App;
