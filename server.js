const fs = require("fs");
const express = require("express");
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

app.use("/courses", courseRouter);

const PORT =4000;
app.listen(PORT, () => {
  console.log(`port ${PORT}`);
});