// Booking form component for creating new bookings
import React, { useState } from 'react';
import Map from '../common/Map';
import { bookingService } from '../../services/bookingService';
import { VEHICLE_TYPES } from '../../utils/constants';
import { toast } from 'react-toastify';
import './BookingForm.css';

const BookingForm = ({ onBookingCreated }) => {
  const [formData, setFormData] = useState({
    pickupLocation: null,
    dropLocation: null,
    vehicleType: 'car',
    scheduledTime: ''
  });
  const [loading, setLoading] = useState(false);

  const handleSubmit = async (e) => {
    e.preventDefault();

    if (!formData.pickupLocation || !formData.dropLocation) {
      toast.error('Please select both pickup and drop locations');
      return;
    }

    if (!formData.scheduledTime) {
      toast.error('Please select scheduled time');
      return;
    }

    setLoading(true);

    try {
      const response = await bookingService.createBooking(formData);
      onBookingCreated(response.booking);
    } catch (error) {
      toast.error(error.response?.data?.message || 'Failed to create booking');
    } finally {
      setLoading(false);
    }
  };

  const handleVehicleTypeChange = (e) => {
    setFormData({
      ...formData,
      vehicleType: e.target.value
    });
  };

  const handleDateTimeChange = (e) => {
    setFormData({
      ...formData,
      scheduledTime: e.target.value
    });
  };

  const handlePickupSelect = (location) => {
    setFormData({
      ...formData,
      pickupLocation: location
    });
  };

  const handleDropSelect = (location) => {
    setFormData({
      ...formData,
      dropLocation: location
    });
  };

  // Set minimum datetime to current time
  const minDateTime = new Date().toISOString().slice(0, 16);

  return (
    <div className="booking-form-container">
      <form onSubmit={handleSubmit} className="booking-form">
        <div className="map-section">
          <Map
            pickupLocation={formData.pickupLocation}
            dropLocation={formData.dropLocation}
            onPickupSelect={handlePickupSelect}
            onDropSelect={handleDropSelect}
            showRoute={true}
          />
        </div>

        <div className="form-section">
          <div className="form-group">
            <label>Vehicle Type</label>
            <select
              value={formData.vehicleType}
              onChange={handleVehicleTypeChange}
              className="vehicle-select"
            >
              {VEHICLE_TYPES.map(type => (
                <option key={type.value} value={type.value}>
                  {type.label}
                </option>
              ))}
            </select>
          </div>

          <div className="form-group">
            <label>Scheduled Date & Time</label>
            <input
              type="datetime-local"
              value={formData.scheduledTime}
              onChange={handleDateTimeChange}
              min={minDateTime}
              className="datetime-input"
              required
            />
          </div>

          <button
            type="submit"
            className="submit-button"
            disabled={loading || !formData.pickupLocation || !formData.dropLocation}
          >
            {loading ? 'Creating Booking...' : 'Find Driver'}
          </button>
        </div>
      </form>
    </div>
  );
};

export default BookingForm;
