/*
  This is a top-level library that encapsulates all the additional Adapters.
  The concept of Adapters comes from Clean Architecture:
  https://troutsblog.com/blog/clean-architecture
*/

// Load individual adapter libraries.
import NodemailerAdapter from './nodemailer.js'
import config from '../config/index.js'

class Adapters {
  constructor (localConfig = {}) {
    // Encapsulate dependencies
    this.config = config
    this.nodemailer = new NodemailerAdapter()
  }

  async start () {
    try {
      // Create the Gmail transporter
      this.nodemailer.createTransporter()
      console.log('Nodemailer adapter started.')

      return true
    } catch (err) {
      console.error('Error in adapters/index.js/start()')
      throw err
    }
  }
}

export default Adapters
