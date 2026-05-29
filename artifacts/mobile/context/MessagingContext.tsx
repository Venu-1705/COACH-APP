import AsyncStorage from "@react-native-async-storage/async-storage";
import React, { createContext, useCallback, useContext, useEffect, useState } from "react";

export type Message = {
  id: string;
  text: string;
  sentBy: "user" | "coach";
  timestamp: number;
  read: boolean;
};

export type Chat = {
  coachId: string;
  coachName: string;
  coachInitials: string;
  coachColor: string;
  programId: string;
  programName: string;
  isActive: boolean;
  messages: Message[];
};

const NOW = new Date("2026-05-22T12:00:00.000Z").getTime();
const H = 3600000;

const SEED_CHATS: Chat[] = [
  {
    coachId: "dr-meera",
    coachName: "Dr. Meera Shah",
    coachInitials: "MS",
    coachColor: "#8B5CF6",
    programId: "beginner-wellness",
    programName: "Beginner's Wellness",
    isActive: true,
    messages: [
      {
        id: "m1", sentBy: "coach",
        text: "Hi Alex! Welcome to the Beginner's Wellness program. I've reviewed your health profile. With PCOS, we'll focus on anti-inflammatory foods and balancing your blood sugar. Let's start gently this week.",
        timestamp: NOW - 50 * H, read: true,
      },
      {
        id: "m2", sentBy: "user",
        text: "Thank you Dr. Meera! I'm excited to get started. Is it okay if I continue my current exercise routine?",
        timestamp: NOW - 49 * H, read: true,
      },
      {
        id: "m3", sentBy: "coach",
        text: "Absolutely! For PCOS, a combination of strength training and low-impact cardio works beautifully. Keep your current routine and we'll optimize your nutrition around it.",
        timestamp: NOW - 24 * H, read: true,
      },
      {
        id: "m4", sentBy: "user",
        text: "That's reassuring. I also logged some bloating symptoms yesterday — should I be worried?",
        timestamp: NOW - 23 * H, read: true,
      },
      {
        id: "m5", sentBy: "coach",
        text: "Bloating is common with PCOS, especially after high-FODMAP foods. I noticed your symptom log — great that you're tracking! Try reducing chickpeas and lentils for this week and let me know if it helps.",
        timestamp: NOW - 1 * H, read: false,
      },
    ],
  },
];

type MessagingContextType = {
  chats: Chat[];
  totalUnread: number;
  sendMessage: (coachId: string, text: string) => void;
  markChatRead: (coachId: string) => void;
  getChat: (coachId: string) => Chat | undefined;
};

const MessagingContext = createContext<MessagingContextType | null>(null);
const STORAGE_KEY = "vitale_messages_v1";

export function MessagingProvider({ children }: { children: React.ReactNode }) {
  const [chats, setChats] = useState<Chat[]>(SEED_CHATS);

  useEffect(() => {
    AsyncStorage.getItem(STORAGE_KEY).then((raw) => {
      if (raw) {
        try { setChats(JSON.parse(raw)); } catch {}
      }
    });
  }, []);

  const save = useCallback((c: Chat[]) => {
    AsyncStorage.setItem(STORAGE_KEY, JSON.stringify(c)).catch(() => {});
  }, []);

  const sendMessage = useCallback((coachId: string, text: string) => {
    setChats((prev) => {
      const next = prev.map((c) => {
        if (c.coachId !== coachId) return c;
        const newMsg: Message = {
          id: Date.now().toString() + Math.random().toString(36).substr(2, 6),
          sentBy: "user",
          text,
          timestamp: Date.now(),
          read: true,
        };
        return { ...c, messages: [...c.messages, newMsg] };
      });
      save(next);
      return next;
    });
  }, [save]);

  const markChatRead = useCallback((coachId: string) => {
    setChats((prev) => {
      const next = prev.map((c) => {
        if (c.coachId !== coachId) return c;
        return { ...c, messages: c.messages.map((m) => ({ ...m, read: true })) };
      });
      save(next);
      return next;
    });
  }, [save]);

  const getChat = useCallback((coachId: string) => chats.find((c) => c.coachId === coachId), [chats]);

  const totalUnread = chats.reduce(
    (sum, c) => sum + c.messages.filter((m) => m.sentBy === "coach" && !m.read).length,
    0
  );

  return (
    <MessagingContext.Provider value={{ chats, totalUnread, sendMessage, markChatRead, getChat }}>
      {children}
    </MessagingContext.Provider>
  );
}

export function useMessaging() {
  const ctx = useContext(MessagingContext);
  if (!ctx) throw new Error("useMessaging must be inside MessagingProvider");
  return ctx;
}
