const mongoose = require('mongoose')

const documentSchema = new mongoose.Schema({
  _id: { type: String, required: true }, // use custom string ID (docId)
  title: { type: String, default: 'Untitled Document' },
  content: { type: String, default: '' }, // JSON stringified Quill delta or plain text
  yjsState: { type: String }, // base64 encoded Yjs document state for persistence
  createdAt: { type: Date, default: Date.now },
  updatedAt: { type: Date, default: Date.now },
  collaborators: [{ type: String }] // array of user IDs/names
}, { _id: false }) // disable auto ObjectId since we use custom string _id

documentSchema.pre('save', function(next) {
  this.updatedAt = Date.now()
  next()
})

module.exports = mongoose.model('Document', documentSchema)
