export const emailBodyOfBookingCancellation = (
  user: any,
  bookingId: string,
  refundAmount: number,
  refundCurrency = 'USD',
): string => {
  return `
  <!DOCTYPE html>
  <html>
    <head>
      <meta charset="UTF-8" />
      <title>Booking Cancellation Confirmation</title>
      <style>
        .header {
          color: white;
          text-align: center;
          padding: 00px 20px;
          border-radius: 8px 8px 0 0;
        }
        .logo {
          height: 150px;
          width: auto;
          margin-bottom: 10px;
        }
        .container {
          max-width: 600px;
          margin: 40px auto;
          background-color: #ffffff;
          border-radius: 8px;
          box-shadow: 0 4px 12px rgba(0, 0, 0, 0.1);
          overflow: hidden;
        }
        .content {
          padding: 30px;
        }
        .alert-box {
          background-color: #fff3cd;
          border: 1px solid #ffeaa7;
          border-radius: 6px;
          padding: 15px;
          margin: 20px 0;
          text-align: center;
        }
        .alert-title {
          color: #856404;
          font-size: 18px;
          font-weight: bold;
          margin: 0;
        }
        .section-title {
          color: #FF9500;
          font-size: 18px;
          font-weight: bold;
          margin: 25px 0 15px 0;
          border-bottom: 2px solid #FF9500;
          padding-bottom: 5px;
        }
        .info-table {
          width: 100%;
          margin: 20px 0;
          border-collapse: collapse;
        }
        .info-table td {
          padding: 12px 0;
          border-bottom: 1px solid #f0f0f0;
        }
        .info-table td:first-child {
          font-weight: bold;
          color: #555;
          width: 40%;
        }
        .refund-highlight {
          background-color: #d4edda;
          border: 1px solid #c3e6cb;
          border-radius: 6px;
          padding: 15px;
          margin: 20px 0;
          color: #155724;
        }
        .footer {
          margin-top: 40px;
          padding-top: 20px;
          border-top: 1px solid #eee;
          font-size: 14px;
          color: #666;
        }
      </style>
    </head>
    <body style="margin: 0; padding: 0; font-family: Arial, sans-serif; background-color: #f9fafb; color: #333;">
      <div class="container">
        <div class="header">
          <img src="https://res.cloudinary.com/dp73fgjub/image/upload/v1759903295/cd9fd8629144cf90a194585b23cc5f92a899a445_ro9p4j.png" alt="Fishing Tripper Logo" class="logo" />
        </div>
        
        <div class="content">
          <div class="alert-box">
            <h2 class="alert-title">Booking Cancellation Confirmed</h2>
          </div>
          
          <p>Hello ${user.firstName || 'Guest'},</p>
          <p>We're sorry to inform you that your fishing trip booking has been successfully cancelled. We understand that plans can change, and we're here to help make the process as smooth as possible.</p>

          <h3 class="section-title">Cancellation Details</h3>
          <table class="info-table">
            <tr>
              <td>Booking ID:</td>
              <td><strong>${bookingId}</strong></td>
            </tr>
            <tr>
              <td>Customer Email:</td>
              <td>${user.email}</td>
            </tr>
            <tr>
              <td>Refund Amount:</td>
              <td><strong>${(refundAmount / 100).toFixed(2)} ${refundCurrency}</strong></td>
            </tr>
          </table>

          <div class="refund-highlight">
            <strong>Refund Processing:</strong> Your refund of <strong>${(refundAmount / 100).toFixed(2)} ${refundCurrency}</strong> has been processed successfully. Please allow 3-5 business days for the amount to reflect in your original payment method.
          </div>

          <p>We hope to see you back on the water soon! If you'd like to book another fishing adventure or have any questions about your cancellation, please don't hesitate to reach out to our support team.</p>

          
        </div>
      </div>
    </body>
  </html>
  `;
};
