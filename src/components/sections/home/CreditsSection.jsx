import Container from '../../ui/Container.jsx'

export default function CreditsSection() {
  return (
    <section
      id="members"
      aria-labelledby="credT"
      data-page-id="home"
      data-section-id="home-credits"
      className="credits-surface relative py-[88px] min-[761px]:py-[128px] text-center"
    >
      <Container>
        <p
          data-editable="home-credits-kicker"
          className="rv font-mono text-[0.875rem] text-accent mt-0 mb-[18px]"
        >
          End credits
        </p>
        <h2
          id="credT"
          data-editable="home-credits-title"
          className="rv font-display font-extrabold text-[clamp(3rem,6.6vw,6.2rem)] leading-none uppercase tracking-[0.005em] text-ink mx-auto my-0 max-w-[18ch]"
        >
          STARRING 11,204 MEMBERS.
        </h2>

        {/* 6-row film credits roll */}
        <ul className="max-w-[880px] mx-auto mt-[72px] mb-0 p-0 list-none grid gap-[30px]">
          <li className="rv grid grid-cols-1 min-[761px]:grid-cols-2 gap-1 min-[761px]:gap-7 items-baseline">
            <span
              data-editable="home-credits-row1-role"
              className="text-center min-[761px]:text-right text-muted text-[1rem] leading-[1.6]"
            >
              Votes cast at the 2026 AGM
            </span>
            <span className="text-center min-[761px]:text-left font-display font-bold uppercase text-[clamp(2rem,4vw,3.2rem)] leading-[0.95] text-ink tabular-nums">
              <span data-editable="home-credits-row1-val">7,960</span>
              <small
                data-editable="home-credits-row1-note"
                className="block font-body normal-case font-normal text-[0.9375rem] text-faint mt-[6px]"
              >
                71.0% turnout, one member, one vote
              </small>
            </span>
          </li>

          <li className="rv grid grid-cols-1 min-[761px]:grid-cols-2 gap-1 min-[761px]:gap-7 items-baseline">
            <span
              data-editable="home-credits-row2-role"
              className="text-center min-[761px]:text-right text-muted text-[1rem] leading-[1.6]"
            >
              Savings held for them
            </span>
            <span className="text-center min-[761px]:text-left font-display font-bold uppercase text-[clamp(2rem,4vw,3.2rem)] leading-[0.95] text-ink tabular-nums">
              <span data-editable="home-credits-row2-val">£96.2m</span>
              <small
                data-editable="home-credits-row2-note"
                className="block font-body normal-case font-normal text-[0.9375rem] text-faint mt-[6px]"
              >
                in share accounts, pots and junior savers
              </small>
            </span>
          </li>

          <li className="rv grid grid-cols-1 min-[761px]:grid-cols-2 gap-1 min-[761px]:gap-7 items-baseline">
            <span
              data-editable="home-credits-row3-role"
              className="text-center min-[761px]:text-right text-muted text-[1rem] leading-[1.6]"
            >
              Lent this year
            </span>
            <span className="text-center min-[761px]:text-left font-display font-bold uppercase text-[clamp(2rem,4vw,3.2rem)] leading-[0.95] text-ink tabular-nums">
              <span data-editable="home-credits-row3-val">£38.6m</span>
              <small
                data-editable="home-credits-row3-note"
                className="block font-body normal-case font-normal text-[0.9375rem] text-faint mt-[6px]"
              >
                to 2,917 members, boats and vans included
              </small>
            </span>
          </li>

          <li className="rv grid grid-cols-1 min-[761px]:grid-cols-2 gap-1 min-[761px]:gap-7 items-baseline">
            <span
              data-editable="home-credits-row4-role"
              className="text-center min-[761px]:text-right text-muted text-[1rem] leading-[1.6]"
            >
              Decided in Brinmouth
            </span>
            <span className="text-center min-[761px]:text-left font-display font-bold uppercase text-[clamp(2rem,4vw,3.2rem)] leading-[0.95] text-ink tabular-nums">
              <span data-editable="home-credits-row4-val">Every loan</span>
              <small
                data-editable="home-credits-row4-note"
                className="block font-body normal-case font-normal text-[0.9375rem] text-faint mt-[6px]"
              >
                median 26 hours from asking
              </small>
            </span>
          </li>

          <li className="rv grid grid-cols-1 min-[761px]:grid-cols-2 gap-1 min-[761px]:gap-7 items-baseline">
            <span
              data-editable="home-credits-row5-role"
              className="text-center min-[761px]:text-right text-muted text-[1rem] leading-[1.6]"
            >
              Staff
            </span>
            <span className="text-center min-[761px]:text-left font-display font-bold uppercase text-[clamp(2rem,4vw,3.2rem)] leading-[0.95] text-ink tabular-nums">
              <span data-editable="home-credits-row5-val">64 people</span>
              <small
                data-editable="home-credits-row5-note"
                className="block font-body normal-case font-normal text-[0.9375rem] text-faint mt-[6px]"
              >
                all living within 12 miles of the harbour
              </small>
            </span>
          </li>

          <li className="rv grid grid-cols-1 min-[761px]:grid-cols-2 gap-1 min-[761px]:gap-7 items-baseline">
            <span
              data-editable="home-credits-row6-role"
              className="text-center min-[761px]:text-right text-muted text-[1rem] leading-[1.6]"
            >
              Harbour Fund grants
            </span>
            <span className="text-center min-[761px]:text-left font-display font-bold uppercase text-[clamp(2rem,4vw,3.2rem)] leading-[0.95] text-ink tabular-nums">
              <span data-editable="home-credits-row6-val">£95,600</span>
              <small
                data-editable="home-credits-row6-note"
                className="block font-body normal-case font-normal text-[0.9375rem] text-faint mt-[6px]"
              >
                to the lifeboat crew room, two youth sailing clubs and the food bank
              </small>
            </span>
          </li>
        </ul>

        {/* 3-Column Testimonials */}
        <div className="grid grid-cols-1 min-[761px]:grid-cols-3 gap-6 mt-[110px] text-left">
          <figure className="rv m-0 pt-5 border-t border-line-strong">
            <blockquote
              data-editable="home-credits-quote1-text"
              className="m-0 mb-[18px] text-[1.1875rem] leading-[1.5] text-ink"
            >
              &quot;I have mended nets on this quay for forty years. Quayshare is the only bank
              that ever asked to see the nets.&quot;
            </blockquote>
            <figcaption className="text-[0.9375rem] leading-[1.6] text-muted">
              <b data-editable="home-credits-quote1-name" className="block text-ink font-medium">
                Dot Varley
              </b>
              <span data-editable="home-credits-quote1-role">
                Net mender, member since 1994
              </span>
            </figcaption>
          </figure>

          <figure className="rv m-0 pt-5 border-t border-line-strong">
            <blockquote
              data-editable="home-credits-quote2-text"
              className="m-0 mb-[18px] text-[1.1875rem] leading-[1.5] text-ink"
            >
              &quot;The café loan was decided by someone who eats our soup. When the boiler went,
              the pause took one message.&quot;
            </blockquote>
            <figcaption className="text-[0.9375rem] leading-[1.6] text-muted">
              <b data-editable="home-credits-quote2-name" className="block text-ink font-medium">
                Kwame Ashby
              </b>
              <span data-editable="home-credits-quote2-role">
                Runs the Tidegate Café
              </span>
            </figcaption>
          </figure>

          <figure className="rv m-0 pt-5 border-t border-line-strong">
            <blockquote
              data-editable="home-credits-quote3-text"
              className="m-0 mb-[18px] text-[1.1875rem] leading-[1.5] text-ink"
            >
              &quot;I check the wait board before my shift and walk straight up to the counter.
              Small thing, every week.&quot;
            </blockquote>
            <figcaption className="text-[0.9375rem] leading-[1.6] text-muted">
              <b data-editable="home-credits-quote3-name" className="block text-ink font-medium">
                Priya Lund
              </b>
              <span data-editable="home-credits-quote3-role">
                Ward nurse, Carrick Sands
              </span>
            </figcaption>
          </figure>
        </div>
      </Container>
    </section>
  )
}
