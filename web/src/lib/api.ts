import type { ApiResponse, Author, Book, BookClub, Membership, Purchase, ReadingProgress, User } from "./types";

const API_BASE_URL = process.env.NEXT_PUBLIC_API_BASE_URL || "https://1941-2601-84-8b01-21f0-9991-aca8-2ba6-211c.ngrok-free.app/api";

// Custom ApiError class
export class ApiError extends Error {
  constructor(message: string, public status: number, public url: string, public data?: any) {
    super(message);
    this.name = 'ApiError';
    // Ensure 'instanceof ApiError' works correctly
    Object.setPrototypeOf(this, ApiError.prototype);
  }
}

async function request<T>(
  endpoint: string,
  options: RequestInit = {}
): Promise<T> {
  const url = `${API_BASE_URL}${endpoint}`;
  
  const finalHeaders: HeadersInit = {
    'ngrok-skip-browser-warning': 'true', // Added to potentially bypass Ngrok browser warning pages
    ...options.headers,
  };

  if (options.body && !(options.body instanceof FormData)) {
    const existingContentTypeKey = Object.keys(finalHeaders).find(
      (key) => key.toLowerCase() === 'content-type'
    );
    if (!existingContentTypeKey) {
      finalHeaders['Content-Type'] = 'application/json';
    }
  }

  const config: RequestInit = {
    ...options,
    headers: finalHeaders,
  };

  try {
    const response = await fetch(url, config);
    
    if (!response.ok) {
      let errorData: any = { message: `Request failed with status: ${response.status} at ${url}.` };
      const contentType = response.headers.get("content-type");
      
      try {
        if (contentType && contentType.includes("application/json")) {
          errorData = await response.json();
        } else {
          const errorText = await response.text();
          // Use a snippet of the text if it's too long.
          errorData.message = `Non-JSON error response (Status: ${response.status}): ${errorText.substring(0, 500)}${errorText.length > 500 ? "..." : ""}`;
        }
      } catch (e) {
        // Fallback if parsing error response fails
         errorData.message = `Request failed with status: ${response.status} at ${url}. Could not parse error response body.`;
      }
      
      console.error("API Error (non-ok response):", response.status, errorData, `URL: ${url}`);
      
      const messageToThrow = errorData?.message || `HTTP error! status: ${response.status}`;
      throw new ApiError(messageToThrow, response.status, url, errorData);
    }
    
    if (response.status === 204) {
      // For 204 No Content, typically means success with no body to return.
      // For list endpoints, an empty array is often the expected type T.
      return [] as unknown as T; 
    }

    const contentTypeHeader = response.headers.get("content-type");
    if (contentTypeHeader && contentTypeHeader.includes("application/json")) {
      return response.json() as Promise<T>;
    } else {
      // Response is OK (2xx, not 204), but not JSON. This is an unexpected situation.
      const bodyText = await response.text().catch(() => "Could not read response body.");
      console.error(
        `API Error: Expected JSON response from ${url} (status ${response.status}) but received Content-Type: ${contentTypeHeader || 'N/A'}. Body preview: ${bodyText.substring(0, 200)}...`
      );
      throw new ApiError(
        `Expected JSON, but API returned '${contentTypeHeader || 'unknown content type'}' for ${url}. Status: ${response.status}. Body starts with: ${bodyText.substring(0,100)}...`,
        response.status,
        url,
        { responseBodyPreview: bodyText.substring(0, 200) + (bodyText.length > 200 ? "..." : "") }
      );
    }

  } catch (error) {
    if (error instanceof ApiError) {
      throw error; // Re-throw ApiErrors that we've already constructed and processed
    }

    // Handle network errors or other errors during fetch/processing
    const errorMessage = error instanceof Error ? error.message : String(error);
    let finalMessage = `Request to ${url} failed. ${errorMessage}`;

    if (errorMessage.toLowerCase().includes("failed to fetch")) {
      finalMessage = `Network error: Failed to connect to API at ${url}. Please check server status and network connection.`;
    } else if (errorMessage.toLowerCase().includes("unexpected token") || errorMessage.toLowerCase().includes("invalid json")) {
      finalMessage = `Failed to parse API response from ${url} as JSON. The response might be HTML or malformed. Original error: ${errorMessage}`;
    }
    
    console.error(`Unhandled API request error for ${url}:`, error);
    throw new ApiError(
        finalMessage,
        0, // status code 0 indicates a client-side or network error typically
        url,
        { originalError: error } 
    );
  }
}

