const express = require('express');
const router = express.Router();
const ApplyMiddleware = require('../Middileware/Auth');
const { createLearner, getLearners, getSingleLearner, deleteLearner, updateLearner, getLearnersByClassId, addLearnerToSubject,
    removeLearnerFromSubject
 } = require('../Controller/learnerctrl');

// Routes
router.post("/", createLearner);
router.post("/addLearnertoSubject", addLearnerToSubject)
router.get("/", getLearners);
// get learners by classId
router.get("/:classId", getLearnersByClassId);
router.get("/:sid", getSingleLearner);
router.patch("/:uid", updateLearner);
router.put("/removeLearnerFromSubject", removeLearnerFromSubject);
router.delete("/:did", deleteLearner);

module.exports = router;
