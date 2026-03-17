const nodemailer = require('nodemailer');

const transporter = nodemailer.createTransport({
  service: 'gmail',
  auth: {
    user: process.env.EMAIL_USER,
    pass: process.env.EMAIL_PASS
  }
});

exports.sendOTP = async (email, otp) => {
  const mailOptions = {
    from: process.env.EMAIL_USER,
    to: email,
    subject: 'MediPredict AI - Login OTP',
    html: `
      <div style="font-family: Arial, sans-serif; padding: 20px; background: linear-gradient(135deg, #0ea5e9 0%, #10b981 100%); color: white;">
        <h1>🏥 MediPredict AI</h1>
        <div style="background: white; color: black; padding: 20px; border-radius: 10px; margin-top: 20px;">
          <h2>Your Login OTP</h2>
          <p>Your One-Time Password (OTP) for login is:</p>
          <h1 style="color: #0ea5e9; font-size: 36px; letter-spacing: 5px;">${otp}</h1>
          <p>This OTP is valid for 10 minutes.</p>
          <p>If you didn't request this, please ignore this email.</p>
        </div>
      </div>
    `
  };

  await transporter.sendMail(mailOptions);
};

exports.sendConsultationNotification = async (doctorEmail, patientName, consultationDetails) => {
  const mailOptions = {
    from: process.env.EMAIL_USER,
    to: doctorEmail,
    subject: 'New Consultation Request - MediPredict AI',
    html: `
      <div style="font-family: Arial, sans-serif; padding: 20px;">
        <h1 style="color: #0ea5e9;">🩺 New Consultation Request</h1>
        <p>Dear Doctor,</p>
        <p>You have received a new consultation request from <strong>${patientName}</strong>.</p>
        <div style="background: #f0f9ff; padding: 15px; border-radius: 10px; margin: 20px 0;">
          <h3>Consultation Details:</h3>
          <p><strong>Patient:</strong> ${patientName}</p>
          <p><strong>Symptoms:</strong> ${consultationDetails.symptoms}</p>
          <p><strong>Date:</strong> ${consultationDetails.date}</p>
          <p><strong>Time:</strong> ${consultationDetails.time}</p>
        </div>
        <p>Please login to your dashboard to view and respond to this consultation.</p>
      </div>
    `
  };

  await transporter.sendMail(mailOptions);
};

exports.sendConsultationUpdate = async (patientEmail, updateMessage) => {
  const mailOptions = {
    from: process.env.EMAIL_USER,
    to: patientEmail,
    subject: 'Consultation Update - MediPredict AI',
    html: `
      <div style="font-family: Arial, sans-serif; padding: 20px;">
        <h1 style="color: #10b981;">📋 Consultation Update</h1>
        <p>Dear Patient,</p>
        <div style="background: #f0fdf4; padding: 15px; border-radius: 10px; margin: 20px 0;">
          <p>${updateMessage}</p>
        </div>
        <p>Login to your dashboard for more details.</p>
      </div>
    `
  };

  await transporter.sendMail(mailOptions);
};

exports.sendAppointmentConfirmation = async (patientEmail, appointmentDetails) => {
  const mailOptions = {
    from: process.env.EMAIL_USER,
    to: patientEmail,
    subject: '✅ Appointment Confirmed - MediPredict AI',
    html: `
      <div style="font-family: Arial, sans-serif; padding: 20px; background: linear-gradient(135deg, #0ea5e9 0%, #10b981 100%); color: white;">
        <h1>🏥 MediPredict AI</h1>
        <div style="background: white; color: black; padding: 20px; border-radius: 10px; margin-top: 20px;">
          <h2 style="color: #10b981;">✅ Appointment Confirmed!</h2>
          <p>Dear ${appointmentDetails.patientName},</p>
          <p>Your appointment has been successfully booked.</p>
          <div style="background: #f0f9ff; padding: 15px; border-radius: 10px; margin: 20px 0;">
            <h3 style="color: #0ea5e9;">📋 Appointment Details:</h3>
            <p><strong>👨‍⚕️ Doctor:</strong> ${appointmentDetails.doctorName}</p>
            <p><strong>🩺 Specialty:</strong> ${appointmentDetails.specialty}</p>
            <p><strong>📅 Date:</strong> ${appointmentDetails.date}</p>
            <p><strong>🕐 Time:</strong> ${appointmentDetails.time}</p>
            <p><strong>💰 Consultation Fee:</strong> ₹${appointmentDetails.fee}</p>
            <p><strong>📝 Reason:</strong> ${appointmentDetails.reason}</p>
          </div>
          <p style="color: #059669; font-weight: bold;">Please arrive 10 minutes before your scheduled time.</p>
          <p>For any changes or cancellations, please contact us.</p>
        </div>
      </div>
    `
  };

  await transporter.sendMail(mailOptions);
};

