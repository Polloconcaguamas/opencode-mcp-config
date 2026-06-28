const { OAuth2Client } = require('google-auth-library');
const readline = require('readline');
const fs = require('fs');

// Configuración - Edita estos valores
const CLIENT_ID = 'TU_GOOGLE_CLIENT_ID';
const CLIENT_SECRET = 'TU_GOOGLE_CLIENT_SECRET';
const REDIRECT_URI = 'urn:ietf:wg:oauth:2.0:oob';

const oauth2Client = new OAuth2Client(
  CLIENT_ID,
  CLIENT_SECRET,
  REDIRECT_URI
);

const authUrl = oauth2Client.generateAuthUrl({
  access_type: 'offline',
  scope: [
    'https://www.googleapis.com/auth/calendar.events',
    'https://www.googleapis.com/auth/calendar.readonly',
    'https://www.googleapis.com/auth/tasks'
  ],
  prompt: 'consent'
});

console.log('\n========================================');
console.log('  GOOGLE OAuth - Obtener Refresh Token');
console.log('========================================\n');
console.log('1. Abre esta URL en tu navegador:\n');
console.log(authUrl);
console.log('\n2. Autoriza la aplicación');
console.log('3. Copia el código de autorización');
console.log('4. Pégalo aquí abajo\n');

const rl = readline.createInterface({
  input: process.stdin,
  output: process.stdout
});

rl.question('Código de autorización: ', async (code) => {
  try {
    const { tokens } = await oauth2Client.getToken(code.trim());
    console.log('\n✅ ¡Tokens obtenidos exitosamente!\n');
    console.log('========================================');
    console.log('GUARDA ESTOS VALORES:');
    console.log('========================================');
    console.log('REFRESH_TOKEN:', tokens.refresh_token);
    console.log('========================================\n');
    
    // Save to file
    const tokenData = {
      client_id: CLIENT_ID,
      client_secret: CLIENT_SECRET,
      refresh_token: tokens.refresh_token,
      access_token: tokens.access_token
    };
    
    fs.writeFileSync('google_tokens.json', JSON.stringify(tokenData, null, 2));
    
    console.log('📁 Tokens guardados en: google_tokens.json');
    console.log('\n📋 Ahora actualiza opencode.json con estos valores.');
    
    rl.close();
  } catch (error) {
    console.error('\n❌ Error:', error.message);
    rl.close();
  }
});
