
# SkillSpring

## Project Overview

SkillSpring is a full-stack web application developed for the CST3144 Full Stack Development coursework at Middlesex University.

The application allows users to browse, search, sort and book extracurricular lessons across different subjects and locations. Users can add lessons to their shopping cart, manage their selected lessons and complete orders through a checkout form.

The application uses Vue.js for the frontend, Node.js and Express.js for the backend, and MongoDB Atlas for storing lesson information, customer orders and teacher details.

**Module:** CST3144 - Full Stack Development  
**Student ID:** M00881178  
**Academic Year:** 2026/27


## Live Application

- **Live Website:** https://alsaiyed24.github.io/skillspring-frontend/
- **Frontend Repository:** https://github.com/alsaiyed24/skillspring-frontend
- **Backend API:** https://m00881178-skillspring-backend.onrender.com/lessons
- **Backend Repository:** https://github.com/alsaiyed24/SkillSpring-Backend-M00881178

## Key Features

### Core Functionality

- Display ten extracurricular lessons dynamically from MongoDB Atlas.
- Sort lessons by subject, location, price and availability.
- Sort lessons in ascending and descending order.
- Add and remove lessons from the shopping cart.
- Update available lesson spaces dynamically.
- Validate customer name and phone number during checkout.
- Store customer orders in MongoDB Atlas.
- Update lesson information and availability through the backend API.

### Additional Features

- Dynamic lesson search using MongoDB.
- Search by subject, location, price and availability.
- Lesson enrolment tracking.
- Teacher directory and associated lesson retrieval.
- Transaction-based checkout to maintain database integrity.
- RESTful API integration.
- Server-side order and lesson validation.
- Request logging middleware.
- Static lesson image serving.
- Custom user interface and styling.
- Cloud deployment using Render and MongoDB Atlas.

## Technologies Used

### Frontend

- HTML5
- CSS3
- JavaScript
- Vue.js
- Fetch API

### Backend

- Node.js
- Express.js
- RESTful API
- CORS
- dotenv

### Database

- MongoDB
- MongoDB Atlas
- MongoDB Node.js Driver

### Development and Deployment

- Visual Studio Code
- Git
- GitHub
- GitHub Pages
- Render

## Project Structure

The following table describes the backend project structure.

| File / Folder | Description |
|---------------|-------------|
| server.js | Express server, API routes, middleware and database connection |
| staticFiles/ | Contains images for all ten lessons |
| package.json | Project configuration and dependencies |
| package-lock.json | Dependency version management |
| node_modules/ | Installed Node.js dependencies (excluded from Git) |
| config.env | Environment variables for database connectivity (excluded from Git) |
| .gitignore | Excludes sensitive and unnecessary files from version control |
| README.md | Project documentation |

## Installation and Setup

### Prerequisites

- Node.js
- npm
- Git
- MongoDB Atlas account and database connection

### 1. Clone the Repository

```bash
git clone https://github.com/alsaiyed24/SkillSpring-Backend-M00881178.git
```

### 2. Navigate to the Project Directory

```bash
cd SkillSpring-Backend-M00881178
```

### 3. Install Dependencies

```bash
npm install
```

### 4. Configure Environment Variables

Create a `config.env` file in the root directory and add:

```env
MONGODB_URI=your_mongodb_connection_string
```

A MongoDB database named `skillspring` is required, containing the following collections:

- `lessons` - Stores lesson information and availability.
- `orders` - Stores customer orders.
- `teachers` - Stores teacher information and associated lesson IDs.

The lessons and teachers collections must be populated with the appropriate data before using the application.

The orders collection stores bookings submitted through the checkout process.

The database connection must have the necessary read and write permissions and support MongoDB transactions.

For security reasons, database credentials are not included in the GitHub repository.

### 5. Start the Backend Server

```bash
node server.js
```

The backend connects to MongoDB Atlas before starting the Express server.

The default server port is 3000 unless a different port is configured through the PORT environment variable.

### 6. Access the Backend

Local API endpoint:

http://localhost:3000/lessons

Deployed API endpoint:

https://m00881178-skillspring-backend.onrender.com/lessons

The deployed backend can be accessed without local installation.

## API Documentation

### API Endpoints

| Method | Endpoint | Description |
|--------|----------|-------------|
| GET | /lessons | Retrieve all lessons from MongoDB |
| GET | /images/:filename | Retrieve a lesson image |
| GET | /search?query=term | Search lessons by subject, location, price or availability |
| POST | /orders | Create a customer order and update lesson availability |
| PUT | /lessons/:id | Update permitted fields of a specific lesson |
| GET | /enrolment/:lessonid | Retrieve the number of spaces purchased for a lesson |
| GET | /teachers | Retrieve all teachers |
| GET | /teachers/:id/lessons | Retrieve lessons associated with a selected teacher |

### Example Search Request

