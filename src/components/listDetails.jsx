import { useEffect, useState } from "react"
import { getMovies, removeMovie } from "../services/api"
import MovieCard from "./MovieCard"
import "../App"

function ListDetails({listId}) {
    const [movies, setMovies] = useState([])

    async function loadMovies() {
        try {
            const result = await getMovies(listId)
            setMovies(result)
        } catch (error) {
            console.error("Failed to load movies:")
        }
    }

    useEffect(() => {
        loadMovies()
    }, [listId])

     async function removeMovieFromList(listId, movie){
      await removeMovie(listId, movie.tmdb_movie_id)
      await loadMovies()
  }

    return (
        <div>
            <h1>Listan Elokuvat</h1>

            <div className="movie-list">
            {movies.map(movie => (
                <MovieCard key={movie.id} movie={movie} removeMovieFromList={removeMovieFromList}/>
            ))}
            </div>
            
        </div>
    )
}

export default ListDetails