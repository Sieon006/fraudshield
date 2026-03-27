import {
  LayoutDashboard, ShoppingBag, Package, Shield, Users, AlertTriangle,
  FileText, Bell, Settings, Store, TrendingUp, BarChart3
} from "lucide-react";
import { NavLink } from "@/components/NavLink";
import { useLocation } from "react-router-dom";
import { useAuth } from "@/contexts/AuthContext";
import {
  Sidebar, SidebarContent, SidebarGroup, SidebarGroupContent,
  SidebarGroupLabel, SidebarMenu, SidebarMenuButton, SidebarMenuItem, useSidebar,
} from "@/components/ui/sidebar";

const buyerItems = [
  { title: "Dashboard", url: "/buyer", icon: LayoutDashboard },
  { title: "Browse Products", url: "/buyer/products", icon: ShoppingBag },
  { title: "My Orders", url: "/buyer/orders", icon: Package },
  { title: "Notifications", url: "/notifications", icon: Bell },
];

const sellerItems = [
  { title: "Dashboard", url: "/seller", icon: LayoutDashboard },
  { title: "My Products", url: "/seller/products", icon: Store },
  { title: "Sales", url: "/seller/sales", icon: TrendingUp },
  { title: "Notifications", url: "/notifications", icon: Bell },
];

const adminItems = [
  { title: "Overview", url: "/admin", icon: LayoutDashboard },
  { title: "Users", url: "/admin/users", icon: Users },
  { title: "Fraud Monitor", url: "/admin/fraud", icon: AlertTriangle },
  { title: "Transactions", url: "/admin/transactions", icon: FileText },
  { title: "Analytics", url: "/admin/analytics", icon: BarChart3 },
  { title: "Notifications", url: "/notifications", icon: Bell },
];

export function AppSidebar() {
  const { state } = useSidebar();
  const collapsed = state === "collapsed";
  const location = useLocation();
  const { role } = useAuth();

  const items = role === "admin" ? adminItems : role === "seller" ? sellerItems : buyerItems;

  return (
    <Sidebar collapsible="icon">
      <SidebarContent>
        <SidebarGroup>
          <SidebarGroupLabel className="px-4 py-6">
            {!collapsed && (
              <div className="flex items-center gap-2">
                <Shield className="h-6 w-6 text-primary" />
                <span className="font-display text-lg font-bold text-gradient">FraudGuard</span>
              </div>
            )}
            {collapsed && <Shield className="h-6 w-6 text-primary" />}
          </SidebarGroupLabel>
          <SidebarGroupContent>
            <SidebarMenu>
              {items.map((item) => (
                <SidebarMenuItem key={item.title}>
                  <SidebarMenuButton asChild>
                    <NavLink
                      to={item.url}
                      end={item.url === "/buyer" || item.url === "/seller" || item.url === "/admin"}
                      className="hover:bg-sidebar-accent/50"
                      activeClassName="bg-sidebar-accent text-sidebar-primary font-medium"
                    >
                      <item.icon className="mr-2 h-4 w-4" />
                      {!collapsed && <span>{item.title}</span>}
                    </NavLink>
                  </SidebarMenuButton>
                </SidebarMenuItem>
              ))}
            </SidebarMenu>
          </SidebarGroupContent>
        </SidebarGroup>
      </SidebarContent>
    </Sidebar>
  );
}
