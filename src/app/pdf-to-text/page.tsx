"use client";

import { useCallback, useState } from "react";
import { useDropzone } from "react-dropzone";
import { Button } from "@/components/ui/button";
import { Textarea } from "@/components/ui/textarea";
import { Label } from "@/components/ui/label";
import { useMutation } from "@tanstack/react-query";
import { AlertCircleIcon, ArrowLeft, Loader2Icon } from "lucide-react";
import { Alert, AlertTitle, AlertDescription } from "@/components/ui/alert";
import Link from "next/link";

export default function Page() {
  const [file, setFile] = useState<File | null>(null);

  const onDrop = useCallback((acceptedFiles: File[]) => {
    if (acceptedFiles.length === 0) return;
    setFile(acceptedFiles[0]);
  }, []);

  const { getRootProps, getInputProps, isDragActive } = useDropzone({
    onDrop,
    multiple: false,
  });

  const mutation = useMutation({
    mutationFn: async (file: File) => {
      const formData = new FormData();
      formData.append("file", file);

      const res = await fetch("/api/pdf", {
        method: "POST",
        body: formData,
      });

      const data = await res.json();
      if (!res.ok) {
        throw new Error(data.error || "Failed to extract text");
      }

      return data;
    },
  });

  const handleSubmit = () => {
    if (file) {
      mutation.mutate(file);
    }
  };

  return (
    <div>
      <div className="flex min-h-screen items-center justify-center bg-gray-50 p-[50px]">
        <div className="w-full max-w-3xl p-6 bg-white rounded-2xl shadow-md flex flex-col gap-4">

          <Link href="/" className="flex mb-3">
            <ArrowLeft className="h-6 w-6 mr-3 text-gray-800 hover:text-gray-600" />
            <span className="text-gray-800">Back to Tools</span>
          </Link>

          {mutation.isError && (
            <Alert variant="destructive">
              <AlertCircleIcon />
              <AlertTitle>Error</AlertTitle>
              <AlertDescription>
                <p>
                  {mutation.error instanceof Error
                    ? mutation.error.message
                    : "Something went wrong"}
                </p>
              </AlertDescription>
            </Alert>
          )}

          <div
            {...getRootProps()}
            className={`flex items-center justify-center min-h-[250px] border-2 border-dashed rounded-xl p-6 text-center cursor-pointer transition 
            ${isDragActive ? "border-blue-500 bg-blue-50" : "border-gray-300"}`}
          >
            <input {...getInputProps()} />
            {isDragActive ? (
              <p>Drop the file here ...</p>
            ) : (
              <p>Drag & drop a file here, or click to select one</p>
            )}

            {file && <div className="ml-2 font-bold">{file.name}</div>}
          </div>

          <Button
            onClick={handleSubmit}
            className="cursor-pointer"
            disabled={mutation.status === "pending" || !file}
          >
            {mutation.status === "pending" ? (
              <>
                <Loader2Icon className="animate-spin mr-2 h-4 w-4" />
                Extracting...
              </>
            ) : (
              "Extract Text"
            )}
          </Button>

          {mutation.isSuccess && (
            <div>
              <Label htmlFor="textArea" className="mb-2">
                Text
              </Label>
              <Textarea
                id="textArea"
                value={mutation.data?.text || "No text extracted"}
                placeholder="Enter your text here..."
              />
            </div>
          )}
        </div>
      </div>
    </div>
  );
}
