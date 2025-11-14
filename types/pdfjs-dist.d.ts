declare module 'pdfjs-dist' {
  export const GlobalWorkerOptions: {
    workerSrc?: any;
    workerPort?: any;
  };
  export function getDocument(src: any): any;
}

declare module 'pdfjs-dist/build/pdf.worker.min.mjs?url' {
  const url: string;
  export default url;
}
