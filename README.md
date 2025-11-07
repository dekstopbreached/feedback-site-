# College Feedback Portal with Google Sheets Integration

This is a comprehensive college feedback portal with a sleek black background that collects student feedback and stores the data in Google Sheets for easy analysis.

## Features

- Clean, modern UI with a college-themed black background
- Comprehensive student feedback form with department-specific fields
- Star rating system for intuitive feedback
- Anonymous submission option
- Reference number generation for tracking feedback
- Responsive design for all devices
- Form validation
- Success message after submission
- Data storage in Google Sheets for easy analysis

## Setup Instructions

### 1. Set up Google Sheets

1. Create a new Google Sheet
2. Name the columns in the first row to match your form fields: 
   - Name
   - Email
   - Student_ID
   - Department
   - Year
   - Feedback_Type
   - Subject
   - Message
   - Suggestions
   - Rating
   - Anonymous
   - Follow_Up
   - Timestamp
   - Reference_Number

### 2. Set up Google Apps Script

1. In your Google Sheet, go to Extensions > Apps Script
2. Replace the code in the script editor with the following:

```javascript
const sheetName = 'Sheet1';
const scriptProp = PropertiesService.getScriptProperties();

function initialSetup() {
  const activeSpreadsheet = SpreadsheetApp.getActiveSpreadsheet();
  scriptProp.setProperty('key', activeSpreadsheet.getId());
}

function doPost(e) {
  const lock = LockService.getScriptLock();
  lock.tryLock(10000);
  
  try {
    const doc = SpreadsheetApp.openById(scriptProp.getProperty('key'));
    const sheet = doc.getSheetByName(sheetName);
    
    const headers = sheet.getRange(1, 1, 1, sheet.getLastColumn()).getValues()[0];
    const nextRow = sheet.getLastRow() + 1;
    
    const newRow = headers.map(function(header) {
      return header === 'Timestamp' ? new Date() : e.parameter[header];
    });
    
    sheet.getRange(nextRow, 1, 1, newRow.length).setValues([newRow]);
    
    return ContentService
      .createTextOutput(JSON.stringify({ 'result': 'success', 'row': nextRow }))
      .setMimeType(ContentService.MimeType.JSON);
  }
  
  catch (e) {
    return ContentService
      .createTextOutput(JSON.stringify({ 'result': 'error', 'error': e }))
      .setMimeType(ContentService.MimeType.JSON);
  }
  
  finally {
    lock.releaseLock();
  }
}
```

3. Run the `initialSetup` function once by selecting it from the dropdown menu and clicking the Run button
4. Deploy the script as a web app:
   - Click on Deploy > New deployment
   - Select type: Web app
   - Set "Who has access" to "Anyone"
   - Click Deploy
   - Copy the web app URL

### 3. Update the script.js file

Replace the placeholder URL in script.js with your actual Google Apps Script web app URL:

```javascript
const scriptURL = 'https://script.google.com/macros/s/YOUR_SCRIPT_ID_HERE/exec';
```

Replace `YOUR_SCRIPT_ID_HERE` with the ID from the URL you copied in the previous step.

## Usage

Open the index.html file in a web browser to use the feedback form. When users submit the form, the data will be sent to your Google Sheet and a success message will be displayed.