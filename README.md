# All-in-One School System

A cloud-based school management system built to help small and medium-sized schools digitize daily academic and administrative work from one centralized platform.

This project brings together attendance, fee tracking, salary management, academic planning, student records, and financial operations in a single web application so school staff can work faster, with better accuracy and transparency.

## Project Overview

The **All-in-One School System** is a full-stack web application designed for schools that still depend on manual registers, paper files, and scattered spreadsheets. It gives the **Principal** full control over school operations while allowing an **Assistant** to handle routine records with limited permissions.

The goal is to provide an affordable and practical alternative to heavy ERP systems by offering a focused, easy-to-use platform for:

- attendance management
- fee and salary records
- expense and cash book tracking
- academic planning and syllabus progress
- student performance and class records

## Problem Statement

Many schools in local environments still manage records manually. This often leads to:

- lost or inconsistent data
- duplicate entries
- calculation mistakes
- delayed reporting
- weak visibility into school operations

This system addresses those challenges by digitizing major workflows into one secure, organized, and role-based platform.

## Objectives

- Digitalize core school operations in one unified system
- Reduce manual workload for school administration
- Improve record accuracy and transparency
- Provide real-time reports for monitoring and decision-making
- Protect sensitive data through role-based access
- Offer a practical solution for small and medium-sized institutions

## Key Features

### Administration and Access Control

- Secure authentication using JWT
- Role-based access for **Principal** and **Assistant**
- Controlled permissions for sensitive modules and records

### Attendance Management

- Daily teacher attendance with present, absent, leave, and late status
- Daily student attendance class-wise
- Monthly and class-wise attendance summaries
- Attendance history and reporting

### Student and Class Management

- New student admission records
- Class-wise student lists
- Promotion and withdrawal handling
- Complete student profile management

### Fee and Financial Tracking

- Class fee structure management
- Student fee payment records
- Pending dues and fee summary views
- Cash book and transaction tracking
- School expense recording

### Staff and Salary Management

- Teacher/staff salary records
- Paid and unpaid salary tracking
- Salary reporting support

### Stationery and Stock Module

- Stock management for study materials and stationery
- Student purchase records
- Paid, pending, or added-to-fee purchase status
- Low stock visibility and reporting support

### Academics and Planning

- Term management
- Subject and class planning
- Syllabus tracking
- Assessment and exam management
- Timetable-related functionality

### Performance Monitoring

- Student marks and assessment records
- Subject-wise performance tracking
- Individual progress visibility
- Class-wise academic reporting

## Project Scope

### Included

- Teacher and student attendance system
- Fee management and financial tracking
- Staff salary management
- Stationery and study material records
- Academic planning and syllabus tracking
- Expense and cash book management
- Student progress and test records
- Class and student record management

### Not Included

- Parent or student portal access
- Online classes
- Result publishing portal
- SMS or email integration
- Mobile application for this phase

## Target Users

### Principal

- Full control over school records and reports
- Can manage finances, attendance, academic planning, and analytics
- Can edit or correct sensitive records

### Assistant

- Handles daily operations such as attendance and student record updates
- Supports academic progress updates and reporting workflows
- Has limited access based on role permissions

## Tech Stack

- **Frontend:** React, Vite, Redux Toolkit, Tailwind CSS
- **Backend:** Node.js, Express
- **Database:** MongoDB
- **Authentication:** JWT
- **Tools:** GitHub, Postman, Visual Studio Code

## Project Structure

```text
All in one school System/
|-- client/   # React frontend
|-- server/   # Express backend
`-- README.md
```

## Environment Variables

The backend currently uses the following environment variables in `server/.env`:

```env
MONGO_URI=
JWT_SECRET=
PORT=5000
```

## Getting Started

### 1. Clone the repository

```bash
git clone <your-repo-url>
cd "All in one school System"
```

### 2. Install dependencies

```bash
cd client
npm install
cd ../server
npm install
```

### 3. Configure environment variables

Create a `server/.env` file:

```env
MONGO_URI=your_mongodb_connection_string
JWT_SECRET=your_secure_jwt_secret
PORT=5000
```

### 4. Run the backend

```bash
cd server
npm run dev
```

### 5. Run the frontend

Open a new terminal:

```bash
cd client
npm run dev
```

## Current Development Notes

- The system is web-based and intended for cloud deployment
- Internet access is required for normal usage
- The current version focuses on Principal and Assistant workflows
- Some export and advanced reporting features are planned for future improvements

## Expected Outcomes

This project aims to deliver:

- a secure multi-module school management platform
- centralized record storage
- role-specific dashboards and workflows
- faster reporting and monitoring
- reduced manual errors in attendance, finance, and academics

## Success Criteria

- Smooth and stable system behavior
- Secure authentication and protected access
- Accurate data storage and reporting
- Responsive and user-friendly interface
- Effective support for daily school operations

## Future Enhancements

- Parent portal
- Student portal
- SMS and email notifications
- downloadable PDF and Excel reporting improvements
- multi-school support
- mobile application

## Author

**Ayesha Naz**

Project Scope Documentation Date: **November 4, 2025**
