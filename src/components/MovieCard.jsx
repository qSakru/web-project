import { useNavigate } from 'react-router-dom'

function MovieCard({ movie, addMovieToList, removeMovieFromList }) {
  const navigate = useNavigate()
  
  const posterUrl = movie.poster_path
    ? `https://image.tmdb.org/t/p/w500${movie.poster_path}`
    : 'https://via.placeholder.com/300x450/142030/8097b2?text=Ei+kuvaa+saatavilla'

  const year = movie.release_date ? movie.release_date.slice(0, 4) : ''

  return (
    <>
    <div className="movie-card" onClick={() => navigate(`/elokuva/${movie.id}`)}>
      <div className="poster-wrapper">
        <img
          src={posterUrl}
          alt={movie.title}
          className="movie-poster"
        />
        <div className="movie-overlay">
            {addMovieToList && (
            <button
                className="add-button"
                onClick={(e) => {
                    e.stopPropagation()
                    addMovieToList(movie)
                }}
            >
                Lisää listalle
            </button>
          )}

          {removeMovieFromList && (
            <button
              className="add-button"
              onClick={(e) => {
                e.stopPropagation()
                removeMovieFromList(movie)
              }}
            >
              Poista Listalta
            </button>
          )}
          <span className="movie-title">{movie.title}</span>
          {year && <span className="movie-year">{year}</span>}
        </div>
      </div>
    </div>
    </>
  )
}

export default MovieCard