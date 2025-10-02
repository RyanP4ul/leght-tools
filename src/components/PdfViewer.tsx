"use client";

import { useState } from "react";
import {
  PdfLoader,
  PdfHighlighter,
  Highlight,
} from "react-pdf-highlighter";

const fileUrl = "https://pdfobject.com/pdf/sample.pdf";

export default function PdfViewer() {
  const [highlights, setHighlights] = useState<Highlight[]>([]);

  return (
    <div style={{ height: "100vh", width: "100%", position: "relative" }}>
      <PdfLoader url={fileUrl} beforeLoad={<div>Loading PDF…</div>}>
        {(pdfDocument) => (
          <div
            id="pdf-container"
            style={{
              position: "absolute", // 🚨 required by react-pdf-highlighter
              top: 0,
              left: 0,
              right: 0,
              bottom: 0,
            }}
          >
            <PdfHighlighter
              pdfDocument={pdfDocument}
              highlights={highlights}
              enableAreaSelection={() => false}
              highlightTransform={(highlight, index) => {
                const { boundingRect } = highlight.position;
                return (
                  <div
                    key={index}
                    style={{
                      background: "yellow",
                      opacity: 0.4,
                      position: "absolute",
                      left: `${boundingRect.x1}px`,
                      top: `${boundingRect.y1}px`,
                      width: `${boundingRect.x2 - boundingRect.x1}px`,
                      height: `${boundingRect.y2 - boundingRect.y1}px`,
                    }}
                  />
                );
              }}
            />
          </div>
        )}
      </PdfLoader>
    </div>
  );
}
