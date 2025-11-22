const express = require('express');
const router = express.Router();

// Import routes
const authRoutes = require('./Router/authRoutes');
const TeachersRoutes = require('./Router/teacherRoutes');
const productsRoutes = require('./Router/productsRoutes');
const classRoutes= require('./Router/ClassRoutes')
const learnerRoutes= require('./Router/learnerRoutes')
const subjectRoutes= require('./Router/subjectroute')
const taskRoutes= require('./Router/taskRoutes')
const dashboardRoutes= require('./Router/dashboardRoutes')

// Use routes
router.use('/api/teacher', TeachersRoutes);
router.use('/api/class', classRoutes);
router.use('/api/learner', learnerRoutes);
router.use('/api/subject', subjectRoutes);
router.use('/api/products', productsRoutes);
router.use('/api/auth',  authRoutes);
router.use('/api/tasks',taskRoutes);
router.use('/api/dashboard', dashboardRoutes);

module.exports = router;

