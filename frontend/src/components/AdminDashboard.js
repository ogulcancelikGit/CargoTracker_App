import React, { useState, useEffect } from 'react';
import axios from 'axios';
import SystemHealth from './SystemHealth';
import TestRunner from './TestRunner';
import './AdminDashboard.css';

const AdminDashboard = () => {
  const [statistics, setStatistics] = useState(null);
  const [users, setUsers] = useState([]);
  const [shipments, setShipments] = useState([]);
  const [activeTab, setActiveTab] = useState('overview');
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState('');

  const API_URL = process.env.REACT_APP_API_URL || 'http://localhost:5000/api';

  useEffect(() => {
    fetchData();
  }, [activeTab]);

  const fetchData = async () => {
    try {
      setLoading(true);
      const token = localStorage.getItem('token');
      const config = {
        headers: { Authorization: `Bearer ${token}` }
      };

      if (activeTab === 'overview') {
        const res = await axios.get(`${API_URL}/admin/statistics`, config);
        setStatistics(res.data.data);
      } else if (activeTab === 'users') {
        const res = await axios.get(`${API_URL}/admin/users`, config);
        setUsers(res.data.data);
      } else if (activeTab === 'shipments') {
        const res = await axios.get(`${API_URL}/admin/shipments`, config);
        setShipments(res.data.data);
      }

      setLoading(false);
    } catch (err) {
      console.error('Fetch error:', err);
      setError(err.response?.data?.message || 'Failed to load data');
      setLoading(false);
    }
  };

  const handleDeleteUser = async (userId) => {
    if (!window.confirm('Are you sure you want to delete this user?')) return;

    try {
      const token = localStorage.getItem('token');
      await axios.delete(`${API_URL}/admin/users/${userId}`, {
        headers: { Authorization: `Bearer ${token}` }
      });
      alert('User deleted successfully');
      fetchData();
    } catch (err) {
      alert(err.response?.data?.message || 'Failed to delete user');
    }
  };

  if (loading) {
    return (
      <div className="admin-dashboard">
        <div className="loading">Loading...</div>
      </div>
    );
  }

  return (
    <div className="admin-dashboard">
      <div className="admin-header">
        <h1>🔐 Admin Dashboard</h1>
        <p>System Management & Analytics</p>
      </div>

      <div className="admin-tabs">
        <button
          className={`tab ${activeTab === 'overview' ? 'active' : ''}`}
          onClick={() => setActiveTab('overview')}
        >
          📊 Overview
        </button>
        <button
          className={`tab ${activeTab === 'users' ? 'active' : ''}`}
          onClick={() => setActiveTab('users')}
        >
          👥 Users
        </button>
        <button
          className={`tab ${activeTab === 'shipments' ? 'active' : ''}`}
          onClick={() => setActiveTab('shipments')}
        >
          📦 All Shipments
        </button>
        <button
          className={`tab ${activeTab === 'health' ? 'active' : ''}`}
          onClick={() => setActiveTab('health')}
        >
          🏥 System Health
        </button>
        <button
          className={`tab ${activeTab === 'tests' ? 'active' : ''}`}
          onClick={() => setActiveTab('tests')}
        >
          🧪 Tests
        </button>
      </div>

      {error && <div className="error-message">{error}</div>}

      {activeTab === 'overview' && statistics && (
        <div className="overview-section">
          <div className="stats-grid">
            <div className="stat-card">
              <div className="stat-icon">👥</div>
              <div className="stat-content">
                <h3>{statistics.totalUsers}</h3>
                <p>Total Users</p>
              </div>
            </div>

            <div className="stat-card">
              <div className="stat-icon">📦</div>
              <div className="stat-content">
                <h3>{statistics.totalShipments}</h3>
                <p>Total Shipments</p>
              </div>
            </div>

            <div className="stat-card">
              <div className="stat-icon">🚚</div>
              <div className="stat-content">
                <h3>{statistics.topCarriers?.length || 0}</h3>
                <p>Active Carriers</p>
              </div>
            </div>

            <div className="stat-card">
              <div className="stat-icon">📈</div>
              <div className="stat-content">
                <h3>{statistics.byStatus?.length || 0}</h3>
                <p>Status Types</p>
              </div>
            </div>
          </div>

          <div className="charts-grid">
            <div className="chart-card">
              <h3>📊 Shipments by Status</h3>
              <div className="status-list">
                {statistics.byStatus?.map((item, idx) => (
                  <div key={idx} className="status-item">
                    <span className="status-name">{item.status || 'Unknown'}</span>
                    <span className="status-count">{item.count}</span>
                  </div>
                ))}
              </div>
            </div>

            <div className="chart-card">
              <h3>🚚 Top Carriers</h3>
              <div className="carrier-list">
                {statistics.topCarriers?.map((item, idx) => (
                  <div key={idx} className="carrier-item">
                    <span className="carrier-name">{item.carrier?.toUpperCase()}</span>
                    <span className="carrier-count">{item.count} shipments</span>
                  </div>
                ))}
              </div>
            </div>
          </div>
        </div>
      )}

      {activeTab === 'users' && (
        <div className="users-section">
          <h2>All Users ({users.length})</h2>
          <div className="table-container">
            <table className="admin-table">
              <thead>
                <tr>
                  <th>ID</th>
                  <th>Name</th>
                  <th>Email</th>
                  <th>Role</th>
                  <th>Created</th>
                  <th>Actions</th>
                </tr>
              </thead>
              <tbody>
                {users.map(user => (
                  <tr key={user.id}>
                    <td>{user.id}</td>
                    <td>{user.name}</td>
                    <td>{user.email}</td>
                    <td>
                      <span className={`role-badge ${user.role}`}>
                        {user.role === 'admin' ? '🔐 Admin' : '👤 User'}
                      </span>
                    </td>
                    <td>{new Date(user.created_at).toLocaleDateString()}</td>
                    <td>
                      {user.role !== 'admin' && (
                        <button
                          className="delete-btn"
                          onClick={() => handleDeleteUser(user.id)}
                        >
                          🗑️ Delete
                        </button>
                      )}
                    </td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        </div>
      )}

      {activeTab === 'shipments' && (
        <div className="shipments-section">
          <h2>All Shipments ({shipments.length})</h2>
          <div className="table-container">
            <table className="admin-table">
              <thead>
                <tr>
                  <th>ID</th>
                  <th>Tracking Number</th>
                  <th>Carrier</th>
                  <th>Status</th>
                  <th>User</th>
                  <th>Created</th>
                </tr>
              </thead>
              <tbody>
                {shipments.map(shipment => (
                  <tr key={shipment.id}>
                    <td>{shipment.id}</td>
                    <td className="tracking-number">{shipment.tracking_number}</td>
                    <td>{shipment.carrier?.toUpperCase()}</td>
                    <td>
                      <span className={`status-badge ${shipment.status}`}>
                        {shipment.status}
                      </span>
                    </td>
                    <td>{shipment.user_email}</td>
                    <td>{new Date(shipment.created_at).toLocaleDateString()}</td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        </div>
      )}

      {/* HEALTH TAB */}
      {activeTab === 'health' && <SystemHealth />}

      {/* TESTS TAB */}
      {activeTab === 'tests' && <TestRunner />}
    </div>
  );
};

export default AdminDashboard;
