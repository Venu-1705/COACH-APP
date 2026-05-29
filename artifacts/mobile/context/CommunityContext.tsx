import AsyncStorage from "@react-native-async-storage/async-storage";
import React, {
  createContext,
  useCallback,
  useContext,
  useEffect,
  useState,
} from "react";

export type Channel = {
  id: string;
  label: string;
  slug: string;
};

export type NutritionSummary = {
  calories: number;
  protein: number;
  carbs: number;
  fat: number;
};

export type RecipeIngredient = {
  id: string;
  name: string;
  quantity: string;
  unit: string;
};

export type RecipeStep = {
  id: string;
  text: string;
};

export type Recipe = {
  id: string;
  title: string;
  photo: string | null;
  authorId: string;
  authorName: string;
  authorIsCoach: boolean;
  nutrition: NutritionSummary;
  ingredients: RecipeIngredient[];
  steps: RecipeStep[];
  servings: number;
  tags: string[];
  saved: boolean;
  isCoachPick: boolean;
  createdAt: number;
};

export type PollOption = {
  id: string;
  text: string;
  votes: number;
};

export type Poll = {
  id: string;
  question: string;
  options: PollOption[];
  totalVotes: number;
  userVoteId: string | null;
  durationDays: number;
  endsAt: number;
};

export type Post = {
  id: string;
  userId: string;
  userName: string;
  userAvatar: string | null;
  isCoach: boolean;
  channelId: string;
  content: string;
  imageUrl: string | null;
  recipe: Recipe | null;
  poll: Poll | null;
  likes: string[];
  commentCount: number;
  bookmarked: boolean;
  createdAt: number;
  isPinned: boolean;
  isFeatured: boolean;
  isPosting?: boolean;
  isFailed?: boolean;
};

export type Comment = {
  id: string;
  postId: string;
  userId: string;
  userName: string;
  userAvatar: string | null;
  isCoach: boolean;
  text: string;
  parentId: string | null;
  createdAt: number;
};

export type Friend = {
  id: string;
  name: string;
  avatar: string | null;
  streak: number;
  adherence: number;
  league: "Bronze" | "Silver" | "Gold" | "Diamond";
  since: number;
  mealsTodayCount: number;
};

export type FriendRequest = {
  id: string;
  fromUserId: string;
  fromName: string;
  fromAvatar: string | null;
  status: "pending" | "accepted" | "declined";
};

export type LeaderboardEntry = {
  rank: number;
  userId: string;
  name: string;
  avatar: string | null;
  adherence: number;
  streak: number;
  league: "Bronze" | "Silver" | "Gold" | "Diamond";
  isCurrentUser: boolean;
  isAnonymous: boolean;
};

export type Program = {
  id: string;
  name: string;
};

const CURRENT_USER_ID = "current_user";
const CURRENT_USER_NAME = "You";

const CHANNELS: Channel[] = [
  { id: "all", label: "All", slug: "all" },
  { id: "general", label: "General", slug: "general" },
  { id: "recipes", label: "Recipes", slug: "recipes" },
  { id: "qa", label: "Q&A", slug: "qa" },
  { id: "support", label: "Support", slug: "support" },
  { id: "tips", label: "Tips", slug: "tips" },
];

const PROGRAMS: Program[] = [
  { id: "pcos", name: "PCOS Management" },
  { id: "weight", name: "Weight Loss" },
  { id: "transform", name: "Transform 90" },
];

