import React, { useState, useLayoutEffect } from 'react';
import Modal from '../common/Modal';

const MedicineFormModal = ({ isOpen, onClose, onSubmit, initialData = null }) => {
  const [formData, setFormData] = useState({
    name: '',
    dosage: '',
    frequency: 'Twice daily',
    timing: 'After meals',
    duration: '7 days',
    purpose: '',
    refillStock: 30,
  });

  useLayoutEffect(() => {
    if (initialData) {
      setFormData({
        name: initialData.name || '',
        dosage: initialData.dosage || '',
        frequency: initialData.frequency || 'Twice daily',
        timing: initialData.timing || 'After meals',
        duration: initialData.duration || '7 days',
        purpose: initialData.purpose || '',
        refillStock: initialData.refillStock ?? '',
      });
    } else {
      setFormData({
        name: '',
        dosage: '',
        frequency: 'Twice daily',
        timing: 'After meals',
        duration: '7 days',
        purpose: '',
        refillStock: 30,
      });
    }
  }, [initialData, isOpen]);

  const handleSubmit = (e) => {
    e.preventDefault();
    onSubmit(formData);
    onClose();
  };

  return (
    <Modal
      isOpen={isOpen}
      onClose={onClose}
      title={initialData ? 'Edit Medicine Details' : 'Add New Medicine'}
    >
      <form onSubmit={handleSubmit} className="space-y-4">
        <div>
          <label htmlFor="medicine-name" className="block mb-1">
            Medicine Name *
          </label>
          <input
            id="medicine-name"
            type="text"
            required
            value={formData.name}
            onChange={(e) => setFormData({ ...formData, name: e.target.value })}
            placeholder="e.g. Amoxicillin, Paracetamol"
            className="w-full px-4 py-2.5 text-sm focus:outline-none focus:border-[var(--accent)]"
          />
        </div>

        <div className="grid grid-cols-2 gap-4">
          <div>
            <label htmlFor="dosage" className="block mb-1">
              Dosage *
            </label>
            <input
              id="dosage"
              type="text"
              required
              value={formData.dosage}
              onChange={(e) => setFormData({ ...formData, dosage: e.target.value })}
              placeholder="e.g. 500mg, 1 Tablet"
              className="w-full px-4 py-2.5 text-sm focus:outline-none focus:border-[var(--accent)]"
            />
          </div>
          <div>
            <label htmlFor="stock-quantity" className="block mb-1">
              Stock Quantity
            </label>
            <input
              id="stock-quantity"
              min="0"
              placeholder="Unknown"
              type="number"
              value={formData.refillStock}
              onChange={(e) => setFormData({ ...formData, refillStock: e.target.value })}
              className="w-full px-4 py-2.5 text-sm focus:outline-none focus:border-[var(--accent)]"
            />
          </div>
        </div>

        <div className="grid grid-cols-2 gap-4">
          <div>
            <label htmlFor="frequency" className="block mb-1">
              Frequency
            </label>
            <select
              id="frequency"
              value={formData.frequency}
              onChange={(e) => setFormData({ ...formData, frequency: e.target.value })}
              className="w-full px-4 py-2.5 text-sm focus:outline-none focus:border-[var(--accent)]"
            >
              {formData.frequency &&
                !['Once daily', 'Twice daily', '3 times daily', 'Every 6 hours', 'As needed'].includes(
                  formData.frequency
                ) && <option>{formData.frequency}</option>}
              <option value="Once daily">Once daily</option>
              <option value="Twice daily">Twice daily</option>
              <option value="3 times daily">3 times daily</option>
              <option value="Every 6 hours">Every 6 hours</option>
              <option value="As needed">As needed</option>
            </select>
          </div>
          <div>
            <label htmlFor="timing-instruction" className="block mb-1">
              Timing Instruction
            </label>
            <select
              id="timing-instruction"
              value={formData.timing}
              onChange={(e) => setFormData({ ...formData, timing: e.target.value })}
              className="w-full px-4 py-2.5 text-sm focus:outline-none focus:border-[var(--accent)]"
            >
              {formData.timing &&
                ![
                  'After breakfast',
                  'After dinner',
                  'After meals',
                  'Before meals',
                  'With water',
                  'Bedtime',
                ].includes(formData.timing) && <option>{formData.timing}</option>}
              <option value="After breakfast">After breakfast</option>
              <option value="After dinner">After dinner</option>
              <option value="After meals">After meals</option>
              <option value="Before meals">Before meals</option>
              <option value="With water">With water</option>
              <option value="Bedtime">Bedtime</option>
            </select>
          </div>
        </div>

        <div>
          <label htmlFor="duration" className="block mb-1">
            Duration
          </label>
          <input
            id="duration"
            type="text"
            value={formData.duration}
            onChange={(e) => setFormData({ ...formData, duration: e.target.value })}
            placeholder="e.g. 7 days, 14 days, Ongoing"
            className="w-full px-4 py-2.5 text-sm focus:outline-none focus:border-[var(--accent)]"
          />
        </div>

        <div>
          <label htmlFor="purpose-medical-indication" className="block mb-1">
            Purpose / Medical Indication
          </label>
          <textarea
            id="purpose-medical-indication"
            rows="2"
            value={formData.purpose}
            onChange={(e) => setFormData({ ...formData, purpose: e.target.value })}
            placeholder="e.g. Antibiotic for bacterial infection, Fever relief"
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
            {initialData ? 'Save Changes' : 'Add Medicine'}
          </button>
        </div>
      </form>
    </Modal>
  );
};

export default MedicineFormModal;
