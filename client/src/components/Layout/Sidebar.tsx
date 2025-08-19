import { Link, useLocation } from "wouter";
import { useAuth } from "@/hooks/useAuth";
import { cn } from "@/lib/utils";
import { 
  ChartLineIcon, 
  LayoutDashboardIcon, 
  UploadIcon, 
  BarChart3Icon, 
  HistoryIcon, 
  UserIcon, 
  CrownIcon, 
  LogOutIcon 
} from "lucide-react";

const navigation = [
  { name: "Dashboard", href: "/", icon: LayoutDashboardIcon },
  { name: "Upload Files", href: "/upload", icon: UploadIcon },
  { name: "Analytics", href: "/analytics", icon: BarChart3Icon },
  { name: "Upload History", href: "/history", icon: HistoryIcon },
  { name: "Profile", href: "/profile", icon: UserIcon },
];

export default function Sidebar() {
  const [location] = useLocation();
  const { user, logout } = useAuth();

  return (
    <aside className="w-64 bg-white shadow-lg">
      <div className="p-6">
        <div className="flex items-center">
          <div className="w-10 h-10 bg-primary rounded-lg flex items-center justify-center">
            <ChartLineIcon className="text-white h-6 w-6" />
          </div>
          <div className="ml-3">
            <h2 className="text-xl font-bold text-gray-800">ExcelFlow</h2>
            <p className="text-xs text-gray-500">Analytics Platform</p>
          </div>
        </div>
      </div>

      <nav className="mt-8">
        <div className="px-4 space-y-1">
          {navigation.map((item) => {
            const isActive = location === item.href;
            return (
              <Link
                key={item.name}
                href={item.href}
                className={cn(
                  "group flex items-center px-4 py-3 text-sm font-medium rounded-lg transition-colors",
                  isActive
                    ? "bg-primary text-white"
                    : "text-gray-600 hover:bg-gray-100"
                )}
              >
                <item.icon className="mr-3 h-5 w-5" />
                {item.name}
              </Link>
            );
          })}
        </div>

        <div className="border-t border-gray-200 mt-8 pt-4">
          <div className="px-4 space-y-1">
            {user?.role === 'superadmin' && (
              <Link
                href="/admin"
                className={cn(
                  "group flex items-center px-4 py-3 text-sm font-medium rounded-lg transition-colors",
                  location === "/admin"
                    ? "bg-primary text-white"
                    : "text-gray-600 hover:bg-gray-100"
                )}
              >
                <CrownIcon className="mr-3 h-5 w-5 text-warning" />
                Super Admin Panel
              </Link>
            )}
            <button
              onClick={logout}
              className="w-full text-danger hover:bg-red-50 group flex items-center px-4 py-3 text-sm font-medium rounded-lg transition-colors"
            >
              <LogOutIcon className="mr-3 h-5 w-5" />
              Sign Out
            </button>
          </div>
        </div>
      </nav>
    </aside>
  );
}
