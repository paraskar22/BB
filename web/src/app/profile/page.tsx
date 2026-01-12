"use client";

import type { User, Purchase, ReadingProgress, Book } from "@/lib/types";
import { getUser, updateUser, updateUserPassword, getPurchases, getProgressRecords, getBook, deleteProgressRecord, updateProgressRecord, createPurchase, createProgressRecord, getBooks } from "@/lib/api";
import { useEffect, useState, useCallback } from "react";
import { useAuth } from "@/hooks/useAuth";
import { Button } from "@/components/ui/button";
import { Card, CardContent, CardDescription, CardFooter, CardHeader, CardTitle } from "@/components/ui/card";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from "@/components/ui/select";
import { Tabs, TabsContent, TabsList, TabsTrigger } from "@/components/ui/tabs";
import { useToast } from "@/hooks/use-toast";
import { Dialog, DialogContent, DialogHeader, DialogTitle, DialogFooter, DialogClose } from "@/components/ui/dialog";
import { UserCircle, ShoppingCart, BookOpenText, Edit, Trash2, PlusCircle, Eye, EyeOff } from "lucide-react";
import Image from "next/image";
import { useRouter } from "next/navigation";

interface UserProfileFormData {
  username: string;
  email: string;
}

interface PasswordFormData {
  password_new: string;
  password_confirm: string;
}

interface ReadingProgressFormData {
  book_id: number;
  page_number: number;
  status: "In Progress" | "Completed" | "To Read";
}

