import { useParams } from "react-router-dom"
import ListDetails from "../components/listDetails.jsx"

function SharedList() {
    const { id } = useParams()

    return (
        <div>
            <h1>Lista</h1>
            <ListDetails listId={id} />
        </div>
    )
}

export default SharedList