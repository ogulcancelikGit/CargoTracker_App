import React, { useState, useEffect } from 'react';
import axios from 'axios';
import './SystemHealth.css';

const SystemHealth = () => {
  const [health, setHealth] = useState(null);
  const [stats, setStats] = useState(null);
  const [loading, setLoading] = useState(true);
  const [lastUpdate, setLastUpdate] = useState(new Date());
  const [autoRefresh, setAutoRefresh] = useState(true);

  const API_URL = process.env.REACT_APP_API_URL || 'http://localhost:5000/api';

  useEffect(() => {
    fetchHealth();
    
    // Auto refresh every 5 seconds
    let interval;
    if (autoRefresh) {
      interval = setInterval(() => {
        fetchHealth();
      }, 5000);
    }
    
    return () => {
      if (interval) clearInterval(interval);
    };
  }, [autoRefresh]);

  const fetchHealth = async () => {
    try {
      const token = localStorage.getItem('token');
      const config = {
        headers: { Authorization: `Bearer ${token}` }
      };

      const [healthRes, statsRes] = await Promise.all([
        axios.get(`${API_URL}/health/detailed`, config),
        axios.get(`${API_URL}/health/statistics`, config)
      ]);

      setHealth(healthRes.data);
      setStats(statsRes.data.data);
      setLastUpdate(new Date());
      setLoading(false);
    } catch (err) {
      console.error('Health check error:', err);
      setLoading(false);
    }
  };

  if (loading) {
    return (
      <div className="system-health">
        <div className="loading">Loading health data...</div>
      </div>
    );
  }

  if (!health) {
    return (
      <div className="system-health">
        <div className="error">Failed to load health data</div>
      </div>
    );
  }

  const getStatusColor = (status) => {
    if (status === 'online' || status === 'connected') return 'success';
    if (status === 'warning') return 'warning';
    return 'error';
  };

  const getMemoryColor = (percent) => {
    const num = parseFloat(percent);
    if (num < 60) return 'success';
    if (num < 80) return 'warning';
    return 'error';
  };

  return (
    <div className="system-health">
      <div className="health-header">
        <div>
          <h2>🏥 System Health Monitor</h2>
          <p className="last-update">
            Last updated: {lastUpdate.toLocaleTimeString()}
          </p>
        </div>
        <div className="controls">
          <label className="auto-refresh-toggle">
            <input
              type="checkbox"
              checked={autoRefresh}
              onChange={(e) => setAutoRefresh(e.target.checked)}
            />
            <span>Auto Refresh (5s)</span>
          </label>
          <button onClick={fetchHealth} className="refresh-btn">
            🔄 Refresh
          </button>
        </div>
      </div>

      {/* Status Cards */}
      <div className="status-grid">
        <div className="status-card">
          <div className={`status-indicator ${getStatusColor(health.status)}`}>
            {health.status === 'online' ? '✅' : '❌'}
          </div>
          <div className="status-content">
            <h3>API Status</h3>
            <p className="status-value">{health.status.toUpperCase()}</p>
            <p className="status-detail">Environment: {health.environment.nodeEnv}</p>
          </div>
        </div>

        <div className="status-card">
          <div className={`status-indicator ${getStatusColor(health.database.status)}`}>
            {health.database.connected ? '✅' : '❌'}
          </div>
          <div className="status-content">
            <h3>Database</h3>
            <p className="status-value">{health.database.status.toUpperCase()}</p>
            <p className="status-detail">Latency: {health.database.latency}</p>
          </div>
        </div>

        <div className="status-card">
          <div className="status-indicator success">⏱️</div>
          <div className="status-content">
            <h3>Uptime</h3>
            <p className="status-value">{health.uptime.formatted}</p>
            <p className="status-detail">{health.uptime.seconds} seconds</p>
          </div>
        </div>

        <div className="status-card">
          <div className={`status-indicator ${getMemoryColor(health.memory.usagePercent)}`}>
            💾
          </div>
          <div className="status-content">
            <h3>Memory</h3>
            <p className="status-value">{health.memory.usagePercent}</p>
            <p className="status-detail">{health.memory.used} / {health.memory.total}</p>
          </div>
        </div>
      </div>

      {/* Detailed Information */}
      <div className="details-grid">
        {/* System Info */}
        <div className="detail-card">
          <h3>💻 System Information</h3>
          <div className="detail-list">
            <div className="detail-item">
              <span className="detail-label">Platform:</span>
              <span className="detail-value">{health.system.platform}</span>
            </div>
            <div className="detail-item">
              <span className="detail-label">Architecture:</span>
              <span className="detail-value">{health.system.arch}</span>
            </div>
            <div className="detail-item">
              <span className="detail-label">CPU Cores:</span>
              <span className="detail-value">{health.system.cpuCount}</span>
            </div>
            <div className="detail-item">
              <span className="detail-label">Node Version:</span>
              <span className="detail-value">{health.system.nodeVersion}</span>
            </div>
          </div>
        </div>

        {/* Process Info */}
        <div className="detail-card">
          <h3>⚙️ Process Information</h3>
          <div className="detail-list">
            <div className="detail-item">
              <span className="detail-label">Heap Used:</span>
              <span className="detail-value">{health.process.heapUsed}</span>
            </div>
            <div className="detail-item">
              <span className="detail-label">Heap Total:</span>
              <span className="detail-value">{health.process.heapTotal}</span>
            </div>
            <div className="detail-item">
              <span className="detail-label">External:</span>
              <span className="detail-value">{health.process.external}</span>
            </div>
            <div className="detail-item">
              <span className="detail-label">Process Uptime:</span>
              <span className="detail-value">{health.process.uptime}</span>
            </div>
          </div>
        </div>

        {/* Environment */}
        <div className="detail-card">
          <h3>🌍 Environment</h3>
          <div className="detail-list">
            <div className="detail-item">
              <span className="detail-label">Node Env:</span>
              <span className="detail-value">{health.environment.nodeEnv}</span>
            </div>
            <div className="detail-item">
              <span className="detail-label">Mock Data:</span>
              <span className="detail-value">
                {health.environment.mockData ? '✅ Enabled' : '❌ Disabled'}
              </span>
            </div>
            <div className="detail-item">
              <span className="detail-label">Port:</span>
              <span className="detail-value">{health.environment.port}</span>
            </div>
          </div>
        </div>

        {/* Statistics */}
        {stats && (
          <div className="detail-card">
            <h3>📊 Database Statistics</h3>
            <div className="detail-list">
              <div className="detail-item">
                <span className="detail-label">Total Users:</span>
                <span className="detail-value">{stats.totalUsers}</span>
              </div>
              <div className="detail-item">
                <span className="detail-label">Total Shipments:</span>
                <span className="detail-value">{stats.totalShipments}</span>
              </div>
              <div className="detail-item">
                <span className="detail-label">New Users (24h):</span>
                <span className="detail-value">{stats.last24Hours.newUsers}</span>
              </div>
              <div className="detail-item">
                <span className="detail-label">New Shipments (24h):</span>
                <span className="detail-value">{stats.last24Hours.newShipments}</span>
              </div>
            </div>
          </div>
        )}
      </div>
    </div>
  );
};

export default SystemHealth;