exports.sendDoctorAppointmentEmail = async (doctorEmail, details) => {
  if (!doctorEmail) return;
  const mail = {
    from: process.env.EMAIL_USER,
    to: doctorEmail,
    subject: '📅 New Appointment - MediPredict AI',
    html: `<div style="font-family:Arial,sans-serif;padding:20px;">
      <h2 style="color:#0ea5e9;">📅 New Patient Appointment</h2>
      <p>Dear Dr. <strong>${details.doctorName}</strong>,</p>
      <p>A new appointment has been booked by <strong>${details.patientName}</strong>.</p>
      <div style="background:#f0f9ff;padding:15px;border-radius:10px;margin:15px 0;">
        <p><strong>👤 Patient:</strong> ${details.patientName}</p>
        <p><strong>📧 Email:</strong> ${details.patientEmail}</p>
        <p><strong>📅 Date:</strong> ${details.date}</p>
        <p><strong>🕐 Time:</strong> ${details.time}</p>
        <p><strong>📝 Reason:</strong> ${details.reason}</p>
        <p><strong>💰 Fee:</strong> ₹${details.fee}</p>
        <p><strong>💳 Payment:</strong> ${details.paymentMethod ? details.paymentMethod.toUpperCase() : 'Pay at Clinic'}</p>
      </div>
      <p>Please login to your dashboard to manage this appointment.</p>
    </div>`
  };
  try { await transporter.sendMail(mail); } catch (e) { console.warn('Doctor email failed:', e.message); }
};

exports.sendLabBookingEmails = async (patientEmail, labEmail, details) => {
  const patientMail = {
    from: process.env.EMAIL_USER, to: patientEmail,
    subject: '🔬 Lab Test Booked - MediPredict AI',
    html: `<div style="font-family:Arial,sans-serif;padding:20px;background:linear-gradient(135deg,#7c3aed,#0ea5e9);">
      <h1 style="color:#fff;">🏥 MediPredict AI</h1>
      <div style="background:#fff;padding:20px;border-radius:10px;margin-top:15px;">
        <h2 style="color:#7c3aed;">🔬 Lab Test Confirmed!</h2>
        <p>Dear <strong>${details.patientName}</strong>, your lab test has been booked.</p>
        <div style="background:#f5f3ff;padding:15px;border-radius:8px;margin:15px 0;">
          <p><strong>🧪 Test:</strong> ${details.testName}</p>
          <p><strong>📅 Date:</strong> ${details.date}</p>
          <p><strong>🕐 Time:</strong> ${details.time || 'To be confirmed'}</p>
          <p><strong>🏠 Collection:</strong> ${details.collectionType}</p>
          <p><strong>📍 Address:</strong> ${details.address}</p>
        </div>
        <p style="color:#7c3aed;font-weight:bold;">Our team will contact you to confirm the sample collection time.</p>
      </div>
    </div>`
  };
  const labMail = {
    from: process.env.EMAIL_USER, to: labEmail || process.env.EMAIL_USER,
    subject: '🔬 New Lab Test Booking - MediPredict AI',
    html: `<div style="font-family:Arial,sans-serif;padding:20px;">
      <h2 style="color:#7c3aed;">🔬 New Lab Test Booking</h2>
      <div style="background:#f5f3ff;padding:15px;border-radius:8px;margin:15px 0;">
        <p><strong>👤 Patient:</strong> ${details.patientName}</p>
        <p><strong>📞 Phone:</strong> ${details.phone}</p>
        <p><strong>🧪 Test:</strong> ${details.testName}</p>
        <p><strong>📅 Date:</strong> ${details.date}</p>
        <p><strong>🏠 Collection:</strong> ${details.collectionType}</p>
        <p><strong>📍 Address:</strong> ${details.address}</p>
      </div>
    </div>`
  };
  try { await transporter.sendMail(patientMail); } catch (e) { console.warn('Lab patient email failed:', e.message); }
  try { await transporter.sendMail(labMail); } catch (e) { console.warn('Lab email failed:', e.message); }
};

