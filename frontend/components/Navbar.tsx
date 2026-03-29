import { Link, useNavigate } from "react-router-dom";
import { ShoppingCart, Search, Menu, MapPin, ChevronDown } from "lucide-react";
import { useState } from "react";
import { useAuth } from "../hooks/useAuth";
import { useCart } from "../hooks/useCart";
import { useWishlist } from "../hooks/useWishlist";

export function Navbar() {
  const { auth, logout } = useAuth();
  const { cartCount } = useCart();
  const { wishlist } = useWishlist();
  const navigate = useNavigate();
  const [searchQuery, setSearchQuery] = useState("");

  const handleSearch = (e: React.FormEvent) => {
    e.preventDefault();
    if (searchQuery.trim()) {
      navigate(`/products?search=${encodeURIComponent(searchQuery.trim())}`);
    }
  };

  return (
    <header className="sticky top-0 z-50">
      <div style={{ backgroundColor: "#131921" }} className="text-white">
        <div className="max-w-[1500px] mx-auto flex items-center gap-2 px-4 py-2">
          <Link to="/" className="flex-shrink-0 flex items-center border border-transparent hover:border-white rounded px-2 py-1">
            <span className="text-white font-bold text-xl">Amazon</span>
          </Link>

          <div className="hidden md:flex items-center border border-transparent hover:border-white rounded px-2 py-1 text-sm flex-shrink-0">
            <MapPin size={14} className="mr-1" />
            <div>
              <div className="text-xs text-gray-400">Deliver to</div>
              <div className="font-bold text-xs">United States</div>
            </div>
          </div>

          <form onSubmit={handleSearch} className="flex-1 flex min-w-0">
            <div className="flex w-full rounded overflow-hidden">
              <select className="bg-gray-200 text-gray-800 text-sm px-2 hidden lg:block border-r border-gray-300 focus:outline-none">
                <option>All</option>
              </select>
              <input
                type="text"
                value={searchQuery}
                onChange={(e) => setSearchQuery(e.target.value)}
                placeholder="Search products..."
                className="flex-1 px-3 py-2 text-gray-900 text-sm focus:outline-none min-w-0"
              />
              <button
                type="submit"
                style={{ backgroundColor: "#FF9900" }}
                className="px-4 py-2 hover:opacity-90 transition-opacity"
              >
                <Search size={18} className="text-gray-900" />
              </button>
            </div>
          </form>

          <div className="flex items-center gap-1 flex-shrink-0">
            {auth.isAuthenticated ? (
              <div className="relative group">
                <Link
                  to={auth.isAdmin ? "/admin" : "/orders"}
                  className="border border-transparent hover:border-white rounded px-2 py-1 text-sm flex flex-col"
                >
                  <div className="text-xs text-gray-300">Hello,</div>
                  <div className="font-bold text-xs flex items-center">
                    {auth.isAdmin ? "Admin" : "Account"} <ChevronDown size={12} className="ml-1" />
                  </div>
                </Link>
                <div className="absolute right-0 top-full pt-1 hidden group-hover:block z-50">
                  <div className="bg-white text-gray-900 rounded shadow-lg border border-gray-200 py-2 w-48">
                    <button
                      onClick={() => {
                        logout();
                        navigate("/");
                      }}
                      className="w-full text-left px-4 py-2 text-sm hover:bg-gray-100"
                    >
                      Sign Out
                    </button>
                  </div>
                </div>
              </div>
            ) : (
              <Link
                to="/login"
                className="border border-transparent hover:border-white rounded px-2 py-1 text-sm flex flex-col"
              >
                <div className="text-xs text-gray-300">Hello, sign in</div>
                <div className="font-bold text-xs">Account & Lists</div>
              </Link>
            )}

            <Link to="/orders" className="border border-transparent hover:border-white rounded px-2 py-1 text-sm hidden md:block">
              <div className="text-xs text-gray-300">Returns</div>
              <div className="font-bold text-xs">& Orders</div>
            </Link>

            <Link to="/wishlist" className="border border-transparent hover:border-white rounded px-2 py-1 text-sm hidden md:block">
              <div className="text-xs text-gray-300">Your</div>
              <div className="font-bold text-xs flex items-center gap-1">
                Wishlist
                {wishlist.length > 0 && (
                  <span className="text-orange-500">({wishlist.length})</span>
                )}
              </div>
            </Link>

            <Link to="/cart" className="border border-transparent hover:border-white rounded px-2 py-1 flex items-end gap-1 relative">
              <div className="relative">
                <ShoppingCart size={28} />
                {cartCount > 0 && (
                  <span
                    style={{ backgroundColor: "#FF9900" }}
                    className="absolute -top-2 -right-1 text-gray-900 text-xs font-bold rounded-full w-5 h-5 flex items-center justify-center"
                  >
                    {cartCount > 99 ? "99+" : cartCount}
                  </span>
                )}
              </div>
              <span className="font-bold text-sm hidden md:block">Cart</span>
            </Link>
          </div>
        </div>
      </div>

      <div style={{ backgroundColor: "#232F3E" }} className="text-white text-sm">
        <div className="max-w-[1500px] mx-auto flex items-center gap-1 px-4 py-1 overflow-x-auto">
          <Link
            to="/products"
            className="flex items-center gap-1 hover:border hover:border-white rounded px-2 py-1 whitespace-nowrap"
          >
            <Menu size={16} />
            <span>All</span>
          </Link>
          {[
            { label: "Electronics", value: "electronics" },
            { label: "Jewelery", value: "jewelery" },
            { label: "Men's Clothing", value: "men's clothing" },
            { label: "Women's Clothing", value: "women's clothing" },
          ].map((cat) => (
            <Link
              key={cat.value}
              to={`/products?fakecat=${encodeURIComponent(cat.value)}`}
              className="hover:border hover:border-white rounded px-2 py-1 whitespace-nowrap"
            >
              {cat.label}
            </Link>
          ))}
          {auth.isAdmin && (
            <Link
              to="/admin"
              style={{ color: "#FF9900" }}
              className="hover:border hover:border-white rounded px-2 py-1 whitespace-nowrap font-bold"
            >
              Admin Panel
            </Link>
          )}
        </div>
      </div>
    </header>
  );
}
