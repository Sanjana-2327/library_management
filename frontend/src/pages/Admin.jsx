import React, { useState } from 'react';
import api from '../api';
import { useNavigate } from 'react-router-dom';
import { useAuth } from '../context/AuthContext';

export default function Admin() {
  // Get the current logged-in user from AuthContext
  const { user } = useAuth();
  // Navigation hook for redirecting
  const nav = useNavigate();
  // Form state for adding a new book
  const [form, setForm] = useState({ title: '', author: '', isbn: '' });

  // Redirect to home if the user is not an admin
  if (user?.role !== 'ADMIN') nav('/');

  // Handle form input changes and submission
  const onChange = (e) => setForm({ ...form, [e.target.name]: e.target.value });

  const onSubmit = async (e) => {
    e.preventDefault();

    // Send POST request to backend to add new book
    await api.post('/api/books', form);
    setForm({ title: '', author: '', isbn: '' });
    alert('Book added');
  };

  return (
    <div className="container">
      <h2>Add New Book</h2>
      <form onSubmit={onSubmit} className="card row" style={{ flexDirection: 'column', gap: 10, maxWidth: 520 }}>
        <input name="title" placeholder="Title" value={form.title} onChange={onChange} required />
        <input name="author" placeholder="Author" value={form.author} onChange={onChange} required />
        <input name="isbn" placeholder="ISBN" value={form.isbn} onChange={onChange} required />
        <button type="submit">Add Book</button>
        <a href="/">Back</a>
      </form>
    </div>
  );
}
