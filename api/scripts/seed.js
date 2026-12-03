import 'dotenv/config'
import bcrypt from 'bcrypt'
import { pool } from '../models/db.js'


const USER_COUNT = Number(process.env.SEED_USERS || 10000)
const GROUP_COUNT = Number(process.env.SEED_GROUPS || 2000)
const MEMBERS_PER_GROUP = Number(process.env.SEED_MEMBERS_PER_GROUP || 15)

const USER_PREFIX = 'loadtest_user_'
const GROUP_PREFIX = '[LOADTEST] '


  const values = []
  const placeholders = rows.map((row, rowIndex) => {
    const rowPlaceholders = row.map((value, columnIndex) => {
      values.push(value)
      return `$${rowIndex * columnsPerRow + columnIndex + 1}`
    })

    return `(${rowPlaceholders.join(', ')})`
  })

  const result = await client.query(
    `${sql} VALUES ${placeholders.join(', ')} RETURNING id, username`,
    values
  )

  return result.rows


async function seed() {
  
  if (process.env.SEED_CONFIRM !== 'true') {
    throw new Error(
      'Seed keskeytetty. Aja komento SEED_CONFIRM=true-vahvistuksella.'
    )
  }

  if (process.env.NODE_ENV === 'production') {
    throw new Error('Seed-skriptiä ei saa ajaa tuotantoympäristössä.')
  }

  if (
    !Number.isInteger(USER_COUNT) ||
    !Number.isInteger(GROUP_COUNT) ||
    !Number.isInteger(MEMBERS_PER_GROUP) ||
    USER_COUNT < 1 ||
    GROUP_COUNT < 1 ||
    MEMBERS_PER_GROUP < 1 ||
    MEMBERS_PER_GROUP > USER_COUNT
  ) {
    throw new Error('Tarkista käyttäjien, ryhmien ja jäsenten määrät.')
  }

  const client = await pool.connect()

  try {
    await client.query('BEGIN')

    
    const existing = await client.query(
      `SELECT COUNT(*) FROM users WHERE username LIKE $1`,
      [`${USER_PREFIX}%`]
    )

    if (Number(existing.rows[0].count) > 0) {
      throw new Error(
        'Testikäyttäjiä löytyy jo tietokannasta. Keskeytetään, jotta dataa ei lisätä vahingossa uudelleen.'
      )
    }

    console.log(`Luodaan ${USER_COUNT} käyttäjää...`)

    // Kaikki testikäyttäjät saavat saman salasanan.
    // Hash lasketaan vain kerran, ei 10 000 kertaa.
    const passwordHash = await bcrypt.hash('LoadTest123!', 10)

    const userIds = new Map()
    const userBatchSize = 500

    for (let start = 1; start <= USER_COUNT; start += userBatchSize) {
      const end = Math.min(start + userBatchSize - 1, USER_COUNT)
      const rows = []

      for (let number = start; number <= end; number++) {
        const username = `${USER_PREFIX}${String(number).padStart(5, '0')}`
        rows.push([username, passwordHash])
      }

      const result = await client.query(
        `INSERT INTO users (username, password_hash)
         VALUES ${rows.map((_, i) => `($${i * 2 + 1}, $${i * 2 + 2})`).join(', ')}
         RETURNING id, username`,
        rows.flat()
      )

      for (const user of result.rows) {
        userIds.set(user.username, user.id)
      }
    }

    console.log(`Luotu ${userIds.size} käyttäjää.`)
    console.log(`Luodaan ${GROUP_COUNT} ryhmää...`)

    const groupIds = new Map()
    const groupBatchSize = 250

    for (let start = 1; start <= GROUP_COUNT; start += groupBatchSize) {
      const end = Math.min(start + groupBatchSize - 1, GROUP_COUNT)
      const rows = []

      for (let number = start; number <= end; number++) {
        const creatorNumber = ((number - 1) % USER_COUNT) + 1
        const creatorUsername =
          `${USER_PREFIX}${String(creatorNumber).padStart(5, '0')}`

        rows.push([
          `${GROUP_PREFIX}Ryhmä ${number}`,
          `Automaattisesti luotu testiryhmä ${number}`,
          userIds.get(creatorUsername),
          false
        ])
      }

      const values = rows.flat()
      const placeholders = rows.map((_, i) => {
        const p = i * 4
        return `($${p + 1}, $${p + 2}, $${p + 3}, $${p + 4})`
      })

      const result = await client.query(
        `INSERT INTO movie_groups (name, description, created_by, is_private)
         VALUES ${placeholders.join(', ')}
         RETURNING id, name`,
        values
      )

      for (const group of result.rows) {
        groupIds.set(group.name, group.id)
      }
    }

    console.log(`Luotu ${groupIds.size} ryhmää.`)
    console.log('Luodaan ryhmien jäsenyydet...')

    const membershipRows = []

    for (let groupNumber = 1; groupNumber <= GROUP_COUNT; groupNumber++) {
      const groupName = `${GROUP_PREFIX}Ryhmä ${groupNumber}`
      const groupId = groupIds.get(groupName)

      for (
        let memberIndex = 0;
        memberIndex < MEMBERS_PER_GROUP;
        memberIndex++
      ) {
        const userNumber =
          ((groupNumber - 1 + memberIndex) % USER_COUNT) + 1

        const username =
          `${USER_PREFIX}${String(userNumber).padStart(5, '0')}`

        const userId = userIds.get(username)
        const role = memberIndex === 0 ? 'admin' : 'member'

        membershipRows.push([groupId, userId, role])
      }
    }

    const membershipBatchSize = 1000

    for (
      let start = 0;
      start < membershipRows.length;
      start += membershipBatchSize
    ) {
      const batch = membershipRows.slice(
        start,
        start + membershipBatchSize
      )

      const values = batch.flat()
      const placeholders = batch.map((_, i) => {
        const p = i * 3
        return `($${p + 1}, $${p + 2}, $${p + 3})`
      })

      await client.query(
        `INSERT INTO group_members (group_id, user_id, role)
         VALUES ${placeholders.join(', ')}`,
        values
      )
    }

    await client.query('COMMIT')

    console.log('Testidata luotu onnistuneesti!')
    console.log(`Käyttäjiä: ${USER_COUNT}`)
    console.log(`Ryhmät: ${GROUP_COUNT}`)
    console.log(`Jäsenyyksiä: ${membershipRows.length}`)
    console.log('Testikäyttäjien salasana: LoadTest123!')
  } catch (error) {
    await client.query('ROLLBACK')
    console.error('Testidatan luonti epäonnistui:', error.message)
    throw error
  } finally {
    client.release()
    await pool.end()
  }
}

seed().catch(() => {
  process.exitCode = 1
})