import { AnalysisResult } from '../types';

/**
 * ==========================================
 *  GOOGLE APPS SCRIPT SETUP INSTRUCTIONS
 * ==========================================
 * 
 * 1. Create a new Google Sheet.
 * 2. Go to Extensions > Apps Script.
 * 3. Delete existing code and paste the following code:
 * 
 *    function doPost(e) {
 *      var lock = LockService.getScriptLock();
 *      lock.tryLock(10000);
 *      
 *      try {
 *        var doc = SpreadsheetApp.getActiveSpreadsheet();
 *        var sheet = doc.getActiveSheet();
 *        
 *        var headers = ["Timestamp", "ID", "Status", "Confidence", "Reasoning", "Action", "Image URL"];
 *        if (sheet.getLastRow() === 0) {
 *           sheet.getRange(1, 1, 1, headers.length).setValues([headers]);
 *        }
 *        
 *        var data = JSON.parse(e.postData.contents);
 *        var timestamp = new Date();
 *        
 *        // Handle Image Upload (Optional - requires folder ID)
 *        // var folderId = "YOUR_FOLDER_ID_HERE"; 
 *        // var imageUrl = "";
 *        // if (data.image && folderId !== "YOUR_FOLDER_ID_HERE") {
 *        //   var imageBlob = Utilities.newBlob(Utilities.base64Decode(data.image.split(',')[1]), data.mimeType, "insulator_" + data.id);
 *        //   var file = DriveApp.getFolderById(folderId).createFile(imageBlob);
 *        //   file.setSharing(DriveApp.Access.ANYONE_WITH_LINK, DriveApp.Permission.VIEW);
 *        //   imageUrl = file.getUrl();
 *        // }
 *        
 *        var row = [
 *          timestamp,
 *          data.id,
 *          data.status,
 *          data.confidenceScore + "%",
 *          data.reasoning,
 *          data.maintenanceAction,
 *          data.image ? "Image Data Sent" : "No Image" // Or imageUrl if implemented
 *        ];
 *        
 *        sheet.appendRow(row);
 *        
 *        return ContentService.createTextOutput(JSON.stringify({ "result": "success" }))
 *          .setMimeType(ContentService.MimeType.JSON);
 *      } catch (e) {
 *        return ContentService.createTextOutput(JSON.stringify({ "result": "error", "error": e }))
 *          .setMimeType(ContentService.MimeType.JSON);
 *      } finally {
 *        lock.releaseLock();
 *      }
 *    }
 * 
 * 4. Click "Deploy" > "New deployment".
 * 5. Select type: "Web app".
 * 6. Set "Execute as": "Me".
 * 7. Set "Who has access": "Anyone". (Important for client-side access)
 * 8. Click "Deploy" and Copy the "Web app URL".
 * 9. Paste the URL below in SHEET_API_URL variable.
 */

// REPLACE THIS WITH YOUR DEPLOYED WEB APP URL
const SHEET_API_URL = process.env.SHEET_API_URL || '';

export interface SheetData extends AnalysisResult {
  id: string;
  imageUrl?: string; // Base64 string
}

export const saveToGoogleSheet = async (data: SheetData): Promise<boolean> => {
  if (!SHEET_API_URL) {
    console.warn("Google Sheet API URL is not configured.");
    // Simulate success for demo purposes if no URL is provided
    await new Promise(resolve => setTimeout(resolve, 1000)); 
    return true;
  }

  try {
    // We send a POST request with no-cors to avoid CORS preflight issues with GAS
    // Note: with 'no-cors', we can't read the response, but the data is sent.
    // However, GAS Web App usually supports CORS if we use the redirect method correctly.
    // For standard fetch, standard Content-Type text/plain is often used to bypass strict CORS checks on some browsers for simple POSTs
    
    const response = await fetch(SHEET_API_URL, {
      method: 'POST',
      mode: 'no-cors', // Important for simple GAS integration without complex proxy
      headers: {
        'Content-Type': 'text/plain', // Avoids preflight
      },
      body: JSON.stringify({
        ...data,
        // Optional: truncate image if too large or implement Drive upload in GAS
        // image: data.imageUrl 
      })
    });

    return true;
  } catch (error) {
    console.error("Error saving to sheet:", error);
    return false;
  }
};