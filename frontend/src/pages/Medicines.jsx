import React, { useState, useEffect } from 'react';
import MedicineCard from '../components/medicines/MedicineCard';
import MedicineFormModal from '../components/medicines/MedicineFormModal';
import LoadingSpinner from '../components/common/LoadingSpinner';
import { useNotification } from '../context/NotificationContext';
import * as medicineService from '../services/medicineService';

const Medicines = () => {
  const [medicines, setMedicines] = useState([]);
  const [search, setSearch] = useState('');
  const [loading, setLoading] = useState(true);
  const [isModalOpen, setIsModalOpen] = useState(false);
  const [editingMedicine, setEditingMedicine] = useState(null);

  const { addNotification } = useNotification();

  const fetchMedicines = async () => {
    try {
      const data = await medicineService.getMedicines();
      setMedicines(data || []);
    } catch (err) {
      console.error('Failed to load medicines:', err);
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    fetchMedicines();
  }, []);

  const handleCreateOrUpdate = async (formData) => {
    try {
      if (editingMedicine) {
        await medicineService.updateMedicine(editingMedicine._id, formData);
        addNotification('Medicine updated successfully', 'success');
      } else {
        await medicineService.createMedicine(formData);
        addNotification('New medicine added to schedule', 'success');
      }
      fetchMedicines();
    } catch (err) {
      console.error('Failed to save medicine:', err);
      addNotification('Failed to save medicine', 'error');
    }
  };

  const handleDelete = async (id) => {
    try {
      await medicineService.deleteMedicine(id);
      addNotification('Medicine removed from inventory', 'info');
      setMedicines((prev) => prev.filter((m) => m._id !== id));
    } catch (err) {
      console.error('Failed to delete medicine:', err);
      addNotification('Failed to delete medicine', 'error');
    }
  };

  const filteredMedicines = medicines.filter((m) => m.name.toLowerCase().includes(search.toLowerCase()));

  return (
    <div className="space-y-6">
      <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4">
        <div>
          <h1>Medicines</h1>
          <p>Check your doses and see when to refill.</p>
        </div>

        <button
          onClick={() => {
            setEditingMedicine(null);
            setIsModalOpen(true);
          }}
          className="primary"
        >
          Add medicine
        </button>
      </div>

      {/* Search Input */}
      <div className="relative max-w-md">
        <input
          type="text"
          value={search}
          onChange={(e) => setSearch(e.target.value)}
          aria-label="Search by medicine name"
          placeholder="Search by medicine name"
          className="w-full pl-4 pr-4 py-2.5 rounded-xl bg-white border border-slate-200 text-slate-900 placeholder-slate-400 text-sm focus:outline-none focus:border-[var(--accent)]"
        />
      </div>

      {loading ? (
        <LoadingSpinner size="large" message="Loading medicine inventory..." />
      ) : filteredMedicines.length === 0 ? (
        <div className="p-12 text-left med-card bg-white rounded-2xl border border-slate-200 text-slate-500 text-sm">
          No matching medicines. Try a different name or add a medicine.
        </div>
      ) : (
        <div className="recordlist">
          {filteredMedicines.map((med) => (
            <MedicineCard
              key={med._id}
              medicine={med}
              onDelete={handleDelete}
              onEdit={(m) => {
                setEditingMedicine(m);
                setIsModalOpen(true);
              }}
            />
          ))}
        </div>
      )}

      <MedicineFormModal
        isOpen={isModalOpen}
        onClose={() => setIsModalOpen(false)}
        onSubmit={handleCreateOrUpdate}
        initialData={editingMedicine}
      />
    </div>
  );
};

export default Medicines;
