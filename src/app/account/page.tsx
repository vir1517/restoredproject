
"use client";

import { useState, useEffect } from 'react';
import { useRouter } from 'next/navigation';
import Link from 'next/link';
import Image from 'next/image';
import { onAuthStateChanged, signOut, updateProfile, type User as FirebaseUser } from 'firebase/auth';
import { auth, db } from '@/lib/firebase';
import { collection, query, where, getDocs, Timestamp, orderBy, doc, getDoc, setDoc } from 'firebase/firestore';
import { Avatar, AvatarFallback, AvatarImage } from '@/components/ui/avatar';
import { Button } from '@/components/ui/button';
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from '@/components/ui/card';
import { Dialog, DialogContent, DialogDescription, DialogFooter, DialogHeader, DialogTitle, DialogTrigger } from '@/components/ui/dialog';
import { Input } from '@/components/ui/input';
import { Label } from '@/components/ui/label';
import { Textarea } from '@/components/ui/textarea';
import { Skeleton } from '@/components/ui/skeleton';
import { LogOut, User as UserIcon, BookOpen, Loader2, History, Edit, MessageSquare, HelpCircle } from 'lucide-react';
import { useToast } from '@/hooks/use-toast';
import type { Story } from '@/data/stories';
import { stories } from '@/data/stories';

interface StoryHistoryItem {
    storyName: string;
    listenedAt: Timestamp;
}

interface UserProfile {
    bio: string;
}

