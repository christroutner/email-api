/*
  A mocking library for nodemailer adapter unit tests.
  Contains data to use in place of real Nodemailer responses.
*/

const mockSendMailResult = {
  accepted: ['recipient@example.com'],
  rejected: [],
  envelopeTime: 200,
  messageTime: 150,
  messageSize: 350,
  response: '250 2.0.0 OK 1234567890 abc123 - gsmtp',
  envelope: {
    from: 'sender@gmail.com',
    to: ['recipient@example.com']
  },
  messageId: '<abc123@gmail.com>'
}

export {
  mockSendMailResult
}