export default function ProfilePage() {
  const { user, login, logout, isLoading: authIsLoading } = useAuth();
  const router = useRouter();
  const { toast } = useToast();

  const [profileData, setProfileData] = useState<User | null>(null);
  const [purchases, setPurchases] = useState<Purchase[]>([]);
  const [progressRecords, setProgressRecords] = useState<ReadingProgress[]>([]);
  const [allBooks, setAllBooks] = useState<Book[]>([]);
  
  const [isProfileFormOpen, setIsProfileFormOpen] = useState(false);
  const [isPasswordFormOpen, setIsPasswordFormOpen] = useState(false);
  const [isProgressFormOpen, setIsProgressFormOpen] = useState(false);
  const [selectedProgress, setSelectedProgress] = useState<ReadingProgress | null>(null);
  const [showNewPassword, setShowNewPassword] = useState(false);
  const [showConfirmPassword, setShowConfirmPassword] = useState(false);

  const [pageIsLoading, setPageIsLoading] = useState(true);


  const fetchData = useCallback(async () => {
    if (!user) {
      // Wait for auth to settle before redirecting
      if (!authIsLoading) {
        router.push("/login");
      }
      return;
    }
    setPageIsLoading(true);
    try {
      const [userData, purchasesData, progressData, booksData] = await Promise.all([
        getUser(user.user_id),
        getPurchases().then(p => p.filter(item => item.user_id === user.user_id)),
        getProgressRecords().then(pr => pr.filter(item => item.user_id === user.user_id)),
        getBooks()
      ]);
      setProfileData(userData);
      setAllBooks(booksData);

      const enhancedPurchases = await Promise.all(purchasesData.map(async p => {
        const book = booksData.find(b => b.book_id === p.book_id) || await getBook(p.book_id).catch(() => null);
        return { ...p, book };
      }));
      setPurchases(enhancedPurchases);

      const enhancedProgress = await Promise.all(progressData.map(async pr => {
        const book = booksData.find(b => b.book_id === pr.book_id) || await getBook(pr.book_id).catch(() => null);
        return { ...pr, book };
      }));
      setProgressRecords(enhancedProgress);

    } catch (e: unknown) {
      const errorMessage = e instanceof Error ? e.message : "An unexpected error occurred";
      toast({ title: "Error Fetching Profile Data", description: errorMessage, variant: "destructive" });
      console.error("Full error in fetchData (ProfilePage):", e);
      if (errorMessage.includes("User not found") || errorMessage.includes("401") || errorMessage.includes("403")) {
        logout(); // Log out if user data is invalid or unauthorized
      }
    } finally {
      setPageIsLoading(false);
    }
  }, [user, router, toast, login, logout, authIsLoading]);

  useEffect(() => {
    // Only run fetchData if user is available and auth is not loading
    if (user && !authIsLoading) {
      fetchData();
    } else if (!authIsLoading && !user) {
      // If auth has loaded and there's no user, redirect.
      router.push("/login");
      setPageIsLoading(false); // Stop loading as we are redirecting
    }
    // Do not add fetchData to dependency array directly if it causes loops
    // The user and authIsLoading should be sufficient triggers
  }, [user, authIsLoading, router, fetchData]);


  const handleProfileUpdate = async (formData: UserProfileFormData) => {
    if (!user || !profileData) return;
    try {
      // API returns { message: "...", data: User }
      const response = await updateUser(user.user_id, formData);
      const updatedUser = response.data || response; // Adapt to potential API response structure
      setProfileData(updatedUser);
      login(updatedUser); 
      toast({ title: "Success", description: "Profile updated successfully." });
      setIsProfileFormOpen(false);
    } catch (e: unknown) {
      const errorMessage = e instanceof Error ? e.message : "Failed to update profile";
      toast({ title: "Error Updating Profile", description: errorMessage, variant: "destructive" });
      console.error("Full error in handleProfileUpdate (ProfilePage):", e);
    }
  };

  const handlePasswordUpdate = async (formData: PasswordFormData) => {
    if (!user) return;
    if (formData.password_new !== formData.password_confirm) {
        toast({ title: "Error", description: "New passwords do not match.", variant: "destructive" });
        return;
    }
    try {
      await updateUserPassword(user.user_id, { password: formData.password_new });
      toast({ title: "Success", description: "Password updated successfully." });
      setIsPasswordFormOpen(false);
    } catch (e: unknown) {
      const errorMessage = e instanceof Error ? e.message : "Failed to update password";
      toast({ title: "Error Updating Password", description: errorMessage, variant: "destructive" });
      console.error("Full error in handlePasswordUpdate (ProfilePage):", e);
    }
  };

  const handleProgressSubmit = async (formData: ReadingProgressFormData) => {
    if (!user) return;
    try {
      if (selectedProgress) {
        await updateProgressRecord(selectedProgress.progress_id, { ...formData, user_id: user.user_id });
        toast({ title: "Success", description: "Reading progress updated." });
      } else {
        await createProgressRecord({ ...formData, user_id: user.user_id });
        toast({ title: "Success", description: "Reading progress added." });
      }
      fetchData(); 
      setIsProgressFormOpen(false);
      setSelectedProgress(null);
    } catch (e: unknown) {
      const errorMessage = e instanceof Error ? e.message : "Failed to save progress";
      toast({ title: "Error Saving Progress", description: errorMessage, variant: "destructive" });
      console.error("Full error in handleProgressSubmit (ProfilePage):", e);
    }
  };

  const handleDeleteProgress = async (progressId: number) => {
    if (!user) return;
    try {
      await deleteProgressRecord(progressId);
      toast({ title: "Success", description: "Reading progress deleted." });
      fetchData(); 
    } catch (e: unknown) {
      const errorMessage = e instanceof Error ? e.message : "Failed to delete progress";
      toast({ title: "Error Deleting Progress", description: errorMessage, variant: "destructive" });
      console.error("Full error in handleDeleteProgress (ProfilePage):", e);
    }
  };
  
  const openProgressForm = (progress?: ReadingProgress) => {
    setSelectedProgress(progress || null);
    setIsProgressFormOpen(true);
  };

  const handlePurchaseBook = async (bookId: number) => {
    if(!user) return;
    try {
        await createPurchase({ user_id: user.user_id, book_id: bookId });
        toast({ title: "Success", description: "Book purchased successfully!" });
        fetchData(); 
    } catch (e: unknown) {
        const errorMessage = e instanceof Error ? e.message : "Failed to purchase book";
        toast({ title: "Error Purchasing Book", description: errorMessage, variant: "destructive" });
        console.error("Full error in handlePurchaseBook (ProfilePage):", e);
    }
  };


  if (authIsLoading || pageIsLoading || !profileData) return <div className="flex justify-center items-center h-64"><UserCircle className="h-12 w-12 animate-pulse text-primary" /> <p className="ml-4 text-lg">Loading profile...</p></div>;

  return (
    <div className="container mx-auto py-8">
      <Card className="mb-8 shadow-xl">
        <CardHeader className="flex flex-row items-center space-x-4">
          <UserCircle className="h-16 w-16 text-primary" />
          <div>
            <CardTitle className="text-3xl">{profileData.username}</CardTitle>
            <CardDescription>{profileData.email}</CardDescription>
          </div>
        </CardHeader>
        <CardContent>
          <div className="flex gap-4">
            <Button onClick={() => setIsProfileFormOpen(true)} variant="outline">Edit Profile</Button>
            <Button onClick={() => setIsPasswordFormOpen(true)} variant="outline">Change Password</Button>
          </div>
        </CardContent>
      </Card>

      <Tabs defaultValue="progress" className="w-full">
        <TabsList className="grid w-full grid-cols-2 md:grid-cols-2 mb-6">
          <TabsTrigger value="progress"><BookOpenText className="mr-2 h-5 w-5 inline-block"/>Reading Progress</TabsTrigger>
          <TabsTrigger value="purchases"><ShoppingCart className="mr-2 h-5 w-5 inline-block"/>Purchase History</TabsTrigger>
        </TabsList>

        <TabsContent value="progress">
          <Card>
            <CardHeader className="flex flex-row justify-between items-center">
              <CardTitle>Your Reading Journey</CardTitle>
              <Button onClick={() => openProgressForm()} className="bg-accent hover:bg-accent/90 text-accent-foreground">
                <PlusCircle className="mr-2 h-4 w-4" /> Add Progress
              </Button>
            </CardHeader>
            <CardContent>
              {progressRecords.length === 0 ? (
                <p className="text-muted-foreground text-center py-4">No reading progress tracked yet. Start reading!</p>
              ) : (
                <div className="space-y-4">
                  {progressRecords.map(record => (
                    <Card key={record.progress_id} className="flex flex-col md:flex-row items-center p-4 gap-4">
                       <Image 
                        src={`https://picsum.photos/seed/${record.book_id + 100}/100/150`} 
                        alt={record.book?.title || "Book cover"}
                        data-ai-hint="book cover"
                        width={80} 
                        height={120}
                        className="rounded object-cover"
                      />
                      <div className="flex-grow">
                        <h3 className="font-semibold text-lg text-primary">{record.book?.title || `Book ID: ${record.book_id}`}</h3>
                        <p className="text-sm text-muted-foreground">Page: {record.page_number} | Status: {record.status}</p>
                      </div>
                      <div className="flex gap-2">
                        <Button variant="ghost" size="icon" onClick={() => openProgressForm(record)}><Edit className="h-4 w-4 text-primary"/></Button>
                        <Button variant="ghost" size="icon" onClick={() => handleDeleteProgress(record.progress_id)}><Trash2 className="h-4 w-4 text-destructive"/></Button>
                      </div>
                    </Card>
                  ))}
                </div>
              )}
            </CardContent>
          </Card>
        </TabsContent>

        <TabsContent value="purchases">
          <Card>
            <CardHeader>
              <CardTitle>Your Purchases</CardTitle>
                <Button onClick={() => allBooks.length > 0 && handlePurchaseBook(allBooks[Math.floor(Math.random() * allBooks.length)].book_id)} disabled={allBooks.length === 0} className="mt-2 bg-accent hover:bg-accent/90 text-accent-foreground">
                    <PlusCircle className="mr-2 h-4 w-4" /> Simulate New Purchase
                </Button>
            </CardHeader>
            <CardContent>
              {purchases.length === 0 ? (
                <p className="text-muted-foreground text-center py-4">No purchases made yet.</p>
              ) : (
                <div className="space-y-4">
                  {purchases.map(purchase => (
                    <Card key={purchase.purchase_id} className="flex items-center p-4 gap-4">
                       <Image 
                        src={`https://picsum.photos/seed/${purchase.book_id + 200}/100/150`} 
                        alt={purchase.book?.title || "Book cover"}
                        data-ai-hint="book cover"
                        width={80} 
                        height={120}
                        className="rounded object-cover"
                      />
                      <div className="flex-grow">
                        <h3 className="font-semibold text-lg text-primary">{purchase.book?.title || `Book ID: ${purchase.book_id}`}</h3>
                        <p className="text-sm text-muted-foreground">Purchase ID: {purchase.purchase_id}</p>
                      </div>
                    </Card>
                  ))}
                </div>
              )}
            </CardContent>
          </Card>
        </TabsContent>
      </Tabs>

      <Dialog open={isProfileFormOpen} onOpenChange={setIsProfileFormOpen}>
        <DialogContent>
          <DialogHeader><DialogTitle>Edit Profile</DialogTitle></DialogHeader>
          <ProfileForm initialData={profileData} onSubmit={handleProfileUpdate} onCancel={() => setIsProfileFormOpen(false)} />
        </DialogContent>
      </Dialog>

      <Dialog open={isPasswordFormOpen} onOpenChange={setIsPasswordFormOpen}>
        <DialogContent>
          <DialogHeader><DialogTitle>Change Password</DialogTitle></DialogHeader>
          <PasswordForm 
            onSubmit={handlePasswordUpdate} 
            onCancel={() => setIsPasswordFormOpen(false)} 
            showNewPassword={showNewPassword}
            setShowNewPassword={setShowNewPassword}
            showConfirmPassword={showConfirmPassword}
            setShowConfirmPassword={setShowConfirmPassword}
          />
        </DialogContent>
      </Dialog>
      
       <Dialog open={isProgressFormOpen} onOpenChange={setIsProgressFormOpen}>
        <DialogContent>
          <DialogHeader><DialogTitle>{selectedProgress ? "Edit" : "Add"} Reading Progress</DialogTitle></DialogHeader>
          <ReadingProgressForm
            books={allBooks}
            initialData={selectedProgress}
            onSubmit={handleProgressSubmit}
            onCancel={() => {setIsProgressFormOpen(false); setSelectedProgress(null);}}
          />
        </DialogContent>
      </Dialog>

    </div>
  );
}


