const Handlebars = require('handlebars')

const HTML = `
    <p>{{user}} has invited you to be HR for Trivia App</p>
    <p>Your credentials are as follows:</p>
    <p>Name: {{name}}</p>
    <p>Email: {{email}}</p>
    <p>Password: {{password}}</p>
    <p>Role: {{role}} (HR)</p>
    <p>To log in, click the following link:</p>
    <a href="{{link}}">{{link}}</a>
`

const registerationEmailTemplate = Handlebars.compile(HTML)
module.exports = registerationEmailTemplate
