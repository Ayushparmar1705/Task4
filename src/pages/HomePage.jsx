import { useEffect } from 'react'
import HeroSection from '../components/sections/home/HeroSection.jsx'
import YearStageSection from '../components/sections/home/YearStageSection.jsx'
import ShareOutSection from '../components/sections/home/ShareOutSection.jsx'
import AccountsSection from '../components/sections/home/AccountsSection.jsx'
import CalculatorSection from '../components/sections/home/CalculatorSection.jsx'
import RatesSection from '../components/sections/home/RatesSection.jsx'
import CreditsSection from '../components/sections/home/CreditsSection.jsx'
import JoinSection from '../components/sections/home/JoinSection.jsx'

export default function HomePage({
  onOpenJoin,
  onStageActiveChange,
  heldRows,
  onHoldAction,
}) {
  useEffect(() => {
    const items = Array.from(document.querySelectorAll('.rv'))
    if (items.length === 0) return undefined

    if (typeof IntersectionObserver === 'undefined') {
      items.forEach((el) => el.classList.add('in'))
      return undefined
    }

    const observer = new IntersectionObserver(
      (entries) => {
        entries.forEach((entry) => {
          if (entry.isIntersecting) {
            entry.target.classList.add('in')
            observer.unobserve(entry.target)
          }
        })
      },
      { rootMargin: '0px 0px -10% 0px', threshold: 0.05 },
    )

    items.forEach((el) => observer.observe(el))
    return () => observer.disconnect()
  }, [])

  return (
    <>
      <HeroSection onOpenJoin={onOpenJoin} />
      <YearStageSection onStageActiveChange={onStageActiveChange} />
      <ShareOutSection />
      <AccountsSection heldRows={heldRows} onHoldAction={onHoldAction} />
      <CalculatorSection />
      <RatesSection />
      <CreditsSection />
      <JoinSection onOpenJoin={onOpenJoin} />
    </>
  )
}
