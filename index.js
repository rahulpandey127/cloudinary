let express = require("express");
let app = express();
let path = require("path");
let multer = require("multer");
let dotenv = require("dotenv");
let mongoose = require("mongoose");
let User = require("./models/User");
const cloudinary = require("cloudinary").v2;
dotenv.config();
const { CloudinaryStorage } = require("multer-storage-cloudinary");

cloudinary.config({
  cloud_name: process.env.CLOUDINARY_CLOUD_NAME,
  api_key: process.env.CLOUDINARY_API_KEY,
  api_secret: process.env.CLOUDINARY_API_SECRET,
});

app.set("view engine", "ejs");
app.set("views", path.join(__dirname, "views"));
app.use(express.static("public"));
app.use(express.urlencoded({ extended: true }));
app.use(express.json());

app.use("/uploads", express.static("uploads"));

// const storage = multer.diskStorage({
//   destination: (req, file, cb) => {
//     cb(null, "uploads/");
//   },
//   filename: (req, file, cb) => {
//     cb(null, Date.now() + path.extname(file.originalname));
//   },
// });

// const fileFilter = (req, file, cb) => {
//   const allowedTypes = /jpeg|jpg|png|webp/;
//   const extname = allowedTypes.test(
//     path.extname(file.originalname).toLowerCase(),
//   );
//   const mimetype = allowedTypes.test(file.mimetype);

//   if (extname && mimetype) {
//     cb(null, true);
//   } else {
//     cb("Only images are allowed!");
//   }
// };

// const upload = multer({
//   storage,
//   fileFilter,
//   limits: { fileSize: 2 * 1024 * 1024 }, // 2MB
// });

// cloudinary
const storage = new CloudinaryStorage({
  cloudinary,
  params: {
    folder: "mern_uploads",
    resource_type: "raw",
    allowed_formats: ["jpg", "jpeg", "png", "webp"],
  },
});

const upload = multer({
  storage: storage,
  limits: { fileSize: 7 * 1024 * 1024 }, // 2MB
});

app.get("/", async (req, res) => {
  let user = await User.find();
  console.log(user);
  res.render("Dashborad", { users: user });
});

app.post("/upload", upload.single("image"), (req, res) => {
  console.log(req.file.filename);
  let user = new User({
    imageUrl: req.file.path,
    public_id: req.file.filename,
  });
  user.save();
  res.redirect("/");
});

let PORT = process.env.PORT;
let dbURL = process.env.MONGO_URL;
const connectDB = async () => {
  try {
    const conn = await mongoose.connect(dbURL);
    console.log("Database connected successfully");
  } catch (error) {
    console.error(error.message);
  }
};
app.listen(3000, () => {
  console.log("Server is running on port 3000");
  connectDB();
});
