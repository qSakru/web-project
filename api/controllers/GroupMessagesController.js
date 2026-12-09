import {
  getGroupMessages,
  createGroupMessage,
  deleteGroupMessage
} from '../models/GroupMessage.js'

// Hakee ryhmän viestit
const getGroupMessagesController = async (req, res, next) => {
  const groupId = Number(req.params.id)

  
  if (!Number.isInteger(groupId) || groupId < 1) {
    return res.status(400).json({
      error: 'Virheellinen ryhmän ID'
    })
  }

  try {
   
    const result = await getGroupMessages(
      groupId,
      req.user.id
    )

    
    if (result.status === 'not_member') {
      return res.status(403).json({
        error: 'Vain ryhmän jäsenet voivat lukea viestejä'
      })
    }

    
    res.status(200).json(result.messages)

  } catch (error) {
    next(error)
  }
}


// Lähettää uuden viestin ryhmään
const createGroupMessageController = async (req, res, next) => {
  const groupId = Number(req.params.id)
  const message = req.body?.message

 
  if (!Number.isInteger(groupId) || groupId < 1) {
    return res.status(400).json({
      error: 'Virheellinen ryhmän ID'
    })
  }

  
  if (typeof message !== 'string' || !message.trim()) {
    return res.status(400).json({
      error: 'Viesti ei voi olla tyhjä'
    })
  }

  const cleanMessage = message.trim()

  if (cleanMessage.length > 2000) {
    return res.status(400).json({
      error: 'Viesti saa sisältää enintään 2000 merkkiä'
    })
  }

  try {
    // Tallennetaan viesti modelin avulla
    const result = await createGroupMessage(
      groupId,
      req.user.id,
      cleanMessage
    )

    if (result.status === 'not_found') {
      return res.status(404).json({
        error: 'Ryhmää ei löytynyt'
      })
    }

    if (result.status === 'not_member') {
      return res.status(403).json({
        error: 'Vain ryhmän jäsenet voivat lähettää viestejä'
      })
    }

    
    res.status(201).json(result.message)

  } catch (error) {
    next(error)
  }
}
const deleteGroupMessageController = async (req, res, next) => {
  const groupId = Number(req.params.id)
  const messageId = Number(req.params.messageId)

  if (!Number.isInteger(groupId) || groupId < 1) {
    return res.status(400).json({
      error: 'Virheellinen ryhmän ID'
    })
  }

  if (!Number.isInteger(messageId) || messageId < 1) {
    return res.status(400).json({
      error: 'Virheellinen viestin ID'
    })
  }

  try {
    const result = await deleteGroupMessage(
      groupId,
      messageId,
      req.user.id
    )

    if (result.status === 'not_member') {
      return res.status(403).json({
        error: 'Vain ryhmän jäsenet voivat poistaa viestejä'
      })
    }

    if (result.status === 'not_found') {
      return res.status(404).json({
        error: 'Viestiä ei löytynyt'
      })
    }

    if (result.status === 'forbidden') {
      return res.status(403).json({
        error: 'Vain viestin lähettäjä tai ryhmän ylläpitäjä voi poistaa viestin'
      })
    }

    return res.status(200).json({
      message: 'Viesti poistettu onnistuneesti'
    })
  } catch (error) {
    next(error)
  }
}

export {
  getGroupMessagesController,
  createGroupMessageController,
  deleteGroupMessageController
}