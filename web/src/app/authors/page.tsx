"use client";

import type { Author } from "@/lib/types";
import { getAuthors, createAuthor, updateAuthor, deleteAuthor } from "@/lib/api";
import { useEffect, useState, useCallback } from "react";
import { Button } from "@/components/ui/button";
import { Card, CardContent, CardDescription, CardFooter, CardHeader, CardTitle } from "@/components/ui/card";
import { Dialog, DialogContent, DialogDescription, DialogFooter, DialogHeader, DialogTitle, DialogTrigger, DialogClose } from "@/components/ui/dialog";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { useToast } from "@/hooks/use-toast";
import { PlusCircle, Edit, Trash2, UserPlus, Users } from "lucide-react";
import { useAuth } from "@/hooks/useAuth";

interface AuthorFormData {
  name: string;
}

export default function AuthorsPage() {
  const [authors, setAuthors] = useState<Author[]>([]);
  const [isLoading, setIsLoading] = useState(true);
  const [selectedAuthor, setSelectedAuthor] = useState<Author | null>(null);
  const [isFormOpen, setIsFormOpen] = useState(false);
  const [isDeleteDialogOpen, setIsDeleteDialogOpen] = useState(false);
  const [authorToDelete, setAuthorToDelete] = useState<Author | null>(null);
  const [searchTerm, setSearchTerm] = useState("");

  const { toast } = useToast();
  const { user } = useAuth();

  const fetchAuthors = useCallback(async () => {
    setIsLoading(true);
    try {
      const authorsData = await getAuthors();
      setAuthors(authorsData);
    } catch (e: unknown) {
      const errorMessage = e instanceof Error ? e.message : "An unexpected error occurred";
      toast({ title: "Error Fetching Authors", description: errorMessage, variant: "destructive" });
      console.error("Full error in fetchAuthors:", e);
    } finally {
      setIsLoading(false);
    }
  }, [toast, setIsLoading, setAuthors]);

  useEffect(() => {
    fetchAuthors();
  }, [fetchAuthors]);

  const handleFormSubmit = async (formData: AuthorFormData) => {
    try {
      if (selectedAuthor) {
        await updateAuthor(selectedAuthor.author_id, formData);
        toast({ title: "Success", description: "Author updated successfully." });
      } else {
        await createAuthor(formData);
        toast({ title: "Success", description: "Author created successfully." });
      }
      fetchAuthors(); // Re-fetch authors after submission
      setIsFormOpen(false);
      setSelectedAuthor(null);
    } catch (e: unknown) {
      const errorMessage = e instanceof Error ? e.message : "Failed to save author";
      toast({ title: "Error Saving Author", description: errorMessage, variant: "destructive" });
      console.error("Full error in handleFormSubmit (AuthorsPage):", e);
    }
  };

  const handleDeleteAuthor = async () => {
    if (!authorToDelete) return;
    try {
      await deleteAuthor(authorToDelete.author_id);
      toast({ title: "Success", description: "Author deleted successfully." });
      fetchAuthors(); // Re-fetch authors after deletion
      setIsDeleteDialogOpen(false);
      setAuthorToDelete(null);
    } catch (e: unknown) {
      const errorMessage = e instanceof Error ? e.message : "Failed to delete author";
      toast({ title: "Error Deleting Author", description: errorMessage, variant: "destructive" });
      console.error("Full error in handleDeleteAuthor (AuthorsPage):", e);
    }
  };

  const openFormDialog = (author?: Author) => {
    setSelectedAuthor(author || null);
    setIsFormOpen(true);
  };

  const openDeleteConfirmationDialog = (author: Author) => {
    setAuthorToDelete(author);
    setIsDeleteDialogOpen(true);
  };
  
  const filteredAuthors = authors.filter(author =>
    author.name.toLowerCase().includes(searchTerm.toLowerCase())
  );

  if (isLoading) return <div className="flex justify-center items-center h-64"><Users className="h-12 w-12 animate-pulse text-primary" /> <p className="ml-4 text-lg">Loading authors...</p></div>;

  return (
    <div className="container mx-auto py-8">
      <div className="flex flex-col md:flex-row justify-between items-center mb-8 gap-4">
        <h1 className="text-4xl font-bold text-primary">Authors</h1>
        {user && (
            <Button onClick={() => openFormDialog()} className="bg-accent hover:bg-accent/90 text-accent-foreground">
                <UserPlus className="mr-2 h-5 w-5" /> Add New Author
            </Button>
        )}
      </div>
      
      <div className="mb-8">
        <Input
          type="text"
          placeholder="Search authors..."
          value={searchTerm}
          onChange={(e) => setSearchTerm(e.target.value)}
          className="max-w-sm"
        />
      </div>

      {filteredAuthors.length === 0 && !isLoading ? (
         <div className="text-center py-12">
            <Users className="mx-auto h-16 w-16 text-muted-foreground mb-4" />
            <p className="text-xl text-muted-foreground">No authors found.</p>
            {searchTerm && <p className="text-sm text-muted-foreground mt-2">Try a different search term.</p>}
        </div>
      ) : (
        <div className="grid md:grid-cols-2 lg:grid-cols-3 xl:grid-cols-4 gap-6">
            {filteredAuthors.map((author) => (
            <Card key={author.author_id} className="overflow-hidden shadow-lg hover:shadow-xl transition-shadow duration-300">
                <CardHeader>
                <CardTitle className="text-xl text-primary">{author.name}</CardTitle>
                <CardDescription>Author ID: {author.author_id}</CardDescription>
                </CardHeader>
                <CardContent>
                <p className="text-sm text-muted-foreground">Details about the author could go here.</p>
                </CardContent>
                {user && (
                    <CardFooter className="flex justify-end gap-2">
                        <Button variant="ghost" size="icon" onClick={() => openFormDialog(author)} className="text-muted-foreground hover:text-primary">
                            <Edit className="h-4 w-4" />
                        </Button>
                        <Button variant="ghost" size="icon" onClick={() => openDeleteConfirmationDialog(author)} className="text-muted-foreground hover:text-destructive">
                            <Trash2 className="h-4 w-4" />
                        </Button>
                    </CardFooter>
                )}
            </Card>
            ))}
        </div>
      )}

      <AuthorFormDialog
        isOpen={isFormOpen}
        setIsOpen={setIsFormOpen}
        author={selectedAuthor}
        onSubmit={handleFormSubmit}
      />
      
      <Dialog open={isDeleteDialogOpen} onOpenChange={setIsDeleteDialogOpen}>
        <DialogContent>
            <DialogHeader>
            <DialogTitle>Delete Author</DialogTitle>
            <DialogDescription>
                Are you sure you want to delete {authorToDelete?.name}? This action cannot be undone.
            </DialogDescription>
            </DialogHeader>
            <DialogFooter>
            <Button variant="outline" onClick={() => setIsDeleteDialogOpen(false)}>Cancel</Button>
            <Button variant="destructive" onClick={handleDeleteAuthor}>Delete</Button>
            </DialogFooter>
        </DialogContent>
      </Dialog>
    </div>
  );
}

