# Never Miss Deadline

Never Miss Deadline is a task management web application that helps students and working professionals keep track of their tasks and deadlines.

Sometimes we create tasks but forget to complete them on time. I built this project to solve that problem. Users can create tasks, set deadlines, and receive email reminders before their tasks are due.

## Features

- **User Authentication:** Users can register, log in, and log out securely.
- **Password Security:** Passwords are hashed using bcrypt before storing them in the database.
- **Task Management:** Users can create, view, update, and delete their tasks.
- **Task Completion:** Users can mark tasks as completed or pending.
- **Private Tasks:** Each user can access only their own tasks.
- **Email Reminders:** Users receive email reminders at their scheduled reminder time.
- **Background Processing:** Bull and Redis handle reminder jobs in the background.
- **Reminder Management:** Reminders are updated or cancelled when a task is edited, completed, or deleted.
- **Input Validation:** User inputs are validated before processing.
- **Session Authentication:** Login sessions are maintained using express-session and MongoDB.

## Tech Stack

**Frontend**
- EJS
- HTML
- CSS
- JavaScript

**Backend**
- Node.js
- Express.js
- MVC Architecture with Service Layer

**Database**
- MongoDB Atlas
- Mongoose

**Authentication and Security**
- express-session
- connect-mongo
- bcrypt
- Helmet
- express-rate-limit

**Background Jobs and Email**
- Bull
- Redis
- Nodemailer

**Testing**
- Node.js Test Runner
- Supertest

## How the Project Works

1. A user creates an account and logs in.
2. After login, the user can access the dashboard.
3. The user creates a task by entering its title, description, deadline, and reminder time.
4. Task details are saved in MongoDB.
5. A reminder job is added to the Bull queue and scheduled using Redis.
6. The separate worker process checks and processes scheduled reminder jobs.
7. When the reminder time arrives, an email is sent to the user.
8. If the task is completed, edited, or deleted, its existing reminder is updated or cancelled accordingly.

## Project Structure

```text
NeverMissDeadline/
├── config/
│   ├── db.js
│   ├── session.js
│   └── redis.js
├── controllers/
│   ├── authController.js
│   └── taskController.js
├── middleware/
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
│   └── reminderService.js
├── queues/
│   └── reminderQueue.js
├── workers/
│   └── reminderWorker.js
├── validators/
├── views/
├── public/
├── tests/
├── app.js
├── server.js
├── package.json
└── README.md
```

## Getting Started

### 1. Clone the repository

```bash
git clone YOUR_GITHUB_REPOSITORY_URL
cd NeverMissDeadline
```

### 2. Install dependencies

```bash
npm install
```

### 3. Configure environment variables

Create a `.env` file in the root folder and add the required values.

```env
PORT=3000
NODE_ENV=development

MONGODB_URI=your_mongodb_connection_string
SESSION_SECRET=your_long_random_secret

REDIS_URL=your_redis_connection_url

EMAIL_HOST=smtp.gmail.com
EMAIL_PORT=587
EMAIL_SECURE=false
EMAIL_USER=your_email@gmail.com
EMAIL_PASS=your_gmail_app_password
EMAIL_FROM=your_email@gmail.com
```

Keep your actual `.env` file private. Do not upload it to GitHub.

### 4. Start the application

Start the web server:

```bash
npm run dev
```

Start the reminder worker in a separate terminal:

```bash
npm run worker
```

The worker must also be running to process scheduled email reminders.

Open the application at:

```text
http://localhost:3000
```

## Testing

Run the automated tests using:

```bash
npm test
```

The tests cover authentication and task-related functionality using an isolated test database.

Make sure your test database is configured separately from your development database before running the tests.

## Deployment

The application is designed to use:

- Render for hosting the web application and background worker.
- MongoDB Atlas for database hosting.
- Upstash Redis for the Bull job queue.

The web service and background worker need to run as separate processes.

## What I Learned

While building this project, I got practical experience with:

- Building backend applications using Node.js and Express.
- Working with MongoDB and Mongoose.
- Implementing session-based authentication.
- Organizing code using MVC and service-layer patterns.
- Handling background jobs with Bull and Redis.
- Sending automated emails using Nodemailer.
- Validating user input and handling errors.
- Writing integration tests for backend APIs.

---

**Never Miss Deadline** – A project built to make task and deadline management easier.