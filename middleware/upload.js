const multer = require('multer');
const path = require('path');
const fs = require('fs');

const UPLOAD_DIR = process.env.UPLOAD_DIR || 'uploads';
const MAX_UPLOAD_SIZE_MB = Number(process.env.MAX_UPLOAD_SIZE_MB) || 5;

/**
 * Storage is abstracted behind this module so switching to S3/Cloudinary
 * later only requires changing this file, not every controller that
 * uploads a file. STORAGE_DRIVER env var controls the active driver;
 * only 'local' is implemented for now per the current requirements.
 */
const attendanceDir = path.join(process.cwd(), UPLOAD_DIR, 'attendance');
const profileDir = path.join(process.cwd(), UPLOAD_DIR, 'profiles');
const payslipDir = path.join(process.cwd(), UPLOAD_DIR, 'payslips');

[attendanceDir, profileDir, payslipDir].forEach((dir) => {
  if (!fs.existsSync(dir)) fs.mkdirSync(dir, { recursive: true });
});

const storage = multer.diskStorage({
  destination: (req, file, cb) => {
    if (file.fieldname === 'profilePhoto') return cb(null, profileDir);
    cb(null, attendanceDir);
  },
  filename: (req, file, cb) => {
    const uniqueSuffix = `${Date.now()}-${Math.round(Math.random() * 1e9)}`;
    cb(null, `${file.fieldname}-${uniqueSuffix}${path.extname(file.originalname)}`);
  },
});

const fileFilter = (req, file, cb) => {
  const allowed = /jpeg|jpg|png|webp/;
  const extValid = allowed.test(path.extname(file.originalname).toLowerCase());
  const mimeValid = allowed.test(file.mimetype);
  if (extValid && mimeValid) return cb(null, true);
  cb(new Error('Only image files (jpg, jpeg, png, webp) are allowed'));
};

const upload = multer({
  storage,
  fileFilter,
  limits: { fileSize: MAX_UPLOAD_SIZE_MB * 1024 * 1024 },
});

module.exports = upload;
