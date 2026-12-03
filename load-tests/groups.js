import http from 'k6/http'
import { check, sleep } from 'k6'

const BASE_URL = 'http://localhost:3000'

export default function () {
  
  const groupsResponse = http.get(`${BASE_URL}/api/groups`)

  check(groupsResponse, {
    'ryhmien haku onnistui': (r) => r.status === 200,
  })

  
  const groups = groupsResponse.json()

  
  if (groups.length > 0) {
    const groupId = groups[0].id

    
    const membersResponse = http.get(
      `${BASE_URL}/api/groups/${groupId}/members`
    )

    check(membersResponse, {
      'jäsenten haku onnistui': (r) => r.status === 200,
    })
  }

  
  sleep(1)
}