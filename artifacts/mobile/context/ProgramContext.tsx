import AsyncStorage from "@react-native-async-storage/async-storage";
import React, {
  createContext,
  useCallback,
  useContext,
  useEffect,
  useState,
} from "react";

export type ProgramCategory =
  | "Weight Loss"
  | "PCOD/PCOS"
  | "Gut Health"
  | "Diabetes"
  | "Wellness"
  | "Prenatal"
  | "Muscle Gain";

export type Difficulty = "Beginner" | "Intermediate" | "Advanced";
export type SessionType = "1-on-1" | "Group" | "Workshop" | "Webinar" | "In-Person";
export type LMSSessionType = "Live Session" | "Q&A" | "Workshop" | "Webinar";

export type Program = {
  id: string;
  title: string;
  shortDesc: string;
  longDesc: string;
  coachName: string;
  coachBio: string;
  coachRating: number;
  coachClients: number;
  coachSpecialization: string;
  category: ProgramCategory;
  difficulty: Difficulty;
  durationWeeks: number;
  price: number;
  enrolledCount: number;
  rating: number;
  reviewCount: number;
  completionPct: number;
  gradientStart: string;
  gradientEnd: string;
  included: string[];
  curriculum: { week: string; title: string; desc: string }[];
  reviews: { name: string; rating: number; text: string; date: string }[];
  tags: string[];
};

export type Session = {
  id: string;
  title: string;
  type: SessionType;
  dateTs: number;
  durationMins: number;
  timezone: string;
  coachName: string;
  description: string;
  maxParticipants?: number;
  registeredCount?: number;
  zoomLink?: string;
  materials: { name: string; size: string }[];
  isPast: boolean;
  attended?: boolean;
  recordingLink?: string;
  sessionNotes?: string;
};

export type LMSSession = {
  id: string;
  programId: string;
  sessionNumber: number;
  weekLabel: string;
  title: string;
  description: string;
  scheduledTs: number;
  durationMins: number;
  type: LMSSessionType;
  recording?: {
    durationMins: number;
    thumbnailGradient: [string, string];
  };
  notes?: {
    summary: string;
    keyPoints: string[];
    attachments: { name: string; size: string }[];
  };
};

export type Enrollment = {
  programId: string;
  enrolledAt: number;
  progress: number;
};

