import express from "express";
import authRoute from "./routes/auth.route.js";
import userRoute from "./routes/user.route.js";
import cors from 'cors'
import cookieParser from "cookie-parser";
import cloudinary from 'cloudinary'
import postRoute from './routes/post.route.js'
import notificationRoute from './routes/notificationRoute.js'
const app = express();

import dotenv from "dotenv";
import connectDb from "./db/connectDb.js";



dotenv.config();
cloudinary.config({
  api_key:process.env.CLOUDINARY_API_KEY ,
  secret_key: process.env.CLOUDINARY_API_SECRET_KEY,
  cloud_name: process.env.CLOUDINARY_CLOUD_NAME
})

const PORT = process.env.PORT;

app.use(express.json());
app.use(cookieParser());

app.use(cors({
  origin : 'http://localhost:5173/',
  credentials : true
}))

app.use(express.urlencoded({
  extended : true
}))

app.use("/api/auth", authRoute);
app.use("/api/users", userRoute);
app.use('/api/post',postRoute)
app.use('/api/notification' , notificationRoute)

app.listen(PORT, () => {
  console.log(`port running on ${PORT}`);
  connectDb();
});
