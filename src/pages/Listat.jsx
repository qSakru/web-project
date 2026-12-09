import "../App.css"
import { useEffect, useState } from "react"
import { getLists, createList, removeList } from "../services/api.js"
import ListDetails from "../components/listDetails.jsx"

function Listat() {
    const [lists, setLists] = useState([])
    const [name, setListName] = useState("")
    const [error, setError] = useState("")
    const [selectedList, setSelectedList] = useState(null)

    useEffect(() => {
        async function fetchLists() {
            try {
                const data = await getLists()
                setLists(data)
            } catch (error) {
                console.error("Fetch lists error", error)
            }
        }

        fetchLists()
    }, [])

    async function handleCreateList(e) {
        e.preventDefault()

        if (name.trim() === "") return

        try {
            const newList = await createList(name)

            setLists([...lists, newList])
            setListName("")
            setError("")
        } catch (error) {
            console.error("CreateList error", error)
        }
    }

    function handleSelectList(list) {
        setSelectedList(list)
    }

    async function handleRemoveList(listId){
        try {
            await removeList(listId)
            setLists(prev => prev.filter(list => list.id !== listId))
        } catch(error) {
            console.error("RemoveList error", error)
        }
    }

    return (
        <div>
            <h1>Luo Lista</h1>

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

            <div className="lists-layout">

                <aside className="lists-sidebar">
                    <h2>Sinun Elokuva Listat</h2>

                    {lists.map(list => (
                        <div key={list.id}>
                            <button
                                className="button-sidebar"
                                onClick={() => handleSelectList(list)}
                            >
                                {list.name}
                            </button>

                            <button
                                className="button-sidebar-delete"
                                onClick={()=> handleRemoveList(list.id)}
                            >
                                Poista
                            </button>
                        </div>
                    ))}
                </aside>

                <main className="lists-content">
                    {selectedList ? (
                        <ListDetails listId={selectedList.id} />
                    ) : (
                        <h2>Valitse elokuva lista</h2>
                        
                    )}
                </main>

            </div>
        </div>
    )
}

export default Listat