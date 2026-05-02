export function bookingCancellationCaptainMail(
  bookingId: string,
  tripTitle: string,
  tripDate: string[],
  customerName: string,
  customerEmail: string,
  cancellationDate: string,
): string {
  return `
    <!DOCTYPE html>
    <html lang="en">
    <head>
      <meta charset="UTF-8">
      <meta name="viewport" content="width=device-width, initial-scale=1.0">
      <title>Booking Cancellation - Fishing Tripper</title>
      <style>
        body {
          margin: 0;
          padding: 0;
          font-family: Arial, sans-serif;
          background-color: #f8f9fa;
          line-height: 1.6;
        }
        .container {
          max-width: 600px;
          margin: 0 auto;
          background-color: #ffffff;
        }
        .header {
          padding: 0px 20px;
          text-align: center;
        }
        .logo {
          height: 150px;
          width: auto;
          margin-bottom: 10px;
        }
        .header-title {
          color: #ffffff;
          font-size: 24px;
          font-weight: bold;
          margin: 0;
        }
        .header-subtitle {
          color: #ffffff;
          font-size: 14px;
          margin: 5px 0 0 0;
          opacity: 0.9;
        }
        .content {
          padding: 40px 30px;
        }
        .alert-box {
          background-color: #fff3cd;
          border: 1px solid #ffeaa7;
          border-radius: 8px;
          padding: 20px;
          margin-bottom: 30px;
          text-align: center;
        }
        .alert-title {
          color: #856404;
          font-size: 18px;
          font-weight: bold;
          margin: 0 0 10px 0;
        }
        .alert-message {
          color: #856404;
          margin: 0;
        }
        .section-title {
          color: #FF9500;
          font-size: 18px;
          font-weight: bold;
          margin: 30px 0 15px 0;
          border-bottom: 2px solid #FF9500;
          padding-bottom: 5px;
        }
        .info-row {
          display: flex;
          justify-content: space-between;
          padding: 12px 0;
          border-bottom: 1px solid #e9ecef;
        }
        .info-label {
          font-weight: bold;
          color: #495057;
        }
        .info-value {
          color: #6c757d;
          text-align: right;
        }
        .footer {
          background-color: #f8f9fa;
          padding: 20px 30px;
          text-align: center;
          border-top: 1px solid #e9ecef;
        }
        .footer-text {
          color: #6c757d;
          font-size: 14px;
          margin: 0;
        }
      </style>
    </head>
    <body>
      <div class="container">
        <div class="header">
          <img src="https://res.cloudinary.com/dp73fgjub/image/upload/v1759903295/cd9fd8629144cf90a194585b23cc5f92a899a445_ro9p4j.png" alt="Fishing Tripper Logo" class="logo">
        </div>
        
        <div class="content">
          <div class="alert-box">
            <h2 class="alert-title">Booking Cancelled</h2>
            <p class="alert-message">A customer has cancelled their booking for your trip.</p>
          </div>
          
          <h3 class="section-title">Booking Details</h3>
          <div class="info-row">
            <span class="info-label">Booking ID:</span>
            <span class="info-value">${bookingId}</span>
          </div>
          <div class="info-row">
            <span class="info-label">Trip:</span>
            <span class="info-value">${tripTitle}</span>
          </div>
          <div class="info-row">
            <span class="info-label">Trip Date:</span>
            ${tripDate.map(date => `<span class="info-value">${date}</span>`).join(', ')}
          </div>
          
          <h3 class="section-title">Customer Information</h3>
          <div class="info-row">
            <span class="info-label">Name:</span>
            <span class="info-value">${customerName}</span>
          </div>
          <div class="info-row">
            <span class="info-label">Email:</span>
            <span class="info-value">${customerEmail}</span>
          </div>
          <div class="info-row">
            <span class="info-label">Cancelled On:</span>
            <span class="info-value">${cancellationDate}</span>
          </div>
        </div>
        
        <div class="footer">
          <p class="footer-text">This is an automated notification from Fishing Tripper</p>
        </div>
      </div>
    </body>
    </html>
  `;
}
