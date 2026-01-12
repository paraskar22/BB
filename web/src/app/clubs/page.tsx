"use client";

import type { BookClub, User, Membership } from "@/lib/types";
import { getBookClubs, createBookClub, updateBookClub, deleteBookClub, createMembership, deleteMembership, getMemberships, getUser } from "@/lib/api";
import { useEffect, useState, useCallback } from "react";
import { Button } from "@/components/ui/button";
import { Card, CardContent, CardDescription, CardFooter, CardHeader, CardTitle } from "@/components/ui/card";
import { Dialog, DialogContent, DialogDescription, DialogFooter, DialogHeader, DialogTitle, DialogTrigger, DialogClose } from "@/components/ui/dialog";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { useToast } from "@/hooks/use-toast";
import { PlusCircle, Edit, Trash2, Library, UserPlus, UserMinus } from "lucide-react";
import { useAuth } from "@/hooks/useAuth";
import Link from "next/link";

interface BookClubFormData {
  club_name: string;
}

export default function BookClubsPage() {
  const [bookClubs, setBookClubs] = useState<BookClub[]>([]);
  const [memberships, setMemberships] = useState<Membership[]>([]);
  const [isLoading, setIsLoading] = useState(true);
  const [selectedClub, setSelectedClub] = useState<BookClub | null>(null);
  const [isFormOpen, setIsFormOpen] = useState(false);
  const [isDeleteDialogOpen, setIsDeleteDialogOpen] = useState(false);
  const [clubToDelete, setClubToDelete] = useState<BookClub | null>(null);
  
  const { toast } = useToast();
  const { user } = useAuth();

  const fetchData = useCallback(async () => {
    setIsLoading(true);
    try {
      const clubsData = await getBookClubs();
      const clubsWithCreators = await Promise.all(clubsData.map(async (club) => {
        try {
          const creator = await getUser(club.created_by);
          return { ...club, creator };
        } catch (e: unknown) {
          console.warn(`Failed to fetch creator for club ID ${club.club_id}:`, e instanceof Error ? e.message : String(e));
          return { ...club, creator: { user_id: club.created_by, username: `User ID ${club.created_by}`, email: '' } }; // Fallback creator
        }
      }));
      setBookClubs(clubsWithCreators);

      if (user) {
        const membershipsData = await getMemberships();
        setMemberships(membershipsData.filter(m => m.user_id === user.user_id));
      } else {
        setMemberships([]); // Clear memberships if no user
      }
    } catch (e: unknown) {
      const errorMessage = e instanceof Error ? e.message : "An unexpected error occurred";
      toast({ title: "Error Fetching Data", description: `Could not fetch book clubs or memberships: ${errorMessage}`, variant: "destructive" });
      console.error("Full error in fetchData (BookClubsPage):", e);
    } finally {
      setIsLoading(false);
    }
  }, [user, toast, setIsLoading, setBookClubs, setMemberships]);

  useEffect(() => {
    fetchData();
  }, [fetchData]);

  const handleFormSubmit = async (formData: BookClubFormData) => {
    if (!user) {
      toast({ title: "Error", description: "You must be logged in to manage book clubs.", variant: "destructive" });
      return;
    }
    try {
      if (selectedClub) {
        await updateBookClub(selectedClub.club_id, { ...formData, created_by: selectedClub.created_by });
        toast({ title: "Success", description: "Book club updated successfully." });
      } else {
        await createBookClub({ ...formData, created_by: user.user_id });
        toast({ title: "Success", description: "Book club created successfully." });
      }
      fetchData();
      setIsFormOpen(false);
      setSelectedClub(null);
    } catch (e: unknown) {
      const errorMessage = e instanceof Error ? e.message : "Failed to save book club";
      toast({ title: "Error Saving Club", description: errorMessage, variant: "destructive" });
      console.error("Full error in handleFormSubmit (BookClubsPage):", e);
    }
  };

  const handleDeleteClub = async () => {
    if (!clubToDelete || !user) return;
    if (clubToDelete.created_by !== user.user_id) {
         toast({ title: "Error", description: "You can only delete clubs you created.", variant: "destructive" });
         return;
    }
    try {
      await deleteBookClub(clubToDelete.club_id);
      toast({ title: "Success", description: "Book club deleted successfully." });
      fetchData();
      setIsDeleteDialogOpen(false);
      setClubToDelete(null);
    } catch (e: unknown) {
      const errorMessage = e instanceof Error ? e.message : "Failed to delete book club";
      toast({ title: "Error Deleting Club", description: errorMessage, variant: "destructive" });
      console.error("Full error in handleDeleteClub (BookClubsPage):", e);
    }
  };
  
  const handleJoinClub = async (clubId: number) => {
    if (!user) {
      toast({ title: "Login Required", description: "Please log in to join a club.", variant: "destructive" });
      return;
    }
    try {
      await createMembership({ user_id: user.user_id, club_id: clubId });
      toast({ title: "Success", description: "Successfully joined the club!" });
      fetchData(); 
    } catch (e: unknown) {
      const errorMessage = e instanceof Error ? e.message : "Failed to join club";
      toast({ title: "Error Joining Club", description: errorMessage, variant: "destructive" });
      console.error("Full error in handleJoinClub (BookClubsPage):", e);
    }
  };

  const handleLeaveClub = async (clubId: number) => {
     if (!user) return;
     const membership = memberships.find(m => m.club_id === clubId && m.user_id === user.user_id);
     if (!membership) return;

    try {
      await deleteMembership(membership.membership_id);
      toast({ title: "Success", description: "Successfully left the club." });
      fetchData();
    } catch (e: unknown) {
      const errorMessage = e instanceof Error ? e.message : "Failed to leave club";
      toast({ title: "Error Leaving Club", description: errorMessage, variant: "destructive" });
      console.error("Full error in handleLeaveClub (BookClubsPage):", e);
    }
  };

  const openFormDialog = (club?: BookClub) => {
    if (!user) {
        toast({ title: "Login Required", description: "Please log in to manage clubs.", variant: "destructive" });
        return;
    }
    if (club && club.created_by !== user.user_id) {
        toast({ title: "Error", description: "You can only edit clubs you created.", variant: "destructive" });
        return;
    }
    setSelectedClub(club || null);
    setIsFormOpen(true);
  };

  const openDeleteConfirmationDialog = (club: BookClub) => {
    if (!user || club.created_by !== user.user_id) {
        toast({ title: "Error", description: "You can only delete clubs you created.", variant: "destructive" });
        return;
    }
    setClubToDelete(club);
    setIsDeleteDialogOpen(true);
  };

  if (isLoading) return <div className="flex justify-center items-center h-64"><Library className="h-12 w-12 animate-pulse text-primary" /> <p className="ml-4 text-lg">Loading book clubs...</p></div>;

  return (
    <div className="container mx-auto py-8">
      <div className="flex flex-col md:flex-row justify-between items-center mb-8 gap-4">
        <h1 className="text-4xl font-bold text-primary">Book Clubs</h1>
        {user && (
          <Button onClick={() => openFormDialog()} className="bg-accent hover:bg-accent/90 text-accent-foreground">
            <PlusCircle className="mr-2 h-5 w-5" /> Create New Club
          </Button>
        )}
      </div>

      {bookClubs.length === 0 && !isLoading ? (
        <div className="text-center py-12">
            <Library className="mx-auto h-16 w-16 text-muted-foreground mb-4" />
            <p className="text-xl text-muted-foreground">No book clubs available yet.</p>
            {user ? <p className="text-sm text-muted-foreground mt-2">Why not create the first one?</p> : <p className="text-sm text-muted-foreground mt-2">Login to create or join clubs.</p>}
        </div>
      ) : (
        <div className="grid md:grid-cols-2 lg:grid-cols-3 gap-6">
            {bookClubs.map((club) => {
            const isMember = user ? memberships.some(m => m.club_id === club.club_id) : false;
            const isCreator = user ? club.created_by === user.user_id : false;

            return (
                <Card key={club.club_id} className="flex flex-col overflow-hidden shadow-lg hover:shadow-xl transition-shadow duration-300">
                <CardHeader>
                    <CardTitle className="text-xl text-primary">{club.club_name}</CardTitle>
                    <CardDescription>Created by: {club.creator?.username || `User ID ${club.created_by}`}</CardDescription>
                </CardHeader>
                <CardContent className="flex-grow">
                    <p className="text-sm text-muted-foreground">A place for enthusiasts of various genres to discuss and share their love for books.</p>
                </CardContent>
                <CardFooter className="flex justify-between items-center">
                    {user && (
                    <>
                        {isMember ? (
                        <Button variant="outline" size="sm" onClick={() => handleLeaveClub(club.club_id)} className="text-destructive border-destructive hover:bg-destructive/10">
                            <UserMinus className="mr-2 h-4 w-4" /> Leave Club
                        </Button>
                        ) : (
                        <Button variant="default" size="sm" onClick={() => handleJoinClub(club.club_id)} className="bg-primary hover:bg-primary/90 text-primary-foreground">
                            <UserPlus className="mr-2 h-4 w-4" /> Join Club
                        </Button>
                        )}
                    </>
                    )}
                    {!user && <Link href="/login"><Button variant="link">Login to join</Button></Link>}
                    
                    {isCreator && (
                    <div className="flex gap-1">
                        <Button variant="ghost" size="icon" onClick={() => openFormDialog(club)} className="text-muted-foreground hover:text-primary">
                        <Edit className="h-4 w-4" />
                        </Button>
                        <Button variant="ghost" size="icon" onClick={() => openDeleteConfirmationDialog(club)} className="text-muted-foreground hover:text-destructive">
                        <Trash2 className="h-4 w-4" />
                        </Button>
                    </div>
                    )}
                </CardFooter>
                </Card>
            );
            })}
        </div>
        )}

      <BookClubFormDialog
        isOpen={isFormOpen}
        setIsOpen={setIsFormOpen}
        club={selectedClub}
        onSubmit={handleFormSubmit}
      />
      
      <Dialog open={isDeleteDialogOpen} onOpenChange={setIsDeleteDialogOpen}>
        <DialogContent>
            <DialogHeader>
            <DialogTitle>Delete Book Club</DialogTitle>
            <DialogDescription>
                Are you sure you want to delete "{clubToDelete?.club_name}"? This action cannot be undone.
            </DialogDescription>
            </DialogHeader>
            <DialogFooter>
            <Button variant="outline" onClick={() => setIsDeleteDialogOpen(false)}>Cancel</Button>
            <Button variant="destructive" onClick={handleDeleteClub}>Delete</Button>
            </DialogFooter>
        </DialogContent>
      </Dialog>
    </div>
  );
}

