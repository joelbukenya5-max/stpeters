// St. Peter's S.S. Nansana - receives applications into this Google Sheet.
const SECRET = "stpeters-2027-change-me"; // must match FORM_KEY in config.js
const KEYS = ["submittedAt", "atype", "mode", "combo", "surname", "other", "prev", "gender", "dob", "rel", "cit", "pleY", "pleI", "pleS", "pleE", "pleM", "pleSS", "pleSc", "pleA", "uceY", "uceI", "uceS", "uceR", "pn", "po", "pa", "pt", "pr", "pe", "lc1", "lc2", "dist", "kin", "med", "food"];
const HEADERS = ["Submitted", "Application type", "Day/Boarding", "Combination", "Surname", "Other names", "Previous school", "Gender", "Date of birth", "Religion", "Citizenship", "PLE year", "PLE index", "PLE school", "PLE English", "PLE Maths", "PLE SST", "PLE Science", "PLE aggregate", "UCE year", "UCE index", "UCE school", "UCE results", "Parent name", "Parent occupation", "Address", "Telephone", "Residence", "Email", "Village LC1", "Parish LC2", "District", "Next of kin", "Health info", "Food restrictions"];

function doPost(e) {
  const lock = LockService.getScriptLock();
  try {
    lock.waitLock(20000);
    const data = JSON.parse(e.postData.contents);
    if (data.key !== SECRET) return ContentService.createTextOutput("denied");
    const sh = SpreadsheetApp.getActiveSpreadsheet().getSheets()[0];
    if (sh.getLastRow() === 0) {
      sh.getRange(1, 1, sh.getMaxRows(), HEADERS.length).setNumberFormat("@");
      sh.appendRow(HEADERS);
      sh.getRange(1, 1, 1, HEADERS.length).setFontWeight("bold");
      sh.setFrozenRows(1);
    }
    const row = KEYS.map(k => String((data.row && data.row[k]) || "").slice(0, 2000));
    sh.appendRow(row);
    return ContentService.createTextOutput("ok");
  } finally {
    lock.releaseLock();
  }
}
