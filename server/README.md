# Acadlytic Backend Server

This is the backend server for the Acadlytic academic management system. It provides API endpoints for user authentication, user management, and other features of the application.

## Setup

1. Install dependencies:
   ```
   npm install
   ```

2. Configure environment variables:
   - Create a `.env` file in the `config` directory with the following variables:
     ```
     PORT=5000
     MONGO_URI=mongodb://localhost:27017/acadlytic
     JWT_SECRET=your_jwt_secret
     JWT_EXPIRE=30d
     ```

3. Start the server:
   ```
   npm start
   ```
   For development with auto-restart:
   ```
   npm run dev
   ```

## API Endpoints

### Authentication

- **Register User**
  - `POST /api/auth/register`
  - Request Body:
    ```json
    {
      "name": "John Doe",
      "email": "john@example.com",
      "password": "password123",
      "role": "student",
      "studentId": "S12345" // required for students
    }
    ```
    or
    ```json
    {
      "name": "Admin User",
      "email": "admin@example.com",
      "password": "password123",
      "role": "admin",
      "department": "Computer Science" // required for admins
    }
    ```

- **Login User**
  - `POST /api/auth/login`
  - Request Body:
    ```json
    {
      "email": "john@example.com",
      "password": "password123"
    }
    ```

- **Get Current User**
  - `GET /api/auth/me`
  - Protected Route (requires authentication token)

- **Logout User**
  - `GET /api/auth/logout`
  - Protected Route (requires authentication token)

### User Management

- **Get All Users**
  - `GET /api/users`
  - Protected Route (admin only)

- **Get User by ID**
  - `GET /api/users/:id`
  - Protected Route (user can access their own profile, admin can access any)

- **Update User**
  - `PUT /api/users/:id`
  - Protected Route (user can update their own profile, admin can update any)
  - Request Body (example):
    ```json
    {
      "name": "Updated Name",
      "email": "updated@example.com"
    }
    ```

- **Delete User**
  - `DELETE /api/users/:id`
  - Protected Route (admin only)

## Authentication

All protected routes require a Bearer token in the Authorization header:

```
Authorization: Bearer <your_jwt_token>
```

The token is obtained from the login or register endpoints.

## Demo Credentials

For testing purposes, you can use the following credentials:

- Student:
  - Email: student@example.com
  - Password: password

- Admin:
  - Email: admin@example.com
  - Password: password

## Error Handling

All API endpoints return appropriate HTTP status codes and error messages in the following format:

```json
{
  "success": false,
  "error": "Error message"
}
```

Successful responses have the following format:

```json
{
  "success": true,
  "data": { ... }
}
```