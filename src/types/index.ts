export type MaturityRating = "G" | "PG" | "PG-13" | "TV-14" | "TV-MA" | "R";
export type TitleType = "movie" | "series";
export type Quality = "SD" | "HD" | "FHD" | "UHD";
export type PlanTier = "Basic" | "Standard" | "Premium";

export interface Cast {
  name: string;
  role: string;
}

export interface Episode {
  id: string;
  number: number;
  title: string;
  synopsis: string;
  durationMin: number;
  still: string;
}

export interface Season {
  number: number;
  episodes: Episode[];
}

export interface Title {
  id: string;
  type: TitleType;
  title: string;
  tagline?: string;
  synopsis: string;
  year: number;
  rating: MaturityRating;
  imdb: number;
  match: number; // 0-100 personalized match score
  durationMin?: number; // movie
  seasons?: Season[]; // series
  genres: string[];
  cast: Cast[];
  director?: string;
  creators?: string[];
  languages: string[];
  subtitles: string[];
  qualities: Quality[];
  poster: string; // tall poster (2:3)
  backdrop: string; // wide hero (16:9 or 21:9)
  logo?: string; // title logo
  trending?: boolean;
  top10Rank?: number;
  isNew?: boolean;
  isOriginal?: boolean;
}

export interface Profile {
  id: string;
  name: string;
  avatar: string;
  isKid: boolean;
  color: string;
}

export interface Row {
  id: string;
  title: string;
  subtitle?: string;
  titleIds: string[];
  variant?: "default" | "top10" | "continue" | "billboard";
}

export interface User {
  id: string;
  email: string;
  name: string;
  plan: PlanTier;
  joinedAt: string;
}

export interface Progress {
  titleId: string;
  episodeId?: string;
  positionSec: number;
  durationSec: number;
  updatedAt: string;
}
