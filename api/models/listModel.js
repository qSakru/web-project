import {pool} from "./db.js"

async function getListsModel(userId){
    const result = await pool.query(
        `SELECT * FROM movie_lists
        WHERE user_id = $1 
        ORDER BY id`,
        [userId]
    )
    return result.rows
}

async function createListModel(name, userId) {
    const result = await pool.query(
        `INSERT INTO movie_lists (user_id, name)
         VALUES ($1, $2)
         RETURNING *`,
         [userId, name]
    )
    return result.rows[0]
}

async function addMovieModel(listId, movies) {
    const result = await pool.query(
        `INSERT INTO list_movies
        (list_id, tmdb_movie_id, title, poster_path, release_date)
        VALUES ($1, $2, $3, $4, $5)
        ON CONFLICT (list_id, tmdb_movie_id) DO NOTHING
        RETURNING *`,

        [listId, movies.id, movies.title, movies.poster_path || null, movies.release_date || null]

    )
    return result.rows[0]
}

async function removeMovieModel(listId, movieId){
    const result = await pool.query(
        `DELETE FROM list_movies
        WHERE list_id = $1 AND tmdb_movie_id = $2
        RETURNING *
        `,
        [listId, movieId]
    )
    return result.rows[0]

}

async function getMoviesModel(listId){
    const result = await pool.query(
        `SELECT * FROM list_movies 
        WHERE list_id = $1 
        ORDER BY id`,
        [listId]
    )

    return result.rows
}

async function removeListModel(listId, userId){
        console.log("Model listId:", listId)
    console.log("Model userId:", userId)
    const result = await pool.query(
        `DELETE FROM movie_lists
         WHERE id = $1 AND user_id = $2
         RETURNING *   
        `,
        [listId, userId]
    )
    return result.rows[0]
}

export {
    getListsModel,
    createListModel,
    addMovieModel,
    removeMovieModel,
    getMoviesModel,
    removeListModel

}