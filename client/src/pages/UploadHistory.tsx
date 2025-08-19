import { useQuery } from "@tanstack/react-query";
import Sidebar from "@/components/Layout/Sidebar";
import Header from "@/components/Layout/Header";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { Button } from "@/components/ui/button";
import { Badge } from "@/components/ui/badge";
import { Link } from "wouter";
import { 
  FileSpreadsheetIcon, 
  EyeIcon, 
  BarChart3Icon,
  DownloadIcon,
  TrashIcon
} from "lucide-react";

export default function UploadHistory() {
  const { data: files } = useQuery({
    queryKey: ["/api/files"],
  });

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

  const formatFileSize = (bytes: number) => {
    if (bytes === 0) return '0 Bytes';
    const k = 1024;
    const sizes = ['Bytes', 'KB', 'MB', 'GB'];
    const i = Math.floor(Math.log(bytes) / Math.log(k));
    return parseFloat((bytes / Math.pow(k, i)).toFixed(2)) + ' ' + sizes[i];
  };

  return (
    <div className="flex h-screen bg-gray-50">
      <Sidebar />
      
      <main className="flex-1 overflow-y-auto">
        <Header 
          title="Upload History" 
          subtitle="View and manage your uploaded Excel files"
        />
        
        <div className="p-6">
          <div className="mb-6">
            <div className="flex items-center justify-between">
              <h2 className="text-lg font-semibold text-gray-900">All Uploaded Files</h2>
              <Link href="/upload">
                <Button>
                  <FileSpreadsheetIcon className="w-4 h-4 mr-2" />
                  Upload New File
                </Button>
              </Link>
            </div>
          </div>

          <Card>
            <CardHeader>
              <CardTitle>File History</CardTitle>
            </CardHeader>
            <CardContent>
              {files && Array.isArray(files) && files.length > 0 ? (
                <div className="space-y-4">
                  {files.map((file: any) => (
                    <div key={file.id} className="border border-gray-200 rounded-lg p-4 hover:bg-gray-50 transition-colors">
                      <div className="flex items-center justify-between">
                        <div className="flex items-center">
                          <div className="w-12 h-12 bg-blue-100 rounded-lg flex items-center justify-center">
                            <FileSpreadsheetIcon className="text-blue-600 h-6 w-6" />
                          </div>
                          <div className="ml-4">
                            <h4 className="text-sm font-medium text-gray-900">
                              {file.originalName}
                            </h4>
                            <p className="text-sm text-gray-500">
                              Uploaded {formatTimeAgo(file.createdAt)} • {formatFileSize(file.fileSize)}
                            </p>
                            <div className="mt-1">
                              <Badge className={getStatusColor(file.status)}>
                                {file.status.charAt(0).toUpperCase() + file.status.slice(1)}
                              </Badge>
                            </div>
                          </div>
                        </div>
                        
                        <div className="flex items-center space-x-2">
                          <Button variant="ghost" size="icon" title="View Details">
                            <EyeIcon className="h-4 w-4" />
                          </Button>
                          
                          {file.status === 'approved' && (
                            <Link href="/analytics">
                              <Button variant="ghost" size="icon" title="Create Charts">
                                <BarChart3Icon className="h-4 w-4" />
                              </Button>
                            </Link>
                          )}
                          
                          <Button variant="ghost" size="icon" title="Download">
                            <DownloadIcon className="h-4 w-4" />
                          </Button>
                          
                          <Button variant="ghost" size="icon" title="Delete" className="text-red-600 hover:text-red-800">
                            <TrashIcon className="h-4 w-4" />
                          </Button>
                        </div>
                      </div>
                      
                      {file.metadata && (
                        <div className="mt-3 pt-3 border-t border-gray-100">
                          <div className="grid grid-cols-3 gap-4 text-sm text-gray-600">
                            <div>
                              <span className="font-medium">Sheets:</span> {JSON.parse(file.metadata).sheetNames?.length || 0}
                            </div>
                            <div>
                              <span className="font-medium">Rows:</span> {JSON.parse(file.metadata).rowCount || 0}
                            </div>
                            <div>
                              <span className="font-medium">Columns:</span> {JSON.parse(file.metadata).columnCount || 0}
                            </div>
                          </div>
                        </div>
                      )}
                    </div>
                  ))}
                </div>
              ) : (
                <div className="text-center py-12">
                  <FileSpreadsheetIcon className="mx-auto h-12 w-12 text-gray-400" />
                  <h3 className="mt-2 text-sm font-medium text-gray-900">No files uploaded</h3>
                  <p className="mt-1 text-sm text-gray-500">
                    Get started by uploading your first Excel file
                  </p>
                  <div className="mt-6">
                    <Link href="/upload">
                      <Button>
                        <FileSpreadsheetIcon className="w-4 h-4 mr-2" />
                        Upload File
                      </Button>
                    </Link>
                  </div>
                </div>
              )}
            </CardContent>
          </Card>
        </div>
      </main>
    </div>
  );
}