const PROGRAMS: Program[] = [
  {
    id: "transform-90",
    title: "Transform 90",
    shortDesc: "A complete 12-week body transformation journey through smart nutrition.",
    longDesc: "Transform 90 is our flagship weight-loss program designed for sustainable results. Over 12 weeks, you'll receive a fully personalized diet chart, weekly group coaching calls, and direct access to your nutritionist. Our evidence-based approach combines macro tracking, habit building, and community support to help you lose weight without giving up the foods you love.",
    coachName: "Dr. Priya Nair",
    coachBio: "Dr. Priya is a registered dietitian with 11 years of experience specializing in weight management and metabolic health. She has helped over 2,000 clients transform their relationship with food.",
    coachRating: 4.9,
    coachClients: 2100,
    coachSpecialization: "Weight Management & Metabolic Health",
    category: "Weight Loss",
    difficulty: "Intermediate",
    durationWeeks: 12,
    price: 4999,
    enrolledCount: 156,
    rating: 4.8,
    reviewCount: 124,
    completionPct: 78,
    gradientStart: "#EF4444",
    gradientEnd: "#EC4899",
    included: [
      "Personalized 7-day diet chart",
      "Weekly 1-on-1 progress check-in",
      "Group coaching calls (bi-weekly)",
      "Community access (Transform 90 group)",
      "Grocery shopping guides",
      "Recipe library (50+ recipes)",
      "Progress tracking dashboard",
    ],
    curriculum: [
      { week: "Weeks 1–2", title: "Foundation & Baseline", desc: "Assess current habits, set targets, receive your first diet chart" },
      { week: "Weeks 3–4", title: "Habit Installation", desc: "Introduce meal timing, portion control, hydration protocols" },
      { week: "Weeks 5–8", title: "Momentum Phase", desc: "Progressive calorie adjustment, refeed days, strength nutrition" },
      { week: "Weeks 9–10", title: "Plateau Breaker", desc: "Metabolic adaptation strategies, diet breaks, stress management" },
      { week: "Weeks 11–12", title: "Maintenance Mindset", desc: "Transition to sustainable eating, long-term habit consolidation" },
    ],
    reviews: [
      { name: "Riya S.", rating: 5, text: "Lost 8 kg in 12 weeks without feeling starved once. The diet chart was so practical!", date: "Mar 2026" },
      { name: "Karan M.", rating: 5, text: "The group calls kept me accountable. Dr. Priya's approach is science-backed and compassionate.", date: "Feb 2026" },
      { name: "Anita P.", rating: 4, text: "Great program. Wished the 1-on-1 slots were more flexible, but the results speak for themselves.", date: "Jan 2026" },
    ],
    tags: ["Weight Loss", "Intermediate"],
  },
  {
    id: "pcos-wellness",
    title: "PCOS Wellness Journey",
    shortDesc: "Holistic 16-week nutrition and lifestyle program for PCOS management.",
    longDesc: "Designed specifically for women with PCOS, this program addresses insulin resistance, hormonal imbalance, and inflammation through targeted nutrition. You'll receive anti-inflammatory meal plans, PCOS-specific supplement guidance, and a supportive community of women on the same journey.",
    coachName: "Dr. Meera Shah",
    coachBio: "Dr. Meera is a PCOS specialist and integrative nutritionist. She has personally navigated PCOS and brings both clinical expertise and lived experience to every client.",
    coachRating: 4.9,
    coachClients: 1400,
    coachSpecialization: "PCOS & Hormonal Health",
    category: "PCOD/PCOS",
    difficulty: "Beginner",
    durationWeeks: 16,
    price: 6999,
    enrolledCount: 203,
    rating: 4.9,
    reviewCount: 187,
    completionPct: 85,
    gradientStart: "#8B5CF6",
    gradientEnd: "#EC4899",
    included: [
      "PCOS-specific anti-inflammatory diet plan",
      "Hormone-balancing meal templates",
      "Weekly group Q&A calls",
      "Private PCOS sisterhood community",
      "Supplement & lab test guidance",
      "Symptom tracking journal",
      "Stress and sleep optimization module",
    ],
    curriculum: [
      { week: "Weeks 1–3", title: "PCOS Education & Reset", desc: "Understand your PCOS type, remove inflammatory foods, set your baseline" },
      { week: "Weeks 4–8", title: "Anti-Inflammatory Foundations", desc: "Low-GI eating, healthy fats, seed cycling introduction" },
      { week: "Weeks 9–12", title: "Hormone Healing Phase", desc: "Inositol-rich foods, adrenal support nutrition, gut health focus" },
      { week: "Weeks 13–16", title: "Sustainable Lifestyle", desc: "Long-term PCOS management, period tracking integration, graduation" },
    ],
    reviews: [
      { name: "Shreya K.", rating: 5, text: "My period came back after 7 months! This program changed my life.", date: "Apr 2026" },
      { name: "Pooja T.", rating: 5, text: "Finally a program that understands PCOS is not just about weight. The community is incredible.", date: "Mar 2026" },
      { name: "Divya R.", rating: 5, text: "Acne cleared up, energy levels are through the roof. Dr. Meera is a gem.", date: "Feb 2026" },
    ],
    tags: ["PCOD/PCOS", "Beginner"],
  },
  {
    id: "diabetic-diet",
    title: "Diabetic Diet Control",
    shortDesc: "12-week evidence-based nutrition plan for managing blood sugar naturally.",
    longDesc: "Our Diabetic Diet Control program helps you achieve stable blood sugar levels through personalized, sustainable dietary changes. Developed with endocrinologists, the program focuses on glycemic index management, fiber-rich eating, and practical meal planning that fits Indian cooking.",
    coachName: "Dr. Rajan Patel",
    coachBio: "Dr. Rajan is a clinical dietitian specializing in diabetes and metabolic disorders. He has worked in hospital settings and private practice for 14 years, helping over 3,000 diabetic patients.",
    coachRating: 4.8,
    coachClients: 3100,
    coachSpecialization: "Diabetes & Metabolic Disorders",
    category: "Diabetes",
    difficulty: "Intermediate",
    durationWeeks: 12,
    price: 5499,
    enrolledCount: 98,
    rating: 4.7,
    reviewCount: 89,
    completionPct: 82,
    gradientStart: "#3B82F6",
    gradientEnd: "#06B6D4",
    included: [
      "Personalized diabetic meal plan",
      "Glycemic index food guide",
      "Weekly blood sugar tracking support",
      "Carb-counting workshop recording",
      "Indian kitchen-friendly recipe book",
      "Medication interaction guide",
      "HbA1c improvement roadmap",
    ],
    curriculum: [
      { week: "Weeks 1–2", title: "Diabetes Nutrition Basics", desc: "GI/GL concepts, carb quality vs quantity, reading food labels" },
      { week: "Weeks 3–6", title: "Meal Architecture", desc: "Plate method, meal timing, snack strategies, eating out guidelines" },
      { week: "Weeks 7–10", title: "Blood Sugar Optimization", desc: "Pre/post meal walks, fiber loading, stress eating management" },
      { week: "Weeks 11–12", title: "Lifestyle Integration", desc: "Long-term maintenance, medication-nutrition synergy, graduation" },
    ],
    reviews: [
      { name: "Suresh N.", rating: 5, text: "My HbA1c dropped from 8.2 to 6.9 in 3 months. Doctor was amazed!", date: "Apr 2026" },
      { name: "Kavita L.", rating: 4, text: "Very practical for Indian cooking. Finally recipes that my family can also eat.", date: "Mar 2026" },
    ],
    tags: ["Diabetes", "Intermediate"],
  },
  {
    id: "mindful-eating",
    title: "Mindful Eating Mastery",
    shortDesc: "8-week program to rebuild your relationship with food through mindfulness.",
    longDesc: "Stop dieting and start thriving. Mindful Eating Mastery helps you reconnect with your hunger signals, overcome emotional eating, and develop a peaceful relationship with food. This is not a diet — it's a mindset transformation backed by psychology and nutrition science.",
    coachName: "Dr. Priya Nair",
    coachBio: "Dr. Priya is a registered dietitian with 11 years of experience specializing in weight management and metabolic health.",
    coachRating: 4.9,
    coachClients: 2100,
    coachSpecialization: "Mindful Eating & Eating Psychology",
    category: "Wellness",
    difficulty: "Beginner",
    durationWeeks: 8,
    price: 3999,
    enrolledCount: 87,
    rating: 4.9,
    reviewCount: 76,
    completionPct: 91,
    gradientStart: "#22C55E",
    gradientEnd: "#10B981",
    included: [
      "Mindful eating audio guides (20 sessions)",
      "Emotional hunger vs physical hunger workbook",
      "Weekly live meditation + nutrition call",
      "Food journal templates",
      "Binge-eating circuit breakers toolkit",
      "Body image healing module",
    ],
    curriculum: [
      { week: "Weeks 1–2", title: "Awareness Foundation", desc: "Hunger scale, eating pace, distraction-free eating practices" },
      { week: "Weeks 3–4", title: "Emotional Eating Patterns", desc: "Trigger identification, emotional regulation tools, journaling" },
      { week: "Weeks 5–6", title: "Food Freedom", desc: "Permission eating, ditching food rules, intuitive eating framework" },
      { week: "Weeks 7–8", title: "Sustainable Integration", desc: "Long-term mindset tools, body respect practices, graduation" },
    ],
    reviews: [
      { name: "Nisha V.", rating: 5, text: "I've tried 50 diets. This is the first thing that actually helped me stop bingeing.", date: "Apr 2026" },
      { name: "Lakshmi G.", rating: 5, text: "The audio guides are so calming. Life-changing perspective on food.", date: "Mar 2026" },
    ],
    tags: ["Wellness", "Beginner"],
  },
  {
    id: "gut-health-reset",
    title: "Gut Health Reset",
    shortDesc: "8-week deep gut healing protocol targeting bloating, IBS, and digestion.",
    longDesc: "Your gut health affects everything — mood, immunity, skin, and energy. This 8-week program uses the latest research in the gut-brain axis to help you identify food triggers, heal your microbiome, and eliminate chronic digestive issues through targeted nutrition.",
    coachName: "Dr. Meera Shah",
    coachBio: "Dr. Meera is a PCOS specialist and integrative nutritionist with expertise in gut health and the microbiome.",
    coachRating: 4.9,
    coachClients: 1400,
    coachSpecialization: "Gut Health & Microbiome",
    category: "Gut Health",
    difficulty: "Intermediate",
    durationWeeks: 8,
    price: 4499,
    enrolledCount: 64,
    rating: 4.7,
    reviewCount: 58,
    completionPct: 76,
    gradientStart: "#F59E0B",
    gradientEnd: "#F97316",
    included: [
      "3-phase gut healing meal plan",
      "Food sensitivity identification protocol",
      "Probiotic & prebiotic supplement guide",
      "Fermented food recipe collection",
      "Leaky gut repair nutrition module",
      "Weekly group coaching calls",
    ],
    curriculum: [
      { week: "Weeks 1–2", title: "Elimination Phase", desc: "Remove top gut irritants, begin food diary, baseline gut assessment" },
      { week: "Weeks 3–4", title: "Gut Repair Phase", desc: "Healing foods, bone broth protocol, probiotic introduction" },
      { week: "Weeks 5–6", title: "Reintroduction Phase", desc: "Systematic food reintroduction, trigger mapping, microbiome rebuild" },
      { week: "Weeks 7–8", title: "Maintenance & Diversity", desc: "Long-term gut health diet, diversity protocols, graduation" },
    ],
    reviews: [
      { name: "Arun B.", rating: 5, text: "No bloating for the first time in 5 years. Worth every rupee.", date: "Apr 2026" },
      { name: "Preethi S.", rating: 4, text: "The food diary was eye-opening. Found out I was sensitive to gluten and oats.", date: "Feb 2026" },
    ],
    tags: ["Gut Health", "Intermediate"],
  },
  {
    id: "prenatal-nutrition",
    title: "Prenatal Nutrition",
    shortDesc: "20-week comprehensive nutrition support for a healthy pregnancy journey.",
    longDesc: "Nourish yourself and your growing baby with our trimester-by-trimester nutrition program. Developed by prenatal nutrition specialists, this 20-week program covers everything from first-trimester nausea management to third-trimester iron and calcium optimization.",
    coachName: "Dr. Priya Nair",
    coachBio: "Dr. Priya is a registered dietitian with specialization in prenatal and postnatal nutrition.",
    coachRating: 4.9,
    coachClients: 2100,
    coachSpecialization: "Prenatal & Postnatal Nutrition",
    category: "Prenatal",
    difficulty: "Beginner",
    durationWeeks: 20,
    price: 8999,
    enrolledCount: 42,
    rating: 5.0,
    reviewCount: 38,
    completionPct: 94,
    gradientStart: "#14B8A6",
    gradientEnd: "#0EA5E9",
    included: [
      "Trimester-specific meal plans (3 phases)",
      "Nausea, heartburn & cravings management guide",
      "Key nutrient checklists (folate, iron, DHA, calcium)",
      "Safe food list during pregnancy",
      "Weight gain tracking support",
      "Postnatal nutrition transition plan",
      "Weekly 1-on-1 consultations",
    ],
    curriculum: [
      { week: "Weeks 1–6", title: "First Trimester", desc: "Folate, nausea management, food safety, morning sickness protocol" },
      { week: "Weeks 7–14", title: "Second Trimester", desc: "Iron & calcium optimization, healthy weight gain, energy boosting" },
      { week: "Weeks 15–18", title: "Third Trimester", desc: "DHA for brain development, GDM prevention, birth prep nutrition" },
      { week: "Weeks 19–20", title: "Postpartum Prep", desc: "Breastfeeding nutrition, postnatal recovery foods, transition plan" },
    ],
    reviews: [
      { name: "Anjali K.", rating: 5, text: "My hemoglobin levels were perfect throughout pregnancy. This program made all the difference.", date: "May 2026" },
      { name: "Sneha R.", rating: 5, text: "So reassuring to have a nutritionist guide me through each trimester. No guesswork!", date: "Apr 2026" },
    ],
    tags: ["Prenatal", "Beginner"],
  },
  {
    id: "muscle-gain",
    title: "Muscle Gain Protocol",
    shortDesc: "16-week evidence-based sports nutrition program to maximize muscle growth.",
    longDesc: "Stop eating in the dark. Muscle Gain Protocol gives serious gym-goers and athletes a science-backed nutrition strategy to maximize hypertrophy, optimize recovery, and achieve their body composition goals — all without resorting to unnecessary supplements.",
    coachName: "Dr. Rajan Patel",
    coachBio: "Dr. Rajan is a sports dietitian and clinical nutritionist who has worked with professional athletes and recreational gym-goers alike.",
    coachRating: 4.8,
    coachClients: 3100,
    coachSpecialization: "Sports Nutrition & Body Composition",
    category: "Muscle Gain",
    difficulty: "Advanced",
    durationWeeks: 16,
    price: 5999,
    enrolledCount: 73,
    rating: 4.7,
    reviewCount: 65,
    completionPct: 71,
    gradientStart: "#1D4ED8",
    gradientEnd: "#7C3AED",
    included: [
      "Personalized calorie & macro targets",
      "Pre/post workout meal templates",
      "Protein timing optimization guide",
      "Supplement evaluation & recommendations",
      "Bulk/cut cycle planning",
      "Progress measurement protocols",
      "Biweekly body composition check-in",
    ],
    curriculum: [
      { week: "Weeks 1–3", title: "Nutrition Audit & Setup", desc: "TDEE calculation, macro targets, training log integration" },
      { week: "Weeks 4–8", title: "Hypercaloric Phase", desc: "Progressive caloric surplus, protein distribution, compound lift support" },
      { week: "Weeks 9–12", title: "Optimization Phase", desc: "Creatine protocol, sleep nutrition, cortisol management" },
      { week: "Weeks 13–16", title: "Lean Phase", desc: "Reverse dieting, maintaining muscle in deficit, recomposition strategy" },
    ],
    reviews: [
      { name: "Vikram S.", rating: 5, text: "Gained 4 kg of lean mass in 16 weeks. My lifts went through the roof.", date: "Mar 2026" },
      { name: "Deepak N.", rating: 4, text: "Very detailed and scientific. Exactly what serious lifters need.", date: "Feb 2026" },
    ],
    tags: ["Muscle Gain", "Advanced"],
  },
  {
    id: "beginners-wellness",
    title: "Beginner's Wellness",
    shortDesc: "A free 4-week starter program to build healthy eating habits from scratch.",
    longDesc: "New to healthy eating? Start here. Beginner's Wellness is our free 4-week program that teaches you the fundamentals of balanced nutrition in simple, practical steps. No calorie counting, no complicated recipes — just real food habits that last.",
    coachName: "Dr. Priya Nair",
    coachBio: "Dr. Priya is a registered dietitian passionate about making good nutrition accessible to everyone.",
    coachRating: 4.9,
    coachClients: 2100,
    coachSpecialization: "Foundational Nutrition",
    category: "Wellness",
    difficulty: "Beginner",
    durationWeeks: 4,
    price: 0,
    enrolledCount: 412,
    rating: 4.6,
    reviewCount: 298,
    completionPct: 88,
    gradientStart: "#86EFAC",
    gradientEnd: "#22C55E",
    included: [
      "Simple balanced meal framework",
      "Portion guide (no calorie counting)",
      "Weekly video lessons (20 min each)",
      "Grocery shopping checklist",
      "Community access (Beginner's group)",
      "Certificate of completion",
    ],
    curriculum: [
      { week: "Week 1", title: "The Balanced Plate", desc: "Macronutrients explained, the perfect plate template, hydration basics" },
      { week: "Week 2", title: "Food Quality & Reading Labels", desc: "Whole foods vs processed, ingredient lists, cooking methods" },
      { week: "Week 3", title: "Meal Planning 101", desc: "Batch cooking, budget-friendly eating, quick weekday meals" },
      { week: "Week 4", title: "Building Lasting Habits", desc: "Habit stacking, managing setbacks, your personal food philosophy" },
    ],
    reviews: [
      { name: "Meena J.", rating: 5, text: "I didn't know where to start — this was perfect. Clear, simple, and free!", date: "May 2026" },
      { name: "Rahul V.", rating: 4, text: "Great introduction. Now enrolled in Transform 90 after completing this.", date: "Apr 2026" },
    ],
    tags: ["Wellness", "Beginner"],
  },
  {
    id: "hormone-balance",
    title: "Hormone Balance",
    shortDesc: "12-week functional nutrition program to restore hormonal harmony naturally.",
    longDesc: "Whether you're dealing with thyroid issues, adrenal fatigue, estrogen dominance, or irregular cycles, this program addresses the root cause through nutrition and lifestyle. Using functional medicine principles, we help restore hormonal balance without unnecessary medication.",
    coachName: "Dr. Meera Shah",
    coachBio: "Dr. Meera is an integrative nutritionist specializing in hormonal health for women at every life stage.",
    coachRating: 4.9,
    coachClients: 1400,
    coachSpecialization: "Hormonal Health & Functional Nutrition",
    category: "PCOD/PCOS",
    difficulty: "Intermediate",
    durationWeeks: 12,
    price: 7499,
    enrolledCount: 91,
    rating: 4.8,
    reviewCount: 82,
    completionPct: 80,
    gradientStart: "#FDA4AF",
    gradientEnd: "#F472B6",
    included: [
      "Hormone-supportive meal plan",
      "Liver detox nutrition protocol",
      "Thyroid-friendly food guide",
      "Estrogen detoxification foods",
      "Adrenal fatigue recovery plan",
      "Cycle syncing meal templates",
      "Monthly lab interpretation support",
    ],
    curriculum: [
      { week: "Weeks 1–3", title: "Hormone Assessment & Reset", desc: "Hormone disruptor removal, detox-supporting foods, baseline labs" },
      { week: "Weeks 4–7", title: "Foundation Healing Phase", desc: "Liver support, blood sugar balance, anti-inflammatory protocol" },
      { week: "Weeks 8–10", title: "Hormone-Specific Support", desc: "Cycle syncing, adrenal nourishment, thyroid nutrition" },
      { week: "Weeks 11–12", title: "Maintenance & Testing", desc: "Retest lab markers, long-term hormone diet, lifestyle integration" },
    ],
    reviews: [
      { name: "Swati M.", rating: 5, text: "My thyroid levels normalized for the first time in 4 years. Unbelievable.", date: "Apr 2026" },
      { name: "Ritu P.", rating: 5, text: "Cycle syncing was a revelation. I feel like myself again.", date: "Mar 2026" },
    ],
    tags: ["PCOD/PCOS", "Intermediate"],
  },
];

