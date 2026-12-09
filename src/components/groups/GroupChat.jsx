import { useEffect, useState, useRef } from 'react'
import api from '../../services/api'
import './GroupChat.css'

// poimii vain lainausmerkeissä olevan tekstin
const extractPossibleTitles = (text) => {
  if (!text) return []

  const titles = []
  // "elokuvan nimi"
  const quoteMatches = [...text.matchAll(/"([^"]{3,80})"/g)]
  quoteMatches.forEach((m) => titles.push(m[1].trim()))

  return [...new Set(titles)]
}

const findMovieByTitle = async (title) => {
  if (!title || title.trim().length < 3) return null
  try {
    const res = await api.get('/search', { params: { query: title.trim() } })
    return res.data.results?.[0] || null
  } catch {
    return null
  }
}

const findMovieFromMessage = async (message) => {
  const candidates = extractPossibleTitles(message)

  for (const title of candidates) {
    const movie = await findMovieByTitle(title)
    if (movie) return movie
  }

  return null
}

export default function GroupChat({ groupId, currentUserId, currentUserRole, onMovieMention }) {
  const [messages, setMessages] = useState([])
  const [newMessage, setNewMessage] = useState('')
  const [loading, setLoading] = useState(true)
  const [sending, setSending] = useState(false)
  const [deletingMessageId, setDeletingMessageId] = useState(null)
  const [error, setError] = useState(null)
  const hasScanned = useRef(false)
  const messagesContainerRef = useRef(null)
  const lastMessageIdRef = useRef(null)
  const isNearBottomRef = useRef(true)

  // Nollataan vieritystila ryhmän vaihtuessa.
  useEffect(() => {
    lastMessageIdRef.current = null
    isNearBottomRef.current = true
  }, [groupId])

  // Haetaan viestit ja päivitetään keskustelua automaattisesti.
  useEffect(() => {
    let active = true

    const fetchMessages = async () => {
      try {
        const response = await api.get(
          `/groups/${groupId}/messages`
        )

        if (active) {
          setMessages(response.data)
          setError(null)

          // Skannaa vain kerran, kun viestit ladataan ensimmäistä kertaa
          if (!hasScanned.current && response.data.length > 0) {
            hasScanned.current = true

            const recent = response.data.slice(-10).reverse()
            const seen = new Set()

            for (const msg of recent) {
              if (!msg?.message) continue
              const movie = await findMovieFromMessage(msg.message)
              if (movie && !seen.has(movie.id) && onMovieMention) {
                seen.add(movie.id)
                onMovieMention(movie)
              }
            }
          }
        }
      } catch (err) {
        if (active) {
          setError(
            err.response?.data?.error ||
            'Viestien hakeminen epäonnistui.'
          )
        }
      } finally {
        if (active) {
          setLoading(false)
        }
      }
    }

    fetchMessages()

    // Haetaan uudet viestit kolmen sekunnin välein.
    const interval = setInterval(fetchMessages, 3000)

    // Siivotaan ajastin, kun komponentti poistuu sivulta.
    return () => {
      active = false
      clearInterval(interval)
    }
  }, [groupId, onMovieMention])

  // Kelataan chat alas ensilatauksella ja uusille viesteille, jos käyttäjä on alareunassa tai lähetti viestin itse.
  useEffect(() => {
    const container = messagesContainerRef.current
    if (!container) return

    if (messages.length === 0) {
      lastMessageIdRef.current = null
      return
    }

    const latestMessage = messages[messages.length - 1]
    const previousLastId = lastMessageIdRef.current
    const isInitialLoad = previousLastId === null
    const hasNewMessage =
      !isInitialLoad && Number(latestMessage.id) > Number(previousLastId)
    const isOwnLatestMessage =
      String(latestMessage.user_id) === String(currentUserId)

    if (isInitialLoad || (hasNewMessage && (isNearBottomRef.current || isOwnLatestMessage))) {
      container.scrollTop = container.scrollHeight
      isNearBottomRef.current = true
    }

    lastMessageIdRef.current = latestMessage.id
  }, [messages, currentUserId])

  // Seurataan, onko käyttäjä lähellä viestilistan alareunaa.
  const handleMessagesScroll = () => {
    const container = messagesContainerRef.current
    if (!container) return

    const distanceFromBottom =
      container.scrollHeight - container.scrollTop - container.clientHeight
    isNearBottomRef.current = distanceFromBottom <= 80
  }

  // Enter lähettää viestin, Shift+Enter tekee rivinvaihdon.
  const handleKeyDown = (event) => {
    if (event.key === 'Enter' && !event.shiftKey && !event.nativeEvent.isComposing) {
      event.preventDefault()
      if (newMessage.trim() && !sending) {
        event.currentTarget.form?.requestSubmit()
      }
    }
  }

  // Lähetetään uusi viesti.
  const handleSendMessage = async (event) => {
    event.preventDefault()

    const message = newMessage.trim()

    if (!message || sending) return

    setSending(true)
    setError(null)

    try {
      const response = await api.post(
        `/groups/${groupId}/messages`,
        { message }
      )

      // Lisätään juuri tallennettu viesti keskusteluun.
      setMessages((currentMessages) => {
        const alreadyExists = currentMessages.some(
          (item) => item.id === response.data.id
        )

        if (alreadyExists) return currentMessages

        return [...currentMessages, response.data]
      })

      setNewMessage('')

      // Hae elokuva heti lähetyksen jälkeen vain lainausmerkeissä
      const movie = await findMovieFromMessage(message)
      if (movie && onMovieMention) {
        onMovieMention(movie)
      }
    } catch (err) {
      setError(
        err.response?.data?.error ||
        'Viestin lähettäminen epäonnistui.'
      )
    } finally {
      setSending(false)
    }
  }

  const handleDeleteMessage = async (messageId) => {
    if (deletingMessageId !== null) return

    setDeletingMessageId(messageId)
    setError(null)

    try {
      await api.delete(`/groups/${groupId}/messages/${messageId}`)
      setMessages((currentMessages) =>
        currentMessages.filter((item) => item.id !== messageId)
      )
    } catch (err) {
      setError(
        err.response?.data?.error ||
        'Viestin poistaminen epäonnistui.'
      )
    } finally {
      setDeletingMessageId(null)
    }
  }

  return (
    <div className="group-chat">
      <h2>Ryhmächat</h2>

      <div
        className="group-chat__messages"
        ref={messagesContainerRef}
        onScroll={handleMessagesScroll}
      >
        {loading ? (
          <p>Ladataan viestejä...</p>
        ) : messages.length === 0 ? (
          <p>Ei vielä viestejä. Aloita keskustelu!</p>
        ) : (
          messages.map((message) => {
            const isOwnMessage =
              String(message.user_id) === String(currentUserId)
            const canDelete = isOwnMessage || currentUserRole === 'admin'
            const isDeleting = deletingMessageId === message.id

            return (
              <div
                key={message.id}
                className={`group-chat__message ${isOwnMessage ? 'group-chat__message--own' : ''
                  }`}
              >
                <div className="group-chat__message-header">
                  <strong>{message.username}</strong>

                  <small>
                    {new Date(message.created_at).toLocaleString('fi-FI')}
                  </small>
                </div>

                <p>{message.message}</p>

                {canDelete && (
                  <div className="group-chat__message-actions">
                    <button
                      type="button"
                      className="group-chat__delete-button"
                      onClick={() => handleDeleteMessage(message.id)}
                      disabled={deletingMessageId !== null}
                    >
                      {isDeleting ? 'Poistetaan...' : 'Poista'}
                    </button>
                  </div>
                )}
              </div>
            )
          })
        )}
      </div>

      {error && (
        <p className="group-chat__error" role="alert">
          {error}
        </p>
      )}

      <form
        className="group-chat__form"
        onSubmit={handleSendMessage}
      >
        <textarea
          value={newMessage}
          onChange={(event) => setNewMessage(event.target.value)}
          onKeyDown={handleKeyDown}
          placeholder='Kirjoita viesti... Voit mainita elokuvan kirjoittamalla sen nimen lainausmerkkeihin, esim. "Elokuvan nimi"'
          maxLength={2000}
          rows={2}
          disabled={sending}
        />

        <button
          type="submit"
          disabled={sending || !newMessage.trim()}
        >
          {sending ? 'Lähetetään...' : 'Lähetä'}
        </button>
      </form>
    </div>
  )
}