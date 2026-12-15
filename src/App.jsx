import { useCallback, useEffect, useState } from 'react'
import SiteLayout from './layouts/SiteLayout.jsx'
import HomePage from './pages/HomePage.jsx'
import MembershipDialog from './components/ui/MembershipDialog.jsx'
import WaitToast from './components/ui/WaitToast.jsx'

export default function App() {
  const [headerSolid, setHeaderSolid] = useState(false)
  const [headerAway, setHeaderAway] = useState(false)
  const [dialogOpen, setDialogOpen] = useState(false)
  const [heldRows, setHeldRows] = useState({})
  const [lastRowId, setLastRowId] = useState(null)
  const [toast, setToast] = useState({ open: false, message: '', seq: 0 })

  useEffect(() => {
    const onScroll = () => {
      setHeaderSolid(window.scrollY > 40)
    }
    onScroll()
    window.addEventListener('scroll', onScroll, { passive: true })
    return () => window.removeEventListener('scroll', onScroll)
  }, [])

  const handleOpenJoin = useCallback(() => {
    setDialogOpen(true)
  }, [])

  const handleCloseJoin = useCallback(() => {
    setDialogOpen(false)
  }, [])

  const handleHoldAction = useCallback(
    (rowId, holdMessage, releaseMessage) => {
      const nextHeld = !heldRows[rowId]
      setHeldRows((prev) => ({ ...prev, [rowId]: nextHeld }))
      setLastRowId(rowId)
      setToast((prev) => ({
        open: true,
        message: nextHeld ? holdMessage : releaseMessage,
        seq: prev.seq + 1,
      }))
    },
    [heldRows],
  )

  const handleUndoWait = useCallback(() => {
    if (lastRowId) {
      setHeldRows((prev) => ({ ...prev, [lastRowId]: !prev[lastRowId] }))
    }
    setToast((prev) => ({ ...prev, open: false }))
  }, [lastRowId])

  const handleDismissToast = useCallback(() => {
    setToast((prev) => ({ ...prev, open: false }))
  }, [])

  return (
    <>
      <SiteLayout
        headerSolid={headerSolid}
        headerAway={headerAway}
        onOpenJoin={handleOpenJoin}
      >
        <HomePage
          onOpenJoin={handleOpenJoin}
          onStageActiveChange={setHeaderAway}
          heldRows={heldRows}
          onHoldAction={handleHoldAction}
        />
      </SiteLayout>

      <MembershipDialog open={dialogOpen} onClose={handleCloseJoin} />
      <WaitToast
        open={toast.open}
        message={toast.message}
        seq={toast.seq}
        onUndo={handleUndoWait}
        onDismiss={handleDismissToast}
      />
    </>
  )
}
