const express = require('express')
const Document = require('../models/Document')
const router = express.Router()

// GET /api/documents - List all documents
router.get('/', async (req, res) => {
  try {
    const documents = await Document.find({}, { yjsState: 0 }) // exclude large yjsState field
      .sort({ updatedAt: -1 })
      .limit(50)
    res.json({ success: true, documents })
  } catch (error) {
    res.status(500).json({ success: false, error: error.message })
  }
})

// GET /api/documents/:id - Get specific document
router.get('/:id', async (req, res) => {
  try {
    const document = await Document.findById(req.params.id)
    if (!document) {
      return res.status(404).json({ success: false, error: 'Document not found' })
    }
    res.json({ success: true, document })
  } catch (error) {
    res.status(500).json({ success: false, error: error.message })
  }
})

// POST /api/documents - Create new document
router.post('/', async (req, res) => {
  try {
    const { id, title } = req.body
    const docId = id || `doc-${Date.now()}-${Math.random().toString(36).substr(2, 9)}`
    
    const existingDoc = await Document.findById(docId)
    if (existingDoc) {
      return res.status(400).json({ success: false, error: 'Document ID already exists' })
    }

    const document = new Document({
      _id: docId,
      title: title || 'Untitled Document'
    })
    await document.save()
    
    res.status(201).json({ success: true, document })
  } catch (error) {
    res.status(500).json({ success: false, error: error.message })
  }
})

// PUT /api/documents/:id - Update document metadata
router.put('/:id', async (req, res) => {
  try {
    const { title, content } = req.body
    const document = await Document.findByIdAndUpdate(
      req.params.id,
      { title, content, updatedAt: Date.now() },
      { new: true, runValidators: true }
    )
    
    if (!document) {
      return res.status(404).json({ success: false, error: 'Document not found' })
    }
    
    res.json({ success: true, document })
  } catch (error) {
    res.status(500).json({ success: false, error: error.message })
  }
})

// DELETE /api/documents/:id - Delete document
router.delete('/:id', async (req, res) => {
  try {
    const document = await Document.findByIdAndDelete(req.params.id)
    if (!document) {
      return res.status(404).json({ success: false, error: 'Document not found' })
    }
    res.json({ success: true, message: 'Document deleted successfully' })
  } catch (error) {
    res.status(500).json({ success: false, error: error.message })
  }
})

module.exports = router
