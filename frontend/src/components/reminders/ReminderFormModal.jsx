import React, { useState } from 'react';
import Modal from '../common/Modal';

const ReminderFormModal = ({ isOpen, onClose, onSubmit }) => {
  const [formData, setFormData] = useState({
    title: '',
    type: 'medicine',
    time: '08:00',
    days: ['Mon', 'Tue', 'Wed', 'Thu', 'Fri', 'Sat', 'Sun'],
  });

  const weekDays = ['Mon', 'Tue', 'Wed', 'Thu', 'Fri', 'Sat', 'Sun'];

  const toggleDay = (day) => {
    if (formData.days.includes(day)) {
      setFormData({ ...formData, days: formData.days.filter((d) => d !== day) });
    } else {
      setFormData({ ...formData, days: [...formData.days, day] });
    }
  };

  const handleSubmit = (e) => {
    e.preventDefault();
    onSubmit(formData);
    onClose();
  };

  return (
    <Modal isOpen={isOpen} onClose={onClose} title="Add reminder">
      <form onSubmit={handleSubmit} className="space-y-4">
        <div>
          <label htmlFor="reminder-title" className="block mb-1">
            Reminder Title *
          </label>
          <input
            id="reminder-title"
            type="text"
            required
            value={formData.title}
            onChange={(e) => setFormData({ ...formData, title: e.target.value })}
            placeholder="e.g. Take Morning Antibiotic, Hydration Alarm"
            className="w-full px-4 py-2.5 text-sm focus:outline-none focus:border-[var(--accent)]"
          />
        </div>

        <div className="grid grid-cols-2 gap-4">
          <div>
            <label htmlFor="category" className="block mb-1">
              Category
            </label>
            <select
              id="category"
              value={formData.type}
              onChange={(e) => setFormData({ ...formData, type: e.target.value })}
              className="w-full px-4 py-2.5 text-sm focus:outline-none focus:border-[var(--accent)]"
            >
              <option value="medicine">Medicine Intake</option>
              <option value="appointment">Doctor Appointment</option>
              <option value="refill">Medicine Refill</option>
              <option value="general">General Wellness</option>
            </select>
          </div>

          <div>
            <label htmlFor="alarm-time" className="block mb-1">
              Alarm Time *
            </label>
            <input
              id="alarm-time"
              type="time"
              required
              value={formData.time}
              onChange={(e) => setFormData({ ...formData, time: e.target.value })}
              placeholder="e.g. 08:00 AM or 20:30"
              className="w-full px-4 py-2.5 text-sm focus:outline-none focus:border-[var(--accent)]"
            />
          </div>
        </div>

        <div>
          <label className="block mb-2">Repeat Days</label>
          <div className="flex flex-wrap gap-2">
            {weekDays.map((day) => {
              const isSelected = formData.days.includes(day);
              return (
                <button
                  type="button"
                  key={day}
                  aria-pressed={isSelected}
                  onClick={() => toggleDay(day)}
                  className={`px-3 py-1.5 rounded-xl text-xs font-bold transition-colors border ${
                    isSelected ? 'primary' : 'bg-slate-50 text-slate-600 border-slate-200 hover:bg-slate-100'
                  }`}
                >
                  {day}
                </button>
              );
            })}
          </div>
        </div>

        <div className="flex justify-end space-x-3 pt-3 border-t border-slate-200">
          <button
            type="button"
            onClick={onClose}
            className="px-4 py-2 text-sm font-semibold text-slate-600 hover:text-slate-900 transition-colors"
          >
            Cancel
          </button>
          <button type="submit" disabled={!formData.days.length} className="primary">
            Save Reminder
          </button>
        </div>
      </form>
    </Modal>
  );
};

export default ReminderFormModal;
