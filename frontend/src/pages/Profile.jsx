import React, { useState, useEffect } from 'react';
import { useNavigate } from 'react-router-dom';
import { useAuth } from '../hooks/useAuth';
import { useNotification } from '../context/NotificationContext';
import * as authService from '../services/authService';

const Profile = () => {
  const { user, updateUser, logout } = useAuth();
  const navigate = useNavigate();
  const { addNotification } = useNotification();

  const [formData, setFormData] = useState({
    name: '',
    email: '',
    phone: '',
    bloodGroup: '',
    allergies: '',
    emergencyContact: '',
  });

  const [loading, setLoading] = useState(false);

  useEffect(() => {
    if (user) {
      setFormData({
        name: user.name || '',
        email: user.email || '',
        phone: user.phone || '',
        bloodGroup: user.bloodGroup || 'O+',
        allergies: Array.isArray(user.allergies) ? user.allergies.join(', ') : '',
        emergencyContact: user.emergencyContact || '',
      });
    }
  }, [user]);

  const handleSubmit = async (e) => {
    e.preventDefault();
    setLoading(true);
    try {
      const allergyArr = formData.allergies
        .split(',')
        .map((a) => a.trim())
        .filter(Boolean);

      const updated = await authService.updateProfile({
        ...formData,
        allergies: allergyArr,
      });

      updateUser(updated);
      addNotification('Patient profile updated successfully!', 'success');
    } catch (err) {
      console.error('Failed to update profile:', err);
      addNotification('Failed to update profile', 'error');
    } finally {
      setLoading(false);
    }
  };

  return (
    <div className="max-w-3xl mx-auto space-y-8">
      <div>
        <h1>My profile</h1>
        <p>Manage your personal details, blood group, emergency contacts, and known allergies</p>
      </div>

      <form onSubmit={handleSubmit} className="med-card p-8 border space-y-6">
        {/* Personal Details */}
        <div className="space-y-4">
          <h2>Personal Information</h2>

          <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
            <div>
              <label htmlFor="full-name" className="block mb-1">
                Full Name
              </label>
              <input
                id="full-name"
                type="text"
                required
                value={formData.name}
                onChange={(e) => setFormData({ ...formData, name: e.target.value })}
                className="w-full px-4 py-2.5 text-sm focus:outline-none focus:border-[var(--accent)]"
              />
            </div>
            <div>
              <label htmlFor="email-address" className="block mb-1">
                Email Address
              </label>
              <input
                id="email-address"
                type="email"
                disabled
                value={formData.email}
                className="w-full px-4 py-2.5 rounded-xl bg-slate-100 border border-slate-200 text-slate-400 text-sm cursor-not-allowed font-medium"
              />
            </div>
          </div>

          <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
            <div>
              <label htmlFor="phone-number" className="block mb-1">
                Phone Number
              </label>
              <input
                id="phone-number"
                type="text"
                value={formData.phone}
                onChange={(e) => setFormData({ ...formData, phone: e.target.value })}
                placeholder="+1 555-0192"
                className="w-full px-4 py-2.5 text-sm focus:outline-none focus:border-[var(--accent)]"
              />
            </div>
            <div>
              <label htmlFor="blood-group" className="block mb-1">
                Blood Group
              </label>
              <select
                id="blood-group"
                value={formData.bloodGroup}
                onChange={(e) => setFormData({ ...formData, bloodGroup: e.target.value })}
                className="w-full px-4 py-2.5 text-sm focus:outline-none focus:border-[var(--accent)] font-semibold"
              >
                <option value="A+">A+</option>
                <option value="A-">A-</option>
                <option value="B+">B+</option>
                <option value="B-">B-</option>
                <option value="AB+">AB+</option>
                <option value="AB-">AB-</option>
                <option value="O+">O+</option>
                <option value="O-">O-</option>
                <option value="Not specified">Not specified</option>
              </select>
            </div>
          </div>
        </div>

        {/* Critical Health Flags */}
        <div className="space-y-4 pt-4 border-t border-slate-200">
          <h2>Critical Health Details</h2>

          <div>
            <label htmlFor="known-allergies-comma-separated" className="block mb-1">
              Known Allergies (Comma separated)
            </label>
            <input
              id="known-allergies-comma-separated"
              type="text"
              value={formData.allergies}
              onChange={(e) => setFormData({ ...formData, allergies: e.target.value })}
              placeholder="e.g. Penicillin, Peanuts, Aspirin"
              className="w-full px-4 py-2.5 placeholder-slate-400 text-sm focus:outline-none focus:border-[var(--accent)]"
            />
          </div>

          <div>
            <label htmlFor="emergency-contact-phone" className="block mb-1">
              Emergency Contact Phone
            </label>
            <input
              id="emergency-contact-phone"
              type="text"
              value={formData.emergencyContact}
              onChange={(e) => setFormData({ ...formData, emergencyContact: e.target.value })}
              placeholder="+1 555-9988"
              className="w-full px-4 py-2.5 placeholder-slate-400 text-sm focus:outline-none focus:border-[var(--accent)]"
            />
          </div>
        </div>

        <div className="flex justify-end pt-4 border-t border-slate-200">
          <button type="submit" disabled={loading} className="primary">
            {loading ? 'Saving Profile...' : 'Save Health Profile'}
          </button>
        </div>
      </form>
      <button
        className="jump"
        onClick={() => {
          logout();
          navigate('/login', { replace: true });
        }}
      >
        Sign out →
      </button>
    </div>
  );
};

export default Profile;
