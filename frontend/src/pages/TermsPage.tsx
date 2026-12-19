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
      subtitle="Last updated: [Last Updated Date] • Operated by [Operator / Organization Name]"
    >
      <section>
        <h2>1. Acceptance of Terms</h2>
        <p>
          By accessing or using Sparky&apos;s Drive, you agree to be bound by these Terms of Service and our Privacy
          Policy. If you do not agree, do not use the service.
        </p>
      </section>

      <section>
        <h2>2. Acceptable Use &amp; Prohibited Activities</h2>
        <p>You agree to use Sparky&apos;s Drive lawfully and responsibly. You must not:</p>
        <ul>
          <li>Upload, store, or share illegal content, malware, or material that infringes intellectual property rights.</li>
          <li>Attempt to bypass authentication, rate limits, access controls, or public share token protections.</li>
          <li>Abuse API keys, automated upload endpoints, or connected Google Drive quotas in violation of third-party terms.</li>
        </ul>
      </section>

      <section>
        <h2>3. User Responsibilities &amp; Account Security</h2>
        <p>
          You are responsible for maintaining the confidentiality of your account password, API keys, and public share
          links, and for all activity occurring under your account. Notify the administrator immediately at{' '}
          <strong>[support@example.com]</strong> if you suspect unauthorized access.
        </p>
      </section>

      <section>
        <h2>4. Google Drive Integration &amp; File Ownership</h2>
        <ul>
          <li><strong>Ownership:</strong> You retain full ownership of all files you upload or manage through Sparky&apos;s Drive.</li>
          <li><strong>Google Drive Storage:</strong> Files uploaded via Google Drive integration are stored directly in your connected Google Drive account(s) under the dedicated <code>9drive</code> folder.</li>
          <li><strong>Permissions:</strong> You are responsible for ensuring you have the right to connect any Google Drive account or S3 storage bucket to Sparky&apos;s Drive.</li>
        </ul>
      </section>

      <section>
        <h2>5. Third-Party Services</h2>
        <p>
          Sparky&apos;s Drive relies on third-party services including Google OAuth 2.0 and the Google Drive API.
          We are not responsible for outages, quota limits, policy changes, or actions taken by third-party providers.
        </p>
      </section>

      <section>
        <h2>6. Service Availability</h2>
        <p>
          Sparky&apos;s Drive is provided on an &ldquo;as is&rdquo; and &ldquo;as available&rdquo; basis. While we aim for
          reliable uptime, uninterrupted access is not guaranteed, and maintenance or upstream API changes may affect availability.
        </p>
      </section>

      <section>
        <h2>7. Account Suspension &amp; Termination</h2>
        <p>
          The instance administrator (<strong>[Operator / Organization Name]</strong>) may suspend or terminate access
          if an account violates these Terms, poses a security risk, or as required by law.
        </p>
      </section>

      <section>
        <h2>8. Limitation of Liability</h2>
        <p>
          To the maximum extent permitted by applicable law in <strong>[Jurisdiction / Country]</strong>,{' '}
          <strong>[Operator / Organization Name]</strong> shall not be liable for any indirect, incidental, consequential,
          or data-loss damages arising from your use of Sparky&apos;s Drive.
        </p>
      </section>

      <section>
        <h2>9. Changes to Terms &amp; Contact</h2>
        <p>
          We may update these Terms from time to time by posting the revised version on this page. Questions about these
          Terms may be sent to <strong>[support@example.com]</strong> or <strong>[Business Address Placeholder]</strong>.
        </p>
      </section>
    </LegalLayout>
  )
}
