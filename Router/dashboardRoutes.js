const express = require('express');
const router = express.Router();

const { TeacherDashboard,
    AdminDashboard,
    getAdminAnalysis
 } = require('../Controller/dashboard');

// Teacher Dashboard Route
router.get('/teacher/:id', TeacherDashboard);
// Admin Dashboard Route
router.get('/admin', AdminDashboard);
 
// Admin Analysis Route
router.get('/adminAnalysis',getAdminAnalysis);

module.exports = router;