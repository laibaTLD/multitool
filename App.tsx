
import React, { Suspense, useState } from 'react';
import Sidebar from './components/Sidebar';
import { TOOLS, ToolId } from './constants';
const ImageToPdf = React.lazy(() => import('./tools/ImageToPdf'));
const PdfToImage = React.lazy(() => import('./tools/PdfToImage'));
const PngToJpg = React.lazy(() => import('./tools/PngToJpg'));
const JpgToPng = React.lazy(() => import('./tools/JpgToPng'));
const ImageCompressor = React.lazy(() => import('./tools/ImageCompressor'));
const SplitPdf = React.lazy(() => import('./tools/SplitPdf'));
const MergePdf = React.lazy(() => import('./tools/MergePdf'));
import { MenuIcon } from './components/icons';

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
  const [isSidebarOpen, setSidebarOpen] = useState(false);

  const ActiveToolComponent = toolComponents[activeTool];
  const toolInfo = TOOLS.flatMap(cat => cat.tools).find(t => t.id === activeTool);

  return (
    <div className="flex h-[600px] w-[800px] bg-gradient-to-br from-gray-900 via-gray-900 to-gray-800 text-gray-100">
      <Sidebar 
        activeTool={activeTool} 
        setActiveTool={setActiveTool}
        isOpen={isSidebarOpen}
        setIsOpen={setSidebarOpen}
      />
      
      <main className="flex-1 flex flex-col overflow-hidden border-l border-gray-800/60">
        <header className="flex items-center p-4 bg-gray-800/40 backdrop-blur border-b border-gray-700/60 md:hidden">
            <button onClick={() => setSidebarOpen(true)} className="p-2 rounded-md hover:bg-gray-700">
                <MenuIcon className="w-6 h-6" />
            </button>
            <h1 className="ml-4 text-xl font-semibold tracking-tight">{toolInfo?.name}</h1>
        </header>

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
