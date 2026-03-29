import { Link } from "react-router-dom";

export function Footer() {
  return (
    <footer>
      <div style={{ backgroundColor: "#232F3E" }} className="text-white py-10 mt-10">
        <div className="max-w-[1500px] mx-auto px-4 grid grid-cols-2 md:grid-cols-4 gap-8">
          <div>
            <h3 className="font-bold mb-3 text-sm">Get to Know Us</h3>
            <ul className="space-y-1 text-sm text-gray-300">
              <li><Link to="/" className="hover:underline">Careers</Link></li>
              <li><Link to="/" className="hover:underline">Blog</Link></li>
              <li><Link to="/" className="hover:underline">About Us</Link></li>
            </ul>
          </div>
          <div>
            <h3 className="font-bold mb-3 text-sm">Make Money with Us</h3>
            <ul className="space-y-1 text-sm text-gray-300">
              <li><Link to="/" className="hover:underline">Sell products</Link></li>
              <li><Link to="/" className="hover:underline">Become an Affiliate</Link></li>
            </ul>
          </div>
          <div>
            <h3 className="font-bold mb-3 text-sm">Let Us Help You</h3>
            <ul className="space-y-1 text-sm text-gray-300">
              <li><Link to="/orders" className="hover:underline">Your Orders</Link></li>
              <li><Link to="/cart" className="hover:underline">Your Cart</Link></li>
              <li><Link to="/" className="hover:underline">Help</Link></li>
            </ul>
          </div>
          <div>
            <h3 className="font-bold mb-3 text-sm">Shop with Us</h3>
            <ul className="space-y-1 text-sm text-gray-300">
              <li><Link to="/products" className="hover:underline">All Products</Link></li>
              <li><Link to="/products?category=electronics" className="hover:underline">Electronics</Link></li>
              <li><Link to="/products?category=books" className="hover:underline">Books</Link></li>
            </ul>
          </div>
        </div>
      </div>
      <div style={{ backgroundColor: "#131921" }} className="text-gray-400 text-center py-4 text-sm">
        <div className="max-w-[1500px] mx-auto px-4">
          <div className="flex items-center justify-center gap-1 mb-1">
            <span className="text-white font-bold">Amazon</span>
          </div>
          <p>&copy; {new Date().getFullYear()} Amazon. All rights reserved.</p>
        </div>
      </div>
    </footer>
  );
}
