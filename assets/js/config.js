/*
  HYPTHRY site settings.

  Events, dates, venues, lineups, tiers, prices and sold-out are NOT edited here —
  they come live from the "Events" and "Tiers" tabs of your HYPTHRY Google Sheet.

  SIGNUP_ENDPOINT : the Apps Script Web app URL (also serves the events).
  WHATSAPP_URL    : your WhatsApp channel link.
  INSTAGRAM_URL   : your Instagram profile.
  CONTACT_EMAIL   : for venues, brands and tables.
  DM_URL          : where "DM to book" goes when an event is on sale but has no ticket_url.
  SITE_CSV_URL    : the published link of the sheet's "Site" tab (File → Share → Publish to web → Site → .csv).
                    Leave empty to use the words built into the pages.
  FALLBACK        : shown only if the sheet can't be reached (keep roughly in sync, optional).
*/
window.HYPTHRY = {
  SIGNUP_ENDPOINT: 'https://script.google.com/macros/s/AKfycbyi3VwPNUVLgRKbeyIoQKZgeLEwda-9XV2VW57lmB48q1_l4RqEyrXXLw2zi5YelBnW/exec',
  WHATSAPP_URL: 'https://whatsapp.com/channel/0029Vb97F08Au3aHyxXW2Y3g',
  INSTAGRAM_URL: 'https://instagram.com/hypthry',
  CONTACT_EMAIL: 'hypthry@gmail.com',
  DM_URL: 'https://ig.me/m/hypthry',
  SITE_CSV_URL: '',
  /* Recap shown once an event's status is "past". Any of these can be replaced from the sheet by adding the same
     column to the event's row in the Events tab (recap_video, recap_poster, recap_photos, drive_url, recap_note). */
  RECAP_DEFAULTS: {
    afterglow: {
      recap_video: 'assets/video/afterglow-recap.mp4',
      recap_poster: 'assets/img/recap/afterglow-poster.webp',
      recap_photos: 'assets/img/recap/afterglow-1.webp, assets/img/recap/afterglow-2.webp, assets/img/recap/afterglow-3.webp, assets/img/recap/afterglow-4.webp, assets/img/recap/afterglow-5.webp, assets/img/recap/afterglow-6.webp',
      recap_note: "The music stopped. The glow didn't.",
      drive_url: ''
    }
  },
  FALLBACK: {
    events: [
      { id: 'afterglow', status: 'past', featured: 'yes', drop: 'Chapter 01', name: 'Afterglow', format: 'Rave',
        date: 'Sat 19 Dec', time: '6:00 – 8:30 PM', venue: 'FUKU Coffee', area: 'Kammanahalli, Bengaluru', lineup: '', tagline: 'Larp for Life.',
        info: 'House + R&B · Open to all ages', ticket_url: '',
        tiers: [{ tier: 'Solo', price: '₹300', status: 'available' }, { tier: 'Couple', price: '₹550', status: 'available' }] }
    ]
  }
};
