import React from 'react';
import { useNavigate } from 'react-router-dom';
import { useAuth } from '../context/AuthContext';

export default function LogoutModal() {
  const { showLogoutModal, setShowLogoutModal, logout } = useAuth();
  const navigate = useNavigate();

  if (!showLogoutModal) return null;

  const handleConfirm = () => {
    logout();
    navigate('/');
  };

  return (
    <div className="fixed inset-0 z-50 flex items-center justify-center bg-black/60 backdrop-blur-xs p-4">
      <div className="bg-white rounded-2xl max-w-md w-full p-8 text-center shadow-2xl">
        <h2 className="text-2xl font-bold text-gray-900 mb-2">Confirm Logout</h2>
        <p className="text-gray-600 mb-7">
          Are you sure you want to log out of your VolTrix account?
        </p>
        <div className="flex gap-3">
          <button
            onClick={() => setShowLogoutModal(false)}
            className="flex-1 py-3 rounded-xl font-semibold bg-gray-200 text-gray-800 hover:bg-gray-300 transition cursor-pointer"
          >
            Cancel
          </button>
          <button
            onClick={handleConfirm}
            className="flex-1 py-3 rounded-xl font-semibold bg-[#0b3929] text-white hover:bg-[#105529] transition cursor-pointer"
          >
            Log Out
          </button>
        </div>
      </div>
    </div>
  );
}
