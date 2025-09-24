/**
 * @fileoverview This is the main server file for the real-time polling application.
 * It sets up an Express server with Socket.IO to handle real-time communication
 * for managing polls, participants, and chat.
 */

const express = require('express');
const http = require('http');
const { Server } = require('socket.io');

// 1. SERVER SETUP
const app = express();
const server = http.createServer(app);
// Use an environment variable for the client URL, with a fallback for local development
const VITE_CLIENT_URL = process.env.CLIENT_URL || 'http://localhost:5173';

const io = new Server(server, {
  cors: {
    origin: VITE_CLIENT_URL,
    methods: ["GET", "POST"],
  },
});

// 2. IN-MEMORY STATE
/** @type {{id: string, name: string}[]} */
let students = [];
/** @type {{id: string}[]} */
let teachers = [];
/** @type {object|null} */
let currentPoll = null;
/** @type {object[]} */
let pollHistory = [
  {
    id: `poll-${Date.now() - 10000}`,
    question: "Which planet is known as the Red Planet?",
    options: [
      { text: 'Mars', isCorrect: true },
      { text: 'Venus', isCorrect: false },
      { text: 'Jupiter', isCorrect: false },
      { text: 'Saturn', isCorrect: false },
    ],
    timer: 60,
    status: 'finished',
    results: { "Mars": 75, "Venus": 5, "Jupiter": 5, "Saturn": 15 },
    answeredStudents: [{ id: 'student1', name: 'Alex' }, { id: 'student2', name: 'Beth' }],
    endedAt: new Date().toISOString()
  },
  {
    id: `poll-${Date.now() - 20000}`,
    question: "What is the capital of France?",
    options: [
      { text: 'Berlin', isCorrect: false },
      { text: 'Paris', isCorrect: true },
      { text: 'London', isCorrect: false },
    ],
    timer: 30,
    status: 'finished',
    results: { "Berlin": 10, "Paris": 80, "London": 10 },
    answeredStudents: [{ id: 'student1', name: 'Alex' }, { id: 'student2', name: 'Beth' }],
    endedAt: new Date().toISOString()
  }
];
/** @type {{id: string, sender: string, text: string, socketId: string}[]} */
let chatMessages = [];


// 3. HELPER FUNCTIONS

/**
 * Calculates poll result percentages and broadcasts the update to all clients.
 */
const broadcastPollUpdate = () => {
  if (!currentPoll) return;

  const totalVotes = currentPoll.answeredStudents.length;
  const resultsWithPercentages = {};
  currentPoll.options.forEach(option => {
    const voteCount = currentPoll.results[option.text] || 0;
    resultsWithPercentages[option.text] = totalVotes > 0 ? Math.round((voteCount / totalVotes) * 100) : 0;
  });

  const isComplete = students.length > 0 && currentPoll.answeredStudents.length === students.length;

  const updatePayload = {
    poll: { ...currentPoll, results: resultsWithPercentages },
    isComplete: isComplete,
  };

  io.emit('pollResultsUpdate', updatePayload);
  console.log('Broadcasting poll update. Completion status:', isComplete);
};

/**
 * Broadcasts the current list of students to all clients.
 */
const broadcastStudentsUpdate = () => {
  io.emit('studentsUpdate', students);
  console.log(`Broadcasting updated student list. Count: ${students.length}`);
};


