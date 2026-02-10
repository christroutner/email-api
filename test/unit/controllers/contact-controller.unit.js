/*
  Unit tests for the Contact REST API controller.
*/

// npm libraries
import chai from 'chai'
import sinon from 'sinon'

// Mocking data libraries.
import * as contactMocks from '../mocks/contact-mocks.js'

// Unit under test
import ContactRESTControllerLib from '../../../src/controllers/rest-api/contact/controller.js'

// Locally global variables.
const assert = chai.assert

describe('#contact-controller.js', () => {
  let sandbox
  let uut
  let mockAdapters
  let mockUseCases
  let mockReq
  let mockRes

  // Restore the sandbox before each test.
  beforeEach(() => {
    sandbox = sinon.createSandbox()

    // Create mock adapters and use cases
    mockAdapters = {
      nodemailer: {}
    }

    mockUseCases = {
      sendEmail: {
        execute: sandbox.stub().resolves({ success: true })
      }
    }

    uut = new ContactRESTControllerLib({
      adapters: mockAdapters,
      useCases: mockUseCases
    })

    // Create mock Express req/res objects
    mockReq = {
      body: {
        obj: contactMocks.validContact
      }
    }

    mockRes = {
      status: sandbox.stub().returnsThis(),
      json: sandbox.stub().returnsThis()
    }
  })
  afterEach(() => sandbox.restore())

  describe('#constructor', () => {
    it('should throw error if adapters is not provided', () => {
      try {
        // eslint-disable-next-line no-unused-vars
        const testUut = new ContactRESTControllerLib({ useCases: mockUseCases })

        assert.equal(true, false, 'unexpected result')
      } catch (err) {
        assert.include(err.message, 'Instance of Adapters library required')
      }
    })

    it('should throw error if useCases is not provided', () => {
      try {
        // eslint-disable-next-line no-unused-vars
        const testUut = new ContactRESTControllerLib({ adapters: mockAdapters })

        assert.equal(true, false, 'unexpected result')
      } catch (err) {
        assert.include(err.message, 'Instance of Use Cases library required')
      }
    })
  })

  describe('#sendEmail', () => {
    it('should return 400 if obj is missing from request body', async () => {
      mockReq.body = {}

      await uut.sendEmail(mockReq, mockRes)

      assert.equal(mockRes.status.calledWith(400), true)
      assert.equal(mockRes.json.calledOnce, true)

      const responseArg = mockRes.json.firstCall.args[0]
      assert.equal(responseArg.success, false)
      assert.include(responseArg.message, 'obj')
    })

    it('should return 200 with success true on successful email send', async () => {
      await uut.sendEmail(mockReq, mockRes)

      assert.equal(mockRes.status.calledWith(200), true)
      assert.equal(mockRes.json.calledOnce, true)

      const responseArg = mockRes.json.firstCall.args[0]
      assert.equal(responseArg.success, true)
    })

    it('should pass obj to sendEmail use case', async () => {
      await uut.sendEmail(mockReq, mockRes)

      assert.equal(mockUseCases.sendEmail.execute.calledOnce, true)

      const callArg = mockUseCases.sendEmail.execute.firstCall.args[0]
      assert.deepEqual(callArg, contactMocks.validContact)
    })

    it('should return 422 if use case throws an error', async () => {
      mockUseCases.sendEmail.execute.rejects(new Error('Validation error'))

      await uut.sendEmail(mockReq, mockRes)

      assert.equal(mockRes.status.calledWith(422), true)
      assert.equal(mockRes.json.calledOnce, true)

      const responseArg = mockRes.json.firstCall.args[0]
      assert.equal(responseArg.success, false)
      assert.include(responseArg.message, 'Validation error')
    })
  })

  describe('#handleError', () => {
    it('should return 422 with error message', () => {
      const err = new Error('Something went wrong')

      uut.handleError(err, mockReq, mockRes)

      assert.equal(mockRes.status.calledWith(422), true)
      assert.equal(mockRes.json.calledOnce, true)

      const responseArg = mockRes.json.firstCall.args[0]
      assert.equal(responseArg.success, false)
      assert.include(responseArg.message, 'Something went wrong')
    })

    it('should use fallback message if error has no message', () => {
      const err = {}

      uut.handleError(err, mockReq, mockRes)

      assert.equal(mockRes.status.calledWith(422), true)

      const responseArg = mockRes.json.firstCall.args[0]
      assert.equal(responseArg.success, false)
      assert.include(responseArg.message, 'Internal server error')
    })
  })
})
