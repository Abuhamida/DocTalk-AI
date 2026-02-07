"use client";

import { useState, useCallback } from "react";
import { motion } from "framer-motion";

interface FileUploadProps {
  onUpload: (file: File) => Promise<void>;
  isConnected: boolean;
  isUploading?: boolean;
}

export default function FileUpload({ onUpload, isConnected, isUploading = false }: FileUploadProps) {
  const [isDragging, setIsDragging] = useState(false);
  const [error, setError] = useState("");

  const handleDragOver = useCallback((e: React.DragEvent) => {
    e.preventDefault();
    setIsDragging(true);
  }, []);

  const handleDragLeave = useCallback((e: React.DragEvent) => {
    e.preventDefault();
    setIsDragging(false);
  }, []);

  const handleDrop = useCallback(
    async (e: React.DragEvent) => {
      e.preventDefault();
      setIsDragging(false);
      setError("");

      if (!isConnected) {
        setError("Please connect to API first");
        return;
      }

      const files = Array.from(e.dataTransfer.files);
      if (files.length === 0) return;
      
      // Take only the first file
      const file = files[0];
      
      if (file.type !== "application/pdf") {
        setError("Only PDF files are supported");
        return;
      }

      if (file.size > 10 * 1024 * 1024) { // 10MB limit
        setError("File size must be less than 10MB");
        return;
      }

      try {
        await onUpload(file);
      } catch (err: any) {
        setError(err.message || "Upload failed");
      }
    },
    [isConnected, onUpload]
  );

  const handleFileSelect = async (e: React.ChangeEvent<HTMLInputElement>) => {
    const files = Array.from(e.target.files || []);
    if (files.length === 0) return;
    setError("");

    if (!isConnected) {
      setError("Please connect to API first");
      return;
    }

    // Take only the first file
    const file = files[0];
    
    if (file.type !== "application/pdf") {
      setError("Only PDF files are supported");
      return;
    }

    if (file.size > 10 * 1024 * 1024) { // 10MB limit
      setError("File size must be less than 10MB");
      return;
    }

    try {
      await onUpload(file);
    } catch (err: any) {
      setError(err.message || "Upload failed");
    }
  };

  return (
    <div>
      <input
        type="file"
        id="file-upload"
        className="hidden"
        accept=".pdf"
        onChange={handleFileSelect}
        disabled={!isConnected || isUploading}
      />
      <label htmlFor="file-upload">
        <div
          className={`border-2 border-dashed rounded-lg p-6 text-center transition-all cursor-pointer ${
            isDragging
              ? "border-primary bg-primary/5"
              : "border-gray-300 hover:border-primary hover:bg-gray-50"
          } ${!isConnected ? "opacity-50 cursor-not-allowed" : ""}`}
          onDragOver={handleDragOver}
          onDragLeave={handleDragLeave}
          onDrop={handleDrop}
        >
          {isUploading ? (
            <div className="flex flex-col items-center gap-3">
              <div className="w-12 h-12 rounded-full border-2 border-primary border-t-transparent animate-spin" />
              <p className="text-sm text-gray-600">Uploading PDF...</p>
            </div>
          ) : (
            <>
              <div className="w-12 h-12 mx-auto mb-3 rounded-lg bg-primary/10 flex items-center justify-center">
                <svg className="w-6 h-6 text-primary" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                  <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M9 13h6m-3-3v6m5 5H7a2 2 0 01-2-2V5a2 2 0 012-2h5.586a1 1 0 01.707.293l5.414 5.414a1 1 0 01.293.707V19a2 2 0 01-2 2z" />
                </svg>
              </div>
              <p className="font-medium mb-1">Upload PDF</p>
              <p className="text-sm text-gray-500 mb-3">
                Drag & drop a PDF file here
              </p>
              <button
                type="button"
                className={`px-4 py-2 text-sm rounded-md font-medium ${
                  isConnected
                    ? "bg-primary text-white hover:bg-secondary"
                    : "bg-gray-200 text-gray-500 cursor-not-allowed"
                } transition-colors`}
                disabled={!isConnected}
              >
                Browse PDF File
              </button>
            </>
          )}
        </div>
      </label>
      
      {error && (
        <p className="text-red-500 text-sm mt-2 text-center">{error}</p>
      )}
      
      {!error && (
        <p className="text-xs text-gray-500 mt-2 text-center">
          Only PDF files • Max size: 10MB
        </p>
      )}
    </div>
  );
}