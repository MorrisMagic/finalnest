# Dashboard Setup Instructions

## Overview
This dashboard allows admin users to approve or reject property listings before they appear on the frontend.

## Admin Credentials
- **Email:** `admin`
- **Password:** `admin`

## Setup Steps

### 1. Initialize Admin User
Before using the dashboard, you need to initialize the admin user in the database. Run this command after starting the server:

```bash
curl -X POST http://localhost:5000/api/admin/init-admin
```

Or use Postman/Thunder Client to make a POST request to `http://localhost:5000/api/admin/init-admin`

### 2. Install Dashboard Dependencies
```bash
cd dashboard
npm install
```

### 3. Start the Dashboard
The dashboard runs on port 3001 by default (to avoid conflict with the frontend on port 3000).

```bash
cd dashboard
PORT=3001 npm start
```

Or on Windows PowerShell:
```powershell
cd dashboard
$env:PORT=3001; npm start
```

Or on Windows CMD:
```cmd
cd dashboard
set PORT=3001 && npm start
```

### 4. Access the Dashboard
Open your browser and navigate to: `http://localhost:3001`

Login with:
- Email: `admin`
- Password: `admin`

## Features

### Pending Properties Tab
- View all properties waiting for approval
- Approve properties to make them visible on the frontend
- Reject properties to delete them

### All Properties Tab
- View all properties (both approved and pending)
- Delete approved properties if needed

## How It Works

1. When a user creates a property on the frontend, it's saved with `isApproved: false`
2. The property won't appear on the frontend until approved by an admin
3. Admin logs into the dashboard and can approve/reject properties
4. Once approved, the property becomes visible on the frontend

## API Endpoints

- `POST /api/admin/init-admin` - Initialize admin user
- `POST /api/admin/login` - Admin login
- `GET /api/admin/pending-properties` - Get pending properties (admin only)
- `GET /api/admin/all-properties` - Get all properties (admin only)
- `PUT /api/admin/approve-property/:id` - Approve a property (admin only)
- `PUT /api/admin/reject-property/:id` - Reject/delete a property (admin only)
- `GET /api/admin/me` - Get current admin info (admin only)

