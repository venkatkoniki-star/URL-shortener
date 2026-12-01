import Url from "../models/url.model.js";
import crypto from "crypto";

export async function generateShortUrl(req, res) {
  try {
    const { originalUrl } = req.body;

    if (!originalUrl) {
      return res.status(400).json({
        message: "Please provide a URL",
      });
    }

    let formattedUrl = originalUrl.trim();
    if (!/^https?:\/\//i.test(formattedUrl)) {
      formattedUrl = `https://${formattedUrl}`;
    }

    try {
      new URL(formattedUrl);
    } catch {
      return res.status(400).json({
        message: "Invalid URL format",
      });
    }

    const shortCode = crypto.randomBytes(3).toString("hex");

    const newUrl = await Url.create({
      originalUrl: formattedUrl,
      shortCode,
      userId: req.user?.userId,
    });

    const shortUrl = `${req.protocol}://${req.get("host")}/api/${shortCode}`;

    return res.status(201).json({
      ...newUrl.toObject(),
      shortUrl,
    });
  } catch (error) {
    return res.status(500).json({
      error: "Server error",
    });
  }
}

export async function getMyUrls(req, res) {
  try {
    const urls = await Url.find({ userId: req.user.userId }).sort({ createdAt: -1 });

    const baseUrl = `${req.protocol}://${req.get("host")}/api`;
    const formattedUrls = urls.map((url) => ({
      ...url.toObject(),
      shortUrl: `${baseUrl}/${url.shortCode}`,
    }));

    return res.status(200).json(formattedUrls);
  } catch (error) {
    return res.status(500).json({
      error: "Server error",
    });
  }
}

export async function deleteUrl(req, res) {
  try {
    const { id } = req.params;

    const deletedUrl = await Url.findOneAndDelete({
      _id: id,
      userId: req.user.userId,
    });

    if (!deletedUrl) {
      return res.status(404).json({
        message: "URL not found or unauthorized",
      });
    }

    return res.status(200).json({
      message: "URL deleted successfully",
    });
  } catch (error) {
    return res.status(500).json({
      error: "Server error",
    });
  }
}

export async function getShortCode(req, res) {
  try {
    const { shortCode } = req.params;
    const url = await Url.findOne({ shortCode });

    if (!url) {
      return res.status(404).json({
        message: "URL not found",
      });
    }

    url.clicks++;
    await url.save();

    return res.redirect(url.originalUrl);
  } catch (error) {
    console.error(error);
    return res.status(500).json({
      error: "Server error",
    });
  }
}
