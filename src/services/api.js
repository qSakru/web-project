import axios from 'axios'

const api = axios.create({
  baseURL: '/api',
  withCredentials: true
})

export async function getLists() {
    const response = await api.get("/lists")
    return response.data
}

export async function createList(name) {
    const response = await api.post("/lists", {name})

    return response.data
}

export async function addMovie(listId, movie) {
    const response = await api.post(
        `/lists/${listId}/movies`,
        movie
    )

    return response.data
}

export async function getMovies(listId) {
    const response = await api.get(
        `/lists/${listId}/movies`
    )

    return response.data
}

export async function removeMovie(listId, movieId) {
    const response = await api.delete(
        `/lists/${listId}/movies/${movieId}`
    )

    return response.data
}

export async function getSharedMovies(listId){
  const response = await api.get(
    `/lists/shared/${listId}/movies`
  )
  return response.data
}

export async function removeList(listId){
    const response = await api.delete(
        `/lists/${listId}`
    )
    return response.data
}

export default api