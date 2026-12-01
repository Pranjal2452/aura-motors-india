/**
 * Automated Database Initialization & Seeder Script
 * Run with: npm run init-db
 * Creates database, tables, triggers, views, and populates realistic seed data
 * with live bcrypt-hashed credentials.
 */
const mysql = require('mysql2/promise');
const bcrypt = require('bcryptjs');
const fs = require('fs');
const path = require('path');
require('dotenv').config({ path: path.join(__dirname, '..', '.env') });

async function initDatabase() {
  console.log('--- Initializing Online Car Rental Database ---');

  const dbConfig = {
    host: process.env.DB_HOST || '127.0.0.1',
    port: parseInt(process.env.DB_PORT || '3306', 10),
    user: process.env.DB_USER || 'root',
    password: process.env.DB_PASSWORD || '',
    multipleStatements: true
  };

  let connection;
  try {
    console.log(`[1/4] Connecting to MySQL server at ${dbConfig.host}:${dbConfig.port}...`);
    connection = await mysql.createConnection(dbConfig);
    console.log('✓ Connected to MySQL server.');

    // 1. Create database if not exists
    const dbName = process.env.DB_NAME || 'car_rental_db';
    console.log(`[2/4] Ensuring database "${dbName}" exists...`);
    await connection.query(`CREATE DATABASE IF NOT EXISTS \`${dbName}\` CHARACTER SET utf8mb4 COLLATE utf8mb4_unicode_ci;`);
    await connection.query(`USE \`${dbName}\`;`);
    console.log(`✓ Using database "${dbName}".`);

    // 2. Read and execute schema.sql
    console.log('[3/4] Applying schema.sql (tables, constraints, triggers, views)...');
    const schemaPath = path.join(__dirname, '..', '..', 'database', 'schema.sql');
    let schemaSql = fs.readFileSync(schemaPath, 'utf8');

    // Remove DELIMITER keywords for mysql2 driver compatibility
    schemaSql = schemaSql.replace(/DELIMITER \/\/([\s\S]*?)DELIMITER ;/g, (match, p1) => {
      return p1.replace(/\/\//g, ';');
    });

    await connection.query(schemaSql);
    console.log('✓ Database schema, triggers, and analytical views created successfully.');

    // 3. Read and execute seed.sql with live bcrypt hashes
    console.log('[4/4] Generating secure bcrypt password hashes and populating seed data...');
    const adminHash = await bcrypt.hash('Admin@123', 10);
    const customerHash = await bcrypt.hash('Customer@123', 10);

    const seedPath = path.join(__dirname, '..', '..', 'database', 'seed.sql');
    let seedSql = fs.readFileSync(seedPath, 'utf8');

    // Inject genuine computed hashes into seed SQL
    seedSql = seedSql.replace(/\$2a\$10\$wT0lV7s9bZ0P9t1y\.qWzueE07c0q1f8Xb1V5Z0M7j6O4q0k1a2b3c/g, adminHash);
    seedSql = seedSql.replace(/\$2a\$10\$e8N8K1k7g1X2j3h4l5m6n7o8p9q0r1s2t3u4v5w6x7y8z9a0b1c2d/g, customerHash);

    await connection.query(seedSql);
    console.log('✓ Realistic seed data (categories, 16 cars, test users, bookings, reviews) inserted.');

    console.log('\n=============================================================');
    console.log('  DATABASE INITIALIZATION COMPLETE!');
    console.log('=============================================================');
    console.log('  Admin Account:');
    console.log('    Email:    admin@carrental.com');
    console.log('    Password: Admin@123');
    console.log('  Customer Account:');
    console.log('    Email:    alex.morgan@gmail.com');
    console.log('    Password: Customer@123');
    console.log('=============================================================\n');

    process.exit(0);
  } catch (error) {
    console.error('\n❌ Database initialization error:');
    console.error(error.message);
    if (error.code === 'ECONNREFUSED') {
      console.error('\nPlease verify that your MySQL server is running and accessible.');
      console.error(`Host: ${dbConfig.host}, Port: ${dbConfig.port}, User: ${dbConfig.user}`);
    }
    process.exit(1);
  } finally {
    if (connection) {
      await connection.end();
    }
  }
}

initDatabase();
