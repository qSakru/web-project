import { useEffect, useMemo, useState } from 'react'
import { Link } from 'react-router-dom'
import api from '../../services/api'

export default function GroupReviews({ groupId, members }) {
  const [reviews, setReviews] = useState([])
  const [moviesById, setMoviesById] = useState({})
  const [loading, setLoading] = useState(true)
  const [error, setError] = useState(null)

  // Päivitetään arvostelulista myös silloin, kun ryhmän jäsenet muuttuvat.
  const memberKey = useMemo(
    () => members.map((member) => member.id).sort((a, b) => a - b).join(','),
    [members]
  )

  useEffect(() => {
    let active = true

    const fetchGroupReviews = async () => {
      try {
        setLoading(true)
        setError(null)

        const response = await api.get(`/groups/${groupId}/reviews`)
        const reviewList = response.data || []

        if (!active) return
        setReviews(reviewList)

        // Haetaan elokuvien nimet ja julisteet kertaalleen uniikeille movie_id-arvoille.
        const uniqueMovieIds = [...new Set(reviewList.map((review) => review.movie_id))]
        if (uniqueMovieIds.length === 0) {
          setMoviesById({})
          return
        }

        const movieResults = await Promise.allSettled(
          uniqueMovieIds.map(async (movieId) => {
            const movieResponse = await api.get(`/movie/${movieId}`)
            return [movieId, movieResponse.data]
          })
        )

        if (!active) return

        const movieMap = {}
        for (const result of movieResults) {
          if (result.status === 'fulfilled') {
            const [movieId, movieData] = result.value
            movieMap[movieId] = movieData
          }
        }
        setMoviesById(movieMap)
      } catch (err) {
        console.error('Ryhmän arvostelujen haku epäonnistui:', err.response?.data || err.message)
        if (active) {
          setError('Jäsenten elokuva-arvostelujen hakeminen epäonnistui.')
        }
      } finally {
        if (active) {
          setLoading(false)
        }
      }
    }

    fetchGroupReviews()
    return () => {
      active = false
    }
  }, [groupId, memberKey])

  return (
    <>
      <h2 id="group-reviews-title">Jäsenten elokuva-arvostelut</h2>

      {loading && <p>Ladataan jäsenten arvosteluja...</p>}
      {error && <p role="alert">{error}</p>}

      {!loading && !error && reviews.length === 0 && (
        <p>Ryhmän jäsenillä ei ole vielä elokuva-arvosteluja.</p>
      )}

      {!loading && !error && reviews.length > 0 && (
        <div className="group-reviews__list">
          {reviews.map((review) => {
            const movie = moviesById[review.movie_id]
            const movieTitle = movie?.title || `Elokuva #${review.movie_id}`
            const releaseYear = movie?.release_date ? movie.release_date.slice(0, 4) : null

            return (
              <article key={review.id} className="group-review-card">
                <Link to={`/elokuva/${review.movie_id}`} className="group-review-card__poster-link">
                  {movie?.poster_path ? (
                    <img
                      src={`https://image.tmdb.org/t/p/w185${movie.poster_path}`}
                      alt={movieTitle}
                      className="group-review-card__poster"
                    />
                  ) : (
                    <div className="group-review-card__no-poster">Ei kuvaa</div>
                  )}
                </Link>

                <div className="group-review-card__content">
                  <div className="group-review-card__header">
                    <Link to={`/elokuva/${review.movie_id}`} className="group-review-card__movie-title">
                      {movieTitle}
                      {releaseYear ? ` (${releaseYear})` : ''}
                    </Link>

                    <span
                      className="group-review-card__stars"
                      aria-label={`Arvosana ${review.rating} / 5`}
                    >
                      {'★'.repeat(review.rating)}
                      {'☆'.repeat(5 - review.rating)}
                    </span>
                  </div>

                  <div className="group-review-card__meta">
                    <strong>{review.username}</strong>
                    <small>{new Date(review.created_at).toLocaleDateString('fi-FI')}</small>
                  </div>

                  {review.comment && (
                    <p className="group-review-card__comment">{review.comment}</p>
                  )}
                </div>
              </article>
            )
          })}
        </div>
      )}
    </>
  )
}
