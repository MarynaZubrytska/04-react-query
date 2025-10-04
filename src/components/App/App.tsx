import { useState, useEffect, useCallback } from "react";
import { useQuery, keepPreviousData } from "@tanstack/react-query"; 
import ReactPaginate from "react-paginate";
import { Toaster, toast } from "react-hot-toast";
import { fetchMovies } from "../../services/movieService";
import type { Movie, MoviesResponse } from "../../types/movie";
import SearchBar from "../SearchBar/SearchBar";
import MovieGrid from "../MovieGrid/MovieGrid";
import Loader from "../Loader/Loader";
import ErrorMessage from "../ErrorMessage/ErrorMessage";
import MovieModal from "../MovieModal/MovieModal";
import css from "./App.module.css";

export default function App() {
  const [query, setQuery] = useState("");
  const [page, setPage] = useState(1);
  const [selected, setSelected] = useState<Movie | null>(null);

  const { data, isLoading, isError, isFetching } = useQuery<MoviesResponse>({
    queryKey: ["movies", query, page],
    queryFn: () => fetchMovies({ query, page }),
    enabled: query.trim().length > 0,
    placeholderData: keepPreviousData,
  });
  
  useEffect(() => {
    setPage(1);
  }, [query]);
  
  useEffect(() => {
    if (!isLoading && !isError && query.trim() && data && data.results.length === 0) {
      toast.error("No movies found for your request.");
    }
  }, [data, isLoading, isError, query]);
  
  const handleSearchSubmit = useCallback((q: string) => {
    setQuery(q);
  }, []);

  const movies = data?.results ?? [];
  const totalPages = data?.total_pages ?? 0;

  return (
    <div className={css.container}>
      <SearchBar onSubmit={handleSearchSubmit} />
      
      {totalPages > 1 && (
        <ReactPaginate
          pageCount={totalPages}
          pageRangeDisplayed={5}
          marginPagesDisplayed={1}
          onPageChange={({ selected }) => setPage(selected + 1)}
          forcePage={page - 1}
          containerClassName={css.pagination}
          activeClassName={css.active}
          nextLabel="→"
          previousLabel="←"
        />
      )}

      <main className={css.main}>
        {isLoading && <Loader />}
        {isError && <ErrorMessage />}
        {movies.length > 0 && <MovieGrid movies={movies} onSelect={setSelected} />}
        {!isLoading && !isError && query.trim() && movies.length === 0 && (
          <p style={{ textAlign: "center", opacity: 0.7 }}>
            Nothing found for “{query}”
          </p>
        )}
      </main>

      {isFetching && !isLoading && (
        <p style={{ textAlign: "center", opacity: 0.6 }}>Updating…</p>
      )}

      {selected && <MovieModal movie={selected} onClose={() => setSelected(null)} />}
      <Toaster position="top-right" />
    </div>
  );
}