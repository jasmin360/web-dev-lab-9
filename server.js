const fs = require("fs");
const path = require("path");
const express = require("express");
const cors = require("cors");
const mongoose = require("mongoose");
const courseRouter = require("./routes/courseRouter");

const app = express();
app.use(express.json());

// locally, read .env; in docker, compose passes the variables in
if (fs.existsSync(".env")) process.loadEnvFile();
const uri = process.env.MONGODB_URI;

const databaseConnect = async () => {
  try {
    await mongoose.connect(uri);
    console.log("connected");
  } catch (error) {
    console.log(error);
  }
};
databaseConnect();

// let the separately deployed front end call this api
if (process.env.CLIENT_URL) {
  app.use(cors({ origin: process.env.CLIENT_URL.replace(/\/$/, "") }));
}

app.use("/courses", courseRouter);

// the built react app (npm run build in client/)
app.use(express.static(path.join(__dirname, "client", "dist")));

const PORT = process.env.PORT || 4000;
app.listen(PORT, "0.0.0.0", () => {
  console.log(`port ${PORT}`);
});