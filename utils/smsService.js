// Mock implementation of an SMS service
const sendSMS = async (to, body) => {
  console.log(`Sending SMS to ${to} with body: ${body}`);
  // In a real application, this would integrate with an SMS gateway like Twilio
  return Promise.resolve();
};

module.exports = {
  sendSMS,
};
