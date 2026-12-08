# Never Miss Deadline

Never Miss Deadline is a task management web application that helps students and working professionals keep track of their tasks and deadlines.

Sometimes, we create tasks but forget to complete them on time. I built this project to solve that problem. Users can create tasks, set deadlines, and receive automated email reminders at their scheduled reminder time.

The application provides secure user authentication, personal task management, and an automated reminder system to help users stay organized and avoid missing important deadlines.

## Features

- **User Authentication:** Users can register, log in, and log out securely.
- **Password Security:** Passwords are hashed using bcrypt before being stored in the database.
- **Session Authentication:** Login sessions are maintained using express-session and MongoDB.
- **Task Management:** Users can create, view, update, and delete their tasks.
- **Task Completion:** Users can mark tasks as completed or pending.
- **Private Tasks:** Each user can access and manage only their own tasks.
- **Email Reminders:** Users receive automated email reminders at their scheduled reminder time.
- **Automated Background Processing:** cron-job.org periodically triggers a protected backend endpoint to process due reminders.
- **Reminder Status Tracking:** Reminder statuses are stored in MongoDB to track pending, sending, sent, and cancelled reminders.
- **Duplicate Prevention:** Atomic task updates and reminder locks help prevent the same reminder from being processed simultaneously.
- **Email Integration:** Brevo Transactional Email API is used to send reminder emails.
- **Input Validation:** User inputs are validated before processing.
- **Security:** Helmet and express-rate-limit help improve application security.

## Tech Stack

### Frontend
- EJS
- HTML
- CSS
- JavaScript

### Backend
- Node.js
- Express.js
- MVC Architecture with Service Layer

### Database
- MongoDB Atlas
- Mongoose

### Authentication and Security
- express-session
- connect-mongo
- bcrypt
- Helmet
- express-rate-limit

### Automated Reminders and Email
- cron-job.org – Scheduled triggering of the reminder-processing endpoint
- Brevo Transactional Email API – Sending reminder emails
- Node.js fetch API – Making HTTPS requests to Brevo

### Testing
- Node.js Test Runner
- Supertest

## How the Project Works

1. A user creates an account and logs in.
2. After successful authentication, the user can access their personal dashboard.
3. The user creates a task by entering its title, description, deadline, and reminder time.
4. Task details are stored in MongoDB Atlas.
5. cron-job.org triggers a protected Express API endpoint every minute.
6. The backend checks MongoDB for tasks whose reminder time is due and that are eligible for reminder processing.
7. The reminder service atomically claims eligible tasks and updates their reminder status to prevent concurrent processing.
8. The backend sends reminder emails using the Brevo Transactional Email API.
9. After successful email delivery, the reminder status is updated to `sent`.
10. If email sending fails, the reminder status is reset to `pending` so it can be attempted again during a later processing cycle.
11. When a task is completed or deleted before its reminder is processed, it should no longer be eligible for a reminder. Task updates and reminder eligibility are handled by the backend.

## Reminder System Architecture

The application uses a scheduled HTTP-triggered reminder-processing system instead of a separate Bull and Redis worker.

The reminder workflow is:

1. cron-job.org sends a scheduled HTTP POST request to the backend.
2. The endpoint is protected using a Bearer token stored in the `CRON_SECRET` environment variable.
3. The reminder service queries MongoDB for eligible due tasks.
4. It atomically updates the reminder status and creates a temporary processing lock.
5. The email service sends the reminder through the Brevo API.
6. The task's reminder status is updated according to the result.

This approach allows the application to process scheduled reminders without maintaining a separate Redis queue or worker process.

## Project Structure

```text
NeverMissDeadline/
├── config/
│   ├── db.js
│   └── session.js
├── controllers/
│   ├── authController.js
│   └── taskController.js
├── middleware/
│   ├── authMiddleware.js
│   ├── errorMiddleware.js
│   └── validateRequest.js
├── models/
│   ├── User.js
│   └── Task.js
├── routes/
│   ├── authRoutes.js
│   ├── pageRoutes.js
│   └── taskRoutes.js
├── services/
│   ├── taskService.js
│   ├── emailService.js
│   └── freeReminderService.js
├── utils/
│   ├── AppError.js
│   └── asyncHandler.js
├── validators/
│   ├── authValidator.js
│   └── taskValidator.js
├── views/
├── public/
├── tests/
├── .env
├── .env.example
├── package.json
├── app.js
└── server.js
```

