
# Learning Management System - Backend

This directory contains the backend server for the LMS application, built with Node.js, Express, and MongoDB.

## Prerequisites

- Node.js (v14 or later)
- npm
- MongoDB (local or a cloud instance like MongoDB Atlas)

## Getting Started

1.  **Clone the repository** (if you haven't already).

2.  **Navigate to the server directory:**
    ```bash
    cd server
    ```

3.  **Install dependencies:**
    ```bash
    npm install
    ```

4.  **Set up environment variables:**

    Create a `.env` file in this directory and add the following variables. Replace the placeholder values with your actual data.

    ```
    PORT=5000
    MONGO_URI=your_mongodb_connection_string
    JWT_SECRET=your_super_secret_jwt_key
    ```

5.  **Run the server:**

    To start the server in development mode (with hot-reloading via `nodemon`), run:

    ```bash
    npm run dev
    ```

    The API will be running at `http://localhost:5000`.

## API Endpoints

-   **Auth:** `/api/auth` (register, login)
-   **Users:** `/api/users` (Admin CRUD for users)
-   **Courses:** `/api/courses` (Public GET, Admin CUD)
-   **Teacher:** `/api/teachers` (Teacher-specific actions)
-   **Student:** `/api/students` (Student-specific actions)