const SEED_POSTS: Post[] = [
  {
    id: "post1",
    userId: "user2",
    userName: "Sarah K.",
    userAvatar: null,
    isCoach: false,
    channelId: "general",
    content:
      "Just hit my 30-day streak! Never thought I could stay consistent for this long. The accountability from this community makes all the difference. Thank you all so much!",
    imageUrl: null,
    recipe: null,
    poll: null,
    likes: ["user3", "user4", "user5", "user6"],
    commentCount: 8,
    bookmarked: false,
    createdAt: Date.now() - 1000 * 60 * 45,
    isPinned: false,
    isFeatured: false,
  },
  {
    id: "post2",
    userId: "coach1",
    userName: "Dr. Chen",
    userAvatar: null,
    isCoach: true,
    channelId: "recipes",
    content:
      "Here is my go-to high-protein smoothie bowl that takes just 5 minutes. Perfect post-workout fuel with 35g protein and only 320 calories.",
    imageUrl: null,
    recipe: {
      id: "recipe1",
      title: "High-Protein Berry Smoothie Bowl",
      photo: null,
      authorId: "coach1",
      authorName: "Dr. Chen",
      authorIsCoach: true,
      nutrition: { calories: 320, protein: 35, carbs: 28, fat: 8 },
      ingredients: [
        { id: "i1", name: "Greek yogurt", quantity: "1", unit: "cup" },
        { id: "i2", name: "Mixed berries", quantity: "1/2", unit: "cup" },
        { id: "i3", name: "Whey protein", quantity: "1", unit: "scoop" },
        { id: "i4", name: "Almond milk", quantity: "1/4", unit: "cup" },
        { id: "i5", name: "Granola", quantity: "2", unit: "tbsp" },
        { id: "i6", name: "Honey", quantity: "1", unit: "tsp" },
      ],
      steps: [
        { id: "s1", text: "Blend yogurt, berries, protein powder, and almond milk until smooth." },
        { id: "s2", text: "Pour into a bowl and top with granola and fresh berries." },
        { id: "s3", text: "Drizzle with honey and serve immediately." },
      ],
      servings: 1,
      tags: ["High Protein", "Low Carb"],
      saved: false,
      isCoachPick: true,
      createdAt: Date.now() - 1000 * 60 * 120,
    },
    poll: null,
    likes: ["user2", "user3", CURRENT_USER_ID],
    commentCount: 12,
    bookmarked: true,
    createdAt: Date.now() - 1000 * 60 * 120,
    isPinned: true,
    isFeatured: true,
  },
  {
    id: "post3",
    userId: "user3",
    userName: "Alex M.",
    userAvatar: null,
    isCoach: false,
    channelId: "qa",
    content:
      "What is the best time to eat carbs when trying to lose weight? I have been avoiding them entirely but my energy levels are suffering during workouts.",
    imageUrl: null,
    recipe: null,
    poll: null,
    likes: ["user4", "coach1"],
    commentCount: 6,
    bookmarked: false,
    createdAt: Date.now() - 1000 * 60 * 180,
    isPinned: false,
    isFeatured: false,
  },
  {
    id: "post4",
    userId: "user4",
    userName: "Emma W.",
    userAvatar: null,
    isCoach: false,
    channelId: "general",
    content: "What is everyone's favourite post-workout meal? Looking for some inspiration!",
    imageUrl: null,
    recipe: null,
    poll: {
      id: "poll1",
      question: "What is your favourite post-workout meal?",
      options: [
        { id: "o1", text: "Protein shake + banana", votes: 24 },
        { id: "o2", text: "Chicken rice and veggies", votes: 31 },
        { id: "o3", text: "Greek yogurt parfait", votes: 18 },
        { id: "o4", text: "Eggs on toast", votes: 12 },
      ],
      totalVotes: 85,
      userVoteId: null,
      durationDays: 3,
      endsAt: Date.now() + 1000 * 60 * 60 * 48,
    },
    likes: ["user2", "user5", "coach1", "user6"],
    commentCount: 3,
    bookmarked: false,
    createdAt: Date.now() - 1000 * 60 * 240,
    isPinned: false,
    isFeatured: false,
  },
  {
    id: "post5",
    userId: "coach2",
    userName: "Coach Lisa",
    userAvatar: null,
    isCoach: true,
    channelId: "tips",
    content:
      "Pro tip: Start each meal with a glass of water and wait 5 minutes before eating. This simple habit can reduce your overall calorie intake by up to 13% without feeling deprived. Your hunger signals become much clearer when you are properly hydrated.",
    imageUrl: null,
    recipe: null,
    poll: null,
    likes: ["user2", "user3", "user4", "user5", CURRENT_USER_ID],
    commentCount: 4,
    bookmarked: false,
    createdAt: Date.now() - 1000 * 60 * 360,
    isPinned: false,
    isFeatured: false,
  },
];