interface AuthorFormDialogProps {
  isOpen: boolean;
  setIsOpen: (open: boolean) => void;
  author: Author | null;
  onSubmit: (data: AuthorFormData) => void;
}

function AuthorFormDialog({ isOpen, setIsOpen, author, onSubmit }: AuthorFormDialogProps) {
  const [name, setName] = useState("");

  useEffect(() => {
    if (author && isOpen) { // Check isOpen to reset form correctly when opening for new author
      setName(author.name);
    } else if (!author && isOpen) {
      setName("");
    }
  }, [author, isOpen]);

  const handleSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    onSubmit({ name });
  };

  return (
    <Dialog open={isOpen} onOpenChange={setIsOpen}>
      <DialogContent>
        <DialogHeader>
          <DialogTitle>{author ? "Edit Author" : "Add New Author"}</DialogTitle>
        </DialogHeader>
        <form onSubmit={handleSubmit} className="space-y-4 py-4">
          <div>
            <Label htmlFor="name">Author Name</Label>
            <Input id="name" value={name} onChange={(e) => setName(e.target.value)} required />
          </div>
          <DialogFooter>
            <DialogClose asChild>
                <Button type="button" variant="outline">Cancel</Button>
            </DialogClose>
            <Button type="submit" className="bg-primary hover:bg-primary/90 text-primary-foreground">{author ? "Save Changes" : "Add Author"}</Button>
          </DialogFooter>
        </form>
      </DialogContent>
    </Dialog>
  );
}
