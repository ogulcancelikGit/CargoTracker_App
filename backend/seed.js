/**
 * Database Seed Script
 * Creates default admin user
 * 
 * Usage: node seed.js
 */

require('dotenv').config();
const pool = require('./config/database');
const bcrypt = require('bcrypt');

const ADMIN_EMAIL = 'admin@cargotracker.com';
const ADMIN_PASSWORD = 'Admin123!';
const ADMIN_NAME = 'Admin User';

async function seedAdminUser() {
  try {
    console.log('🌱 Starting database seed...');
    
    // Check if admin already exists
    const existing = await pool.query(
      'SELECT id, email FROM users WHERE email = $1',
      [ADMIN_EMAIL]
    );
    
    if (existing.rows.length > 0) {
      console.log('⚠️  Admin user already exists:', ADMIN_EMAIL);
      
      // Update role to admin if not already
      await pool.query(
        'UPDATE users SET role = $1 WHERE email = $2',
        ['admin', ADMIN_EMAIL]
      );
      console.log('✅ Updated role to admin');
      
    } else {
      // Create new admin user
      console.log('📝 Creating admin user...');
      
      const hashedPassword = await bcrypt.hash(ADMIN_PASSWORD, 10);
      
      const result = await pool.query(
        `INSERT INTO users (email, password, name, role, created_at)
         VALUES ($1, $2, $3, $4, NOW())
         RETURNING id, email, name, role`,
        [ADMIN_EMAIL, hashedPassword, ADMIN_NAME, 'admin']
      );
      
      console.log('✅ Admin user created successfully!');
      console.log('📧 Email:', result.rows[0].email);
      console.log('👤 Name:', result.rows[0].name);
      console.log('🔑 Role:', result.rows[0].role);
    }
    
    // Display all users
    console.log('\n📊 Current users:');
    const allUsers = await pool.query(
      'SELECT id, email, name, role, created_at FROM users ORDER BY id'
    );
    console.table(allUsers.rows);
    
    console.log('\n✅ Seed completed successfully!');
    console.log('\n🔐 Admin Credentials:');
    console.log('   Email:', ADMIN_EMAIL);
    console.log('   Password:', ADMIN_PASSWORD);
    console.log('\n⚠️  Change this password after first login!');
    
    process.exit(0);
    
  } catch (error) {
    console.error('❌ Seed failed:', error);
    process.exit(1);
  }
}

// Run seed
seedAdminUser();
