import React, { useContext, useEffect } from "react";
import { AuthContext } from "../context/AuthContext";
import { Link } from "react-router-dom";

export default function Profile() {
  const { user, logout, fetchFreshUserData } = useContext(AuthContext);

  // 🍏 MOUNT DATA SYNC: Pulls a fresh database object clone on mount to keep boughtItems hydrated
  useEffect(() => {
    if (fetchFreshUserData) {
      fetchFreshUserData();
    }
  }, []);

  const boughtItemsList = user?.boughtItems || [];

  return (
    <div className="min-h-screen bg-[#f2f4f5] py-10 px-4 text-left pb-24">
      <div className="max-w-xl mx-auto space-y-6">
        
        {/* PROFILE INFORMATION CARD CONTAINER */}
        <div
          className="
            bg-white
            rounded-[28px]
            overflow-hidden
            shadow-sm
            border
            border-gray-100
          "
        >
          {/* HEADER */}
          <div className="h-24 bg-[#002f34]" />

          {/* BODY */}
          <div className="px-8 pb-8">
            {/* AVATAR */}
            <div className="flex flex-col items-center -mt-10">
              <div
                className="
                  w-20
                  h-20
                  rounded-full
                  bg-[#00a8e8]
                  border-[4px]
                  border-white
                  flex
                  items-center
                  justify-center
                  text-white
                  text-3xl
                  font-bold
                  shadow
                "
              >
                {user?.name?.charAt(0)?.toUpperCase()}
              </div>

              <h1 className="mt-4 text-2xl font-bold text-[#002f34]">
                {user?.name || "User"}
              </h1>

              <p className="text-gray-500 text-sm">
                {user?.email}
              </p>
            </div>

            {/* DETAILS */}
            <div className="mt-8 space-y-5">
              <Field
                label="Full Name"
                value={user?.name}
              />

              <Field
                label="Email Address"
                value={user?.email}
              />

              <Field
                label="Phone Number"
                value={user?.phone}
              />

              <Field
                label="Physical Address / Location"
                value={user?.address}
              />
            </div>

            {/* ACTIONS */}
            <div className="grid grid-cols-2 gap-4 mt-8">
              <Link
                to="/edit-profile"
                className="
                  py-3
                  rounded-xl
                  bg-[#ffce32]
                  text-[#002f34]
                  font-semibold
                  text-center
                "
              >
                Edit Profile
              </Link>
              <button
                onClick={logout}
                className="
                  py-3
                  rounded-xl
                  border
                  border-red-300
                  text-red-500
                  font-semibold
                  hover:bg-red-50
                  cursor-pointer
                "
              >
                Logout
              </button>
            </div>
          </div>
        </div>

        {/* =========================================================================
             🍏 NEW FEATURE CONTAINER: INTERACTIVE PURCHASE HISTORIES HISTORY QUEUE
           ========================================================================= */}
        <div className="bg-white rounded-[28px] p-6 border border-gray-100 shadow-sm">
          <div className="mb-4 border-b pb-2">
            <h2 className="text-lg font-bold text-[#002f34]">📦 My Purchase History ({boughtItemsList.length})</h2>
            <p className="text-[11px] text-gray-400 font-semibold uppercase tracking-wider mt-0.5">Items you have successfully checked out across the platform</p>
          </div>

          {boughtItemsList.length === 0 ? (
            <div className="text-center py-12 bg-[#f7f8f9] rounded-2xl border border-dashed border-gray-200">
              <p className="text-xs font-bold text-gray-400 uppercase tracking-widest">No previous transaction entries logged yet.</p>
            </div>
          ) : (
            <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
              {boughtItemsList.map((item) => {
                if (!item) return null;
                return (
                  <div key={item._id} className="p-3 bg-[#f7f8f9] border border-gray-100 rounded-2xl flex items-center gap-3 transition hover:bg-gray-100/50">
                    <img 
                      src={item.image} 
                      alt="" 
                      className="w-12 h-12 rounded-xl object-contain bg-white border shrink-0" 
                      onError={(e) => { e.target.src = 'https://placehold.co/150?text=Purchased'; }}
                    />
                    <div className="min-w-0 flex-1">
                      <span className="inline-block px-1.5 py-0.5 bg-emerald-100 text-emerald-800 font-black text-[8px] uppercase rounded-sm mb-0.5 tracking-wider">
                        ✓ Ordered
                      </span>
                      <h4 className="text-xs font-bold text-gray-800 uppercase truncate">{item.title}</h4>
                      <span className="text-xs font-black text-[#008cb4] block mt-0.5">
                        ₹{item.price?.toLocaleString('en-IN')}
                      </span>
                    </div>
                  </div>
                );
              })}
            </div>
          )}
        </div>

      </div>
    </div>
  );
}

function Field({ label, value }) {
  return (
    <div>
      <p
        className="
          text-[12px]
          text-gray-400
          mb-2
          font-medium
        "
      >
        {label}
      </p>

      <div
        className="
          bg-[#f7f8f9]
          rounded-xl
          px-4
          py-3
          text-[#002f34]
          font-medium
          border
          border-gray-100
        "
      >
        {value || "Not Provided"}
      </div>
    </div>
  );
}