import { describe, it } from 'node:test'
import assert from 'node:assert/strict'
import fs from 'node:fs'
import path from 'node:path'
import process from 'node:process'
import { renderToStaticMarkup } from 'react-dom/server'
import App from '../src/App.jsx'
import SiteLayout from '../src/layouts/SiteLayout.jsx'
import Header from '../src/components/layout/Header.jsx'
import Footer from '../src/components/layout/Footer.jsx'
import MembershipDialog from '../src/components/ui/MembershipDialog.jsx'
import WaitToast from '../src/components/ui/WaitToast.jsx'

const rootDir = process.cwd()

describe('sharedLayoutSuite', () => {
  it('rendersSiteLayoutLandmarksHeaderAndFooter', () => {
    const html = renderToStaticMarkup(
      <SiteLayout headerSolid={true} headerAway={false} onOpenJoin={() => {}}>
        <section id="sampleContent">Content</section>
      </SiteLayout>,
    )

    assert.match(html, /href="#main"/)
    assert.match(html, /id="top"[^>]*data-section-id="shared-header"/)
    assert.match(html, /aria-label="Dockshare Credit Union home"/)
    assert.match(html, /<main id="main"><section id="sampleContent">Content<\/section><\/main>/)
    assert.match(html, /data-section-id="shared-footer"/)
  })

  it('rendersHeaderNavigationLinksAndJoinCta', () => {
    const html = renderToStaticMarkup(
      <Header solid={false} away={false} onOpenJoin={() => {}} />,
    )

    assert.match(html, /alt="Dockshare Credit Union logo"/)
    assert.match(html, /data-editable="shared-header-brand-name"[^>]*>Dockshare</)
    assert.match(html, /href="#year"/)
    assert.match(html, /href="#accounts"/)
    assert.match(html, /href="#calculator"/)
    assert.match(html, /href="#rates"/)
    assert.match(html, /href="#members"/)
    assert.match(html, /Join for £1/)
  })

  it('rendersDockshareFooterAndNonClickableLostCardNumber', () => {
    const html = renderToStaticMarkup(<Footer />)

    assert.match(html, /data-editable="shared-footer-brand-name"[^>]*>Dockshare</)
    assert.match(html, /Dockshare Credit Union Limited is a member-owned society/)
    assert.match(html, /© 2026 Dockshare\s+Credit Union Limited\./)
    assert.match(html, /href="tel:05550142290"/)

    assert.doesNotMatch(html, /tel:05550142299/)
    assert.match(
      html,
      /<span data-editable="shared-footer-phone-lost-number"[^>]*>0555 014 2299<\/span>/,
    )
  })

  it('rendersMembershipDialogFormAndCloseButtonTogether', () => {
    const html = renderToStaticMarkup(<MembershipDialog open={false} onClose={() => {}} />)

    assert.match(html, /id="dlg"[^>]*data-section-id="shared-membership-dialog"/)
    assert.match(html, /id="joinForm"/)
    assert.match(html, /id="fName"/)
    assert.match(html, /id="fMail"/)
    assert.match(html, /id="fLink"/)
    assert.match(html, /id="fDep"/)
    assert.match(html, /id="fRules"/)
    assert.match(html, /Open my membership/)
    assert.match(html, /id="joinDone"/)
    assert.match(html, /Provisional membership/)
    assert.match(html, /id="dlgDone"[^>]*>.*Close<\/span><\/button>/)
  })

  it('rendersWaitToastBannerAndUndoButton', () => {
    const html = renderToStaticMarkup(
      <WaitToast
        open={true}
        message="Members' line: your place is held."
        seq={1}
        onUndo={() => {}}
        onDismiss={() => {}}
      />,
    )

    assert.match(html, /id="toast"[^>]*data-section-id="shared-wait-toast"/)
    assert.match(html, /Members(&#x27;|&#39;|') line: your place is held\./)
    assert.match(html, /id="toastUndo"/)
    assert.match(html, /Undo/)
  })

  it('rendersFullAppWithSharedSectionsAndConfiguredCssRules', () => {
    const html = renderToStaticMarkup(<App />)
    assert.match(html, /data-section-id="shared-header"/)
    assert.match(html, /data-section-id="shared-footer"/)
    assert.match(html, /data-section-id="shared-membership-dialog"/)
    assert.match(html, /data-section-id="shared-wait-toast"/)

    const indexCss = fs.readFileSync(path.join(rootDir, 'src', 'styles', 'index.css'), 'utf8')
    const componentsCss = fs.readFileSync(
      path.join(rootDir, 'src', 'styles', 'components.css'),
      'utf8',
    )

    assert.match(indexCss, /scroll-behavior:\s*smooth/)
    assert.match(
      indexCss,
      /@media\s*\(prefers-reduced-motion:\s*reduce\)[\s\S]*scroll-behavior:\s*auto/,
    )
    assert.match(componentsCss, /\.join-glow\s*\{[\s\S]*left:\s*50%;[\s\S]*width:\s*900px;/)
    assert.match(componentsCss, /#accounts \.rv,\s*#join \.rv/)
    assert.match(componentsCss, /content:\s*"Dockshare "/)
  })
})
