import { useState } from "react";
import { useQuery, useMutation, useQueryClient } from "@tanstack/react-query";
import Sidebar from "@/components/Layout/Sidebar";
import Header from "@/components/Layout/Header";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { Button } from "@/components/ui/button";
import { Badge } from "@/components/ui/badge";
import { Tabs, TabsContent, TabsList, TabsTrigger } from "@/components/ui/tabs";
import { Input } from "@/components/ui/input";
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from "@/components/ui/select";
import { useToast } from "@/hooks/use-toast";
import { apiRequest } from "@/lib/api";
import { 
  UsersIcon, 
  ClockIcon, 
  FileSpreadsheetIcon, 
  ShieldIcon,
  EyeIcon,
  CheckIcon,
  XIcon,
  RefreshCwIcon,
  CheckCheckIcon
} from "lucide-react";

export default function SuperAdminPanel() {
  const [selectedTab, setSelectedTab] = useState("approvals");
  const { toast } = useToast();
  const queryClient = useQueryClient();

  const { data: adminStats } = useQuery({
    queryKey: ["/api/admin/stats"],
  });

  const { data: pendingFiles } = useQuery({
    queryKey: ["/api/files/pending"],
  });

  const { data: allUsers } = useQuery({
    queryKey: ["/api/users"],
  });

  const approveMutation = useMutation({
    mutationFn: async (fileId: string) => {
      const response = await apiRequest("PATCH", `/api/files/${fileId}/approve`);
      return response.json();
    },
    onSuccess: (data) => {
      toast({
        title: "File Approved",
        description: data.message,
      });
      queryClient.invalidateQueries({ queryKey: ["/api/files/pending"] });
      queryClient.invalidateQueries({ queryKey: ["/api/admin/stats"] });
    },
    onError: (error: Error) => {
      toast({
        title: "Approval Failed",
        description: error.message,
        variant: "destructive",
      });
    },
  });

  const rejectMutation = useMutation({
    mutationFn: async (fileId: string) => {
      const response = await apiRequest("PATCH", `/api/files/${fileId}/reject`);
      return response.json();
    },
    onSuccess: (data) => {
      toast({
        title: "File Rejected",
        description: data.message,
      });
      queryClient.invalidateQueries({ queryKey: ["/api/files/pending"] });
      queryClient.invalidateQueries({ queryKey: ["/api/admin/stats"] });
    },
    onError: (error: Error) => {
      toast({
        title: "Rejection Failed",
        description: error.message,
        variant: "destructive",
      });
    },
  });

  const approveUserMutation = useMutation({
    mutationFn: async (userId: string) => {
      const response = await apiRequest("PATCH", `/api/users/${userId}/approve`);
      return response.json();
    },
    onSuccess: (data) => {
      toast({
        title: "User Approved",
        description: data.message,
      });
      queryClient.invalidateQueries({ queryKey: ["/api/users"] });
    },
    onError: (error: Error) => {
      toast({
        title: "User Approval Failed",
        description: error.message,
        variant: "destructive",
      });
    },
  });

  const deactivateUserMutation = useMutation({
    mutationFn: async (userId: string) => {
      const response = await apiRequest("PATCH", `/api/users/${userId}/deactivate`);
      return response.json();
    },
    onSuccess: (data) => {
      toast({
        title: "User Deactivated",
        description: data.message,
      });
      queryClient.invalidateQueries({ queryKey: ["/api/users"] });
    },
    onError: (error: Error) => {
      toast({
        title: "Deactivation Failed",
        description: error.message,
        variant: "destructive",
      });
    },
  });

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
    const sizes = ['Bytes', 'KB', 'MB', 'GB'];
    if (bytes === 0) return '0 Byte';
    const i = Math.floor(Math.log(bytes) / Math.log(1024));
    return `${Math.round(bytes / Math.pow(1024, i) * 100) / 100} ${sizes[i]}`;
  };

  const getRoleColor = (role: string) => {
    switch (role) {
      case 'superadmin':
        return 'bg-orange-100 text-orange-800';
      case 'admin':
        return 'bg-purple-100 text-purple-800';
      case 'user':
        return 'bg-blue-100 text-blue-800';
      default:
        return 'bg-gray-100 text-gray-800';
    }
  };

  const getStatusColor = (isActive: boolean) => {
    return isActive ? 'bg-green-100 text-green-800' : 'bg-red-100 text-red-800';
  };

  return (
    <div className="flex h-screen bg-gray-50">
      <Sidebar />
      
      <main className="flex-1 overflow-y-auto">
        <Header 
          title="Super Admin Panel" 
          subtitle="Complete system control and administrative oversight"
        />
        
        <div className="p-6 max-w-7xl mx-auto">
          {/* Admin Stats */}
          <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-6 mb-8">
            <Card>
              <CardContent className="p-6">
                <div className="flex items-center">
                  <div className="p-3 bg-primary/10 rounded-lg">
                    <UsersIcon className="text-primary h-6 w-6" />
                  </div>
                  <div className="ml-4">
                    <p className="text-sm text-gray-600">Total Users</p>
                    <p className="text-2xl font-semibold text-gray-900">
                      {adminStats?.totalUsers || 0}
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
                    <p className="text-sm text-gray-600">Pending Approvals</p>
                    <p className="text-2xl font-semibold text-gray-900">
                      {adminStats?.pendingApprovals || 0}
                    </p>
                  </div>
                </div>
              </CardContent>
            </Card>
            
            <Card>
              <CardContent className="p-6">
                <div className="flex items-center">
                  <div className="p-3 bg-green-100 rounded-lg">
                    <FileSpreadsheetIcon className="text-green-600 h-6 w-6" />
                  </div>
                  <div className="ml-4">
                    <p className="text-sm text-gray-600">Total Files</p>
                    <p className="text-2xl font-semibold text-gray-900">
                      {adminStats?.totalFiles || 0}
                    </p>
                  </div>
                </div>
              </CardContent>
            </Card>
            
            <Card>
              <CardContent className="p-6">
                <div className="flex items-center">
                  <div className="p-3 bg-secondary/10 rounded-lg">
                    <ShieldIcon className="text-secondary h-6 w-6" />
                  </div>
                  <div className="ml-4">
                    <p className="text-sm text-gray-600">Admin Users</p>
                    <p className="text-2xl font-semibold text-gray-900">
                      {adminStats?.adminUsers || 0}
                    </p>
                  </div>
                </div>
              </CardContent>
            </Card>
          </div>

          {/* Tabs */}
          <Card>
            <Tabs value={selectedTab} onValueChange={setSelectedTab}>
              <CardHeader>
                <TabsList className="grid w-full grid-cols-3">
                  <TabsTrigger value="approvals">File Approvals</TabsTrigger>
                  <TabsTrigger value="users">User Management</TabsTrigger>
                  <TabsTrigger value="system">System Settings</TabsTrigger>
                </TabsList>
              </CardHeader>

              <CardContent>
                {/* File Approvals Tab */}
                <TabsContent value="approvals" className="space-y-4">
                  <div className="flex justify-between items-center">
                    <h3 className="text-lg font-semibold text-gray-900">Pending File Approvals</h3>
                    <div className="flex space-x-3">
                      <Button
                        variant="outline"
                        className="text-green-600 border-green-600 hover:bg-green-50"
                      >
                        <CheckCheckIcon className="mr-2 h-4 w-4" />
                        Approve All
                      </Button>
                      <Button variant="outline">
                        <RefreshCwIcon className="mr-2 h-4 w-4" />
                        Refresh
                      </Button>
                    </div>
                  </div>

                  {pendingFiles && pendingFiles.length > 0 ? (
                    <div className="space-y-4">
                      {pendingFiles.map((file: any) => (
                        <Card key={file.id} className="hover:shadow-md transition-shadow">
                          <CardContent className="p-6">
                            <div className="flex items-center justify-between">
                              <div className="flex items-center">
                                <div className="w-12 h-12 bg-yellow-100 rounded-lg flex items-center justify-center">
                                  <FileSpreadsheetIcon className="text-yellow-600 h-6 w-6" />
                                </div>
                                <div className="ml-4">
                                  <h4 className="text-lg font-medium text-gray-900">
                                    {file.originalName}
                                  </h4>
                                  <div className="flex items-center mt-1 text-sm text-gray-500">
                                    <span>Uploaded by User</span>
                                    <span className="mx-2">•</span>
                                    <span>{formatTimeAgo(file.createdAt)}</span>
                                    <span className="mx-2">•</span>
                                    <span>{formatFileSize(file.fileSize)}</span>
                                  </div>
                                </div>
                              </div>
                              <div className="flex items-center space-x-3">
                                <Button variant="outline" size="sm">
                                  <EyeIcon className="mr-2 h-4 w-4" />
                                  Preview
                                </Button>
                                <Button 
                                  size="sm"
                                  className="bg-green-600 hover:bg-green-700"
                                  onClick={() => approveMutation.mutate(file.id)}
                                  disabled={approveMutation.isPending}
                                >
                                  <CheckIcon className="mr-2 h-4 w-4" />
                                  Approve
                                </Button>
                                <Button 
                                  size="sm"
                                  variant="destructive"
                                  onClick={() => rejectMutation.mutate(file.id)}
                                  disabled={rejectMutation.isPending}
                                >
                                  <XIcon className="mr-2 h-4 w-4" />
                                  Reject
                                </Button>
                              </div>
                            </div>
                          </CardContent>
                        </Card>
                      ))}
                    </div>
                  ) : (
                    <p className="text-gray-500 text-center py-8">No pending approvals</p>
                  )}
                </TabsContent>

                {/* User Management Tab */}
                <TabsContent value="users" className="space-y-4">
                  <div className="flex justify-between items-center">
                    <h3 className="text-lg font-semibold text-gray-900">User Management</h3>
                    <Button className="bg-primary hover:bg-blue-700">
                      Add New User
                    </Button>
                  </div>

                  <div className="bg-gray-50 rounded-lg p-4">
                    <div className="grid grid-cols-1 md:grid-cols-3 gap-4">
                      <Input placeholder="Search by name or email..." />
                      <Select>
                        <SelectTrigger>
                          <SelectValue placeholder="Filter by Role" />
                        </SelectTrigger>
                        <SelectContent>
                          <SelectItem value="all">All Roles</SelectItem>
                          <SelectItem value="user">Users</SelectItem>
                          <SelectItem value="admin">Admins</SelectItem>
                          <SelectItem value="superadmin">Super Admins</SelectItem>
                        </SelectContent>
                      </Select>
                      <Select>
                        <SelectTrigger>
                          <SelectValue placeholder="Filter by Status" />
                        </SelectTrigger>
                        <SelectContent>
                          <SelectItem value="all">All Status</SelectItem>
                          <SelectItem value="active">Active</SelectItem>
                          <SelectItem value="inactive">Inactive</SelectItem>
                          <SelectItem value="pending">Pending</SelectItem>
                        </SelectContent>
                      </Select>
                    </div>
                  </div>

                  <Card>
                    <CardContent className="p-0">
                      <div className="overflow-x-auto">
                        <table className="w-full">
                          <thead className="bg-gray-50">
                            <tr>
                              <th className="px-6 py-3 text-left text-xs font-medium text-gray-500 uppercase tracking-wider">
                                User
                              </th>
                              <th className="px-6 py-3 text-left text-xs font-medium text-gray-500 uppercase tracking-wider">
                                Role
                              </th>
                              <th className="px-6 py-3 text-left text-xs font-medium text-gray-500 uppercase tracking-wider">
                                Status
                              </th>
                              <th className="px-6 py-3 text-left text-xs font-medium text-gray-500 uppercase tracking-wider">
                                Last Active
                              </th>
                              <th className="px-6 py-3 text-left text-xs font-medium text-gray-500 uppercase tracking-wider">
                                Actions
                              </th>
                            </tr>
                          </thead>
                          <tbody className="bg-white divide-y divide-gray-200">
                            {allUsers?.map((user: any) => (
                              <tr key={user.id} className="hover:bg-gray-50">
                                <td className="px-6 py-4 whitespace-nowrap">
                                  <div className="flex items-center">
                                    <div className="w-10 h-10 bg-primary/10 rounded-full flex items-center justify-center">
                                      <span className="text-primary font-medium text-sm">
                                        {`${user.firstName?.[0] || ""}${user.lastName?.[0] || ""}` || user.email[0].toUpperCase()}
                                      </span>
                                    </div>
                                    <div className="ml-4">
                                      <div className="text-sm font-medium text-gray-900">
                                        {`${user.firstName || ""} ${user.lastName || ""}`.trim() || "No name"}
                                      </div>
                                      <div className="text-sm text-gray-500">{user.email}</div>
                                    </div>
                                  </div>
                                </td>
                                <td className="px-6 py-4 whitespace-nowrap">
                                  <Badge className={getRoleColor(user.role)}>
                                    {user.role.charAt(0).toUpperCase() + user.role.slice(1)}
                                  </Badge>
                                </td>
                                <td className="px-6 py-4 whitespace-nowrap">
                                  <Badge className={getStatusColor(user.isActive)}>
                                    {user.isActive ? 'Active' : 'Inactive'}
                                  </Badge>
                                  {user.role === 'admin' && !user.isApproved && (
                                    <Badge className="ml-2 bg-yellow-100 text-yellow-800">
                                      Pending Approval
                                    </Badge>
                                  )}
                                </td>
                                <td className="px-6 py-4 whitespace-nowrap text-sm text-gray-500">
                                  {formatTimeAgo(user.updatedAt)}
                                </td>
                                <td className="px-6 py-4 whitespace-nowrap text-sm font-medium space-x-2">
                                  {user.role === 'admin' && !user.isApproved && (
                                    <Button 
                                      size="sm" 
                                      variant="outline"
                                      className="text-green-600 border-green-600 hover:bg-green-50"
                                      onClick={() => approveUserMutation.mutate(user.id)}
                                      disabled={approveUserMutation.isPending}
                                    >
                                      Approve
                                    </Button>
                                  )}
                                  <Button 
                                    size="sm" 
                                    variant="outline"
                                    className="text-blue-600 border-blue-600 hover:bg-blue-50"
                                  >
                                    Edit
                                  </Button>
                                  <Button 
                                    size="sm" 
                                    variant="outline"
                                    className="text-red-600 border-red-600 hover:bg-red-50"
                                    onClick={() => deactivateUserMutation.mutate(user.id)}
                                    disabled={deactivateUserMutation.isPending}
                                  >
                                    Deactivate
                                  </Button>
                                </td>
                              </tr>
                            ))}
                          </tbody>
                        </table>
                      </div>
                    </CardContent>
                  </Card>
                </TabsContent>

                {/* System Settings Tab */}
                <TabsContent value="system" className="space-y-8">
                  <h3 className="text-lg font-semibold text-gray-900">System Configuration</h3>
                  
                  {/* File Upload Settings */}
                  <Card>
                    <CardHeader>
                      <CardTitle>File Upload Settings</CardTitle>
                    </CardHeader>
                    <CardContent>
                      <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
                        <div>
                          <label className="block text-sm font-medium text-gray-700 mb-2">
                            Maximum File Size (MB)
                          </label>
                          <Input type="number" defaultValue="50" />
                        </div>
                        <div>
                          <label className="block text-sm font-medium text-gray-700 mb-2">
                            Allowed File Types
                          </label>
                          <Input defaultValue=".xlsx, .xls" />
                        </div>
                        <div>
                          <label className="block text-sm font-medium text-gray-700 mb-2">
                            Auto-Approval Threshold (MB)
                          </label>
                          <Input type="number" defaultValue="5" />
                        </div>
                        <div>
                          <label className="block text-sm font-medium text-gray-700 mb-2">
                            Storage Location
                          </label>
                          <Select defaultValue="local">
                            <SelectTrigger>
                              <SelectValue />
                            </SelectTrigger>
                            <SelectContent>
                              <SelectItem value="local">Local Storage</SelectItem>
                              <SelectItem value="s3">AWS S3</SelectItem>
                              <SelectItem value="gcs">Google Cloud Storage</SelectItem>
                            </SelectContent>
                          </Select>
                        </div>
                      </div>
                      <div className="mt-6">
                        <Button className="bg-primary hover:bg-blue-700">
                          Save Settings
                        </Button>
                      </div>
                    </CardContent>
                  </Card>

                  {/* Security Settings */}
                  <Card>
                    <CardHeader>
                      <CardTitle>Security & Authentication</CardTitle>
                    </CardHeader>
                    <CardContent>
                      <div className="space-y-6">
                        <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
                          <div>
                            <label className="block text-sm font-medium text-gray-700 mb-2">
                              Session Timeout (minutes)
                            </label>
                            <Input type="number" defaultValue="60" />
                          </div>
                          <div>
                            <label className="block text-sm font-medium text-gray-700 mb-2">
                              Max Login Attempts
                            </label>
                            <Input type="number" defaultValue="5" />
                          </div>
                        </div>
                        <div className="mt-6">
                          <Button className="bg-primary hover:bg-blue-700">
                            Save Settings
                          </Button>
                        </div>
                      </div>
                    </CardContent>
                  </Card>
                </TabsContent>
              </CardContent>
            </Tabs>
          </Card>
        </div>
      </main>
    </div>
  );
}