// User API functions
export const registerUser = (data: Partial<User>) => request<ApiResponse<User>>("/user/register", { method: "POST", body: JSON.stringify(data) });
export const loginUser = (data: Pick<User, 'email' | 'password'>) => request<ApiResponse<User>>("/user/login", { method: "POST", body: JSON.stringify(data) });
export const getUser = (id: number) => request<User>(`/user/${id}`);
export const updateUser = (id: number, data: Partial<User>) => request<ApiResponse<User>>(`/user/${id}`, { method: "PUT", body: JSON.stringify(data) });
export const updateUserPassword = (id: number, data: {password: string}) => request<ApiResponse<User>>(`/user/${id}/password`, { method: "PUT", body: JSON.stringify(data) });
export const deleteUser = (id: number) => request<ApiResponse<null>>(`/user/${id}`, { method: "DELETE" });

// Author API functions
export const getAuthors = () => request<Author[]>("/author");
export const getAuthor = (id: number) => request<Author>(`/author/${id}`);
export const createAuthor = (data: { name: string }) => request<Author>("/author", { method: "POST", body: JSON.stringify(data) });
export const updateAuthor = (id: number, data: { name: string }) => request<Author>(`/author/${id}`, { method: "PUT", body: JSON.stringify(data) });
export const deleteAuthor = (id: number) => request<ApiResponse<null>>(`/author/${id}`, { method: "DELETE" });

// Book API functions
export const getBooks = () => request<Book[]>("/book");
export const getBook = (id: number) => request<Book>(`/book/${id}`);
export const createBook = (data: Omit<Book, 'book_id' | 'author'>) => request<Book>("/book", { method: "POST", body: JSON.stringify(data) });
export const updateBook = (id: number, data: Partial<Omit<Book, 'book_id' | 'author'>>) => request<Book>(`/book/${id}`, { method: "PUT", body: JSON.stringify(data) });
export const deleteBook = (id: number) => request<ApiResponse<null>>(`/book/${id}`, { method: "DELETE" });

// Book Club API functions
export const getBookClubs = () => request<BookClub[]>("/bookclub");
export const getBookClub = (id: number) => request<BookClub>(`/bookclub/${id}`);
export const createBookClub = (data: Omit<BookClub, 'club_id' | 'creator'>) => request<BookClub>("/bookclub", { method: "POST", body: JSON.stringify(data) });
export const updateBookClub = (id: number, data: Partial<Omit<BookClub, 'club_id' | 'creator'>>) => request<BookClub>(`/bookclub/${id}`, { method: "PUT", body: JSON.stringify(data) });
export const deleteBookClub = (id: number) => request<ApiResponse<null>>(`/bookclub/${id}`, { method: "DELETE" });

// Membership API functions
export const getMemberships = () => request<Membership[]>("/membership");
export const getMembership = (id: number) => request<Membership>(`/membership/${id}`);
export const createMembership = (data: Omit<Membership, 'membership_id' | 'user' | 'club'>) => request<Membership>("/membership", { method: "POST", body: JSON.stringify(data) });
export const deleteMembership = (id: number) => request<ApiResponse<null>>(`/membership/${id}`, { method: "DELETE" });

// Purchase API functions
export const getPurchases = () => request<Purchase[]>("/purchase");
export const getPurchase = (id: number) => request<Purchase>(`/purchase/${id}`);
export const createPurchase = (data: Omit<Purchase, 'purchase_id' | 'book'>) => request<Purchase>("/purchase", { method: "POST", body: JSON.stringify(data) });

// Reading Progress API functions
export const getProgressRecords = () => request<ReadingProgress[]>("/progress");
export const getProgressRecord = (id: number) => request<ReadingProgress>(`/progress/${id}`);
export const createProgressRecord = (data: Omit<ReadingProgress, 'progress_id' | 'book'>) => request<ReadingProgress>("/progress", { method: "POST", body: JSON.stringify(data) });
export const updateProgressRecord = (id: number, data: Partial<Omit<ReadingProgress, 'progress_id' | 'book' | 'user_id'>>) => request<ReadingProgress>(`/progress/${id}`, { method: "PUT", body: JSON.stringify(data) });
export const deleteProgressRecord = (id: number) => request<ApiResponse<null>>(`/progress/${id}`, { method: "DELETE" });

