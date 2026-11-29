import * as List from "../models/listModel.js"


async function getLists(req, res) {
    try{
        const userId = req.user.id
        const lists = await List.getLists(userId)

        res.status(200).json(lists)

    } catch (error) {
        console.error("getList error", error)
        res.status(500).json({
            error: "Listojen hakeminen epäonnistui"
        })
    }
} 

async function createList(req, res) {
    try{
        const {name} = req.body
        const userId = req.user.id

        if (!name || !name.trim()) {
            res.status(400).json({
                error: "Listalla pitää olla nimi"
            })
        }
        const newList = await List.createList(name, userId)

        res.status(201).json(newList)

    }catch (error) {
        console.error("createList error:", error)

        res.status(500).json({
            error: "Listan luominen epäonnistui"
        })
    }
}

async function addMovie(req, res){
    try {
        const {listId} = req.params
        const movie = req.body

         console.log("List ID:", listId)
        console.log("Movie received:", movie)

        const newMovie = await List.addMovie(listId, movie)

        if (!newMovie) {
            return res.status(400).json({
                error: "Elokuva on jo listalla"
            })
            
        }
        res.status(201).json(newMovie)

    } catch (error){
        console.error("Error addMovie:", error)
        res.status(500).json({
            error: "Elokuvan lisääminen epäonnistui"
        })
    }
}

async function removeMovie(req, res){
    try{
        const {listId, movieId} = req.params
        const removedMovie = await List.removeMovie(listId, movieId)

        if(!removedMovie) {
            return res.status(404).json({
                error: "Elokuvaa ei löytynyt"
            })
        }
        res.json({
            message: "Elokuva poistettu"
        })

    }catch (error) {
        console.error("removeMovie error", error)
        res.status(500).json({
            error: "Elokuvan poistaminen epäonnistui"
        })
    }
}

async function getMovies(req, res){
    try {
        const {listId} = req.params
        const movies = await List.getMovies(listId)

        res.json(movies)
        res.status(200).json(movies)

    } catch (error) {
        console.error("getMovies error", error)
        res.status(500).json({
            error: "Elokuvien hakeminen epäonnistui"
        })
    }
}

export {
    getLists,
    createList,
    addMovie,
    removeMovie,
    getMovies
}