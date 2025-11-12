import mongoose  from "mongoose";

const fileSchema = new mongoose.Schema({
  title: {
    type: String,
    required: true,
  },
  description: { // ✅ fixed spelling
    type: String,
  },
  subject: {
    type: String,
    required: true,
  },
  fileUrl: {
    type: String,
  },
  createdBy: { // ✅ fixed spelling
    type: mongoose.Schema.Types.ObjectId,
    ref: "User",
    required: true,
  },
});

const File = mongoose.model("File", fileSchema);
export default File;