const SEED_COMMENTS: Comment[] = [
  {
    id: "c1", postId: "post2", userId: "user2", userName: "Sarah K.", userAvatar: null, isCoach: false,
    text: "This looks amazing! Going to try it tomorrow morning.", parentId: null, createdAt: Date.now() - 1000 * 60 * 90,
  },
  {
    id: "c2", postId: "post2", userId: "user3", userName: "Alex M.", userAvatar: null, isCoach: false,
    text: "Do you think I can substitute whey with plant-based protein?", parentId: null, createdAt: Date.now() - 1000 * 60 * 80,
  },
  {
    id: "c3", postId: "post2", userId: "coach1", userName: "Dr. Chen", userAvatar: null, isCoach: true,
    text: "Absolutely! Pea protein works great here. You might need to add a little more almond milk as it tends to be thicker.", parentId: "c2", createdAt: Date.now() - 1000 * 60 * 70,
  },
  {
    id: "c4", postId: "post2", userId: "user4", userName: "Emma W.", userAvatar: null, isCoach: false,
    text: "Made this yesterday and it was a game changer for my morning routine!", parentId: null, createdAt: Date.now() - 1000 * 60 * 30,
  },
  {
    id: "c5", postId: "post1", userId: "coach1", userName: "Dr. Chen", userAvatar: null, isCoach: true,
    text: "Amazing milestone Sarah! Your consistency is inspiring everyone here.", parentId: null, createdAt: Date.now() - 1000 * 60 * 40,
  },
  {
    id: "c6", postId: "post3", userId: "coach1", userName: "Dr. Chen", userAvatar: null, isCoach: true,
    text: "Great question Alex. Timing your carbs around workouts is actually ideal — eat complex carbs 1-2 hours before exercise and fast-digesting carbs right after.", parentId: null, createdAt: Date.now() - 1000 * 60 * 150,
  },
];

const SEED_FRIENDS: Friend[] = [
  { id: "f1", name: "Sarah K.", avatar: null, streak: 12, adherence: 94, league: "Gold", since: Date.now() - 1000 * 60 * 60 * 24 * 30, mealsTodayCount: 2 },
  { id: "f2", name: "Alex M.", avatar: null, streak: 5, adherence: 78, league: "Silver", since: Date.now() - 1000 * 60 * 60 * 24 * 15, mealsTodayCount: 1 },
  { id: "f3", name: "Emma W.", avatar: null, streak: 20, adherence: 98, league: "Diamond", since: Date.now() - 1000 * 60 * 60 * 24 * 60, mealsTodayCount: 3 },
];

