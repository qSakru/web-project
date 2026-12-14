import {getListsModel, createListModel, addMovieModel, removeMovieModel, getMoviesModel, removeListModel} from "../models/listModel.js"


async function getLists(req, res) {
    try{

        const userId = req.user.id
        const lists = await getListsModel(userId)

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
        const name = req.body.name
        const userId = req.user.id

        if (name.trim() == "") {
            return res.status(400).json({
                error: "Listalla pitää olla nimi"
            })
        }
        const newList = await createListModel(name, userId)

        res.status(200).json(newList)

    }catch (error) {
        console.error("createList error:", error)

        res.status(500).json({
            error: "Listan luominen epäonnistui"
        })
    }
}

async function addMovie(req, res){
    try {
        const listId = req.params.listId
        const movie = req.body

        const newMovie = await addMovieModel(listId, movie)

        if (!newMovie) {
            return res.status(400).json({
                error: "Elokuva on jo listalla"
            })
            
        }
        res.status(200).json(newMovie)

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
        await removeMovieModel(listId, movieId)

        res.status(200).json({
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
        const listId = req.params.listId
        const movies = await getMoviesModel(listId)

        res.status(200).json(movies)

    } catch (error) {
        console.error("getMovies error", error)

        res.status(500).json({
            error: "Elokuvien hakeminen epäonnistui"
        })
    }
}

async function getSharedMovies(req, res){
    try {
        const listId = req.params.listId

        const movies = await getMoviesModel(listId)

        res.status(200).json(movies)
    } catch (error){
        console.error("getSharedMovies error", error)
        res.status(500).json({
            error: "Jaettujen elokuvien saaminen epäonnistui"})
    }
}

async function removeList(req, res){
    try {
        const listId = req.params.listId
        const userId = req.user.id

         console.log("Controller listId:", listId)
        console.log("Controller userId:", userId)


        await removeListModel(listId, userId)

        res.status(200).json({
            message: "List poistettu"
        })
    }catch (error){
        console.error("removeList error", error)
        res.status(500).json({
            error: "Listan poistaminen epäonnistui"
        })
    }
}

export {
    getLists,
    createList,
    addMovie,
    removeMovie,
    getMovies,
    getSharedMovies,
    removeList
}