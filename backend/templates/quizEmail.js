const Handlebars = require('handlebars')
const HTML = `
          <p>{{user}} has invited you to attempt the following quiz:</p>
          <p>{{quizName}}</p>
          <p>To join, click the following link:</p>
          <a href={{link}}>{{link}}</a>
        `
const quizEmailTemplate = Handlebars.compile(HTML)
module.exports = quizEmailTemplate
