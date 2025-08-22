declare module 'pdfjs-dist/build/pdf.worker?url' {
  const workerUrl: string;
  export default workerUrl;
}
declare module 'pdfjs-dist/build/pdf' {
  export * from 'pdfjs-dist/types/src/display/api';
}