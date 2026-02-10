/*
  Contact entity - represents a contact form submission.
  This is a domain model following Clean Architecture principles.
*/

class Contact {
  constructor (data = {}) {
    this.name = data.name || ''
    this.email = data.email
    this.formMessage = data.formMessage
    this.subject = data.subject
    this.emailList = data.emailList
    this.payloadTitle = data.payloadTitle || ''
  }

  /**
   * Validates the contact form data.
   * Throws an error if any required field is missing or malformed.
   */
  validate () {
    if (!this.email || typeof this.email !== 'string') {
      throw new Error("Property 'email' must be a string!")
    }

    if (!this.isValidEmail(this.email)) {
      throw new Error("Property 'email' must be in email format!")
    }

    if (!this.formMessage || typeof this.formMessage !== 'string') {
      throw new Error("Property 'formMessage' must be a string!")
    }

    if (!this.subject || typeof this.subject !== 'string') {
      throw new Error("Property 'subject' must be a string!")
    }

    if (!this.emailList || !Array.isArray(this.emailList)) {
      throw new Error("Property 'emailList' must be an array!")
    }

    if (this.emailList.length === 0) {
      throw new Error("Property 'emailList' cannot be empty!")
    }

    // Validate each email in the list
    for (const recipient of this.emailList) {
      if (!this.isValidEmail(recipient)) {
        throw new Error(`Invalid email in emailList: ${recipient}`)
      }
    }

    return true
  }

  /**
   * Validate a single email address.
   * @param {string} email - Email to validate
   * @returns {boolean}
   */
  isValidEmail (email) {
    // eslint-disable-next-line no-useless-escape
    return /^\w+([\.-]?\w+)*@\w+([\.-]?\w+)*(\.\w{2,3})+$/.test(email)
  }

  /**
   * Convert to plain object
   * @returns {Object}
   */
  toJSON () {
    return {
      name: this.name,
      email: this.email,
      formMessage: this.formMessage,
      subject: this.subject,
      emailList: this.emailList,
      payloadTitle: this.payloadTitle
    }
  }
}

export default Contact
