import React, { useContext } from "react";
import { AuthContext } from "../context/AuthContext";
import { Link, useLocation } from "react-router-dom";

export default function Navbar() {
  const { user, logout } = useContext(AuthContext);

  const location = useLocation();

  const userFirstName = user?.name
    ? user.name.split(" ")[0]
    : null;

  // Show Sell button ONLY on Home page
  const isHomePage = location.pathname === "/";

  return (
    <div className="sticky top-0 z-50 w-full bg-white border-b border-gray-200 shadow-sm">
      <div className="max-w-7xl mx-auto px-6 py-4 flex items-center justify-between">

        {/* Logo */}
        <Link
          to="/"
          className="text-3xl font-black text-cyan-600 tracking-tight"
        >
          CHECKIT!
        </Link>

        {/* Right Side */}
        <div className="flex items-center gap-6">

          {user ? (
            <>
              <Link
                to="/profile"
                className="flex items-center gap-2 text-xs font-bold uppercase tracking-wider text-gray-700 hover:text-cyan-600"
              >
                <div className="w-6 h-6 rounded-full bg-cyan-100 flex items-center justify-center text-cyan-700 font-bold">
                  {userFirstName?.charAt(0).toUpperCase()}
                </div>

                HI, {userFirstName?.toUpperCase()}
              </Link>

              <button
                onClick={logout}
                className="text-xs font-bold uppercase tracking-wider text-gray-500 hover:text-red-500"
              >
                LOGOUT
              </button>

              {/* Sell button only on Home page */}
              {isHomePage && (
                <Link
                  to="/sell"
                  className="px-5 py-2 bg-yellow-400 hover:bg-yellow-500 rounded-full text-xs font-bold uppercase tracking-wider text-gray-900 transition"
                >
                  + Sell Item
                </Link>
              )}
            </>
          ) : (
            <Link
              to="/login"
              className="text-xs font-bold uppercase tracking-wider text-gray-700 hover:text-cyan-600"
            >
              LOGIN
            </Link>
          )}

        </div>

      </div>
    </div>
  );
}