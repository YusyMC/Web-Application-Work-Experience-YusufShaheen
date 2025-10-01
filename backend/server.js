const express = require("express");
const path = require("path");
const cors = require("cors");
const app = express();
const PORT = 3000;
const tasksRouter = require("./routes/tasks");


app.use(cors()); //enables cors
app.use(express.json());

app.use("/api/tasks", tasksRouter);

// static frontend files
app.use(express.static(path.join(__dirname, "../frontend")));

// connects to backend
app.get("/api/backend", (req, res) => {
    res.send("TEST FOR BACKEND!");
});

// Connects to frontend
app.get("*", (req, res) => {
    res.sendFile(path.join(__dirname, "../frontend", "index.html"));
});


// starts server
app.listen(PORT, () => {
    console.log("Server is Running");
});