export default function AccountPage() {
  const router = useRouter();
  const { toast } = useToast();
  const [user, setUser] = useState<FirebaseUser | null>(null);
  const [userProfile, setUserProfile] = useState<UserProfile | null>(null);
  const [isLoading, setIsLoading] = useState(true);
  const [lastStory, setLastStory] = useState<Story | null>(null);
  const [isHistoryLoading, setIsHistoryLoading] = useState(true);
  const [isProfileLoading, setIsProfileLoading] = useState(true);
  const [storyCount, setStoryCount] = useState(0);
  const [postCount, setPostCount] = useState(0);

  // Edit profile state
  const [isEditModalOpen, setIsEditModalOpen] = useState(false);
  const [isUpdating, setIsUpdating] = useState(false);
  const [editName, setEditName] = useState('');
  const [editBio, setEditBio] = useState('');

  useEffect(() => {
    const unsubscribe = onAuthStateChanged(auth, (currentUser) => {
      if (currentUser) {
        setUser(currentUser);
        setEditName(currentUser.displayName || '');
        
        // Fetch all user data
        fetchUserProfile(currentUser.uid);
        fetchStoryHistory(currentUser.uid);
        fetchPostCount(currentUser.uid);
        
        setIsLoading(false);
      } else {
        router.push('/login');
      }
    });

    return () => unsubscribe();
  }, [router]);

  const fetchUserProfile = async (userId: string) => {
    setIsProfileLoading(true);
    const userDocRef = doc(db, 'users', userId);
    try {
        const userDocSnap = await getDoc(userDocRef);
        if (userDocSnap.exists()) {
            const profileData = userDocSnap.data() as UserProfile;
            setUserProfile(profileData);
            setEditBio(profileData.bio || 'Story explorer & history enthusiast.');
        } else {
            setUserProfile({ bio: 'Story explorer & history enthusiast.' });
            setEditBio('Story explorer & history enthusiast.');
        }
    } catch (error) {
        console.error("Error fetching user profile:", error);
        toast({
            title: "Error",
            description: "Could not fetch your profile.",
            variant: "destructive",
        });
        setUserProfile({ bio: 'Story explorer & history enthusiast.' }); // Fallback
        setEditBio('Story explorer & history enthusiast.');
    } finally {
        setIsProfileLoading(false);
    }
  };

  const fetchStoryHistory = async (userId: string) => {
      setIsHistoryLoading(true);
      try {
          const historyCollection = collection(db, 'storyHistory');
          const q = query(historyCollection, where('userId', '==', userId), orderBy('listenedAt', 'desc'));
          const querySnapshot = await getDocs(q);
          
          setStoryCount(querySnapshot.size);

          if (!querySnapshot.empty) {
            const lastHistoryItem = querySnapshot.docs[0].data() as StoryHistoryItem;
            const listenedStory = stories.find(s => s.name === lastHistoryItem.storyName);
            if (listenedStory) {
                setLastStory(listenedStory);
            }
          } else {
            setLastStory(null);
          }
      } catch (error) {
          console.error("Error fetching story history:", error);
          toast({
              title: "Error",
              description: "Could not fetch your story history.",
              variant: "destructive",
          });
      } finally {
          setIsHistoryLoading(false);
      }
  };

  const fetchPostCount = async (userId: string) => {
      try {
          const postsCollection = collection(db, 'posts');
          const q = query(postsCollection, where('userId', '==', userId));
          const querySnapshot = await getDocs(q);
          setPostCount(querySnapshot.size);
      } catch (error) {
          console.error("Error fetching post count:", error);
          setPostCount(0); // Fallback
      }
  };

  const handleLogout = async () => {
    try {
      await signOut(auth);
      toast({
        title: "Logged Out",
        description: "You have been successfully logged out.",
      });
      router.push('/');
    } catch (error) {
      console.error("Error logging out:", error);
      toast({
        title: "Logout Failed",
        description: "An unexpected error occurred during logout.",
        variant: "destructive",
      });
    }
  };

  const handleProfileUpdate = async () => {
    if (!user) {
        toast({
            title: "Not Authenticated",
            description: "You must be logged in to update your profile.",
            variant: "destructive",
        });
        return;
    }
    
    setIsUpdating(true);
  
    try {
      // Update name in Auth
      await updateProfile(user, { displayName: editName });

      // Update bio in Firestore
      const userDocRef = doc(db, 'users', user.uid);
      await setDoc(userDocRef, { bio: editBio }, { merge: true });
  
      // Update local state to force re-render
      setUser({ ...user, displayName: editName } as FirebaseUser);
      setUserProfile({ bio: editBio });
  
      toast({
        title: "Profile Updated",
        description: "Your profile has been successfully updated.",
      });
      
      setIsEditModalOpen(false);
    } catch (error) {
      console.error("Error updating profile:", error);
      const errorMessage = (error as Error).message || "An unexpected error occurred.";
      toast({
        title: "Update Failed",
        description: errorMessage,
        variant: "destructive",
      });
    } finally {
      setIsUpdating(false);
    }
  };


  if (isLoading) {
    return (
      <div className="flex h-full flex-1 items-center justify-center">
        <Loader2 className="h-12 w-12 animate-spin text-primary" />
      </div>
    );
  }

  if (!user) {
    return null;
  }

  return (
    <div className="container mx-auto max-w-4xl space-y-8">
      {/* Profile Card */}
      <Card>
        <CardHeader className="relative">
          <div className="flex flex-col items-center gap-4 text-center sm:flex-row sm:text-left">
             <Avatar className="h-28 w-28 border-4 border-primary shadow-lg">
                <AvatarImage src={user.photoURL || `https://picsum.photos/seed/${user.uid}/200`} alt={user.displayName || 'User'} data-ai-hint="profile avatar" />
                <AvatarFallback>
                  <UserIcon className="h-12 w-12" />
                </AvatarFallback>
              </Avatar>
              <div className="grid flex-1 gap-1.5">
                {isProfileLoading ? (
                    <>
                        <Skeleton className="h-9 w-48" />
                        <Skeleton className="h-5 w-64" />
                        <Skeleton className="h-5 w-56 mt-1" />
                    </>
                ) : (
                    <>
                        <CardTitle className="text-3xl font-bold">{user.displayName || 'Anonymous User'}</CardTitle>
                        <CardDescription className="text-muted-foreground">{user.email}</CardDescription>
                        <p className="text-sm text-muted-foreground italic">{userProfile?.bio}</p>
                    </>
                )}
              </div>
              <Dialog open={isEditModalOpen} onOpenChange={setIsEditModalOpen}>
                <DialogTrigger asChild>
                  <Button variant="outline" size="sm">
                    <Edit className="mr-2 h-4 w-4" /> Edit Profile
                  </Button>
                </DialogTrigger>
                <DialogContent className="sm:max-w-[425px]">
                  <DialogHeader>
                    <DialogTitle>Edit Profile</DialogTitle>
                    <DialogDescription>
                      Make changes to your profile here. Click save when you're done.
                    </DialogDescription>
                  </DialogHeader>
                  <div className="grid gap-4 py-4">
                    <div className="grid gap-2">
                      <Label htmlFor="name">Name</Label>
                      <Input id="name" value={editName} onChange={(e) => setEditName(e.target.value)} />
                    </div>
                    <div className="grid gap-2">
                      <Label htmlFor="bio">Bio</Label>
                      <Textarea id="bio" value={editBio} onChange={(e) => setEditBio(e.target.value)} placeholder="Tell us about yourself..."/>
                    </div>
                  </div>
                  <DialogFooter>
                    <Button onClick={handleProfileUpdate} disabled={isUpdating}>
                      {isUpdating ? <Loader2 className="mr-2 h-4 w-4 animate-spin" /> : 'Save Changes'}
                    </Button>
                  </DialogFooter>
                </DialogContent>
              </Dialog>
           </div>
        </CardHeader>
        <CardContent>
            {/* Quick Stats */}
            <div className="mt-4 grid grid-cols-2 gap-4 text-center">
                 <Card className="bg-muted/50 p-3">
                    <BookOpen className="mx-auto h-6 w-6 text-primary" />
                    {isHistoryLoading ? (
                        <Skeleton className="h-7 w-12 mx-auto mt-1" />
                    ) : (
                        <p className="mt-1 text-2xl font-bold">{storyCount}</p>
                    )}
                    <p className="text-xs text-muted-foreground">Stories Listened</p>
                </Card>
                <Card className="bg-muted/50 p-3">
                    <MessageSquare className="mx-auto h-6 w-6 text-primary" />
                     {isHistoryLoading ? ( // Assuming post count loads with history
                        <Skeleton className="h-7 w-12 mx-auto mt-1" />
                    ) : (
                        <p className="mt-1 text-2xl font-bold">{postCount}</p>
                    )}
                    <p className="text-xs text-muted-foreground">Community Posts</p>
                </Card>
            </div>
        </CardContent>
      </Card>
      
      {/* Last Story */}
      <div>
        <h2 className="flex items-center gap-3 text-2xl font-bold">
          <History className="h-6 w-6 text-primary" />
          Last Story
        </h2>
        <div className="mt-4 rounded-lg border bg-card p-4">
          {isHistoryLoading ? (
            <div className="flex items-center justify-center p-4">
              <Loader2 className="h-6 w-6 animate-spin text-primary" />
            </div>
          ) : lastStory ? (
            <Link href={`/story/${encodeURIComponent(lastStory.name)}`} className="block hover:bg-muted/50 rounded-md transition-colors -m-2 p-2">
              <div className="flex items-center gap-4">
                  <div className="w-16 h-16 relative rounded-md overflow-hidden">
                    <Image src={lastStory.imageUrl || `https://picsum.photos/seed/lastStory/200`} alt={lastStory.name} fill className="object-cover" data-ai-hint="historic ruins" />
                  </div>
                  <div>
                    <p className="font-semibold">{lastStory.name}</p>
                    <p className="text-sm text-muted-foreground font-serif italic line-clamp-2">{lastStory.story}</p>
                  </div>
              </div>
            </Link>
          ) : (
            <p className="text-muted-foreground p-4 text-center">You haven't listened to any stories yet. Go explore!</p>
          )}
        </div>
      </div>

      {/* Account Actions */}
      <div>
        <h2 className="flex items-center gap-3 text-2xl font-bold">
          Account
        </h2>
        <div className="mt-4 grid gap-3 sm:grid-cols-2">
          <Button variant="outline" className="justify-start h-12 text-base">
            <HelpCircle className="mr-3" />
            Help & Support
          </Button>
          <Button variant="destructive" className="justify-start h-12 text-base" onClick={handleLogout}>
            <LogOut className="mr-3" />
            Log Out
          </Button>
        </div>
      </div>
    </div>
  );
}
