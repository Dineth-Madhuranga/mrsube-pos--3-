const mysql = require("mysql2/promise")
const dotenv = require("dotenv")

// Load environment variables
dotenv.config()

async function checkDatabase() {
  // Database connection
  const pool = mysql.createPool({
    host: process.env.DB_HOST || "localhost",
    user: process.env.DB_USER || "root",
    password: process.env.DB_PASSWORD || "",
    database: process.env.DB_NAME || "mrsube_fashion",
    waitForConnections: true,
    connectionLimit: 10,
    queueLimit: 0,
  })

  try {
    console.log("Checking database connection...")

    // Test connection
    await pool.query("SELECT 1")
    console.log("Database connection successful!")

    // Check if users table exists
    const [tables] = await pool.query(
      `
      SELECT TABLE_NAME 
      FROM information_schema.TABLES 
      WHERE TABLE_SCHEMA = ? 
      AND TABLE_NAME = 'users'
    `,
      [process.env.DB_NAME || "mrsube_fashion"],
    )

    if (tables.length === 0) {
      console.error("ERROR: Users table does not exist!")
      console.log("Please run the database.sql script to create the necessary tables.")
    } else {
      console.log("Users table exists.")

      // Check if there are any users
      const [users] = await pool.query("SELECT COUNT(*) as count FROM users")
      console.log(`Total users in database: ${users[0].count}`)

      if (users[0].count === 0) {
        console.log("No users found. Please run create-admin.js to create an admin user.")
      }
    }
  } catch (error) {
    console.error("Database check failed:", error)
  } finally {
    // Close the pool
    await pool.end()
  }
}

// Run the function
checkDatabase()
