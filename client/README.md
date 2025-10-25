# Learning Management System - Frontend

This directory contains the frontend client for the LMS application, built with React, Vite, and Tailwind CSS.

## Prerequisites

- Node.js (v14 or later)
- npm

## Getting Started

1.  **Clone the repository** (if you haven't already).

2.  **Navigate to the client directory:**
    ```bash
    cd client
    ```

3.  **Install dependencies:**
    ```bash
    npm install
    ```

4.  **Run the development server:**

    To start the Vite development server, run:

    ```bash
    npm run dev
    ```

    The application will be running at `http://localhost:5173` (or another port if 5173 is busy).

## Features

-   **Role-Based Dashboards:** Separate interfaces for Admins, Teachers, and Students.
-   **JWT Authentication:** Secure login and registration.
-   **Protected Routes:** Access control for different user roles.
-   **Modern UI:** Clean and responsive design using Tailwind CSS.

## Connecting to the Backend

Make sure the backend server is running. The frontend is configured to send API requests to `http://localhost:5000/api`. You can change this URL in `src/services/api.ts` if your backend is running on a different port.