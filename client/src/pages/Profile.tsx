import { useAuth } from "@/hooks/useAuth";
import Sidebar from "@/components/Layout/Sidebar";
import Header from "@/components/Layout/Header";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { Button } from "@/components/ui/button";
import { Badge } from "@/components/ui/badge";
import { Avatar, AvatarFallback } from "@/components/ui/avatar";
import { 
  UserIcon, 
  MailIcon, 
  CrownIcon, 
  CalendarIcon,
  LogOutIcon
} from "lucide-react";

export default function Profile() {
  const { user, logout } = useAuth();

  const getInitials = (firstName?: string, lastName?: string) => {
    if (!firstName && !lastName) return "U";
    return `${firstName?.[0] || ""}${lastName?.[0] || ""}`.toUpperCase();
  };

  const getRoleBadge = (role: string) => {
    switch (role) {
      case 'superadmin':
        return <Badge className="bg-purple-100 text-purple-800"><CrownIcon className="w-3 h-3 mr-1" />Super Admin</Badge>;
      case 'admin':
        return <Badge className="bg-blue-100 text-blue-800">Admin</Badge>;
      case 'user':
        return <Badge className="bg-green-100 text-green-800">User</Badge>;
      default:
        return <Badge className="bg-gray-100 text-gray-800">Unknown</Badge>;
    }
  };

  const formatDate = (dateString: string) => {
    return new Date(dateString).toLocaleDateString('en-US', {
      year: 'numeric',
      month: 'long',
      day: 'numeric',
    });
  };

  return (
    <div className="flex h-screen bg-gray-50">
      <Sidebar />
      
      <main className="flex-1 overflow-y-auto">
        <Header 
          title="Profile" 
          subtitle="Manage your account settings and information"
        />
        
        <div className="p-6 max-w-4xl">
          <div className="grid grid-cols-1 lg:grid-cols-3 gap-6">
            {/* Profile Summary */}
            <div className="lg:col-span-1">
              <Card>
                <CardHeader className="text-center">
                  <div className="flex justify-center mb-4">
                    <Avatar className="h-24 w-24">
                      <AvatarFallback className="bg-primary text-white text-2xl">
                        {getInitials(user?.firstName, user?.lastName)}
                      </AvatarFallback>
                    </Avatar>
                  </div>
                  <CardTitle className="text-xl">
                    {`${user?.firstName || ""} ${user?.lastName || ""}`.trim() || "User"}
                  </CardTitle>
                  <div className="flex justify-center mt-2">
                    {user?.role && getRoleBadge(user.role)}
                  </div>
                </CardHeader>
                <CardContent className="text-center">
                  <div className="space-y-3">
                    <div className="flex items-center justify-center text-sm text-gray-600">
                      <MailIcon className="w-4 h-4 mr-2" />
                      {user?.email}
                    </div>
                    {user?.createdAt && (
                      <div className="flex items-center justify-center text-sm text-gray-600">
                        <CalendarIcon className="w-4 h-4 mr-2" />
                        Joined {formatDate(user.createdAt)}
                      </div>
                    )}
                  </div>
                  
                  <div className="mt-6">
                    <Button
                      onClick={logout}
                      variant="outline"
                      className="w-full text-red-600 border-red-200 hover:bg-red-50"
                    >
                      <LogOutIcon className="w-4 h-4 mr-2" />
                      Sign Out
                    </Button>
                  </div>
                </CardContent>
              </Card>
            </div>

            {/* Account Details */}
            <div className="lg:col-span-2">
              <Card>
                <CardHeader>
                  <CardTitle>Account Information</CardTitle>
                </CardHeader>
                <CardContent className="space-y-6">
                  <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
                    <div>
                      <label className="block text-sm font-medium text-gray-700 mb-2">
                        First Name
                      </label>
                      <div className="p-3 bg-gray-50 rounded-lg text-gray-900">
                        {user?.firstName || "Not set"}
                      </div>
                    </div>
                    
                    <div>
                      <label className="block text-sm font-medium text-gray-700 mb-2">
                        Last Name
                      </label>
                      <div className="p-3 bg-gray-50 rounded-lg text-gray-900">
                        {user?.lastName || "Not set"}
                      </div>
                    </div>
                  </div>

                  <div>
                    <label className="block text-sm font-medium text-gray-700 mb-2">
                      Email Address
                    </label>
                    <div className="p-3 bg-gray-50 rounded-lg text-gray-900">
                      {user?.email}
                    </div>
                  </div>

                  <div>
                    <label className="block text-sm font-medium text-gray-700 mb-2">
                      Account Role
                    </label>
                    <div className="p-3 bg-gray-50 rounded-lg">
                      {user?.role && getRoleBadge(user.role)}
                    </div>
                  </div>

                  <div>
                    <label className="block text-sm font-medium text-gray-700 mb-2">
                      Account Status
                    </label>
                    <div className="p-3 bg-gray-50 rounded-lg">
                      <div className="flex items-center space-x-4">
                        <Badge className={user?.isActive ? "bg-green-100 text-green-800" : "bg-red-100 text-red-800"}>
                          {user?.isActive ? "Active" : "Inactive"}
                        </Badge>
                        {user?.role === 'admin' && (
                          <Badge className={user?.isApproved ? "bg-green-100 text-green-800" : "bg-yellow-100 text-yellow-800"}>
                            {user?.isApproved ? "Approved" : "Pending Approval"}
                          </Badge>
                        )}
                      </div>
                    </div>
                  </div>
                </CardContent>
              </Card>

              {/* Account Permissions */}
              <Card className="mt-6">
                <CardHeader>
                  <CardTitle>Permissions & Access</CardTitle>
                </CardHeader>
                <CardContent>
                  <div className="space-y-4">
                    {user?.role === 'superadmin' && (
                      <div className="p-4 bg-purple-50 rounded-lg border border-purple-200">
                        <h4 className="font-medium text-purple-900 mb-2">Super Administrator</h4>
                        <ul className="text-sm text-purple-700 space-y-1">
                          <li>• Full system access and control</li>
                          <li>• Approve/reject admin accounts</li>
                          <li>• Manage all users and files</li>
                          <li>• System configuration access</li>
                        </ul>
                      </div>
                    )}
                    
                    {user?.role === 'admin' && (
                      <div className="p-4 bg-blue-50 rounded-lg border border-blue-200">
                        <h4 className="font-medium text-blue-900 mb-2">Administrator</h4>
                        <ul className="text-sm text-blue-700 space-y-1">
                          <li>• Approve/reject user file uploads</li>
                          <li>• View all user analytics</li>
                          <li>• Manage file permissions</li>
                          <li>• Access admin dashboard</li>
                        </ul>
                      </div>
                    )}
                    
                    {user?.role === 'user' && (
                      <div className="p-4 bg-green-50 rounded-lg border border-green-200">
                        <h4 className="font-medium text-green-900 mb-2">User</h4>
                        <ul className="text-sm text-green-700 space-y-1">
                          <li>• Upload Excel files for analysis</li>
                          <li>• Create charts from approved files</li>
                          <li>• View personal upload history</li>
                          <li>• Download and share charts</li>
                        </ul>
                      </div>
                    )}
                  </div>
                </CardContent>
              </Card>
            </div>
          </div>
        </div>
      </main>
    </div>
  );
}