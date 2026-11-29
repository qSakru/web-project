CREATE TABLE IF NOT EXISTS movie_lists (
    id SERIAL PRIMARY KEY,
    user_id INTEGER NOT NULL REFERENCES users(id) ON DELETE CASCADE,
    name VARCHAR(100) NOT NULL,
    created_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP
);

CREATE TABLE IF NOT EXISTS list_movies (
    id SERIAL PRIMARY KEY,
    list_id INTEGER REFERENCES movie_lists(id) ON DELETE CASCADE,
    tmdb_movie_id INTEGER NOT NULL,
    title VARCHAR(255) NOT NULL,
    poster_path TEXT,
    release_date DATE,
    UNIQUE (list_id, tmdb_movie_id)
);