function ProfileForm({ initialData, onSubmit, onCancel }: { initialData: User | null, onSubmit: (data: UserProfileFormData) => void, onCancel: () => void }) {
  const [formData, setFormData] = useState<UserProfileFormData>({ username: "", email: "" });

  useEffect(() => {
    if (initialData) {
      setFormData({ username: initialData.username, email: initialData.email });
    }
  }, [initialData]);

  const handleChange = (e: React.ChangeEvent<HTMLInputElement>) => {
    setFormData({ ...formData, [e.target.name]: e.target.value });
  };

  const handleSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    onSubmit(formData);
  };

  return (
    <form onSubmit={handleSubmit} className="space-y-4 py-4">
      <div>
        <Label htmlFor="username">Username</Label>
        <Input id="username" name="username" value={formData.username} onChange={handleChange} required />
      </div>
      <div>
        <Label htmlFor="email">Email</Label>
        <Input id="email" name="email" type="email" value={formData.email} onChange={handleChange} required />
      </div>
      <DialogFooter>
        <Button type="button" variant="outline" onClick={onCancel}>Cancel</Button>
        <Button type="submit" className="bg-primary hover:bg-primary/90 text-primary-foreground">Save Changes</Button>
      </DialogFooter>
    </form>
  );
}

function PasswordForm({ onSubmit, onCancel, showNewPassword, setShowNewPassword, showConfirmPassword, setShowConfirmPassword }: { 
    onSubmit: (data: PasswordFormData) => void, 
    onCancel: () => void,
    showNewPassword: boolean,
    setShowNewPassword: (show: boolean) => void,
    showConfirmPassword: boolean,
    setShowConfirmPassword: (show: boolean) => void
}) {
  const [formData, setFormData] = useState<PasswordFormData>({ password_new: "", password_confirm: "" });

  const handleChange = (e: React.ChangeEvent<HTMLInputElement>) => {
    setFormData({ ...formData, [e.target.name]: e.target.value });
  };

  const handleSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    onSubmit(formData);
  };

  return (
    <form onSubmit={handleSubmit} className="space-y-4 py-4">
      <div>
        <Label htmlFor="password_new">New Password</Label>
        <div className="relative">
            <Input id="password_new" name="password_new" type={showNewPassword ? "text" : "password"} value={formData.password_new} onChange={handleChange} required />
            <Button type="button" variant="ghost" size="icon" className="absolute right-1 top-1/2 h-7 w-7 -translate-y-1/2 text-muted-foreground" onClick={() => setShowNewPassword(!showNewPassword)}>
                {showNewPassword ? <EyeOff size={18} /> : <Eye size={18} />}
            </Button>
        </div>
      </div>
      <div>
        <Label htmlFor="password_confirm">Confirm New Password</Label>
        <div className="relative">
            <Input id="password_confirm" name="password_confirm" type={showConfirmPassword ? "text" : "password"} value={formData.password_confirm} onChange={handleChange} required />
            <Button type="button" variant="ghost" size="icon" className="absolute right-1 top-1/2 h-7 w-7 -translate-y-1/2 text-muted-foreground" onClick={() => setShowConfirmPassword(!showConfirmPassword)}>
                {showConfirmPassword ? <EyeOff size={18} /> : <Eye size={18} />}
            </Button>
        </div>
      </div>
      <DialogFooter>
        <Button type="button" variant="outline" onClick={onCancel}>Cancel</Button>
        <Button type="submit" className="bg-primary hover:bg-primary/90 text-primary-foreground">Update Password</Button>
      </DialogFooter>
    </form>
  );
}

