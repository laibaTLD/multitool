declare module 'pdfjs-dist/legacy/build/pdf' {
  export const GlobalWorkerOptions: {
    workerSrc?: any;
    workerPort?: any;
  };
  export function getDocument(src: any): any;
}

declare module '*?url' {
  const url: string;
  export default url;
}
