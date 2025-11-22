const express = require('express');
const router = express.Router();
const { createproduct, getproduct, singleproduct, deleteproduct, Updateproduct } = require("../Controller/productctrl");
const upload = require("../Middileware/Multer");
const ApplyMiddleware = require('../Middileware/Auth');

// API routes for products
router.post("/",ApplyMiddleware, upload.array('images', 10), createproduct);
router.get("/", ApplyMiddleware,  getproduct);
router.get("/:sid",  ApplyMiddleware,singleproduct);
router.delete("/:did",ApplyMiddleware ,deleteproduct);
router.patch("/:uid", ApplyMiddleware,Updateproduct);

module.exports = router;
