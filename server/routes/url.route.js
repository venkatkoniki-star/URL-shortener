import express from "express";
import {
  generateShortUrl,
  getShortCode,
  getMyUrls,
  deleteUrl,
} from "../controllers/url.controller.js";
import { authenticateUser } from "../middlewares/auth.middleware.js";

const urlRoutes = express.Router();

urlRoutes.post("/shorten", authenticateUser, generateShortUrl);
urlRoutes.get("/my-urls", authenticateUser, getMyUrls);
urlRoutes.delete("/urls/:id", authenticateUser, deleteUrl);
urlRoutes.get("/:shortCode", getShortCode);

export default urlRoutes;
