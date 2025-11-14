
import { ToolCategory } from './types';
import { 
  FileConversionIcon, 
  FileOptimizationIcon, 
  ImageIcon,
  PdfIcon,
  CompressIcon,
  SplitIcon,
  MergeIcon,
} from './components/icons';

export const TOOL_IDS = [
  'image-to-pdf',
  'pdf-to-image',
  'png-to-jpg',
  'jpg-to-png',
  'image-compressor',
  'split-pdf',
  'merge-pdf',
] as const;

export type ToolId = typeof TOOL_IDS[number];

export const TOOLS: ToolCategory[] = [
  {
    name: 'File Conversion',
    tools: [
      { id: 'image-to-pdf', name: 'Image to PDF', description: 'Convert images (PNG, JPG) to a single PDF.', icon: ImageIcon },
      { id: 'pdf-to-image', name: 'PDF to Image', description: 'Extract pages from a PDF as images.', icon: PdfIcon },
      { id: 'png-to-jpg', name: 'PNG to JPG', description: 'Convert PNG images to JPG format.', icon: FileConversionIcon },
      { id: 'jpg-to-png', name: 'JPG to PNG', description: 'Convert JPG images to PNG format.', icon: FileConversionIcon },
    ],
  },
  {
    name: 'File Optimization',
    tools: [
      { id: 'image-compressor', name: 'Image Compressor', description: 'Reduce image file size with high quality.', icon: CompressIcon },
      { id: 'split-pdf', name: 'Split PDF', description: 'Split a PDF into multiple documents.', icon: SplitIcon },
      { id: 'merge-pdf', name: 'Merge PDF', description: 'Combine multiple PDFs into one.', icon: MergeIcon },
    ],
  },
];