exports.sendOrderStatusEmail = async (patientEmail, details) => {
  const statusColors = { pending:'#f59e0b', processing:'#3b82f6', shipped:'#8b5cf6', delivered:'#10b981', cancelled:'#ef4444' };
  const statusIcons  = { pending:'⏳', processing:'⚙️', shipped:'🚚', delivered:'✅', cancelled:'❌' };
  const color = statusColors[details.status] || '#0ea5e9';
  const icon  = statusIcons[details.status]  || '📦';
  const mail = {
    from: process.env.EMAIL_USER, to: patientEmail,
    subject: `${icon} Order ${details.status.charAt(0).toUpperCase()+details.status.slice(1)} - MediPredict AI`,
    html: `<div style="font-family:Arial,sans-serif;padding:20px;background:linear-gradient(135deg,#10b981,#0ea5e9);">
      <h1 style="color:#fff;">🏥 MediPredict AI</h1>
      <div style="background:#fff;padding:20px;border-radius:10px;margin-top:15px;">
        <h2 style="color:${color};">${icon} Order ${details.status.charAt(0).toUpperCase()+details.status.slice(1)}</h2>
        <p>Dear <strong>${details.customerName}</strong>,</p>
        <p>Your order status has been updated to <strong style="color:${color};">${details.status.toUpperCase()}</strong>.</p>
        <div style="background:#f0fdf4;padding:15px;border-radius:8px;margin:15px 0;">
          <p><strong>🆔 Order ID:</strong> ${details.orderId}</p>
          <p><strong>💊 Items:</strong> ${details.items?.map(i=>`${i.name} x${i.qty}`).join(', ')}</p>
          <p><strong>💰 Total:</strong> ₹${details.totalAmount}</p>
          ${details.status==='shipped' ? `<p><strong>🚚 Estimated Delivery:</strong> 2-3 business days</p>` : ''}
          ${details.status==='delivered' ? `<p style="color:#10b981;font-weight:bold;">Thank you for your order! 🎉</p>` : ''}
        </div>
      </div>
    </div>`
  };
  try { await transporter.sendMail(mail); } catch (e) { console.warn('Order email failed:', e.message); }
};

module.exports = exports;

exports.sendMeetLink = async (patientEmail, details) => {
  const mailOptions = {
    from: process.env.EMAIL_USER,
    to: patientEmail,
    subject: '🎥 Video Consultation Link - MediPredict AI',
    html: `
      <div style="font-family:Arial,sans-serif;padding:20px;background:linear-gradient(135deg,#0ea5e9,#10b981);">
        <h1 style="color:#fff;">🏥 MediPredict AI</h1>
        <div style="background:#fff;padding:24px;border-radius:12px;margin-top:16px;">
          <h2 style="color:#0ea5e9;">🎥 Your Video Consultation Link</h2>
          <p>Dear <strong>${details.patientName}</strong>,</p>
          <p>Dr. <strong>${details.doctorName}</strong> has shared a video consultation link for your appointment.</p>
          <div style="background:#f0f9ff;padding:16px;border-radius:8px;margin:16px 0;">
            <p><strong>📅 Date:</strong> ${details.date}</p>
            <p><strong>🕐 Time:</strong> ${details.time}</p>
            <p><strong>🎥 Join Link:</strong> <a href="${details.meetLink}" style="color:#0ea5e9;font-weight:bold;">${details.meetLink}</a></p>
          </div>
          <a href="${details.meetLink}" style="display:inline-block;background:linear-gradient(135deg,#0ea5e9,#10b981);color:#fff;padding:12px 28px;border-radius:8px;text-decoration:none;font-weight:bold;font-size:16px;">🚀 Join Video Call</a>
          <p style="margin-top:16px;color:#6b7280;font-size:13px;">Please join 2-3 minutes before your scheduled time. Keep your camera and microphone ready.</p>
        </div>
      </div>
    `
  };
  await transporter.sendMail(mailOptions);
};
