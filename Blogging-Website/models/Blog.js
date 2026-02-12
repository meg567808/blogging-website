const mongoose = require('mongoose');
const slugify = require('slugify');
const { JSDOM } = require('jsdom');
const domPurify = require('dompurify');
const { stripHtml } = require('string-strip-html');

// Initialize domPurify with JSDOM
const htmlPurify = domPurify(new JSDOM().window);

const blogSchema = new mongoose.Schema({
  title: { type: String, required: true },
  metaDescription: { type: String },
  author: { type: String, required: true },
  twitter: { type: String, required: true },
  instagram: { type: String, required: true },
  website: { type: String },
  aboutAuthor: { type: String },
  description: { type: String, required: true },
  snippet: { type: String },
  img: { type: String },
  slug: { type: String, unique: true },
  likeCount: { type: [String], default: [] },
  tags: { type: [String], default: [] },
  metaKeywords: { type: String }
}, { timestamps: true });

// Pre-validation hook: sanitize description, create snippet, and generate slug
blogSchema.pre('validate', function (next) {
  if (this.description) {
    this.description = htmlPurify.sanitize(this.description);
    this.snippet = stripHtml(this.description.substring(0, 200)).result;
  }

  if (this.title) {
    this.slug = slugify(this.title, { lower: true, strict: true });
  }

  next();
});

module.exports = mongoose.model('Blog', blogSchema);
