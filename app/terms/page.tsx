import type { Metadata } from "next";
import Link from "next/link";
import { LegalPage, type LegalSection } from "@/components/legal/legal-page";
import { LEGAL_UPDATED, SUPPORT_EMAIL } from "@/lib/legal";
import { pageMetadata } from "@/lib/seo";

export const metadata: Metadata = pageMetadata({
  path: "/terms",
  title: "Terms of Service",
  description: "The rules for listing a CV on CVplace and for companies that browse, subscribe and unlock CVs.",
});

const SECTIONS: LegalSection[] = [
  {
    id: "about",
    title: "About these terms",
    body: (
      <p>
        CVplace is a service of Prosperis Associates (&quot;Prosperis&quot;, &quot;we&quot;). By creating an account you
        agree to these terms and to our{" "}
        <Link href="/privacy" className="text-primary font-semibold hover:underline">
          Privacy Policy
        </Link>
        . One email address holds one account, as a candidate or as a client, and CVplace accounts are separate from any
        other Prosperis service.
      </p>
    ),
  },
  {
    id: "candidates",
    title: "For candidates",
    body: (
      <ul>
        <li>Listing your CV is free.</li>
        <li>
          Everything you submit must be true and yours to share. Our team reviews every profile before it goes live and
          may ask for changes, with a reason for each.
        </li>
        <li>
          Free-text fields must not contain your name, contact details, links or employers&apos; names, because they
          appear in the anonymised preview.
        </li>
        <li>
          When you submit, you consent to companies that unlock your profile seeing your full CV and contact details.
          You are told which company unlocked you, and you can hide from companies, pause, or delete your profile at any
          time.
        </li>
        <li>We don&apos;t promise interviews or a job, and we don&apos;t charge you a fee if you are hired.</li>
      </ul>
    ),
  },
  {
    id: "clients",
    title: "For companies",
    body: (
      <ul>
        <li>Browsing anonymised profiles is free. Unlocking full CVs and contact details needs an active plan.</li>
        <li>
          A company verifies itself with a code sent to an email on its own domain before it can subscribe. Team members
          can only be invited on that domain, up to the seats in your plan.
        </li>
        <li>
          Each plan gives the company a daily number of unlocks, shared by its team. Unused unlocks expire at 12:00 AM
          West Africa Time (Nigeria) at the end of each day. Unlocking a candidate again costs nothing.
        </li>
        <li>
          Within 14 working days of a plan starting, you can move to a higher plan on the same term by paying the
          difference. The higher plan keeps the original end date.
        </li>
        <li>
          When a plan ends you keep read-only access to CVs you already unlocked, but cannot unlock new ones or send
          messages.
        </li>
        <li>There is no placement fee. You pay only for access.</li>
      </ul>
    ),
  },
  {
    id: "payment",
    title: "Plans and payment",
    body: (
      <>
        <p>
          Plans are priced in naira and sold by the day, week, month, quarter or year, as shown when you choose. You pay
          by bank transfer to the account shown when you subscribe and upload the receipt in the app. Your plan starts
          when our team confirms the payment, which we aim to do within 24 hours. Payments are not confirmed on Sundays,
          so a receipt sent on a Sunday is confirmed from Monday. A payment we can&apos;t match is rejected with a
          reason so you can resend the right receipt.
        </p>
        <p>
          Refunds are granted only for duplicate transfers, where you have paid more than once for the same order. The
          extra payment is sent back by bank transfer within 48 to 72 working hours. Changing your mind or your plan is
          not a ground for a refund. Prices may change; a change applies from your next payment.
        </p>
      </>
    ),
  },
  {
    id: "use",
    title: "Acceptable use",
    body: (
      <>
        <p>Companies use unlocked CVs only to recruit for real roles. You must not:</p>
        <ul>
          <li>share, sell or publish CVs or contact details outside your hiring process;</li>
          <li>scrape, bulk-download or try to identify candidates from anonymised previews;</li>
          <li>contact candidates about anything other than a job, or keep messaging someone who has blocked you;</li>
          <li>share your sign-in or give a seat to someone outside your company.</li>
        </ul>
        <p>
          We watch for unusual unlock, download and message activity. We may suspend a company or account that breaks
          these terms; while suspended, its members cannot sign in or open unlocked CVs. Time lost to a justified
          suspension is not refunded.
        </p>
      </>
    ),
  },
  {
    id: "ending",
    title: "Closing your account",
    body: (
      <p>
        You can delete your account at any time from Settings. A company owner hands ownership to a teammate first. We
        may close an account that breaks these terms. Driving jobs are listed on Hire Drivers: we may close a candidate
        account that is for driving work and send its owner there. What happens to your data when an account closes is
        set out in the{" "}
        <Link href="/privacy#keep" className="text-primary font-semibold hover:underline">
          Privacy Policy
        </Link>
        : in short, receipts and payment records are kept for five years after an account closes, then deleted.
      </p>
    ),
  },
  {
    id: "liability",
    title: "Our responsibility",
    body: (
      <p>
        We review profiles carefully, but candidates write their own CVs and we can&apos;t guarantee everything in them;
        companies should run their own checks before hiring. We provide CVplace as it is and aim to keep it available,
        but don&apos;t promise it will always be uninterrupted. As far as the law allows, our liability to a company is
        limited to what it paid us in the three months before the claim. [Liability terms to be confirmed.]
      </p>
    ),
  },
  {
    id: "law",
    title: "Law and contact",
    body: (
      <p>
        These terms are governed by the laws of the Federal Republic of Nigeria. We may update them and will post the
        new version here with a new date. Questions go to{" "}
        <a href={`mailto:${SUPPORT_EMAIL}`} className="text-primary font-semibold hover:underline">
          {SUPPORT_EMAIL}
        </a>
        .
      </p>
    ),
  },
];

export default function TermsRoute() {
  return (
    <LegalPage
      title="Terms of Service"
      lead="The rules for candidates who list their CV on CVplace and for companies that browse, subscribe and unlock CVs."
      updated={LEGAL_UPDATED}
      sections={SECTIONS}
      sibling={{ href: "/privacy", label: "Privacy Policy" }}
    />
  );
}