function ReadingProgressForm({ books, initialData, onSubmit, onCancel }: {
  books: Book[];
  initialData: ReadingProgress | null;
  onSubmit: (data: ReadingProgressFormData) => void;
  onCancel: () => void;
}) {
  const [formData, setFormData] = useState<ReadingProgressFormData>({
    book_id: 0, // Default to 0, will be updated in useEffect
    page_number: 0,
    status: "To Read",
  });
  const { toast } = useToast();

  useEffect(() => {
    if (initialData) {
      setFormData({
        book_id: initialData.book_id,
        page_number: initialData.page_number,
        status: initialData.status,
      });
    } else {
       setFormData({
        book_id: books.length > 0 ? books[0].book_id : 0,
        page_number: 0,
        status: "To Read",
      });
    }
  }, [initialData, books]);

  const handleChange = (e: React.ChangeEvent<HTMLInputElement>) => {
    const { name, value } = e.target;
    setFormData(prev => ({ ...prev, [name]: name === 'page_number' ? Number(value) : value }));
  };
  
  const handleSelectChange = (name: keyof ReadingProgressFormData) => (value: string) => {
     setFormData(prev => ({ ...prev, [name]: name === 'book_id' ? Number(value) : value }));
  };

  const handleSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    let finalBookId = formData.book_id;
    if (finalBookId === 0 && books.length > 0) {
        finalBookId = books[0].book_id;
    } else if (finalBookId === 0 && books.length === 0) {
        toast({title: "No Books Available", description:"Cannot add progress without books.", variant: "destructive"});
        return;
    }
    onSubmit({...formData, book_id: finalBookId});
  };

  return (
    <form onSubmit={handleSubmit} className="space-y-4 py-4">
      <div>
        <Label htmlFor="book_id">Book</Label>
        <Select name="book_id" value={String(formData.book_id)} onValueChange={handleSelectChange('book_id')} required>
          <SelectTrigger><SelectValue placeholder="Select a book" /></SelectTrigger>
          <SelectContent>
            {books.length === 0 && <SelectItem value="0" disabled>No books available to track</SelectItem>}
            {books.map(book => (
              <SelectItem key={book.book_id} value={String(book.book_id)}>{book.title}</SelectItem>
            ))}
          </SelectContent>
        </Select>
      </div>
      <div>
        <Label htmlFor="page_number">Page Number</Label>
        <Input id="page_number" name="page_number" type="number" value={formData.page_number} onChange={handleChange} min="0" required />
      </div>
      <div>
        <Label htmlFor="status">Status</Label>
        <Select name="status" value={formData.status} onValueChange={handleSelectChange('status')} required>
          <SelectTrigger><SelectValue placeholder="Select status" /></SelectTrigger>
          <SelectContent>
            <SelectItem value="To Read">To Read</SelectItem>
            <SelectItem value="In Progress">In Progress</SelectItem>
            <SelectItem value="Completed">Completed</SelectItem>
          </SelectContent>
        </Select>
      </div>
      <DialogFooter>
        <Button type="button" variant="outline" onClick={onCancel}>Cancel</Button>
        <Button type="submit" className="bg-primary hover:bg-primary/90 text-primary-foreground">{initialData ? "Save Changes" : "Add Progress"}</Button>
      </DialogFooter>
    </form>
  );
}
