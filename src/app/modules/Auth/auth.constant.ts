import { back_endBaseUrl, front_endBaseUrl } from '../../utils/baseUrl';

export const getPasswordResetEmailBody = (
  resetPasswordLink: string,
  recipientName = 'User',
) => {
  return `
    <!DOCTYPE html>
    <html>
    <head>
      <style>
        body {
          font-family: Arial, sans-serif;
          line-height: 1.6;
          color: #333;
          max-width: 600px;
          margin: 0 auto;
          padding: 20px;
        }
        .header {
          color: #2c3e50;
          font-size: 24px;
          margin-bottom: 20px;
        }
        .content {
          margin-bottom: 30px;
        }
        .button {
          display: inline-block;
          padding: 12px 24px;
          background-color: #3498db;
          color: white;
          text-decoration: none;
          border-radius: 4px;
          font-weight: bold;
          margin: 20px 0;
        }
        .footer {
          font-size: 12px;
          color: #7f8c8d;
          margin-top: 30px;
          border-top: 1px solid #eee;
          padding-top: 10px;
        }
      </style>
    </head>
    <body>
      <div class="header">Password Reset Request</div>
      <div class="content">
        <p>Hello ${recipientName},</p>
        <p>We received a request to reset your password. Click the button below to set a new password:</p>
        <a href="${resetPasswordLink}" class="button">Reset Password</a>
        <p>If you didn't request this password reset, please ignore this email or contact support if you have questions.</p>
        <p>This password reset link will expire in 10 minutes.</p>
      </div>
      <div class="content">
        <p>If the button doesn't work, copy and paste this link into your browser:</p>
        <p>${resetPasswordLink}</p>
      </div>
      <div class="footer">
        <p>If you're having trouble, please contact our support team.</p>
        <p>© ${new Date().getFullYear()} Your Company Name. All rights reserved.</p>
      </div>
    </body>
    </html>
  `;
};

export const invalidLink = () => {
  return `
      <!DOCTYPE html>
      <html>
      <head>
        <title>Token Error</title>
        <style>
          body { font-family: Arial; text-align: center; padding: 50px; background: #f8d7da; color: #721c24; }
          .box { background: white; padding: 30px; border-radius: 10px; display: inline-block; }
        </style>
      </head>
      <body>
        <div class="box">
          <h1>Invalid or Expired Link</h1>
          <p>Your reset password link is no longer valid. It may have expired or already been used.</p>
          <p>Please try resetting your password again from the login page.</p>
        </div>
      </body>
      </html>
    `;
};

