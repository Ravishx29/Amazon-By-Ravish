import { Link, useLocation } from "react-router-dom";
import { LayoutDashboard, Package, ShoppingBag, RotateCcw } from "lucide-react";

const navItems = [
  { to: "/admin", label: "Dashboard", icon: LayoutDashboard },
  { to: "/admin/products", label: "Products", icon: Package },
  { to: "/admin/orders", label: "Orders", icon: ShoppingBag },
  { to: "/admin/returns", label: "Returns", icon: RotateCcw },
];

export function Sidebar() {
  const location = useLocation();

  return (
    <aside style={{ backgroundColor: "#131921" }} className="w-56 min-h-screen text-white flex-shrink-0">
      <div className="p-4">
        <div className="mb-6">
          <span className="text-white font-bold text-lg">Amazon</span>
          <div className="text-xs text-gray-400 mt-0.5">Admin Panel</div>
        </div>
        <nav className="space-y-1">
          {navItems.map(({ to, label, icon: Icon }) => {
            const active = location.pathname === to;
            return (
              <Link
                key={to}
                to={to}
                className={`flex items-center gap-3 px-3 py-2 rounded text-sm transition-colors ${
                  active
                    ? "text-gray-900 font-medium"
                    : "text-gray-300 hover:bg-gray-700 hover:text-white"
                }`}
                style={active ? { backgroundColor: "#FF9900" } : {}}
              >
                <Icon size={16} />
                {label}
              </Link>
            );
          })}
        </nav>
      </div>
    </aside>
  );
}
