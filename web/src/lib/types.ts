
export interface User {
  user_id: number;
  username: string;
  email: string;
  password?: string; // Password should generally not be sent to client
}

export interface Author {
  author_id: number;
  name: string;
}

export interface Book {
  book_id: number;
  title: string;
  genre: string;
  publication_year: number;
  author_id: number;
  author?: Author; // Optional: for displaying author name with book
}

export interface BookClub {
  club_id: number;
  club_name: string;
  created_by: number;
  creator?: User; // Optional: for displaying creator name
}

export interface Membership {
  membership_id: number;
  user_id: number;
  club_id: number;
  user?: User; // Optional
  club?: BookClub; // Optional
}

export interface Purchase {
  purchase_id: number;
  user_id: number;
  book_id: number;
  book?: Book; // Optional
}

export interface ReadingProgress {
  progress_id: number;
  user_id: number;
  book_id: number;
  page_number: number;
  status: "In Progress" | "Completed" | "To Read";
  book?: Book; // Optional
}

// API Response Types
export interface ApiResponse<T> {
  message?: string;
  data?: T;
  // For direct array responses or single object responses
  // sometimes the API might return the data directly
  [key: string]: any; 
}
