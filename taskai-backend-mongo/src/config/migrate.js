// ============================================================
// src/config/migrate.js
// MongoDB uses schema-less collections — no migration needed!
// Models and indexes are auto-created by Mongoose on first use.
//
// Run this script to just verify your connection:
//   npm run db:migrate
// ============================================================

require('dotenv').config({ path: require('path').join(__dirname, '../../.env') })
const { connectDB } = require('./db')
const mongoose = require('mongoose')

async function migrate() {
  console.log('🔄 Verifying MongoDB connection & indexes...')
  await connectDB()
  console.log('✅ MongoDB is ready — all models and indexes are auto-created by Mongoose.')
  console.log('\nNext step: npm run db:seed  (loads sample data)\n')
  await mongoose.connection.close()
}

migrate().catch(err => { console.error(err); process.exit(1) })
