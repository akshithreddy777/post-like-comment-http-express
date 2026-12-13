const express = require("express");
const mongoose = require("mongoose");
const authRoute = require("./routes/authroute");
const loginRoute = require("./routes/loginroute");
const createDB = require("./DB/createDB");
const postRoutes = require("./routes/postRoutes");
const dotenv = require("dotenv");
const cors = require("cors");
dotenv.config();
const app = express();
const PORT = process.env.PORT || 5000;

app.use(cors());
app.use(express.json());
app.use(express.urlencoded({ extended: true }));
app.use("/auth", authRoute);
app.use("/auth", loginRoute);

createDB().then(() => { 
  app.listen(PORT, () => {
    console.log(`Server is running on port ${PORT}`);
  });
});