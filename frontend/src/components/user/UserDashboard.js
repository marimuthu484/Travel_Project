// User dashboard main component
import React, { useState, useEffect } from 'react';
import { Routes, Route, Link, useLocation } from 'react-router-dom';
import { useAuth } from '../../context/AuthContext';
import BookingForm from './BookingForm';
import UserHistory from './UserHistory';
import RatingModal from './RatingModal';
import Chat from '../common/Chat';
import Notification from '../common/Notification';
import { bookingService } from '../../services/bookingService';
import { toast } from 'react-toastify';
import './UserDashboard.css';

const UserDashboard = () => {
  const [activeBooking, setActiveBooking] = useState(null);
  const [showRatingModal, setShowRatingModal] = useState(false);
  const [ratingBookingId, setRatingBookingId] = useState(null);
  const { user } = useAuth();
  const location = useLocation();

  useEffect(() => {
    loadActiveBooking();
  }, []);

  const loadActiveBooking = async () => {
    try {
      const response = await bookingService.getActiveBooking();
      setActiveBooking(response.booking);
      
      // Check if booking is completed and needs rating
      if (response.booking?.status === 'COMPLETED') {
        setRatingBookingId(response.booking._id);
        setShowRatingModal(true);
      }
    } catch (error) {
      console.error('Error loading active booking:', error);
    }
  };

  const handleBookingCreated = (booking) => {
    setActiveBooking(booking);
    toast.success('Booking created successfully!');
    // Reload to refresh the active booking
    loadActiveBooking();
  };

  const handleCancelBooking = async () => {
    if (!activeBooking) return;

    const reason = prompt('Please provide a reason for cancellation:');
    if (!reason) return;

    try {
      await bookingService.cancelBooking(activeBooking._id, reason);
      setActiveBooking(null);
      toast.success('Booking cancelled successfully');
      loadActiveBooking();
    } catch (error) {
      toast.error('Failed to cancel booking');
    }
  };

  const handleRatingSubmit = async (rating, feedback) => {
    try {
      await bookingService.rateBooking(ratingBookingId, rating, feedback);
      setShowRatingModal(false);
      setActiveBooking(null);
      toast.success('Thank you for your feedback!');
      loadActiveBooking();
    } catch (error) {
      toast.error('Failed to submit rating');
    }
  };

  // Active Booking Component
  const ActiveBookingView = () => {
    if (!activeBooking) {
      return (
        <div className="no-active-booking">
          <h3>No Active Booking</h3>
          <p>You don't have any active bookings at the moment.</p>
          <Link to="/user" className="create-booking-btn">
            Create New Booking
          </Link>
        </div>
      );
    }

    return (
      <div className="active-booking-view">
        <h2>Active Booking</h2>
        <div className="active-booking-section">
          <div className="booking-details">
            <div className="status-row">
              <span className="label">Status:</span>
              <span className={`status-badge status-${activeBooking.status.toLowerCase()}`}>
                {activeBooking.status}
              </span>
            </div>
            
            <div className="detail-row">
              <span className="label">Pickup:</span>
              <span>{activeBooking.pickupLocation.address}</span>
            </div>
            
            <div className="detail-row">
              <span className="label">Drop:</span>
              <span>{activeBooking.dropLocation.address}</span>
            </div>
            
            <div className="detail-row">
              <span className="label">Vehicle Type:</span>
              <span>{activeBooking.vehicleType.toUpperCase()}</span>
            </div>
            
            {activeBooking.driver && (
              <div className="driver-info">
                <h4>Driver Details</h4>
                <div className="detail-row">
                  <span className="label">Name:</span>
                  <span>{activeBooking.driver.user.name}</span>
                </div>
                <div className="detail-row">
                  <span className="label">Phone:</span>
                  <span>{activeBooking.driver.user.phone}</span>
                </div>
                <div className="detail-row">
                  <span className="label">Vehicle:</span>
                  <span>{activeBooking.driver.vehicleNumber}</span>
                </div>
                <div className="detail-row">
                  <span className="label">Rating:</span>
                  <span>⭐ {activeBooking.driver.rating.toFixed(1)}</span>
                </div>
              </div>
            )}

            {activeBooking.status !== 'COMPLETED' && 
             activeBooking.status !== 'CANCELLED' && (
              <button 
                className="cancel-button"
                onClick={handleCancelBooking}
              >
                Cancel Booking
              </button>
            )}
          </div>

          {activeBooking.driver && activeBooking.status === 'ACCEPTED' && (
            <div className="chat-section">
              <Chat
                bookingId={activeBooking._id}
                recipientId={activeBooking.driver.user._id}
                recipientName={activeBooking.driver.user.name}
              />
            </div>
          )}
        </div>
      </div>
    );
  };

  return (
    <div className="user-dashboard">
      <Notification userId={user.id} userRole="user" />
      
      <div className="dashboard-sidebar">
        <h3>User Menu</h3>
        <nav className="dashboard-nav">
          <Link 
            to="/user" 
            className={location.pathname === '/user' ? 'active' : ''}
          >
            New Booking
          </Link>
          <Link 
            to="/user/active" 
            className={location.pathname === '/user/active' ? 'active' : ''}
          >
            Active Booking
            {activeBooking && <span className="badge">1</span>}
          </Link>
          <Link 
            to="/user/history" 
            className={location.pathname === '/user/history' ? 'active' : ''}
          >
            Booking History
          </Link>
        </nav>
      </div>

      <div className="dashboard-content">
        <Routes>
          <Route 
            path="/" 
            element={
              activeBooking ? (
                <div className="booking-alert">
                  <p>You already have an active booking. Please complete or cancel it before creating a new one.</p>
                  <Link to="/user/active" className="view-booking-btn">
                    View Active Booking
                  </Link>
                </div>
              ) : (
                <div>
                  <h2>Book a Ride</h2>
                  <BookingForm onBookingCreated={handleBookingCreated} />
                </div>
              )
            } 
          />
          <Route path="/active" element={<ActiveBookingView />} />
          <Route path="/history" element={<UserHistory />} />
        </Routes>
      </div>

      {showRatingModal && (
        <RatingModal
          bookingId={ratingBookingId}
          onSubmit={handleRatingSubmit}
          onClose={() => setShowRatingModal(false)}
        />
      )}
    </div>
  );
};

export default UserDashboard;
