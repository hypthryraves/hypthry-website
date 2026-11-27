/*
  HYPTHRY site settings.

  Events, dates, venues, lineups, tiers, prices and sold-out are NOT edited here —
  they come live from the "Events" and "Tiers" tabs of your HYPTHRY Google Sheet.

  SIGNUP_ENDPOINT : the Apps Script Web app URL (also serves the events).
  WHATSAPP_URL    : your WhatsApp channel link.
  INSTAGRAM_URL   : your Instagram profile.
  CONTACT_EMAIL   : for venues, brands and tables.
  FALLBACK        : shown only if the sheet can't be reached (keep roughly in sync, optional).
*/
window.HYPTHRY = {
  SIGNUP_ENDPOINT: 'https://script.google.com/macros/s/AKfycbyi3VwPNUVLgRKbeyIoQKZgeLEwda-9XV2VW57lmB48q1_l4RqEyrXXLw2zi5YelBnW/exec',
  WHATSAPP_URL: 'https://whatsapp.com/channel/0029Vb97F08Au3aHyxXW2Y3g',
  INSTAGRAM_URL: 'https://instagram.com/hypthry',
  CONTACT_EMAIL: 'hypthry@gmail.com',
  FALLBACK: {
    events: [
      { id: 'coffee-rave', status: 'announced', featured: 'yes', drop: 'Drop 001', name: 'Coffee Rave — Vol. 01', format: 'Coffee Rave',
        date: 'Date dropping soon', time: '', venue: 'Venue dropping soon', area: 'Bangalore', lineup: '', tagline: 'Beats · Brews · Daylight',
        info: 'One coffee included · Food available', ticket_url: '',
        tiers: [{ tier: 'Early Bird', price: '₹—', status: 'available' }, { tier: 'General', price: '₹—', status: 'available' }, { tier: 'Table (4)', price: '₹—', status: 'available' }] },
      { id: 'rave-01', status: 'announced', featured: 'no', drop: 'Drop 002', name: 'Rave — Night One', format: 'Rave',
        date: 'Date dropping soon', time: '', venue: 'Secret location', area: 'Bangalore', lineup: '', tagline: 'Location revealed 24h before',
        info: 'Ticket holders get the location 24 hours before', ticket_url: '',
        tiers: [{ tier: 'Early Bird', price: '₹—', status: 'available' }, { tier: 'General', price: '₹—', status: 'available' }, { tier: 'Table (4)', price: '₹—', status: 'available' }] }
    ]
  }
};
