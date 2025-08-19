import { useState, useCallback } from "react";
import { useDropzone } from "react-dropzone";
import { Button } from "@/components/ui/button";
import { Progress } from "@/components/ui/progress";
import { CloudUploadIcon, FileSpreadsheetIcon } from "lucide-react";
import { cn } from "@/lib/utils";

interface UploadZoneProps {
  onFileUpload: (file: File) => void;
  isUploading: boolean;
  uploadProgress: number;
  className?: string;
}

export default function UploadZone({ 
  onFileUpload, 
  isUploading, 
  uploadProgress, 
  className 
}: UploadZoneProps) {
  const [dragActive, setDragActive] = useState(false);

  const onDrop = useCallback((acceptedFiles: File[]) => {
    if (acceptedFiles.length > 0) {
      onFileUpload(acceptedFiles[0]);
    }
  }, [onFileUpload]);

  const { getRootProps, getInputProps, isDragActive } = useDropzone({
    onDrop,
    accept: {
      'application/vnd.openxmlformats-officedocument.spreadsheetml.sheet': ['.xlsx'],
      'application/vnd.ms-excel': ['.xls']
    },
    multiple: false,
    maxSize: 50 * 1024 * 1024, // 50MB
    onDragEnter: () => setDragActive(true),
    onDragLeave: () => setDragActive(false),
  });

  return (
    <div className={cn("w-full", className)}>
      <div
        {...getRootProps()}
        className={cn(
          "border-2 border-dashed rounded-xl p-12 text-center transition-all duration-200 cursor-pointer",
          isDragActive || dragActive || isUploading
            ? "border-primary bg-primary/5"
            : "border-gray-300 hover:border-primary hover:bg-primary/5"
        )}
      >
        <input {...getInputProps()} />
        
        <div className="mb-4">
          <CloudUploadIcon className="mx-auto h-12 w-12 text-gray-400" />
        </div>
        
        <h3 className="text-xl font-medium text-gray-900 mb-2">
          {isDragActive ? "Drop your files here" : "Drag and drop your files here"}
        </h3>
        
        <p className="text-gray-500 mb-4">or click to browse from your computer</p>
        
        <Button
          type="button"
          disabled={isUploading}
          className="bg-primary hover:bg-blue-700 transition-all duration-200"
        >
          {isUploading ? "Uploading..." : "Choose Files"}
        </Button>
        
        <p className="text-xs text-gray-400 mt-4">
          Supported formats: .xlsx, .xls (Max size: 50MB)
        </p>
      </div>

      {isUploading && uploadProgress > 0 && (
        <div className="mt-4 p-4 bg-white rounded-lg border border-gray-200">
          <div className="flex items-center mb-2">
            <FileSpreadsheetIcon className="text-green-600 mr-3 h-5 w-5" />
            <span className="font-medium text-gray-900">Uploading file...</span>
          </div>
          <Progress value={uploadProgress} className="mb-2" />
          <div className="flex justify-between text-xs text-gray-500">
            <span>Processing...</span>
            <span>{uploadProgress}%</span>
          </div>
        </div>
      )}
    </div>
  );
}
