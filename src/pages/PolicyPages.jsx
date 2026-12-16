import { Link } from "react-router-dom";
import { contributors } from "../data/contributors";
import { verificationChecklist } from "../data/resources";

const shell = "mx-auto w-[calc(100%-2rem)] max-w-[1400px] py-10 lg:w-[calc(100%-4rem)] max-md:py-7";

function Page({ eyebrow, title, intro, children, note }) {
  return (
    <main className={shell}>
      <header className="mb-7">
        <p className="mb-2 text-xs font-extrabold uppercase tracking-[.18em] text-[#079da7]">{eyebrow}</p>
        <h1 className="text-left text-3xl font-extrabold text-[#123c8c] md:text-4xl">{title}</h1>
        {intro && <p className="mt-2 max-w-3xl text-sm leading-6 text-[#52647a] sm:text-base">{intro}</p>}
      </header>
      <div className="max-w-4xl rounded-xl border border-[#e5edf0] p-7 text-base leading-[1.85] text-[#172a43] max-md:p-5">{children}</div>
      {note && <p className="mt-5 max-w-4xl rounded-lg border border-[#f1e4bd] bg-[#fff9e9] p-4 text-sm text-[#655b43]">{note}</p>}
    </main>
  );
}
const H = ({ children }) => <h2 className="mb-2 mt-6 text-left text-xl font-extrabold text-[#123c8c] first:mt-0">{children}</h2>;
const List = ({ items }) => <ul className="my-2 grid gap-1.5 pl-5" style={{ listStyle: "disc" }}>{items.map((i) => <li key={i}>{i}</li>)}</ul>;
const legal = "Template text – have it reviewed by a qualified lawyer for the countries you serve before launch.";

export function PrivacyPolicyPage() {
  return (
    <Page eyebrow="Trust & transparency" title="Privacy Policy" intro="How Global Health Sphere handles information." note={legal}>
      <H>Information we collect</H>
      <List items={[
        "Newsletter: your email address, only if you subscribe.",
        "Accounts: name, email address, self-declared role and a securely hashed password if you register for the community.",
        "Community posts, comments and votes that you choose to publish.",
        "Approximate country, used only to show health articles relevant to your region (see below).",
        "Usage data through analytics tools such as Google Analytics 4 and Google Search Console, where enabled.",
      ]} />
      <H>Location-based articles</H>
      <p>To show relevant country articles we look up the country linked to your IP address using a third-party lookup service, or your browser time zone if that fails. We store only the resulting country choice in your browser. We never redirect you automatically, and you can change the country at any time from the header or the home page.</p>
      <H>How we use information</H>
      <List items={["Send the newsletter you requested, with an unsubscribe link in every email.", "Run the community and moderate reports.", "Improve content and website performance."]} />
      <H>Your choices</H>
      <p>You can unsubscribe at any time, request access, correction or deletion of your account data through the <Link className="font-bold text-[#123c8c] underline" to="/contact/">Contact</Link> page, and clear stored browser data at any time.</p>
      <H>Health information</H>
      <p>Please do not post personal medical records or identifying health details in public community areas.</p>
      <p className="mt-3">See also our <Link className="font-bold text-[#123c8c] underline" to="/cookie-policy/">Cookie Policy</Link>.</p>
    </Page>
  );
}

export function CookiePolicyPage() {
  return (
    <Page eyebrow="Trust & transparency" title="Cookie Policy" intro="What is stored in your browser." note={legal}>
      <H>Essential storage</H>
      <p>We store your chosen country and, if you log in, a sign-in token in your browser's local storage so the site remembers you.</p>
      <H>Analytics</H>
      <p>Where enabled, analytics tools set cookies to measure traffic and improve content. Configure consent in line with the laws that apply to your visitors.</p>
      <H>Managing cookies</H>
      <p>You can block or delete cookies and site data in your browser settings. Some features, such as staying logged in, may stop working.</p>
    </Page>
  );
}

export function TermsPage() {
  return (
    <Page eyebrow="Trust & transparency" title="Terms and Conditions" intro="Rules for using the website and community." note={legal}>
      <H>General information only</H>
      <p>Content is provided for education and awareness. It is not medical advice, diagnosis or treatment. See the <Link className="font-bold text-[#123c8c] underline" to="/medical-disclaimer/">Medical Disclaimer</Link>.</p>
      <H>Community rules</H>
      <List items={[
        "Be respectful. Harassment, hate speech and spam are removed.",
        "Do not give personal diagnosis, prescribing or treatment instructions.",
        "Do not promote miracle cures, products or guaranteed outcomes.",
        "Do not share your own or other people's personal or medical details.",
        "Disclose any commercial relationship when you recommend a product, service or institution.",
        "Posts may be hidden or removed and accounts suspended if these rules are broken.",
      ]} />
      <H>Opinions</H>
      <p>Posts and expert opinions express the views of their authors only. A “Verified” label means we checked the author's credentials; it does not mean we endorse every statement.</p>
      <H>Sponsored content</H>
      <p>Sponsored or partnership content is clearly labelled and does not influence medical conclusions or editorial independence.</p>
      <H>Changes</H>
      <p>We may update these terms. Continued use means you accept the updated terms.</p>
    </Page>
  );
}

