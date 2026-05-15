const Handlebars = require('handlebars')
const HTML = `
          <p>{{teamLead}} has invited you to join the team for the following match:</p>
          <p>{{matchDetails}}</p>
          <p>To join, click the following link:</p>
          <a href={{link}}>{{link}}</a>
        `
const invitationEmailTemplate = Handlebars.compile(HTML)
module.exports = invitationEmailTemplate
