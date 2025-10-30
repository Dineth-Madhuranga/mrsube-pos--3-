const mysql = require("mysql2/promise")
const bcrypt = require("bcryptjs")
const dotenv = require("dotenv")

// Load environment variables
dotenv.config()

async function createAdminUser() {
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
    console.log("Checking for existing admin user...")

    // Check if admin user exists
    const [existingUsers] = await pool.query("SELECT * FROM users WHERE email = 'admin@mrsube.com'")

    if (existingUsers.length > 0) {
      console.log("Admin user already exists.")
      return
    }

    console.log("Creating admin user...")

    // Hash password
    const salt = await bcrypt.genSalt(10)
    const hashedPassword = await bcrypt.hash("password123", salt)

    // Insert admin user
    await pool.query("INSERT INTO users (name, email, role, password) VALUES (?, ?, ?, ?)", [
      "Admin User",
      "admin@mrsube.com",
      "admin",
      hashedPassword,
    ])

    console.log("Admin user created successfully!")
    console.log("Email: admin@mrsube.com")
    console.log("Password: password123")
  } catch (error) {
    console.error("Error creating admin user:", error)
  } finally {
    // Close the pool
    await pool.end()
  }
}

// Run the function
createAdminUser()
