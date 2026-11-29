
const express = require("express");
const dotenv = require("dotenv");
const connectDB = require("./db");

dotenv.config();

const app = express();

app.use(express.json());

// Connect to MongoDB
const startServer = async () => {
    await connectDB();

    app.get("/", (req, res) => {
        res.send("Backend and MongoDB are running!");
    });

    app.listen(process.env.PORT || 5000, () => {
        console.log("Server running on port 5000");
    });
};

startServer();
