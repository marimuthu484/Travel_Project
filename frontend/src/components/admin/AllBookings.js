// All bookings management component for admin
import React, { useState, useEffect } from 'react';
import { bookingService } from '../../services/bookingService';
import { formatDate, getStatusBadgeClass } from '../../utils/helpers';
import { toast } from 'react-toastify';
import './AllBookings.css';

const AllBookings = () => {
  const [bookings, setBookings] = useState([]);
  const [loading, setLoading] = useState(true);
  const [filter, setFilter] = useState('all');

  useEffect(() => {
    loadBookings();
  }, []);

  const loadBookings = async () => {
    try {
      const response = await bookingService.getAllBookings();
      setBookings(response.bookings);
    } catch (error) {
      console.error('Error loading bookings:', error);
      toast.error('Failed to load bookings');
    } finally {
      setLoading(false);
    }
  };

  const handleCancelBooking = async (bookingId) => {
    const reason = prompt('Reason for cancellation:');
    if (!reason) return;

    try {
      await bookingService.adminCancelBooking(bookingId, reason);
      toast.success('Booking cancelled successfully');
      loadBookings();
    } catch (error) {
      toast.error('Failed to cancel booking');
    }
  };

  const filteredBookings = filter === 'all' 
    ? bookings 
    : bookings.filter(booking => booking.status === filter);

  if (loading) return <div className="loading">Loading bookings...</div>;

  return (
    <div className="all-bookings">
      <div className="bookings-header">
        <h2>All Bookings</h2>
        <div className="filter-controls">
          <select 
            value={filter} 
            onChange={(e) => setFilter(e.target.value)}
            className="filter-select"
          >
            <option value="all">All Status</option>
            <option value="REQUESTED">Requested</option>
            <option value="ACCEPTED">Accepted</option>
            <option value="IN_PROGRESS">In Progress</option>
            <option value="COMPLETED">Completed</option>
            <option value="CANCELLED">Cancelled</option>
          </select>
        </div>
      </div>

      <div className="bookings-table-container">
        <table className="bookings-table">
          <thead>
            <tr>
              <th>Booking ID</th>
              <th>User</th>
              <th>Driver</th>
              <th>Pickup</th>
              <th>Drop</th>
              <th>Status</th>
              <th>Created At</th>
              <th>Actions</th>
            </tr>
          </thead>
          <tbody>
            {filteredBookings.map(booking => (
              <tr key={booking._id}>
                <td>{booking._id.slice(-6)}</td>
                <td>{booking.user.name}</td>
                <td>{booking.driver ? booking.driver.user.name : 'Not Assigned'}</td>
                <td className="address-cell">{booking.pickupLocation.address}</td>
                <td className="address-cell">{booking.dropLocation.address}</td>
                <td>
                  <span className={getStatusBadgeClass(booking.status)}>
                    {booking.status}
                  </span>
                </td>
                <td>{formatDate(booking.createdAt)}</td>
                <td>
                  {['REQUESTED', 'ACCEPTED', 'IN_PROGRESS'].includes(booking.status) && (
                    <button
                      className="cancel-booking-btn"
                      onClick={() => handleCancelBooking(booking._id)}
                    >
                      Cancel
                    </button>
                  )}
                </td>
              </tr>
            ))}
          </tbody>
        </table>
      </div>
    </div>
  );
};

export default AllBookings;
