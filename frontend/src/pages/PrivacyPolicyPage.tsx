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
      subtitle="Effective Date: December 20, 2026 • Sparky's Drive (aswinsparkydrives.vercel.app)"
    >
      <section>
        <h2>1. Introduction</h2>
        <p>
          Sparky&apos;s Drive (&ldquo;we&rdquo;, &ldquo;our&rdquo;, or &ldquo;the Service&rdquo;), accessible at{' '}
          <code>https://aswinsparkydrives.vercel.app</code>, is a cloud storage gateway that enables users to connect
          and manage their Google Drive accounts (and optional administrator-configured S3-compatible storage) from a
          single workspace. This Privacy Policy explains what data Sparky&apos;s Drive collects, how Google user data
          is accessed and used, how credentials and files are protected, and how you can manage or delete your data.
        </p>
      </section>

      <section>
        <h2>2. Information We Collect</h2>
        <ul>
          <li>
            <strong>Account Registration Data:</strong> When you create an account, we store your display name, email
            address, user role, and—for email/password accounts—an Argon2 password hash.
          </li>
          <li>
            <strong>Google Account &amp; Profile Data:</strong> When you sign in with Google or connect a Google Drive
            account, we store your Google account identifier, email address, display name, profile avatar URL, and
            Google Drive storage quota metrics (total, used, available, and trash bytes).
          </li>
          <li>
            <strong>File, Folder &amp; Sharing Metadata:</strong> We store file names, MIME types, file sizes, virtual
            folder structures, public share records, workspace collaboration invites, and activity audit logs in our
            MySQL database so we can display and route your files accurately.
          </li>
          <li>
            <strong>Session &amp; Security Metadata:</strong> When you sign in, we record a hashed refresh token,
            session expiration timestamp, IP address, and browser User-Agent string, along with temporary in-memory
            rate-limiting counters on authentication endpoints to prevent brute-force abuse.
          </li>
        </ul>
      </section>

      <section>
        <h2>3. Google OAuth Scopes &amp; Google Drive Data Access</h2>
        <p>
          Sparky&apos;s Drive uses Google OAuth 2.0 to authenticate users and access Google Drive only with your
          explicit consent. We request the following scopes:
        </p>
        <ul>
          <li>
            <code>https://www.googleapis.com/auth/drive</code> — Used to create and locate the dedicated{' '}
            <code>9drive</code> folder in your connected Google Drive, upload files into that folder, sync file
            metadata, read storage quota information, stream file previews and downloads, and delete files when you
            permanently remove them in Sparky&apos;s Drive.
          </li>
          <li>
            <code>https://www.googleapis.com/auth/userinfo.email</code> — Used to read your Google email address for
            account identification and displaying connected Drive accounts.
          </li>
          <li>
            <code>https://www.googleapis.com/auth/userinfo.profile</code> — Used to retrieve your name and profile
            picture for your account profile.
          </li>
        </ul>
        <p className="mt-2">
          Sparky&apos;s Drive does not sell Google user data, does not use Google user data for advertising, and only
          accesses Google Drive data necessary to provide the cloud storage gateway features you initiate.
        </p>
      </section>

      <section>
        <h2>4. OAuth Tokens, Encryption &amp; Credential Security</h2>
        <ul>
          <li>
            <strong>Encrypted OAuth Tokens:</strong> Google OAuth access tokens, refresh tokens, and configured OAuth
            client credentials are encrypted at rest before being stored in the database. Access tokens are refreshed
            server-side when expired.
          </li>
          <li>
            <strong>Hashed Auth &amp; Share Tokens:</strong> Application refresh tokens, one-time Google auth handoff
            tokens, API keys, public share tokens, and file preview tokens are stored as cryptographic hashes rather
            than plaintext.
          </li>
          <li>
            <strong>Password &amp; Transport Security:</strong> Passwords are hashed using Argon2. Backend API requests
            are restricted by CORS to the configured frontend origin, and authentication routes enforce server-side rate
            limiting and Zod input validation.
          </li>
        </ul>
      </section>

      <section>
        <h2>5. How Uploaded Files Are Stored &amp; Streamed</h2>
        <p>
          Uploaded files are streamed directly through the Sparky&apos;s Drive backend (hosted at{' '}
          <code>https://aswinsparkydrive.cloud.mistral.run</code>) into your connected Google Drive account (inside the
          dedicated <code>9drive</code> folder) or an administrator-configured S3-compatible bucket. Sparky&apos;s
          Drive does <strong>not</strong> write or retain uploaded file contents on the backend server&apos;s local disk.
        </p>
      </section>

      <section>
        <h2>6. File Sharing &amp; Collaboration</h2>
        <p>
          When you create a public share link or send a workspace invite, Sparky&apos;s Drive generates a unique
          share token (stored hashed) that allows recipients with the link to preview or download that specific file
          through the backend streaming proxy without requiring Google Drive credentials. You can revoke any public
          share link or workspace invite at any time from the file menu or Shared page.
        </p>
      </section>

      <section>
        <h2>7. Third-Party Services</h2>
        <p>Sparky&apos;s Drive relies on the following third-party infrastructure and APIs:</p>
        <ul>
          <li>
            <strong>Google LLC (Google OAuth 2.0 &amp; Google Drive API):</strong> For Google Sign-In and file storage
            operations. Use of Google services is governed by Google&apos;s Privacy Policy.
          </li>
          <li>
            <strong>Vercel:</strong> Hosts the Sparky&apos;s Drive web frontend at{' '}
            <code>https://aswinsparkydrives.vercel.app</code>.
          </li>
          <li>
            <strong>Mistral Cloud / Backend Hosting &amp; MySQL:</strong> Hosts the Sparky&apos;s Drive API backend
            and relational metadata database.
          </li>
          <li>
            <strong>S3-Compatible Storage (Optional):</strong> Only used if explicitly configured by the instance
            administrator in Settings.
          </li>
        </ul>
      </section>

      <section>
        <h2>8. Data Retention &amp; Deletion</h2>
        <ul>
          <li>
            <strong>Deleting Files:</strong> Moving a file to Trash marks it as deleted in Sparky&apos;s Drive.
            Permanently deleting a file removes its database record and deletes the corresponding file from your
            connected storage provider.
          </li>
          <li>
            <strong>Disconnecting Google Drive:</strong> You can disconnect any Google Drive account at any time in{' '}
            <strong>Settings</strong>. Disconnecting removes the stored encrypted OAuth tokens from Sparky&apos;s Drive
            without deleting your files from Google Drive.
          </li>
          <li>
            <strong>Revoking Google Access:</strong> You can also revoke Sparky&apos;s Drive access directly at any
            time from your Google Account permissions page (<code>https://myaccount.google.com/permissions</code>).
          </li>
          <li>
            <strong>Logging Out &amp; Sessions:</strong> Logging out revokes your active refresh session in the
            database.
          </li>
        </ul>
      </section>

      <section>
        <h2>9. Contact &amp; Policy Updates</h2>
        <p>
          We may update this Privacy Policy when features or legal requirements change; updates will be published at{' '}
          <code>https://aswinsparkydrives.vercel.app/privacy-policy</code> with an updated effective date. For
          questions or data deletion requests, please contact the Sparky&apos;s Drive administrator through the
          application&apos;s hosted repository or instance administration channel.
        </p>
      </section>
    </LegalLayout>
  )
}
