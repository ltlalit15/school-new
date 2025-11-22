const express = require('express');
const router = express.Router();
const ApplyMiddleware = require('../Middileware/Auth');

// Updated imported functions
const { createClass, getClass, deleteClass, updateClass, getClassById } = require('../Controller/classctrl');

// API routes for class
router.post("/", createClass);
router.get("/", getClass);
router.get("/:id", getClassById);
router.delete("/:did", deleteClass);
router.patch("/:uid", updateClass);

module.exports = router;
