import type { Row } from "../types";

export const HOME_ROWS: Row[] = [
  {
    id: "continue",
    title: "Continue Watching",
    titleIds: ["t1", "t10", "t21", "t16", "t26"],
    variant: "continue",
  },
  {
    id: "trending",
    title: "Trending Now",
    subtitle: "What everyone is watching this week",
    titleIds: ["t1", "t16", "t10", "t21", "t26", "t19", "t24", "t2"],
  },
  {
    id: "top10",
    title: "Top 10 in your country today",
    titleIds: [
      "t1", "t2", "t3", "t4", "t10", "t16", "t19", "t21", "t24", "t26",
    ],
    variant: "top10",
  },
  {
    id: "originals",
    title: "StreamFlix Originals",
    subtitle: "Only here, only on us",
    titleIds: ["t1", "t2", "t5", "t10", "t15", "t16", "t21", "t26", "t29"],
  },
  {
    id: "because",
    title: "Because you watched The Crimson Hour",
    titleIds: ["t10", "t21", "t4", "t28", "t16", "t26"],
  },
  {
    id: "new",
    title: "New Releases",
    titleIds: ["t1", "t3", "t7", "t9", "t13", "t16", "t21", "t24", "t26", "t29"],
  },
  {
    id: "drama",
    title: "Critically Acclaimed Drama",
    titleIds: ["t1", "t7", "t14", "t17", "t19", "t20", "t27", "t29"],
  },
  {
    id: "action",
    title: "Heart-Pounding Action",
    titleIds: ["t4", "t8", "t10", "t12", "t21", "t28"],
  },
  {
    id: "scifi",
    title: "Mind-Bending Sci-Fi",
    titleIds: ["t2", "t5", "t9", "t21", "t23", "t26", "t30"],
  },
  {
    id: "feel-good",
    title: "Feel-Good Watch",
    titleIds: ["t11", "t13", "t15", "t17", "t24", "t27", "t30"],
  },
  {
    id: "docs",
    title: "Award-Winning Documentaries",
    titleIds: ["t18", "t25"],
  },
];

export const KIDS_ROWS: Row[] = [
  {
    id: "kids-fav",
    title: "Family Favorites",
    titleIds: ["t11", "t30", "t13"],
  },
  {
    id: "kids-adv",
    title: "Adventures Await",
    titleIds: ["t11", "t18"],
  },
];

export const GENRES = [
  "Action", "Adventure", "Anthology", "Comedy", "Crime", "Documentary",
  "Drama", "Espionage", "Family", "Food", "Foreign", "Horror", "Indie",
  "Mystery", "Noir", "Period", "Political", "Romance", "Sci-Fi",
  "Supernatural", "Thriller", "Workplace",
];
