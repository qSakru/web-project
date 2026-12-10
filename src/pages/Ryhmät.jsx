import { useEffect, useState } from 'react'
import api from '../services/api'
import { Link } from 'react-router-dom'

function Ryhmät() {
  const [groups, setGroups] = useState([])
  const [myGroups, setMyGroups] = useState([])
  const [isLoggedIn, setIsLoggedIn] = useState(false)
  const [loading, setLoading] = useState(true)
  const [myGroupsLoading, setMyGroupsLoading] = useState(true)
  const [error, setError] = useState(null)
  const [myGroupsError, setMyGroupsError] = useState(null)
  const [newGroupName, setNewGroupName] = useState('')
  const [description, setDescription] = useState('')
  const [isPrivate, setIsPrivate] = useState(false)
  const [creatingGroup, setCreatingGroup] = useState(false)

  // Haetaan kaikki ryhmät sekä kirjautuneen käyttäjän omat ryhmät.
  useEffect(() => {
    const fetchGroups = async () => {
      try {
        setLoading(true)
        const res = await api.get('/groups')
        setGroups(res.data)
      } catch (err) {
        console.error('Ryhmien haku epäonnistui:', err.response?.data || err.message)
        setError('Ryhmien hakeminen epäonnistui')
      } finally {
        setLoading(false)
      }
    }

    const fetchMyGroups = async () => {
      try {
        setMyGroupsLoading(true)
        setMyGroupsError(null)
        const res = await api.get('/groups/mine')
        setMyGroups(res.data)
        setIsLoggedIn(true)
      } catch (err) {
        if (err.response?.status === 401) {
          setIsLoggedIn(false)
          setMyGroups([])
        } else {
          console.error('Omien ryhmien haku epäonnistui:', err.response?.data || err.message)
          setMyGroupsError('Omien ryhmien hakeminen epäonnistui')
        }
      } finally {
        setMyGroupsLoading(false)
      }
    }

    fetchGroups()
    fetchMyGroups()
  }, [])

  // ryhmän luonti
  const handleCreateGroup = async (e) => {
    e.preventDefault()

    if (!newGroupName.trim()) {
      setError('Ryhmän nimi on pakollinen')
      return
    }

    try {
      setCreatingGroup(true)
      setError(null)

      const res = await api.post('/groups', {
        name: newGroupName.trim(),
        description: description.trim(),
        isPrivate
      })

      setGroups((prev) => [res.data, ...prev])
      setMyGroups((prev) => [res.data, ...prev])
      setIsLoggedIn(true)
      setNewGroupName('')
      setDescription('')
      setIsPrivate(false)
    } catch (err) {
      console.error('Ryhmän luonti epäonnistui:', err.response?.data || err.message)

      if (err.response?.status === 401) {
        setError('Kirjaudu ensin sisään luodaksesi ryhmän.')
      } else {
        setError('Ryhmän luominen epäonnistui')
      }
    } finally {
      setCreatingGroup(false)
    }
  }

  const renderGroupItem = (group) => (
    <li key={group.id}>
      <Link to={`/Ryhmät/${group.id}`}>
        {group.name}
        {group.is_private && (
          <span className="lock-icon" title="Yksityinen ryhmä">
            <svg width="14" height="14" viewBox="0 0 24 24" fill="none" stroke="#26A3D6" strokeWidth="2">
              <rect x="3" y="11" width="18" height="11" rx="2" ry="2" />
              <path d="M7 11V7a5 5 0 0 1 10 0v4" />
            </svg>
          </span>
        )}
      </Link>
    </li>
  )

  return (
    <div className="page">
      <h1>Ryhmät</h1>
      {loading && <p>Ladataan ryhmiä...</p>}

      {error && (
        <div>
          <p>{error}</p>

          {error.includes('Kirjaudu') && (
            <Link to="/Kirjaudu">
              Kirjaudu sisään
            </Link>
          )}
        </div>
      )}

      <div className="groups-layout">
        {/* kaikki ryhmät */}
        <div className="groups-list">
          <h2>Elokuvasovelluksen ryhmät</h2>

          {!loading && !error && groups.length === 0 && (
            <p className="empty-text">Ei vielä yhtään ryhmää. Luo ensimmäinen ryhmä!</p>
          )}

          {!loading && !error && groups.length > 0 && (
            <ul>
              {groups.map(renderGroupItem)}
            </ul>
          )}
        </div>

        {/* kirjautuneen käyttäjän omat ryhmät */}
        <div className="groups-list">
          <h2>Omat ryhmät</h2>

          {myGroupsLoading && <p className="empty-text">Ladataan omia ryhmiä...</p>}

          {!myGroupsLoading && myGroupsError && (
            <p className="empty-text">{myGroupsError}</p>
          )}

          {!myGroupsLoading && !myGroupsError && !isLoggedIn && (
            <p className="empty-text">
              <Link to="/Kirjaudu">Kirjaudu sisään</Link> nähdäksesi omat ryhmäsi.
            </p>
          )}

          {!myGroupsLoading && !myGroupsError && isLoggedIn && myGroups.length === 0 && (
            <p className="empty-text">Et kuulu vielä mihinkään ryhmään.</p>
          )}

          {!myGroupsLoading && !myGroupsError && isLoggedIn && myGroups.length > 0 && (
            <ul>
              {myGroups.map(renderGroupItem)}
            </ul>
          )}
        </div>

        {/* ryhmän luonti oikea */}
        <div className="groups-create">
          <h2>Luo uusi ryhmä</h2>
          <form onSubmit={handleCreateGroup}>
            <input
              type="text"
              placeholder="Ryhmän nimi"
              value={newGroupName}
              onChange={(e) => setNewGroupName(e.target.value)}
            />
            <label>
              <input
                type="checkbox"
                checked={isPrivate}
                onChange={(e) => setIsPrivate(e.target.checked)}
              />
              Yksityinen ryhmä
            </label>
            <input
              type="text"
              placeholder="Kuvaus"
              value={description}
              onChange={(e) => setDescription(e.target.value)}
            />
            <button type="submit" disabled={creatingGroup}>
              {creatingGroup ? 'Luodaan ryhmä...' : 'Luo ryhmä'}
            </button>
          </form>
        </div>
      </div>
    </div>
  )
}

export default Ryhmät
