import { useEffect } from 'react'
import { LegalLayout } from '@/components/legal/LegalLayout'

export function TermsPage() {
  useEffect(() => {
    document.title = "Terms of Service | Sparky's Drive"
    return () => {
      document.title = "Sparky's Drive"
    }
  }, [])

  return (
    <LegalLayout
      title="Terms of Service"
      subtitle="Effective Date: December 20, 2026 • Sparky's Drive (aswinsparkydrives.vercel.app)"
    >
      <section>
        <h2>1. Acceptance of Terms</h2>
        <p>
          By accessing or using Sparky&apos;s Drive at <code>https://aswinsparkydrives.vercel.app</code>, you agree to
          be bound by these Terms of Service and our Privacy Policy. If you do not agree to these terms, do not use the
          service.
        </p>
      </section>

      <section>
        <h2>2. Acceptable Use &amp; Prohibited Activities</h2>
        <p>You agree to use Sparky&apos;s Drive only for lawful purposes. You must not:</p>
        <ul>
          <li>Upload, store, or distribute illegal content, malware, or material that infringes intellectual property rights.</li>
          <li>Attempt to bypass authentication, rate limits, access controls, or public share token protections.</li>
          <li>Abuse API keys, automated upload endpoints, or connected Google Drive quotas in violation of Google&apos;s terms.</li>
        </ul>
      </section>

      <section>
        <h2>3. User Responsibilities &amp; Account Security</h2>
        <p>
          You are responsible for safeguarding your account password, API keys, and any public share links you create,
          and for all actions performed under your account. You should revoke compromised API keys or share links
          immediately from your Sparky&apos;s Drive dashboard.
        </p>
      </section>

      <section>
        <h2>4. Google Drive Integration &amp; File Ownership</h2>
        <ul>
          <li>
            <strong>Ownership:</strong> You retain full ownership and responsibility for all files you upload, store,
            or share through Sparky&apos;s Drive.
          </li>
          <li>
            <strong>Google Drive Storage:</strong> Files uploaded through Google Drive accounts are stored directly in
            your connected Google Drive(s) inside the dedicated <code>9drive</code> folder.
          </li>
          <li>
            <strong>Authorization:</strong> You represent that you are authorized to connect any Google Drive account
            or S3-compatible storage bucket you link to Sparky&apos;s Drive.
          </li>
        </ul>
      </section>

      <section>
        <h2>5. Third-Party Services</h2>
        <p>
          Sparky&apos;s Drive integrates with Google OAuth 2.0 and the Google Drive API (and optional S3-compatible
          storage providers). Your use of those third-party services remains subject to their respective terms and
          policies, and we are not responsible for third-party outages, quota limits, or policy changes.
        </p>
      </section>

      <section>
        <h2>6. Service Availability</h2>
        <p>
          Sparky&apos;s Drive is provided on an &ldquo;as is&rdquo; and &ldquo;as available&rdquo; basis. Uninterrupted
          availability is not guaranteed, and maintenance, hosting updates, or upstream API changes may temporarily
          affect access.
        </p>
      </section>

      <section>
        <h2>7. Account Suspension &amp; Termination</h2>
        <p>
          The instance administrator may suspend or terminate accounts that violate these Terms, abuse system
          resources, or pose a security risk. You may stop using the service and disconnect your Google Drive accounts
          at any time.
        </p>
      </section>

      <section>
        <h2>8. Limitation of Liability</h2>
        <p>
          To the maximum extent permitted by applicable law, Sparky&apos;s Drive and its operators shall not be liable
          for any indirect, incidental, consequential, or data-loss damages arising out of your use of or inability to
          use the service.
        </p>
      </section>

      <section>
        <h2>9. Changes to Terms</h2>
        <p>
          We may update these Terms of Service from time to time by posting the revised version at{' '}
          <code>https://aswinsparkydrives.vercel.app/terms</code>. Continued use of Sparky&apos;s Drive after changes
          take effect constitutes acceptance of the updated terms.
        </p>
      </section>
    </LegalLayout>
  )
}