export function MedicalReviewPolicyPage() {
  return (
    <Page eyebrow="Trust & transparency" title="Medical Review Policy" intro="How articles are checked before and after publication.">
      <H>Editorial workflow</H>
      <List items={["Draft", "Fact-check", "Medical review", "SEO review", "Publish", "Update"]} />
      <H>Standards</H>
      <List items={[
        "Medical claims are based on recognised clinical guidelines, government health agencies and peer-reviewed research.",
        "Evidence, uncertainty, expert interpretation and opinion are clearly separated.",
        "Each article shows publication date, last-reviewed date, author and medical reviewer details where required.",
        "We avoid miracle-cure claims, sensational headlines, unsupported statistics and guaranteed outcomes.",
        "We do not provide personalised diagnosis, prescribing or treatment instructions.",
        "Sponsored content is labelled and commercial relationships are disclosed.",
      ]} />
      <H>Corrections</H>
      <p>If you spot an error, contact us through the <Link className="font-bold text-[#123c8c] underline" to="/contact/">Contact</Link> page. High-impact clinical content is reviewed again when guidance changes.</p>
      <p className="mt-3"><Link className="font-bold text-[#123c8c] underline" to="/editorial-policy/">Read the Editorial Policy →</Link></p>
    </Page>
  );
}

export function WriteForUsPage() {
  return (
    <Page eyebrow="Contributors" title="Write for Us / Contributor Guidelines" intro="Healthcare professionals and researchers can contribute to The Global Health Expert Desk.">
      <H>What we publish</H>
      <List items={["Doctor's Opinion", "Ask the Expert", "Medical Conversations (interviews)", "Research Explained", "Global Health Debate"]} />
      <H>Before we publish</H>
      <List items={verificationChecklist} />
      <H>Writing guidelines</H>
      <List items={[
        "Use plain language and a clear structure with logical headings.",
        "Cite authoritative, current medical and government sources.",
        "Typical standard article length is about 1,000–1,600 words; follow topic complexity.",
        "Clearly separate evidence from your own opinion.",
        "No personalised medical advice and no promotion of products or institutions without disclosure.",
      ]} />
      <p className="mt-5"><Link to="/contact/" className="inline-block rounded-lg bg-[#123c8c] px-6 py-2.5 text-sm font-extrabold text-white transition hover:bg-[#079da7]">Contact the editorial team</Link></p>
    </Page>
  );
}

export function ContributorsPage() {
  return (
    <main className={shell}>
      <header className="mb-7">
        <p className="mb-2 text-xs font-extrabold uppercase tracking-[.18em] text-[#079da7]">The Global Health Expert Desk</p>
        <h1 className="text-left text-3xl font-extrabold text-[#123c8c] md:text-4xl">Meet Our Contributors</h1>
        <p className="mt-2 max-w-3xl text-sm leading-6 text-[#52647a] sm:text-base">Verified healthcare professionals who write for or review content on Global Health Sphere.</p>
      </header>
      {contributors.length ? (
        <div className="grid grid-cols-3 gap-5 max-lg:grid-cols-2 max-sm:grid-cols-1">
          {contributors.map((person) => (
            <article key={person.name} className="rounded-2xl border border-[#e4edf0] bg-white p-5 shadow-sm">
              <h3 className="text-left text-lg font-extrabold text-[#1a2b43]">{person.name}</h3>
              <p className="text-sm font-bold text-[#079da7]">{person.specialty}{person.country ? ` · ${person.country}` : ""}</p>
              {person.affiliation && <p className="mt-1 text-sm text-[#34445d]">{person.affiliation}</p>}
              {person.bio && <p className="mt-2 text-sm leading-6 text-[#172a43]">{person.bio}</p>}
            </article>
          ))}
        </div>
      ) : (
        <div className="rounded-xl border border-dashed border-[#cbd9df] p-10 text-center text-[#34445d]">
          <h3>Contributor profiles are published after verification</h3>
          <p>We confirm qualifications, registration and written consent before any profile goes live.</p>
          <Link className="font-bold text-[#079da7]" to="/write-for-us/">Become a contributor →</Link>
        </div>
      )}
    </main>
  );
}
