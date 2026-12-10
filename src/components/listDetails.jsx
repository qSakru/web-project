import { useEffect, useState } from "react"
import { getMovies, removeMovie, getSharedMovies } from "../services/api"
import MovieCard from "./MovieCard"
import "../App.css"

function ListDetails({ listId, shared = false }) {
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

    async function removeMovieFromList(movie) {
        await removeMovie(listId, movie.tmdb_movie_id)
        await loadMovies()
    }

    return (
        <div className="list-details">
            <div className="list-details__header">
                <h2>Listan elokuvat</h2>

                {!shared && (
                    <button
                        className="list-details__share-btn"
                        onClick={() => {
                            const shareUrl = `${window.location.origin}/listan-linkki/${listId}`
                            navigator.clipboard.writeText(shareUrl)
                            alert("Linkki kopioitu leikepöydälle")
                        }}
                    >
                        Jaa listan linkki
                    </button>
                )}
            </div>

            {movies.length === 0 ? (
                <p className="list-details__empty">Listalla ei ole vielä elokuvia.</p>
            ) : (
                <div className="movie-list list-details__movies">
                    {movies.map((movie) => (
                        <MovieCard
                            key={movie.id}
                            movie={movie}
                            removeMovieFromList={removeMovieFromList}
                        />
                    ))}
                </div>
            )}
        </div>
    )
}

export default ListDetails