/*
  Use case: Send an email from the contact form.
  This encapsulates the business logic for processing contact form submissions
  and sending them as emails.
*/

import Contact from '../entities/contact.js'
import wlogger from '../adapters/wlogger.js'

class SendEmailUseCase {
  constructor (localConfig = {}) {
    this.adapters = localConfig.adapters
    if (!this.adapters) {
      throw new Error('Adapters instance required')
    }
    if (!this.adapters.nodemailer) {
      throw new Error('Nodemailer adapter required')
    }
  }

  /**
   * Execute the send-email use case.
   * @param {Object} contactData - Contact form data from the client
   * @param {string} contactData.name - Sender name
   * @param {string} contactData.email - Sender email
   * @param {string} contactData.formMessage - The message body
   * @param {string} contactData.subject - Email subject
   * @param {Array} contactData.emailList - Array of recipient emails
   * @returns {Promise<Object>} Result with success status
   */
  async execute (contactData) {
    try {
      // Create and validate the Contact entity
      const contact = new Contact(contactData)
      contact.validate()

      wlogger.info(`Processing contact form from ${contact.email}`)

      // Build the HTML email body (matching legacy format from jwt-bch-api)
      const htmlBody = this.buildHtmlBody(contact)

      // Send the email via the nodemailer adapter
      const result = await this.adapters.nodemailer.sendEmail({
        from: contact.email,
        to: contact.emailList,
        subject: contact.subject,
        html: htmlBody
      })

      wlogger.info(`Contact email sent successfully: ${result.messageId}`)

      return { success: true }
    } catch (err) {
      wlogger.error('Error in SendEmailUseCase/execute():', err)
      throw err
    }
  }

  /**
   * Build the HTML body for the contact email.
   * Matches the format used by the legacy jwt-bch-api nodemailer library.
   * @param {Contact} contact - Validated contact entity
   * @returns {string} HTML string
   */
  buildHtmlBody (contact) {
    const now = new Date()
    const msg = contact.formMessage.replace(/(\r\n|\n|\r)/g, '<br />')

    const htmlMsg = `<h3>New ${contact.subject}</h3>
      <p>
        time: ${now.toLocaleString()}<br/>
        name: ${contact.name}<br/>
        email: ${contact.email}<br/>
        message: ${msg}<br/>
      </p>`

    return htmlMsg
  }
}

export default SendEmailUseCase
