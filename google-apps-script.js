// ================================================================
//  Google Apps Script — Portfolio Contact Form → Google Sheets
//  UPDATED: reads FormData fields (e.parameter) instead of JSON
//
//  IMPORTANT: After pasting this, you MUST create a NEW deployment.
//  Deploy → New deployment → Web app → Me → Anyone → Deploy
//  Then copy the new URL into script.js
// ================================================================

var SHEET_NAME = 'Submissions';

function doPost(e) {
  try {
    var ss    = SpreadsheetApp.getActiveSpreadsheet();
    var sheet = ss.getSheetByName(SHEET_NAME);

    // Auto-create sheet with header row if it doesn't exist
    if (!sheet) {
      sheet = ss.insertSheet(SHEET_NAME);
      var headers = ['Timestamp', 'First Name', 'Last Name', 'Email', 'Subject', 'Message'];
      sheet.appendRow(headers);

      // Style header row
      var headerRange = sheet.getRange(1, 1, 1, headers.length);
      headerRange.setFontWeight('bold');
      headerRange.setBackground('#2d5be3');
      headerRange.setFontColor('#ffffff');
      sheet.setFrozenRows(1);

      // Set column widths
      sheet.setColumnWidth(1, 160);
      sheet.setColumnWidth(2, 120);
      sheet.setColumnWidth(3, 120);
      sheet.setColumnWidth(4, 200);
      sheet.setColumnWidth(5, 200);
      sheet.setColumnWidth(6, 350);
    }

    // -------------------------------------------------------
    // Read FormData fields from e.parameter
    // This is how Google Apps Script receives FormData posts
    // -------------------------------------------------------
    var firstName   = e.parameter.firstName   || '';
    var lastName    = e.parameter.lastName    || '';
    var email       = e.parameter.email       || '';
    var subject     = e.parameter.subject     || '';
    var message     = e.parameter.message     || '';
    var submittedAt = e.parameter.submittedAt || new Date().toLocaleString();

    // Append the new submission as a row
    sheet.appendRow([submittedAt, firstName, lastName, email, subject, message]);

    // Optional email notification — uncomment and set your email
    /*
    MailApp.sendEmail({
      to      : 'your@email.com',
      subject : 'New contact: ' + subject,
      body    : 'From: ' + firstName + ' ' + lastName + '\nEmail: ' + email + '\n\n' + message
    });
    */

    return ContentService
      .createTextOutput(JSON.stringify({ status: 'success' }))
      .setMimeType(ContentService.MimeType.JSON);

  } catch (err) {
    return ContentService
      .createTextOutput(JSON.stringify({ status: 'error', message: err.toString() }))
      .setMimeType(ContentService.MimeType.JSON);
  }
}

// Test this function manually in the Apps Script editor
// before deploying to verify rows appear in the sheet
function testSubmission() {
  var mockEvent = {
    parameter: {
      firstName  : 'Test',
      lastName   : 'User',
      email      : 'test@example.com',
      subject    : 'Test submission',
      message    : 'This is a test message.',
      submittedAt: new Date().toLocaleString()
    }
  };
  var result = doPost(mockEvent);
  Logger.log(result.getContent());
}
