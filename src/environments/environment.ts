const environment = {
  clientId: process.env["clientId"],
  clientSecret: process.env["clientSecret"],
  scopes: [
    'openid',
    'email',
    'profile',
    'https://www.googleapis.com/auth/spreadsheets',
    'https://www.googleapis.com/auth/drive'
  ]
}
export default environment;
