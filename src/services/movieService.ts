import axios from "axios";
import type { MoviesResponse } from "../types/movie";

const BASE_URL = "https://api.themoviedb.org/3/search/movie";

const TMDB_TOKEN = import.meta.env.VITE_TMDB_TOKEN as string | undefined;

interface FetchMoviesParams {
  query: string;
  page?: number;
}

export async function fetchMovies({
  query,
  page = 1,
}: FetchMoviesParams): Promise<MoviesResponse> {
  if (!TMDB_TOKEN) {
    throw new Error("TMDB API token is not set. Check your .env file.");
  }

 const { data } = await axios.get<MoviesResponse>(BASE_URL, {
    params: {
      query,
      page,
      include_adult: false,
      language: "en-US",
    },
    headers: {
      Authorization: `Bearer ${TMDB_TOKEN}`, 
      Accept: "application/json",
    },
  });
  return data; 
}

const IMAGE_BASE_URL = "https://image.tmdb.org/t/p/";

export function getImageUrl(
  path: string | null,
  size: "w500" | "original" = "w500"
): string {
  if (!path) {
    return "https://placehold.co/500x750?text=No+Image";
  }
  return `${IMAGE_BASE_URL}${size}${path}`;
}


