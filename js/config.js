/**
 * PageRent — Single-Source Site Configuration
 * Change the brand name, tagline, accent, Ozmo attribution, or plans here
 * and every page updates automatically.
 */
window.SITE_CONFIG = {
  brandName: "PageRent",
  brandMonogram: "P",
  tagline: "Luxury Physical Book Rentals, Delivered to Your Reading Corner.",
  taglineMl: "നിങ്ങളുടെ വായനാമുറിയിലേക്ക് നേരിട്ടെത്തുന്ന ആഡംബര പുസ്തക വാടക സേവനം.",
  description:
    "Curated hardcover and paperback editions delivered in archival linen sleeves. Read calmly, return effortlessly.",
  siteUrl: "https://pagerent.example.com",
  currencySymbol: "₹",
  lateFeePerDay: 25,
  poweredBy: {
    label: "Powered by Ozmo Innovations",
    company: "Ozmo Innovations",
    url: "https://ozmoinnovations.example.com"
  },
  contact: {
    email: "concierge@pagerent.example.com",
    phone: "+91 484 555 0192",
    address: "Studio 14, Heritage Book Arcade, Kochi, Kerala 682001",
    hours: "Mon – Sat · 9:00 AM – 7:30 PM IST"
  },
  social: [
    { name: "Instagram", href: "https://instagram.com", label: "Instagram" },
    { name: "X / Twitter", href: "https://x.com", label: "X" },
    { name: "Goodreads", href: "https://goodreads.com", label: "Goodreads" }
  ],
  plans: [
    {
      id: "basic",
      name: "Basic",
      nameMl: "ബേസിക്",
      monthlyPrice: 399,
      booksAtATime: "1 book at a time",
      booksAtATimeMl: "ഒരേസമയം 1 പുസ്തകം",
      description: "Ideal for mindful weekend readers building a steady ritual.",
      featured: false,
      features: [
        "1 physical book at a time",
        "2 swaps per month",
        "Free doorstep delivery & pickup",
        "Archival cloth book sleeve",
        "Zero late fees with 3-day grace"
      ]
    },
    {
      id: "standard",
      name: "Standard",
      nameMl: "സ്റ്റാൻഡേർഡ്",
      monthlyPrice: 749,
      booksAtATime: "3 books at a time",
      booksAtATimeMl: "ഒരേസമയം 3 പുസ്തകങ്ങൾ",
      description: "Our signature library tier for curious readers and families.",
      featured: true,
      features: [
        "3 physical books at a time",
        "Unlimited monthly swaps",
        "Priority same-day courier",
        "Early access to Collector Hardcovers",
        "Custom bookmark & reading notes"
      ]
    },
    {
      id: "premium",
      name: "Premium",
      nameMl: "പ്രീമിയം",
      monthlyPrice: 1299,
      booksAtATime: "Unlimited books",
      booksAtATimeMl: "പരിധിയില്ലാത്ത പുസ്തകങ്ങൾ",
      description: "A private circulating library with concierge curation.",
      featured: false,
      features: [
        "Unlimited books (up to 6 active)",
        "Express 4-hour metro delivery",
        "Rare & signed editions included",
        "1-on-1 librarian curation monthly",
        "Zero late fees ever"
      ]
    }
  ]
};
