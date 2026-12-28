import Link from "next/link";
import { ArrowLeft, Shield } from "lucide-react";

const SECTIONS = [
  {
    title: "1. Who can use ShareE",
    body: [
      "ShareE is intended for users aged 18 and above who are university students. It is not directed at children under 18, and we do not knowingly collect their data. If you believe a child has given us information, contact us and we will delete it.",
    ],
  },
  {
    title: "2. Information we collect",
    body: [
      "a) Information you give us: Account details (full name, email address, phone number, and password handled by Firebase Authentication); Student verification details (your enrollment number and verification result — your ID photo is processed on-device and not uploaded or stored on our servers); Ride requests (start point, destination, departure time, and request status); Chat messages sent to your matched buddy; and Reports (reason, details, and chat reference).",
      "b) Information created when you use the app: Matching information (matched buddy's request, name, departure time, and platform fee payment status); Payment records (Razorpay payment ID and time — we do not see or store your card number, UPI PIN, or bank details); Notification token for push notifications; and basic technical data (device model, OS version, crash/error logs).",
      "c) Information we do not collect: We do not collect your precise or background location, contacts, call logs, SMS, or photos other than the one-time ID photo you select during verification, which stays on your device.",
    ],
  },
  {
    title: "3. How we use your information",
    body: [
      "We use your information to create and secure your account, verify that you are a university student and prevent one enrollment number from being used on multiple accounts, match you with buddies on the same route and similar departure time, show your buddy's name and travel time after payment to enable chat, process platform fees and refunds, send service notifications, review reports and keep users safe, and fix bugs or comply with legal obligations.",
      "We do not sell your personal information, and we do not use it for third-party advertising.",
    ],
  },
  {
    title: "4. What other users can see",
    body: [
      "Before both of you have paid, your matched buddy cannot see your name or details beyond what the app reveals for matching. After payment, your matched buddy can see your name, route, and departure time, and can chat with you.",
      "Your phone number, email, enrollment number, and ID photo are not shown to other users. Please do not share sensitive personal information, OTPs, or money requests in chat.",
    ],
  },
  {
    title: "5. Who we share information with",
    body: [
      "We share data only with service providers who help us run ShareE: Google Firebase (Authentication, Cloud Firestore, Cloud Messaging, Cloud Functions), Google ML Kit (on-device ID text recognition), and Razorpay (platform-fee payments and refunds).",
      "We may also disclose information if required by law, court order, or government authority, to protect user or public safety, or in the event of a sale or merger.",
    ],
  },
  {
    title: "6. Where your data is stored",
    body: [
      "Our Firebase database is hosted in Google Cloud's Mumbai (asia-south1) region. Some service providers may process data on servers outside India under their security commitments.",
    ],
  },
  {
    title: "7. How long we keep your data",
    body: [
      "Account and profile data is kept until you delete your account. Ride requests and chat history are kept so you can view them in History and are deleted when you delete your account (chats close 3 hours after the later departure time). Payment records are kept as required by Indian tax and accounting laws, and safety/report records as long as needed to investigate and prevent abuse.",
    ],
  },
  {
    title: "8. Your rights and choices",
    body: [
      "Subject to applicable law (including India's Digital Personal Data Protection Act, 2023), you can access and correct your information, delete your account and data (via the in-app Delete account option or by emailing us), withdraw consent to notifications in your device settings, and complain to us about how your data is handled.",
    ],
  },
  {
    title: "9. Security",
    body: [
      "We use industry-standard protections including encrypted connections (HTTPS/TLS), Firebase Authentication, and access rules. No system is perfectly secure, so please use a strong, unique password.",
    ],
  },
  {
    title: "10. Safety and reporting",
    body: [
      "ShareE connects people who do not know each other. ShareE does not book, provide, or operate any cab, auto, bike, or other transport, and we are not responsible for the journey. Meet in public places, share your trip details with someone you trust, and use the in-app Report button for any concern.",
    ],
  },
  {
    title: "11. Changes to this Policy",
    body: [
      "We may update this Policy from time to time by updating the 'Last updated' date and notifying you in the app for significant changes. Continued use after an update means you accept the new Policy.",
    ],
  },
  {
    title: "12. Contact us",
    body: [
      "DigitalKroft — Email: support@digitalkroft.com — Address: Seawoods, Navi Mumbai, Maharashtra - 400614",
    ],
  },
];

export default function PrivacyPolicyPage() {
  return (
    <div className="min-h-screen bg-page-bg text-ink">
      <div className="max-w-3xl mx-auto px-4 md:px-6 py-8 md:py-12 space-y-6">
        <div className="flex items-center justify-between gap-4">
          <Link
            href="/home/"
            className="inline-flex items-center gap-2 text-sm font-semibold text-grey-text hover:text-ink transition-colors"
          >
            <ArrowLeft className="w-4 h-4" />
            <span>Back to ShareE</span>
          </Link>
          <span className="inline-flex items-center gap-1.5 px-3 py-1 rounded-full bg-surface border border-divider text-xs font-semibold text-lime">
            <Shield className="w-3.5 h-3.5" />
            Privacy Policy
          </span>
        </div>

        <div className="rounded-3xl bg-surface border border-divider p-6 md:p-8 space-y-3">
          <h1 className="text-2xl md:text-3xl font-extrabold text-ink">
            ShareE Privacy Policy
          </h1>
          <p className="text-xs text-grey-text">
            Effective date: 12 November 2026 · Last updated: 12 November 2026
          </p>
          <p className="text-sm text-grey-text leading-relaxed">
            ShareE (&ldquo;ShareE&rdquo;, &ldquo;we&rdquo;, &ldquo;us&rdquo;,
            &ldquo;our&rdquo;) helps university students find a travel buddy
            heading the same way at around the same time. By creating an account
            or using ShareE, you agree to this Policy.
          </p>
          <div className="pt-2 text-xs text-grey-text space-y-0.5">
            <p>
              <span className="text-ink font-semibold">Operator:</span>{" "}
              DigitalKroft
            </p>
            <p>
              <span className="text-ink font-semibold">Address:</span> Seawoods,
              Navi Mumbai, Maharashtra - 400614
            </p>
            <p>
              <span className="text-ink font-semibold">Contact:</span>{" "}
              support@digitalkroft.com
            </p>
          </div>
        </div>

        <div className="space-y-4">
          {SECTIONS.map((sec) => (
            <section
              key={sec.title}
              className="rounded-3xl bg-surface border border-divider p-5 md:p-6 space-y-2.5"
            >
              <h2 className="text-base md:text-lg font-bold text-ink">
                {sec.title}
              </h2>
              {sec.body.map((para, idx) => (
                <p
                  key={idx}
                  className="text-sm text-grey-text leading-relaxed"
                >
                  {para}
                </p>
              ))}
            </section>
          ))}
        </div>
      </div>
    </div>
  );
}
