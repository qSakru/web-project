import { useEffect, useState } from "react"
import { useParams } from "react-router-dom"
import { getMovies, removeMovie } from "../services/api"
import MovieCard from "./MovieCard"
import "../App"

function ListDetails() {
    const { id } = useParams()
    const [movies, setMovies] = useState([])

    async function loadMovies() {
        try {
            const result = await getMovies(id)
            setMovies(result)
        } catch (error) {
            console.error("Failed to load movies:", error)
        }
    }

    useEffect(() => {
        loadMovies()
    }, [id])

     async function removeMovieFromList(movie){
      await removeMovie(1, movie.tmdb_movie_id)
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