import Container from '../../ui/Container.jsx'
import Button from '../../ui/Button.jsx'

export default function JoinSection({ onOpenJoin }) {
  return (
    <section
      id="join"
      aria-labelledby="joinT"
      data-page-id="home"
      data-section-id="home-join"
      className="relative py-[150px] border-t border-line bg-bg overflow-hidden"
    >
      <div className="join-glow" aria-hidden="true" />

      <Container className="relative grid grid-cols-1 min-[901px]:grid-cols-[minmax(0,1.2fr)_minmax(0,0.8fr)] gap-12 items-end">
        <div>
          <p
            data-editable="home-join-kicker"
            className="rv font-mono text-[0.875rem] leading-[1.6] text-accent m-0 mb-[18px]"
          >
            Membership
          </p>
          <h2
            id="joinT"
            data-editable="home-join-title"
            className="rv font-display font-extrabold text-[clamp(3.4rem,7vw,6.6rem)] leading-none uppercase tracking-[0.005em] [text-wrap:balance] max-w-[13ch] text-ink m-0"
          >
            Join for £1. Own a share of the harbour.
          </h2>
        </div>

        <div className="rv">
          <ul className="list-none m-0 mb-7 p-0 text-[1.0625rem] leading-[1.6]">
            <li className="py-3 border-b border-line flex justify-between gap-4 text-muted">
              <span data-editable="home-join-spec1-label">Who can join</span>
              <b
                data-editable="home-join-spec1-val"
                className="text-ink font-medium font-mono text-[0.9375rem] text-right"
              >
                Live, work or study within 12 miles
              </b>
            </li>
            <li className="py-3 border-b border-line flex justify-between gap-4 text-muted">
              <span data-editable="home-join-spec2-label">Member share</span>
              <b
                data-editable="home-join-spec2-val"
                className="text-ink font-medium font-mono text-[0.9375rem] text-right"
              >
                £1, once
              </b>
            </li>
            <li className="py-3 border-b border-line flex justify-between gap-4 text-muted">
              <span data-editable="home-join-spec3-label">First deposit</span>
              <b
                data-editable="home-join-spec3-val"
                className="text-ink font-medium font-mono text-[0.9375rem] text-right"
              >
                From £5
              </b>
            </li>
            <li className="py-3 border-b border-line flex justify-between gap-4 text-muted">
              <span data-editable="home-join-spec4-label">Monthly fees</span>
              <b
                data-editable="home-join-spec4-val"
                className="text-ink font-medium font-mono text-[0.9375rem] text-right"
              >
                None
              </b>
            </li>
            <li className="py-3 border-b border-line flex justify-between gap-4 text-muted">
              <span data-editable="home-join-spec5-label">Time to open</span>
              <b
                data-editable="home-join-spec5-val"
                className="text-ink font-medium font-mono text-[0.9375rem] text-right"
              >
                About 6 minutes
              </b>
            </li>
          </ul>

          <Button variant="lamp" onClick={onOpenJoin} aria-haspopup="dialog">
            <span data-editable="home-join-cta">Become a member</span>
          </Button>
        </div>
      </Container>
    </section>
  )
}
