import { useParams } from "react-router-dom"
import ListDetails from "../components/listDetails.jsx"

function SharedList() {
    const { id } = useParams()

    return (
        <div>
            <ListDetails listId={id} />
        </div>
    )
}

export default SharedList