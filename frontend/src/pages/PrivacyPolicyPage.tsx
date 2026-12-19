import { useEffect } from 'react'
import { LegalLayout } from '@/components/legal/LegalLayout'

export function PrivacyPolicyPage() {
  useEffect(() => {
    document.title = "Privacy Policy | Sparky's Drive"
    return () => {
      document.title = "Sparky's Drive"
    }
  }, [])

  return (
    <LegalLayout
      title="Privacy Policy"
      subtitle="Last updated: [Last Updated Date] • Operated by [Operator / Organization Name]"
    >
      <section>
        <h2>1. Overview</h2>
        <p>
          Sparky&apos;s Drive is a cloud storage gateway that lets you manage files, virtual folders, sharing links,
          and storage quotas across connected Google Drive accounts (and optional administrator-configured S3-compatible
          storage). This Privacy Policy describes how Sparky&apos;s Drive handles your information based on its actual
          technical implementation.
        </p>
      </section>

      <section>
        <h2>2. Information We Collect</h2>
        <ul>
          <li>
            <strong>Account Information:</strong> Your name, email address, and (for email/password accounts) a
            cryptographically hashed password.
          </li>
          <li>
            <strong>Connected Google Account Information:</strong> Your Google account ID, email address, display name,
            profile picture URL, and storage quota statistics.
          </li>
          <li>
            <strong>File &amp; Folder Metadata:</strong> File names, MIME types, file sizes, virtual folder hierarchy,
            sharing link metadata, workspace invites, and activity audit logs stored in our MySQL database.
          </li>
          <li>
            <strong>Session &amp; Security Metadata:</strong> IP address and User-Agent string recorded when creating
            authenticated sessions, along with rate-limiting counters to protect login and registration endpoints.
          </li>
        </ul>
      </section>

      <section>
        <h2>3. How User Accounts Work</h2>
        <p>
          You may register and sign in using an email address and password or via Google Sign-In. Email/password
          credentials are hashed using <strong>Argon2</strong>. Google Sign-In uses a short-lived, single-use handoff
          token so app tokens are never exposed in URL query parameters. Authenticated sessions use short-lived JWT
          access tokens and hashed refresh tokens stored in the database.
        </p>
      </section>

      <section>
        <h2>4. Google OAuth &amp; Requested Permissions</h2>
        <p>
          When you sign in with Google or connect a Google Drive account, Sparky&apos;s Drive requests the following
          Google OAuth 2.0 scopes:
        </p>
        <ul>
          <li><code>https://www.googleapis.com/auth/drive</code> — to create and manage files inside the dedicated <code>9drive</code> folder in your Google Drive, read storage quota, and stream previews/downloads.</li>
          <li><code>https://www.googleapis.com/auth/userinfo.email</code> — to identify your Google account email address.</li>
          <li><code>https://www.googleapis.com/auth/userinfo.profile</code> — to retrieve your display name and profile picture.</li>
        </ul>
      </section>

      <section>
        <h2>5. Token Storage &amp; Credential Security</h2>
        <ul>
          <li>Google OAuth access tokens, refresh tokens, and client secrets are encrypted at rest before being stored in the database.</li>
          <li>Application refresh tokens, Google auth handoff tokens, public share tokens, and file preview tokens are stored as cryptographic hashes.</li>
          <li>Authentication endpoints enforce server-side rate limiting, input validation, and CORS restrictions.</li>
        </ul>
      </section>

      <section>
        <h2>6. How Uploaded Files Are Handled</h2>
        <p>
          Uploaded files are streamed directly through the Sparky&apos;s Drive backend into your connected Google Drive
          account (inside a dedicated <code>9drive</code> folder) or an administrator-configured S3-compatible bucket.
          Sparky&apos;s Drive does <strong>not</strong> store uploaded file contents on the backend server&apos;s local disk.
        </p>
      </section>

      <section>
        <h2>7. Third-Party Services</h2>
        <p>
          Sparky&apos;s Drive integrates with <strong>Google LLC</strong> (Google OAuth 2.0 and Google Drive API) and,
          if configured by the instance administrator, S3-compatible object storage providers. Your use of Google Drive
          remains subject to Google&apos;s Privacy Policy and Terms of Service.
        </p>
      </section>

      <section>
        <h2>8. Data Retention, Deletion &amp; Account Deletion</h2>
        <ul>
          <li><strong>Files:</strong> Moving a file to Trash marks it as deleted; permanently deleting a file removes its record and deletes the file from the connected storage provider.</li>
          <li><strong>Disconnecting Google Drive:</strong> Disconnecting a Drive account removes its encrypted OAuth tokens from Sparky&apos;s Drive without deleting your files from Google Drive itself.</li>
          <li><strong>Account Deletion:</strong> To request deletion of your Sparky&apos;s Drive account and associated database records, contact the instance administrator at <strong>[support@example.com]</strong>.</li>
        </ul>
      </section>

      <section>
        <h2>9. Your Privacy Rights &amp; Contact</h2>
        <p>
          Depending on your jurisdiction (<strong>[Jurisdiction / Country]</strong>), you may have rights to access,
          correct, export, or delete your personal data, or revoke Google OAuth access at any time from your Google
          Account security settings. For privacy inquiries, contact <strong>[Operator / Organization Name]</strong> at{' '}
          <strong>[support@example.com]</strong> or <strong>[Business Address Placeholder]</strong>.
        </p>
      </section>
    </LegalLayout>
  )
}
