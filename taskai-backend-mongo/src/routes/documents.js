// ============================================================
// src/routes/documents.js — MongoDB version
// ============================================================
const router = require('express').Router()
const multer = require('multer')
const path   = require('path')
const fs     = require('fs')
const { Document } = require('../config/db')
const { authenticate } = require('../middleware/auth')

const storage = multer.diskStorage({
  destination: (req, file, cb) => {
    const uploadDir = path.join(__dirname, '../../uploads')
    if (!fs.existsSync(uploadDir)) fs.mkdirSync(uploadDir, { recursive: true })
    cb(null, uploadDir)
  },
  filename: (req, file, cb) => {
    const unique = Date.now() + '-' + Math.round(Math.random() * 1e9)
    cb(null, unique + path.extname(file.originalname))
  },
})

const allowedTypes = ['application/pdf', 'application/msword',
  'application/vnd.openxmlformats-officedocument.wordprocessingml.document',
  'image/jpeg', 'image/png', 'image/gif', 'image/webp',
  'application/vnd.ms-excel',
  'application/vnd.openxmlformats-officedocument.spreadsheetml.sheet',
  'text/plain']

const upload = multer({
  storage,
  limits: { fileSize: (parseInt(process.env.MAX_FILE_SIZE_MB) || 50) * 1024 * 1024 },
  fileFilter: (req, file, cb) => {
    allowedTypes.includes(file.mimetype) ? cb(null, true) : cb(new Error(`File type not allowed`), false)
  },
})

function getDocType(filename) {
  const ext = path.extname(filename).toLowerCase().slice(1)
  if (ext === 'pdf') return 'pdf'
  if (['doc','docx'].includes(ext)) return 'docx'
  if (['png','jpg','jpeg','gif','webp'].includes(ext)) return 'image'
  if (['xls','xlsx'].includes(ext)) return 'xlsx'
  return 'other'
}

router.get('/', authenticate, async (req, res) => {
  try {
    const { project_id } = req.query
    const docs = await Document.find({ projectId: project_id })
      .populate('uploadedBy', 'id name avatar color')
      .sort({ createdAt: -1 })

    const formatted = docs.map(d => ({
      ...d.toObject(),
      id:              d._id,
      uploader_name:   d.uploadedBy?.name,
      uploader_avatar: d.uploadedBy?.avatar,
      uploader_color:  d.uploadedBy?.color,
    }))
    res.json({ documents: formatted })
  } catch (err) {
    res.status(500).json({ error: 'Failed to fetch documents.' })
  }
})

router.post('/', authenticate, upload.single('file'), async (req, res) => {
  try {
    if (!req.file) return res.status(400).json({ error: 'No file uploaded.' })

    const { project_id } = req.body
    const { originalname, filename, path: filePath, size, mimetype } = req.file

    const doc = await Document.create({
      name:         filename,
      originalName: originalname,
      filePath,
      fileSize:     size,
      mimeType:     mimetype,
      type:         getDocType(originalname),
      projectId:    project_id,
      uploadedBy:   req.user.id,
    })

    res.status(201).json({ document: { ...doc.toObject(), id: doc._id }, message: `${originalname} uploaded successfully!` })
  } catch (err) {
    console.error('Upload error:', err)
    res.status(500).json({ error: 'File upload failed.' })
  }
})

router.delete('/:id', authenticate, async (req, res) => {
  try {
    const doc = await Document.findByIdAndDelete(req.params.id)
    if (!doc) return res.status(404).json({ error: 'Document not found.' })
    if (fs.existsSync(doc.filePath)) fs.unlinkSync(doc.filePath)
    res.json({ message: 'Document deleted.' })
  } catch (err) {
    res.status(500).json({ error: 'Failed to delete document.' })
  }
})

module.exports = router
