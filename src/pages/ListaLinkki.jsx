import { useParams } from "react-router-dom"
import ListDetails from "../components/listDetails.jsx"

function SharedList() {
    const { id } = useParams()

    return (
        <div>
            <ListDetails listId={id} shared={true} />
        </div>
    )
}

export default SharedList