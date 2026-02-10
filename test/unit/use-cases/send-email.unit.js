/*
  Unit tests for the SendEmail use case.
*/

// npm libraries
import chai from 'chai'
import sinon from 'sinon'

// Mocking data libraries.
import * as contactMocks from '../mocks/contact-mocks.js'
import { mockSendMailResult } from '../mocks/nodemailer-mocks.js'

// Local libraries
import Contact from '../../../src/entities/contact.js'

// Unit under test
import SendEmailUseCase from '../../../src/use-cases/send-email.js'

// Locally global variables.
const assert = chai.assert

describe('#send-email.js', () => {
  let sandbox
  let uut
  let mockAdapters

  // Restore the sandbox before each test.
  beforeEach(() => {
    sandbox = sinon.createSandbox()

    // Create mock adapters
    mockAdapters = {
      nodemailer: {
        sendEmail: sandbox.stub().resolves(mockSendMailResult)
      }
    }

    uut = new SendEmailUseCase({ adapters: mockAdapters })
  })
  afterEach(() => sandbox.restore())

  describe('#constructor', () => {
    it('should throw error if adapters is not provided', () => {
      try {
        // eslint-disable-next-line no-unused-vars
        const testUut = new SendEmailUseCase({})
        assert.equal(true, false, 'unexpected result')
      } catch (err) {
        assert.include(err.message, 'Adapters instance required')
      }
    })

    it('should throw error if nodemailer adapter is not provided', () => {
      try {
        // eslint-disable-next-line no-unused-vars
        const testUut = new SendEmailUseCase({ adapters: {} })
        assert.equal(true, false, 'unexpected result')
      } catch (err) {
        assert.include(err.message, 'Nodemailer adapter required')
      }
    })
  })

  describe('#execute', () => {
    it('should send an email successfully', async () => {
      const result = await uut.execute(contactMocks.validContact)

      assert.property(result, 'success')
      assert.equal(result.success, true)

      // Verify the nodemailer adapter was called
      assert.equal(mockAdapters.nodemailer.sendEmail.calledOnce, true)
    })

    it('should pass correct data to the nodemailer adapter', async () => {
      await uut.execute(contactMocks.validContact)

      const callArg = mockAdapters.nodemailer.sendEmail.firstCall.args[0]
      assert.equal(callArg.from, contactMocks.validContact.email)
      assert.deepEqual(callArg.to, contactMocks.validContact.emailList)
      assert.equal(callArg.subject, contactMocks.validContact.subject)
      assert.isString(callArg.html)
    })

    it('should throw error for invalid contact data', async () => {
      try {
        await uut.execute(contactMocks.contactMissingEmail)

        assert.equal(true, false, 'unexpected result')
      } catch (err) {
        assert.include(err.message, "'email' must be a string")
      }
    })

    it('should throw error for invalid email format', async () => {
      try {
        await uut.execute(contactMocks.contactInvalidEmail)

        assert.equal(true, false, 'unexpected result')
      } catch (err) {
        assert.include(err.message, "'email' must be in email format")
      }
    })

    it('should throw error if nodemailer adapter throws', async () => {
      try {
        mockAdapters.nodemailer.sendEmail.rejects(new Error('SMTP error'))

        await uut.execute(contactMocks.validContact)

        assert.equal(true, false, 'unexpected result')
      } catch (err) {
        assert.include(err.message, 'SMTP error')
      }
    })
  })

  describe('#buildHtmlBody', () => {
    it('should build HTML body with contact data', () => {
      const contact = new Contact(contactMocks.validContact)
      const html = uut.buildHtmlBody(contact)

      assert.isString(html)
      assert.include(html, contactMocks.validContact.name)
      assert.include(html, contactMocks.validContact.email)
      assert.include(html, contactMocks.validContact.formMessage)
      assert.include(html, contactMocks.validContact.subject)
    })

    it('should replace newlines with br tags', () => {
      const contact = new Contact({
        ...contactMocks.validContact,
        formMessage: 'Line one\nLine two\r\nLine three'
      })
      const html = uut.buildHtmlBody(contact)

      assert.include(html, 'Line one<br />Line two<br />Line three')
    })
  })
})