export const resetPasswordForm = (user: any, token: string) => {
  return `<!DOCTYPE html>
<html lang="en">
<head>
  <meta charset="UTF-8" />
  <meta name="viewport" content="width=device-width, initial-scale=1.0" />
  <title>Forgot Password - Fishing Tripper</title>
  <link href="https://fonts.googleapis.com/css2?family=Nunito&display=swap" rel="stylesheet">
  <style>
    body {
      font-family: 'Nunito', sans-serif;
      background-color: #f5f8fa;
      display: flex;
      justify-content: center;
      align-items: center;
      height: 100vh;
      margin: 0;
      color: #333;
    }

    .form-container {
      background-color: #ffffff;
      padding: 40px;
      border-radius: 8px;
      width: 380px;
      box-shadow: 0 2px 10px rgba(0,0,0,0.05);
    }

    .form-header {
      text-align: center;
      margin-bottom: 30px;
    }

    .form-header h1 {
      color: #2c3e50;
      font-size: 24px;
      margin-bottom: 5px;
    }

    .form-header p {
      color: #7f8c8d;
      font-size: 14px;
      margin-top: 0;
    }

    .form-header a {
      color: #3498db;
      text-decoration: none;
    }

    .divider {
      border-top: 1px solid #e0e0e0;
      margin: 20px 0;
    }

    .input-group {
      margin-bottom: 20px;
    }

    .input-group label {
      display: block;
      margin-bottom: 8px;
      font-size: 14px;
      color: #2c3e50;
      font-weight: 600;
    }

    .input-group input {
      width: 100%;
      padding: 12px 15px;
      border: 1px solid #ddd;
      border-radius: 6px;
      font-size: 14px;
      box-sizing: border-box;
    }

    .input-group input:focus {
      outline: none;
      border-color: #3498db;
    }

    .options {
      display: flex;
      justify-content: space-between;
      align-items: center;
      margin-bottom: 25px;
      font-size: 14px;
    }

    .remember-me {
      display: flex;
      align-items: center;
    }

    .remember-me input {
      margin-right: 8px;
    }

    .forgot-password {
      color: #3498db;
      text-decoration: none;
    }

    .submit-btn {
      width: 100%;
      padding: 14px;
      background-color: #3498db;
      color: white;
      border: none;
      border-radius: 6px;
      font-size: 16px;
      font-weight: 600;
      cursor: pointer;
      transition: background-color 0.2s;
    }

    .submit-btn:hover {
      background-color: #2980b9;
    }

    .footer {
      text-align: center;
      margin-top: 20px;
      font-size: 14px;
      color: #7f8c8d;
    }

    .footer a {
      color: #3498db;
      text-decoration: none;
      font-weight: 600;
    }

    /* Modal styles */
    .modal-overlay {
      position: fixed;
      top: 0;
      left: 0;
      right: 0;
      bottom: 0;
      background: rgba(0, 0, 0, 0.5);
      display: none;
      align-items: center;
      justify-content: center;
      z-index: 999;
    }

    .modal {
      background: white;
      border-radius: 8px;
      padding: 25px 30px;
      max-width: 400px;
      width: 90%;
      text-align: center;
      box-shadow: 0 4px 15px rgba(0,0,0,0.1);
    }

    .modal h3 {
      margin-bottom: 10px;
      color: #2c3e50;
    }

    .modal p {
      color: #7f8c8d;
      margin-bottom: 20px;
    }

    .modal button {
      background-color: #3498db;
      color: white;
      border: none;
      padding: 10px 20px;
      border-radius: 6px;
      font-size: 14px;
      cursor: pointer;
    }

    .modal button:hover {
      background-color: #2980b9;
    }
  </style>
</head>
<body>
  <div class="form-container">
    <div class="form-header">
      <h1>Fishing Tripper</h1>
      <p>Reset your password</p>
    </div>
    
    <div class="divider"></div>
    
    <form id="resetPasswordForm">
      <div class="input-group">
        <label for="new-password">New Password</label>
        <input type="password" id="new-password" name="newPassword" placeholder="Enter your new password..." required />
      </div>
      <div class="input-group">
        <label for="confirm-password">Confirm Password</label>
        <input type="password" id="confirm-password" name="confirmPassword" placeholder="Confirm your new password..." required />
      </div>
      
      <button type="submit" class="submit-btn">Reset Password</button>
    </form>

    <div class="footer">
      Remember your password? <a href="${front_endBaseUrl}/login">Log in</a>
    </div>
  </div>

  <!-- Modal -->
  <div id="modalOverlay" class="modal-overlay">
    <div class="modal">
      <h3 id="modalTitle">Title</h3>
      <p id="modalMessage">Message</p>
      <button id="modalCloseBtn">OK</button>
    </div>
  </div>

  <script>
    const showModal = (title, message, redirect = false) => {
      document.getElementById('modalTitle').innerText = title;
      document.getElementById('modalMessage').innerText = message;
      const modalOverlay = document.getElementById('modalOverlay');
      modalOverlay.style.display = 'flex';

      const closeBtn = document.getElementById('modalCloseBtn');
      closeBtn.onclick = () => {
        modalOverlay.style.display = 'none';
        if (redirect) {
          window.location.href = '${front_endBaseUrl}';
        }
      };
    };

    document.addEventListener('DOMContentLoaded', function () {
      document.getElementById('resetPasswordForm').addEventListener('submit', async function (e) {
        e.preventDefault();

        const newPassword = document.getElementById('new-password').value;
        const confirmPassword = document.getElementById('confirm-password').value;

        if (newPassword !== confirmPassword) {
          showModal('Validation Error', 'Passwords do not match.');
          return;
        }

        try {
          const response = await fetch('${back_endBaseUrl}/api/v1/auth/reset-password', {
            method: 'POST',
            headers: {
              'Content-Type': 'application/json',
            },
            body: JSON.stringify({
              password: newPassword,
              email: "${user.email}",
              token: '${token}'
            }),
          });

          const result = await response.json();

          if (response.ok) {
            showModal('Success', 'Password reset successfully!', true);
          } else {
            showModal('Error', result.message || 'Failed to reset password.');
          }
        } catch (error) {
          // console.error('Error:', error);
          showModal('Server Error', 'Something went wrong. Please try again later.');
        }
      });
    });
  </script>
</body>
</html>`;
};

// Usage example:
// const emailBody = getPasswordResetEmailBody(resetPasswordLink, "John Doe");
