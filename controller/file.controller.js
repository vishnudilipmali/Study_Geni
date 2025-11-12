import File from "../model/file.model.js";
import cloudinary from "../config/cloud.js";
import path from "path";
import mongoose from "mongoose";
import streamifier from "streamifier";

export const addFile = async (req, res) => {
  try {
    const { title, description, subject } = req.body;

    if (!title || !subject) {
      return res.status(400).json({ message: "Title and subject are required" });
    }

    if (!req.user || !req.user._id) {
      return res.status(401).json({ message: "Unauthorized: user info missing" });
    }

    if (!req.file) {
      return res.status(400).json({ message: "File is required" });
    }

    const originalName = req.file.originalname;
    const ext = path.extname(originalName).toLowerCase();
    const baseName = path.basename(originalName, ext);

    const uploadResult = await new Promise((resolve, reject) => {
      const uploadStream = cloudinary.uploader.upload_stream(
        {
          folder: "studygeni_files",
          resource_type: "raw",
          public_id: `${baseName}_${Date.now()}${ext}`,
          use_filename: true,
          unique_filename: false,
          overwrite: true,
        },
        (error, result) => {
          if (error) reject(error);
          else resolve(result);
        }
      );
      streamifier.createReadStream(req.file.buffer).pipe(uploadStream);
    });

    let fileUrl = uploadResult.secure_url;
    if (!fileUrl.includes("/raw/upload/")) {
      fileUrl = fileUrl.replace("/upload/", "/raw/upload/");
    }

    const newFile = await File.create({
      title,
      description,
      subject,
      fileUrl,
      createdBy: new mongoose.Types.ObjectId(req.user._id),
    });

    res.status(201).json({
      success: true,
      message: "File uploaded successfully",
      file: newFile,
    });
  } catch (error) {
    console.error("Add File Error:", error);
    res.status(500).json({ message: "Internal Server Error", error: error.message });
  }
};

export const getAllFiles = async (req, res) => {
  try {
    const files = await File.find(); // or your DB query

    res.status(200).json({
      success: true,
      files,
    });
  } catch (error) {
    console.error("Error in getAllFiles:", error); // <-- Add this
    res.status(500).json({
      success: false,
      message: "Internal server error",
    });
  }
};

// --------------------------------GET FILES BY ID -----------------------------------------


export const getFileById = async (req, res) => {
    try {
        const {id} = req.params;
        const file = await File.findById(id);

        if(!file){
            return res.status(404).json({
                message : "Book not found"
            })
        }
        res.status(200).json({
            success: true,
       
            file
        })


    } catch (error) {
        res.status(500).json({
            message: "Internal server error"
        })
    }
}