const BASE_TS = new Date("2026-05-22T00:00:00.000Z").getTime();
const DAY = 86400000;

// LMS sessions — curriculum-based, one per program week, linked to a program
const LMS_SESSIONS: LMSSession[] = [
  // ── Beginner's Wellness ──────────────────────────────────────────────────
  {
    id: "lms-bw-1",
    programId: "beginners-wellness",
    sessionNumber: 1,
    weekLabel: "Week 1",
    title: "The Balanced Plate",
    description: "Learn the 50-25-25 plate rule, macronutrient basics, and how to build every meal for lasting energy and satiety.",
    scheduledTs: BASE_TS - 14 * DAY + 10 * 3600000,
    durationMins: 60,
    type: "Live Session",
    recording: { durationMins: 58, thumbnailGradient: ["#86EFAC", "#22C55E"] },
    notes: {
      summary: "The balanced plate uses the 50-25-25 rule: 50% colourful vegetables, 25% lean protein, and 25% complex carbohydrates. Mastering this single framework removes the need for calorie counting in the early stages.",
      keyPoints: [
        "Fill half your plate with colourful vegetables at every meal",
        "Choose lean proteins: dal, paneer, eggs, fish, or chicken",
        "Pick complex carbs: brown rice, oats, whole-wheat roti",
        "Aim for 2.5 – 3 L of plain water daily",
        "Eat slowly — it takes 20 min for your brain to register fullness",
      ],
      attachments: [
        { name: "Week 1 Diet Chart.pdf", size: "340 KB" },
        { name: "Balanced Plate Visual Guide.pdf", size: "180 KB" },
      ],
    },
  },
  {
    id: "lms-bw-2",
    programId: "beginners-wellness",
    sessionNumber: 2,
    weekLabel: "Week 2",
    title: "Food Quality & Reading Labels",
    description: "Decode ingredient lists, spot hidden sugars, and learn how to navigate supermarket shelves with confidence.",
    scheduledTs: BASE_TS - 7 * DAY + 10 * 3600000,
    durationMins: 60,
    type: "Live Session",
    recording: { durationMins: 62, thumbnailGradient: ["#6EE7B7", "#10B981"] },
    notes: {
      summary: "Ingredients are listed by weight — the first ingredient is always present in the largest quantity. Understanding this simple fact changes how you choose packaged food forever.",
      keyPoints: [
        "Avoid products whose first 3 ingredients are sugar, refined flour, or seed oils",
        "Hidden sugar names: dextrose, corn syrup, maltose, fructose",
        "Target: total sugar under 5 g per 100 g serving",
        "Saturated fat under 10% of total calories",
        "Sodium under 600 mg per serving is a good benchmark",
      ],
      attachments: [
        { name: "Label Reading Cheat Sheet.pdf", size: "95 KB" },
        { name: "Safe vs Avoid Ingredients List.pdf", size: "120 KB" },
      ],
    },
  },
  {
    id: "lms-bw-3",
    programId: "beginners-wellness",
    sessionNumber: 3,
    weekLabel: "Week 3",
    title: "Meal Planning 101",
    description: "Build a weekly meal prep system that saves time, reduces food waste, and keeps you on track even on your busiest days.",
    scheduledTs: BASE_TS - 2 * DAY + 10 * 3600000,
    durationMins: 60,
    type: "Workshop",
    recording: { durationMins: 55, thumbnailGradient: ["#4ADE80", "#16A34A"] },
    notes: {
      summary: "Batch cooking just twice a week can save 3+ hours and dramatically reduce the chance of reaching for ultra-processed food. The key is to cook flexible components, not fixed meals.",
      keyPoints: [
        "Cook 2 bulk proteins (e.g., dal + boiled eggs) on Sunday",
        "Batch-cook 1 grain (brown rice or quinoa) to last 3 days",
        "Wash, chop, and box vegetables in advance",
        "Plan 1 'flex meal' per week for social occasions — without guilt",
        "Keep 3 healthy snack options always stocked",
      ],
      attachments: [
        { name: "Weekly Meal Planner Template.pdf", size: "210 KB" },
        { name: "Budget Grocery List.pdf", size: "88 KB" },
      ],
    },
  },
  {
    id: "lms-bw-4",
    programId: "beginners-wellness",
    sessionNumber: 4,
    weekLabel: "Week 4",
    title: "Building Lasting Habits",
    description: "The science of habit stacking, how to manage setbacks without self-sabotage, and crafting your personal long-term food philosophy.",
    scheduledTs: BASE_TS + 5 * DAY + 10 * 3600000,
    durationMins: 60,
    type: "Live Session",
  },

  // ── Transform 90 ─────────────────────────────────────────────────────────
  {
    id: "lms-t90-1",
    programId: "transform-90",
    sessionNumber: 1,
    weekLabel: "Weeks 1–2",
    title: "Foundation & Baseline Kick-off",
    description: "Deep-dive into your current habits, establish your calorie baseline, and receive your first personalised diet chart.",
    scheduledTs: BASE_TS - 21 * DAY + 11 * 3600000,
    durationMins: 75,
    type: "Live Session",
    recording: { durationMins: 73, thumbnailGradient: ["#EF4444", "#EC4899"] },
    notes: {
      summary: "Your Total Daily Energy Expenditure (TDEE) is the cornerstone of any transformation. We start with a 15% caloric deficit — aggressive enough to produce results, conservative enough to preserve muscle and energy.",
      keyPoints: [
        "TDEE = BMR × Activity Factor. Track it, don't guess it.",
        "Start with a 15% deficit — resist the urge to go further",
        "Protein target: 1.6–2.0 g per kg of body weight daily",
        "Log meals for the first 2 weeks — awareness is everything",
        "Weigh yourself every morning, same time, after using the bathroom",
      ],
      attachments: [
        { name: "Week 1-2 Diet Chart.pdf", size: "420 KB" },
        { name: "TDEE Calculator Guide.pdf", size: "155 KB" },
      ],
    },
  },
  {
    id: "lms-t90-2",
    programId: "transform-90",
    sessionNumber: 2,
    weekLabel: "Weeks 3–4",
    title: "Habit Installation & Meal Timing",
    description: "Lock in the meal-timing protocol, learn the role of fibre in satiety, and understand why breakfast composition matters.",
    scheduledTs: BASE_TS - 14 * DAY + 11 * 3600000,
    durationMins: 75,
    type: "Live Session",
    recording: { durationMins: 78, thumbnailGradient: ["#F87171", "#F472B6"] },
    notes: {
      summary: "Meal timing is about blood sugar stability. Front-loading calories (eating more early, less late) has been shown in studies to improve weight loss outcomes by up to 20% compared to back-loading.",
      keyPoints: [
        "Eat breakfast within 1 hour of waking — don't skip it",
        "Largest meal: lunch (ideally before 2 PM)",
        "Dinner: lightest meal, ideally before 8 PM",
        "Aim for 25–35 g of dietary fibre per day",
        "A 10-minute post-meal walk lowers blood sugar by ~30%",
      ],
      attachments: [
        { name: "Meal Timing Protocol.pdf", size: "190 KB" },
        { name: "Fibre-Rich Food List.pdf", size: "115 KB" },
      ],
    },
  },
  {
    id: "lms-t90-3",
    programId: "transform-90",
    sessionNumber: 3,
    weekLabel: "Weeks 5–8",
    title: "Momentum Phase — Advanced Strategies",
    description: "Progressive calorie adjustment, refeed days to prevent metabolic adaptation, and pre/post-workout nutrition.",
    scheduledTs: BASE_TS - 7 * DAY + 11 * 3600000,
    durationMins: 90,
    type: "Workshop",
    recording: { durationMins: 88, thumbnailGradient: ["#EC4899", "#DB2777"] },
    notes: {
      summary: "After 4 weeks in a deficit, your metabolism adapts. Strategic refeed days (eating at maintenance for 1 day per week) prevent this adaptation and are psychologically essential for long-term adherence.",
      keyPoints: [
        "Reduce calories by 100–150 kcal every 3–4 weeks as weight stalls",
        "Include 1 refeed day per week at TDEE (not a cheat day)",
        "Pre-workout: 30g carbs + 20g protein 60–90 min before",
        "Post-workout: protein within 30–45 minutes (shake or meal)",
        "Sleep is your most anabolic recovery tool — prioritise 7–8 hours",
      ],
      attachments: [
        { name: "Refeed Day Guide.pdf", size: "140 KB" },
        { name: "Pre-Post Workout Meal Templates.pdf", size: "200 KB" },
      ],
    },
  },
  {
    id: "lms-t90-4",
    programId: "transform-90",
    sessionNumber: 4,
    weekLabel: "Weeks 9–10",
    title: "Plateau Breaker Session",
    description: "Advanced metabolic adaptation strategies, diet breaks, and managing stress-related cortisol weight.",
    scheduledTs: BASE_TS + 7 * DAY + 11 * 3600000,
    durationMins: 75,
    type: "Q&A",
  },
  {
    id: "lms-t90-5",
    programId: "transform-90",
    sessionNumber: 5,
    weekLabel: "Weeks 11–12",
    title: "Maintenance Mindset & Graduation",
    description: "Transition to sustainable eating for life, reverse dieting protocol, and how to maintain your results without obsessing.",
    scheduledTs: BASE_TS + 14 * DAY + 11 * 3600000,
    durationMins: 60,
    type: "Live Session",
  },

  // ── PCOS Wellness Journey ─────────────────────────────────────────────────
  {
    id: "lms-pcos-1",
    programId: "pcos-wellness",
    sessionNumber: 1,
    weekLabel: "Weeks 1–3",
    title: "Understanding Your PCOS Type",
    description: "PCOS is not one condition — learn the four types and how nutrition strategy differs for each.",
    scheduledTs: BASE_TS - 21 * DAY + 12 * 3600000,
    durationMins: 90,
    type: "Live Session",
    recording: { durationMins: 92, thumbnailGradient: ["#8B5CF6", "#EC4899"] },
    notes: {
      summary: "PCOS has 4 subtypes: Insulin-resistant, Post-pill, Inflammatory, and Adrenal. Identifying your type is the single most important step — a protocol for insulin-resistant PCOS can actually worsen adrenal PCOS.",
      keyPoints: [
        "Get these labs tested: Fasting insulin, DHEA-S, CRP, testosterone",
        "Insulin-resistant PCOS: low-GI diet is non-negotiable",
        "Inflammatory PCOS: eliminate gluten and dairy for 8 weeks first",
        "Adrenal PCOS: address cortisol before changing diet",
        "All types benefit from removing ultra-processed food",
      ],
      attachments: [
        { name: "PCOS Type Assessment Guide.pdf", size: "380 KB" },
        { name: "Recommended Lab Tests.pdf", size: "95 KB" },
      ],
    },
  },
  {
    id: "lms-pcos-2",
    programId: "pcos-wellness",
    sessionNumber: 2,
    weekLabel: "Weeks 4–8",
    title: "Anti-Inflammatory Foundations",
    description: "Build your anti-inflammatory food framework and introduce seed cycling for hormonal rhythm support.",
    scheduledTs: BASE_TS - 7 * DAY + 12 * 3600000,
    durationMins: 90,
    type: "Workshop",
    recording: { durationMins: 87, thumbnailGradient: ["#A78BFA", "#F472B6"] },
    notes: {
      summary: "Chronic low-grade inflammation is present in nearly all PCOS cases regardless of subtype. An anti-inflammatory dietary pattern can reduce androgen levels by 15–25% within 8 weeks.",
      keyPoints: [
        "Omega-3 rich foods daily: flaxseeds, walnuts, fatty fish",
        "Seed cycling: flaxseeds + pumpkin seeds in follicular phase (Day 1–14)",
        "Sesame + sunflower seeds in luteal phase (Day 15–28)",
        "Myo-inositol 2g twice daily has the strongest evidence for IR-PCOS",
        "Turmeric + black pepper = potent anti-inflammatory combination",
      ],
      attachments: [
        { name: "Seed Cycling Calendar.pdf", size: "120 KB" },
        { name: "Anti-Inflammatory Food List.pdf", size: "200 KB" },
      ],
    },
  },
  {
    id: "lms-pcos-3",
    programId: "pcos-wellness",
    sessionNumber: 3,
    weekLabel: "Weeks 9–12",
    title: "Hormone Healing Deep-Dive",
    description: "Target inositol-rich foods, adrenal support nutrition, and the gut-hormone connection.",
    scheduledTs: BASE_TS + 7 * DAY + 12 * 3600000,
    durationMins: 90,
    type: "Live Session",
  },
  {
    id: "lms-pcos-4",
    programId: "pcos-wellness",
    sessionNumber: 4,
    weekLabel: "Weeks 13–16",
    title: "Sustainable PCOS Lifestyle",
    description: "Integrate period tracking with nutrition, long-term supplement strategy, and graduation celebration.",
    scheduledTs: BASE_TS + 21 * DAY + 12 * 3600000,
    durationMins: 75,
    type: "Webinar",
  },
];

