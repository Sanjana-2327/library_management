import React, { useEffect, useMemo, useState } from 'react';
import api from '../api';
import BookCard from '../components/BookCard';
import { useAuth } from '../context/AuthContext';

export default function Books() {
  // Get logged-in user info and logout function from AuthContext
  const { user, logout } = useAuth();

  // State for storing all books
  const [books, setBooks] = useState([]);

  // State for search query
  const [q, setQ] = useState('');

  // Check if the current user is an Admin
  const isAdmin = user?.role === 'ADMIN';

  // Function to load all books from backend
  const load = async () => {
    const res = await api.get('/api/books');
    setBooks(res.data);
  };

  // Load books when component mounts
  useEffect(() => { load(); }, []);

  // Filter books by search query (title or author)
  const filtered = useMemo(() => {
    const s = q.trim().toLowerCase(); // normalize search text
    if (!s) return books; // if no query, return all books
    return books.filter(
      b =>
        b.title.toLowerCase().includes(s) ||
        b.author.toLowerCase().includes(s)
    );
  }, [books, q]);

  // Borrow a book by ID, then reload list
  const borrow = async (id) => {
    await api.patch(`/api/books/${id}/borrow`);
    await load();
  };

  // Return a book by ID, then reload list
  const ret = async (id) => {
    await api.patch(`/api/books/${id}/return`);
    await load();
  };

  return (
    <div>
      {/* Header with user info and logout */}
      <header>
        <div className="container">
          <h1 className="site-title">Library</h1>
          <div className="user-info">
            {/* Show username and role */}
            <span className="user-box">{user.name} · {user.role}</span>
            {/* Link to admin panel */}
            <a href="/admin" className="role-badge">Add new books</a>
            {/* Logout button */}
            <button className="logout-btn" onClick={logout}>Logout</button>
          </div>
        </div>
      </header>

      {/* Main content container */}
      <div className="container">
        {/* Search bar + total count */}
        <div
          className="row"
          style={{ alignItems: 'center', justifyContent: 'space-between' }}
        >
          <input
            placeholder="Search by title or author"
            value={q}
            onChange={(e) => setQ(e.target.value)}
            style={{ flex: 1 }}
          />
          <span className="badge">Total: {filtered.length}</span>
        </div>

        {/* Book grid */}
        <div className="grid" style={{ marginTop: 12 }}>
          {filtered.map(b => (
            <BookCard
              key={b._id}
              book={b}
              onBorrow={borrow}          // borrow handler
              onReturn={ret}             // return handler
              isAdmin={isAdmin}          // flag if current user is admin
              isBorrower={String(b.borrower) === user.id} // check if current user borrowed this book
            />
          ))}
        </div>
      </div>
    </div>
  );
}