*Note: The structure above describes the main application modules. Individual files may vary as the project evolves.*

## Getting Started

### 1. Clone the Repository

```bash
git clone YOUR_GITHUB_REPOSITORY_URL
cd NeverMissDeadline
```

### 2. Install Dependencies

```bash
npm install
```

### 3. Configure Environment Variables

Create a `.env` file in the root directory and configure the required environment variables.

```env
PORT=3000
NODE_ENV=development

MONGODB_URI=your_mongodb_connection_string
SESSION_SECRET=your_long_random_secret

CRON_SECRET=your_long_random_cron_secret

BREVO_API_KEY=your_brevo_api_key
EMAIL_FROM=your_verified_sender_email
EMAIL_SENDER_NAME=Never Miss Deadline
```

**Important:**
- Replace the placeholder values with your actual credentials.
- Configure a verified sender email address in Brevo.
- Keep your actual `.env` file private.
- Never upload API keys, database credentials, or session secrets to GitHub.
- Use the same `CRON_SECRET` value in the cron-job.org request configuration and the backend environment.

### 4. Start the Application

Start the development server:

```bash
npm run dev
```

Open the application in your browser:

```text
http://localhost:3000
```

The reminder-processing endpoint can be triggered by the configured scheduler. For local reminder testing, configure a scheduler or send an authorized request to the endpoint.

## Reminder Scheduler Configuration

The application uses cron-job.org to trigger the reminder-processing endpoint periodically.

**Endpoint:**

```http
POST /api/internal/process-reminders
```

**Authorization Header:**

```http
Authorization: Bearer YOUR_CRON_SECRET
```

Configure cron-job.org to send the request every minute.

The endpoint verifies the authorization token before processing reminders. This prevents unauthorized users from triggering the internal reminder-processing functionality.

## Testing

Run the automated tests using:

```bash
npm test
```

The project uses:
- **Node.js Test Runner** for executing automated tests.
- **Supertest** for testing HTTP endpoints.

Make sure your test database is configured separately from your development database before running tests.

## Deployment

The application is deployed using the following services:

- **Render:** Hosts the Node.js and Express web application.
- **MongoDB Atlas:** Stores user accounts, tasks, and reminder-related information.
- **Brevo:** Sends transactional reminder emails through its HTTPS API.
- **cron-job.org:** Periodically triggers the protected reminder-processing endpoint.

### Deployment Workflow

1. The application code is pushed to GitHub.
2. Render deploys the application as a Web Service.
3. MongoDB Atlas provides the cloud database.
4. Environment variables are configured securely in Render.
5. cron-job.org periodically sends an authorized request to the reminder endpoint.
6. The backend processes eligible reminders and sends emails through Brevo.

The application uses a scheduled HTTP request to process reminders, so a separate Redis instance and Bull worker process are not required for the current deployment.

## What I Learned

While building this project, I gained practical experience with:

- Building backend applications using Node.js and Express.js.
- Working with MongoDB Atlas and Mongoose.
- Implementing session-based authentication.
- Securing passwords using bcrypt.
- Organizing backend code using MVC and Service Layer architecture.
- Developing REST APIs for task management.
- Implementing user-specific data access and authorization.
- Building an automated email reminder system.
- Integrating third-party APIs using HTTPS requests.
- Handling background processing through scheduled HTTP requests.
- Managing reminder statuses and preventing concurrent processing.
- Implementing input validation, security middleware, and error handling.
- Writing automated tests for backend APIs.
- Deploying a Node.js application using Render and MongoDB Atlas.

---

**Never Miss Deadline** – A project built to make task and deadline management easier.
<hr>
**Md Anees Khan**:heart:
