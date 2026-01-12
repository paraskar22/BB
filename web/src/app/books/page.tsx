"use client";

import type { Book, Author } from "@/lib/types";
import {
  getBooks,
  createBook,
  updateBook,
  deleteBook,
  getAuthors,
} from "@/lib/api";
import { useEffect, useState, useCallback } from "react";
import { Button } from "@/components/ui/button";
import {
  Card,
  CardContent,
  CardDescription,
  CardFooter,
  CardHeader,
  CardTitle,
} from "@/components/ui/card";
import {
  Dialog,
  DialogContent as FormDialogContent,
  DialogHeader as FormDialogHeader,
  DialogTitle as FormDialogTitle,
  DialogClose,
  DialogFooter as FormDialogFooter,
} from "@/components/ui/dialog";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import {
  Select,
  SelectContent,
  SelectItem,
  SelectTrigger,
  SelectValue,
} from "@/components/ui/select";
import { useToast } from "@/hooks/use-toast";
import Image from "next/image";
import {
  PlusCircle,
  Edit,
  Trash2,
  BookOpen,
  Search,
  Filter,
  AlertTriangle,
} from "lucide-react";
import { useAuth } from "@/hooks/useAuth";
import {
  AlertDialog,
  AlertDialogAction,
  AlertDialogCancel,
  AlertDialogContent,
  AlertDialogDescription,
  AlertDialogFooter,
  AlertDialogHeader,
  AlertDialogTitle,
} from "@/components/ui/alert-dialog";

interface BookFormData {
  title: string;
  genre: string;
  publication_year: number;
  author_id: number;
}

const ALL_GENRES_SELECT_VALUE = "__ALL_GENRES__"; // Special value for "All Genres"

export default function BooksPage() {
  const [books, setBooks] = useState<Book[]>([]);
  const [authors, setAuthors] = useState<Author[]>([]);
  const [isLoading, setIsLoading] = useState(true);
  const [searchTerm, setSearchTerm] = useState("");
  const [filterGenre, setFilterGenre] = useState(""); // Stores the actual genre for filtering, "" means all
  const [selectedBook, setSelectedBook] = useState<Book | null>(null);
  const [isFormDialogOpen, setIsFormDialogOpen] = useState(false);
  const [isDeleteDialogOpen, setIsDeleteDialogOpen] = useState(false);
  const [bookToDelete, setBookToDelete] = useState<Book | null>(null);
  const [dataError, setDataError] = useState<string | null>(null);

  const { toast } = useToast();
  const { user } = useAuth();

  const fetchBooksAndAuthors = useCallback(async () => {
    setIsLoading(true);
    setDataError(null);
    try {
      const [booksData, authorsData] = await Promise.all([
        getBooks(),
        getAuthors(),
      ]);

      if (!Array.isArray(booksData)) {
        console.error("Received non-array for booksData:", booksData);
        setDataError("Failed to load books. The data format was unexpected.");
        setBooks([]);
      } else {
        const booksWithAuthors = booksData.map((book) => {
          const author = Array.isArray(authorsData)
            ? authorsData.find((a) => a.author_id === book.author_id)
            : null;
          return { ...book, author };
        });
        setBooks(booksWithAuthors);
      }

      if (!Array.isArray(authorsData)) {
        console.error("Received non-array for authorsData:", authorsData);
        setAuthors([]);
      } else {
        setAuthors(authorsData);
      }
    } catch (e: unknown) {
      const errorMessage =
        e instanceof Error ? e.message : "An unexpected error occurred";
      toast({
        title: "Error Fetching Data",
        description: `Could not fetch books or authors: ${errorMessage}`,
        variant: "destructive",
      });
      console.error("Full error in fetchBooksAndAuthors (BooksPage):", e);
      setDataError(errorMessage);
    } finally {
      setIsLoading(false);
    }
  }, [toast]);

  useEffect(() => {
    fetchBooksAndAuthors();
  }, [fetchBooksAndAuthors]);

  const handleFormSubmit = async (formData: BookFormData) => {
    try {
      if (selectedBook) {
        await updateBook(selectedBook.book_id, formData);
        toast({ title: "Success", description: "Book updated successfully." });
      } else {
        await createBook(formData);
        toast({ title: "Success", description: "Book created successfully." });
      }
      fetchBooksAndAuthors();
      setIsFormDialogOpen(false);
      setSelectedBook(null);
    } catch (e: unknown) {
      const errorMessage =
        e instanceof Error ? e.message : "Failed to save book";
      toast({
        title: "Error Saving Book",
        description: errorMessage,
        variant: "destructive",
      });
      console.error("Full error in handleFormSubmit (BooksPage):", e);
    }
  };

  const handleDeleteBook = async () => {
    if (!bookToDelete) return;
    try {
      await deleteBook(bookToDelete.book_id);
      toast({ title: "Success", description: "Book deleted successfully." });
      fetchBooksAndAuthors();
      setIsDeleteDialogOpen(false);
      setBookToDelete(null);
    } catch (e: unknown) {
      const errorMessage =
        e instanceof Error ? e.message : "Failed to delete book";
      toast({
        title: "Error Deleting Book",
        description: errorMessage,
        variant: "destructive",
      });
      console.error("Full error in handleDeleteBook (BooksPage):", e);
    }
  };

  const openFormDialog = (book?: Book) => {
    setSelectedBook(book || null);
    setIsFormDialogOpen(true);
  };

  const openDeleteDialog = (book: Book) => {
    setBookToDelete(book);
    setIsDeleteDialogOpen(true);
  };

  const allGenres = Array.from(
    new Set(
      (Array.isArray(books) ? books : [])
        .map((book) => book.genre)
        .filter(Boolean)
    )
  );

  const handleGenreFilterChange = (selectedValue: string) => {
    if (selectedValue === ALL_GENRES_SELECT_VALUE) {
      setFilterGenre(""); // Use empty string for actual filtering logic
    } else {
      setFilterGenre(selectedValue);
    }
  };

  // Value for the Select component: use placeholder if filterGenre is ""
  const genreSelectValue =
    filterGenre === "" ? ALL_GENRES_SELECT_VALUE : filterGenre;

  if (isLoading)
    return (
      <div className="flex justify-center items-center h-64">
        <BookOpen className="h-12 w-12 animate-spin text-primary" />{" "}
        <p className="ml-4 text-lg">Loading books...</p>
      </div>
    );

  if (dataError) {
    return (
      <div className="container mx-auto py-8 text-center">
        <AlertTriangle className="mx-auto h-16 w-16 text-destructive mb-4" />
        <h2 className="text-2xl font-semibold text-destructive mb-2">
          Error Loading Books
        </h2>
        <p className="text-muted-foreground mb-4">{dataError}</p>
        <Button onClick={fetchBooksAndAuthors}>Try Again</Button>
      </div>
    );
  }

  const validBooks = Array.isArray(books) ? books : [];
  const filteredBooks = validBooks
    .filter(
      (book) =>
        book &&
        typeof book.title === "string" &&
        book.title.toLowerCase().includes(searchTerm.toLowerCase())
    )
    .filter((book) => (filterGenre ? book.genre === filterGenre : true));

  return (
    <div className="container mx-auto py-8">
      <div className="flex flex-col md:flex-row justify-between items-center mb-8 gap-4">
        <h1 className="text-4xl font-bold text-primary">Book Catalog</h1>
        {user && (
          <Button
            onClick={() => openFormDialog()}
            className="bg-accent hover:bg-accent/90 text-accent-foreground"
          >
            <PlusCircle className="mr-2 h-5 w-5" /> Add New Book
          </Button>
        )}
      </div>

      <div className="mb-8 p-4 bg-card rounded-lg shadow-md flex flex-col md:flex-row gap-4 items-center">
        <div className="relative flex-grow w-full md:w-auto">
          <Input
            type="text"
            placeholder="Search books by title..."
            value={searchTerm}
            onChange={(e) => setSearchTerm(e.target.value)}
            className="pl-10"
          />
          <Search className="absolute left-3 top-1/2 transform -translate-y-1/2 h-5 w-5 text-muted-foreground" />
        </div>
        <div className="relative flex-grow w-full md:w-auto">
          <Select
            value={genreSelectValue}
            onValueChange={handleGenreFilterChange}
          >
            <SelectTrigger className="w-full md:w-[200px] pl-10">
              <Filter className="absolute left-3 top-1/2 transform -translate-y-1/2 h-5 w-5 text-muted-foreground" />
              <SelectValue placeholder="Filter by genre" />
            </SelectTrigger>
            <SelectContent>
              <SelectItem value={ALL_GENRES_SELECT_VALUE}>
                All Genres
              </SelectItem>
              {allGenres.map((genre) => (
                <SelectItem key={genre} value={genre}>
                  {genre}
                </SelectItem>
              ))}
            </SelectContent>
          </Select>
        </div>
      </div>

      {filteredBooks.length === 0 && !isLoading ? (
        <div className="text-center py-12">
          <BookOpen className="mx-auto h-16 w-16 text-muted-foreground mb-4" />
          <p className="text-xl text-muted-foreground">
            No books found matching your criteria.
          </p>
          {searchTerm || filterGenre ? (
            <p className="text-sm text-muted-foreground mt-2">
              Try adjusting your search or filters.
            </p>
          ) : (
            <p className="text-sm text-muted-foreground mt-2">
              Perhaps add some new books to our collection?
            </p>
          )}
        </div>
      ) : (
        <div className="grid md:grid-cols-2 lg:grid-cols-3 xl:grid-cols-4 gap-6">
          {filteredBooks.map((book) => (
            <Card
              key={book.book_id}
              className="flex flex-col overflow-hidden shadow-lg hover:shadow-xl transition-shadow duration-300"
            >
              <div className="relative h-48 w-full">
                <Image
                  src={`https://picsum.photos/seed/${book.book_id}/400/300`}
                  alt={book.title}
                  data-ai-hint="book cover"
                  fill
                  sizes="(max-width: 768px) 100vw, (max-width: 1200px) 50vw, 33vw"
                  className="object-cover"
                />
              </div>
              <CardHeader>
                <CardTitle
                  className="text-xl text-primary truncate"
                  title={book.title}
                >
                  {book.title}
                </CardTitle>
                <CardDescription>
                  By {book.author ? book.author.name : "Unknown Author"} (
                  {book.publication_year})
                </CardDescription>
              </CardHeader>
              <CardContent className="flex-grow">
                <p className="text-sm text-muted-foreground">
                  Genre:{" "}
                  <span className="font-medium text-foreground">
                    {book.genre}
                  </span>
                </p>
              </CardContent>
              <CardFooter className="flex justify-between items-center">
                <div></div>
                {/* <Button variant="outline" size="sm" className="text-primary border-primary hover:bg-primary/10">View Details</Button> */}
                {user && (
                  <div className="flex gap-2">
                    <Button
                      variant="ghost"
                      size="icon"
                      onClick={() => openFormDialog(book)}
                      className="text-muted-foreground hover:text-primary"
                    >
                      <Edit className="h-4 w-4" />
                    </Button>
                    <Button
                      variant="ghost"
                      size="icon"
                      onClick={() => openDeleteDialog(book)}
                      className="text-muted-foreground hover:text-destructive"
                    >
                      <Trash2 className="h-4 w-4" />
                    </Button>
                  </div>
                )}
              </CardFooter>
            </Card>
          ))}
        </div>
      )}

      <BookFormDialog
        isOpen={isFormDialogOpen}
        setIsOpen={setIsFormDialogOpen}
        book={selectedBook}
        authors={authors}
        onSubmit={handleFormSubmit}
      />

      <AlertDialog
        open={isDeleteDialogOpen}
        onOpenChange={setIsDeleteDialogOpen}
      >
        <AlertDialogContent>
          <AlertDialogHeader>
            <AlertDialogTitle>Delete Book</AlertDialogTitle>
            <AlertDialogDescription>
              Are you sure you want to delete "{bookToDelete?.title}"? This
              action cannot be undone.
            </AlertDialogDescription>
          </AlertDialogHeader>
          <AlertDialogFooter>
            <AlertDialogCancel>Cancel</AlertDialogCancel>
            <AlertDialogAction
              onClick={handleDeleteBook}
              className={buttonVariants({ variant: "destructive" })}
            >
              Delete
            </AlertDialogAction>
          </AlertDialogFooter>
        </AlertDialogContent>
      </AlertDialog>
    </div>
  );
}

interface BookFormDialogProps {
  isOpen: boolean;
  setIsOpen: (open: boolean) => void;
  book: Book | null;
  authors: Author[];
  onSubmit: (data: BookFormData) => void;
}

function BookFormDialog({
  isOpen,
  setIsOpen,
  book,
  authors,
  onSubmit,
}: BookFormDialogProps) {
  const [formData, setFormData] = useState<BookFormData>({
    title: "",
    genre: "",
    publication_year: new Date().getFullYear(),
    author_id: 0,
  });

  useEffect(() => {
    if (isOpen) {
      // ensure form resets or populates only when dialog becomes visible or book changes
      if (book) {
        setFormData({
          title: book.title,
          genre: book.genre,
          publication_year: book.publication_year,
          author_id: book.author_id,
        });
      } else {
        setFormData({
          title: "",
          genre: "",
          publication_year: new Date().getFullYear(),
          author_id: authors.length > 0 ? authors[0].author_id : 0,
        });
      }
    }
  }, [book, authors, isOpen]);

  const handleChange = (
    e: React.ChangeEvent<HTMLInputElement | HTMLSelectElement>
  ) => {
    const { name, value } = e.target;
    setFormData((prev) => ({
      ...prev,
      [name]:
        name === "publication_year" || name === "author_id"
          ? Number(value)
          : value,
    }));
  };

  const handleSelectChange = (value: string) => {
    setFormData((prev) => ({ ...prev, author_id: Number(value) }));
  };

  const handleSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    const finalFormData = { ...formData };
    // Ensure author_id is set if not explicitly changed and authors exist
    if (finalFormData.author_id === 0 && authors.length > 0) {
      finalFormData.author_id = authors[0].author_id;
    } else if (authors.length === 0) {
      // Handle case with no authors
      finalFormData.author_id = 0; // Or some other indicator for no author
    }
    onSubmit(finalFormData);
  };

  return (
    <Dialog open={isOpen} onOpenChange={setIsOpen}>
      <FormDialogContent>
        <FormDialogHeader>
          <FormDialogTitle>
            {book ? "Edit Book" : "Add New Book"}
          </FormDialogTitle>
        </FormDialogHeader>
        <form onSubmit={handleSubmit} className="space-y-4 py-4">
          <div>
            <Label htmlFor="title">Title</Label>
            <Input
              id="title"
              name="title"
              value={formData.title}
              onChange={handleChange}
              required
            />
          </div>
          <div>
            <Label htmlFor="genre">Genre</Label>
            <Input
              id="genre"
              name="genre"
              value={formData.genre}
              onChange={handleChange}
              required
            />
          </div>
          <div>
            <Label htmlFor="publication_year">Publication Year</Label>
            <Input
              id="publication_year"
              name="publication_year"
              type="number"
              value={formData.publication_year}
              onChange={handleChange}
              required
            />
          </div>
          <div>
            <Label htmlFor="author_id">Author</Label>
            <Select
              name="author_id"
              value={String(formData.author_id)}
              onValueChange={handleSelectChange}
              required={authors.length > 0}
            >
              <SelectTrigger>
                <SelectValue placeholder="Select an author" />
              </SelectTrigger>
              <SelectContent>
                {authors.length === 0 ? (
                  <SelectItem value="0" disabled>
                    No authors available
                  </SelectItem>
                ) : (
                  authors.map((author) => (
                    <SelectItem
                      key={author.author_id}
                      value={String(author.author_id)}
                    >
                      {author.name}
                    </SelectItem>
                  ))
                )}
              </SelectContent>
            </Select>
            {authors.length === 0 && (
              <p className="text-xs text-muted-foreground mt-1">
                Create an author first to assign one.
              </p>
            )}
          </div>
          <FormDialogFooter>
            <DialogClose asChild>
              <Button type="button" variant="outline">
                Cancel
              </Button>
            </DialogClose>
            <Button
              type="submit"
              className="bg-primary hover:bg-primary/90 text-primary-foreground"
            >
              {book ? "Save Changes" : "Add Book"}
            </Button>
          </FormDialogFooter>
        </form>
      </FormDialogContent>
    </Dialog>
  );
}

// Helper function to get buttonVariants class names
const buttonVariants = (options: {
  variant:
    | "destructive"
    | "default"
    | "outline"
    | "secondary"
    | "ghost"
    | "link"
    | null
    | undefined;
}) => {
  // This is a simplified mock. In a real scenario, you'd import `buttonVariants` from "@/components/ui/button"
  // and use it directly if Shadcn's setup makes it available, or replicate its logic.
  if (options.variant === "destructive")
    return "bg-destructive text-destructive-foreground hover:bg-destructive/90";
  // Add other variants as needed
  return "";
};
