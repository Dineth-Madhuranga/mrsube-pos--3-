# Mr.Sube Fashion POS Backend

This is the backend server for the Mr.Sube Fashion POS system.

## Setup Instructions

1. Make sure you have MySQL installed and running.

2. Create a database named `mrsube_fashion`:
   \`\`\`sql
   CREATE DATABASE mrsube_fashion;
   \`\`\`

3. Set up environment variables in a `.env` file:
   \`\`\`
   DB_HOST=localhost
   DB_USER=root
   DB_PASSWORD=your_password
   DB_NAME=mrsube_fashion
   JWT_SECRET=your_secret_key
   PORT=5000
   \`\`\`

4. Install dependencies:
   \`\`\`
   npm install
   \`\`\`

5. Run the database setup script:
   \`\`\`
   node database.sql
   \`\`\`

6. Check the database setup:
   \`\`\`
   node check-database.js
   \`\`\`

7. Create an admin user:
   \`\`\`
   node create-admin.js
   \`\`\`

8. Start the server:
   \`\`\`
   npm start
   \`\`\`

## Default Admin Credentials

After running the create-admin.js script, you can log in with:
- Email: admin@mrsube.com
- Password: password123

## API Endpoints

The API documentation is available at `/api/routes` when the server is running.