// 4. MAIN CONNECTION LOGIC
io.on('connection', (socket) => {
  console.log(`User connected: ${socket.id}`);
  
  // Send initial state to the newly connected client
  socket.emit('studentsUpdate', students);
  socket.emit('chatHistory', chatMessages);

  /**
   * Handles a user selecting their role.
   * @param {{role: 'student'|'teacher'}} payload - The role selected by the user.
   * @param {function} callback - Acknowledgment callback.
   */
  socket.on('roleSelected', ({ role }, callback) => {
    if (!['student', 'teacher'].includes(role)) {
      return callback({ success: false, message: 'Invalid role selected.' });
    }
    socket.role = role;
    if (role === 'teacher') {
      teachers = teachers.filter(t => t.id !== socket.id);
      teachers.push({ id: socket.id });
    }
    callback({ success: true, message: 'Role confirmed' });
  });

  /**
   * Sets the name for a student and adds them to the participants list.
   * @param {{name: string}} payload - The name of the student.
   * @param {function} callback - Acknowledgment callback.
   */
  socket.on('setStudentName', ({ name }, callback) => {
    if (socket.role !== 'student') {
      return callback({ success: false, message: 'Only students can set a name.' });
    }
    const trimmedName = name.trim();
    if (!trimmedName) {
      return callback({ success: false, message: 'Name cannot be empty.' });
    }
    if (students.some(s => s.name.toLowerCase() === trimmedName.toLowerCase())) {
      return callback({ success: false, message: `Name "${trimmedName}" is already taken.` });
    }

    const existingStudent = students.find(s => s.id === socket.id);
    if (existingStudent) {
      existingStudent.name = trimmedName;
    } else {
      students.push({ id: socket.id, name: trimmedName });
    }
    
    broadcastStudentsUpdate();
    callback({ success: true, message: 'Student data saved' });
  });
  
  /**
   * Creates a new poll from a teacher's request.
   * @param {object} pollData - The poll object from the client.
   * @param {function} callback - Acknowledgment callback.
   */
  socket.on('createPoll', (pollData, callback) => {
    if (socket.role !== 'teacher') {
      return callback({ success: false, message: 'Only teachers can create polls.' });
    }

    const initialResults = {};
    pollData.options.forEach(option => { initialResults[option.text] = 0; });
    const newPollId = `poll-${Date.now()}`;
    currentPoll = {
      id: newPollId,
      ...pollData,
      status: 'active',
      results: initialResults,
      answeredStudents: [],
    };

    console.log('New Poll Created:', currentPoll.id);
    io.emit('newPollStarted', currentPoll);
    callback({ success: true, message: 'Poll created.' });

    // Server-authoritative timer to end the poll
    setTimeout(() => {
      if (currentPoll && currentPoll.id === newPollId) {
        console.log(`Poll ${currentPoll.id} timer expired. Force-completing.`);
        const unansweredStudents = students.filter(
          student => !currentPoll.answeredStudents.some(answered => answered.id === student.id)
        );
        if (unansweredStudents.length > 0) {
          currentPoll.answeredStudents.push(...unansweredStudents);
        }
        broadcastPollUpdate();
      }
    }, currentPoll.timer * 1000);
  });

  /**
   * Clears the current poll, archives it, and notifies clients.
   * @param {function} callback - Acknowledgment callback.
   */
  socket.on('clearPoll', (callback) => {
    if (socket.role !== 'teacher') {
      return callback({ success: false, message: 'Not authorized.' });
    }
    if (currentPoll) {
      const totalVotes = currentPoll.answeredStudents.length;
      const finalResults = {};
      currentPoll.options.forEach(option => {
        const voteCount = currentPoll.results[option.text] || 0;
        finalResults[option.text] = totalVotes > 0 ? Math.round((voteCount / totalVotes) * 100) : 0;
      });
      const pollToArchive = { ...currentPoll, results: finalResults, status: 'finished', endedAt: new Date().toISOString() };
      pollHistory.unshift(pollToArchive);
    }
    currentPoll = null;
    io.emit('pollEnded');
    console.log('Poll has been cleared by the teacher.');
    callback({ success: true });
  });

  /**
   * Retrieves the history of completed polls for a teacher.
   * @param {function} callback - Acknowledgment callback with the history data.
   */
  socket.on('getPollHistory', (callback) => {
    if (socket.role !== 'teacher') return callback([]);
    callback(pollHistory);
  });

  /**
   * Retrieves the current live poll data for a teacher.
   * @param {function} callback - Acknowledgment callback with live poll data.
   */
  socket.on('getLivePollData', (callback) => {
    if (currentPoll) {
      const totalVotes = currentPoll.answeredStudents.length;
      const resultsWithPercentages = {};
      currentPoll.options.forEach(option => {
        const voteCount = currentPoll.results[option.text] || 0;
        resultsWithPercentages[option.text] = totalVotes > 0 ? Math.round((voteCount / totalVotes) * 100) : 0;
      });
      callback({
        poll: { ...currentPoll, results: resultsWithPercentages },
        isComplete: students.length > 0 && currentPoll.answeredStudents.length === students.length,
      });
    } else {
      callback(null);
    }
  });

  /**
   * Retrieves the current live poll data for a student.
   * @param {function} callback - Acknowledgment callback with live poll data and answered status.
   */
  socket.on('getStudentPollData', (callback) => {
    if (socket.role === 'student' && currentPoll) {
      const hasAnswered = currentPoll.answeredStudents.some(s => s.id === socket.id);
      callback({ poll: currentPoll, hasAnswered });
    } else {
      callback(null);
    }
  });

  /**
   * Handles a student's submission of answers for a poll.
   * @param {{pollId: string, answers: string[]}} payload - The poll ID and an array of selected option texts.
   * @param {function} callback - Acknowledgment callback.
   */
  socket.on('submitAnswer', ({ pollId, answers }, callback) => {
    if (socket.role !== 'student') return callback({ success: false, message: 'Only students can answer.' });
    if (!currentPoll || currentPoll.id !== pollId) return callback({ success: false, message: 'This poll is no longer active.' });
    if (currentPoll.answeredStudents.some(s => s.id === socket.id)) return callback({ success: false, message: 'You have already answered.' });

    const studentInfo = students.find(s => s.id === socket.id);
    if (studentInfo) {
      currentPoll.answeredStudents.push(studentInfo);
    }
    if (Array.isArray(answers)) {
      answers.forEach(answerText => {
        if (currentPoll.results.hasOwnProperty(answerText)) {
          currentPoll.results[answerText]++;
        }
      });
    }
    broadcastPollUpdate();
    callback({ success: true, message: 'Answer submitted.' });
  });

  /**
   * Handles incoming chat messages from any client.
   * @param {string} messageText - The text of the message.
   * @param {function} callback - Acknowledgment callback.
   */
  socket.on('sendMessage', (messageText, callback) => {
    let senderName = 'Spectator';
    if (socket.role === 'teacher') senderName = 'Teacher';
    else if (socket.role === 'student') {
      const student = students.find(s => s.id === socket.id);
      if (student) senderName = student.name;
    }
    const newMessage = { id: `msg-${Date.now()}`, sender: senderName, text: messageText, socketId: socket.id };
    chatMessages.push(newMessage);
    if (chatMessages.length > 100) chatMessages.shift();
    io.emit('newMessage', newMessage);
    callback({ success: true });
  });

  /**
   * Handles a teacher's request to kick a student.
   * @param {{studentId: string}} payload - The socket ID of the student to kick.
   * @param {function} callback - Acknowledgment callback.
   */
  socket.on('kickStudent', ({ studentId }, callback) => {
    if (socket.role !== 'teacher') return callback({ success: false, message: 'Not authorized.' });
    const studentSocket = io.sockets.sockets.get(studentId);
    if (studentSocket) {
      studentSocket.emit('youHaveBeenKicked', { message: 'You have been removed by the teacher.' });
      studentSocket.disconnect(true);
      callback({ success: true });
    } else {
      callback({ success: false, message: 'Student not found.' });
    }
  });

  /**
   * Handles a client's request to re-establish their session upon reconnection.
   * @param {{role: string, name?: string}} payload - The client's role and name from session storage.
   * @param {function} callback - Acknowledgment callback.
   */
  socket.on('reestablishSession', ({ role, name }, callback) => {
    socket.role = role;
    if (role === 'teacher') {
      teachers = teachers.filter(t => t.id !== socket.id);
      teachers.push({ id: socket.id });
    } else if (role === 'student' && name) {
      const existingStudent = students.find(s => s.name === name);
      if (existingStudent) {
        const oldSocket = io.sockets.sockets.get(existingStudent.id);
        if (oldSocket) {
          return callback({ success: false, message: 'Name is in use in another tab.' });
        }
        existingStudent.id = socket.id;
      } else {
        students.push({ id: socket.id, name });
      }
      broadcastStudentsUpdate();
    }
    if (currentPoll) broadcastPollUpdate();
    callback({ success: true });
  });
  
  /**
   * Handles client disconnections.
   */
  socket.on('disconnect', () => {
    console.log(`User disconnected: ${socket.id}`);
    let wasStudent = false;
    if (socket.role === 'student') {
      if (students.some(s => s.id === socket.id)) wasStudent = true;
      students = students.filter(s => s.id !== socket.id);
      if (currentPoll) {
        currentPoll.answeredStudents = currentPoll.answeredStudents.filter(s => s.id !== socket.id);
        broadcastPollUpdate();
      }
    } else if (socket.role === 'teacher') {
      teachers = teachers.filter(t => t.id !== socket.id);
    }
    if (wasStudent) broadcastStudentsUpdate();
  });
});

// 5. START THE SERVER
const PORT = process.env.PORT || 4000;
server.listen(PORT, () => {
  console.log(`Socket.IO server is running on http://localhost:${PORT}`);
});