const SESSIONS: Session[] = [
  {
    id: "session-1on1",
    title: "1-on-1 Progress Check-in",
    type: "1-on-1",
    dateTs: BASE_TS + DAY + 11.5 * 3600000,
    durationMins: 45,
    timezone: "IST",
    coachName: "Dr. Priya Nair",
    description: "Your personal progress review with Dr. Priya. We will go through your meal logs, discuss challenges, adjust your diet chart for the next week, and answer any questions you have.",
    materials: [
      { name: "Weekly Progress Template.pdf", size: "120 KB" },
      { name: "Next Week Diet Chart.pdf", size: "340 KB" },
    ],
    isPast: false,
  },
  {
    id: "session-meal-prep",
    title: "Meal Prep Sunday Workshop",
    type: "Workshop",
    dateTs: BASE_TS + 2 * DAY + 4.5 * 3600000,
    durationMins: 120,
    timezone: "IST",
    coachName: "Dr. Priya Nair",
    description: "Join Dr. Priya live for a hands-on meal prep workshop. Learn to batch cook 5 nutritious meals in under 90 minutes. We'll cover protein prep, grain cooking, vegetable roasting, and smart container storage.",
    maxParticipants: 30,
    registeredCount: 18,
    materials: [
      { name: "Meal Prep Shopping List.pdf", size: "88 KB" },
      { name: "5-Meal Batch Cook Guide.pdf", size: "210 KB" },
    ],
    isPast: false,
  },
  {
    id: "session-pcos-qa",
    title: "PCOS Diet Q&A",
    type: "Group",
    dateTs: BASE_TS + 5 * DAY + 12.5 * 3600000,
    durationMins: 90,
    timezone: "IST",
    coachName: "Dr. Meera Shah",
    description: "Open Q&A session for all PCOS program participants. Ask Dr. Meera anything about your PCOS nutrition, symptoms, supplements, or lab results. No question is too small.",
    maxParticipants: 50,
    registeredCount: 24,
    materials: [
      { name: "PCOS Diet Guide.pdf", size: "450 KB" },
      { name: "Supplement Reference Sheet.pdf", size: "95 KB" },
      { name: "Shopping List — Anti-Inflammatory.pdf", size: "75 KB" },
    ],
    isPast: false,
  },
  {
    id: "session-inner-circle",
    title: "Inner Circle Recharge",
    type: "Workshop",
    dateTs: BASE_TS - 14 * DAY + 13.5 * 3600000,
    durationMins: 60,
    timezone: "IST",
    coachName: "Dr. Meera Shah",
    description: "Monthly deep-dive for Inner Circle members. This session covered advanced hormone nutrition, seed cycling protocols, and a live cooking demo of hormone-supportive meals.",
    maxParticipants: 25,
    registeredCount: 22,
    materials: [
      { name: "Hormone Nutrition Slides.pdf", size: "1.2 MB" },
      { name: "Seed Cycling Guide.pdf", size: "180 KB" },
    ],
    isPast: true,
    attended: true,
    recordingLink: "https://zoom.us/recording/example1",
    sessionNotes: "Key takeaways: Start seed cycling on Day 1 of cycle. Maca powder 1 tsp daily in the follicular phase. Flaxseeds are the most studied seed for estrogen balance.",
  },
  {
    id: "session-hive-connect",
    title: "Hive Connect — Community Q&A",
    type: "Webinar",
    dateTs: BASE_TS - 7 * DAY + 12.5 * 3600000,
    durationMins: 90,
    timezone: "IST",
    coachName: "Dr. Priya Nair",
    description: "Monthly community webinar open to all Vitalé members. Covered seasonal eating, summer hydration strategies, and a live Q&A.",
    maxParticipants: 200,
    registeredCount: 187,
    materials: [
      { name: "Summer Nutrition Guide.pdf", size: "290 KB" },
    ],
    isPast: true,
    attended: true,
    recordingLink: "https://zoom.us/recording/example2",
    sessionNotes: "Key takeaways: Increase water by 500ml in summer. Coconut water is excellent for electrolytes. Avoid heavy meals between 12–3 PM.",
  },
  {
    id: "session-nutrition-qa",
    title: "General Nutrition Q&A",
    type: "Group",
    dateTs: BASE_TS - 3 * DAY + 12 * 3600000,
    durationMins: 60,
    timezone: "IST",
    coachName: "Dr. Rajan Patel",
    description: "Open nutrition Q&A for Transform 90 and Diabetic Diet participants.",
    maxParticipants: 40,
    registeredCount: 31,
    materials: [],
    isPast: true,
    attended: false,
  },
];

