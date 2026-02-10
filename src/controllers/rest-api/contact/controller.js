/*
  REST API Controller library for the /contact route
*/

// Local libraries
import wlogger from '../../../adapters/wlogger.js'

class ContactRESTControllerLib {
  constructor (localConfig = {}) {
    // Dependency Injection.
    this.adapters = localConfig.adapters
    if (!this.adapters) {
      throw new Error(
        'Instance of Adapters library required when instantiating /contact REST Controller.'
      )
    }
    this.useCases = localConfig.useCases
    if (!this.useCases) {
      throw new Error(
        'Instance of Use Cases library required when instantiating /contact REST Controller.'
      )
    }

    // Bind 'this' object to all subfunctions
    this.sendEmail = this.sendEmail.bind(this)
    this.handleError = this.handleError.bind(this)
  }

  /**
   * @api {post} /contact/email Send a contact form email
   * @apiPermission public
   * @apiName SendContactEmail
   * @apiGroup Contact
   *
   * @apiDescription Send an email from the contact form. Backwards compatible
   * with the React ContactForm component at fullstack.cash.
   *
   * @apiParam {Object} obj Contact form data object
   * @apiParam {String} obj.name Sender name
   * @apiParam {String} obj.email Sender email address
   * @apiParam {String} obj.formMessage The message body
   * @apiParam {String} obj.subject Email subject line
   * @apiParam {String[]} obj.emailList Array of recipient email addresses
   * @apiParam {String} [obj.payloadTitle] Optional payload title
   *
   * @apiExample {json} Example usage:
   * {
   *   "obj": {
   *     "name": "John Doe",
   *     "email": "john@example.com",
   *     "formMessage": "Hello, I have a question.",
   *     "subject": "Contact form from FullStack.cash",
   *     "emailList": ["recipient@example.com"],
   *     "payloadTitle": "placeholder"
   *   }
   * }
   *
   * @apiSuccess {Boolean} success true
   *
   * @apiError {Boolean} success false
   * @apiError {String} message Error description
   */
  async sendEmail (req, res) {
    try {
      const { obj } = req.body

      if (!obj) {
        return res.status(400).json({
          success: false,
          message: 'Request body must contain an obj property.'
        })
      }

      const result = await this.useCases.sendEmail.execute(obj)

      return res.status(200).json(result)
    } catch (err) {
      return this.handleError(err, req, res)
    }
  }

  handleError (err, req, res) {
    wlogger.error('Error in ContactRESTController:', err)
    return res.status(422).json({
      success: false,
      message: err.message || 'Internal server error'
    })
  }
}

export default ContactRESTControllerLib
