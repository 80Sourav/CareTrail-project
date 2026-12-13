import React, { useState, useEffect } from 'react';
import AppointmentCard from '../components/appointments/AppointmentCard';
import AppointmentFormModal from '../components/appointments/AppointmentFormModal';
import LoadingSpinner from '../components/common/LoadingSpinner';
import { useNotification } from '../context/NotificationContext';
import * as appointmentService from '../services/appointmentService';

const Appointments = () => {
  const [appointments, setAppointments] = useState([]);
  const [loading, setLoading] = useState(true);
  const [isModalOpen, setIsModalOpen] = useState(false);
  const [editingAppt, setEditingAppt] = useState(null);

  const { addNotification } = useNotification();

  const fetchAppointments = async () => {
    try {
      const data = await appointmentService.getAppointments();
      setAppointments(data || []);
    } catch (err) {
      console.error('Failed to load appointments:', err);
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    fetchAppointments();
  }, []);

  const handleCreateOrUpdate = async (formData) => {
    try {
      if (editingAppt) {
        await appointmentService.updateAppointment(editingAppt._id, formData);
        addNotification('Appointment updated successfully', 'success');
      } else {
        await appointmentService.createAppointment(formData);
        addNotification('Doctor appointment scheduled!', 'success');
      }
      fetchAppointments();
    } catch (err) {
      console.error('Failed to save appointment:', err);
      addNotification('Failed to save appointment', 'error');
    }
  };

  const handleDelete = async (id) => {
    try {
      await appointmentService.deleteAppointment(id);
      addNotification('Appointment cancelled', 'info');
      setAppointments((prev) => prev.filter((a) => a._id !== id));
    } catch (err) {
      console.error('Failed to delete appointment:', err);
      addNotification('Failed to delete appointment', 'error');
    }
  };

  return (
    <div className="space-y-6">
      <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4">
        <div>
          <h1>Appointments</h1>
          <p>Keep track of visits and notes for your next appointment.</p>
        </div>

        <button
          onClick={() => {
            setEditingAppt(null);
            setIsModalOpen(true);
          }}
          className="primary"
        >
          Add appointment
        </button>
      </div>

      {loading ? (
        <LoadingSpinner size="large" message="Loading appointment schedule..." />
      ) : appointments.length === 0 ? (
        <div className="p-12 text-left med-card bg-white rounded-2xl border border-slate-200 text-slate-500 text-sm">
          No appointments scheduled.
        </div>
      ) : (
        <div className="recordlist">
          {appointments.map((appt) => (
            <AppointmentCard
              key={appt._id}
              appointment={appt}
              onDelete={handleDelete}
              onEdit={(a) => {
                setEditingAppt(a);
                setIsModalOpen(true);
              }}
            />
          ))}
        </div>
      )}

      <AppointmentFormModal
        isOpen={isModalOpen}
        onClose={() => setIsModalOpen(false)}
        onSubmit={handleCreateOrUpdate}
        initialData={editingAppt}
      />
    </div>
  );
};

export default Appointments;
