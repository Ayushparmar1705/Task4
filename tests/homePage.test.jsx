import { describe, it } from 'node:test'
import assert from 'node:assert/strict'
import fs from 'node:fs'
import path from 'node:path'
import process from 'node:process'
import { renderToStaticMarkup } from 'react-dom/server'
import App from '../src/App.jsx'
import HomePage from '../src/pages/HomePage.jsx'

const rootDir = process.cwd()

function stripHtmlTags(html) {
  return html.replace(/<[^>]+>/g, ' ').replace(/\s+/g, ' ').trim()
}

function renderHomePageMarkup() {
  return renderToStaticMarkup(
    <HomePage
      onOpenJoin={() => {}}
      onStageActiveChange={() => {}}
      heldRows={{}}
      onHoldAction={() => {}}
    />,
  )
}

describe('pageCoverageSuite', () => {
  it('coversEveryPageModuleInSrcPages', () => {
    const pagesDir = path.join(rootDir, 'src', 'pages')
    const pageFiles = fs
      .readdirSync(pagesDir)
      .filter((fileName) => /\.(jsx|js)$/.test(fileName))
      .sort()

    assert.deepEqual(pageFiles, ['HomePage.jsx'])
  })
})

describe('homePageSuite', () => {
  it('rendersAllEightHomeSectionsWithUniqueSectionIds', () => {
    const html = renderHomePageMarkup()

    const sectionIds = Array.from(html.matchAll(/data-section-id="([^"]+)"/g), (m) => m[1])
    assert.deepEqual(sectionIds, [
      'home-hero',
      'home-year-stage',
      'home-shareout',
      'home-accounts',
      'home-calculator',
      'home-rates',
      'home-credits',
      'home-join',
    ])

    const pageIds = Array.from(html.matchAll(/data-page-id="([^"]+)"/g), (m) => m[1])
    assert.equal(pageIds.length, 8)
    assert.ok(pageIds.every((pageId) => pageId === 'home'))
  })

  it('rendersDockshareBrandingWithoutVisibleQuayshareCopy', () => {
    const html = renderToStaticMarkup(<App />)
    const text = stripHtmlTags(html)

    assert.match(text, /Dockshare Credit Union presents/)
    assert.match(text, /Dockshare is the credit union of Brinmouth/)
    assert.doesNotMatch(text, /\bQuayshare\b/i)

    const indexHtml = fs.readFileSync(path.join(rootDir, 'index.html'), 'utf8')
    assert.match(indexHtml, /<title>Dockshare Credit Union — A bank the town owns<\/title>/)
    assert.match(indexHtml, /content="Dockshare is the credit union of Brinmouth\./)
  })

  it('rendersHeroSectionMetricsSkylineSignAndActions', () => {
    const html = renderHomePageMarkup()

    assert.match(html, /id="h1"/)
    assert.match(html, /A bank the town[\s\S]*owns\./)
    assert.match(html, /11,204/)
    assert.match(html, /26 h/)
    assert.match(html, /£1\.91m/)
    assert.match(html, />DOCKSHARE</)
    assert.match(html, /href="#year"/)
  })

  it('rendersYearStageChaptersAndShareOutBreakdown', () => {
    const html = renderHomePageMarkup()

    assert.match(html, /id="year"/)
    assert.match(html, /aria-label="Chapter 1, Jan: First account"/)
    assert.match(html, /06 Dec/)
    assert.match(html, /Shared out/)
    assert.match(html, /Owner No\. 11204/)
    assert.match(html, /id="shareout"/)
    assert.match(html, /£1,912,400/)
    assert.match(html, /Dividend on savings/)
    assert.match(html, /Loan interest rebates/)
    assert.match(html, /Reserves for hard years/)
    assert.match(html, /Harbour Fund/)
  })

  it('rendersAccountsStatementLoansTimelineAndSeededWaitBoard', () => {
    const html = renderHomePageMarkup()

    assert.match(html, /id="accounts"/)
    assert.match(html, /Dividend on savings/)
    assert.match(html, /Loan interest rebate/)
    assert.match(html, /Workshop loan/)
    assert.match(html, /26 h 26 m/)

    assert.match(html, /id="livePause"/)
    assert.match(html, /Shortest wait/)
    assert.match(html, /Desk A to Z/)
    assert.match(html, /Members&#x27; line|Members&#39; line|Members' line/)
    assert.match(html, /Chat in the app/)
    assert.match(html, /Quay Street counter/)
    assert.match(html, /Mill Lane counter/)
    assert.match(html, /Loans desk/)
    assert.match(html, /Slots daily/)
    assert.match(html, /Thu 10:30/)
    assert.match(html, /Busy/)
  })

  it('rendersCalculatorDefaultsAndElevenProductRatesTable', () => {
    const html = renderHomePageMarkup()
    const text = stripHtmlTags(html)

    assert.match(html, /id="calculator"/)
    assert.match(html, /£200\.76/)
    assert.match(html, /£220\.38/)
    assert.match(html, /£1,236\.43/)
    assert.match(html, /£2,178\.25/)
    assert.match(html, /£941\.82/)
    assert.match(html, /a month with Dockshare/)
    assert.match(html, /Year 1/)
    assert.match(html, /Year 4/)

    assert.match(html, /id="rates"/)
    assert.match(text, /All 11/)
    assert.match(text, /Savings 4/)
    assert.match(text, /Loans 5/)
    assert.match(text, /Cards 2/)
    assert.match(html, /data-editable="home-rates-col-quay">Dockshare</)
    assert.match(html, /Everyday overdraft/)
    assert.match(html, /Junior saver/)
  })

  it('rendersCreditsRollTestimonialsAndJoinSpecs', () => {
    const html = renderHomePageMarkup()

    assert.match(html, /id="members"/)
    assert.match(html, /7,960/)
    assert.match(html, /£96\.2m/)
    assert.match(html, /£38\.6m/)
    assert.match(html, /Every loan/)
    assert.match(html, /64 people/)
    assert.match(html, /£95,600/)
    assert.match(html, /Dockshare is the only bank/)

    assert.match(html, /id="join"/)
    assert.match(html, /Join for £1\. Own a share of the harbour\./)
    assert.match(html, /Live, work or study within 12 miles/)
    assert.match(html, /£1, once/)
    assert.match(html, /From £5/)
    assert.match(html, /About 6 minutes/)
    assert.match(html, /Become a member/)
  })
})