const SEED_LEADERBOARD: LeaderboardEntry[] = [
  { rank: 1, userId: "f3", name: "Emma W.", avatar: null, adherence: 98, streak: 20, league: "Diamond", isCurrentUser: false, isAnonymous: false },
  { rank: 2, userId: "u2", name: "Jordan L.", avatar: null, adherence: 95, streak: 15, league: "Diamond", isCurrentUser: false, isAnonymous: false },
  { rank: 3, userId: "f1", name: "Sarah K.", avatar: null, adherence: 94, streak: 12, league: "Gold", isCurrentUser: false, isAnonymous: false },
  { rank: 4, userId: "u3", name: "Anonymous User", avatar: null, adherence: 91, streak: 9, league: "Gold", isCurrentUser: false, isAnonymous: true },
  { rank: 5, userId: "u4", name: "Marcus T.", avatar: null, adherence: 88, streak: 7, league: "Gold", isCurrentUser: false, isAnonymous: false },
  { rank: 6, userId: CURRENT_USER_ID, name: "You", avatar: null, adherence: 82, streak: 5, league: "Silver", isCurrentUser: true, isAnonymous: false },
  { rank: 7, userId: "f2", name: "Alex M.", avatar: null, adherence: 78, streak: 5, league: "Silver", isCurrentUser: false, isAnonymous: false },
  { rank: 8, userId: "u5", name: "Priya S.", avatar: null, adherence: 71, streak: 3, league: "Silver", isCurrentUser: false, isAnonymous: false },
  { rank: 9, userId: "u6", name: "Daniel K.", avatar: null, adherence: 65, streak: 2, league: "Bronze", isCurrentUser: false, isAnonymous: false },
  { rank: 10, userId: "u7", name: "Mia R.", avatar: null, adherence: 58, streak: 1, league: "Bronze", isCurrentUser: false, isAnonymous: false },
];

