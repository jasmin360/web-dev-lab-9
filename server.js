const express = require("express");
const mongoose = require("mongoose");
const courseRouter = require("./routes/courseRouter");

const app = express();
app.use(express.json());

const uri = "mongodb+srv://jasminibrahimfathy123_db_user:OLxlCf3zDorxhUlt@cluster0.6iwn5bb.mongodb.net/";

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