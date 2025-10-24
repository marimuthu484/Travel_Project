// Admin dashboard main component
import React, { useState, useEffect } from 'react';
import { Routes, Route, Link, useLocation } from 'react-router-dom';
import PendingDrivers from './PendingDrivers';
import AllBookings from './AllBookings';
import api from '../../services/api';
import './AdminDashboard.css';

const AdminDashboard = () => {
  const [stats, setStats] = useState(null);
  const location = useLocation();

  useEffect(() => {
    loadStats();
  }, []);

  const loadStats = async () => {
    try {
      const response = await api.get('/admin/stats');
      setStats(response.data.stats);
    } catch (error) {
      console.error('Error loading stats:', error);
    }
  };

  return (
    <div className="admin-dashboard">
      <div className="dashboard-sidebar">
        <h3>Admin Menu</h3>
        <nav className="dashboard-nav">
          <Link 
            to="/admin" 
            className={location.pathname === '/admin' ? 'active' : ''}
          >
            Dashboard
          </Link>
          <Link 
            to="/admin/pending-drivers" 
            className={location.pathname === '/admin/pending-drivers' ? 'active' : ''}
          >
            Pending Drivers
          </Link>
          <Link 
            to="/admin/all-bookings" 
            className={location.pathname === '/admin/all-bookings' ? 'active' : ''}
          >
            All Bookings
          </Link>
          <Link 
            to="/admin/users" 
            className={location.pathname === '/admin/users' ? 'active' : ''}
          >
            Users
          </Link>
          <Link 
            to="/admin/drivers" 
            className={location.pathname === '/admin/drivers' ? 'active' : ''}
          >
            Drivers
          </Link>
        </nav>
      </div>

      <div className="dashboard-content">
        <Routes>
          <Route path="/" element={<AdminOverview stats={stats} />} />
          <Route path="/pending-drivers" element={<PendingDrivers onUpdate={loadStats} />} />
          <Route path="/all-bookings" element={<AllBookings />} />
          <Route path="/users" element={<UsersList />} />
          <Route path="/drivers" element={<DriversList />} />
        </Routes>
      </div>
    </div>
  );
};

// Admin Overview Component
const AdminOverview = ({ stats }) => {
  if (!stats) return <div className="loading">Loading...</div>;

  return (
    <div className="admin-overview">
      <h2>Dashboard Overview</h2>
      <div className="stats-grid">
        <div className="stat-card">
          <h3>Total Users</h3>
          <p className="stat-number">{stats.totalUsers}</p>
        </div>
        <div className="stat-card">
          <h3>Total Drivers</h3>
          <p className="stat-number">{stats.totalDrivers}</p>
        </div>
        <div className="stat-card">
          <h3>Pending Drivers</h3>
          <p className="stat-number pending">{stats.pendingDrivers}</p>
        </div>
        <div className="stat-card">
          <h3>Active Bookings</h3>
          <p className="stat-number">{stats.activeBookings}</p>
        </div>
        <div className="stat-card">
          <h3>Completed Bookings</h3>
          <p className="stat-number">{stats.completedBookings}</p>
        </div>
      </div>
    </div>
  );
};

// Users List Component
const UsersList = () => {
  const [users, setUsers] = useState([]);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    loadUsers();
  }, []);

  const loadUsers = async () => {
    try {
      const response = await api.get('/admin/users');
      setUsers(response.data.users);
    } catch (error) {
      console.error('Error loading users:', error);
    } finally {
      setLoading(false);
    }
  };

  if (loading) return <div className="loading">Loading users...</div>;

  return (
    <div className="users-list">
      <h2>Registered Users</h2>
      <table className="data-table">
        <thead>
          <tr>
            <th>Name</th>
            <th>Email</th>
            <th>Phone</th>
            <th>Registered On</th>
            <th>Status</th>
          </tr>
        </thead>
        <tbody>
          {users.map(user => (
            <tr key={user._id}>
              <td>{user.name}</td>
              <td>{user.email}</td>
              <td>{user.phone}</td>
              <td>{new Date(user.createdAt).toLocaleDateString()}</td>
              <td>
                <span className={`status ${user.isActive ? 'active' : 'inactive'}`}>
                  {user.isActive ? 'Active' : 'Inactive'}
                </span>
              </td>
            </tr>
          ))}
        </tbody>
      </table>
    </div>
  );
};

// Drivers List Component
const DriversList = () => {
  const [drivers, setDrivers] = useState([]);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    loadDrivers();
  }, []);

  const loadDrivers = async () => {
    try {
      const response = await api.get('/admin/drivers/approved');
      setDrivers(response.data.drivers);
    } catch (error) {
      console.error('Error loading drivers:', error);
    } finally {
      setLoading(false);
    }
  };

  if (loading) return <div className="loading">Loading drivers...</div>;

  return (
    <div className="drivers-list">
      <h2>Approved Drivers</h2>
      <table className="data-table">
        <thead>
          <tr>
            <th>Name</th>
            <th>Email</th>
            <th>License</th>
            <th>Vehicle Type</th>
            <th>Vehicle Number</th>
            <th>Rating</th>
            <th>Total Trips</th>
          </tr>
        </thead>
        <tbody>
          {drivers.map(driver => (
            <tr key={driver._id}>
              <td>{driver.user.name}</td>
              <td>{driver.user.email}</td>
              <td>{driver.licenseNumber}</td>
              <td>{driver.vehicleType}</td>
              <td>{driver.vehicleNumber}</td>
              <td>⭐ {driver.rating.toFixed(1)}</td>
              <td>{driver.totalTrips}</td>
            </tr>
          ))}
        </tbody>
      </table>
    </div>
  );
};

export default AdminDashboard;
