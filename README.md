# BeyondBook

A full-stack book management and book club platform that helps users discover books, connect with authors, join book clubs, and track their reading progress.

## Features

- 📚 **Book Catalog**: Browse and manage a comprehensive collection of books across all genres
- 👤 **User Management**: Secure user registration, authentication, and profile management
- ✍️ **Author Directory**: Explore and manage author information
- 👥 **Book Clubs**: Create and join book clubs to discuss literature with like-minded readers
- 📖 **Reading Progress**: Track your reading progress, set goals, and celebrate achievements
- 💰 **Purchase Tracking**: Keep track of your book purchases
- 🔐 **Secure Authentication**: Password hashing and secure login system

## Tech Stack

### Backend
- **Node.js** with **Express.js** - RESTful API server
- **MySQL** - Relational database
- **bcryptjs** - Password hashing
- **Cloudinary** - Image upload and management
- **Stripe** - Payment processing integration
- **OpenAI** - AI integration
- **Multer** - File upload handling

### Frontend
- **Next.js 15** - React framework with App Router
- **TypeScript** - Type-safe development
- **Tailwind CSS** - Utility-first CSS framework
- **shadcn/ui** - High-quality React components
- **React Hook Form** - Form management
- **Zod** - Schema validation
- **TanStack Query** - Data fetching and caching

## Prerequisites

Before you begin, ensure you have the following installed:
- **Node.js** (v18 or higher)
- **npm** or **yarn**
- **MySQL** (v8.0 or higher)
- **Git**

## Installation

1. **Clone the repository**
   ```bash
   git clone <repository-url>
   cd bb
   ```

2. **Install backend dependencies**
   ```bash
   cd server
   npm install
   ```

3. **Install frontend dependencies**
   ```bash
   cd ../web
   npm install
   ```

## Configuration

### Backend Configuration

1. Create a `.env` file in the `server/` directory:
   ```env
   PORT=8080
   DB_HOST=localhost
   DB_USER=your_mysql_username
   DB_PASSWORD=your_mysql_password
   DB_NAME=beyondbook
   JWT_SECRET=your_jwt_secret_key
   CLOUDINARY_CLOUD_NAME=your_cloudinary_cloud_name
   CLOUDINARY_API_KEY=your_cloudinary_api_key
   CLOUDINARY_API_SECRET=your_cloudinary_api_secret
   STRIPE_SECRET_KEY=your_stripe_secret_key
   OPENAI_API_KEY=your_openai_api_key
   ```

2. **Set up the database**
   - Create a MySQL database named `beyondbook` (or your preferred name)
   - Run the SQL schema from `server/app/docs/db.txt` to create the necessary tables

### Frontend Configuration

1. Create a `.env.local` file in the `web/` directory:
   ```env
   NEXT_PUBLIC_API_BASE_URL=http://localhost:8080/api
   ```

   For production, update this to your production API URL.

## Running the Application

### Start the Backend Server

1. Navigate to the server directory:
   ```bash
   cd server
   ```

2. Start the server:
   ```bash
   npm start
   ```

   The server will run on `http://localhost:8080` (or the port specified in your `.env` file).

### Start the Frontend Development Server

1. Navigate to the web directory:
   ```bash
   cd web
   ```

2. Start the development server:
   ```bash
   npm run dev
   ```

   The application will be available at `http://localhost:9002`.

## Project Structure

```
bb/
├── server/                 # Backend Express.js API
│   ├── app/
│   │   ├── config/        # Database configuration
│   │   ├── controllers/   # Route controllers
│   │   ├── docs/          # API and database documentation
│   │   ├── models/        # Database models
│   │   └── routes/        # API routes
│   ├── package.json
│   └── server.js          # Entry point
│
└── web/                    # Frontend Next.js application
    ├── src/
    │   ├── app/           # Next.js app router pages
    │   │   ├── (auth)/    # Authentication pages
    │   │   ├── authors/   # Authors page
    │   │   ├── books/     # Books page
    │   │   ├── clubs/     # Book clubs page
    │   │   └── profile/   # User profile page
    │   ├── components/    # React components
    │   │   ├── auth/      # Authentication components
    │   │   ├── layout/    # Layout components
    │   │   └── ui/        # shadcn/ui components
    │   ├── contexts/      # React contexts
    │   ├── hooks/         # Custom React hooks
    │   └── lib/           # Utilities and API client
    ├── public/            # Static assets
    └── package.json
```

## API Documentation

The API provides the following endpoints:

### User Management
- `POST /api/user/register` - Register a new user
- `POST /api/user/login` - User login
- `GET /api/user/{id}` - Get user by ID
- `PUT /api/user/{id}` - Update user profile
- `PUT /api/user/{id}/password` - Update user password
- `DELETE /api/user/{id}` - Delete user

### Authors
- `GET /api/author` - Get all authors
- `GET /api/author/{id}` - Get author by ID
- `POST /api/author` - Create new author
- `PUT /api/author/{id}` - Update author
- `DELETE /api/author/{id}` - Delete author

### Books
- `GET /api/book` - Get all books
- `GET /api/book/{id}` - Get book by ID
- `POST /api/book` - Create new book
- `PUT /api/book/{id}` - Update book
- `DELETE /api/book/{id}` - Delete book

### Book Clubs
- `GET /api/bookclub` - Get all book clubs
- `GET /api/bookclub/{id}` - Get book club by ID
- `POST /api/bookclub` - Create new book club
- `PUT /api/bookclub/{id}` - Update book club
- `DELETE /api/bookclub/{id}` - Delete book club

### Memberships
- `GET /api/membership` - Get all memberships
- `GET /api/membership/{id}` - Get membership by ID
- `POST /api/membership` - Join a book club
- `DELETE /api/membership/{id}` - Leave a book club

### Purchases
- `GET /api/purchase` - Get all purchases
- `GET /api/purchase/{id}` - Get purchase by ID
- `POST /api/purchase` - Record a book purchase

### Reading Progress
- `GET /api/progress` - Get all reading progress records
- `GET /api/progress/{id}` - Get progress record by ID
- `POST /api/progress` - Create new progress record
- `PUT /api/progress/{id}` - Update reading progress
- `DELETE /api/progress/{id}` - Delete progress record

For detailed request/response examples, see `server/app/docs/routes.txt`.

## Database Schema

The application uses the following main tables:
- `User` - User accounts
- `Author` - Author information
- `Book` - Book catalog
- `BookClub` - Book club information
- `ClubMembership` - User-club relationships
- `BookPurchase` - Purchase records
- `ReadingProgress` - Reading progress tracking
- `Discussion` - Book club discussions

For the complete database schema, see `server/app/docs/db.txt`.

## Development

### Backend Scripts
- `npm start` - Start the production server
- `npm test` - Run tests (to be implemented)

### Frontend Scripts
- `npm run dev` - Start development server with Turbopack
- `npm run build` - Build for production
- `npm start` - Start production server
- `npm run lint` - Run ESLint
- `npm run typecheck` - Run TypeScript type checking

## Contributing

1. Fork the repository
2. Create your feature branch (`git checkout -b feature/AmazingFeature`)
3. Commit your changes (`git commit -m 'Add some AmazingFeature'`)
4. Push to the branch (`git push origin feature/AmazingFeature`)
5. Open a Pull Request

## License

This project is licensed under the ISC License.

## Support

For issues and questions, please open an issue on the GitHub repository.
