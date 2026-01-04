/**
 * Health Controller
 * System health monitoring endpoints
 */

const pool = require('../config/database');
const os = require('os');

// Startup time
const startTime = Date.now();

// Get basic health status
exports.getBasicHealth = async (req, res) => {
  try {
    const uptime = Date.now() - startTime;
    
    res.json({
      success: true,
      status: 'online',
      timestamp: new Date().toISOString(),
      uptime: uptime,
      environment: process.env.NODE_ENV || 'development'
    });
  } catch (error) {
    res.status(500).json({
      success: false,
      status: 'error',
      message: error.message
    });
  }
};

// Get detailed system health
exports.getDetailedHealth = async (req, res) => {
  try {
    const uptime = Date.now() - startTime;
    
    // Database check
    let dbStatus = 'disconnected';
    let dbLatency = 0;
    try {
      const dbStart = Date.now();
      await pool.query('SELECT 1');
      dbLatency = Date.now() - dbStart;
      dbStatus = 'connected';
    } catch (err) {
      console.error('Database health check failed:', err);
    }
    
    // Memory info
    const totalMemory = os.totalmem();
    const freeMemory = os.freemem();
    const usedMemory = totalMemory - freeMemory;
    const memoryUsagePercent = ((usedMemory / totalMemory) * 100).toFixed(2);
    
    // System info
    const cpuCount = os.cpus().length;
    const platform = os.platform();
    const nodeVersion = process.version;
    
    // Process info
    const processMemory = process.memoryUsage();
    const processUptime = process.uptime();
    
    res.json({
      success: true,
      status: 'online',
      timestamp: new Date().toISOString(),
      
      // Uptime
      uptime: {
        milliseconds: uptime,
        seconds: Math.floor(uptime / 1000),
        formatted: formatUptime(uptime)
      },
      
      // Database
      database: {
        status: dbStatus,
        latency: `${dbLatency}ms`,
        connected: dbStatus === 'connected'
      },
      
      // Memory
      memory: {
        total: `${(totalMemory / 1024 / 1024 / 1024).toFixed(2)} GB`,
        used: `${(usedMemory / 1024 / 1024 / 1024).toFixed(2)} GB`,
        free: `${(freeMemory / 1024 / 1024 / 1024).toFixed(2)} GB`,
        usagePercent: `${memoryUsagePercent}%`
      },
      
      // Process
      process: {
        heapUsed: `${(processMemory.heapUsed / 1024 / 1024).toFixed(2)} MB`,
        heapTotal: `${(processMemory.heapTotal / 1024 / 1024).toFixed(2)} MB`,
        external: `${(processMemory.external / 1024 / 1024).toFixed(2)} MB`,
        uptime: `${processUptime.toFixed(0)}s`
      },
      
      // System
      system: {
        platform,
        cpuCount,
        nodeVersion,
        arch: os.arch()
      },
      
      // Environment
      environment: {
        nodeEnv: process.env.NODE_ENV || 'development',
        mockData: process.env.USE_MOCK_DATA === 'true',
        port: process.env.PORT || 5000
      }
    });
  } catch (error) {
    console.error('Health check error:', error);
    res.status(500).json({
      success: false,
      status: 'error',
      message: error.message
    });
  }
};

// Get system statistics
exports.getStatistics = async (req, res) => {
  try {
    // User count
    const usersResult = await pool.query('SELECT COUNT(*) as count FROM users');
    const totalUsers = parseInt(usersResult.rows[0].count);
    
    // Shipment count
    const shipmentsResult = await pool.query('SELECT COUNT(*) as count FROM shipments');
    const totalShipments = parseInt(shipmentsResult.rows[0].count);
    
    // Recent activity (last 24 hours)
    const recentShipmentsResult = await pool.query(
      `SELECT COUNT(*) as count FROM shipments 
       WHERE created_at >= NOW() - INTERVAL '24 hours'`
    );
    const recentShipments = parseInt(recentShipmentsResult.rows[0].count);
    
    const recentUsersResult = await pool.query(
      `SELECT COUNT(*) as count FROM users 
       WHERE created_at >= NOW() - INTERVAL '24 hours'`
    );
    const recentUsers = parseInt(recentUsersResult.rows[0].count);
    
    res.json({
      success: true,
      data: {
        totalUsers,
        totalShipments,
        last24Hours: {
          newUsers: recentUsers,
          newShipments: recentShipments
        }
      }
    });
  } catch (error) {
    console.error('Statistics error:', error);
    res.status(500).json({
      success: false,
      message: 'Failed to fetch statistics',
      error: error.message
    });
  }
};

// Format uptime to human readable
function formatUptime(ms) {
  const seconds = Math.floor(ms / 1000);
  const minutes = Math.floor(seconds / 60);
  const hours = Math.floor(minutes / 60);
  const days = Math.floor(hours / 24);
  
  if (days > 0) {
    return `${days}d ${hours % 24}h ${minutes % 60}m`;
  } else if (hours > 0) {
    return `${hours}h ${minutes % 60}m`;
  } else if (minutes > 0) {
    return `${minutes}m ${seconds % 60}s`;
  } else {
    return `${seconds}s`;
  }
}

module.exports = exports;
