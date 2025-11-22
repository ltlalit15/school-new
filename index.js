const express = require('express');
const app = express();
const dotenv = require('dotenv');
const morgan = require('morgan');
const connectdb = require('./Config/db');
const cors = require('cors');
const cookieParser = require('cookie-parser');
const bodyParser = require('body-parser');
const router = require('./app'); 

dotenv.config();
connectdb();


app.use(bodyParser.json()); 
app.use(bodyParser.urlencoded({ extended: true }));
app.use(cookieParser());
app.use(morgan('dev'));
app.use(cors({
    origin: "*"
}));

app.get("/", (req, res) => {
    res.send("Welcome to the School Backend API! Everything is working properly.");
  
});


app.use(router);

const PORT = process.env.PORT || 5000;

app.listen(PORT, () => {
    console.log(`Server is running on port ${PORT}..🖐🖐`);
});
