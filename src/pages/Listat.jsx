
import "../App.css"
import { useEffect, useState } from "react"
import { useNavigate } from "react-router-dom"
import { getLists, createList } from "../services/api.js"

function Listat() {
    const [lists, setLists] = useState([])
    const [name, setListName] = useState("")
    const [error, setError] = useState("")
    const navigate = useNavigate()

    useEffect(() => {
        async function fetchLists() {
            try {
                const data = await getLists()

                setLists(data)

            } catch (error) {
                console.error("Fetch lists error:", error)
                setError(error.message)
            }
        }

        fetchLists()
    }, [])

    async function handleCreateList(e) {
        e.preventDefault()

        if (!name.trim()) return

        try {
            const newList = await createList(name)

            setLists(lists => [...lists, newList])
            setListName("")
            setError("")

        } catch (error) {
            console.error("Create list error", error)
            setError(error.message)
        }
    }

    return (
        <div className="lists-page">
            <h1>Omat Listat</h1>

            <form onSubmit={handleCreateList}>
                <input
                    type="text"
                    value={name}
                    onChange={e => setListName(e.target.value)}
                    placeholder="Listan nimi"
                />

                <button type="submit">
                    Luo Lista
                </button>
            </form>

            {error && <p className="error">{error}</p>}

            <div className="lists-container">
                {lists.map(list => (
                 
                        <button 
                        key={list.id}
                        onClick={() => navigate(`/listat/${list.id}`)}
                        >
                         
                            <h2>{list.name}</h2>
                            <p>Listan ID: {list.id}</p>
                        </button>
                    
                ))}
            </div>
        </div>
    )
}

export default Listat