const SEED_RECIPES: Recipe[] = [
  {
    id: "recipe1",
    title: "High-Protein Berry Smoothie Bowl",
    photo: null,
    authorId: "coach1",
    authorName: "Dr. Chen",
    authorIsCoach: true,
    nutrition: { calories: 320, protein: 35, carbs: 28, fat: 8 },
    ingredients: [
      { id: "i1", name: "Greek yogurt", quantity: "1", unit: "cup" },
      { id: "i2", name: "Mixed berries", quantity: "1/2", unit: "cup" },
      { id: "i3", name: "Whey protein", quantity: "1", unit: "scoop" },
      { id: "i4", name: "Almond milk", quantity: "1/4", unit: "cup" },
      { id: "i5", name: "Granola", quantity: "2", unit: "tbsp" },
      { id: "i6", name: "Honey", quantity: "1", unit: "tsp" },
    ],
    steps: [
      { id: "s1", text: "Blend yogurt, berries, protein powder, and almond milk until smooth." },
      { id: "s2", text: "Pour into a bowl and top with granola and fresh berries." },
      { id: "s3", text: "Drizzle with honey and serve immediately." },
    ],
    servings: 1,
    tags: ["High Protein", "Low Carb"],
    saved: true,
    isCoachPick: true,
    createdAt: Date.now() - 1000 * 60 * 120,
  },
  {
    id: "recipe2",
    title: "Grilled Lemon Herb Salmon",
    photo: null,
    authorId: "user2",
    authorName: "Sarah K.",
    authorIsCoach: false,
    nutrition: { calories: 480, protein: 42, carbs: 22, fat: 24 },
    ingredients: [
      { id: "i1", name: "Salmon fillet", quantity: "200", unit: "g" },
      { id: "i2", name: "Lemon", quantity: "1", unit: "whole" },
      { id: "i3", name: "Olive oil", quantity: "2", unit: "tbsp" },
      { id: "i4", name: "Garlic", quantity: "2", unit: "cloves" },
      { id: "i5", name: "Fresh dill", quantity: "1", unit: "tbsp" },
      { id: "i6", name: "Sweet potato", quantity: "150", unit: "g" },
      { id: "i7", name: "Broccoli florets", quantity: "1", unit: "cup" },
    ],
    steps: [
      { id: "s1", text: "Marinate salmon in lemon juice, olive oil, minced garlic, and dill for 15 minutes." },
      { id: "s2", text: "Cube sweet potato and roast at 200C for 20 minutes." },
      { id: "s3", text: "Grill salmon 4 minutes per side until cooked through." },
      { id: "s4", text: "Steam broccoli for 5 minutes and serve alongside salmon and potato." },
    ],
    servings: 2,
    tags: ["High Protein", "Gluten Free"],
    saved: false,
    isCoachPick: false,
    createdAt: Date.now() - 1000 * 60 * 60 * 3,
  },
  {
    id: "recipe3",
    title: "Overnight Chia Oats",
    photo: null,
    authorId: "coach2",
    authorName: "Coach Lisa",
    authorIsCoach: true,
    nutrition: { calories: 380, protein: 18, carbs: 52, fat: 12 },
    ingredients: [
      { id: "i1", name: "Rolled oats", quantity: "1/2", unit: "cup" },
      { id: "i2", name: "Chia seeds", quantity: "2", unit: "tbsp" },
      { id: "i3", name: "Almond milk", quantity: "1", unit: "cup" },
      { id: "i4", name: "Greek yogurt", quantity: "1/4", unit: "cup" },
      { id: "i5", name: "Maple syrup", quantity: "1", unit: "tsp" },
      { id: "i6", name: "Vanilla extract", quantity: "1/2", unit: "tsp" },
    ],
    steps: [
      { id: "s1", text: "Mix oats, chia seeds, almond milk, yogurt, syrup, and vanilla in a jar." },
      { id: "s2", text: "Stir well and refrigerate overnight or for at least 4 hours." },
      { id: "s3", text: "Top with fresh fruit and nuts before serving." },
    ],
    servings: 1,
    tags: ["Veg", "High Protein"],
    saved: false,
    isCoachPick: true,
    createdAt: Date.now() - 1000 * 60 * 60 * 6,
  },
  {
    id: "recipe4",
    title: "Chickpea Veggie Buddha Bowl",
    photo: null,
    authorId: "user4",
    authorName: "Emma W.",
    authorIsCoach: false,
    nutrition: { calories: 520, protein: 22, carbs: 68, fat: 18 },
    ingredients: [
      { id: "i1", name: "Chickpeas", quantity: "1", unit: "can" },
      { id: "i2", name: "Quinoa", quantity: "1/2", unit: "cup" },
      { id: "i3", name: "Spinach", quantity: "2", unit: "cups" },
      { id: "i4", name: "Cherry tomatoes", quantity: "1/2", unit: "cup" },
      { id: "i5", name: "Cucumber", quantity: "1/2", unit: "whole" },
      { id: "i6", name: "Tahini", quantity: "2", unit: "tbsp" },
      { id: "i7", name: "Lemon juice", quantity: "2", unit: "tbsp" },
    ],
    steps: [
      { id: "s1", text: "Cook quinoa according to package instructions." },
      { id: "s2", text: "Roast chickpeas at 200C with olive oil and spices for 25 minutes." },
      { id: "s3", text: "Assemble bowl: quinoa base, spinach, tomatoes, cucumber, chickpeas." },
      { id: "s4", text: "Whisk tahini with lemon juice and water for dressing, drizzle over bowl." },
    ],
    servings: 2,
    tags: ["Vegan", "Gluten Free"],
    saved: false,
    isCoachPick: false,
    createdAt: Date.now() - 1000 * 60 * 60 * 10,
  },
];

type CommunityContextType = {
  channels: Channel[];
  posts: Post[];
  comments: Comment[];
  friends: Friend[];
  friendRequests: FriendRequest[];
  leaderboard: LeaderboardEntry[];
  recipes: Recipe[];
  programs: Program[];
  selectedProgram: Program;
  setSelectedProgram: (p: Program) => void;
  currentUserId: string;
  currentUserName: string;
  isLoading: boolean;

  createPost: (data: {
    channelId: string;
    content: string;
    imageUrl?: string | null;
    recipe?: Recipe | null;
    poll?: Poll | null;
  }) => Promise<void>;
  toggleLike: (postId: string) => void;
  toggleBookmark: (postId: string) => void;
  votePoll: (postId: string, optionId: string) => void;
  addComment: (postId: string, text: string, parentId?: string | null) => Promise<Comment>;
  getPostComments: (postId: string) => Comment[];
  removeFriend: (friendId: string) => void;
  addFriend: (name: string) => void;
  toggleRecipeSave: (recipeId: string) => void;
};

