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

    async function handleRemoveList(listId) {
        try {
            await removeList(listId)
            setLists(prev => prev.filter(list => list.id !== listId))
        } catch (error) {
            console.error("RemoveList error", error)
        }
    }

    return (
        <div className="lists-page">
            <h1>Luo lista</h1>

            <form className="lists-create-form" onSubmit={handleCreateList}>
                <input
                    type="text"
                    value={name}
                    onChange={e => setListName(e.target.value)}
                    placeholder="Listan nimi"
                />
                <button type="submit">Luo lista</button>
            </form>

            <div className="lists-layout">
                <aside className="lists-sidebar">
                    <h2>Sinun elokuvalistat</h2>

                    {lists.map(list => (
                        <div key={list.id} className="lists-sidebar-item">
                            <button
                                className="button-sidebar"
                                onClick={() => handleSelectList(list)}
                            >
                                {list.name}
                            </button>

                            <button
                                className="button-sidebar-delete"
                                onClick={() => handleRemoveList(list.id)}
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
                        <div className="lists-empty-state">
                            <p className="lists-empty-state__title">Valitse elokuvalista</p>
                            <p className="lists-empty-state__text">
                                Valitse lista vasemmalta nähdäksesi sen elokuvat, tai luo uusi lista ylhäältä.
                            </p>
                        </div>
                    )}
                </main>
            </div>
        </div>
    )
}

export default Listat