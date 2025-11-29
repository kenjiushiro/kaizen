export const environment = {
  auth: {
    clientId: '253747152627-a30if7kvdu7cbiudm6eateesfmp9ukf5.apps.googleusercontent.com',
    scopes: [
      'openid',
      'email',
      'profile',
      'https://www.googleapis.com/auth/spreadsheets',
      'https://www.googleapis.com/auth/drive'
    ]
  },
  journal: {
    configSheetName: 'Config',
    journalSpreadsheetName: 'Bullet Journal',
    backgroundColors: {
      header: {
        red: 0.90,
        green: 0.90,
        blue: 0.6,
      },
      positive: {
        red: 0.7,
        green: 0.9,
        blue: 0.7,
      },
      negative: {
        red: 0.9,
        green: 0.7,
        blue: 0.7,
      },
      control: {
        red: 0.7,
        green: 0.7,
        blue: 0.9,
      },
    },
    baseTextFormat: {
      fontFamily: 'Oswald',
      fontSize: 11
    }
  }
}
export default environment;
