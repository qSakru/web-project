import { useState, useEffect } from 'react'
import { useParams, useNavigate} from 'react-router-dom'
import axios from 'axios'
import ReviewSection from '../components/ReviewSection'
import {getLists, addMovie} from "../services/api"

function Elokuvasivu() {
  const { id } = useParams()
  const navigate = useNavigate()
  const [movie, setMovie] = useState(null)
  const [loading, setLoading] = useState(true)
  const [error, setError] = useState(null)
  const [lists, setLists] = useState([])

  useEffect(() => {
    const fetchMovie = async () => {
      try {
        const res = await axios.get(`/api/movie/${id}`)
        setMovie(res.data)
      } catch (err) {
        setError('Elokuvaa ei löytynyt')
      } finally {
        setLoading(false)
      }
    }
    fetchMovie()
  }, [id])

   useEffect(() => {
          async function fetchLists() {
              try {
                  const data = await getLists()
                  setLists(data)
  
              } catch (error) {
                  console.error("Fetch lists error")
              }
          }
          fetchLists()
      }, [])

  async function addToList(listId, movie){
    return await addMovie(listId, movie)
  }

  if (loading) return <div className="main-content"><p>Ladataan...</p></div>
  if (error) return <div className="main-content"><p>{error}</p></div>
  if (!movie) return null

  const posterUrl = movie.poster_path
    ? `https://image.tmdb.org/t/p/w500${movie.poster_path}`
    : null

  const director = movie.credits?.crew?.find(p => p.job === 'Director')
  const cast = movie.credits?.cast?.slice(0, 8) || []

  return (
    <div className="main-content">
      <button className="back-btn" onClick={() => navigate(-1)}>
        ← Takaisin
      </button>
      <div className="movie-detail">
        {posterUrl && (
          <img src={posterUrl} alt={movie.title} className="movie-detail-poster" />
        )}

        <div className="movie-detail-info">
          <h1>{movie.title}</h1>
          
          <div className="movie-meta">
            {movie.release_date && <span>{movie.release_date.slice(0, 4)}</span>}
            {movie.runtime > 0 && <span>{movie.runtime} min</span>}
            {movie.vote_average > 0 && (
              <span className="rating">★ {movie.vote_average.toFixed(1)}</span>
            )}
          </div>

          {movie.genres?.length > 0 && (
            <p className="genres">{movie.genres.map(g => g.name).join(' • ')}</p>
          )}

          {director && (
            <p><strong>Ohjaaja:</strong> {director.name}</p>
          )}

          <p className="overview">
            {movie.overview || 'Ei kuvausta saatavilla.'}
          </p>

              <h2 >Lisää Elokuva Listallesi: </h2>
              <div className='list-button-container'>
             {lists.map(list => (
                        <button className='list-button-elokuvasivu'
                        key={list.id}
                        onClick={() => {
                          addToList(list.id, movie)
                          
                        }}
                        >
                            <h3>{list.name}</h3>
                        </button>
                ))}
                </div>
          

          {cast.length > 0 && (
            <div className="cast">
              <h3>Näyttelijät</h3>
              <div className="cast-list">
                {cast.map(actor => (
                  <div key={actor.id} className="cast-member">
                    {actor.profile_path ? (
                      <img 
                        src={`https://image.tmdb.org/t/p/w185${actor.profile_path}`} 
                        alt={actor.name}
                      />
                    ) : (
                      <div className="no-photo">{actor.name.charAt(0)}</div>
                    )}
                    <span>{actor.name}</span>
                    <small>{actor.character}</small>
                  </div>
                ))}
              </div>
            </div>
          )}
        </div>
      </div>
      <ReviewSection movieId={movie.id} />
    </div>
  )
}
export default Elokuvasivu