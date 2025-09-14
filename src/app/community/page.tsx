
"use client";

import { useState, useEffect } from 'react';
import Image from "next/image";
import { collection, query, orderBy, onSnapshot, doc, getDoc, Timestamp, addDoc, serverTimestamp } from 'firebase/firestore';
import { useForm, type SubmitHandler } from 'react-hook-form';
import { zodResolver } from '@hookform/resolvers/zod';
import { z } from 'zod';
import { useAuthState } from 'react-firebase-hooks/auth';
import { auth, db } from '@/lib/firebase';
import { formatDistanceToNow } from 'date-fns';

import { Avatar, AvatarFallback, AvatarImage } from "@/components/ui/avatar";
import { Badge } from "@/components/ui/badge";
import { Button } from "@/components/ui/button";
import { Card, CardContent, CardFooter, CardHeader } from "@/components/ui/card";
import { Tabs, TabsContent, TabsList, TabsTrigger } from "@/components/ui/tabs";
import { Dialog, DialogContent, DialogDescription, DialogFooter, DialogHeader, DialogTitle, DialogTrigger } from '@/components/ui/dialog';
import { Form, FormControl, FormField, FormItem, FormLabel, FormMessage } from '@/components/ui/form';
import { Textarea } from '@/components/ui/textarea';
import { useToast } from '@/hooks/use-toast';
import { Bookmark, Heart, Loader2, MessageCircle, Plus, Share2, Users, MapPin, HelpCircle } from "lucide-react";

interface PostUser {
    name: string;
    avatar: string;
}

interface Post {
    id: string;
    userId: string;
    user: PostUser;
    createdAt: Timestamp | null;
    content: string;
    imageUrl?: string;
    tags: string[];
    location?: string;
    likes: number;
    comments: number;
}

const postSchema = z.object({
  content: z.string().min(1, "Post can't be empty").max(500, "Post can't exceed 500 characters."),
});

type PostFormValues = z.infer<typeof postSchema>;

const communityHighlights = [
    { 
        type: 'Featured Storytellers', 
        items: [
            { name: 'Isha Gupta', avatar: 'https://picsum.photos/seed/storyteller1/100', specialty: 'Mughal History' },
            { name: 'David Chen', avatar: 'https://picsum.photos/seed/storyteller2/100', specialty: 'Ancient Myths' },
        ]
    },
    { 
        type: 'Popular Discussions', 
        items: [
            { title: 'The real story behind El Dorado', posts: 128 },
            { title: 'Mythical creatures: Do they have real-world origins?', posts: 94 },
        ]
    },
    {
        type: 'Upcoming Events',
        items: [
            { title: 'Jaipur Literature Festival', date: 'Next Month' }
        ]
    },
    { 
        type: 'Top Storyteller',
        items: [
            { name: 'Isha Gupta', avatar: 'https://picsum.photos/seed/storyteller1/100', specialty: 'Mughal History' }
        ]
    }
];

