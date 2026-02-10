/*
  Unit tests for the Contact entity.
*/

// npm libraries
import chai from 'chai'
import sinon from 'sinon'

// Mocking data libraries.
import * as mockData from '../mocks/contact-mocks.js'

// Unit under test
import Contact from '../../../src/entities/contact.js'

// Locally global variables.
const assert = chai.assert

describe('#contact.js', () => {
  let sandbox

  // Restore the sandbox before each test.
  beforeEach(() => (sandbox = sinon.createSandbox()))
  afterEach(() => sandbox.restore())

  describe('#constructor', () => {
    it('should set default values for optional fields', () => {
      const contact = new Contact({
        email: 'test@example.com',
        formMessage: 'hello',
        subject: 'test',
        emailList: ['a@b.com']
      })

      assert.equal(contact.name, '')
      assert.equal(contact.payloadTitle, '')
    })

    it('should set all provided fields', () => {
      const contact = new Contact(mockData.validContact)

      assert.equal(contact.name, mockData.validContact.name)
      assert.equal(contact.email, mockData.validContact.email)
      assert.equal(contact.formMessage, mockData.validContact.formMessage)
      assert.equal(contact.subject, mockData.validContact.subject)
      assert.deepEqual(contact.emailList, mockData.validContact.emailList)
      assert.equal(contact.payloadTitle, mockData.validContact.payloadTitle)
    })

    it('should handle empty constructor', () => {
      const contact = new Contact()

      assert.equal(contact.name, '')
      assert.equal(contact.payloadTitle, '')
      assert.isUndefined(contact.email)
    })
  })

  describe('#validate', () => {
    it('should return true for valid contact data', () => {
      const contact = new Contact(mockData.validContact)
      const result = contact.validate()

      assert.equal(result, true)
    })

    it('should throw error if email is missing', () => {
      try {
        const contact = new Contact(mockData.contactMissingEmail)
        contact.validate()

        assert.equal(true, false, 'unexpected result')
      } catch (err) {
        assert.include(err.message, "'email' must be a string")
      }
    })

    it('should throw error if email is not a string', () => {
      try {
        const contact = new Contact({ ...mockData.validContact, email: 1234 })
        contact.validate()

        assert.equal(true, false, 'unexpected result')
      } catch (err) {
        assert.include(err.message, "'email' must be a string")
      }
    })

    it('should throw error if email is not valid format', () => {
      try {
        const contact = new Contact(mockData.contactInvalidEmail)
        contact.validate()

        assert.equal(true, false, 'unexpected result')
      } catch (err) {
        assert.include(err.message, "'email' must be in email format")
      }
    })

    it('should throw error if formMessage is missing', () => {
      try {
        const contact = new Contact(mockData.contactMissingMessage)
        contact.validate()

        assert.equal(true, false, 'unexpected result')
      } catch (err) {
        assert.include(err.message, "'formMessage' must be a string")
      }
    })

    it('should throw error if formMessage is not a string', () => {
      try {
        const contact = new Contact({ ...mockData.validContact, formMessage: 123 })
        contact.validate()

        assert.equal(true, false, 'unexpected result')
      } catch (err) {
        assert.include(err.message, "'formMessage' must be a string")
      }
    })

    it('should throw error if subject is missing', () => {
      try {
        const contact = new Contact(mockData.contactMissingSubject)
        contact.validate()

        assert.equal(true, false, 'unexpected result')
      } catch (err) {
        assert.include(err.message, "'subject' must be a string")
      }
    })

    it('should throw error if subject is not a string', () => {
      try {
        const contact = new Contact({ ...mockData.validContact, subject: 123 })
        contact.validate()

        assert.equal(true, false, 'unexpected result')
      } catch (err) {
        assert.include(err.message, "'subject' must be a string")
      }
    })

    it('should throw error if emailList is missing', () => {
      try {
        const contact = new Contact(mockData.contactMissingEmailList)
        contact.validate()

        assert.equal(true, false, 'unexpected result')
      } catch (err) {
        assert.include(err.message, "'emailList' must be an array")
      }
    })

    it('should throw error if emailList is not an array', () => {
      try {
        const contact = new Contact({ ...mockData.validContact, emailList: 'not-array' })
        contact.validate()

        assert.equal(true, false, 'unexpected result')
      } catch (err) {
        assert.include(err.message, "'emailList' must be an array")
      }
    })

    it('should throw error if emailList is empty', () => {
      try {
        const contact = new Contact(mockData.contactEmptyEmailList)
        contact.validate()

        assert.equal(true, false, 'unexpected result')
      } catch (err) {
        assert.include(err.message, "'emailList' cannot be empty")
      }
    })

    it('should throw error if emailList contains invalid email', () => {
      try {
        const contact = new Contact(mockData.contactInvalidEmailInList)
        contact.validate()

        assert.equal(true, false, 'unexpected result')
      } catch (err) {
        assert.include(err.message, 'Invalid email in emailList')
      }
    })

    it('should validate contact with multiple valid recipients', () => {
      const contact = new Contact(mockData.validContactMultipleRecipients)
      const result = contact.validate()

      assert.equal(result, true)
    })
  })

  describe('#isValidEmail', () => {
    it('should return true for a valid email', () => {
      const contact = new Contact()

      assert.equal(contact.isValidEmail('test@example.com'), true)
    })

    it('should return false for an invalid email', () => {
      const contact = new Contact()

      assert.equal(contact.isValidEmail('not-an-email'), false)
    })

    it('should return false for an empty string', () => {
      const contact = new Contact()

      assert.equal(contact.isValidEmail(''), false)
    })
  })

  describe('#toJSON', () => {
    it('should return a plain object with all properties', () => {
      const contact = new Contact(mockData.validContact)
      const json = contact.toJSON()

      assert.property(json, 'name')
      assert.property(json, 'email')
      assert.property(json, 'formMessage')
      assert.property(json, 'subject')
      assert.property(json, 'emailList')
      assert.property(json, 'payloadTitle')

      assert.equal(json.name, mockData.validContact.name)
      assert.equal(json.email, mockData.validContact.email)
      assert.equal(json.formMessage, mockData.validContact.formMessage)
      assert.equal(json.subject, mockData.validContact.subject)
      assert.deepEqual(json.emailList, mockData.validContact.emailList)
    })
  })
})
