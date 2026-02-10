/*
  Adapter library for Nodemailer. Handles sending email via Gmail.
*/

import nodemailer from 'nodemailer'
import config from '../config/index.js'
import wlogger from './wlogger.js'

class NodemailerAdapter {
  constructor (localConfig = {}) {
    // Encapsulate dependencies
    this.nodemailer = nodemailer
    this.config = config

    this.transporter = null
  }

  /**
   * Create the Gmail transporter. Called during adapter startup.
   */
  createTransporter () {
    this.transporter = this.nodemailer.createTransport({
      service: 'gmail',
      auth: {
        user: this.config.gmailUser,
        pass: this.config.gmailAppPassword
      }
    })

    return this.transporter
  }

  /**
   * Verify the transporter connection is working.
   */
  async verifyConnection () {
    try {
      await this.transporter.verify()
      wlogger.info('Nodemailer: Gmail transporter verified successfully.')
      return true
    } catch (err) {
      wlogger.error('Nodemailer: Gmail transporter verification failed:', err)
      throw err
    }
  }

  /**
   * Send an email.
   * @param {Object} emailObj - Email data
   * @param {string} emailObj.from - Sender address (Gmail rewrites this)
   * @param {string|Array} emailObj.to - Recipient(s)
   * @param {string} emailObj.subject - Email subject
   * @param {string} emailObj.html - HTML body
   * @returns {Object} - Nodemailer send result
   */
  async sendEmail (emailObj) {
    try {
      if (!emailObj.to) {
        throw new Error("Property 'to' is required.")
      }
      if (!emailObj.subject) {
        throw new Error("Property 'subject' is required.")
      }
      if (!emailObj.html) {
        throw new Error("Property 'html' is required.")
      }

      const info = await this.transporter.sendMail({
        from: emailObj.from || this.config.gmailUser,
        to: Array.isArray(emailObj.to) ? emailObj.to.join(', ') : emailObj.to,
        subject: emailObj.subject,
        html: emailObj.html
      })

      wlogger.info(`Email sent: ${info.messageId}`)

      return info
    } catch (err) {
      wlogger.error('Error in NodemailerAdapter/sendEmail():', err)
      throw err
    }
  }
}

export default NodemailerAdapter
