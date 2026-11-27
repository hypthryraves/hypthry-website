/*
  HYPTHRY site settings — edit this file, nothing else, for day-to-day changes.

  SIGNUP_ENDPOINT : the Web App URL from your Google Apps Script (see README).
                    Leave '' until it is set up; the form will say sign-ups aren't connected yet.
  WHATSAPP_URL    : your WhatsApp channel link (https://whatsapp.com/channel/...).
  INSTAGRAM_URL   : your Instagram profile.
  CONTACT_EMAIL   : where venues, brands and table requests should go.
  TICKETS         : one entry per event page. Put the ticketing link in `url` when you have one.
                    While `url` is '', the button says "Get early access" and takes people to the sign-up form.
*/
window.HYPTHRY = {
  SIGNUP_ENDPOINT: 'https://script.google.com/macros/s/AKfycbyi3VwPNUVLgRKbeyIoQKZgeLEwda-9XV2VW57lmB48q1_l4RqEyrXXLw2zi5YelBnW/exec',
  WHATSAPP_URL: 'https://whatsapp.com/channel/0029Vb97F08Au3aHyxXW2Y3g',
  INSTAGRAM_URL: 'https://instagram.com/hypthry',
  CONTACT_EMAIL: 'hypthry@gmail.com',
  TICKETS: {
    'coffee-rave': {
      url: '',
      tiers: [
        { id: 'early', label: 'Early Bird', price: '₹—' },
        { id: 'general', label: 'General', price: '₹—' },
        { id: 'table', label: 'Table (4)', price: '₹—' }
      ]
    },
    'rave': {
      url: '',
      tiers: [
        { id: 'early', label: 'Early Bird', price: '₹—' },
        { id: 'general', label: 'General', price: '₹—' },
        { id: 'table', label: 'Table (4)', price: '₹—' }
      ]
    }
  }
};
