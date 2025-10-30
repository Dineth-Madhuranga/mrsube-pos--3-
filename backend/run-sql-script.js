const mysql = require("mysql2/promise")
const fs = require("fs")
const dotenv = require("dotenv")
const path = require("path")

// Load environment variables
dotenv.config()

async function runSqlScript() {
  console.log("Starting SQL script execution...")

  // Create connection
  const connection = await mysql.createConnection({
    host: process.env.DB_HOST || "localhost",
    user: process.env.DB_USER || "root",
    password: process.env.DB_PASSWORD || "",
    database: process.env.DB_NAME || "mrsube_fashion",
    multipleStatements: true, // Important for running multiple SQL statements
  })

  try {
    // Read the SQL file
    const scriptPath = path.join(__dirname, "add-status-column.sql")
    const sqlScript = fs.readFileSync(scriptPath, "utf8")

    console.log("SQL script loaded successfully")
    console.log("Executing SQL commands...")

    // Execute the SQL script
    const [results] = await connection.query(sqlScript)

    console.log("SQL script executed successfully!")
    console.log("Status column has been added to the products table.")
    console.log("All existing products have been marked as active.")

    return results
  } catch (error) {
    console.error("Error executing SQL script:", error.message)
    if (error.message.includes("Duplicate column name")) {
      console.log("Status column already exists. No changes needed.")
    }
  } finally {
    await connection.end()
    console.log("Database connection closed")
  }
}

// Run the script
runSqlScript()
