import { useEffect, useState } from "react"
import { getMovies, removeMovie, getSharedMovies } from "../services/api"
import MovieCard from "./MovieCard"
import "../App"

function ListDetails({listId, shared = false}) {
    const [movies, setMovies] = useState([])

    async function loadMovies() {
        try {
            const result = shared 
            ? await getSharedMovies(listId)
            : await getMovies(listId)
            
            setMovies(result)
        } catch (error) {
            console.error("Failed to load movies:", error)
            console.log("Backend response", error.response?.data)
        }
    }

    useEffect(() => {
        loadMovies()
    }, [listId])

     async function removeMovieFromList(movie){
      await removeMovie(listId, movie.tmdb_movie_id)
      await loadMovies()
  }

    return (
        <div>
            <h1>Listan Elokuvat</h1>
            <button 
            onClick={() => {
                const shareUrl = `${window.location.origin}/listan-linkki/${listId}`
                navigator.clipboard.writeText(shareUrl)
                alert("Linkki kopioitu leikepöydälle")
            }}>
                Jaa listan linkki
            </button>

            <div className="movie-list">
            {movies.map(movie => (
                <MovieCard key={movie.id} movie={movie} removeMovieFromList={removeMovieFromList}/>
            ))}
            </div>
            
        </div>
    )
}

export default ListDetails
