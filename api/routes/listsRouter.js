import {Router} from "express"
import { getLists, getMovies, createList, addMovie, removeMovie, getSharedMovies } from "../controllers/listsController.js"
import { authenticate } from "../middleware/auth.js"

const router = Router()

router.get("/", authenticate, getLists)
router.post("/", authenticate, createList)
router.get("/:listId/movies", authenticate, getMovies)
router.post("/:listId/movies", authenticate, addMovie)
router.delete("/:listId/movies/:movieId", authenticate, removeMovie)
router.get("/shared/:listId/movies", getSharedMovies)

export default router