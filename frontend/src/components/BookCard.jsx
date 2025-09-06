import React from 'react';

export default function BookCard({ book, onBorrow, onReturn, isAdmin, isBorrower }) {
  return (
    <div className="card">
      <h3>{book.title}</h3>
      <p>By {book.author}</p>
      <p className="badge">ISBN: {book.isbn}</p>
      <div className="actions" style={{ marginTop: 8 }}>
        {book.available ? (
          <button onClick={() => onBorrow(book._id)}>Borrow</button>
        ) : (
          <>
            <span className="badge">Borrowed</span>
            {(isBorrower || isAdmin) && (
              <button onClick={() => onReturn(book._id)}>Return</button>
            )}
          </>
        )}
      </div>
    </div>
  );
}
