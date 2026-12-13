import React, { useState, useLayoutEffect } from 'react';
import Modal from '../common/Modal';

const AppointmentFormModal = ({ isOpen, onClose, onSubmit, initialData = null }) => {
  const [formData, setFormData] = useState({
    doctorName: '',
    specialization: 'General Physician',
    hospitalLocation: '',
    appointmentDate: '',
    notes: '',
  });

  useLayoutEffect(() => {
    if (initialData) {
      const formattedDate = initialData.appointmentDate
        ? new Date(
            new Date(initialData.appointmentDate).getTime() -
              new Date(initialData.appointmentDate).getTimezoneOffset() * 60000
          )
            .toISOString()
            .slice(0, 16)
        : '';
      setFormData({
        doctorName: initialData.doctorName || '',
        specialization: initialData.specialization || 'General Physician',
        hospitalLocation: initialData.hospitalLocation || '',
        appointmentDate: formattedDate,
        notes: initialData.notes || '',
      });
    } else {
      setFormData({
        doctorName: '',
        specialization: 'General Physician',
        hospitalLocation: '',
        appointmentDate: '',
        notes: '',
      });
    }
  }, [initialData, isOpen]);

  const handleSubmit = (e) => {
    e.preventDefault();
    onSubmit({ ...formData, appointmentDate: new Date(formData.appointmentDate).toISOString() });
    onClose();
  };

  return (
    <Modal
      isOpen={isOpen}
      onClose={onClose}
      title={initialData ? 'Edit Appointment' : 'Schedule Doctor Visit'}
    >
      <form onSubmit={handleSubmit} className="space-y-4">
        <div>
          <label htmlFor="doctor-name" className="block mb-1">
            Doctor Name *
          </label>
          <input
            id="doctor-name"
            type="text"
            required
            value={formData.doctorName}
            onChange={(e) => setFormData({ ...formData, doctorName: e.target.value })}
            placeholder="e.g. Dr. Sarah Jenkins"
            className="w-full px-4 py-2.5 text-sm focus:outline-none focus:border-[var(--accent)]"
          />
        </div>

        <div className="grid grid-cols-2 gap-4">
          <div>
            <label htmlFor="specialization" className="block mb-1">
              Specialization
            </label>
            <input
              id="specialization"
              type="text"
              value={formData.specialization}
              onChange={(e) => setFormData({ ...formData, specialization: e.target.value })}
              placeholder="e.g. Cardiologist"
              className="w-full px-4 py-2.5 text-sm focus:outline-none focus:border-[var(--accent)]"
            />
          </div>
          <div>
            <label htmlFor="date-time" className="block mb-1">
              Date & Time *
            </label>
            <input
              id="date-time"
              type="datetime-local"
              required
              value={formData.appointmentDate}
              onChange={(e) => setFormData({ ...formData, appointmentDate: e.target.value })}
              className="w-full px-4 py-2.5 text-sm focus:outline-none focus:border-[var(--accent)]"
            />
          </div>
        </div>

        <div>
          <label htmlFor="hospital-clinic-location" className="block mb-1">
            Hospital / Clinic Location
          </label>
          <input
            id="hospital-clinic-location"
            type="text"
            value={formData.hospitalLocation}
            onChange={(e) => setFormData({ ...formData, hospitalLocation: e.target.value })}
            placeholder="e.g. City General Hospital, Room 402"
            className="w-full px-4 py-2.5 text-sm focus:outline-none focus:border-[var(--accent)]"
          />
        </div>

        <div>
          <label htmlFor="notes-symptoms" className="block mb-1">
            Notes / Symptoms
          </label>
          <textarea
            id="notes-symptoms"
            rows="3"
            value={formData.notes}
            onChange={(e) => setFormData({ ...formData, notes: e.target.value })}
            placeholder="e.g. Bring recent blood test reports"
            className="w-full px-4 py-2.5 text-sm focus:outline-none focus:border-[var(--accent)]"
          />
        </div>

        <div className="flex justify-end space-x-3 pt-3 border-t border-slate-200">
          <button
            type="button"
            onClick={onClose}
            className="px-4 py-2 text-sm font-semibold text-slate-600 hover:text-slate-900 transition-colors"
          >
            Cancel
          </button>
          <button type="submit" className="primary">
            {initialData ? 'Update Appointment' : 'Confirm Appointment'}
          </button>
        </div>
      </form>
    </Modal>
  );
};

export default AppointmentFormModal;
