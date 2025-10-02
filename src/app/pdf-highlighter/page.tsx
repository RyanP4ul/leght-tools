"use client";

import { useEffect, useState } from "react";
import { PdfLoader, PdfHighlighter } from "react-pdf-highlighter";

export default function PdfViewer() {
  const [ready, setReady] = useState(false);

  useEffect(() => {
    // Delay to make sure DOM is ready before PdfHighlighter mounts
    const timer = setTimeout(() => setReady(true), 300);
    return () => clearTimeout(timer);
  }, []);

  const fileUrl = "https://pdfobject.com/pdf/sample.pdf";

  if (!ready) {
    return (
      <div className="flex h-screen items-center justify-center text-lg">
        Loading viewer…
      </div>
    );
  }

  return (
    <div className="relative h-screen w-full">
      <PdfLoader url={fileUrl} beforeLoad={<div>Loading PDF…</div>}>
        {(pdfDocument) => (
          <div className="absolute top-0 left-0 right-0 bottom-0 h-full w-full">
            <PdfHighlighter
              pdfDocument={pdfDocument}
              highlights={[]}
              onSelectionFinished={() => {}}
            />
          </div>
        )}
      </PdfLoader>
    </div>
  );
}
