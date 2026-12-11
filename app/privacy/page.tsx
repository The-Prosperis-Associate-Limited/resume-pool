import type { Metadata } from "next";
import Link from "next/link";
import { LegalPage, type LegalSection } from "@/components/legal/legal-page";
import { LEGAL_UPDATED, SUPPORT_EMAIL } from "@/lib/legal";
import { pageMetadata } from "@/lib/seo";

export const metadata: Metadata = pageMetadata({
  path: "/privacy",
  title: "Privacy Policy",
  description: "What CVplace collects, why, who sees it, how long we keep it and your rights under Nigeria's NDPA.",
});

const mail = (
  <a href={`mailto:${SUPPORT_EMAIL}`} className="text-primary font-semibold hover:underline">
    {SUPPORT_EMAIL}
  </a>
);

const SECTIONS: LegalSection[] = [
  {
    id: "who",
    title: "Who we are",
    body: (
      <>
        <p>
          CVplace is run by Prosperis Associates [RC number to be confirmed], Lagos, Nigeria. We are the data controller
          for the personal data described here, under the Nigeria Data Protection Act 2023 (NDPA).
        </p>
        <p>Questions, requests and complaints about your data go to {mail}.</p>
      </>
    ),
  },
  {
    id: "collect",
    title: "What we collect",
    body: (
      <>
        <p>
          <b>Candidates:</b> your name, email, phone number, location and photo; your headline, target roles,
          experience, education, certifications, skills and languages; your preferences (job type, salary band,
          availability); your CV file; the companies you hide from; the record of your consent (when, the wording you
          agreed to, your IP address and browser); messages with companies; and counts of how often your anonymised
          profile appears in searches and is opened.
        </p>
        <p>
          <b>Clients:</b> your name, work email and phone number; your company&apos;s name and the company email used to
          verify it; the payment receipts you upload; your saved searches, shortlists, unlocks and messages.
        </p>
        <p>
          <b>Everyone:</b> your sign-in details (a hashed password, or your Google account id if you sign in with
          Google), notifications we send you, and the IP address of requests, which we use to limit abuse.
        </p>
      </>
    ),
  },
  {
    id: "why",
    title: "Why we use it",
    body: (
      <ul>
        <li>
          To run the service you signed up for: list your CV, review it, show anonymised profiles, and let subscribed
          companies unlock and contact candidates (performance of a contract).
        </li>
        <li>
          To share a candidate&apos;s full CV and contact details with a company that unlocks it, which is what a
          candidate consents to when they submit their profile (consent).
        </li>
        <li>To confirm payments by bank transfer and keep financial records (legal obligation).</li>
        <li>
          To keep the platform safe: rate limits, spotting unusual unlock, download or message activity, and acting on
          reports (legitimate interests).
        </li>
        <li>
          To send the emails and notifications the service depends on, such as codes, review outcomes and receipts.
        </li>
      </ul>
    ),
  },
  {
    id: "who-sees",
    title: "Who sees your data",
    body: (
      <>
        <p>
          <b>Before an unlock</b>, companies and visitors see only an anonymised preview: a reference such as RP-20417,
          your headline, how long you held each role (never exact dates), your skills, location and preferences. Never
          your name, photo, contact details, employers&apos; names, schools or CV file.
        </p>
        <p>
          <b>After an unlock</b>, the members of that company see your full CV and contact details, and you are told
          which company it was. A company that unlocked you keeps read-only access to your CV after its plan ends.
          Companies you hide from never see you in search.
        </p>
        <p>
          <b>Prosperis staff</b> review every profile and handle payments, reports and support, each with access only to
          what their role needs.
        </p>
        <p>
          <b>Service providers</b> process data for us: Cloudinary (stores CVs, photos and receipts), Resend (sends
          email), Google (sign-in, if you choose it) and [hosting provider to be confirmed]. Some of them process data
          outside Nigeria; we rely on the safeguards the NDPA allows for those transfers. We never sell your data.
        </p>
      </>
    ),
  },
  {
    id: "keep",
    title: "How long we keep it",
    body: (
      <ul>
        <li>Your account and profile, until you delete them.</li>
        <li>
          Receipts, payment records and other records we keep after an account closes are retained for five years, then
          deleted, in line with our obligations under the Nigeria Data Protection Act 2023.
        </li>
        <li>Accounts that never verify their email are deleted after 30 days.</li>
        <li>
          A candidate inactive for 60 days is asked whether they are still looking; with no answer in 14 more days, the
          profile is paused and leaves search.
        </li>
        <li>
          Payment records (subscriptions and receipts) are kept as financial records after a client account is deleted,
          without the person&apos;s name.
        </li>
        <li>
          When an account is deleted we keep a short log entry (the candidate reference or company name, the date and
          any reason) so we can show the erasure happened. It holds no name or email.
        </li>
      </ul>
    ),
  },
  {
    id: "rights",
    title: "Your rights",
    body: (
      <>
        <p>Under the NDPA you can:</p>
        <ul>
          <li>
            <b>Get a copy</b> of your data: Settings → Your data → Download my data.
          </li>
          <li>
            <b>Correct it</b>: edit your profile or details at any time. A change to a live profile&apos;s CV or core
            details sends it back for review.
          </li>
          <li>
            <b>Delete it</b>: Settings → Delete account. A candidate&apos;s profile leaves the pool at once. A company
            owner hands ownership to a teammate first.
          </li>
          <li>
            <b>Withdraw consent or restrict use</b>: pause your profile, hide it from companies, or delete it.
          </li>
          <li>
            <b>Object or ask anything else</b> by emailing {mail}. If you can&apos;t use the app, we can carry out an
            export or deletion for you once we have confirmed it is your account.
          </li>
        </ul>
        <p>
          If you are unhappy with how we handle your data, you can complain to the Nigeria Data Protection Commission
          (NDPC).
        </p>
      </>
    ),
  },
  {
    id: "security",
    title: "Security",
    body: (
      <p>
        Passwords are stored as one-way hashes, one-time codes as hashes that expire, and signing out everywhere or
        resetting your password ends every other session. Files are served only to people allowed to see them. No system
        is perfectly secure; if a breach puts your data at risk we will tell you and the NDPC as the law requires.
      </p>
    ),
  },
  {
    id: "cookies",
    title: "Cookies",
    body: (
      <p>
        We use cookies that keep you signed in, plus a note in your browser of whether you chose &quot;Remember
        me&quot;. We may also use analytics cookies to understand how CVplace is used, and advertising cookies to show
        and measure ads, whether ours, sold directly to advertisers or served by third-party advertising networks. Those
        networks may set their own cookies under their own policies. Where the law requires your consent for these
        cookies, we will ask for it first, and you can refuse them or remove them in your browser settings.
      </p>
    ),
  },
  {
    id: "changes",
    title: "Changes to this policy",
    body: (
      <p>
        We will post changes here and update the date above. If a change affects what a candidate consented to, we will
        ask for consent again. See also our{" "}
        <Link href="/terms" className="text-primary font-semibold hover:underline">
          Terms of Service
        </Link>
        .
      </p>
    ),
  },
];

export default function PrivacyRoute() {
  return (
    <LegalPage
      title="Privacy Policy"
      lead="What CVplace collects, why, who sees it and the control you have over it. Candidates stay anonymous until a company unlocks them, and you can download or delete your data at any time."
      updated={LEGAL_UPDATED}
      sections={SECTIONS}
      sibling={{ href: "/terms", label: "Terms of Service" }}
    />
  );
}