export default function CommunityPage() {
  const [posts, setPosts] = useState<Post[]>([]);
  const [isLoading, setIsLoading] = useState(true);
  const [isPostDialogOpen, setIsPostDialogOpen] = useState(false);
  const [user] = useAuthState(auth);
  const { toast } = useToast();

  const form = useForm<PostFormValues>({
    resolver: zodResolver(postSchema),
    defaultValues: {
      content: '',
    },
  });

  useEffect(() => {
    const postsCollection = collection(db, 'posts');
    const q = query(postsCollection, orderBy('createdAt', 'desc'));

    const unsubscribe = onSnapshot(q, async (querySnapshot) => {
      setIsLoading(true);
      const postsData: Post[] = [];
      for (const postDoc of querySnapshot.docs) {
        const postData = postDoc.data();
        
        let userName = 'Anonymous';
        let userAvatar = `https://picsum.photos/seed/${postData.userId}/100`;

        if (postData.userId) {
            try {
                 const userDocRef = doc(db, 'users', postData.userId);
                 const userDocSnap = await getDoc(userDocRef);

                 if (userDocSnap.exists()) {
                     const userData = userDocSnap.data();
                     userName = userData.displayName || auth.currentUser?.displayName || 'Anonymous';
                     userAvatar = userData.photoURL || auth.currentUser?.photoURL || userAvatar;
                 } else if (auth.currentUser && auth.currentUser.uid === postData.userId) {
                    userName = auth.currentUser.displayName || 'Anonymous';
                    userAvatar = auth.currentUser.photoURL || userAvatar;
                 }
            } catch (e) {
                console.error("Error fetching user data for post:", e);
            }
        }
        
        postsData.push({
          id: postDoc.id,
          userId: postData.userId,
          user: {
            name: userName,
            avatar: userAvatar,
          },
          createdAt: postData.createdAt,
          content: postData.content,
          imageUrl: postData.imageUrl,
          tags: postData.tags || [],
          location: postData.location,
          likes: postData.likes || 0,
          comments: postData.comments || 0,
        });
      }
      setPosts(postsData);
      setIsLoading(false);
    }, (error) => {
        console.error("Error fetching posts: ", error);
        toast({ title: "Error", description: "Could not fetch posts.", variant: "destructive"});
        setIsLoading(false);
    });

    return () => unsubscribe();
  }, [toast]);

  const handleCreatePost: SubmitHandler<PostFormValues> = async (data) => {
    if (!user) {
        toast({ title: "Not logged in", description: "You must be logged in to create a post.", variant: "destructive"});
        return;
    }

    try {
        await addDoc(collection(db, 'posts'), {
            content: data.content,
            userId: user.uid,
            createdAt: serverTimestamp(),
            likes: 0,
            comments: 0,
            tags: [],
        });
        toast({ title: "Success!", description: "Your post has been shared with the community."});
        form.reset();
        setIsPostDialogOpen(false);
    } catch (error) {
        console.error("Error creating post:", error);
        toast({ title: "Error", description: "Could not create your post. Please try again.", variant: "destructive"});
    }
  }

  return (
    <Dialog open={isPostDialogOpen} onOpenChange={setIsPostDialogOpen}>
      <div className="relative flex-1 animate-fade-in-up">
        <DialogContent className="sm:max-w-[425px]">
          <DialogHeader>
            <DialogTitle>Create a new post</DialogTitle>
            <DialogDescription>
              Share your thoughts, discoveries, or questions with the community.
            </DialogDescription>
          </DialogHeader>
          <Form {...form}>
              <form onSubmit={form.handleSubmit(handleCreatePost)} className="space-y-4">
                  <FormField
                      control={form.control}
                      name="content"
                      render={({ field }) => (
                          <FormItem>
                              <FormLabel>Your Message</FormLabel>
                              <FormControl>
                                  <Textarea
                                  placeholder="What's on your mind?..."
                                  className="min-h-[120px]"
                                  {...field}
                                  />
                              </FormControl>
                              <FormMessage />
                          </FormItem>
                      )}
                  />
                  <DialogFooter>
                      <Button type="submit" disabled={form.formState.isSubmitting}>
                          {form.formState.isSubmitting ? <Loader2 className="mr-2 h-4 w-4 animate-spin" /> : null}
                          Post
                      </Button>
                  </DialogFooter>
              </form>
          </Form>
        </DialogContent>

        {/* Header */}
        <header className="sticky top-0 z-20 bg-background/80 p-4 backdrop-blur-sm sm:px-6 sm:py-6">
          <div className="container mx-auto flex max-w-4xl items-center justify-between">
            <div>
              <h1 className="text-2xl font-bold">Community</h1>
              <p className="text-muted-foreground">Join the circle of storytellers.</p>
            </div>
            <DialogTrigger asChild>
                  <Button size="sm" className="hidden md:inline-flex">
                      <Plus className="mr-2 h-4 w-4" />
                      Post
                  </Button>
            </DialogTrigger>
          </div>
        </header>
        
        {/* Community Highlights */}
        <section className="container mx-auto max-w-4xl py-6 px-4 sm:px-0">
            <h2 className="text-lg font-semibold mb-4 flex items-center gap-2">
              <Users className="text-primary"/>
              Community Highlights
            </h2>
              <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-4">
                  <Card className="h-full flex flex-col">
                      <CardHeader className="flex-shrink-0">
                          <h3 className="font-semibold text-sm sm:text-base">Featured Storytellers</h3>
                      </CardHeader>
                      <CardContent className="flex-grow flex flex-col justify-center gap-4">
                          {(communityHighlights[0].items as any[]).map((st: any) => (
                              <div key={st.name} className="flex items-center gap-3">
                                  <Avatar className="h-10 w-10 border-2 border-primary">
                                      <AvatarImage src={st.avatar} alt={st.name} />
                                      <AvatarFallback>{st.name[0]}</AvatarFallback>
                                  </Avatar>
                                  <div>
                                      <p className="font-medium text-sm">{st.name}</p>
                                      <p className="text-xs text-muted-foreground">{st.specialty}</p>
                                  </div>
                              </div>
                          ))}
                      </CardContent>
                  </Card>
                  <Card className="h-full flex flex-col">
                      <CardHeader  className="flex-shrink-0">
                          <h3 className="font-semibold text-sm sm:text-base">Popular Discussions</h3>
                      </CardHeader>
                      <CardContent className="flex-grow flex flex-col justify-center gap-3">
                          {(communityHighlights[1].items as any[]).map((d: any) => (
                              <div key={d.title} className="p-2 sm:p-3 bg-muted/50 rounded-lg">
                                  <p className="font-medium text-xs sm:text-sm leading-snug">{d.title}</p>
                                  <p className="text-xs text-muted-foreground mt-1">{d.posts} posts</p>
                              </div>
                          ))}
                      </CardContent>
                  </Card>
                  <Card className="h-full flex flex-col justify-center bg-gradient-to-br from-amber-50 to-green-50 dark:from-stone-800/70 dark:to-green-950/50">
                      <CardHeader className="pt-0">
                          <h3 className="font-semibold text-sm sm:text-base">Upcoming Events</h3>
                      </CardHeader>
                      <CardContent className="text-center">
                          <p className="font-medium text-sm">{(communityHighlights[2].items[0] as any).title}</p>
                          <p className="text-xs text-muted-foreground">{(communityHighlights[2].items[0] as any).date}</p>
                          <Button variant="secondary" size="sm" className="mt-4">View Details</Button>
                      </CardContent>
                  </Card>
                  <Card className="h-full flex flex-col">
                      <CardHeader className="flex-shrink-0">
                          <h3 className="font-semibold text-sm sm:text-base">Top Storyteller</h3>
                      </CardHeader>
                      <CardContent className="flex-grow flex flex-col items-center justify-center gap-2">
                          <Avatar className="h-16 w-16 border-2 border-primary">
                              <AvatarImage src={(communityHighlights[3].items[0] as any).avatar} alt={(communityHighlights[3].items[0] as any).name} />
                              <AvatarFallback>{(communityHighlights[3].items[0] as any).name[0]}</AvatarFallback>
                          </Avatar>
                          <div>
                              <p className="font-medium text-sm">{(communityHighlights[3].items[0] as any).name}</p>
                              <p className="text-xs text-muted-foreground">{(communityHighlights[3].items[0] as any).specialty}</p>
                          </div>
                      </CardContent>
                  </Card>
              </div>
        </section>

        {/* Main Feed with Tabs */}
        <div className="container mx-auto max-w-4xl py-6">
          <Tabs defaultValue="all">
            <div className="flex justify-start px-4 sm:px-0">
              <TabsList className="bg-muted/80">
                <TabsTrigger value="all">All Posts</TabsTrigger>
                <TabsTrigger value="discussions">Discussions</TabsTrigger>
                <TabsTrigger value="events">Events</TabsTrigger>
                <TabsTrigger value="myposts">My Posts</TabsTrigger>
              </TabsList>
            </div>

            <TabsContent value="all" className="mt-6 space-y-6 px-4 sm:px-0">
              {isLoading ? (
                <div className="flex justify-center items-center p-8">
                  <Loader2 className="h-8 w-8 animate-spin text-primary" />
                </div>
              ) : posts.length > 0 ? (
                posts.map((post) => (
                  <Card key={post.id} className="overflow-hidden flex flex-col">
                    <CardHeader className="flex flex-row items-start gap-4 p-4">
                      <Avatar className="h-11 w-11 border-2 border-border">
                            <AvatarImage src={post.user.avatar} alt={post.user.name} />
                            <AvatarFallback>{post.user.name.charAt(0)}</AvatarFallback>
                        </Avatar>
                      <div className="grid gap-0.5">
                        <p className="font-semibold">{post.user.name}</p>
                        <div className="flex items-center gap-2 text-xs text-muted-foreground">
                            {post.createdAt && <span>{formatDistanceToNow(post.createdAt.toDate(), { addSuffix: true })}</span>}
                            {post.location && <><span>·</span><MapPin className="h-3 w-3"/><span>{post.location}</span></>}
                        </div>
                      </div>
                    </CardHeader>
                    <CardContent className="px-4 pb-2 flex-grow">
                      <p className="text-foreground/90 whitespace-pre-wrap line-clamp-none">{post.content}</p>
                      <div className="mt-3 flex flex-wrap gap-2">
                        {post.tags.map(tag => <Badge key={tag} variant="secondary">{tag}</Badge>)}
                      </div>
                    </CardContent>
                    {post.imageUrl && (
                      <div className="relative mt-auto aspect-video w-full">
                        <Image src={post.imageUrl} alt="Post image" fill className="object-cover" />
                      </div>
                    )}
                    <CardFooter className="flex justify-between p-2 px-4 border-t mt-auto">
                      <Button variant="ghost" size="sm" className="text-muted-foreground">
                        <Heart className="mr-2" /> {post.likes}
                      </Button>
                      <Button variant="ghost" size="sm" className="text-muted-foreground">
                        <MessageCircle className="mr-2" /> {post.comments}
                      </Button>
                      <Button variant="ghost" size="sm" className="text-muted-foreground">
                        <Share2 />
                      </Button>
                      <Button variant="ghost" size="sm" className="text-muted-foreground">
                        <Bookmark />
                      </Button>
                    </CardFooter>
                  </Card>
                ))
              ) : (
                  <Card className="text-center p-8">
                    <CardHeader>
                      <HelpCircle className="mx-auto h-12 w-12 text-muted-foreground" />
                      <h3 className="text-xl font-semibold mt-4">Nothing to see here yet.</h3>
                    </CardHeader>
                    <CardContent>
                      <p className="text-muted-foreground">Be the first one to start a conversation in the community!</p>
                      <DialogTrigger asChild>
                          <Button className="mt-4">
                              <Plus className="mr-2 h-4 w-4" />
                              Create Post
                          </Button>
                      </DialogTrigger>
                    </CardContent>
                  </Card>
              )}
            </TabsContent>
            <TabsContent value="discussions">
              <p className="text-center text-muted-foreground p-8">Discussions will appear here.</p>
            </TabsContent>
            <TabsContent value="events">
              <p className="text-center text-muted-foreground p-8">Community events will be shown here.</p>
            </TabsContent>
            <TabsContent value="myposts">
              <p className="text-center text-muted-foreground p-8">Your posts will be listed here.</p>
            </TabsContent>
          </Tabs>
        </div>

        {/* FAB */}
        <DialogTrigger asChild>
              <Button className="fixed bottom-20 right-4 z-30 h-14 w-14 rounded-full shadow-lg md:hidden">
                  <Plus className="h-6 w-6" />
                  <span className="sr-only">Create Post</span>
              </Button>
        </DialogTrigger>

      </div>
    </Dialog>
  );
}
