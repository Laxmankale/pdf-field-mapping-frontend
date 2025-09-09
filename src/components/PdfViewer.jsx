import { useState, useRef } from "react";
import * as pdfjsLib from "pdfjs-dist";
import "pdfjs-dist/build/pdf.worker.min.mjs";

export default function PdfViewer() {
  const [pdfFile, setPdfFile] = useState(null);
  const [pdf, setPdf] = useState(null);
  const canvasRef = useRef();

  // Handle file upload
  const handleFileChange = async (e) => {
    const file = e.target.files[0];
    if (file && file.type === "application/pdf") {
      setPdfFile(file);

      const reader = new FileReader();
      reader.onload = async function () {
        const typedArray = new Uint8Array(this.result);
        const pdfDoc = await pdfjsLib.getDocument(typedArray).promise;
        setPdf(pdfDoc);
        renderPage(pdfDoc, 1);
      };
      reader.readAsArrayBuffer(file);
    } else {
      alert("Please upload a valid PDF file");
    }
  };

  // Render single page
  const renderPage = async (pdfDoc, pageNum) => {
    const page = await pdfDoc.getPage(pageNum);
    const viewport = page.getViewport({ scale: 1.5 });

    const canvas = canvasRef.current;
    const context = canvas.getContext("2d");
    canvas.width = viewport.width;
    canvas.height = viewport.height;

    const renderContext = {
      canvasContext: context,
      viewport: viewport,
    };

    page.render(renderContext);
  };

  return (
    <div className="p-4">
      <h2 className="text-lg font-bold mb-2">📄 PDF Viewer</h2>
      <input type="file" accept="application/pdf" onChange={handleFileChange} />

      {pdfFile && (
        <div className="mt-4">
          <canvas ref={canvasRef} className="border shadow-lg" />
        </div>
      )}
    </div>
  );
}
