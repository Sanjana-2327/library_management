import { Router } from 'express';
import Book from '../models/Book.js';
import { authenticate, authorize } from '../middleware/auth.js';

const router = Router();

// Add new book (Admin)
router.post('/', authenticate, authorize('ADMIN'), async (req, res) => {
  try {
    const { title, author, isbn } = req.body;
    const book = await Book.create({ title, author, isbn, available: true });
    res.status(201).json(book);
  } catch (e) {
    res.status(400).json({ message: e.message });
  }
});

// Fetch all books (optional filter by availability)
router.get('/', async (req, res) => {
  const { available } = req.query;
  const filter = {};
  if (available === 'true') filter.available = true;
  if (available === 'false') filter.available = false;
  const books = await Book.find(filter).sort({ createdAt: -1 });
  res.json(books);
});

// Convenience: only available
router.get('/available', async (req, res) => {
  const books = await Book.find({ available: true }).sort({ createdAt: -1 });
  res.json(books);
});

// Borrow (Member)
router.patch('/:id/borrow', authenticate, authorize('MEMBER', 'ADMIN'), async (req, res) => {
  const { id } = req.params;
  const book = await Book.findById(id);
  if (!book) return res.status(404).json({ message: 'Book not found' });
  if (!book.available) return res.status(400).json({ message: 'Book already borrowed' });
  book.available = false;
  book.borrower = req.user.id;
  await book.save();
  res.json(book);
});

// Return (Member/Admin)
router.patch('/:id/return', authenticate, authorize('MEMBER', 'ADMIN'), async (req, res) => {
  const { id } = req.params;
  const book = await Book.findById(id);
  if (!book) return res.status(404).json({ message: 'Book not found' });
  if (book.available) return res.status(400).json({ message: 'Book is not borrowed' });
  // Allow return by borrower or admin
  if (req.user.role !== 'ADMIN' && String(book.borrower) !== req.user.id) {
    return res.status(403).json({ message: 'Only borrower or admin can return' });
  }
  book.available = true;
  book.borrower = null;
  await book.save();
  res.json(book);
});

export default router;
