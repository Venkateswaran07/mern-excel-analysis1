import { useQuery } from "@tanstack/react-query";
import Sidebar from "@/components/Layout/Sidebar";
import Header from "@/components/Layout/Header";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { Button } from "@/components/ui/button";
import { Badge } from "@/components/ui/badge";
import { Link } from "wouter";
import { 
  FileSpreadsheetIcon, 
  CheckCircleIcon, 
  ClockIcon, 
  BarChart3Icon,
  UploadIcon,
  HistoryIcon
} from "lucide-react";

export default function Dashboard() {
  const { data: stats } = useQuery({
    queryKey: ["/api/stats"],
  });

  const { data: recentFiles } = useQuery({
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

  return (
    <div className="flex h-screen bg-gray-50">
      <Sidebar />
      
      <main className="flex-1 overflow-y-auto">
        <Header 
          title="Dashboard Overview" 
          subtitle="Welcome back, {user}"
        />
        
        <div className="p-6">
          {/* Stats Cards */}
          <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-6 mb-8">
            <Card>
              <CardContent className="p-6">
                <div className="flex items-center">
                  <div className="p-3 bg-primary/10 rounded-lg">
                    <FileSpreadsheetIcon className="text-primary h-6 w-6" />
                  </div>
                  <div className="ml-4">
                    <p className="text-sm text-gray-600">Total Files</p>
                    <p className="text-2xl font-semibold text-gray-900">
                      {stats?.totalFiles || 0}
                    </p>
                  </div>
                </div>
              </CardContent>
            </Card>
            
            <Card>
              <CardContent className="p-6">
                <div className="flex items-center">
                  <div className="p-3 bg-green-100 rounded-lg">
                    <CheckCircleIcon className="text-green-600 h-6 w-6" />
                  </div>
                  <div className="ml-4">
                    <p className="text-sm text-gray-600">Approved</p>
                    <p className="text-2xl font-semibold text-gray-900">
                      {stats?.approvedFiles || 0}
                    </p>
                  </div>
                </div>
              </CardContent>
            </Card>
            
            <Card>
              <CardContent className="p-6">
                <div className="flex items-center">
                  <div className="p-3 bg-yellow-100 rounded-lg">
                    <ClockIcon className="text-yellow-600 h-6 w-6" />
                  </div>
                  <div className="ml-4">
                    <p className="text-sm text-gray-600">Pending</p>
                    <p className="text-2xl font-semibold text-gray-900">
                      {stats?.pendingFiles || 0}
                    </p>
                  </div>
                </div>
              </CardContent>
            </Card>
            
            <Card>
              <CardContent className="p-6">
                <div className="flex items-center">
                  <div className="p-3 bg-secondary/10 rounded-lg">
                    <BarChart3Icon className="text-secondary h-6 w-6" />
                  </div>
                  <div className="ml-4">
                    <p className="text-sm text-gray-600">Charts Created</p>
                    <p className="text-2xl font-semibold text-gray-900">
                      {stats?.chartsCreated || 0}
                    </p>
                  </div>
                </div>
              </CardContent>
            </Card>
          </div>

          {/* Recent Activity and Quick Actions */}
          <div className="grid grid-cols-1 lg:grid-cols-2 gap-6">
            {/* Recent Files */}
            <Card>
              <CardHeader>
                <CardTitle>Recent Files</CardTitle>
              </CardHeader>
              <CardContent>
                {recentFiles && recentFiles.length > 0 ? (
                  <div className="space-y-4">
                    {recentFiles.slice(0, 3).map((file: any) => (
                      <div 
                        key={file.id}
                        className="flex items-center justify-between p-3 hover:bg-gray-50 rounded-lg transition-colors"
                      >
                        <div className="flex items-center">
                          <div className="w-10 h-10 bg-green-100 rounded-lg flex items-center justify-center">
                            <FileSpreadsheetIcon className="text-green-600 h-5 w-5" />
                          </div>
                          <div className="ml-3">
                            <p className="text-sm font-medium text-gray-900">
                              {file.originalName}
                            </p>
                            <p className="text-xs text-gray-500">
                              Uploaded {formatTimeAgo(file.createdAt)}
                            </p>
                          </div>
                        </div>
                        <Badge className={getStatusColor(file.status)}>
                          {file.status.charAt(0).toUpperCase() + file.status.slice(1)}
                        </Badge>
                      </div>
                    ))}
                  </div>
                ) : (
                  <p className="text-gray-500 text-center py-8">No files uploaded yet</p>
                )}
              </CardContent>
            </Card>

            {/* Quick Actions */}
            <Card>
              <CardHeader>
                <CardTitle>Quick Actions</CardTitle>
              </CardHeader>
              <CardContent>
                <div className="space-y-4">
                  <Link href="/upload">
                    <Button className="w-full justify-start h-16 bg-primary hover:bg-blue-700 transform hover:scale-105 transition-all duration-200">
                      <UploadIcon className="mr-3 h-5 w-5" />
                      <div className="text-left">
                        <p className="font-medium">Upload New File</p>
                        <p className="text-sm opacity-90">Upload Excel files for analysis</p>
                      </div>
                    </Button>
                  </Link>
                  
                  <Link href="/analytics">
                    <Button className="w-full justify-start h-16 bg-secondary hover:bg-indigo-600 transform hover:scale-105 transition-all duration-200">
                      <BarChart3Icon className="mr-3 h-5 w-5" />
                      <div className="text-left">
                        <p className="font-medium">Create Charts</p>
                        <p className="text-sm opacity-90">Generate interactive visualizations</p>
                      </div>
                    </Button>
                  </Link>
                  
                  <Link href="/history">
                    <Button 
                      variant="secondary" 
                      className="w-full justify-start h-16 transform hover:scale-105 transition-all duration-200"
                    >
                      <HistoryIcon className="mr-3 h-5 w-5" />
                      <div className="text-left">
                        <p className="font-medium">View History</p>
                        <p className="text-sm opacity-90">Access your upload history</p>
                      </div>
                    </Button>
                  </Link>
                </div>
              </CardContent>
            </Card>
          </div>
        </div>
      </main>
    </div>
  );
}
