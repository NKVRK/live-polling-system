# 📊 Live Polling System

A real-time, interactive polling application designed for classrooms and presentations.  
This system allows a **Teacher** to create polls on-the-fly, and **Students** can join, vote, and see live results instantly.  
The application also features a **real-time chat** and **participant management**.

---

## 🔴 Live Demo
- **Frontend (Vercel):** [Live App](https://live-polling-system-beige.vercel.app/)  
- **Backend (Render):** [API Server](https://live-polling-system-backend-caxk.onrender.com/)

---

## ✨ Features
- **Role-Based Access:** Separate interfaces for Teachers and Students.  
- **Dynamic Poll Creation:** Teachers can create polls with multiple-choice questions, custom options, and a countdown timer.  
- **Real-time Voting:** Students can vote on active polls, and their answers are submitted instantly.  
- **Live Result Visualization:** Poll results update in real-time for both teacher and students, shown as animated percentage bars.  
- **Poll History:** Teachers can review results of all previously conducted polls.  
- **Integrated Chat:** Built-in chat window for real-time communication.  
- **Participant Management:** Teachers can view connected students and remove participants if needed.  
- **Session Persistence:** Automatically restores session on page refresh or reconnection.  

---

## 🛠️ Tech Stack

### Frontend
- **Framework:** React.js (Vite)  
- **Styling:** Tailwind CSS  
- **Real-time Communication:** Socket.IO Client  
- **Routing:** React Router  

### Backend
- **Runtime:** Node.js  
- **Framework:** Express.js  
- **Real-time Communication:** Socket.IO  

---

## 🚀 Local Setup & Installation

### Backend Setup
1. **Clone the repository:**
   ```bash
   git clone <your-backend-repo-url>
   cd backend-directory
   ```

2. **Install dependencies:**
   ```bash
   npm install
   ```

3. **Run the server:**  
   Uses `nodemon` for auto-restart on changes.
   ```bash
   npm run dev
   ```
   Backend will run at: **http://localhost:4000**

---

### Frontend Setup
1. **Clone the repository:**
   ```bash
   git clone <your-frontend-repo-url>
   cd frontend-directory
   ```

2. **Install dependencies:**
   ```bash
   npm install
   ```

3. **Create environment file:**  
   Create `.env.local` in the root of your frontend directory:
   ```env
   VITE_SOCKET_URL=http://localhost:4000
   ```

4. **Run the development server:**
   ```bash
   npm run dev
   ```
   Frontend will run at: **http://localhost:5173**

---
