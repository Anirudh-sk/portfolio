/* Structured data for search and answer engines. Everything here is also visible
   on the page. Company projects are left out on purpose. */
import faqs from "./faqs.json";

export const profiles = [
  "https://www.linkedin.com/in/sai-anirudh-415001168/",
  "https://github.com/Anirudh-sk",
  "https://orcid.org/0009-0007-4531-2162",
];

export function schema(site: URL, description: string) {
  const root = site.href;
  const at = (path: string) => new URL(path, site).href;
  const person = { "@id": `${root}#person` };

  return {
    "@context": "https://schema.org",
    "@graph": [
      {
        "@type": "WebSite",
        "@id": `${root}#website`,
        url: root,
        name: "K Sai Anirudh",
        alternateName: ["Sai Anirudh", "K. Sai Anirudh"],
        inLanguage: "en",
        publisher: person,
      },
      {
        "@type": "ProfilePage",
        "@id": `${root}#page`,
        url: root,
        isPartOf: { "@id": `${root}#website` },
        dateModified: "2026-11-30",
        primaryImageOfPage: at("/og.png"),
        mainEntity: person,
      },
      {
        "@type": "Person",
        "@id": `${root}#person`,
        name: "K Sai Anirudh",
        alternateName: ["Sai Anirudh", "K. Sai Anirudh", "Sai Anirudh K"],
        givenName: "Sai Anirudh",
        familyName: "K",
        description,
        url: root,
        image: at("/media/anirudh.webp"),
        jobTitle: "Technical Product Manager",
        address: { "@type": "PostalAddress", addressLocality: "Chennai", addressCountry: "IN" },
        worksFor: { "@type": "Organization", name: "Aivirex Innovations LLP", url: "https://aivirex.in/", founder: person },
        alumniOf: [
          { "@type": "CollegeOrUniversity", name: "Anna University" },
          { "@type": "CollegeOrUniversity", name: "Chennai Institute of Technology" },
        ],
        knowsAbout: [
          "Product management", "AI agents", "Model Context Protocol", "LLM integration", "Retrieval augmented generation",
          "Machine learning", "Deep learning", "Search engine optimization", "Generative engine optimization", "Answer engine optimization",
        ],
        sameAs: [
          ...profiles,
          "https://booksbyanirudh.netlify.app/",
          "https://www.amazon.in/stores/author/B0DBZK1BNX/about",
        ],
      },
      {
        "@type": "FAQPage",
        "@id": `${root}#faq`,
        isPartOf: { "@id": `${root}#page` },
        mainEntity: faqs.map(({ q, a }) => ({ "@type": "Question", name: q, acceptedAnswer: { "@type": "Answer", text: a } })),
      },
      {
        "@type": "Book",
        name: "Javascript for Babies",
        author: person,
        image: at("/media/book-js.webp"),
        url: "https://amzn.in/d/5yfHSrL",
      },
      {
        "@type": "Book",
        name: "Ctrl + Shift + Frontend",
        author: [person, { "@type": "Person", name: "Hrithika R" }],
        image: at("/media/book-frontend.webp"),
        url: "https://amzn.in/d/g7gK6fJ",
      },
      ...[
        ["A one-line momentum rule as the benchmark for intelligent intraday trading systems: evidence from NIFTY 50", "https://doi.org/10.2139/ssrn.7727020", "2026"],
        ["How Much of a Backtested Strategy's Profit Is Signal? A Robustness Battery on a One-Line Momentum Rule", "https://doi.org/10.2139/ssrn.7719778", "2026"],
        ["Automated Indigenous Plant Recognition and Medicinal Value Extraction System", "https://link.springer.com/chapter/10.1007/978-3-031-69982-5_28", "2024"],
      ].map(([headline, url, year]) => ({ "@type": "ScholarlyArticle", headline, url, datePublished: year, author: person })),
    ],
  };
}
