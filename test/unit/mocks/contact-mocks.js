/*
  A mocking library for contact-related unit tests.
  Contains data to use in place of real contact form submissions.
*/

const validContact = {
  name: 'John Doe',
  email: 'john@example.com',
  formMessage: 'Hello, I have a question about your project.',
  subject: 'Contact form from FullStack.cash',
  emailList: ['recipient@example.com'],
  payloadTitle: 'placeholder'
}

const validContactMultipleRecipients = {
  name: 'Jane Doe',
  email: 'jane@example.com',
  formMessage: 'Testing multiple recipients.',
  subject: 'Test Subject',
  emailList: ['recipient1@example.com', 'recipient2@example.com'],
  payloadTitle: 'placeholder'
}

const contactMissingEmail = {
  name: 'John Doe',
  formMessage: 'Hello there.',
  subject: 'Test Subject',
  emailList: ['recipient@example.com']
}

const contactInvalidEmail = {
  name: 'John Doe',
  email: 'not-an-email',
  formMessage: 'Hello there.',
  subject: 'Test Subject',
  emailList: ['recipient@example.com']
}

const contactMissingMessage = {
  name: 'John Doe',
  email: 'john@example.com',
  subject: 'Test Subject',
  emailList: ['recipient@example.com']
}

const contactMissingSubject = {
  name: 'John Doe',
  email: 'john@example.com',
  formMessage: 'Hello there.',
  emailList: ['recipient@example.com']
}

const contactMissingEmailList = {
  name: 'John Doe',
  email: 'john@example.com',
  formMessage: 'Hello there.',
  subject: 'Test Subject'
}

const contactEmptyEmailList = {
  name: 'John Doe',
  email: 'john@example.com',
  formMessage: 'Hello there.',
  subject: 'Test Subject',
  emailList: []
}

const contactInvalidEmailInList = {
  name: 'John Doe',
  email: 'john@example.com',
  formMessage: 'Hello there.',
  subject: 'Test Subject',
  emailList: ['valid@example.com', 'not-valid']
}

export {
  validContact,
  validContactMultipleRecipients,
  contactMissingEmail,
  contactInvalidEmail,
  contactMissingMessage,
  contactMissingSubject,
  contactMissingEmailList,
  contactEmptyEmailList,
  contactInvalidEmailInList
}
