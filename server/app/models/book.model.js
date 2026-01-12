const sql = require("./db.js");

// Book constructor
const Book = function (book) {
  this.title = book.title;
  this.genre = book.genre;
  this.publication_year = book.publication_year;
  this.author_id = book.author_id;
};

// Create a new book
Book.create = (newBook, result) => {
  sql.query("INSERT INTO Book SET ?", newBook, (err, res) => {
    if (err) {
      console.log("Error creating book: ", err);
      result(err, null);
      return;
    }

    result(null, { book_id: res.insertId, ...newBook });
  });
};

// Get all books
Book.getAll = (result) => {
  sql.query("SELECT * FROM Book", (err, res) => {
    if (err) {
      console.log("Error fetching books: ", err);
      result(null, err);
      return;
    }

    result(null, res);
  });
};

// Get a book by ID
Book.findById = (id, result) => {
  sql.query("SELECT * FROM Book WHERE book_id = ?", id, (err, res) => {
    if (err) {
      console.log("Error fetching book: ", err);
      result(err, null);
      return;
    }

    if (res.length) {
      result(null, res[0]);
    } else {
      result({ kind: "not_found" }, null);
    }
  });
};

// Update a book by ID
Book.updateById = (id, book, result) => {
  const { title, genre, publication_year, author_id } = book;

  sql.query(
    "UPDATE Book SET title = ?, genre = ?, publication_year = ?, author_id = ? WHERE book_id = ?",
    [title, genre, publication_year, author_id, id],
    (err, res) => {
      if (err) {
        console.log("Error updating book: ", err);
        result(null, err);
        return;
      }

      if (res.affectedRows == 0) {
        result({ kind: "not_found" }, null);
        return;
      }

      result(null, { book_id: id, ...book });
    }
  );
};

// Delete a book by ID
Book.remove = (id, result) => {
  sql.query("DELETE FROM Book WHERE book_id = ?", id, (err, res) => {
    if (err) {
      console.log("Error deleting book: ", err);
      result(null, err);
      return;
    }

    if (res.affectedRows == 0) {
      result({ kind: "not_found" }, null);
      return;
    }

    result(null, { message: "Book deleted successfully" });
  });
};

module.exports = Book;
