type FooterLink = { label: string; href: string; external?: boolean };

/** One segment of the sites line. No href marks the site the reader is on. */
type SiteLineItem = { lead?: string; label: string; href?: string };

type SiteFooterContent = {
  identity: {
    heading: string;
    brand: {
      name: string;
      href: string;
      ariaLabel: string;
      logoSrc: string;
      logoAlt: string;
    };
    description: string;
    license: { label: string; href: string; external: boolean };
  };
  navigation: Array<{ heading: string; links: FooterLink[] }>;
  sites: { ariaLabel: string; items: SiteLineItem[] };
};

export const siteFooter: SiteFooterContent = {
  identity: {
    heading: "Ethotechnics",
    brand: {
      name: "Ethotechnics",
      href: "/",
      ariaLabel: "Ethotechnics home",
      logoSrc: "/favicon.svg",
      logoAlt: "Ethotechnics mark",
    },
    description:
      "Draft standards, record formats, and test instruments for keeping automated decision systems answerable. Written in the open by Kanav Jain.",
    license: {
      label: "Content licensed CC BY-SA 4.0",
      href: "https://creativecommons.org/licenses/by-sa/4.0/",
      external: true,
    },
  },
  // The footer holds what no menu does: who writes this and the ways to
  // reach them. It used to repeat the Browse panel's four sections as well, so
  // every page carried the same twenty links twice, once in the header and
  // once here. The map lives in the header now and nowhere else.
  navigation: [
    {
      heading: "The project",
      links: [
        { label: "About", href: "/about" },
        { label: "Governance", href: "/governance" },
        { label: "The site's own record", href: "/record" },
        {
          label: "Security policy",
          href: "/security/vulnerability-disclosure",
        },
      ],
    },
    {
      heading: "Connect",
      links: [
        {
          label: "Report an error on this site",
          href: "/participate#feedback",
        },
        { label: "Reference API", href: "/api" },
        { label: "RSS feed", href: "/rss.xml" },
        // Not marked external: that adds rel="noreferrer", which hides this site
        // from the repository's traffic referrers.
        {
          label: "GitHub",
          href: "https://github.com/zz-plant/ethotechnics.org",
        },
        // The page says who does the work and that he wrote the framework; a
        // footer label has room for neither, so the link goes there first.
        { label: "Commissioned work", href: "/commissioned-work" },
      ],
    },
  ],
  // One line shared by Kanav Jain's five sites, in the same order on each.
  // This site's own segment carries no link. The links are not marked
  // external, so the other sites keep this one as a referrer.
  sites: {
    ariaLabel: "Kanav Jain's sites",
    items: [
      { label: "Kanav Jain", href: "https://kanav.net" },
      {
        lead: "Essays at ",
        label: "The Crumple Zone",
        href: "https://thecrumple.zone",
      },
      { lead: "Framework at ", label: "Ethotechnics" },
      {
        lead: "Decision record at ",
        label: "NextConsensus",
        href: "https://nextconsensus.com",
      },
      {
        lead: "Physician tools at ",
        label: "Andwise",
        href: "https://joinandwise.com",
      },
      { lead: "About at ", label: "kanav.net", href: "https://kanav.net" },
    ],
  },
};