const CommunityContext = createContext<CommunityContextType | null>(null);

const STORAGE_KEY = "vitale_community_v2";

function generateId() {
  return Date.now().toString() + Math.random().toString(36).substr(2, 9);
}

export function CommunityProvider({ children }: { children: React.ReactNode }) {
  const [posts, setPosts] = useState<Post[]>([]);
  const [comments, setComments] = useState<Comment[]>([]);
  const [friends, setFriends] = useState<Friend[]>([]);
  const [friendRequests] = useState<FriendRequest[]>([]);
  const [leaderboard] = useState<LeaderboardEntry[]>(SEED_LEADERBOARD);
  const [recipes, setRecipes] = useState<Recipe[]>(SEED_RECIPES);
  const [selectedProgram, setSelectedProgram] = useState<Program>(PROGRAMS[0]);
  const [isLoading, setIsLoading] = useState(true);

  useEffect(() => {
    async function load() {
      try {
        const raw = await AsyncStorage.getItem(STORAGE_KEY);
        if (raw) {
          const saved = JSON.parse(raw);
          setPosts(saved.posts ?? SEED_POSTS);
          setComments(saved.comments ?? SEED_COMMENTS);
          setFriends(saved.friends ?? SEED_FRIENDS);
          setRecipes(saved.recipes ?? SEED_RECIPES);
        } else {
          setPosts(SEED_POSTS);
          setComments(SEED_COMMENTS);
          setFriends(SEED_FRIENDS);
        }
      } catch {
        setPosts(SEED_POSTS);
        setComments(SEED_COMMENTS);
        setFriends(SEED_FRIENDS);
      } finally {
        setIsLoading(false);
      }
    }
    load();
  }, []);

  const persist = useCallback(
    async (nextPosts: Post[], nextComments: Comment[], nextFriends: Friend[], nextRecipes: Recipe[]) => {
      try {
        await AsyncStorage.setItem(
          STORAGE_KEY,
          JSON.stringify({ posts: nextPosts, comments: nextComments, friends: nextFriends, recipes: nextRecipes })
        );
      } catch {}
    },
    []
  );

  const createPost = useCallback(
    async (data: {
      channelId: string;
      content: string;
      imageUrl?: string | null;
      recipe?: Recipe | null;
      poll?: Poll | null;
    }) => {
      const optimisticPost: Post = {
        id: generateId(),
        userId: CURRENT_USER_ID,
        userName: CURRENT_USER_NAME,
        userAvatar: null,
        isCoach: false,
        channelId: data.channelId,
        content: data.content,
        imageUrl: data.imageUrl ?? null,
        recipe: data.recipe ?? null,
        poll: data.poll ?? null,
        likes: [],
        commentCount: 0,
        bookmarked: false,
        createdAt: Date.now(),
        isPinned: false,
        isFeatured: false,
        isPosting: true,
      };

      setPosts((prev) => {
        const next = [optimisticPost, ...prev];
        return next;
      });

      await new Promise((r) => setTimeout(r, 1200));

      setPosts((prev) => {
        const next = prev.map((p) =>
          p.id === optimisticPost.id ? { ...p, isPosting: false } : p
        );
        persist(next, comments, friends, recipes);
        return next;
      });
    },
    [comments, friends, recipes, persist]
  );

  const toggleLike = useCallback(
    (postId: string) => {
      setPosts((prev) => {
        const next = prev.map((p) => {
          if (p.id !== postId) return p;
          const liked = p.likes.includes(CURRENT_USER_ID);
          return {
            ...p,
            likes: liked
              ? p.likes.filter((id) => id !== CURRENT_USER_ID)
              : [...p.likes, CURRENT_USER_ID],
          };
        });
        persist(next, comments, friends, recipes);
        return next;
      });
    },
    [comments, friends, recipes, persist]
  );

  const toggleBookmark = useCallback(
    (postId: string) => {
      setPosts((prev) => {
        const next = prev.map((p) =>
          p.id === postId ? { ...p, bookmarked: !p.bookmarked } : p
        );
        persist(next, comments, friends, recipes);
        return next;
      });
    },
    [comments, friends, recipes, persist]
  );

  const votePoll = useCallback(
    (postId: string, optionId: string) => {
      setPosts((prev) => {
        const next = prev.map((p) => {
          if (p.id !== postId || !p.poll) return p;
          if (p.poll.userVoteId) return p;
          return {
            ...p,
            poll: {
              ...p.poll,
              userVoteId: optionId,
              totalVotes: p.poll.totalVotes + 1,
              options: p.poll.options.map((o) =>
                o.id === optionId ? { ...o, votes: o.votes + 1 } : o
              ),
            },
          };
        });
        persist(next, comments, friends, recipes);
        return next;
      });
    },
    [comments, friends, recipes, persist]
  );

  const addComment = useCallback(
    async (postId: string, text: string, parentId?: string | null): Promise<Comment> => {
      const newComment: Comment = {
        id: generateId(),
        postId,
        userId: CURRENT_USER_ID,
        userName: CURRENT_USER_NAME,
        userAvatar: null,
        isCoach: false,
        text,
        parentId: parentId ?? null,
        createdAt: Date.now(),
      };

      setComments((prev) => {
        const next = [...prev, newComment];
        persist(posts, next, friends, recipes);
        return next;
      });

      setPosts((prev) =>
        prev.map((p) =>
          p.id === postId ? { ...p, commentCount: p.commentCount + 1 } : p
        )
      );

      return newComment;
    },
    [posts, friends, recipes, persist]
  );

  const getPostComments = useCallback(
    (postId: string) => comments.filter((c) => c.postId === postId),
    [comments]
  );

  const removeFriend = useCallback(
    (friendId: string) => {
      setFriends((prev) => {
        const next = prev.filter((f) => f.id !== friendId);
        persist(posts, comments, next, recipes);
        return next;
      });
    },
    [posts, comments, recipes, persist]
  );

  const addFriend = useCallback(
    (name: string) => {
      const newFriend: Friend = {
        id: generateId(),
        name,
        avatar: null,
        streak: 0,
        adherence: 0,
        league: "Bronze",
        since: Date.now(),
        mealsTodayCount: 0,
      };
      setFriends((prev) => {
        const next = [...prev, newFriend];
        persist(posts, comments, next, recipes);
        return next;
      });
    },
    [posts, comments, recipes, persist]
  );

  const toggleRecipeSave = useCallback(
    (recipeId: string) => {
      setRecipes((prev) => {
        const next = prev.map((r) =>
          r.id === recipeId ? { ...r, saved: !r.saved } : r
        );
        persist(posts, comments, friends, next);
        return next;
      });
    },
    [posts, comments, friends, persist]
  );

  return (
    <CommunityContext.Provider
      value={{
        channels: CHANNELS,
        posts,
        comments,
        friends,
        friendRequests,
        leaderboard,
        recipes,
        programs: PROGRAMS,
        selectedProgram,
        setSelectedProgram,
        currentUserId: CURRENT_USER_ID,
        currentUserName: CURRENT_USER_NAME,
        isLoading,
        createPost,
        toggleLike,
        toggleBookmark,
        votePoll,
        addComment,
        getPostComments,
        removeFriend,
        addFriend,
        toggleRecipeSave,
      }}
    >
      {children}
    </CommunityContext.Provider>
  );
}

export function useCommunity() {
  const ctx = useContext(CommunityContext);
  if (!ctx) throw new Error("useCommunity must be used inside CommunityProvider");
  return ctx;
}
