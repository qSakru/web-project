import { useState } from 'react'

export default function GroupMembers({
  members,
  currentUserId,
  currentUserRole,
  actionLoading,
  onPromoteMember,
  onRemoveMember,
  joinRequests = [],
  onReviewJoinRequest
}) {
  const [openMemberId, setOpenMemberId] = useState(null)

  const canManageMembers = currentUserRole === 'admin'

  const handleMemberAction = async (action, memberId) => {
    const succeeded = action === 'promote'
      ? await onPromoteMember(memberId)
      : await onRemoveMember(memberId)

    if (succeeded) {
      setOpenMemberId(null)
    }
  }

  return (
    <div className="group-members">
      <h3>Jäsenet</h3>
      {members.length === 0 ? (
        <p>Ryhmällä ei ole vielä jäseniä.</p>
      ) : (
        <ul className="group-members__list">
          {members.map((member) => (
            <li key={member.id} className="group-members__item">
              {canManageMembers &&
                member.role === 'member' &&
                String(member.id) !== String(currentUserId) ? (
                <>
                  <button
                    className="group-members__name"
                    type="button"
                    aria-expanded={openMemberId === member.id}
                    onClick={() => setOpenMemberId(
                      openMemberId === member.id ? null : member.id
                    )}
                    disabled={actionLoading}
                  >
                    {member.username}
                    <span className={`group-members__role group-members__role--${member.role}`}>
                      {member.role}
                    </span>
                  </button>
                  {openMemberId === member.id && (
                    <div className="group-members__actions" role="group">
                      <button
                        type="button"
                        onClick={() => handleMemberAction('promote', member.id)}
                        disabled={actionLoading}
                      >
                        Anna ylläpito-oikeudet
                      </button>
                      <button
                        type="button"
                        className="group-members__remove"
                        onClick={() => handleMemberAction('remove', member.id)}
                        disabled={actionLoading}
                      >
                        Poista ryhmästä
                      </button>
                    </div>
                  )}
                </>
              ) : (
                <span className="group-members__name-static">
                  {member.username}
                  <span className={`group-members__role group-members__role--${member.role}`}>
                    {member.role}
                  </span>
                </span>
              )}
            </li>
          ))}
        </ul>
      )}

      {canManageMembers && (
        <div className="join-requests">
          <h3>Liittymispyynnöt</h3>
          {joinRequests.length === 0 ? (
            <p>Ei odottavia liittymispyyntöjä.</p>
          ) : (
            joinRequests.map((request) => (
              <div key={request.id} className="join-request">
                <span className="join-request__name">{request.username}</span>
                <div className="join-request__actions">
                  <button
                    className="join-request__btn join-request__btn--accept"
                    type="button"
                    onClick={() => onReviewJoinRequest(request.id, 'approve')}
                    disabled={actionLoading}
                  >
                    Hyväksy
                  </button>
                  <button
                    className="join-request__btn join-request__btn--reject"
                    type="button"
                    onClick={() => onReviewJoinRequest(request.id, 'reject')}
                    disabled={actionLoading}
                  >
                    Hylkää
                  </button>
                </div>
              </div>
            ))
          )}
        </div>
      )}
    </div>
  )
}