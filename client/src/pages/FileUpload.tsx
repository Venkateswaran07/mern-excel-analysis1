import { useState } from "react";
import { useMutation, useQuery, useQueryClient } from "@tanstack/react-query";
import Sidebar from "@/components/Layout/Sidebar";
import Header from "@/components/Layout/Header";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { Button } from "@/components/ui/button";
import { Badge } from "@/components/ui/badge";
import { Progress } from "@/components/ui/progress";
import { useToast } from "@/hooks/use-toast";
import { apiRequest } from "@/lib/queryClient";
import { 
  CloudUploadIcon, 
  FileSpreadsheetIcon, 
  EyeIcon, 
  BarChart3Icon 
} from "lucide-react";
import { Link } from "wouter";

export default function FileUpload() {
  const [dragActive, setDragActive] = useState(false);
  const [uploadProgress, setUploadProgress] = useState(0);
  const { toast } = useToast();
  const queryClient = useQueryClient();

  const { data: recentFiles } = useQuery({
    queryKey: ["/api/files"],
  });

  const uploadMutation = useMutation({
    mutationFn: async (file: File) => {
      const formData = new FormData();
      formData.append('file', file);
      
      setUploadProgress(25);
      const response = await apiRequest("POST", "/api/files/upload", formData);
      setUploadProgress(75);
      const result = await response.json();
      setUploadProgress(100);
      
      setTimeout(() => setUploadProgress(0), 1000);
      return result;
    },
    onSuccess: (data) => {
      toast({
        title: "Upload Successful",
        description: data.message,
      });
      queryClient.invalidateQueries({ queryKey: ["/api/files"] });
      queryClient.invalidateQueries({ queryKey: ["/api/stats"] });
    },
    onError: (error: Error) => {
      setUploadProgress(0);
      toast({
        title: "Upload Failed",
        description: error.message,
        variant: "destructive",
      });
    },
  });

  const handleDrag = (e: React.DragEvent) => {
    e.preventDefault();
    e.stopPropagation();
    if (e.type === "dragenter" || e.type === "dragover") {
      setDragActive(true);
    } else if (e.type === "dragleave") {
      setDragActive(false);
    }
  };

  const handleDrop = (e: React.DragEvent) => {
    e.preventDefault();
    e.stopPropagation();
    setDragActive(false);

    if (e.dataTransfer.files && e.dataTransfer.files[0]) {
      handleFileUpload(e.dataTransfer.files[0]);
    }
  };

  const handleFileSelect = (e: React.ChangeEvent<HTMLInputElement>) => {
    if (e.target.files && e.target.files[0]) {
      handleFileUpload(e.target.files[0]);
    }
  };

  const handleFileUpload = (file: File) => {
    const allowedTypes = [
      'application/vnd.openxmlformats-officedocument.spreadsheetml.sheet',
      'application/vnd.ms-excel'
    ];
    
    if (!allowedTypes.includes(file.type)) {
      toast({
        title: "Invalid File Type",
        description: "Please upload Excel files (.xlsx, .xls) only",
        variant: "destructive",
      });
      return;
    }

    if (file.size > 50 * 1024 * 1024) {
      toast({
        title: "File Too Large",
        description: "File size must be less than 50MB",
        variant: "destructive",
      });
      return;
    }

    uploadMutation.mutate(file);
  };

  const getStatusColor = (status: string) => {
    switch (status) {
      case 'approved':
        return 'bg-green-100 text-green-800';
      case 'pending':
        return 'bg-yellow-100 text-yellow-800';
      case 'rejected':
        return 'bg-red-100 text-red-800';
      default:
        return 'bg-gray-100 text-gray-800';
    }
  };

  const formatFileSize = (bytes: number) => {
    const sizes = ['Bytes', 'KB', 'MB', 'GB'];
    if (bytes === 0) return '0 Byte';
    const i = Math.floor(Math.log(bytes) / Math.log(1024));
    return `${Math.round(bytes / Math.pow(1024, i) * 100) / 100} ${sizes[i]}`;
  };

  const formatTimeAgo = (dateString: string) => {
    const date = new Date(dateString);
    const now = new Date();
    const diffInHours = Math.floor((now.getTime() - date.getTime()) / (1000 * 60 * 60));
    
    if (diffInHours < 1) return 'Just now';
    if (diffInHours < 24) return `${diffInHours} hours ago`;
    const diffInDays = Math.floor(diffInHours / 24);
    if (diffInDays === 1) return 'Yesterday';
    return `${diffInDays} days ago`;
  };

  return (
    <div className="flex h-screen bg-gray-50">
      <Sidebar />
      
      <main className="flex-1 overflow-y-auto">
        <Header 
          title="Upload Excel Files" 
          subtitle="Upload your Excel files (.xlsx, .xls) for data analysis and visualization"
        />
        
        <div className="p-6 max-w-4xl mx-auto">
          {/* Upload Zone */}
          <Card className="mb-6">
            <CardContent className="p-8">
              <div
                className={`border-2 border-dashed rounded-xl p-12 text-center transition-all duration-200 ${
                  dragActive || uploadMutation.isPending
                    ? 'border-primary bg-primary/5'
                    : 'border-gray-300 hover:border-primary hover:bg-primary/5'
                }`}
                onDragEnter={handleDrag}
                onDragLeave={handleDrag}
                onDragOver={handleDrag}
                onDrop={handleDrop}
              >
                <div className="mb-4">
                  <CloudUploadIcon className="mx-auto h-12 w-12 text-gray-400" />
                </div>
                <h3 className="text-xl font-medium text-gray-900 mb-2">
                  Drag and drop your files here
                </h3>
                <p className="text-gray-500 mb-4">or click to browse from your computer</p>
                <input
                  type="file"
                  accept=".xlsx,.xls"
                  onChange={handleFileSelect}
                  className="hidden"
                  id="file-input"
                />
                <Button
                  onClick={() => document.getElementById('file-input')?.click()}
                  disabled={uploadMutation.isPending}
                  className="bg-primary hover:bg-blue-700"
                >
                  {uploadMutation.isPending ? "Uploading..." : "Choose Files"}
                </Button>
                <p className="text-xs text-gray-400 mt-4">
                  Supported formats: .xlsx, .xls (Max size: 50MB)
                </p>
              </div>
            </CardContent>
          </Card>

          {/* Upload Progress */}
          {uploadProgress > 0 && (
            <Card className="mb-6">
              <CardContent className="p-6">
                <div className="flex items-center mb-2">
                  <FileSpreadsheetIcon className="text-green-600 mr-3 h-5 w-5" />
                  <span className="font-medium text-gray-900">Uploading file...</span>
                </div>
                <Progress value={uploadProgress} className="mb-2" />
                <div className="flex justify-between text-xs text-gray-500">
                  <span>Processing...</span>
                  <span>{uploadProgress}%</span>
                </div>
              </CardContent>
            </Card>
          )}

          {/* Recent Uploads */}
          <Card>
            <CardHeader>
              <CardTitle>Recent Uploads</CardTitle>
            </CardHeader>
            <CardContent>
              {recentFiles && Array.isArray(recentFiles) && recentFiles.length > 0 ? (
                <div className="divide-y divide-gray-200">
                  {recentFiles.map((file: any) => (
                    <div key={file.id} className="py-6 hover:bg-gray-50 transition-colors">
                      <div className="flex items-center justify-between">
                        <div className="flex items-center">
                          <div className="w-12 h-12 bg-green-100 rounded-lg flex items-center justify-center">
                            <FileSpreadsheetIcon className="text-green-600 h-6 w-6" />
                          </div>
                          <div className="ml-4">
                            <h4 className="text-sm font-medium text-gray-900">
                              {file.originalName}
                            </h4>
                            <p className="text-sm text-gray-500">
                              Uploaded {formatTimeAgo(file.createdAt)} • {formatFileSize(file.fileSize)}
                            </p>
                          </div>
                        </div>
                        <div className="flex items-center space-x-3">
                          <Badge className={getStatusColor(file.status)}>
                            {file.status.charAt(0).toUpperCase() + file.status.slice(1)}
                          </Badge>
                          <Button variant="ghost" size="icon">
                            <EyeIcon className="h-4 w-4" />
                          </Button>
                          {file.status === 'approved' ? (
                            <Link href="/analytics">
                              <Button variant="ghost" size="icon">
                                <BarChart3Icon className="h-4 w-4" />
                              </Button>
                            </Link>
                          ) : (
                            <Button variant="ghost" size="icon" disabled>
                              <BarChart3Icon className="h-4 w-4 text-gray-400" />
                            </Button>
                          )}
                        </div>
                      </div>
                    </div>
                  ))}
                </div>
              ) : (
                <p className="text-gray-500 text-center py-8">No files uploaded yet</p>
              )}
            </CardContent>
          </Card>
        </div>
      </main>
    </div>
  );
}