```text
GET /search?query=Coding
```

The search functionality performs case-insensitive filtering within MongoDB and returns matching lesson documents.

### Example Order Request

```text
POST /orders
```

Request body:

```json
{
    "name": "Test Customer",
    "phone": "07123456789",
    "cart": [1001, 1002]
}
```

The backend validates the customer details and lesson IDs, checks available lesson spaces, updates availability and stores the order in MongoDB.

A MongoDB transaction ensures that order creation and availability updates succeed or fail together.

### Example Lesson Update Request

```text
PUT /lessons/1001
```

Request body:

```json
{
    "availability": 5
}
```

The PUT endpoint supports updates to the following fields:

- subject
- location
- price
- availability
- image
- icon

The backend validates the supplied values before updating the corresponding lesson document.

### Example Enrolment Request

```text
GET /enrolment/1001
```

The enrolment endpoint calculates the total number of spaces purchased for a particular lesson by counting occurrences of its lesson ID in stored customer orders.

### Teacher Functionality

```text
GET /teachers
GET /teachers/1/lessons
```

The teacher endpoints retrieve teacher information and the lessons associated with a selected teacher.

### HTTP Status Codes

| Status Code | Description |
|-------------|-------------|
| 200 | Request completed successfully |
| 201 | Order created successfully |
| 400 | Invalid request or input |
| 404 | Requested resource not found |
| 409 | Insufficient lesson availability |
| 500 | Internal server error |

### Data Validation and Integrity

- Server-side validation of customer details and lesson IDs.
- Validation of lesson prices and availability.
- Restricted fields for lesson update requests.
- Case-insensitive database search.
- Special character handling in search requests.
- MongoDB transactions for order creation and availability updates.
- Prevention of checkout bookings that exceed available lesson spaces.
- Request logging and error handling.
- Appropriate HTTP status codes for successful and unsuccessful requests.

## Testing

SkillSpring was tested manually throughout development to verify application functionality, API responses and database integration.

### Frontend Testing

- Loading and displaying lessons from the backend.
- Adding and removing lessons from the shopping cart.
- Updating lesson availability when managing the cart.
- Displaying lesson images.
- Completing the checkout process.

### Backend Testing

- Retrieving lesson data through GET requests.
- Retrieving lesson images from the server.
- Submitting customer orders through POST requests.
- Updating lesson information through PUT requests.
- Checking server logs and API responses.

### Database Testing

- Establishing a successful connection to MongoDB Atlas.
- Retrieving lesson documents from the lessons collection.
- Saving customer orders in the orders collection.
- Verifying lesson availability after successful checkout.

### Deployment Testing

- Checking the deployed backend through Render.
- Verifying communication between the frontend and backend.
- Checking connectivity between the deployed backend and MongoDB Atlas.

## Deployment

SkillSpring uses GitHub Pages for frontend hosting, Render for backend hosting and MongoDB Atlas for cloud database management.


### GitHub Pages

The SkillSpring frontend is deployed using GitHub Pages.

- Hosts the Vue.js frontend application.
- Provides public access to the user interface.
- Communicates with the Render backend through the Fetch API.
- Allows users to browse, search and book lessons online.

Frontend URL:
https://alsaiyed24.github.io/skillspring-frontend/


### Application Architecture

```text
Vue.js Frontend
       |
       | HTTP Requests / JSON Responses
       |
Node.js and Express.js Backend (Render)
       |
       | Database Read and Write Operations
       |
MongoDB Atlas
```

### Render

The Node.js and Express.js backend is deployed using Render.

- Hosts the backend REST API.
- Provides public access to lesson data and images.
- Processes customer orders.
- Manages database connection environment variables.
- Supports deployment from the GitHub repository.

Backend URL:

https://m00881178-skillspring-backend.onrender.com

### MongoDB Atlas

MongoDB Atlas provides cloud-based database storage for SkillSpring.

The database is named `skillspring` and contains three collections:

- `lessons` - Stores lesson information and availability.
- `orders` - Stores customer bookings and order details.
- `teachers` - Stores teacher information and associated lessons.

### Security and Configuration

- Database credentials are stored using environment variables.
- Sensitive configuration files are excluded from version control.
- The backend starts only after a successful database connection.
- Server-side validation is applied to order and lesson update requests.
- MongoDB transactions maintain consistency between customer orders and lesson availability.
- Database connection and request errors are handled by the backend.

## Future Improvements

Potential improvements beyond the current coursework implementation include:

- User authentication and customer accounts.
- Authorisation for administrative lesson updates.
- Automated frontend and backend testing.
- Customer booking history and cancellation functionality.

## Author

**Student:** Al Hussain Saiyed  
**Student ID:** M00881178  
**Module:** CST3144 - Full Stack Development  
**University:** Middlesex University  
**Academic Year:** 2026/27

Developed as part of the CST3144 Full Stack Development coursework.
