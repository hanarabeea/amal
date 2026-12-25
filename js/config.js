// Settings for the invitation. This is the only file you normally need to edit.
window.INVITE_CONFIG = {
  // Paste the Google Apps Script web-app URL here (see backend/README.md).
  // While this is empty, replies and wishes are only saved on the visitor's own device.
  endpoint: "",

  // Ceremony start, Kosovo time (UTC+2 in August).
  weddingDate: "2027-08-14T18:00:00+02:00",

  // Second at which the film reaches its final view and the page takes over.
  filmEnd: 15.85,

  // Largest party one reply may register.
  maxGuests: 10,
};
