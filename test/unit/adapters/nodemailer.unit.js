/*
  Unit tests for the Nodemailer adapter.
*/

// npm libraries
import chai from 'chai'
import sinon from 'sinon'

// Locally global variables.
const assert = chai.assert

// Mocking data libraries.
import { mockSendMailResult } from '../mocks/nodemailer-mocks.js'

// Unit under test
import NodemailerAdapter from '../../../src/adapters/nodemailer.js'

describe('#nodemailer.js', () => {
  let sandbox
  let uut

  // Restore the sandbox before each test.
  beforeEach(() => {
    sandbox = sinon.createSandbox()
    uut = new NodemailerAdapter()
  })
  afterEach(() => sandbox.restore())

  describe('#createTransporter', () => {
    it('should create a transporter', () => {
      // Mock the nodemailer.createTransport to avoid real SMTP connection.
      sandbox.stub(uut, 'nodemailer').value({
        createTransport: sandbox.stub().returns({ fake: 'transporter' })
      })

      const result = uut.createTransporter()

      assert.isNotNull(result)
      assert.equal(uut.transporter.fake, 'transporter')
    })
  })

  describe('#verifyConnection', () => {
    it('should verify the transporter connection', async () => {
      // Mock the transporter
      uut.transporter = {
        verify: sandbox.stub().resolves(true)
      }

      const result = await uut.verifyConnection()

      assert.equal(result, true)
    })

    it('should throw error if verification fails', async () => {
      try {
        // Mock the transporter
        uut.transporter = {
          verify: sandbox.stub().rejects(new Error('Connection failed'))
        }

        await uut.verifyConnection()

        assert.equal(true, false, 'unexpected result')
      } catch (err) {
        assert.include(err.message, 'Connection failed')
      }
    })
  })

  describe('#sendEmail', () => {
    it('should throw error if to is missing', async () => {
      try {
        await uut.sendEmail({ subject: 'test', html: '<p>test</p>' })

        assert.equal(true, false, 'unexpected result')
      } catch (err) {
        assert.include(err.message, "'to' is required")
      }
    })

    it('should throw error if subject is missing', async () => {
      try {
        await uut.sendEmail({ to: 'test@example.com', html: '<p>test</p>' })

        assert.equal(true, false, 'unexpected result')
      } catch (err) {
        assert.include(err.message, "'subject' is required")
      }
    })

    it('should throw error if html is missing', async () => {
      try {
        await uut.sendEmail({ to: 'test@example.com', subject: 'test' })

        assert.equal(true, false, 'unexpected result')
      } catch (err) {
        assert.include(err.message, "'html' is required")
      }
    })

    it('should send an email successfully', async () => {
      // Mock the transporter
      uut.transporter = {
        sendMail: sandbox.stub().resolves(mockSendMailResult)
      }

      const emailObj = {
        from: 'sender@gmail.com',
        to: 'recipient@example.com',
        subject: 'Test Subject',
        html: '<p>Test message</p>'
      }

      const result = await uut.sendEmail(emailObj)

      assert.property(result, 'messageId')
      assert.equal(result.messageId, mockSendMailResult.messageId)
    })

    it('should handle array to field', async () => {
      // Mock the transporter
      uut.transporter = {
        sendMail: sandbox.stub().resolves(mockSendMailResult)
      }

      const emailObj = {
        to: ['a@example.com', 'b@example.com'],
        subject: 'Test Subject',
        html: '<p>Test message</p>'
      }

      const result = await uut.sendEmail(emailObj)

      // Verify sendMail was called with a comma-separated string
      const callArg = uut.transporter.sendMail.firstCall.args[0]
      assert.equal(callArg.to, 'a@example.com, b@example.com')
      assert.property(result, 'messageId')
    })

    it('should use config gmailUser as from when from is not provided', async () => {
      // Mock the transporter
      uut.transporter = {
        sendMail: sandbox.stub().resolves(mockSendMailResult)
      }

      const emailObj = {
        to: 'recipient@example.com',
        subject: 'Test Subject',
        html: '<p>Test message</p>'
      }

      await uut.sendEmail(emailObj)

      const callArg = uut.transporter.sendMail.firstCall.args[0]
      assert.equal(callArg.from, uut.config.gmailUser)
    })

    it('should throw error if transporter.sendMail fails', async () => {
      try {
        // Mock the transporter
        uut.transporter = {
          sendMail: sandbox.stub().rejects(new Error('SMTP error'))
        }

        const emailObj = {
          to: 'recipient@example.com',
          subject: 'Test Subject',
          html: '<p>Test message</p>'
        }

        await uut.sendEmail(emailObj)

        assert.equal(true, false, 'unexpected result')
      } catch (err) {
        assert.include(err.message, 'SMTP error')
      }
    })
  })
})
