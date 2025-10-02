import { NextResponse } from "next/server";
import * as pdfjsLib from "pdfjs-dist/legacy/build/pdf.mjs";
import "pdfjs-dist/legacy/build/pdf.worker.mjs";

(pdfjsLib as any).GlobalWorkerOptions.workerSrc = "pdfjs-dist/legacy/build/pdf.worker.mjs";

export async function POST(req: Request) {
  try {
    const formData = await req.formData();
    const file = formData.get("file");
    const url = formData.get("url"); // optional URL input

    let extractedText = "";
    let type: "upload" | "url" = "upload";
    const MAX_SIZE = 5 * 1024 * 1024;

    if (file instanceof File) {
      // Validate file type (accept only PDF)
      if (file.type !== "application/pdf") {
        return NextResponse.json({ error: "Only PDF files are allowed" }, { status: 400 });
      }

      if (file.size > MAX_SIZE) {
        return NextResponse.json({ error: "File size exceeds 5MB limit" }, { status: 400 });
      }

      const arrayBuffer = await file.arrayBuffer();
      const uint8Array = new Uint8Array(arrayBuffer);
      const pdf = await pdfjsLib.getDocument({ data: uint8Array }).promise;

      type = "upload";

      for (let i = 1; i <= pdf.numPages; i++) {
        const page = await pdf.getPage(i);
        const content = await page.getTextContent();

        let lastY = null;
        for (const item of content.items as any[]) {
          const y = item.transform[5];
          if (lastY !== null && Math.abs(y - lastY) > 2) extractedText += "\n";
          extractedText += item.str;
          lastY = y;
        }
        extractedText += "\n\n";
      }
    } else if (typeof url === "string" && url.trim() !== "") {
      // Fetch the URL headers first to check type and size
      const headResponse = await fetch(url, { method: "HEAD" });
      if (!headResponse.ok) {
        return NextResponse.json({ error: "Failed to fetch URL headers" }, { status: 400 });
      }

      const contentType = headResponse.headers.get("content-type");
      if (contentType !== "application/pdf") {
        return NextResponse.json({ error: "URL does not point to a PDF" }, { status: 400 });
      }

      const contentLength = headResponse.headers.get("content-length");
      if (contentLength && parseInt(contentLength) > MAX_SIZE) {
        return NextResponse.json({ error: "PDF size exceeds 5MB limit" }, { status: 400 });
      }

      const response = await fetch(url);
      if (!response.ok) {
        return NextResponse.json({ error: "Failed to fetch PDF from URL" }, { status: 400 });
      }

      const arrayBuffer = await response.arrayBuffer();
      if (arrayBuffer.byteLength > MAX_SIZE) {
        return NextResponse.json({ error: "PDF size exceeds 5MB limit" }, { status: 400 });
      }

      const uint8Array = new Uint8Array(arrayBuffer);
      const pdf = await pdfjsLib.getDocument({ data: uint8Array }).promise;

      type = "url";

      for (let i = 1; i <= pdf.numPages; i++) {
        const page = await pdf.getPage(i);
        const content = await page.getTextContent();

        let lastY = null;
        for (const item of content.items as any[]) {
          const y = item.transform[5];
          if (lastY !== null && Math.abs(y - lastY) > 2) extractedText += "\n";
          extractedText += item.str;
          lastY = y;
        }
        extractedText += "\n\n";
      }
    } else {
      return NextResponse.json({ error: "No PDF file or URL provided" }, { status: 400 });
    }

    return NextResponse.json({ text: extractedText.trim(), type }, {
      status: 200,
      headers: {
        'Access-Control-Allow-Origin': '*',
        'Access-Control-Allow-Methods': 'POST',
        'Access-Control-Allow-Headers': 'Content-Type',
      },
    });
  } catch (err: any) {
    console.error("PDF extract error:", err);
    return NextResponse.json({ error: err.message }, { status: 500 });
  }
}
