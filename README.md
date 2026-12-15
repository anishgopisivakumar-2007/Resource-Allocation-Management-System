Resource Allocation Management System

About the Project

The Resource Allocation Management System (RAMS) is a web application developed for the T.I.M.E. Full Stack Development assignment (FSD-01).
The main idea behind this project is to make it easier to manage shared resources. Instead of handling resource requests manually, users can check which resources are available and submit requests through the application. An administrator can then review those requests and decide whether to approve or reject them.
The application has two roles: USER and ADMIN. Each role has its own dashboard and set of permissions.

Technologies Used

**Backend**
- Node.js
- Express.js
- MongoDB
- Mongoose
- JWT
- bcryptjs

**Frontend**
- React.js
- Vite
- JavaScript
- CSS
- Axios
- React Router DOM

**Other Tools**
- Git and GitHub
- Postman
- MongoDB Compass
- Render

What Can the Application Do?
User

A registered user can:
- Create an account and log in.
- View the resources currently available.
- Send a request to use a resource.
- Check whether a request is pending, approved or rejected.
- View their active allocations.

Admin

An administrator can:
- Log in to the admin dashboard.
- Add new resources.
- Update resource details or remove resources.
- View requests submitted by users.
- Approve or reject requests.
- Check the current allocation status of resources.

How Resource Allocation Works

The application follows a simple request and approval process.
1. A user logs in and checks the available resources.
2. The user selects a resource and submits a request with its purpose.
3. The request is saved in the database with a pending status.
4. The administrator views the request from the admin dashboard.
5. The administrator either approves or rejects it.
6. If approved, the resource status changes to allocated.
7. The user can view the updated request and allocation status.

One important rule is followed throughout the process: **the same resource cannot be allocated to more than one user at a time.**
Before approving a request, the backend checks whether the resource is still available.

Authentication and Security

Authentication is handled using JSON Web Tokens (JWT).
The application also includes:
- Password hashing with bcryptjs.
- HTTP-only cookies for storing authentication tokens.
- Middleware to protect routes that require login.
- Role checks to restrict admin operations.
- Environment variables for sensitive configuration.
- CORS configuration to allow requests from the frontend.
Both the backend APIs and frontend dashboards follow the USER and ADMIN role permissions.

API Routes

The backend is organised into three main API route groups.
| Route | Description |
|---|---|
| `/api/auth` | Handles registration, login and logout |
| `/api/resources` | Handles resource operations and availability |
| `/api/allocations` | Handles allocation requests and their management |
The API uses HTTP methods such as GET, POST, PUT and DELETE depending on the operation.
Protected routes require valid authentication, and admin-only operations require the appropriate role.

Database

MongoDB is used to store the application data. Mongoose is used to define the models and interact with the database.
The main collections are:
**1. USERS**

Stores registered users and administrator accounts. It includes user details, email, hashed password, role and account status.

**2. RESOURCES**

Stores the resources added by administrators. It includes resource details, type, capacity, description, availability status and creator information.

**3. ALLOCATION_REQUESTS**

Stores requests submitted by users. It keeps track of the requested resource, requesting user, purpose, request status and administrator review details.

The application also uses supporting collections:
- **ALLOCATIONS:** Keeps track of active and released allocations.
- **AUDITLOGS:** Stores audit-related records.
- **REVOKEDTOKENS:** Keeps track of revoked authentication tokens.
Resource availability and request status are retrieved from MongoDB rather than being maintained using hardcoded values.

Project Structure
The backend repository contains the following main folders and files:
```text
backend/
│
├── config/
│
├── controllers/
│
├── middleware/
│
├── models/
│
├── routes/
│
├── .env
├── .gitignore
├── package.json
├── package-lock.json
└── server.js
```
- `config/` – Database connection configuration.
- `controllers/` – Contains the logic for handling application requests.
- `middleware/` – Handles authentication and authorization.
- `models/` – Contains the Mongoose database models.
- `routes/` – Defines the backend API routes.
- `server.js` – Sets up and starts the Express server.
Running the Backend Locally
Follow these steps to run the backend on your system.

Requirements

Make sure you have the following installed:
- Node.js
- npm
- MongoDB or a MongoDB Atlas account
- Git
Step 1: Clone the Repository

```bash
git clone https://github.com/anishgopisivakumar-2007/resource-allocation-management-system-backend.git
```

Step 2: Open the Project

```bash
cd resource-allocation-management-system-backend
```

Step 3: Install Dependencies

```bash
npm install
```

Step 4: Configure Environment Variables

Create a `.env` file in the project root and add the required configuration.

```env
PORT=3000
MONGO_URI=your_mongodb_connection_string
JWT_SECRET=your_jwt_secret
CLIENT_URL=http://localhost:5173
NODE_ENV=development
```
Replace the example values with your own configuration. The environment variable names must match those used in the backend code.

Step 5: Start the Server

```bash
npm run dev
```
Once the server starts successfully, the backend will be available at:
```text
http://localhost:3000
```
The API base URL is:
```text
http://localhost:3000/api
```
Deployment

The backend is deployed separately using Render.

- **Backend:** [Add Render deployment URL]
- **Frontend:** [Add live frontend URL]
The deployed backend uses environment variables for its configuration and connects to the MongoDB database.

Assignment Details

- **Assignment:** FSD-01
- **Project:** Resource Allocation Management System
- **Organisation:** T.I.M.E. – Triumphant Institute of Management Education Pvt. Ltd.
- **Programme:** Full Stack Development – Placement Training Programme
This project was developed as part of the placement training assignment, with the focus on implementing authentication, role-based access, resource management and database-backed allocation requests.
