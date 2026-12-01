import express from "express";
import mongoose from "mongoose";
import urlRoutes from "./routes/url.route.js";
import authRoutes from "./routes/auth.route.js";
import cors from "cors";
const app = express();
const port = process.env.PORT;

app.use(express.json());
app.use(cors());

app.use("/api/auth", authRoutes);
app.use("/api/", urlRoutes);

mongoose.connect(process.env.MONGODB_URL)
    .then(() => {
        app.listen(port, () => {
            console.log(`server is running on ${port}`);
        })
    })
    .catch((error) => {
        console.log(error);
    });


