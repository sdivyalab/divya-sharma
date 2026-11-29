/* ============================================================
   SITE CONFIG — edit this one file to connect your Google Sheet
   ============================================================

   After you deploy apps-script.gs (see the setup steps inside it),
   paste the Web app URL below, between the quotes.
   It should look like:
   https://script.google.com/macros/s/AKfy....../exec

   Until this is filled in, the form will tell visitors it isn't
   connected yet instead of silently losing enquiries.
*/

window.CONFIG = {
  ENDPOINT: "https://script.google.com/macros/s/AKfycbyrWcC5k5DbyC4yBEmsc4DtD4Aw1LUIH5jEq1BU_qvdaordEIE0AQI4xqQwQtWYCaUC/exec",
  SHEET_URL: "https://docs.google.com/spreadsheets/d/1I9hr5Og0-AdXYp-KqYDfhVzbcwtgOYRxc0IjoXVLPuY/edit",
  LINKEDIN: "https://www.linkedin.com/in/divya-sharma-6850aa22b/",

  /* ----- Review / feedback funnel (review.html) -----
     REVIEW_URL: your Google "write a review" link. Leave it empty until you
     have a Google Business Profile; the review page then shows a warm thank-you
     instead of a dead button. To get it once your profile is live:
       Google Maps -> your business -> Reviews -> "Get more reviews" -> copy link,
     or use: https://search.google.com/local/writereview?placeid=YOUR_PLACE_ID
     The QR already points to the review page, so you never reprint it. */
  REVIEW_URL: "",
  REVIEW_PAGE_URL: "https://sdivyalab.github.io/divya-sharma/review.html"
};