interface BookClubFormDialogProps {
  isOpen: boolean;
  setIsOpen: (open: boolean) => void;
  club: BookClub | null;
  onSubmit: (data: BookClubFormData) => void;
}

function BookClubFormDialog({ isOpen, setIsOpen, club, onSubmit }: BookClubFormDialogProps) {
  const [clubName, setClubName] = useState("");
  const { toast } = useToast(); // useToast hook for alerts

  useEffect(() => {
    if (isOpen) { // Reset form when dialog opens
        if (club) {
            setClubName(club.club_name);
        } else {
            setClubName("");
        }
    }
  }, [club, isOpen]);

  const handleSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    if (!clubName.trim()) {
        toast({title: "Validation Error", description: "Club name cannot be empty.", variant: "destructive"});
        return;
    }
    onSubmit({ club_name: clubName });
  };

  return (
    <Dialog open={isOpen} onOpenChange={setIsOpen}>
      <DialogContent>
        <DialogHeader>
          <DialogTitle>{club ? "Edit Book Club" : "Create New Book Club"}</DialogTitle>
        </DialogHeader>
        <form onSubmit={handleSubmit} className="space-y-4 py-4">
          <div>
            <Label htmlFor="club_name">Club Name</Label>
            <Input id="club_name" value={clubName} onChange={(e) => setClubName(e.target.value)} required />
          </div>
          <DialogFooter>
            <DialogClose asChild>
                <Button type="button" variant="outline">Cancel</Button>
            </DialogClose>
            <Button type="submit" className="bg-primary hover:bg-primary/90 text-primary-foreground">{club ? "Save Changes" : "Create Club"}</Button>
          </DialogFooter>
        </form>
      </DialogContent>
    </Dialog>
  );
}
