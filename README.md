<<<<<<< HEAD
# 🎓 Course Reviews IITK

A comprehensive course and professor rating platform specifically designed for IIT Kanpur students. Built with modern web technologies and secure authentication.

## 📋 Table of Contents
- [Features](#-features)
- [Tech Stack](#-tech-stack)
- [Prerequisites](#-prerequisites)
- [Installation](#-installation)
- [Configuration](#-configuration)
- [Running the App](#-running-the-app)
- [Project Structure](#-project-structure)
- [Authentication Flow](#-authentication-flow)
- [API Endpoints](#-api-endpoints)
- [Contributing](#-contributing)

## ✨ Features

### 🔐 **Secure Authentication**
- Passwordless login using IITK email verification
- OTP-based authentication with email delivery
- JWT tokens with HttpOnly cookies
- Rate limiting for security

### 📚 **Course Management**
- Browse and search courses
- Detailed course information
- Excel import functionality for bulk course data
- Course filtering and sorting

### 👨🏫 **Professor Ratings**
- Rate professors on multiple criteria
- View detailed professor profiles
- Search and filter professors
- Anonymous rating system

### 🛡️ **Admin Features**
- Admin dashboard for data management
- Bulk import courses from Excel files
- User management capabilities
- Rating moderation tools

### 🎨 **Modern UI/UX**
- Responsive design with TailwindCSS
- Dark/Light theme toggle
- Interactive components with DaisyUI
- Mobile-friendly interface

## 🛠️ Tech Stack

### **Frontend**
- ⚛️ **React 19** - Modern React with latest features
- 📘 **TypeScript** - Type-safe development
- ⚡ **Vite** - Fast build tool and dev server
- 🎨 **TailwindCSS** - Utility-first CSS framework
- 🌼 **DaisyUI** - Beautiful component library
- 🔄 **TanStack Query** - Powerful data fetching
- 🛣️ **React Router** - Client-side routing
- 📡 **Axios** - HTTP client

### **Backend**
- 🟢 **Node.js** - JavaScript runtime
- 🚀 **Express.js** - Web application framework
- 🍃 **MongoDB** - NoSQL database
- 🔗 **Mongoose** - MongoDB object modeling
- 🔐 **JWT** - JSON Web Tokens for auth
- 🔒 **bcryptjs** - Password hashing
- 📧 **Nodemailer** - Email sending
- 📊 **XLSX** - Excel file processing
- 🛡️ **Helmet** - Security middleware
- 🚦 **Rate Limiting** - API protection

## 📋 Prerequisites

Before running this application, make sure you have:

- 📦 **Node.js** (v16 or higher)
- 🍃 **MongoDB** (running locally or remote)
- 📧 **Gmail Account** (for email sending)
- 🔑 **Gmail App Password** (for SMTP)

## 🚀 Installation

### 1. Clone the Repository
```bash
git clone <repository-url>
cd IITK_RATING_APP
```

### 2. Install Root Dependencies
```bash
npm install
```

### 3. Install Client Dependencies
```bash
cd client
npm install
cd ..
```

### 4. Install Server Dependencies
```bash
cd server
npm install
cd ..
```

## ⚙️ Configuration

### 1. Server Environment Variables
Create `server/.env` file:

```env
# Database
MONGO_URI=mongodb://127.0.0.1:27017/course-ratings

# Server
PORT=5000
CORS_ORIGIN=http://localhost:5173

# JWT Configuration
JWT_SECRET=your-very-long-secret-key-here
JWT_EXPIRES_DAYS=7

# Email Configuration (Gmail)
SMTP_HOST=smtp.gmail.com
SMTP_PORT=465
SMTP_USER=your-email@gmail.com
SMTP_PASS=your-app-password
EMAIL_FROM="Your Name <your-email@gmail.com>"

# OTP Settings
OTP_EXP_MIN=10
```

### 2. Gmail Setup for Email
1. Enable 2-Factor Authentication on your Gmail account
2. Generate an App Password:
   - Go to Google Account Settings
   - Security → 2-Step Verification → App passwords
   - Generate password for "Mail"
3. Use the generated password in `SMTP_PASS`

## 🏃♂️ Running the App

### 1. Start MongoDB
Ensure MongoDB is running on your system:
```bash
# Windows
net start MongoDB

# macOS/Linux
sudo systemctl start mongod
```

### 2. Start the Backend Server
```bash
cd server
npm run dev
```
🌐 Server runs on: `http://localhost:5000`

### 3. Start the Frontend Client
```bash
cd client
npm run dev
```
🌐 Client runs on: `http://localhost:5173`

### 4. Import Course Data (Optional)
```bash
cd server
npm run import
```
This imports course data from `server/data/courses.xlsx`

## 📁 Project Structure

```
IITK_RATING_APP/
├── 📁 client/                 # React Frontend
│   ├── 📁 src/
│   │   ├── 📁 auth/          # Authentication components
│   │   ├── 📁 components/    # Reusable UI components
│   │   ├── 📁 pages/         # Page components
│   │   ├── 📁 hooks/         # Custom React hooks
│   │   ├── 📄 api.ts         # API client configuration
│   │   └── 📄 types.ts       # TypeScript type definitions
│   ├── 📄 package.json       # Client dependencies
│   └── 📄 vite.config.ts     # Vite configuration
│
├── 📁 server/                 # Express Backend
│   ├── 📁 models/            # MongoDB schemas
│   │   ├── 📄 User.js        # User model
│   │   ├── 📄 Course.js      # Course model
│   │   ├── 📄 Professor.js   # Professor model
│   │   ├── 📄 Rating.js      # Rating model
│   │   └── 📄 Otp.js         # OTP model
│   ├── 📁 routes/            # API routes
│   │   ├── 📄 auth.js        # Authentication routes
│   │   ├── 📄 courses.js     # Course routes
│   │   ├── 📄 professors.js  # Professor routes
│   │   ├── 📄 ratings.js     # Rating routes
│   │   └── 📄 admin.js       # Admin routes
│   ├── 📁 middleware/        # Express middleware
│   │   └── 📄 auth.js        # Auth middleware
│   ├── 📁 utils/             # Utility functions
│   │   └── 📄 mailer.js      # Email utilities
│   ├── 📁 scripts/           # Utility scripts
│   │   └── 📄 importExcel.js # Excel import script
│   ├── 📁 data/              # Data files
│   │   └── 📄 courses.xlsx   # Course data
│   ├── 📄 index.js           # Server entry point
│   └── 📄 package.json       # Server dependencies
│
└── 📄 package.json            # Root dependencies
```

## 🔐 Authentication Flow

### Step 1: Start Authentication
```
User Input: email@iitk.ac.in + Roll Number
    ↓
Validation: IITK email + Roll format
    ↓
Generate: 6-digit OTP
    ↓
Store: Hashed OTP in database
    ↓
Send: Email with OTP code
```

### Step 2: Verify OTP
```
User Input: Email + OTP Code
    ↓
Validate: Check expiration & attempts
    ↓
Verify: Compare with stored hash
    ↓
Create/Update: User in database
    ↓
Generate: JWT token
    ↓
Set: HttpOnly cookie
```

### Step 3: Protected Access
```
Request: API call with cookie
    ↓
Middleware: Extract & verify JWT
    ↓
Check: User permissions
    ↓
Allow/Deny: Access to resources
```

## 🌐 API Endpoints

### 🔐 Authentication
- `POST /api/auth/start` - Send OTP to email
- `POST /api/auth/verify` - Verify OTP and login
- `GET /api/auth/me` - Get current user info
- `POST /api/auth/logout` - Logout user

### 📚 Courses
- `GET /api/courses` - Get all courses
- `GET /api/courses/:id` - Get course details
- `GET /api/courses/search` - Search courses

### 👨🏫 Professors
- `GET /api/professors` - Get all professors
- `GET /api/professors/:id` - Get professor details
- `GET /api/professors/search` - Search professors

### ⭐ Ratings
- `POST /api/ratings` - Submit a rating
- `GET /api/ratings/course/:id` - Get course ratings
- `GET /api/ratings/professor/:id` - Get professor ratings

### 🛡️ Admin
- `GET /api/admin/stats` - Get system statistics
- `POST /api/admin/import` - Import data
- `DELETE /api/admin/reset` - Reset ratings

## 🤝 Contributing

1. Fork the repository
2. Create a feature branch (`git checkout -b feature/amazing-feature`)
3. Commit your changes (`git commit -m 'Add amazing feature'`)
4. Push to the branch (`git push origin feature/amazing-feature`)
5. Open a Pull Request

## 📝 License

This project is licensed under the MIT License - see the LICENSE file for details.

## 🆘 Support

For support and questions:
- 📧 Email: [your-email@iitk.ac.in]
- 🐛 Issues: Create an issue on GitHub
- 📖 Documentation: Check the wiki

---

**Made with ❤️ for IIT Kanpur students**
=======
# Course-Reviews-IITK
This is a web app created to enable students at IIT Kanpur to give rating to courses and professors
>>>>>>> fca44490d6af05900f0f07b7538e298f9e5a2ca1