type ProgramContextType = {
  programs: Program[];
  sessions: Session[];
  lmsSessions: LMSSession[];
  enrollments: Enrollment[];
  isEnrolled: (programId: string) => boolean;
  getEnrollment: (programId: string) => Enrollment | null;
  enrollProgram: (programId: string) => void;
  upcomingSessions: Session[];
  pastSessions: Session[];
  isLMSUnlocked: (session: LMSSession) => boolean;
  getLMSSessionsForProgram: (programId: string) => LMSSession[];
  watchedSessions: Set<string>;
  markSessionWatched: (sessionId: string) => void;
};

const ProgramContext = createContext<ProgramContextType | null>(null);
const STORAGE_KEY = "vitale_programs_v2";

export function ProgramProvider({ children }: { children: React.ReactNode }) {
  const [enrollments, setEnrollments] = useState<Enrollment[]>([
    { programId: "beginners-wellness", enrolledAt: Date.now() - 14 * DAY, progress: 72 },
  ]);
  const [watchedSessions, setWatchedSessions] = useState<Set<string>>(new Set(["lms-bw-1", "lms-bw-2"]));

  useEffect(() => {
    async function load() {
      try {
        const raw = await AsyncStorage.getItem(STORAGE_KEY);
        if (raw) {
          const saved = JSON.parse(raw);
          if (saved.enrollments) setEnrollments(saved.enrollments);
          if (saved.watchedSessions) setWatchedSessions(new Set(saved.watchedSessions));
        }
      } catch {}
    }
    load();
  }, []);

  const persist = useCallback(async (enroll: Enrollment[], watched: Set<string>) => {
    try {
      await AsyncStorage.setItem(STORAGE_KEY, JSON.stringify({
        enrollments: enroll,
        watchedSessions: Array.from(watched),
      }));
    } catch {}
  }, []);

  const isEnrolled = useCallback(
    (programId: string) => enrollments.some((e) => e.programId === programId),
    [enrollments]
  );

  const getEnrollment = useCallback(
    (programId: string) => enrollments.find((e) => e.programId === programId) ?? null,
    [enrollments]
  );

  const enrollProgram = useCallback(
    (programId: string) => {
      if (enrollments.some((e) => e.programId === programId)) return;
      const newEntry: Enrollment = { programId, enrolledAt: Date.now(), progress: 0 };
      const updated = [...enrollments, newEntry];
      setEnrollments(updated);
      persist(updated, watchedSessions);
    },
    [enrollments, watchedSessions, persist]
  );

  const isLMSUnlocked = useCallback((session: LMSSession): boolean => {
    return Date.now() >= session.scheduledTs + session.durationMins * 60 * 1000;
  }, []);

  const getLMSSessionsForProgram = useCallback(
    (programId: string) =>
      LMS_SESSIONS.filter((s) => s.programId === programId).sort((a, b) => a.sessionNumber - b.sessionNumber),
    []
  );

  const markSessionWatched = useCallback(
    (sessionId: string) => {
      const updated = new Set(watchedSessions);
      updated.add(sessionId);
      setWatchedSessions(updated);
      persist(enrollments, updated);
    },
    [watchedSessions, enrollments, persist]
  );

  const now = Date.now();
  const upcomingSessions = SESSIONS.filter((s) => !s.isPast && s.dateTs > now).sort((a, b) => a.dateTs - b.dateTs);
  const pastSessions = SESSIONS.filter((s) => s.isPast || s.dateTs <= now).sort((a, b) => b.dateTs - a.dateTs);

  return (
    <ProgramContext.Provider
      value={{
        programs: PROGRAMS,
        sessions: SESSIONS,
        lmsSessions: LMS_SESSIONS,
        enrollments,
        isEnrolled,
        getEnrollment,
        enrollProgram,
        upcomingSessions,
        pastSessions,
        isLMSUnlocked,
        getLMSSessionsForProgram,
        watchedSessions,
        markSessionWatched,
      }}
    >
      {children}
    </ProgramContext.Provider>
  );
}

export function useProgram() {
  const ctx = useContext(ProgramContext);
  if (!ctx) throw new Error("useProgram must be used inside ProgramProvider");
  return ctx;
}
